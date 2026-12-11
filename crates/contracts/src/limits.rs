use std::time::Duration;

use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

/// Presupuestos del análisis del lenguaje, tomados de `docs/arquitectura/operacion-backend.md`.
pub const MAX_SOURCE_BYTES: u32 = 16 * 1024;
pub const MAX_AST_NODES: u32 = 2_000;
pub const MAX_NESTING_DEPTH: u32 = 32;

pub const HTTP_BODY_BYTES: usize = 64 * 1024;
pub const SOURCE_BYTES: usize = MAX_SOURCE_BYTES as usize;
pub const STDIN_BYTES: usize = 16 * 1024;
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

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct LanguageLimits {
    pub max_source_bytes: u32,
    pub max_ast_nodes: u32,
    pub max_nesting_depth: u32,
}

pub const LANGUAGE_LIMITS: LanguageLimits = LanguageLimits {
    max_source_bytes: MAX_SOURCE_BYTES,
    max_ast_nodes: MAX_AST_NODES,
    max_nesting_depth: MAX_NESTING_DEPTH,
};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "snake_case")]
pub enum LimitKind {
    SourceBytes,
    NestingDepth,
    AstNodes,
}

/// Agotamiento de un presupuesto del análisis: no es un diagnóstico del programa, corresponde a `analysis_limit_exceeded`.
#[derive(
    Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, JsonSchema, thiserror::Error,
)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
#[error("se superó el límite {limit:?}: máximo {maximum}")]
pub struct LimitExceeded {
    pub limit: LimitKind,
    pub maximum: u32,
}
