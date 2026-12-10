//! Parser autoritativo de Rustor para el backend.
//!
//! `parse_source` recibe la fuente exacta y devuelve el AST normalizado del contrato o los diagnósticos
//! de sintaxis (`syn`) y de soporte (`subset`). Nunca evalúa código ni consulta al compilador: la validez
//! de tipos, préstamos y mutabilidad la decide `rustc` después de este paso.

mod finalize;
mod format;
mod literals;
mod lower;
mod prescan;

use std::thread;

use rustor_contracts::diagnostic::sort_diagnostics;
use rustor_contracts::subset::{subset_diagnostic, SubsetCode};
use rustor_contracts::{
    Diagnostic, DiagnosticOrigin, LanguageAnalysis, LanguageResult, LimitExceeded, Severity,
    SourceIndex, Span,
};

use crate::finalize::Finalizer;
use crate::lower::Lowerer;
use crate::prescan::{blank_ranges, check_source_size, scan_tokens, shebang_range};

/// Revisión del adaptador autoritativo; se registra en `backendParserRevision` de cada traza.
pub const PARSER_REVISION: &str =
    concat!("rustor-language ", env!("CARGO_PKG_VERSION"), " (syn 2)");

const SYNTAX_ERROR_CODE: &str = "syntax_error";
const SYNTAX_EXPLANATION: &str =
    "El código no es Rust sintácticamente válido. Corrige el error señalado antes de analizar el programa.";
const LEXICAL_ERROR_MESSAGE: &str =
    "no se pudo dividir el código en tokens: hay una cadena, un comentario o un delimitador sin cerrar, o un carácter inválido";
const PARSER_STACK_BYTES: usize = 256 * 1024 * 1024;

/// Analiza la fuente exacta. El trabajo recursivo se ejecuta en un hilo con pila amplia para que una
/// entrada patológica dentro del tamaño admitido no agote la pila del proceso.
pub fn parse_source(source: &str) -> LanguageResult {
    let owned = source.to_owned();
    let spawned = thread::Builder::new()
        .name("rustor-language".to_owned())
        .stack_size(PARSER_STACK_BYTES)
        .spawn(move || analyze(&owned));
    match spawned {
        Ok(handle) => match handle.join() {
            Ok(result) => result,
            Err(payload) => std::panic::resume_unwind(payload),
        },
        Err(_) => analyze(source),
    }
}

fn analyze(source: &str) -> LanguageResult {
    match analyze_within_limits(source) {
        Ok(analysis) => LanguageResult::Analysis(analysis),
        Err(limit) => LanguageResult::LimitExceeded(limit),
    }
}

fn analyze_within_limits(source: &str) -> Result<LanguageAnalysis, LimitExceeded> {
    check_source_size(source)?;
    let Ok(index) = SourceIndex::new(source) else {
        return Err(LimitExceeded {
            limit: rustor_contracts::LimitKind::SourceBytes,
            maximum: rustor_contracts::limits::MAX_SOURCE_BYTES,
        });
    };
    if let Some(range) = shebang_range(source) {
        let span = index.byte_range_to_span(range);
        return Ok(rejected(vec![subset_diagnostic(
            SubsetCode::UnsupportedShebang,
            span,
            None,
        )]));
    }
    let tokens: proc_macro2::TokenStream = match source.parse() {
        Ok(tokens) => tokens,
        Err(error) => {
            let span = index.byte_range_to_span(error.span().byte_range());
            return Ok(rejected(vec![syntax_diagnostic(
                LEXICAL_ERROR_MESSAGE.to_owned(),
                span,
            )]));
        }
    };
    let lexical = scan_tokens(tokens, source)?;
    let mut diagnostics: Vec<Diagnostic> = lexical
        .doc_comments
        .iter()
        .map(|range| {
            let span = index.byte_range_to_span(range.clone());
            subset_diagnostic(SubsetCode::UnsupportedDocComment, span, None)
        })
        .collect();
    let parseable = blank_ranges(source, &lexical.doc_comments);
    let file = match syn::parse_str::<syn::File>(&parseable) {
        Ok(file) => file,
        Err(error) => {
            let span = syntax_error_span(&index, &error);
            return Ok(rejected(vec![syntax_diagnostic(
                error.to_string(),
                Some(span),
            )]));
        }
    };
    let mut lowerer = Lowerer::new(source, &index);
    let program = lowerer.lower_file(&file)?;
    diagnostics.extend(lowerer.diagnostics);
    let Some(mut program) = program else {
        return Ok(rejected(diagnostics));
    };
    if !diagnostics.is_empty() {
        return Ok(rejected(diagnostics));
    }
    let finalizer = Finalizer::new(source, &index);
    let semantic = finalizer.finalize(&mut program)?;
    if !semantic.is_empty() {
        return Ok(rejected(semantic));
    }
    Ok(LanguageAnalysis {
        ast: Some(program),
        diagnostics: Vec::new(),
    })
}

fn rejected(mut diagnostics: Vec<Diagnostic>) -> LanguageAnalysis {
    sort_diagnostics(&mut diagnostics);
    LanguageAnalysis {
        ast: None,
        diagnostics,
    }
}

fn syntax_error_span(index: &SourceIndex, error: &syn::Error) -> Span {
    let range = error.span().byte_range();
    let at_end_of_input =
        range.is_empty() && range.start == 0 && error.to_string().contains("end of input");
    if at_end_of_input {
        let end = index.utf16_len();
        return Span::new(end, end);
    }
    index.byte_range_to_span(range).unwrap_or(Span::new(0, 0))
}

fn syntax_diagnostic(message: String, span: Option<Span>) -> Diagnostic {
    Diagnostic {
        origin: DiagnosticOrigin::Syn,
        severity: Severity::Error,
        code: Some(SYNTAX_ERROR_CODE.to_owned()),
        message,
        explanation: Some(SYNTAX_EXPLANATION.to_owned()),
        span,
        related: Vec::new(),
    }
}
