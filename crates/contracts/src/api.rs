use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

use crate::diagnostic::Diagnostic;
use crate::limits::{CLIENT_REVISION_MAX, SOURCE_BYTES};
use crate::trace::Trace;
use crate::{ContractError, ContractVersion};

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct AnalyzeRequest {
    pub contract_version: ContractVersion,
    #[schemars(range(max = CLIENT_REVISION_MAX))]
    pub client_revision: u64,
    pub source: String,
}

impl AnalyzeRequest {
    pub fn validate(&self) -> Result<(), ContractError> {
        if self.source.len() > SOURCE_BYTES {
            return Err(ContractError::Limit("tamaño de la fuente"));
        }
        if self.client_revision > CLIENT_REVISION_MAX {
            return Err(ContractError::Invalid("revisión fuera de rango"));
        }
        Ok(())
    }
}

#[derive(Clone, Copy, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(rename_all = "snake_case")]
pub enum AnalysisStage {
    Syntax,
    Support,
    Compile,
    Model,
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(
    tag = "outcome",
    rename_all = "snake_case",
    rename_all_fields = "camelCase",
    deny_unknown_fields
)]
pub enum AnalyzeResponse {
    Trace {
        contract_version: ContractVersion,
        request_id: String,
        #[schemars(range(max = CLIENT_REVISION_MAX))]
        client_revision: u64,
        #[schemars(regex(pattern = "^[0-9a-f]{64}$"))]
        source_sha256: String,
        trace: Box<Trace>,
    },
    Diagnostics {
        contract_version: ContractVersion,
        request_id: String,
        #[schemars(range(max = CLIENT_REVISION_MAX))]
        client_revision: u64,
        #[schemars(regex(pattern = "^[0-9a-f]{64}$"))]
        source_sha256: String,
        stage: AnalysisStage,
        diagnostics: Vec<Diagnostic>,
    },
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct HealthResponse {
    pub service_version: String,
    pub contract_version: ContractVersion,
    #[serde(deserialize_with = "crate::required_nullable")]
    pub grammar_revision: Option<String>,
    #[serde(deserialize_with = "crate::required_nullable")]
    pub backend_parser_revision: Option<String>,
    #[serde(deserialize_with = "crate::required_nullable")]
    pub model_version: Option<String>,
    #[serde(deserialize_with = "crate::required_nullable")]
    pub compiler_version: Option<String>,
    pub runner_available: bool,
    pub podman_profile_verified: bool,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(rename_all = "snake_case")]
pub enum ErrorCode {
    InvalidRequest,
    InputTooLarge,
    AnalysisLimitExceeded,
    Busy,
    RunnerUnavailable,
    AnalysisTimeout,
    InternalError,
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ApiError {
    pub code: ErrorCode,
    pub message: String,
    pub request_id: String,
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(deny_unknown_fields)]
pub struct ErrorResponse {
    pub error: ApiError,
}
