pub mod podman;
mod process;
mod socket;

use std::collections::HashMap;
use std::future::Future;
use std::io;
use std::path::Path;
use std::sync::{Arc, Mutex};

use rustor_contracts::api::{AnalyzeRequest, ErrorCode};
use rustor_contracts::{limits, ContractError};
use rustor_runner_protocol::{
    receive, remaining, send, unix_millis, Reply, Request, Versions, WorkerFailure, WorkerRequest,
    WorkerResult, CONTROL_BYTES, REPLY_BYTES, REQUEST_BYTES,
};
use tokio::net::{UnixListener, UnixStream};
use tokio::sync::{OwnedSemaphorePermit, Semaphore};
use tokio::task::JoinSet;
use tokio::time::{timeout, timeout_at, Instant};
use tokio_util::sync::CancellationToken;
use uuid::Uuid;

pub enum RuntimeError {
    Job(WorkerFailure),
    UnconfirmedCleanup,
}

pub trait Runtime: Send + Sync + 'static {
    fn verify(&self) -> impl Future<Output = Result<Versions, RuntimeError>> + Send;
    fn available(&self) -> impl Future<Output = bool> + Send {
        std::future::ready(true)
    }
    fn execute(
        &self,
        input: WorkerRequest,
        deadline: Instant,
        cancel: CancellationToken,
    ) -> impl Future<Output = Result<WorkerResult, RuntimeError>> + Send;
    fn sweep(
        &self,
        startup: bool,
        unconfirmed: &[Uuid],
    ) -> impl Future<Output = Result<(), RuntimeError>> + Send;
}

pub async fn run(
    socket_path: &Path,
    runtime: impl Runtime,
    shutdown: CancellationToken,
) -> io::Result<()> {
    let socket = socket::PrivateSocket::bind(socket_path).await?;
    serve(&socket.listener, runtime, shutdown).await
}

pub async fn serve(
    listener: &UnixListener,
    runtime: impl Runtime,
    shutdown: CancellationToken,
) -> io::Result<()> {
    let state = Arc::new(Supervisor {
        runtime,
        active: Arc::new(Semaphore::new(limits::ACTIVE_JOBS)),
        admitted: Arc::new(Semaphore::new(limits::ACTIVE_JOBS + limits::QUEUED_JOBS)),
        status: Mutex::new(Status::default()),
    });
    let mut tasks = JoinSet::new();
    tasks.spawn(maintain(state.clone(), shutdown.clone()));
    let result = loop {
        tokio::select! {
            biased;
            _ = shutdown.cancelled() => break Ok(()),
            finished = tasks.join_next(), if !tasks.is_empty() => {
                if finished.is_some_and(|result| result.is_err()) {
                    break Err(io::Error::other("una tarea del runner terminó de forma inesperada"));
                }
            }
            accepted = listener.accept() => match accepted {
                Ok((stream, _)) => { tasks.spawn(connection(stream, state.clone(), shutdown.child_token())); }
                Err(error) => break Err(error),
            },
        }
    };
    shutdown.cancel();
    while tasks.join_next().await.is_some() {}
    result
}

#[derive(Default)]
struct Status {
    profile: Option<Versions>,
    cleaning: HashMap<Uuid, (OwnedSemaphorePermit, OwnedSemaphorePermit)>,
}

struct Supervisor<R> {
    runtime: R,
    active: Arc<Semaphore>,
    admitted: Arc<Semaphore>,
    status: Mutex<Status>,
}

impl<R: Runtime> Supervisor<R> {
    fn profile(&self) -> Option<Versions> {
        self.status.lock().unwrap().profile.clone()
    }

    async fn current_profile(&self) -> Option<Versions> {
        self.profile()?;
        if !self.runtime.available().await {
            self.status.lock().unwrap().profile = None;
        }
        self.profile()
    }

