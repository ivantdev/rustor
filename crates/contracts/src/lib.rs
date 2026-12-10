//! Contratos de Rustor compartidos por el adaptador `syn`, el adaptador de `rustc` y la web.
//!
//! La fuente de verdad del formato JSON son estos tipos; `export-contracts` genera el JSON Schema,
//! el catálogo de rechazos del subconjunto y los límites que consume `packages/contracts-web`.

pub mod analysis;
pub mod ast;
pub mod diagnostic;
pub mod export;
pub mod ids;
pub mod limits;
pub mod positions;
pub mod span;
pub mod subset;
pub mod validate;

pub use analysis::{LanguageAnalysis, LanguageResult, LanguageStage};
pub use diagnostic::{Diagnostic, DiagnosticOrigin, RelatedInformation, Severity};
pub use ids::{BindingId, NodeId, ScopeId};
pub use limits::{LimitExceeded, LimitKind, LANGUAGE_LIMITS};
pub use positions::SourceIndex;
pub use span::Span;

pub const CONTRACT_VERSION: &str = "0.1";
