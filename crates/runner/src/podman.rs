use std::collections::HashSet;
use std::io;
use std::sync::Mutex;

use rustor_contracts::{json_len_within, limits};
use rustor_runner_protocol::{
    unix_millis, ProfileProbe, Versions, WorkerFailure, WorkerRequest, WorkerResult, REQUEST_BYTES,
    SWAP_BYTES, WORKER_GID, WORKER_UID,
};
use serde_json::Value;
use tokio::process::Command;
use tokio::time::Instant;
use tokio_util::sync::CancellationToken;
use uuid::Uuid;

use crate::process::{self, Output, ProcessError};
use crate::{Runtime, RuntimeError};

const LABEL_JOB: &str = "org.rustor.job=0.1";
const LABEL_EXPIRY: &str = "org.rustor.deadline-unix-ms";
const PREFIX: &str = "rustor-job-";
const RUNTIME_OUTPUT_BYTES: usize = 256 * 1024;

pub struct Podman {
    image: String,
    active: Mutex<HashSet<Uuid>>,
    availability: tokio::sync::Mutex<()>,
}

impl Podman {
    pub fn new(image: String) -> io::Result<Self> {
        let valid = image.rsplit_once("@sha256:").is_some_and(|(name, digest)| {
            name.as_bytes()
                .first()
                .is_some_and(u8::is_ascii_alphanumeric)
                && name
                    .bytes()
                    .all(|byte| byte.is_ascii_alphanumeric() || b"./:_-".contains(&byte))
                && is_container_id(digest)
        });
        if !valid {
            return Err(io::Error::new(
                io::ErrorKind::InvalidInput,
                "la imagen de Rustor debe estar fijada por digest sha256",
            ));
        }
        Ok(Self {
            image,
            active: Mutex::default(),
            availability: tokio::sync::Mutex::default(),
        })
    }

    fn create_args(&self, id: Uuid, expires: u64, probe: bool) -> Vec<String> {
        let mut args: Vec<String> = [
            "create",
            "--pull=never",
            "--network=none",
            "--pid=private",
            "--ipc=none",
            "--uts=private",
            "--cgroupns=private",
            "--userns=auto:size=16384",
            "--cgroups=enabled",
            "--cap-drop=ALL",
            "--security-opt=no-new-privileges",
            "--read-only",
            "--read-only-tmpfs=false",
            "--image-volume=ignore",
            "--no-hosts",
            "--no-hostname",
            "--http-proxy=false",
            "--log-driver=none",
            "--restart=no",
            "--no-healthcheck",
            "--systemd=false",
            "--env=TMPDIR=/work",
            "--workdir=/work",
            "--entrypoint=/usr/local/bin/rustor-job",
            "--label",
            LABEL_JOB,
        ]
        .into_iter()
        .map(str::to_owned)
        .collect();
        args.extend([
            format!("--name={PREFIX}{id}"),
            format!("--label={LABEL_EXPIRY}={expires}"),
            format!("--user={WORKER_UID}:{WORKER_GID}"),
            format!("--mount=type=tmpfs,destination=/work,rw,nodev,nosuid,noexec,tmpfs-size={},tmpfs-mode=0700,U=true", limits::JOB_TMP_BYTES),
            format!("--cpus={}", limits::JOB_CPUS),
            format!("--memory={}", limits::JOB_MEMORY_BYTES),
            format!("--memory-swap={}", limits::JOB_MEMORY_BYTES + SWAP_BYTES),
            format!("--pids-limit={}", limits::JOB_PIDS),
            format!("--timeout={}", limits::JOB_TIME.as_secs()),
        ]);
        if !probe {
            args.push("--interactive".into());
        }
        args.push(self.image.clone());
        args.push(if probe {
            "probe".into()
        } else {
            "analyze".into()
        });
        args
    }

    async fn isolated(
        &self,
        job_id: Uuid,
        expiry: u64,
        input: Option<Vec<u8>>,
        deadline: Instant,
        cancel: &CancellationToken,
    ) -> Result<Vec<u8>, RuntimeError> {
        self.active.lock().unwrap().insert(job_id);
        let internal_name = format!("{PREFIX}{job_id}");
        let mut container = None;
        let result = self
            .run_container(job_id, expiry, input, deadline, cancel, &mut container)
            .await;
        let cleanup = remove(
            container.as_deref().unwrap_or(&internal_name),
            Instant::now() + limits::CLEANUP_TIME,
        )
        .await;
        self.active.lock().unwrap().remove(&job_id);
        if cleanup.is_err() {
            return Err(RuntimeError::UnconfirmedCleanup);
        }
        result
    }

