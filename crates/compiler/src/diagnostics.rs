//! Normalización del JSON de diagnósticos de `rustc` al contrato común.
//!
//! Tolera campos adicionales y códigos nulos. Las posiciones en bytes UTF-8 del archivo compilado se
//! convierten a UTF-16 sobre la fuente original; una ubicación en otro archivo se conserva como nota
//! sin rango y nunca se abre esa ruta.

use rustor_contracts::{
    Diagnostic, DiagnosticOrigin, RelatedInformation, Severity, SourceIndex, Span,
};
use serde::Deserialize;

#[derive(Debug, Deserialize)]
struct RustcDiagnostic {
    #[serde(rename = "$message_type", default)]
    message_type: Option<String>,
    #[serde(default)]
    message: String,
    #[serde(default)]
    code: Option<RustcCode>,
    #[serde(default)]
    level: String,
    #[serde(default)]
    spans: Vec<RustcSpan>,
    #[serde(default)]
    children: Vec<RustcDiagnostic>,
}

#[derive(Debug, Deserialize)]
struct RustcCode {
    code: String,
}

#[derive(Debug, Deserialize)]
struct RustcSpan {
    #[serde(default)]
    file_name: String,
    #[serde(default)]
    byte_start: u64,
    #[serde(default)]
    byte_end: u64,
    #[serde(default)]
    line_start: u64,
    #[serde(default)]
    is_primary: bool,
    #[serde(default)]
    label: Option<String>,
    #[serde(default)]
    expansion: Option<Box<RustcExpansion>>,
}

#[derive(Debug, Deserialize)]
struct RustcExpansion {
    span: RustcSpan,
}

/// Resultado de interpretar la salida de error de `rustc`.
#[derive(Debug, Clone, PartialEq, Eq, Default)]
pub struct ParsedDiagnostics {
    pub diagnostics: Vec<Diagnostic>,
    pub unparsed_lines: usize,
}

#[derive(Debug, Clone, Copy)]
pub struct Normalizer<'a> {
    file_name: &'a str,
    index: &'a SourceIndex,
}

impl<'a> Normalizer<'a> {
    pub fn new(file_name: &'a str, index: &'a SourceIndex) -> Self {
        Self { file_name, index }
    }

    pub fn parse(&self, stderr: &str) -> ParsedDiagnostics {
        let mut parsed = ParsedDiagnostics::default();
        for line in stderr.lines().filter(|line| !line.trim().is_empty()) {
            match serde_json::from_str::<RustcDiagnostic>(line) {
                Ok(diagnostic) => {
                    if let Some(normalized) = self.normalize(&diagnostic) {
                        parsed.diagnostics.push(normalized);
                    }
                }
                Err(_) => parsed.unparsed_lines += 1,
            }
        }
        parsed
    }

    fn normalize(&self, diagnostic: &RustcDiagnostic) -> Option<Diagnostic> {
        if diagnostic
            .message_type
            .as_deref()
            .is_some_and(|kind| kind != "diagnostic")
            || is_summary(diagnostic)
        {
            return None;
        }
        let code = diagnostic.code.as_ref().map(|code| code.code.clone());
        let primary = diagnostic
            .spans
            .iter()
            .find(|span| span.is_primary)
            .or_else(|| diagnostic.spans.first());
        let local_primary = primary.and_then(|span| self.local_span(span));
        let mut related = Vec::new();
        if let (Some(primary), None) = (primary, local_primary) {
            related.push(RelatedInformation {
                message: format!(
                    "ubicación fuera del programa analizado: {}:{}",
                    primary.file_name, primary.line_start
                ),
                span: None,
            });
        }
        for span in &diagnostic.spans {
            if let Some(label) = span.label.as_deref().filter(|label| !label.is_empty()) {
                related.push(RelatedInformation {
                    message: label.to_owned(),
                    span: self.local_span(span),
                });
            }
        }
        for child in &diagnostic.children {
            let child_span = child
                .spans
                .iter()
                .find(|span| span.is_primary)
                .or_else(|| child.spans.first())
                .and_then(|span| self.local_span(span));
            related.push(RelatedInformation {
                message: child.message.clone(),
                span: child_span,
            });
        }
        Some(Diagnostic {
            origin: DiagnosticOrigin::Rustc,
            severity: severity(&diagnostic.level),
            explanation: code
                .as_deref()
                .and_then(didactic_explanation)
                .map(str::to_owned),
            code,
            message: diagnostic.message.clone(),
            span: local_primary,
            related,
        })
    }

