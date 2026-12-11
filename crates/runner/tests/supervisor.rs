use std::path::PathBuf;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::Arc;
use std::time::Duration;

use rustor_contracts::api::{AnalyzeRequest, ErrorCode};
use rustor_contracts::CONTRACT_VERSION;
use rustor_runner::{Runtime, RuntimeError};
use rustor_runner_protocol::{
    receive, send, unix_millis, Reply, Request, Versions, WorkerFailure, WorkerRequest,
    WorkerResult, CONTROL_BYTES, REPLY_BYTES, REQUEST_BYTES,
};
use tempfile::TempDir;
use tokio::net::{UnixListener, UnixStream};
use tokio::sync::{mpsc, Semaphore};
use tokio::task::JoinHandle;
use tokio::time::{timeout, Instant};
use tokio_util::sync::CancellationToken;
use uuid::Uuid;

#[derive(Debug, PartialEq, Eq)]
enum Event {
    StartupSweep,
    Active(Uuid),
    Cancelling(Uuid),
    Cleaned(Uuid),
}

struct ControlledRuntime {
    report: mpsc::UnboundedSender<Event>,
    cleanup: Arc<Semaphore>,
    availability_checks: Arc<AtomicUsize>,
}

impl Runtime for ControlledRuntime {
    async fn available(&self) -> bool {
        self.availability_checks.fetch_add(1, Ordering::SeqCst);
        true
    }

    async fn verify(&self) -> Result<Versions, RuntimeError> {
        Ok(Versions {
            grammar_revision: "test-only".into(),
            backend_parser_revision: "test-only".into(),
            model_version: "test-only".into(),
            compiler_version: "test-only".into(),
        })
    }

    async fn execute(
        &self,
        input: WorkerRequest,
        deadline: Instant,
        cancel: CancellationToken,
    ) -> Result<WorkerResult, RuntimeError> {
        let id = input.job_id;
        self.report.send(Event::Active(id)).unwrap();
        tokio::select! {
            _ = cancel.cancelled() => {
                self.report.send(Event::Cancelling(id)).unwrap();
                self.cleanup.acquire().await.unwrap().forget();
            }
            _ = tokio::time::sleep_until(deadline) => {}
        }
        self.report.send(Event::Cleaned(id)).unwrap();
        Err(RuntimeError::Job(WorkerFailure::Timeout))
    }

    async fn sweep(&self, startup: bool, _unconfirmed: &[Uuid]) -> Result<(), RuntimeError> {
        if startup {
            self.report.send(Event::StartupSweep).unwrap();
        }
        Ok(())
    }
}

struct Server {
    _dir: TempDir,
    path: PathBuf,
    stop: CancellationToken,
    task: JoinHandle<()>,
    events: mpsc::UnboundedReceiver<Event>,
    cleanup: Arc<Semaphore>,
    availability_checks: Arc<AtomicUsize>,
}

impl Server {
    async fn start() -> Self {
        let directory = tempfile::tempdir().unwrap();
        let path = directory.path().join("runner.sock");
        let listener = UnixListener::bind(&path).unwrap();
        let stop = CancellationToken::new();
        let (report, events) = mpsc::unbounded_channel();
        let cleanup = Arc::new(Semaphore::new(0));
        let availability_checks = Arc::new(AtomicUsize::new(0));
        let runtime = ControlledRuntime {
            report,
            cleanup: cleanup.clone(),
            availability_checks: availability_checks.clone(),
        };
        let shutdown = stop.clone();
        let task = tokio::spawn(async move {
            rustor_runner::serve(&listener, runtime, shutdown)
                .await
                .unwrap()
        });
        let mut server = Self {
            _dir: directory,
            path,
            stop,
            task,
            events,
            cleanup,
            availability_checks,
        };
        assert_eq!(server.event().await, Event::StartupSweep);
        timeout(Duration::from_secs(2), async {
            loop {
                let mut stream = UnixStream::connect(&server.path).await.unwrap();
                send(&mut stream, &Request::Health, CONTROL_BYTES)
                    .await
                    .unwrap();
                if matches!(
                    receive::<Reply>(&mut stream, CONTROL_BYTES).await.unwrap(),
                    Reply::Health { profile: Some(_) }
                ) {
                    break;
                }
                tokio::time::sleep(Duration::from_millis(5)).await;
            }
        })
        .await
        .unwrap();
        server
    }

    async fn open(&self, milliseconds: u64) -> (UnixStream, Reply) {
        let mut stream = UnixStream::connect(&self.path).await.unwrap();
        let request = AnalyzeRequest {
            contract_version: CONTRACT_VERSION,
            client_revision: 7,
            source: "fn main() {}".into(),
            stdin: String::new(),
        };
        send(
            &mut stream,
            &Request::Analyze {
                request,
                deadline_unix_ms: unix_millis() + milliseconds,
            },
            REQUEST_BYTES,
        )
        .await
        .unwrap();
        let reply = response(&mut stream).await;
        (stream, reply)
    }

