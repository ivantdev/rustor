use std::net::SocketAddr;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::Arc;
use std::time::Duration;

use rustor_contracts::api::{AnalysisStage, ErrorCode};
use rustor_contracts::diagnostic::{Diagnostic, DiagnosticOrigin, Severity};
use rustor_contracts::limits;
use rustor_contracts::trace::{Trace, TraceEvent};
use rustor_job::{Job, SynLanguage, GRAMMAR_REVISION};
use rustor_runner::{Runtime, RuntimeError};
use rustor_runner_protocol::{Versions, WorkerFailure, WorkerRequest, WorkerResult};
use serde_json::{json, Value};
use tempfile::TempDir;
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::{TcpListener, TcpStream, UnixListener};
use tokio::sync::Notify;
use tokio::task::JoinHandle;
use tokio::time::{timeout, Instant};
use tokio_util::sync::CancellationToken;
use uuid::Uuid;

const TRACE: &str = include_str!("../../../docs/arquitectura/ejemplos/traza-move.json");
const MARK: &str = "rustor-privacy-fixture-4fd78";
const INTEGRATION_MOVE: &str =
    include_str!("../../../examples/language/t02-move-string-multilinea/input.rs");
const INTEGRATION_REJECTED: &str =
    include_str!("../../../examples/language/t03-uso-tras-move/input.rs");

#[derive(Clone, Copy)]
enum Mode {
    Integrated,
    Trace,
    Diagnostics,
    AwaitDisconnect,
    NotReady,
    Limit,
    Timeout,
    Internal,
}

#[derive(Clone)]
struct TestRuntime {
    mode: Mode,
    jobs: Arc<AtomicUsize>,
    started: Arc<Notify>,
    cleaned: Arc<Notify>,
}

impl Runtime for TestRuntime {
    async fn verify(&self) -> Result<Versions, RuntimeError> {
        if matches!(self.mode, Mode::NotReady) {
            return Err(RuntimeError::Job(WorkerFailure::Unavailable));
        }
        Ok(Versions {
            grammar_revision: "test-fixture".into(),
            backend_parser_revision: "test-fixture".into(),
            model_version: "test-fixture".into(),
            compiler_version: "test-fixture".into(),
        })
    }

    async fn execute(
        &self,
        input: WorkerRequest,
        _deadline: Instant,
        cancel: CancellationToken,
    ) -> Result<WorkerResult, RuntimeError> {
        self.jobs.fetch_add(1, Ordering::Relaxed);
        assert!(!input.job_id.is_nil());
        self.started.notify_one();
        match self.mode {
            Mode::Integrated => {
                // This runtime runs only the two trusted fixtures through the production adapters.
                assert!(matches!(
                    input.request.source.as_str(),
                    INTEGRATION_MOVE | INTEGRATION_REJECTED
                ));
                tokio::task::spawn_blocking(move || {
                    let work = tempfile::tempdir().unwrap();
                    let output = std::process::Command::new("rustc")
                        .args(["--print", "sysroot"])
                        .output()
                        .unwrap();
                    assert!(output.status.success());
                    let rustc = std::path::PathBuf::from(
                        std::str::from_utf8(&output.stdout).unwrap().trim(),
                    )
                    .join("bin/rustc");
                    let compiler = rustor_compiler::Compiler::new(
                        rustor_compiler::CompilerConfig::new(rustc, work.path()),
                    )
                    .unwrap();
                    Job {
                        grammar_revision: GRAMMAR_REVISION.into(),
                        language: SynLanguage,
                        compiler,
                    }
                    .analyze(input)
                })
                .await
                .map_err(|_| RuntimeError::Job(WorkerFailure::Internal))
            }
            Mode::Trace => {
                let mut trace: Trace = serde_json::from_str(TRACE).unwrap();
                trace.trace_id = format!("trace:{}", input.job_id);
                trace.source = input.request.source;
                trace.client_revision = input.request.client_revision;
                trace.source_sha256 = rustor_contracts::source::source_sha256(&trace.source);
                for step in &mut trace.snapshots[2..] {
                    step.stdout = format!("{MARK}\n");
                }
                trace.snapshots[2].events.push(TraceEvent::Print {
                    message: "Salida del doble de prueba".into(),
                    text: format!("{MARK}\n"),
                });
                Ok(WorkerResult::Trace {
                    trace: Box::new(trace),
                })
            }
            Mode::Diagnostics => Ok(WorkerResult::Diagnostics {
                stage: AnalysisStage::Compile,
                diagnostics: vec![Diagnostic {
                    origin: DiagnosticOrigin::Rustc,
                    severity: Severity::Error,
                    code: Some("E0382".into()),
                    message: format!("diagnóstico del doble de prueba: {MARK}"),
                    explanation: None,
                    span: None,
                    related: Vec::new(),
                }],
            }),
            Mode::AwaitDisconnect => {
                cancel.cancelled().await;
                self.cleaned.notify_one();
                Err(RuntimeError::Job(WorkerFailure::Timeout))
            }
            Mode::Limit => Err(RuntimeError::Job(WorkerFailure::Limit)),
            Mode::Timeout => Err(RuntimeError::Job(WorkerFailure::Timeout)),
            Mode::Internal => Err(RuntimeError::Job(WorkerFailure::Internal)),
            Mode::NotReady => unreachable!(),
        }
    }

