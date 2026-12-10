use std::io;
use std::process::{ExitStatus, Stdio};
use std::time::Duration;

use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::process::Command;
use tokio::time::{timeout, Instant};
use tokio_util::sync::CancellationToken;

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub(super) enum ProcessError {
    Timeout,
    Limit,
    Cancelled,
    Io,
}

pub(super) struct Output {
    pub status: ExitStatus,
    pub stdout: Vec<u8>,
}

pub(super) async fn run(
    mut command: Command,
    input: Option<Vec<u8>>,
    deadline: Instant,
    cancel: &CancellationToken,
    limit: usize,
) -> Result<Output, ProcessError> {
    if cancel.is_cancelled() {
        return Err(ProcessError::Cancelled);
    }
    if Instant::now() >= deadline {
        return Err(ProcessError::Timeout);
    }
    let mut child = command
        .stdin(if input.is_some() {
            Stdio::piped()
        } else {
            Stdio::null()
        })
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .kill_on_drop(true)
        .spawn()
        .map_err(|_| ProcessError::Io)?;
    let mut stdout = child.stdout.take().expect("stdout acotado");
    let mut stderr = child.stderr.take().expect("stderr acotado");
    let stdin = child.stdin.take();
    let result = {
        let write = async move {
            if let (Some(mut writer), Some(input)) = (stdin, input) {
                if let Err(error) = writer.write_all(&input).await {
                    if error.kind() != io::ErrorKind::BrokenPipe {
                        return Err(ProcessError::Io);
                    }
                }
                let _ = writer.shutdown().await;
            }
            Ok(())
        };
        let drain = async move {
            let mut bytes = Vec::new();
            let mut out_open = true;
            let mut err_open = true;
            let mut out_buffer = [0u8; 8192];
            let mut err_buffer = [0u8; 8192];
            let mut remaining = limit;
            while out_open || err_open {
                let (is_stdout, size) = tokio::select! {
                    result = stdout.read(&mut out_buffer), if out_open => (true, result),
                    result = stderr.read(&mut err_buffer), if err_open => (false, result),
                };
                let size = size.map_err(|_| ProcessError::Io)?;
                if size > remaining {
                    return Err(ProcessError::Limit);
                }
                remaining -= size;
                if is_stdout {
                    bytes.extend_from_slice(&out_buffer[..size]);
                    out_open = size != 0;
                } else {
                    err_open = size != 0;
                }
            }
            Ok(bytes)
        };
        let wait = async { child.wait().await.map_err(|_| ProcessError::Io) };
        let complete = async {
            let ((), stdout, status) = tokio::try_join!(write, drain, wait)?;
            Ok(Output { status, stdout })
        };
        tokio::select! {
            biased;
            _ = cancel.cancelled() => Err(ProcessError::Cancelled),
            _ = tokio::time::sleep_until(deadline) => Err(ProcessError::Timeout),
            result = complete => result,
        }
    };
    if result.is_err() {
        let _ = child.start_kill();
        let _ = timeout(Duration::from_millis(100), child.wait()).await;
    }
    result
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn output_limit_is_combined_and_stderr_is_not_returned() {
        let mut command = Command::new("/bin/sh");
        command.args(["-c", "printf 12345; printf 67890 >&2"]);
        let stop = CancellationToken::new();
        let result = run(
            command,
            None,
            Instant::now() + Duration::from_secs(1),
            &stop,
            9,
        )
        .await;
        assert!(matches!(result, Err(ProcessError::Limit)));
        let mut command = Command::new("/bin/sh");
        command.args(["-c", "printf 12345; printf 67890 >&2"]);
        let output = run(
            command,
            None,
            Instant::now() + Duration::from_secs(1),
            &stop,
            10,
        )
        .await
        .unwrap();
        assert!(output.status.success());
        assert_eq!(output.stdout, b"12345");
    }

    #[tokio::test]
    async fn deadline_terminates_the_cli_process() {
        let mut command = Command::new("sleep");
        command.arg("5");
        let result = run(
            command,
            None,
            Instant::now() + Duration::from_millis(30),
            &CancellationToken::new(),
            128,
        )
        .await;
        assert!(matches!(result, Err(ProcessError::Timeout)));
    }
}
