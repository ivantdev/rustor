use std::fs;
use std::io;
use std::os::unix::fs::MetadataExt;

use rustor_contracts::limits;
use rustor_runner_protocol::{SWAP_BYTES, WORKER_GID, WORKER_UID};

pub(super) fn verify() -> io::Result<(bool, bool)> {
    let status = fs::read_to_string("/proc/self/status")?;
    let field = |key| {
        status
            .lines()
            .find_map(|line| line.strip_prefix(key))
            .map(str::trim)
    };
    let mapped_user = field("Uid:")
        .and_then(|value| value.split_ascii_whitespace().nth(1))
        .and_then(|value| value.parse().ok());
    let mapped_group = field("Gid:")
        .and_then(|value| value.split_ascii_whitespace().nth(1))
        .and_then(|value| value.parse().ok());
    if mapped_user != Some(WORKER_UID)
        || mapped_group != Some(WORKER_GID)
        || field("NoNewPrivs:") != Some("1")
        || field("Seccomp:") != Some("2")
        || field("CapEff:") != Some("0000000000000000")
        || field("CapBnd:") != Some("0000000000000000")
    {
        return Err(io::Error::other(
            "identidad o controles de privilegios del worker inválidos",
        ));
    }
    let control = |file: &str| fs::read_to_string(format!("/sys/fs/cgroup/{file}"));
    let cpu = control("cpu.max")?;
    let numbers: Vec<_> = cpu
        .split_ascii_whitespace()
        .map(str::parse::<u64>)
        .collect();
    let cpu_limited = matches!(numbers.as_slice(), [Ok(quota), Ok(period)] if *period > 0 && *quota == *period * u64::from(limits::JOB_CPUS));
    if !cpu_limited
        || control("memory.max")?.trim().parse::<u64>().ok() != Some(limits::JOB_MEMORY_BYTES)
        || control("pids.max")?.trim().parse::<u32>().ok() != Some(limits::JOB_PIDS)
        || control("memory.swap.max")?.trim().parse::<u64>().ok() != Some(SWAP_BYTES)
    {
        return Err(io::Error::other("límites cgroup del worker inválidos"));
    }
    let mount_info = fs::read_to_string("/proc/self/mountinfo")?;
    if !valid_mounts(&mount_info) {
        return Err(io::Error::other("montajes del worker inválidos"));
    }
    let work = fs::metadata("/work")?;
    if work.uid() != WORKER_UID || work.gid() != WORKER_GID || work.mode() & 0o777 != 0o700 {
        return Err(io::Error::other(
            "propietario o permisos del temporal inválidos",
        ));
    }
    let interfaces = fs::read_to_string("/proc/net/dev")?;
    if interfaces
        .lines()
        .filter_map(|line| line.split_once(':'))
        .any(|(interface, _)| interface.trim() != "lo")
    {
        return Err(io::Error::other(
            "el worker tiene una interfaz de red externa",
        ));
    }
    let selinux = fs::read_to_string("/proc/self/attr/selinux/current").unwrap_or_default();
    let apparmor = fs::read_to_string("/proc/self/attr/apparmor/current").unwrap_or_default();
    let generic_label = fs::read_to_string("/proc/self/attr/current").unwrap_or_default();
    let selinux_confined = [&selinux, &generic_label]
        .iter()
        .any(|label| label.trim().split(':').nth(2) == Some("container_t"));
    let apparmor_confined = [&apparmor, &generic_label]
        .iter()
        .any(|label| label.trim().ends_with(" (enforce)"));
    Ok((selinux_confined, apparmor_confined))
}

fn valid_mounts(mount_info: &str) -> bool {
    let mut root = false;
    let mut work = false;
    for line in mount_info.lines() {
        let Some((mount, superblock)) = line.split_once(" - ") else {
            return false;
        };
        let mut fields = mount.split_ascii_whitespace();
        let Some(path) = fields.nth(4) else {
            return false;
        };
        let Some(flags) = fields.next() else {
            return false;
        };
        let flags: Vec<_> = flags.split(',').collect();
        match path {
            "/" => root = flags.contains(&"ro"),
            "/work" => {
                let mut filesystem = superblock.split_ascii_whitespace();
                let tmpfs = filesystem.next() == Some("tmpfs");
                let capacity = filesystem.nth(1).and_then(|options| {
                    options
                        .split(',')
                        .find_map(|option| option.strip_prefix("size="))
                });
                work = tmpfs
                    && ["rw", "nodev", "nosuid", "noexec"]
                        .into_iter()
                        .all(|flag| flags.contains(&flag))
                    && capacity.and_then(tmpfs_bytes) == Some(limits::JOB_TMP_BYTES);
            }
            "/dev/shm" => return false,
            _ => {}
        }
    }
    root && work
}

fn tmpfs_bytes(value: &str) -> Option<u64> {
    let (value, multiplier) = if let Some(value) = value.strip_suffix('k') {
        (value, 1024)
    } else if let Some(value) = value.strip_suffix('m') {
        (value, 1024 * 1024)
    } else {
        (value, 1)
    };
    value.parse::<u64>().ok()?.checked_mul(multiplier)
}