    async fn sweep(&self, _startup: bool, _unconfirmed: &[Uuid]) -> Result<(), RuntimeError> {
        Ok(())
    }
}

struct TestServer {
    _directory: TempDir,
    addr: SocketAddr,
    stop: CancellationToken,
    api: JoinHandle<()>,
    runner: JoinHandle<()>,
    runtime: TestRuntime,
}

impl TestServer {
    async fn start(mode: Mode) -> Self {
        let directory = tempfile::tempdir().unwrap();
        let path = directory.path().join("runner.sock");
        let socket = UnixListener::bind(&path).unwrap();
        let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();
        let stop = CancellationToken::new();
        let runtime = TestRuntime {
            mode,
            jobs: Arc::default(),
            started: Arc::default(),
            cleaned: Arc::default(),
        };
        let runner_stop = stop.clone();
        let runner_runtime = runtime.clone();
        let runner = tokio::spawn(async move {
            rustor_runner::serve(&socket, runner_runtime, runner_stop)
                .await
                .unwrap()
        });
        let api_stop = stop.clone();
        let api = tokio::spawn(async move {
            axum::serve(listener, rustor_api::router(path))
                .with_graceful_shutdown(api_stop.cancelled_owned())
                .await
                .unwrap();
        });
        let server = Self {
            _directory: directory,
            addr,
            stop,
            api,
            runner,
            runtime,
        };
        timeout(Duration::from_secs(2), async {
            let want_ready = !matches!(mode, Mode::NotReady);
            loop {
                let (status, _, health) = exchange(addr, "GET", "/api/v1/health", &[]).await;
                if status == (if want_ready { 200 } else { 503 })
                    && health["runnerAvailable"] == true
                {
                    return;
                }
                tokio::time::sleep(Duration::from_millis(5)).await;
            }
        })
        .await
        .unwrap();
        server
    }

    async fn finish(self) {
        self.stop.cancel();
        timeout(Duration::from_secs(5), async {
            self.api.await.unwrap();
            self.runner.await.unwrap();
        })
        .await
        .unwrap();
    }
}

async fn send_request(addr: SocketAddr, method: &str, path: &str, body: &[u8]) -> TcpStream {
    let mut stream = TcpStream::connect(addr).await.unwrap();
    let header = format!("{method} {path} HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n", body.len());
    stream.write_all(header.as_bytes()).await.unwrap();
    stream.write_all(body).await.unwrap();
    stream
}

async fn exchange(addr: SocketAddr, method: &str, path: &str, body: &[u8]) -> (u16, String, Value) {
    let mut stream = send_request(addr, method, path, body).await;
    let mut buffer = String::new();
    timeout(Duration::from_secs(5), stream.read_to_string(&mut buffer))
        .await
        .unwrap()
        .unwrap();
    let (header, json) = buffer.split_once("\r\n\r\n").unwrap();
    (
        header
            .split_ascii_whitespace()
            .nth(1)
            .unwrap()
            .parse()
            .unwrap(),
        header.to_owned(),
        serde_json::from_str(json).unwrap(),
    )
}

fn payload(source: &str) -> Vec<u8> {
    serde_json::to_vec(&json!({ "contractVersion": "0.1", "clientRevision": 7, "source": source }))
        .unwrap()
}

