//! Real worker + compiler, through the process runtime used in the image.
use rustor_contracts::{api::AnalyzeRequest, limits, CONTRACT_VERSION};
use rustor_runner::{
    supervised::{Config, ProcessRuntime},
    Runtime,
};
use rustor_runner_protocol::{unix_millis, WorkerRequest, WorkerResult};
use tokio_util::sync::CancellationToken;
use uuid::Uuid;

#[tokio::test]
async fn real_worker_probe_trace_compile_error_and_private_directory_cleanup() {
    let root = tempfile::tempdir().unwrap();
    let sysroot = std::process::Command::new("rustc")
        .args(["--print", "sysroot"])
        .output()
        .unwrap();
    assert!(sysroot.status.success());
    let rustc = std::path::PathBuf::from(String::from_utf8(sysroot.stdout).unwrap().trim())
        .join("bin/rustc");
    let runtime = ProcessRuntime::new(Config {
        worker: env!("CARGO_BIN_EXE_rustor-job").into(),
        work_root: root.path().join("jobs"),
        environment: vec![("RUSTOR_RUSTC".into(), rustc.into_os_string())],
    })
    .unwrap();
    runtime
        .sweep(true, &[])
        .await
        .unwrap_or_else(|_| panic!("startup cleanup"));
    assert!(runtime
        .verify()
        .await
        .unwrap_or_else(|_| panic!("real worker probe"))
        .valid());
    for (source, expected_trace) in [
        (
            "fn main() { let s = String::from(\"hola\"); let t = s; println!(\"{}\", t); }",
            true,
        ),
        (
            "fn main() { let s = String::from(\"hola\"); let t = s; println!(\"{}\", s); }",
            false,
        ),
    ] {
        let request = AnalyzeRequest {
            contract_version: CONTRACT_VERSION,
            client_revision: 1,
            source: source.into(),
            stdin: String::new(),
        };
        let input = WorkerRequest {
            request,
            job_id: Uuid::new_v4(),
            deadline_unix_ms: unix_millis() + 15_000,
        };
        let result = runtime
            .execute(
                input,
                tokio::time::Instant::now() + limits::JOB_TIME,
                CancellationToken::new(),
            )
            .await
            .unwrap_or_else(|_| panic!("real worker analysis"));
        assert_eq!(matches!(result, WorkerResult::Trace { .. }), expected_trace);
        if !expected_trace {
            assert!(matches!(
                result,
                WorkerResult::Diagnostics {
                    stage: rustor_contracts::api::AnalysisStage::Compile,
                    ..
                }
            ));
        }
        assert_eq!(
            std::fs::read_dir(root.path().join("jobs")).unwrap().count(),
            1,
            "only supervisor.lock should remain"
        );
    }
    assert!(
        ProcessRuntime::new(Config {
            worker: env!("CARGO_BIN_EXE_rustor-job").into(),
            work_root: root.path().join("jobs"),
            environment: vec![]
        })
        .is_err(),
        "second supervisor must not share active work storage"
    );
}
