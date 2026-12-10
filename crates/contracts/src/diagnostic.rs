use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

use crate::required_nullable;
use crate::source::{SourceOffsets, Span};

#[derive(Clone, Copy, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(rename_all = "snake_case")]
pub enum DiagnosticOrigin {
    Antlr,
    Syn,
    Subset,
    Rustc,
    Model,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(rename_all = "snake_case")]
pub enum Severity {
    Error,
    Warning,
    Note,
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(deny_unknown_fields)]
pub struct RelatedDiagnostic {
    pub message: String,
    #[serde(deserialize_with = "required_nullable")]
    pub span: Option<Span>,
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(deny_unknown_fields)]
pub struct Diagnostic {
    pub origin: DiagnosticOrigin,
    pub severity: Severity,
    #[serde(deserialize_with = "required_nullable")]
    pub code: Option<String>,
    pub message: String,
    #[serde(deserialize_with = "required_nullable")]
    pub explanation: Option<String>,
    #[serde(deserialize_with = "required_nullable")]
    pub span: Option<Span>,
    pub related: Vec<RelatedDiagnostic>,
}

impl Diagnostic {
    pub fn spans_within(&self, offsets: &SourceOffsets) -> bool {
        self.span.is_none_or(|span| offsets.contains(span))
            && self
                .related
                .iter()
                .all(|item| item.span.is_none_or(|span| offsets.contains(span)))
    }
}