    async fn run_container(
        &self,
        job_id: Uuid,
        expiry: u64,
        input: Option<Vec<u8>>,
        deadline: Instant,
        cancel: &CancellationToken,
        container: &mut Option<String>,
    ) -> Result<Vec<u8>, RuntimeError> {
        let probe = input.is_none();
        let created = process::run(
            command(&self.create_args(job_id, expiry, probe)),
            None,
            deadline,
            cancel,
            RUNTIME_OUTPUT_BYTES,
        )
        .await
        .map_err(runtime_error)?;
        if !created.status.success() {
            return Err(RuntimeError::Job(WorkerFailure::Unavailable));
        }
        let id = std::str::from_utf8(&created.stdout)
            .map(str::trim)
            .ok()
            .filter(|id| is_container_id(id))
            .ok_or(RuntimeError::Job(WorkerFailure::Unavailable))?;
        let id = container.insert(id.to_owned()).as_str();

        let inspected = process::run(
            command(&["container", "inspect", id]),
            None,
            deadline,
            cancel,
            RUNTIME_OUTPUT_BYTES,
        )
        .await
        .map_err(runtime_error)?;
        let config: Value = from_output(inspected)?;
        let mounts = &config[0]["Mounts"];
        let digest = self.image.rsplit_once('@').expect("digest validado").1;
        if !(mounts.is_null()
            || mounts.as_array().is_some_and(|mounts| {
                mounts
                    .iter()
                    .all(|mount| mount["Type"] == "tmpfs" && mount["Destination"] == "/work")
            }))
            || config[0]["HostConfig"]["ReadonlyRootfs"] != true
            || config[0]["ImageDigest"] != digest
        {
            return Err(RuntimeError::Job(WorkerFailure::Unavailable));
        }
        let mut args = vec!["start", "--attach", "--sig-proxy=false"];
        if !probe {
            args.push("--interactive");
        }
        args.push(id);
        let output = process::run(
            command(&args),
            input,
            deadline,
            cancel,
            limits::WORKER_OUTPUT_BYTES,
        )
        .await
        .map_err(runtime_error)?;
        if output.status.success() {
            return Ok(output.stdout);
        }
        let state = process::run(
            command(&["container", "inspect", "--format={{.State.OOMKilled}}", id]),
            None,
            deadline,
            cancel,
            RUNTIME_OUTPUT_BYTES,
        )
        .await
        .map_err(runtime_error)?;
        if state.status.success() && state.stdout.trim_ascii() == b"true" {
            return Err(RuntimeError::Job(WorkerFailure::Limit));
        }
        Err(RuntimeError::Job(
            if probe || output.status.code() == Some(125) {
                WorkerFailure::Unavailable
            } else {
                WorkerFailure::Internal
            },
        ))
    }
}

impl Runtime for Podman {
    async fn available(&self) -> bool {
        // Running workers verify their actual controls before reading source.
        // Global Podman info/image queries compete with create/start's storage
        // locks and are not a reliable liveness probe while work is in flight.
        if !self.active.lock().unwrap().is_empty() {
            return true;
        }
        let _check = self.availability.lock().await;
        let deadline = Instant::now() + limits::CLEANUP_TIME;
        let cancel = CancellationToken::new();
        let image = async {
            let output = process::run(
                command(&["image", "exists", self.image.as_str()]),
                None,
                deadline,
                &cancel,
                RUNTIME_OUTPUT_BYTES,
            )
            .await
            .map_err(runtime_error)?;
            if !output.status.success() {
                return Err(RuntimeError::Job(WorkerFailure::Unavailable));
            }
            Ok(())
        };
        let result = tokio::try_join!(host_controls(deadline, &cancel), image);
        if let Err(error) = &result {
            let reason = match error {
                RuntimeError::Job(failure) => format!("{failure:?}"),
                RuntimeError::UnconfirmedCleanup => "UnconfirmedCleanup".into(),
            };
            eprintln!("component=runner phase=availability result=unavailable reason={reason}");
        }
        result.is_ok()
    }

