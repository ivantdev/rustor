use std::path::PathBuf;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let socket = std::env::var_os("RUSTOR_RUNNER_SOCKET")
        .map(PathBuf::from)
        .ok_or("falta RUSTOR_RUNNER_SOCKET")?;
    let address = std::env::var("RUSTOR_API_ADDR").unwrap_or_else(|_| "127.0.0.1:3000".into());
    let listener = tokio::net::TcpListener::bind(address).await?;
    let mut sigterm = tokio::signal::unix::signal(tokio::signal::unix::SignalKind::terminate())?;
    axum::serve(listener, rustor_api::router(socket))
        .with_graceful_shutdown(async move {
            tokio::select! {
                _ = tokio::signal::ctrl_c() => {},
                _ = sigterm.recv() => {},
            }
        })
        .await?;
    Ok(())
}