    async fn accepted(&self, milliseconds: u64) -> (UnixStream, Uuid) {
        let (stream, reply) = self.open(milliseconds).await;
        let Reply::Admitted { job_id } = reply else {
            panic!("esperaba admisión, recibí {reply:?}");
        };
        (stream, job_id)
    }

    async fn event(&mut self) -> Event {
        timeout(Duration::from_secs(2), self.events.recv())
            .await
            .unwrap()
            .unwrap()
    }

    async fn finish(self) {
        self.cleanup.add_permits(8);
        self.stop.cancel();
        timeout(Duration::from_secs(5), self.task)
            .await
            .unwrap()
            .unwrap();
    }
}

async fn response(stream: &mut UnixStream) -> Reply {
    timeout(Duration::from_secs(4), receive(stream, REPLY_BYTES))
        .await
        .unwrap()
        .unwrap()
}

#[tokio::test]
async fn admission_is_global_and_queue_wait_expires() {
    let mut server = Server::start().await;
    let (first, a) = server.accepted(10_000).await;
    assert_eq!(server.event().await, Event::Active(a));
    let (second, b) = server.accepted(10_000).await;
    assert_eq!(server.event().await, Event::Active(b));
    let mut queued = Vec::new();
    for _ in 0..4 {
        queued.push(server.accepted(10_000).await.0);
    }
    let (_, over) = server.open(10_000).await;
    assert!(matches!(
        over,
        Reply::Failed {
            code: ErrorCode::Busy
        }
    ));
    for job in &mut queued {
        assert!(matches!(
            response(job).await,
            Reply::Failed {
                code: ErrorCode::Busy
            }
        ));
    }
    assert!(server.events.try_recv().is_err());
    drop((first, second));
    server.finish().await;
}

#[tokio::test]
async fn only_the_job_connection_can_cancel_and_capacity_returns_after_cleanup() {
    let mut server = Server::start().await;
    let (first, a) = server.accepted(10_000).await;
    assert_eq!(server.event().await, Event::Active(a));
    let (second, b) = server.accepted(10_000).await;
    assert_eq!(server.event().await, Event::Active(b));
    let (mut third, c) = server.accepted(10_000).await;
    send(&mut third, &Request::Cancel { job_id: a }, CONTROL_BYTES)
        .await
        .unwrap();
    assert!(timeout(Duration::from_millis(30), server.events.recv())
        .await
        .is_err());
    drop(first);
    assert_eq!(server.event().await, Event::Cancelling(a));
    assert!(timeout(Duration::from_millis(30), server.events.recv())
        .await
        .is_err());
    server.cleanup.add_permits(1);
    assert_eq!(server.event().await, Event::Cleaned(a));
    assert_eq!(server.event().await, Event::Active(c));
    send(&mut third, &Request::Cancel { job_id: c }, CONTROL_BYTES)
        .await
        .unwrap();
    assert_eq!(server.event().await, Event::Cancelling(c));
    server.cleanup.add_permits(1);
    assert_eq!(server.event().await, Event::Cleaned(c));
    drop((second, third));
    server.finish().await;
}

#[tokio::test]
async fn deadline_fires_and_shutdown_cancels_active_work() {
    let mut server = Server::start().await;
    let (mut expired, a) = server.accepted(150).await;
    assert_eq!(server.event().await, Event::Active(a));
    assert_eq!(server.event().await, Event::Cleaned(a));
    assert!(matches!(
        response(&mut expired).await,
        Reply::Failed {
            code: ErrorCode::AnalysisTimeout
        }
    ));
    let (_stream, b) = server.accepted(10_000).await;
    assert_eq!(server.event().await, Event::Active(b));
    server.stop.cancel();
    assert_eq!(server.event().await, Event::Cancelling(b));
    server.cleanup.add_permits(1);
    assert_eq!(server.event().await, Event::Cleaned(b));
    server.finish().await;
}

#[tokio::test]
async fn concurrent_health_reads_verified_profile_without_podman_checks() {
    let server = Server::start().await;
    let mut checks = Vec::new();
    for _ in 0..8 {
        let path = server.path.clone();
        checks.push(tokio::spawn(async move {
            let mut stream = UnixStream::connect(path).await.unwrap();
            send(&mut stream, &Request::Health, CONTROL_BYTES)
                .await
                .unwrap();
            assert!(matches!(
                response(&mut stream).await,
                Reply::Health { profile: Some(_) }
            ));
        }));
    }
    for check in checks {
        check.await.unwrap();
    }
    assert_eq!(server.availability_checks.load(Ordering::SeqCst), 0);
    server.finish().await;
}