    async fn verify(&self) -> Result<Versions, RuntimeError> {
        let cancel = CancellationToken::new();
        let deadline = Instant::now() + limits::JOB_TIME;
        let (selinux, apparmor) = host_controls(deadline, &cancel).await?;
        let probe = self
            .isolated(
                Uuid::new_v4(),
                unix_millis() + limits::JOB_TIME.as_millis() as u64,
                None,
                deadline,
                &cancel,
            )
            .await?;
        let probe: ProfileProbe = serde_json::from_slice(&probe)
            .map_err(|_| RuntimeError::Job(WorkerFailure::Unavailable))?;
        if !probe.versions.valid()
            || (selinux && !probe.selinux_confined)
            || (apparmor && !probe.apparmor_confined)
        {
            return Err(RuntimeError::Job(WorkerFailure::Unavailable));
        }
        Ok(probe.versions)
    }

    async fn execute(
        &self,
        input: WorkerRequest,
        deadline: Instant,
        cancel: CancellationToken,
    ) -> Result<WorkerResult, RuntimeError> {
        json_len_within(&input, REQUEST_BYTES)
            .map_err(|_| RuntimeError::Job(WorkerFailure::Internal))?;
        let body =
            serde_json::to_vec(&input).map_err(|_| RuntimeError::Job(WorkerFailure::Internal))?;
        let mut framed = (body.len() as u32).to_be_bytes().to_vec();
        framed.extend(body);
        let output = self
            .isolated(
                input.job_id,
                input.deadline_unix_ms,
                Some(framed),
                deadline,
                &cancel,
            )
            .await?;
        let result: WorkerResult = serde_json::from_slice(&output)
            .map_err(|_| RuntimeError::Job(WorkerFailure::Internal))?;
        if !result.valid_for(&input.request) {
            return Err(RuntimeError::Job(WorkerFailure::Internal));
        }
        Ok(result)
    }

    async fn sweep(&self, startup: bool, unconfirmed: &[Uuid]) -> Result<(), RuntimeError> {
        let filter = format!("--filter=label={LABEL_JOB}");
        let format =
            format!("--format={{{{.ID}}}} {{{{.Names}}}} {{{{.Label \"{LABEL_EXPIRY}\"}}}}");
        let deadline = Instant::now() + limits::CLEANUP_TIME;
        let list = process::run(
            command(&["ps", "--all", "--no-trunc", &filter, &format]),
            None,
            deadline,
            &CancellationToken::new(),
            RUNTIME_OUTPUT_BYTES,
        )
        .await
        .map_err(runtime_error)?;
        if !list.status.success() {
            return Err(RuntimeError::Job(WorkerFailure::Unavailable));
        }
        let text = std::str::from_utf8(&list.stdout)
            .map_err(|_| RuntimeError::Job(WorkerFailure::Unavailable))?;
        for line in text.lines() {
            let mut fields = line.split_ascii_whitespace();
            let id = fields.next().filter(|value| is_container_id(value));
            let job = fields
                .next()
                .and_then(|name| name.strip_prefix(PREFIX))
                .and_then(|value| Uuid::parse_str(value).ok());
            let expiry = fields.next().and_then(|value| value.parse::<u64>().ok());
            let (Some(id), Some(job), Some(expiry)) = (id, job, expiry) else {
                continue;
            };
            if !self.active.lock().unwrap().contains(&job)
                && (startup || expiry <= unix_millis() || unconfirmed.contains(&job))
            {
                remove(id, Instant::now() + limits::CLEANUP_TIME).await?;
                eprintln!("component=runner job_id={job} phase=sweep result=removed");
            }
        }
        Ok(())
    }
}

async fn host_controls(
    deadline: Instant,
    cancel: &CancellationToken,
) -> Result<(bool, bool), RuntimeError> {
    let output = process::run(
        command(&["info", "--format=json"]),
        None,
        deadline,
        cancel,
        RUNTIME_OUTPUT_BYTES,
    )
    .await
    .map_err(runtime_error)?;
    let info: Value = from_output(output)?;
    let host = &info["host"];
    let security = &host["security"];
    let delegated = host["cgroupControllers"]
        .as_array()
        .is_some_and(|controllers| {
            ["cpu", "memory", "pids"]
                .iter()
                .all(|control| controllers.iter().any(|name| name == *control))
        });
    if host["cgroupVersion"] != "v2"
        || !delegated
        || security["rootless"] != true
        || security["seccompEnabled"] != true
    {
        return Err(RuntimeError::Job(WorkerFailure::Unavailable));
    }
    Ok((
        security["selinuxEnabled"] == true,
        security["apparmorEnabled"] == true,
    ))
}

