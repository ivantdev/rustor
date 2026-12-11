#![allow(
    clippy::unwrap_used,
    clippy::panic,
    reason = "las pruebas fallan explícitamente ante errores"
)]

use std::io::Write;
use std::process::Command;
use std::time::{Duration, Instant};

use rustor_compiler::process::{
    run_bounded, run_bounded_with_stderr_limit, ProcessError, ProcessLimits,
};

const HELPER_VARIABLE: &str = "RUSTOR_PROCESS_HELPER";

fn helper(mode: &str) -> Command {
    let mut command = Command::new(std::env::current_exe().unwrap());
    command
        .args([
            "--exact",
            "helper_process",
            "--ignored",
            "--nocapture",
            "--test-threads=1",
        ])
        .env(HELPER_VARIABLE, mode);
    command
}

#[test]
#[ignore = "proceso auxiliar invocado por las demás pruebas"]
fn helper_process() {
    match std::env::var(HELPER_VARIABLE).as_deref() {
        Ok("hang") => std::thread::sleep(Duration::from_secs(120)),
        Ok("flood") => {
            let mut stdout = std::io::stdout().lock();
            let line = [b'x'; 1024];
            loop {
                if stdout.write_all(&line).is_err() {
                    break;
                }
            }
        }
        Ok("echo") => {
            let mut stderr = std::io::stderr().lock();
            stderr.write_all(b"rustor-stderr").unwrap();
        }
        Ok("flood-stderr") => {
            let mut stderr = std::io::stderr().lock();
            while stderr.write_all(&[b'e'; 1024]).is_ok() {}
        }
        _ => {}
    }
}

fn limits(timeout: Duration, output_limit: usize) -> ProcessLimits {
    ProcessLimits {
        deadline: Instant::now() + timeout,
        output_limit,
    }
}

#[test]
fn completed_process_returns_its_output() {
    let output = run_bounded(helper("echo"), limits(Duration::from_secs(60), 1 << 20)).unwrap();
    assert!(output.status.success());
    assert!(String::from_utf8_lossy(&output.stderr).contains("rustor-stderr"));
}

#[test]
fn hanging_process_is_terminated_at_the_deadline() {
    let started = Instant::now();
    let result = run_bounded(helper("hang"), limits(Duration::from_millis(500), 1 << 20));
    assert!(
        matches!(result, Err(ProcessError::Timeout(_))),
        "{result:?}"
    );
    assert!(
        started.elapsed() < Duration::from_secs(30),
        "la terminación debe ser rápida"
    );
}

#[test]
fn flooding_process_is_terminated_at_the_output_limit() {
    let result = run_bounded(helper("flood"), limits(Duration::from_secs(60), 64 * 1024));
    assert!(
        matches!(result, Err(ProcessError::OutputLimitExceeded(65536))),
        "{result:?}"
    );
}

#[test]
fn missing_program_is_a_spawn_error() {
    let command = Command::new("rustor-programa-que-no-existe");
    let result = run_bounded(command, limits(Duration::from_secs(5), 1024));
    assert!(matches!(result, Err(ProcessError::Spawn(_))), "{result:?}");
}

#[test]
fn compiler_stderr_stops_before_the_larger_trace_protocol_limit() {
    let result = run_bounded_with_stderr_limit(
        helper("flood-stderr"),
        limits(Duration::from_secs(5), 9 * 1024 * 1024),
        4096,
    );
    assert!(matches!(result, Err(ProcessError::OutputLimitExceeded(_))));
}
