use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

use crate::positions::SourceIndex;
use crate::required_nullable;
use crate::span::Span;

#[derive(
    Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, Serialize, Deserialize, JsonSchema,
)]
#[serde(rename_all = "snake_case")]
pub enum DiagnosticOrigin {
    Antlr,
    Syn,
    Subset,
    Rustc,
    Model,
}

#[derive(
    Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, Serialize, Deserialize, JsonSchema,
)]
#[serde(rename_all = "snake_case")]
pub enum Severity {
    Error,
    Warning,
    Note,
}

#[derive(Debug, Clone, PartialEq, Eq, Hash, Serialize, Deserialize, JsonSchema)]
#[serde(deny_unknown_fields)]
pub struct RelatedInformation {
    pub message: String,
    #[serde(deserialize_with = "required_nullable")]
    pub span: Option<Span>,
}

#[derive(Debug, Clone, PartialEq, Eq, Hash, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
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
    pub related: Vec<RelatedInformation>,
}

impl Diagnostic {
    pub fn spans_within(&self, source: &SourceIndex) -> bool {
        self.span.is_none_or(|span| source.is_valid_span(span))
            && self
                .related
                .iter()
                .all(|item| item.span.is_none_or(|span| source.is_valid_span(span)))
    }

    pub fn is_error(&self) -> bool {
        self.severity == Severity::Error
    }

    pub fn sort_key(&self) -> (u32, u32, Option<&str>, &str) {
        let (start, end) = self
            .span
            .map_or((u32::MAX, u32::MAX), |span| (span.start, span.end));
        (start, end, self.code.as_deref(), self.message.as_str())
    }
}

pub fn sort_diagnostics(diagnostics: &mut Vec<Diagnostic>) {
    diagnostics.sort_by(|left, right| left.sort_key().cmp(&right.sort_key()));
    diagnostics.dedup();
}
