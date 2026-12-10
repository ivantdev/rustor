use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

use crate::ast::Program;
use crate::diagnostic::{Diagnostic, DiagnosticOrigin};
use crate::limits::LimitExceeded;

pub const GRAMMAR_REVISION: &str =
    "rustor-language-web 0.1.0 (ANTLR 4.13.2, grammars-v4 3905400, Rustor 45fa786)";

/// Etapa que decide el resultado del análisis del lenguaje.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "snake_case")]
pub enum LanguageStage {
    Syntax,
    Support,
    Accepted,
}

/// Resultado de `parseSource`: AST normalizado o `null` si hay errores de sintaxis o de soporte.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct LanguageAnalysis {
    pub ast: Option<Program>,
    pub diagnostics: Vec<Diagnostic>,
}

impl LanguageAnalysis {
    pub fn stage(&self) -> LanguageStage {
        let has_error_from = |origins: &[DiagnosticOrigin]| {
            self.diagnostics
                .iter()
                .any(|diagnostic| diagnostic.is_error() && origins.contains(&diagnostic.origin))
        };
        if has_error_from(&[DiagnosticOrigin::Antlr, DiagnosticOrigin::Syn]) {
            LanguageStage::Syntax
        } else if self.ast.is_none() || has_error_from(&[DiagnosticOrigin::Subset]) {
            LanguageStage::Support
        } else {
            LanguageStage::Accepted
        }
    }
}

/// Salida completa de un adaptador: análisis del programa o agotamiento de un presupuesto.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(tag = "outcome", rename_all = "snake_case")]
pub enum LanguageResult {
    Analysis(LanguageAnalysis),
    LimitExceeded(LimitExceeded),
}
