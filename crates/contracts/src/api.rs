use schemars::JsonSchema;
use serde::{Deserialize, Deserializer, Serialize};

use crate::diagnostic::Diagnostic;
use crate::limits::{CLIENT_REVISION_MAX, SOURCE_BYTES, STDIN_BYTES};
use crate::trace::Trace;
use crate::{ContractError, ContractVersion};

#[derive(Clone, Debug, Eq, PartialEq, Serialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct AnalyzeRequest {
    pub contract_version: ContractVersion,
    #[schemars(range(max = CLIENT_REVISION_MAX))]
    pub client_revision: u64,
    pub source: String,
    #[serde(default)]
    pub stdin: String,
}

impl<'de> Deserialize<'de> for AnalyzeRequest {
    fn deserialize<D>(deserializer: D) -> Result<Self, D::Error>
    where
        D: Deserializer<'de>,
    {
        #[derive(Deserialize)]
        #[serde(rename_all = "camelCase", deny_unknown_fields)]
        struct RawRequest {
            contract_version: ContractVersion,
            client_revision: u64,
            source: String,
            #[serde(default)]
            stdin: Option<String>,
        }

        let raw = RawRequest::deserialize(deserializer)?;
        let stdin = match (raw.contract_version, raw.stdin) {
            (ContractVersion::V0_2, None) => {
                return Err(serde::de::Error::missing_field("stdin"));
            }
            (_, Some(stdin)) => stdin,
            (ContractVersion::V0_1, None) => String::new(),
        };
        Ok(Self {
            contract_version: raw.contract_version,
            client_revision: raw.client_revision,
            source: raw.source,
            stdin,
        })
    }
}

impl AnalyzeRequest {
    pub fn validate(&self) -> Result<(), ContractError> {
        if self.contract_version == ContractVersion::V0_1 && !self.stdin.is_empty() {
            return Err(ContractError::Invalid("stdin requiere contrato 0.2"));
        }
        if self.source.len() > SOURCE_BYTES {
            return Err(ContractError::Limit("tamaño de la fuente"));
        }
        if self.stdin.len() > STDIN_BYTES {
            return Err(ContractError::Limit("tamaño de stdin"));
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
        #[serde(default)]
        stdin_sha256: String,
        trace: Box<Trace>,
    },
    Diagnostics {
        contract_version: ContractVersion,
        request_id: String,
        #[schemars(range(max = CLIENT_REVISION_MAX))]
        client_revision: u64,
        #[schemars(regex(pattern = "^[0-9a-f]{64}$"))]
        source_sha256: String,
        #[serde(default)]
        stdin_sha256: String,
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
    pub execution_ready: bool,
    pub execution_mode: ExecutionMode,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(rename_all = "snake_case")]
pub enum ExecutionMode {
    SupervisedProcesses,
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