    async fn refresh(&self, startup: bool) {
        let pending: Vec<_> = self
            .status
            .lock()
            .unwrap()
            .cleaning
            .keys()
            .copied()
            .collect();
        if self.runtime.sweep(startup, &pending).await.is_err() {
            self.status.lock().unwrap().profile = None;
            eprintln!("component=runner phase=sweep result=unavailable");
            return;
        }
        {
            let mut status = self.status.lock().unwrap();
            for id in pending {
                status.cleaning.remove(&id);
            }
        }
        // Each worker rechecks its effective profile. Do not occupy all job slots
        // with another probe while a verified host/image remains available.
        if !startup && self.current_profile().await.is_some() {
            return;
        }
        // The trusted probe uses the same resources as one analysis. Only probe when idle.
        let Ok(_idle) = self
            .active
            .clone()
            .try_acquire_many_owned(limits::ACTIVE_JOBS as u32)
        else {
            return;
        };
        let profile = self.runtime.verify().await.ok().filter(Versions::valid);
        eprintln!(
            "component=runner phase=profile result={}",
            if profile.is_some() {
                "verified"
            } else {
                "unavailable"
            }
        );
        let mut status = self.status.lock().unwrap();
        if status.cleaning.is_empty() {
            status.profile = profile;
        }
    }

    async fn process(
        &self,
        id: Uuid,
        request: AnalyzeRequest,
        received: Instant,
        deadline: Instant,
        cancel: &CancellationToken,
        admitted: OwnedSemaphorePermit,
    ) -> Reply {
        let active = tokio::select! {
            biased;
            _ = cancel.cancelled() => return failed(ErrorCode::AnalysisTimeout),
            _ = tokio::time::sleep_until(deadline) => return failed(ErrorCode::AnalysisTimeout),
            _ = tokio::time::sleep_until(received + limits::QUEUE_WAIT) => return failed(ErrorCode::Busy),
            permit = self.active.clone().acquire_owned() => match permit {
                Ok(permit) => permit,
                Err(_) => return failed(ErrorCode::RunnerUnavailable),
            },
        };
        if self.profile().is_none() {
            return failed(ErrorCode::RunnerUnavailable);
        }
        let started = Instant::now();
        let job_deadline = deadline.min(started + limits::JOB_TIME);
        let deadline_unix_ms =
            unix_millis() + job_deadline.saturating_duration_since(started).as_millis() as u64;
        let input = WorkerRequest {
            request,
            job_id: id,
            deadline_unix_ms,
        };
        eprintln!("component=runner job_id={id} phase=active");
        let result = self
            .runtime
            .execute(input, job_deadline, cancel.clone())
            .await;
        let reply = match result {
            Ok(WorkerResult::Failed { failure }) | Err(RuntimeError::Job(failure)) => {
                if failure == WorkerFailure::Unavailable {
                    self.status.lock().unwrap().profile = None;
                }
                failed(failure.public_code())
            }
            Err(RuntimeError::UnconfirmedCleanup) => {
                let mut status = self.status.lock().unwrap();
                status.profile = None;
                status.cleaning.insert(id, (active, admitted));
                eprintln!(
                    "component=runner job_id={id} phase=cleanup result=unconfirmed duration_ms={}",
                    started.elapsed().as_millis()
                );
                return failed(ErrorCode::RunnerUnavailable);
            }
            Ok(result) => Reply::Analyzed { result },
        };
        let outcome = match &reply {
            Reply::Failed { code } => format!("{code:?}"),
            _ if cancel.is_cancelled() => "cancelled".into(),
            _ => "ok".into(),
        };
        eprintln!(
            "component=runner job_id={id} phase=cleanup result={outcome} duration_ms={}",
            started.elapsed().as_millis()
        );
        reply
    }
}

async fn maintain<R: Runtime>(state: Arc<Supervisor<R>>, shutdown: CancellationToken) {
    let mut interval = tokio::time::interval_at(
        Instant::now() + limits::ORPHAN_SWEEP_INTERVAL,
        limits::ORPHAN_SWEEP_INTERVAL,
    );
    interval.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Skip);
    state.refresh(true).await;
    loop {
        tokio::select! {
            _ = shutdown.cancelled() => return,
            _ = interval.tick() => state.refresh(false).await,
        }
    }
}

