use std::path::PathBuf;

use rustor_runner::podman::Podman;
use tokio_util::sync::CancellationToken;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let socket = std::env::var_os("RUSTOR_RUNNER_SOCKET")
        .map(PathBuf::from)
        .ok_or("falta RUSTOR_RUNNER_SOCKET")?;
    let image = std::env::var("RUSTOR_JOB_IMAGE").map_err(|_| "falta RUSTOR_JOB_IMAGE")?;
    let podman = Podman::new(image)?;
    let shutdown = CancellationToken::new();
    let signal = shutdown.clone();
    let mut sigterm = tokio::signal::unix::signal(tokio::signal::unix::SignalKind::terminate())?;
    tokio::spawn(async move {
        tokio::select! {
            _ = tokio::signal::ctrl_c() => {},
            _ = sigterm.recv() => {},
        }
        signal.cancel();
    });
    rustor_runner::run(&socket, podman, shutdown).await?;
    Ok(())
}