#[tokio::test]
async fn preserves_trace_and_diagnostics_across_http_and_unix_without_logging_content() {
    let trace: Trace = serde_json::from_str(TRACE).unwrap();
    let source = format!("{}// {MARK}\r\n", trace.source);
    let server = TestServer::start(Mode::Trace).await;
    let (status, _, result) =
        exchange(server.addr, "POST", "/api/v1/analyze", &payload(&source)).await;
    assert_eq!(status, 200);
    assert_eq!(result["outcome"], "trace");
    assert_eq!(result["trace"]["source"], source);
    assert_eq!(result["trace"]["clientRevision"], 7);
    assert_eq!(
        result["trace"]["sourceSha256"],
        rustor_contracts::source::source_sha256(&source)
    );
    assert_eq!(result["sourceSha256"], result["trace"]["sourceSha256"]);
    Uuid::parse_str(result["requestId"].as_str().unwrap()).unwrap();
    assert!(result["trace"]["snapshots"][2]["stdout"]
        .as_str()
        .unwrap()
        .contains(MARK));
    server.finish().await;

    let server = TestServer::start(Mode::Diagnostics).await;
    let (status, _, result) =
        exchange(server.addr, "POST", "/api/v1/analyze", &payload(&source)).await;
    assert_eq!(status, 200);
    assert_eq!(result["outcome"], "diagnostics");
    assert_eq!(result["stage"], "compile");
    assert_eq!(result["diagnostics"][0]["code"], "E0382");
    assert!(result.get("trace").is_none());
    server.finish().await;
}

#[tokio::test]
async fn http_to_unix_runs_the_integrated_parser_compiler_and_engine() {
    let server = TestServer::start(Mode::Integrated).await;
    let (status, _, result) = exchange(
        server.addr,
        "POST",
        "/api/v1/analyze",
        &payload(INTEGRATION_MOVE),
    )
    .await;
    assert_eq!(status, 200);
    assert_eq!(result["outcome"], "trace");
    let trace: Trace = serde_json::from_value(result["trace"].clone()).unwrap();
    assert_eq!(trace.source, INTEGRATION_MOVE);
    assert_eq!(
        trace.source_sha256,
        rustor_contracts::source::source_sha256(INTEGRATION_MOVE)
    );
    assert_eq!(trace.client_revision, 7);
    assert_eq!(trace.grammar_revision, GRAMMAR_REVISION);
    assert_eq!(trace.snapshots.len(), 5);
    assert!(matches!(
        trace.snapshots[2].events.as_slice(),
        [TraceEvent::Move { .. }]
    ));

    let (status, _, result) = exchange(
        server.addr,
        "POST",
        "/api/v1/analyze",
        &payload(INTEGRATION_REJECTED),
    )
    .await;
    assert_eq!(status, 200);
    assert_eq!(result["outcome"], "diagnostics");
    assert_eq!(result["stage"], "compile");
    assert_eq!(result["diagnostics"][0]["code"], "E0382");
    server.finish().await;
}

#[tokio::test]
async fn rejects_invalid_requests_before_admission_and_honors_both_size_boundaries() {
    let server = TestServer::start(Mode::Diagnostics).await;
    for invalid in [
        "{",
        r#"{"contractVersion":"0.2","clientRevision":7,"source":""}"#,
        r#"{"contractVersion":"0.1","clientRevision":-1,"source":""}"#,
        r#"{"contractVersion":"0.1","clientRevision":9007199254740992,"source":""}"#,
    ] {
        let (status, _, result) =
            exchange(server.addr, "POST", "/api/v1/analyze", invalid.as_bytes()).await;
        assert_eq!(status, 400);
        assert_eq!(result["error"]["code"], "invalid_request");
    }
    for extra in ["flags", "image", "mounts", "ast", "command", "path"] {
        let mut invalid: Value = serde_json::from_slice(&payload("")).unwrap();
        invalid[extra] = Value::Null;
        let (status, _, _) = exchange(
            server.addr,
            "POST",
            "/api/v1/analyze",
            &serde_json::to_vec(&invalid).unwrap(),
        )
        .await;
        assert_eq!(status, 400);
    }
    let mut at_body_limit = payload("");
    at_body_limit.resize(limits::HTTP_BODY_BYTES, b' ');
    let mut above_body_limit = at_body_limit.clone();
    above_body_limit.push(b' ');
    let at_source_limit = "á".repeat(limits::SOURCE_BYTES / 2);
    for body in [above_body_limit, payload(&(at_source_limit.clone() + "x"))] {
        let (status, _, result) = exchange(server.addr, "POST", "/api/v1/analyze", &body).await;
        assert_eq!(status, 413);
        assert_eq!(result["error"]["code"], "input_too_large");
    }
    assert_eq!(server.runtime.jobs.load(Ordering::Relaxed), 0);
    for body in [at_body_limit, payload(&at_source_limit)] {
        let (status, _, _) = exchange(server.addr, "POST", "/api/v1/analyze", &body).await;
        assert_eq!(status, 200);
    }
    assert_eq!(server.runtime.jobs.load(Ordering::Relaxed), 2);
    server.finish().await;
}

