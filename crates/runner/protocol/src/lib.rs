use std::io;
use std::time::{Duration, SystemTime, UNIX_EPOCH};

use rustor_contracts::api::{AnalysisStage, AnalyzeRequest, ErrorCode};
use rustor_contracts::diagnostic::{Diagnostic, DiagnosticOrigin, Severity};
use rustor_contracts::limits;
use rustor_contracts::source::{source_sha256, stdin_sha256};
use rustor_contracts::trace::Trace;
use rustor_contracts::SourceIndex;
use serde::{de::DeserializeOwned, Deserialize, Serialize};
use tokio::io::{AsyncRead, AsyncReadExt, AsyncWrite, AsyncWriteExt};
use uuid::Uuid;

pub const REQUEST_BYTES: usize = limits::SOURCE_BYTES * 6 + 2048;
pub const REPLY_BYTES: usize = limits::WORKER_OUTPUT_BYTES + 2048;
pub const CONTROL_BYTES: usize = 1024;

#[derive(Debug, Deserialize, Serialize)]
#[serde(
    tag = "operation",
    rename_all = "snake_case",
    rename_all_fields = "camelCase",
    deny_unknown_fields
)]
pub enum Request {
    Health,
    Analyze {
        request: AnalyzeRequest,
        deadline_unix_ms: u64,
    },
    Cancel {
        job_id: Uuid,
    },
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(
    tag = "kind",
    rename_all = "snake_case",
    rename_all_fields = "camelCase",
    deny_unknown_fields
)]
pub enum Reply {
    Health { profile: Option<Versions> },
    Admitted { job_id: Uuid },
    Analyzed { result: WorkerResult },
    Failed { code: ErrorCode },
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Versions {
    pub grammar_revision: String,
    pub backend_parser_revision: String,
    pub model_version: String,
    pub compiler_version: String,
}

impl Versions {
    pub fn valid(&self) -> bool {
        [
            &self.grammar_revision,
            &self.backend_parser_revision,
            &self.model_version,
            &self.compiler_version,
        ]
        .into_iter()
        .all(|value| {
            !value.is_empty() && value.len() <= 160 && !value.chars().any(char::is_control)
        })
    }
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct WorkerRequest {
    pub request: AnalyzeRequest,
    pub job_id: Uuid,
    pub deadline_unix_ms: u64,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq, Deserialize, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum WorkerFailure {
    Limit,
    Timeout,
    Unavailable,
    Internal,
}

impl WorkerFailure {
    pub fn public_code(self) -> ErrorCode {
        match self {
            Self::Limit => ErrorCode::AnalysisLimitExceeded,
            Self::Timeout => ErrorCode::AnalysisTimeout,
            Self::Unavailable => ErrorCode::RunnerUnavailable,
            Self::Internal => ErrorCode::InternalError,
        }
    }
}

#[derive(Debug, Deserialize, Serialize)]
#[serde(tag = "outcome", rename_all = "snake_case", deny_unknown_fields)]
pub enum WorkerResult {
    Trace {
        trace: Box<Trace>,
    },
    Diagnostics {
        stage: AnalysisStage,
        diagnostics: Vec<Diagnostic>,
    },
    Failed {
        failure: WorkerFailure,
    },
}

impl WorkerResult {
    pub fn valid_for(&self, request: &AnalyzeRequest) -> bool {
        match self {
            Self::Trace { trace } => {
                trace.client_revision == request.client_revision
                    && trace.source == request.source
                    && trace.source_sha256 == source_sha256(&request.source)
                    && trace.stdin == request.stdin
                    && trace.stdin_sha256 == stdin_sha256(&request.stdin)
                    && trace.validate().is_ok()
                    && trace.diagnostics.iter().all(|item| {
                        item.origin == DiagnosticOrigin::Rustc && item.severity != Severity::Error
                            || item.origin == DiagnosticOrigin::Model
                                && item.severity == Severity::Error
                                && item.code.as_deref() == Some("mir_execution_error")
                    })
            }
            Self::Diagnostics { stage, diagnostics } => {
                let Ok(offsets) = SourceIndex::new(&request.source) else {
                    return false;
                };
                diagnostics
                    .iter()
                    .any(|item| item.severity == Severity::Error)
                    && diagnostics.iter().all(|item| {
                        let matches_stage = match stage {
                            AnalysisStage::Syntax => matches!(
                                item.origin,
                                DiagnosticOrigin::Syn | DiagnosticOrigin::Antlr
                            ),
                            AnalysisStage::Support => item.origin == DiagnosticOrigin::Subset,
                            AnalysisStage::Compile => item.origin == DiagnosticOrigin::Rustc,
                            AnalysisStage::Model => item.origin == DiagnosticOrigin::Model,
                        };
                        matches_stage && item.spans_within(&offsets)
                    })
            }
            Self::Failed { .. } => true,
        }
    }
}

pub fn unix_millis() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64
}

pub fn remaining(deadline_unix_ms: u64) -> Duration {
    Duration::from_millis(deadline_unix_ms.saturating_sub(unix_millis()))
}

pub async fn receive<T: DeserializeOwned>(
    reader: &mut (impl AsyncRead + Unpin),
    limit: usize,
) -> io::Result<T> {
    let length = reader.read_u32().await? as usize;
    if length == 0 || length > limit {
        return Err(io::Error::new(
            io::ErrorKind::InvalidData,
            "longitud de trama inválida",
        ));
    }
    let mut bytes = vec![0; length];
    reader.read_exact(&mut bytes).await?;
    serde_json::from_slice(&bytes)
        .map_err(|_| io::Error::new(io::ErrorKind::InvalidData, "JSON de protocolo inválido"))
}

pub async fn send<T: Serialize>(
    writer: &mut (impl AsyncWrite + Unpin),
    value: &T,
    limit: usize,
) -> io::Result<()> {
    rustor_contracts::json_len_within(value, limit).map_err(io::Error::other)?;
    let bytes = serde_json::to_vec(value).map_err(io::Error::other)?;
    let length = u32::try_from(bytes.len()).map_err(io::Error::other)?;
    writer.write_u32(length).await?;
    writer.write_all(&bytes).await?;
    writer.flush().await
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn interrupted_trace_accepts_execution_error_but_rejects_other_errors() {
        let mut trace: Trace = serde_json::from_str(include_str!(
            "../../../../docs/arquitectura/ejemplos/traza-move.json"
        ))
        .unwrap();
        let request = AnalyzeRequest {
            contract_version: trace.contract_version,
            client_revision: trace.client_revision,
            source: trace.source.clone(),
            stdin: trace.stdin.clone(),
        };
        trace.diagnostics.push(Diagnostic {
            origin: DiagnosticOrigin::Model,
            severity: Severity::Error,
            code: Some("mir_execution_error".into()),
            message: "Ejecución interrumpida".into(),
            explanation: None,
            span: None,
            related: vec![],
        });
        let mut result = WorkerResult::Trace {
            trace: Box::new(trace),
        };
        assert!(result.valid_for(&request));
        let WorkerResult::Trace { trace } = &mut result else {
            unreachable!()
        };
        trace.diagnostics.last_mut().unwrap().code = Some("otro_error".into());
        assert!(!result.valid_for(&request));
        let WorkerResult::Trace { trace } = &mut result else {
            unreachable!()
        };
        trace.diagnostics.last_mut().unwrap().origin = DiagnosticOrigin::Rustc;
        assert!(!result.valid_for(&request));
    }

    #[tokio::test]
    async fn oversized_frame_is_rejected_from_its_prefix() {
        let (mut sender, mut receiver) = tokio::io::duplex(16);
        sender.write_u32(u32::MAX).await.unwrap();
        let error = receive::<Request>(&mut receiver, REQUEST_BYTES)
            .await
            .unwrap_err();
        assert_eq!(error.kind(), io::ErrorKind::InvalidData);
    }
}
