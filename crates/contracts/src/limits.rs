use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

/// Presupuestos del análisis del lenguaje, tomados de `docs/arquitectura/operacion-backend.md`.
pub const MAX_SOURCE_BYTES: u32 = 16 * 1024;
pub const MAX_AST_NODES: u32 = 2_000;
pub const MAX_NESTING_DEPTH: u32 = 32;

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