async fn connection<R: Runtime>(
    mut stream: UnixStream,
    state: Arc<Supervisor<R>>,
    shutdown: CancellationToken,
) {
    let request = tokio::select! {
        _ = shutdown.cancelled() => return,
        request = timeout(limits::QUEUE_WAIT, receive::<Request>(&mut stream, REQUEST_BYTES)) => match request {
            Ok(Ok(request)) => request,
            _ => return,
        },
    };
    let received = Instant::now();
    let (request, wait) = match request {
        Request::Health => {
            // Maintenance checks host/image availability. Each job also verifies its
            // actual controls before accepting source. Health must not queue Podman
            // commands behind active container storage operations.
            let profile = state.profile();
            bounded_send(&mut stream, Reply::Health { profile }).await;
            return;
        }
        Request::Analyze {
            request,
            deadline_unix_ms,
        } => (
            request,
            remaining(deadline_unix_ms).min(limits::REQUEST_TIME),
        ),
        Request::Cancel { .. } => return,
    };
    if let Err(error) = request.validate() {
        let code = match error {
            ContractError::Invalid(_) => ErrorCode::InvalidRequest,
            ContractError::Limit(_) => ErrorCode::InputTooLarge,
        };
        bounded_send(&mut stream, failed(code)).await;
        return;
    }
    if wait.is_zero() {
        bounded_send(&mut stream, failed(ErrorCode::AnalysisTimeout)).await;
        return;
    }
    if state.profile().is_none() {
        bounded_send(&mut stream, failed(ErrorCode::RunnerUnavailable)).await;
        return;
    }
    let Ok(admitted) = state.admitted.clone().try_acquire_owned() else {
        bounded_send(&mut stream, failed(ErrorCode::Busy)).await;
        return;
    };
    let id = Uuid::new_v4();
    let deadline = received + wait;
    let ack = timeout_at(
        deadline.min(received + limits::QUEUE_WAIT),
        send(&mut stream, &Reply::Admitted { job_id: id }, CONTROL_BYTES),
    )
    .await;
    if !matches!(ack, Ok(Ok(()))) {
        return;
    }
    eprintln!("component=runner job_id={id} phase=queued");
    let (mut reader, mut writer) = stream.split();
    let work = state.process(id, request, received, deadline, &shutdown, admitted);
    tokio::pin!(work);
    loop {
        tokio::select! {
            biased;
            _ = shutdown.cancelled() => break,
            reply = &mut work => {
                // Execution and cleanup finish before a success or limit result is published.
                let _ = timeout(limits::QUEUE_WAIT, send(&mut writer, &reply, REPLY_BYTES)).await;
                return;
            }
            control = receive::<Request>(&mut reader, CONTROL_BYTES) => match control {
                Ok(Request::Cancel { job_id }) if job_id != id => continue,
                _ => break,
            },
        }
    }
    shutdown.cancel();
    let _ = work.await;
}

fn failed(code: ErrorCode) -> Reply {
    Reply::Failed { code }
}

async fn bounded_send(stream: &mut UnixStream, reply: Reply) {
    let _ = timeout(limits::QUEUE_WAIT, send(stream, &reply, CONTROL_BYTES)).await;
}

