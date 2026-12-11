//! Ejecución acotada de un proceso: plazo de pared, salida combinada máxima y terminación confirmada.

use std::io::Read;
use std::process::{Child, Command, ExitStatus, Stdio};
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::sync::mpsc::{self, Receiver};
use std::sync::Arc;
use std::thread;
use std::time::{Duration, Instant};

const POLL_INTERVAL: Duration = Duration::from_millis(5);
const READER_GRACE: Duration = Duration::from_secs(2);
const KILL_GRACE: Duration = Duration::from_secs(5);
const CHUNK_BYTES: usize = 8 * 1024;

#[derive(Debug)]
pub struct ProcessOutput {
    pub status: ExitStatus,
    pub stdout: Vec<u8>,
    pub stderr: Vec<u8>,
}

#[derive(Debug, thiserror::Error)]
pub enum ProcessError {
    #[error("no se pudo iniciar el proceso: {0}")]
    Spawn(#[source] std::io::Error),
    #[error("no se pudo esperar al proceso: {0}")]
    Wait(#[source] std::io::Error),
    #[error("se agotó el plazo de {0:?}; el proceso fue terminado")]
    Timeout(Duration),
    #[error("la salida superó {0} bytes; el proceso fue terminado")]
    OutputLimitExceeded(usize),
    #[error("no se pudo confirmar la terminación del proceso")]
    CleanupUnconfirmed,
}

#[derive(Debug, Clone, Copy)]
pub struct ProcessLimits {
    pub deadline: Instant,
    pub output_limit: usize,
}

struct Shared {
    total: AtomicUsize,
    exceeded: AtomicBool,
    limit: usize,
}

fn spawn_reader(
    mut stream: impl Read + Send + 'static,
    shared: Arc<Shared>,
    stream_limit: usize,
) -> Receiver<Vec<u8>> {
    let (sender, receiver) = mpsc::channel();
    thread::spawn(move || {
        let mut collected = Vec::new();
        let mut chunk = vec![0_u8; CHUNK_BYTES];
        loop {
            match stream.read(&mut chunk) {
                Ok(0) | Err(_) => break,
                Ok(read) => {
                    let total = shared.total.fetch_add(read, Ordering::SeqCst) + read;
                    if total > shared.limit || collected.len() + read > stream_limit {
                        shared.exceeded.store(true, Ordering::SeqCst);
                        break;
                    }
                    collected.extend_from_slice(chunk.get(..read).unwrap_or_default());
                }
            }
        }
        let _ignored = sender.send(collected);
    });
    receiver
}

/// Ejecuta el comando sin entrada estándar. Al vencer el plazo o superar la salida, termina el proceso
/// y solo devuelve después de confirmar que salió.
pub fn run_bounded(command: Command, limits: ProcessLimits) -> Result<ProcessOutput, ProcessError> {
    run_bounded_with_stderr_limit(command, limits, limits.output_limit)
}

/// A trace-producing driver has a larger stdout protocol, while compiler
/// diagnostics on stderr retain the independent compiler-output budget.
pub fn run_bounded_with_stderr_limit(
    mut command: Command,
    limits: ProcessLimits,
    stderr_limit: usize,
) -> Result<ProcessOutput, ProcessError> {
    command
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
    let mut child = command.spawn().map_err(ProcessError::Spawn)?;
    let shared = Arc::new(Shared {
        total: AtomicUsize::new(0),
        exceeded: AtomicBool::new(false),
        limit: limits.output_limit,
    });
    let stdout = child
        .stdout
        .take()
        .map(|stream| spawn_reader(stream, Arc::clone(&shared), limits.output_limit));
    let stderr = child
        .stderr
        .take()
        .map(|stream| spawn_reader(stream, Arc::clone(&shared), stderr_limit));
    let started = Instant::now();
    let status = loop {
        if shared.exceeded.load(Ordering::SeqCst) {
            terminate(&mut child)?;
            return Err(ProcessError::OutputLimitExceeded(limits.output_limit));
        }
        match child.try_wait() {
            Ok(Some(status)) => break status,
            Ok(None) => {}
            Err(error) => {
                terminate(&mut child)?;
                return Err(ProcessError::Wait(error));
            }
        }
        if Instant::now() >= limits.deadline {
            terminate(&mut child)?;
            return Err(ProcessError::Timeout(
                limits.deadline.saturating_duration_since(started),
            ));
        }
        thread::sleep(POLL_INTERVAL);
    };
    let stdout = collect(stdout)?;
    let stderr = collect(stderr)?;
    if shared.exceeded.load(Ordering::SeqCst) {
        return Err(ProcessError::OutputLimitExceeded(limits.output_limit));
    }
    Ok(ProcessOutput {
        status,
        stdout,
        stderr,
    })
}

fn collect(receiver: Option<Receiver<Vec<u8>>>) -> Result<Vec<u8>, ProcessError> {
    match receiver {
        None => Ok(Vec::new()),
        Some(receiver) => receiver
            .recv_timeout(READER_GRACE)
            .map_err(|_| ProcessError::CleanupUnconfirmed),
    }
}

fn terminate(child: &mut Child) -> Result<(), ProcessError> {
    if let Ok(Some(_)) = child.try_wait() {
        return Ok(());
    }
    let _already_exited = child.kill();
    let limit = Instant::now() + KILL_GRACE;
    loop {
        match child.try_wait() {
            Ok(Some(_)) => return Ok(()),
            Ok(None) if Instant::now() < limit => thread::sleep(POLL_INTERVAL),
            _ => return Err(ProcessError::CleanupUnconfirmed),
        }
    }
}
