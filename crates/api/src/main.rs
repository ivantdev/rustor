use rustor_runner::supervised::{Config, ProcessRuntime};
use std::{future::IntoFuture, io, os::unix::fs::DirBuilderExt, path::PathBuf, time::Duration};
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio_util::sync::CancellationToken;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let address = std::env::var("RUSTOR_API_ADDR").unwrap_or_else(|_| "127.0.0.1:3000".into());
    if std::env::args().nth(1).as_deref() == Some("healthcheck") {
        tokio::time::timeout(Duration::from_secs(3), async {
            let port = address
                .rsplit(':')
                .next()
                .ok_or_else(|| io::Error::other("puerto inválido"))?;
            let mut stream = tokio::net::TcpStream::connect(format!("127.0.0.1:{port}")).await?;
            stream
                .write_all(
                    b"GET /api/v1/health HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n",
                )
                .await?;
            let mut status = [0; 12];
            stream.read_exact(&mut status).await?;
            if &status != b"HTTP/1.1 200" {
                return Err(io::Error::other("análisis no disponible"));
            }
            Ok::<_, io::Error>(())
        })
        .await??;
        return Ok(());
    }
    let socket = std::env::var_os("RUSTOR_RUNNER_SOCKET")
        .map(PathBuf::from)
        .unwrap_or_else(|| "/work/run/runner.sock".into());
    std::fs::DirBuilder::new()
        .recursive(true)
        .mode(0o700)
        .create(socket.parent().ok_or("directorio del socket inválido")?)?;
    let runtime = ProcessRuntime::new(Config::from_env())?;
    let shutdown = CancellationToken::new();
    let runner_shutdown = shutdown.clone();
    let runner_socket = socket.clone();
    let mut supervisor =
        tokio::spawn(
            async move { rustor_runner::run(&runner_socket, runtime, runner_shutdown).await },
        );
    let root = std::env::var_os("RUSTOR_WEB_ROOT")
        .map(PathBuf::from)
        .unwrap_or_else(|| "/srv".into());
    let listener = tokio::net::TcpListener::bind(address).await?;
    let server_shutdown = shutdown.clone();
    let server = axum::serve(listener, rustor_api::static_files::app(socket, root))
        .with_graceful_shutdown(server_shutdown.cancelled_owned())
        .into_future();
    tokio::pin!(server);
    let mut sigterm = tokio::signal::unix::signal(tokio::signal::unix::SignalKind::terminate())?;
    let supervisor_finished;
    let server_finished;
    let result = tokio::select! {
        _ = tokio::signal::ctrl_c() => { supervisor_finished = false; server_finished = false; Ok(()) },
        _ = sigterm.recv() => { supervisor_finished = false; server_finished = false; Ok(()) },
        result = &mut supervisor => { supervisor_finished = true; server_finished = false; result.map_err(io::Error::other).and_then(|r| r).and(Err(io::Error::other("el supervisor terminó"))) },
        result = &mut server => { supervisor_finished = false; server_finished = true; result },
    };
    shutdown.cancel();
    // SIGTERM first cancels workers, then waits for process and directory cleanup.
    if !supervisor_finished {
        supervisor.await??;
    }
    if !server_finished {
        server.await?;
    }
    result?;
    Ok(())
}
