pub mod analysis;
pub mod api;
pub mod ast;
pub mod diagnostic;
pub mod export;
pub mod ids;
pub mod limits;
pub mod positions;
pub mod source;
pub mod span;
pub mod subset;
pub mod trace;
pub mod validate;
mod validation;

pub use analysis::{LanguageAnalysis, LanguageResult, LanguageStage};
pub use diagnostic::{Diagnostic, DiagnosticOrigin, RelatedInformation, Severity};
pub use ids::{BindingId, NodeId, ScopeId};
pub use limits::{LimitExceeded, LimitKind, LANGUAGE_LIMITS};
pub use positions::SourceIndex;
pub use span::Span;
pub use validation::{json_len_within, ContractError};

use schemars::JsonSchema;
use serde::{Deserialize, Deserializer, Serialize};

#[derive(Clone, Copy, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
pub enum ContractVersion {
    #[serde(rename = "0.1")]
    V0_1,
    #[serde(rename = "0.2")]
    V0_2,
}

pub const CONTRACT_VERSION: ContractVersion = ContractVersion::V0_2;

impl ContractVersion {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::V0_1 => "0.1",
            Self::V0_2 => "0.2",
        }
    }
}

#[derive(Clone, Copy, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
pub enum Edition {
    #[serde(rename = "2021")]
    Rust2021,
}

// Nullable contract fields must be present even when their value is null.
fn required_nullable<'de, D, T>(deserializer: D) -> Result<Option<T>, D::Error>
where
    D: Deserializer<'de>,
    T: Deserialize<'de>,
{
    Option::<T>::deserialize(deserializer)
}