#[cfg(test)]
mod tests {
    use super::*;
    use rustor_contracts::CONTRACT_VERSION;
    use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};

    struct AvailabilityRuntime {
        available: AtomicBool,
        probes: AtomicUsize,
        sweeps: AtomicUsize,
    }

    impl Runtime for AvailabilityRuntime {
        async fn available(&self) -> bool {
            self.available.load(Ordering::SeqCst)
        }

        async fn verify(&self) -> Result<Versions, RuntimeError> {
            self.probes.fetch_add(1, Ordering::SeqCst);
            if !self.available().await {
                return Err(RuntimeError::Job(WorkerFailure::Unavailable));
            }
            Ok(Versions {
                grammar_revision: "test-only".into(),
                backend_parser_revision: "test-only".into(),
                model_version: "test-only".into(),
                compiler_version: "test-only".into(),
            })
        }

        async fn execute(
            &self,
            _: WorkerRequest,
            _: Instant,
            _: CancellationToken,
        ) -> Result<WorkerResult, RuntimeError> {
            Err(RuntimeError::Job(WorkerFailure::Unavailable))
        }

        async fn sweep(&self, _: bool, _: &[Uuid]) -> Result<(), RuntimeError> {
            self.sweeps.fetch_add(1, Ordering::SeqCst);
            Ok(())
        }
    }

    #[tokio::test]
    async fn maintenance_preserves_capacity_and_reprobes_after_availability_loss() {
        let supervisor = Supervisor {
            runtime: AvailabilityRuntime {
                available: AtomicBool::new(true),
                probes: AtomicUsize::new(0),
                sweeps: AtomicUsize::new(0),
            },
            active: Arc::new(Semaphore::new(limits::ACTIVE_JOBS)),
            admitted: Arc::new(Semaphore::new(limits::ACTIVE_JOBS + limits::QUEUED_JOBS)),
            status: Mutex::new(Status::default()),
        };
        supervisor.refresh(true).await;
        supervisor.refresh(false).await;
        assert_eq!(supervisor.runtime.probes.load(Ordering::SeqCst), 1);
        assert_eq!(supervisor.runtime.sweeps.load(Ordering::SeqCst), 2);
        assert_eq!(supervisor.active.available_permits(), limits::ACTIVE_JOBS);
        assert!(supervisor.profile().is_some());

        supervisor.runtime.available.store(false, Ordering::SeqCst);
        supervisor.refresh(false).await;
        assert_eq!(supervisor.runtime.probes.load(Ordering::SeqCst), 2);
        assert!(supervisor.profile().is_none());

        supervisor.runtime.available.store(true, Ordering::SeqCst);
        supervisor.refresh(false).await;
        assert_eq!(supervisor.runtime.probes.load(Ordering::SeqCst), 3);
        assert_eq!(supervisor.runtime.sweeps.load(Ordering::SeqCst), 4);
        assert!(supervisor.profile().is_some());
    }

    struct InterruptedCleanup(Uuid);

    impl Runtime for InterruptedCleanup {
        async fn verify(&self) -> Result<Versions, RuntimeError> {
            Ok(Versions {
                grammar_revision: "fixture".into(),
                backend_parser_revision: "fixture".into(),
                model_version: "fixture".into(),
                compiler_version: "fixture".into(),
            })
        }

        async fn execute(
            &self,
            _: WorkerRequest,
            _: Instant,
            _: CancellationToken,
        ) -> Result<WorkerResult, RuntimeError> {
            Err(RuntimeError::UnconfirmedCleanup)
        }

        async fn sweep(&self, startup: bool, pending: &[Uuid]) -> Result<(), RuntimeError> {
            assert_eq!(
                pending,
                if startup {
                    &[][..]
                } else {
                    std::slice::from_ref(&self.0)
                }
            );
            Ok(())
        }
    }

    #[tokio::test]
    async fn unconfirmed_cleanup_closes_admission_until_sweep_recovers_capacity() {
        let id = Uuid::new_v4();
        let slots = limits::ACTIVE_JOBS + limits::QUEUED_JOBS;
        let supervisor = Supervisor {
            runtime: InterruptedCleanup(id),
            active: Arc::new(Semaphore::new(limits::ACTIVE_JOBS)),
            admitted: Arc::new(Semaphore::new(slots)),
            status: Mutex::new(Status::default()),
        };
        supervisor.refresh(true).await;
        let permit = supervisor.admitted.clone().try_acquire_owned().unwrap();
        let request = AnalyzeRequest {
            contract_version: CONTRACT_VERSION,
            client_revision: 0,
            source: "fn main() {}".into(),
            stdin: String::new(),
        };
        let start = Instant::now();
        let reply = supervisor
            .process(
                id,
                request,
                start,
                start + limits::REQUEST_TIME,
                &CancellationToken::new(),
                permit,
            )
            .await;
        assert!(matches!(
            reply,
            Reply::Failed {
                code: ErrorCode::RunnerUnavailable
            }
        ));
        assert!(supervisor.profile().is_none());
        assert_eq!(supervisor.admitted.available_permits(), slots - 1);
        assert_eq!(
            supervisor.active.available_permits(),
            limits::ACTIVE_JOBS - 1
        );
        supervisor.refresh(false).await;
        assert!(supervisor.profile().is_some());
        assert_eq!(supervisor.admitted.available_permits(), slots);
        assert_eq!(supervisor.active.available_permits(), limits::ACTIVE_JOBS);
    }
}
