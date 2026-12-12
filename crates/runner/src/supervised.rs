//! Local worker processes. The outer container is the isolation boundary.
use crate::{
    process::{self, Group, ProcessError},
    Runtime, RuntimeError,
};
use rustor_contracts::limits;
use rustor_runner_protocol::{Versions, WorkerFailure, WorkerRequest, WorkerResult, REQUEST_BYTES};
use std::{
    collections::HashMap,
    ffi::OsString,
    fs::{self, File, OpenOptions},
    io,
    os::unix::fs::{DirBuilderExt, OpenOptionsExt, PermissionsExt},
    path::PathBuf,
    sync::Mutex,
};
use tempfile::TempDir;
use tokio::{process::Command, time::Instant};
use tokio_util::sync::CancellationToken;
use uuid::Uuid;

pub struct Config {
    pub worker: PathBuf,
    pub work_root: PathBuf,
    /// Trusted deployment configuration; never populated from an HTTP request.
    pub environment: Vec<(OsString, OsString)>,
}
impl Config {
    pub fn from_env() -> Self {
        Self {
            worker: std::env::var_os("RUSTOR_JOB_BINARY")
                .map(PathBuf::from)
                .unwrap_or_else(|| "/usr/local/bin/rustor-job".into()),
            work_root: std::env::var_os("RUSTOR_WORK_ROOT")
                .map(PathBuf::from)
                .unwrap_or_else(|| "/work/jobs".into()),
            environment: [
                "RUSTOR_RUSTC",
                "RUSTOR_MIR",
                "RUSTOR_MIRI_SYSROOT",
                "LD_LIBRARY_PATH",
            ]
            .into_iter()
            .filter_map(|name| std::env::var_os(name).map(|value| (name.into(), value)))
            .collect(),
        }
    }
}

pub struct ProcessRuntime {
    config: Config,
    _lock: File,
    pending: Mutex<HashMap<Uuid, (TempDir, Option<Group>)>>,
}
impl ProcessRuntime {
    pub fn new(config: Config) -> io::Result<Self> {
        if !config.worker.is_absolute() || !config.work_root.is_absolute() {
            return Err(io::Error::other(
                "worker y directorio requieren rutas absolutas",
            ));
        }
        fs::DirBuilder::new()
            .recursive(true)
            .mode(0o700)
            .create(&config.work_root)?;
        let metadata = fs::symlink_metadata(&config.work_root)?;
        if !metadata.is_dir() || metadata.permissions().mode() & 0o077 != 0 {
            return Err(io::Error::other(
                "el directorio de trabajos debe ser privado (0700)",
            ));
        }
        let lock = OpenOptions::new()
            .write(true)
            .create(true)
            .truncate(false)
            .mode(0o600)
            .open(config.work_root.join("supervisor.lock"))?;
        lock.try_lock().map_err(io::Error::other)?;
        Ok(Self {
            config,
            _lock: lock,
            pending: Mutex::new(HashMap::new()),
        })
    }

