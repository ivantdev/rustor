use std::{path::PathBuf, time::Duration};
use tokio::{
    io::{AsyncReadExt, AsyncWriteExt},
    net::{TcpListener, TcpStream},
};

#[tokio::test]
async fn same_origin_files_spa_cache_mime_and_missing_api_routes() {
    let root = tempfile::tempdir().unwrap();
    std::fs::create_dir(root.path().join("assets")).unwrap();
    std::fs::write(root.path().join("index.html"), "<main>Rustor</main>").unwrap();
    std::fs::write(root.path().join("assets/app.js"), "console.log('Rustor')").unwrap();
    let outside = tempfile::tempdir().unwrap();
    std::fs::write(outside.path().join("secret.txt"), "private").unwrap();
    std::os::unix::fs::symlink(
        outside.path().join("secret.txt"),
        root.path().join("secret.txt"),
    )
    .unwrap();
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    let stop = tokio_util::sync::CancellationToken::new();
    let signal = stop.clone();
    let app = rustor_api::static_files::app(
        PathBuf::from("/nonexistent/runner.sock"),
        root.path().into(),
    );
    let server = tokio::spawn(async move {
        axum::serve(listener, app)
            .with_graceful_shutdown(signal.cancelled_owned())
            .await
            .unwrap();
    });
    for (path, status, content_type, content) in [
        ("/", 200, "text/html", "<main>Rustor</main>"),
        ("/workspace", 200, "text/html", "<main>Rustor</main>"),
        (
            "/assets/app.js",
            200,
            "text/javascript",
            "console.log('Rustor')",
        ),
        ("/assets/missing.js", 404, "", ""),
        ("/assets/missing", 404, "", ""),
        ("/api", 404, "", ""),
        ("/api/unknown", 404, "", ""),
        ("/secret.txt", 404, "", ""),
        ("/%2e%2e/secret.txt", 404, "", ""),
    ] {
        let mut stream = TcpStream::connect(addr).await.unwrap();
        stream
            .write_all(
                format!("GET {path} HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n")
                    .as_bytes(),
            )
            .await
            .unwrap();
        let mut bytes = Vec::new();
        tokio::time::timeout(Duration::from_secs(3), stream.read_to_end(&mut bytes))
            .await
            .unwrap()
            .unwrap();
        let response = String::from_utf8(bytes).unwrap();
        assert!(
            response.starts_with(&format!("HTTP/1.1 {status}")),
            "{path}: {response}"
        );
        assert!(response.contains(content_type));
        assert!(response.ends_with(content));
        assert!(response.contains("x-content-type-options: nosniff"));
        if path == "/assets/app.js" {
            assert!(response.contains("max-age=31536000, immutable"));
        }
        if path == "/" {
            assert!(response.contains("cache-control: no-cache"));
        }
    }
    stop.cancel();
    server.await.unwrap();
}
