use std::time::Duration;

pub const HTTP_BODY_BYTES: usize = 64 * 1024;
pub const SOURCE_BYTES: usize = 16 * 1024;
pub const AST_NODES: usize = 2_000;
pub const AST_DEPTH: usize = 32;
pub const SNAPSHOTS: usize = 500;
pub const DIDACTIC_STDOUT_BYTES: usize = 64 * 1024;
pub const COMPILER_OUTPUT_BYTES: usize = 256 * 1024;
pub const TRACE_BYTES: usize = 8 * 1024 * 1024;
pub const WORKER_OUTPUT_BYTES: usize = 9 * 1024 * 1024;
pub const CLIENT_REVISION_MAX: u64 = 9_007_199_254_740_991;

pub const ACTIVE_JOBS: usize = 2;
pub const QUEUED_JOBS: usize = 4;
pub const QUEUE_WAIT: Duration = Duration::from_secs(2);
pub const REQUEST_TIME: Duration = Duration::from_secs(20);
pub const JOB_TIME: Duration = Duration::from_secs(15);
pub const PARSE_TIME: Duration = Duration::from_secs(1);
pub const COMPILE_TIME: Duration = Duration::from_secs(10);
pub const MODEL_TIME: Duration = Duration::from_secs(2);
pub const CLEANUP_TIME: Duration = Duration::from_secs(5);
pub const ORPHAN_SWEEP_INTERVAL: Duration = Duration::from_secs(30);

pub const JOB_CPUS: u32 = 1;
pub const JOB_MEMORY_BYTES: u64 = 512 * 1024 * 1024;
pub const JOB_PIDS: u32 = 64;
pub const JOB_TMP_BYTES: u64 = 64 * 1024 * 1024;