    /// Rango local del span o de la primera expansión que cae en el archivo compilado.
    fn local_span(&self, span: &RustcSpan) -> Option<Span> {
        let mut current = span;
        for _ in 0..MAX_EXPANSION_DEPTH {
            if current.file_name == self.file_name {
                let start = usize::try_from(current.byte_start).ok()?;
                let end = usize::try_from(current.byte_end).ok()?;
                return self.index.byte_range_to_span(start..end);
            }
            current = &current.expansion.as_ref()?.span;
        }
        None
    }
}

const MAX_EXPANSION_DEPTH: usize = 64;

fn severity(level: &str) -> Severity {
    match level {
        "warning" => Severity::Warning,
        level if level.starts_with("error") => Severity::Error,
        _ => Severity::Note,
    }
}

fn is_summary(diagnostic: &RustcDiagnostic) -> bool {
    if diagnostic.level == "failure-note" {
        return true;
    }
    let message = diagnostic.message.as_str();
    diagnostic.spans.is_empty()
        && diagnostic.code.is_none()
        && (message.starts_with("aborting due to")
            || message.ends_with("warning emitted")
            || message.ends_with("warnings emitted"))
}

/// Explicaciones didácticas en español para los códigos del corpus; no sustituyen el mensaje original.
fn didactic_explanation(code: &str) -> Option<&'static str> {
    let explanation = match code {
        "E0382" => "El valor se movió a otro binding y el original ya no puede usarse. Para conservar ambos, clona el String con `.clone()` o toma prestado con `&`.",
        "E0499" => "Dos préstamos mutables (`&mut`) del mismo valor se usan mientras se solapan. Solo puede haber uno activo a la vez.",
        "E0502" => "Un préstamo compartido (`&`) y uno mutable (`&mut`) del mismo valor se usan mientras se solapan. Termina de usar uno antes de crear el otro.",
        "E0505" => "Se intentó mover un valor mientras seguía prestado.",
        "E0506" => "Se asignó a un valor mientras seguía prestado.",
        "E0384" => "Se asignó dos veces a un binding inmutable. Decláralo con `let mut` si debe cambiar.",
        "E0596" => "Se pidió un préstamo mutable de un binding declarado sin `mut`.",
        "E0425" => "El nombre no existe en este ámbito: puede estar mal escrito o haberse declarado en un bloque que ya terminó.",
        "E0308" => "Los tipos no coinciden con lo esperado.",
        "E0381" => "Se usó un binding antes de inicializarlo.",
        "unused_variables" => "Advertencia: el binding nunca se usa. No impide compilar.",
        "unused_mut" => "Advertencia: el binding se declaró `mut` pero nunca cambia. No impide compilar.",
        "unused_assignments" => "Advertencia: el valor asignado se sobrescribe antes de leerse. No impide compilar.",
        _ => return None,
    };
    Some(explanation)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn index(source: &str) -> SourceIndex {
        SourceIndex::new(source).unwrap()
    }

    #[test]
    fn primary_span_labels_and_children_are_preserved() {
        let source = "fn main() {\r\n    let s = String::from(\"é😀\");\r\n    let t = s;\r\n    println!(\"{}\", s);\r\n}\r\n";
        let index = index(source);
        let line = r#"{"$message_type":"diagnostic","message":"borrow of moved value: `s`","code":{"code":"E0382","explanation":"..."},"level":"error","spans":[{"file_name":"main.rs","byte_start":62,"byte_end":63,"line_start":3,"is_primary":false,"label":"value moved here","expansion":null},{"file_name":"main.rs","byte_start":85,"byte_end":86,"line_start":4,"is_primary":true,"label":"value borrowed here after move","expansion":{"span":{"file_name":"main.rs","byte_start":80,"byte_end":90}}}],"children":[{"message":"consider cloning","level":"help","spans":[{"file_name":"main.rs","byte_start":63,"byte_end":63,"is_primary":true}],"children":[]}],"rendered":"x","extra_field":true}"#;
        let parsed = Normalizer::new("main.rs", &index).parse(line);
        assert_eq!(parsed.unparsed_lines, 0);
        let diagnostic = &parsed.diagnostics[0];
        assert_eq!(diagnostic.code.as_deref(), Some("E0382"));
        assert_eq!(diagnostic.severity, Severity::Error);
        assert_eq!(diagnostic.origin, DiagnosticOrigin::Rustc);
        let span = diagnostic.span.unwrap();
        let utf16: Vec<u16> = source.encode_utf16().collect();
        let highlighted =
            String::from_utf16(&utf16[span.start as usize..span.end as usize]).unwrap();
        assert_eq!(highlighted, "s");
        assert_eq!(span, Span::new(82, 83));
        assert_eq!(diagnostic.related.len(), 3);
        assert_eq!(diagnostic.related[0].message, "value moved here");
        assert_eq!(diagnostic.related[2].message, "consider cloning");
        assert!(diagnostic.explanation.is_some());
    }

    #[test]
    fn foreign_files_become_notes_without_range() {
        let index = index("fn main() {}\n");
        let line = r#"{"message":"m","code":null,"level":"error","spans":[{"file_name":"/rustc/abc/library/core/src/fmt/mod.rs","byte_start":5,"byte_end":9,"line_start":12,"is_primary":true,"label":null}],"children":[]}"#;
        let parsed = Normalizer::new("main.rs", &index).parse(line);
        let diagnostic = &parsed.diagnostics[0];
        assert_eq!(diagnostic.span, None);
        assert_eq!(diagnostic.code, None);
        assert_eq!(diagnostic.related[0].span, None);
        assert!(diagnostic.related[0].message.contains("mod.rs:12"));
    }

    #[test]
    fn expansion_chain_leads_back_to_the_program() {
        let index = index("fn main() { println!(\"{}\", x); }\n");
        let line = r#"{"message":"m","level":"error","spans":[{"file_name":"<std macros>","byte_start":0,"byte_end":3,"is_primary":true,"expansion":{"span":{"file_name":"main.rs","byte_start":12,"byte_end":29}}}],"children":[]}"#;
        let parsed = Normalizer::new("main.rs", &index).parse(line);
        assert_eq!(parsed.diagnostics[0].span, Some(Span::new(12, 29)));
    }

    #[test]
    fn offsets_outside_the_source_or_inside_a_character_are_dropped() {
        let index = index("é");
        let line = r#"{"message":"m","level":"warning","spans":[{"file_name":"main.rs","byte_start":1,"byte_end":2,"is_primary":true}],"children":[]}
{"message":"n","level":"warning","spans":[{"file_name":"main.rs","byte_start":0,"byte_end":99,"is_primary":true}],"children":[]}"#;
        let parsed = Normalizer::new("main.rs", &index).parse(line);
        assert!(parsed
            .diagnostics
            .iter()
            .all(|diagnostic| diagnostic.span.is_none()));
    }

    #[test]
    fn summaries_and_garbage_are_not_user_diagnostics() {
        let index = index("");
        let text = "{\"message\":\"aborting due to 1 previous error; 1 warning emitted\",\"code\":null,\"level\":\"error\",\"spans\":[],\"children\":[]}\n{\"message\":\"For more information\",\"level\":\"failure-note\",\"spans\":[],\"children\":[]}\n{\"message\":\"2 warnings emitted\",\"level\":\"warning\",\"spans\":[],\"children\":[]}\n{\"$message_type\":\"artifact\",\"artifact\":\"x\",\"emit\":\"metadata\"}\nthread 'rustc' panicked\n";
        let parsed = Normalizer::new("main.rs", &index).parse(text);
        assert!(parsed.diagnostics.is_empty());
        assert_eq!(parsed.unparsed_lines, 1);
    }
}
