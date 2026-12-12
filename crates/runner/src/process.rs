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
    Cleanup(u32),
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
    command.process_group(0);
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
    let group = Group(child.id().ok_or(ProcessError::Io)?);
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
    group.kill();
    if timeout(rustor_contracts::limits::CLEANUP_TIME, async {
        child.wait().await.map_err(|_| ())?;
        while !group.gone() {
            group.kill();
            tokio::time::sleep(Duration::from_millis(10)).await;
        }
        Ok::<_, ()>(())
    })
    .await
        != Ok(Ok(()))
    {
        return Err(ProcessError::Cleanup(group.0));
    }

    result
}

// The worker and all compiler/MIR descendants inherit a fresh process group.
// Drop also kills the group if the supervising future is interrupted.
pub(super) struct Group(pub u32);
impl Group {
    pub fn kill(&self) {
        if let Some(pid) = rustix::process::Pid::from_raw(self.0 as i32) {
            let _ = rustix::process::kill_process_group(pid, rustix::process::Signal::KILL);
        }
    }
    pub fn gone(&self) -> bool {
        rustix::process::Pid::from_raw(self.0 as i32).is_some_and(|pid| {
            rustix::process::test_kill_process_group(pid) == Err(rustix::io::Errno::SRCH)
        })
    }
}
impl Drop for Group {
    fn drop(&mut self) {
        self.kill();
    }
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

#[cfg(test)]
mod tree_tests {
    use super::*;
    use rustix::process::{test_kill_process, Pid};

    async fn descendant(path: &std::path::Path) -> Pid {
        timeout(Duration::from_secs(3), async {
            loop {
                if let Ok(text) = tokio::fs::read_to_string(path).await {
                    if let Ok(pid) = text.trim().parse::<i32>() {
                        return Pid::from_raw(pid).unwrap();
                    }
                }
                tokio::time::sleep(Duration::from_millis(5)).await;
            }
        })
        .await
        .unwrap()
    }
    async fn disappeared(pid: Pid) {
        timeout(Duration::from_secs(5), async {
            while test_kill_process(pid) != Err(rustix::io::Errno::SRCH) {
                tokio::time::sleep(Duration::from_millis(10)).await;
            }
        })
        .await
        .expect("descendant must be killed and reaped");
    }
    fn tree(path: &std::path::Path, wait: bool) -> Command {
        let mut command = Command::new("/bin/sh");
        command
            .args([
                "-c",
                if wait {
                    "sleep 30 >/dev/null 2>&1 & echo $! > \"$1\"; wait"
                } else {
                    "sleep 30 >/dev/null 2>&1 & echo $! > \"$1\""
                },
                "worker-fixture",
            ])
            .arg(path);
        command
    }
    #[tokio::test]
    async fn cancellation_and_deadline_remove_descendants() {
        for cancel_job in [true, false] {
            let root = tempfile::tempdir().unwrap();
            let path = root.path().join("child.pid");
            let stop = CancellationToken::new();
            let signal = stop.clone();
            let command = tree(&path, true);
            let task = tokio::spawn(async move {
                run(
                    command,
                    None,
                    Instant::now() + Duration::from_millis(500),
                    &stop,
                    1024,
                )
                .await
            });
            let pid = descendant(&path).await;
            if cancel_job {
                signal.cancel();
            }
            assert!(matches!(
                task.await.unwrap(),
                Err(ProcessError::Cancelled | ProcessError::Timeout)
            ));
            disappeared(pid).await;
        }
    }
    #[tokio::test]
    async fn normal_exit_cleans_a_surviving_background_process() {
        let root = tempfile::tempdir().unwrap();
        let path = root.path().join("child.pid");
        let output = run(
            tree(&path, false),
            None,
            Instant::now() + Duration::from_secs(3),
            &CancellationToken::new(),
            1024,
        )
        .await
        .unwrap();
        assert!(output.status.success());
        disappeared(descendant(&path).await).await;
    }
    #[tokio::test]
    async fn dropping_the_execution_future_kills_its_process_group() {
        let root = tempfile::tempdir().unwrap();
        let path = root.path().join("child.pid");
        let command = tree(&path, true);
        let task = tokio::spawn(async move {
            run(
                command,
                None,
                Instant::now() + Duration::from_secs(30),
                &CancellationToken::new(),
                1024,
            )
            .await
        });
        let pid = descendant(&path).await;
        task.abort();
        let _ = task.await;
        disappeared(pid).await;
    }
}