    async fn worker(
        &self,
        id: Uuid,
        mode: &str,
        input: Option<Vec<u8>>,
        deadline: Instant,
        cancel: &CancellationToken,
    ) -> Result<Vec<u8>, RuntimeError> {
        let directory = tempfile::Builder::new()
            .prefix("job-")
            .tempdir_in(&self.config.work_root)
            .map_err(|_| RuntimeError::Job(WorkerFailure::Unavailable))?;
        let mut command = Command::new(&self.config.worker);
        command
            .arg(mode)
            .current_dir(directory.path())
            .env_clear()
            .envs(self.config.environment.iter().cloned())
            .env("HOME", "/nonexistent")
            .env("TMPDIR", directory.path());
        let result = process::run(
            command,
            input,
            deadline,
            cancel,
            limits::WORKER_OUTPUT_BYTES,
        )
        .await;
        if let Err(ProcessError::Cleanup(pid)) = &result {
            self.pending
                .lock()
                .unwrap()
                .insert(id, (directory, Some(Group(*pid))));
            return Err(RuntimeError::UnconfirmedCleanup);
        }
        // Retain the directory and the admission permit until cleanup succeeds.
        if fs::remove_dir_all(directory.path()).is_err() {
            self.pending.lock().unwrap().insert(id, (directory, None));
            return Err(RuntimeError::UnconfirmedCleanup);
        }
        let output = result.map_err(|error| {
            RuntimeError::Job(match error {
                ProcessError::Timeout | ProcessError::Cancelled => WorkerFailure::Timeout,
                ProcessError::Limit => WorkerFailure::Limit,
                _ => WorkerFailure::Unavailable,
            })
        })?;
        if !output.status.success() {
            use std::os::unix::process::ExitStatusExt;
            return Err(RuntimeError::Job(
                if matches!(output.status.signal(), Some(24 | 25)) {
                    WorkerFailure::Limit
                } else {
                    WorkerFailure::Unavailable
                },
            ));
        }
        Ok(output.stdout)
    }
}
impl Runtime for ProcessRuntime {
    async fn verify(&self) -> Result<Versions, RuntimeError> {
        let bytes = self
            .worker(
                Uuid::nil(),
                "probe",
                None,
                Instant::now() + limits::JOB_TIME,
                &CancellationToken::new(),
            )
            .await?;
        let versions: Versions = serde_json::from_slice(&bytes)
            .map_err(|_| RuntimeError::Job(WorkerFailure::Unavailable))?;
        if !versions.valid() {
            return Err(RuntimeError::Job(WorkerFailure::Unavailable));
        }
        Ok(versions)
    }
    async fn available(&self) -> bool {
        self.config.worker.is_file()
            && self.config.work_root.is_dir()
            && self.pending.lock().unwrap().is_empty()
    }
    async fn execute(
        &self,
        input: WorkerRequest,
        deadline: Instant,
        cancel: CancellationToken,
    ) -> Result<WorkerResult, RuntimeError> {
        let mut payload = Vec::new();
        rustor_runner_protocol::send(&mut payload, &input, REQUEST_BYTES)
            .await
            .map_err(|_| RuntimeError::Job(WorkerFailure::Internal))?;
        let bytes = self
            .worker(input.job_id, "analyze", Some(payload), deadline, &cancel)
            .await?;
        let result: WorkerResult = serde_json::from_slice(&bytes)
            .map_err(|_| RuntimeError::Job(WorkerFailure::Internal))?;
        if !result.valid_for(&input.request) {
            return Err(RuntimeError::Job(WorkerFailure::Internal));
        }
        Ok(result)
    }
    async fn sweep(&self, startup: bool, _: &[Uuid]) -> Result<(), RuntimeError> {
        // An exclusive lifetime lock prevents sweeping another supervisor's work.
        let mut pending = self.pending.lock().unwrap();
        pending.retain(|_, (directory, group)| {
            if let Some(group) = group {
                group.kill();
                if !group.gone() {
                    return true;
                }
            }
            fs::remove_dir_all(directory.path()).is_err()
        });
        if !pending.is_empty() {
            return Err(RuntimeError::UnconfirmedCleanup);
        }
        if startup {
            for entry in fs::read_dir(&self.config.work_root)
                .map_err(|_| RuntimeError::UnconfirmedCleanup)?
            {
                let entry = entry.map_err(|_| RuntimeError::UnconfirmedCleanup)?;
                if entry.file_name().to_string_lossy().starts_with("job-") {
                    let kind = entry
                        .file_type()
                        .map_err(|_| RuntimeError::UnconfirmedCleanup)?;
                    let result = if kind.is_dir() {
                        fs::remove_dir_all(entry.path())
                    } else {
                        fs::remove_file(entry.path())
                    };
                    result.map_err(|_| RuntimeError::UnconfirmedCleanup)?;
                }
            }
        }
        Ok(())
    }
}