#[tokio::test]
async fn rejects_stdin_over_16kib_before_admission_and_accepts_exact_utf8_boundary() {
    let server = TestServer::start(Mode::Diagnostics).await;
    let request = |stdin: &str| {
        serde_json::to_vec(&json!({
            "contractVersion": "0.2",
            "clientRevision": 7,
            "source": "",
            "stdin": stdin,
        }))
        .unwrap()
    };
    let oversized = request(&format!("{}a", "á".repeat(limits::STDIN_BYTES / 2)));
    let (status, _, result) = exchange(server.addr, "POST", "/api/v1/analyze", &oversized).await;
    assert_eq!(status, 413);
    assert_eq!(result["error"]["code"], "input_too_large");
    assert_eq!(server.runtime.jobs.load(Ordering::Relaxed), 0);

    let boundary = request(&"á".repeat(limits::STDIN_BYTES / 2));
    let (status, _, _) = exchange(server.addr, "POST", "/api/v1/analyze", &boundary).await;
    assert_eq!(status, 200);
    assert_eq!(server.runtime.jobs.load(Ordering::Relaxed), 1);
    server.finish().await;
}

#[tokio::test]
async fn http_disconnect_cancels_the_active_unix_job() {
    let server = TestServer::start(Mode::AwaitDisconnect).await;
    let stream = send_request(
        server.addr,
        "POST",
        "/api/v1/analyze",
        &payload("fn main() {}"),
    )
    .await;
    timeout(Duration::from_secs(2), server.runtime.started.notified())
        .await
        .unwrap();
    drop(stream);
    timeout(Duration::from_secs(2), server.runtime.cleaned.notified())
        .await
        .unwrap();
    server.finish().await;
}

#[tokio::test]
async fn http_queue_expiration_returns_retry_after() {
    let server = TestServer::start(Mode::AwaitDisconnect).await;
    let body = payload("fn main() {}");
    let first = send_request(server.addr, "POST", "/api/v1/analyze", &body).await;
    timeout(Duration::from_secs(2), server.runtime.started.notified())
        .await
        .unwrap();
    let second = send_request(server.addr, "POST", "/api/v1/analyze", &body).await;
    timeout(Duration::from_secs(2), server.runtime.started.notified())
        .await
        .unwrap();
    let (status, headers, result) = exchange(server.addr, "POST", "/api/v1/analyze", &body).await;
    assert_eq!(status, 429);
    assert!(headers
        .lines()
        .any(|header| header.eq_ignore_ascii_case("retry-after: 2")));
    assert_eq!(result["error"]["code"], "busy");
    drop((first, second));
    server.finish().await;
}

#[tokio::test]
async fn translates_service_failures_and_reports_unverified_profile() {
    for (mode, status, code) in [
        (Mode::NotReady, 503, ErrorCode::RunnerUnavailable),
        (Mode::Limit, 422, ErrorCode::AnalysisLimitExceeded),
        (Mode::Timeout, 504, ErrorCode::AnalysisTimeout),
        (Mode::Internal, 500, ErrorCode::InternalError),
    ] {
        let server = TestServer::start(mode).await;
        let (actual_status, _, result) = exchange(
            server.addr,
            "POST",
            "/api/v1/analyze",
            &payload("fn main() {}"),
        )
        .await;
        assert_eq!(actual_status, status);
        assert_eq!(result["error"]["code"], serde_json::to_value(code).unwrap());
        assert!(result.get("trace").is_none());
        if matches!(mode, Mode::NotReady) {
            let (status, _, health) = exchange(server.addr, "GET", "/api/v1/health", &[]).await;
            assert_eq!(status, 503);
            assert_eq!(health["podmanProfileVerified"], false);
            assert_eq!(server.runtime.jobs.load(Ordering::Relaxed), 0);
        }
        server.finish().await;
    }
}