fn command<S: AsRef<std::ffi::OsStr>>(args: &[S]) -> Command {
    let mut command = Command::new("podman");
    command
        .arg("--remote=false")
        .args(args)
        .env_remove("CONTAINER_HOST")
        .env_remove("CONTAINER_CONNECTION");
    command
}

async fn remove(id: &str, deadline: Instant) -> Result<(), RuntimeError> {
    let cancel = CancellationToken::new();
    let output = process::run(
        command(&["rm", "--force", "--ignore", "--time=0", "--volumes", id]),
        None,
        deadline,
        &cancel,
        RUNTIME_OUTPUT_BYTES,
    )
    .await
    .map_err(|_| RuntimeError::UnconfirmedCleanup)?;
    if !output.status.success() {
        return Err(RuntimeError::UnconfirmedCleanup);
    }
    let exists = process::run(
        command(&["container", "exists", id]),
        None,
        deadline,
        &cancel,
        RUNTIME_OUTPUT_BYTES,
    )
    .await
    .map_err(|_| RuntimeError::UnconfirmedCleanup)?;
    if exists.status.code() != Some(1) {
        return Err(RuntimeError::UnconfirmedCleanup);
    }
    Ok(())
}

fn from_output<T: serde::de::DeserializeOwned>(output: Output) -> Result<T, RuntimeError> {
    if !output.status.success() {
        return Err(RuntimeError::Job(WorkerFailure::Unavailable));
    }
    serde_json::from_slice(&output.stdout)
        .map_err(|_| RuntimeError::Job(WorkerFailure::Unavailable))
}

fn runtime_error(error: ProcessError) -> RuntimeError {
    RuntimeError::Job(match error {
        ProcessError::Limit => WorkerFailure::Limit,
        ProcessError::Timeout | ProcessError::Cancelled => WorkerFailure::Timeout,
        ProcessError::Io => WorkerFailure::Unavailable,
    })
}

fn is_container_id(value: &str) -> bool {
    value.len() == 64
        && value
            .bytes()
            .all(|byte| byte.is_ascii_digit() || (b'a'..=b'f').contains(&byte))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn recipe_is_fixed_and_the_image_requires_a_digest() {
        let image = format!("localhost/rustor-job@sha256:{}", "a".repeat(64));
        assert!(Podman::new("localhost/rustor-job:latest".into()).is_err());
        assert!(Podman::new(format!("--malformed@sha256:{}", "a".repeat(64))).is_err());
        let runtime = Podman::new(image.clone()).unwrap();
        let id = Uuid::new_v4();
        let args = runtime.create_args(id, 7, false);
        for option in [
            "--pull=never",
            "--network=none",
            "--pid=private",
            "--ipc=none",
            "--cgroupns=private",
            "--cap-drop=ALL",
            "--security-opt=no-new-privileges",
            "--read-only",
            "--read-only-tmpfs=false",
            "--log-driver=none",
            "--user=10001:10001",
            "--cpus=1",
            "--memory=536870912",
            "--memory-swap=603979776",
            "--pids-limit=64",
            "--timeout=15",
            "--interactive",
            LABEL_JOB,
        ] {
            assert!(
                args.iter().any(|argument| argument == option),
                "falta {option}"
            );
        }
        assert!(args.contains(&format!("--name={PREFIX}{id}")));
        assert!(args.contains(
            &"--mount=type=tmpfs,destination=/work,rw,nodev,nosuid,noexec,tmpfs-size=67108864,tmpfs-mode=0700,U=true"
                .into()
        ));
        assert!(!args.iter().any(|arg| [
            "--volume",
            "--privileged",
            "--pod",
            "=host",
            "type=bind",
            "source="
        ]
        .iter()
        .any(|forbidden| arg.contains(forbidden))));
        assert_eq!(
            args.iter()
                .filter(|arg| arg.starts_with("--mount="))
                .count(),
            1
        );
        assert_eq!(args[args.len() - 2..], [image, "analyze".into()]);
        let probe = runtime.create_args(id, 7, true);
        assert_eq!(probe.last().unwrap(), "probe");
        assert!(!probe.contains(&"--interactive".into()));
    }
}
