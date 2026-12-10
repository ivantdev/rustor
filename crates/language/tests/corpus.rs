#![allow(
    clippy::unwrap_used,
    clippy::panic,
    reason = "las pruebas fallan explícitamente ante errores"
)]

use std::fmt::Write as _;
use std::path::{Path, PathBuf};

use rustor_contracts::validate::{validate_diagnostics, validate_program};
use rustor_contracts::LanguageResult;
use rustor_language::parse_source;

const BLESS_VARIABLE: &str = "RUSTOR_BLESS";

fn corpus_dir() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("../../examples/language")
}

fn cases() -> Vec<PathBuf> {
    let mut cases: Vec<PathBuf> = std::fs::read_dir(corpus_dir())
        .unwrap()
        .map(|entry| entry.unwrap().path())
        .filter(|path| path.join("input.rs").is_file())
        .collect();
    cases.sort();
    cases
}

fn render(result: &LanguageResult) -> String {
    let mut json = serde_json::to_string_pretty(result).unwrap();
    json.push('\n');
    json
}

fn check_contract(name: &str, source: &str, result: &LanguageResult) {
    if let LanguageResult::Analysis(analysis) = result {
        if let Err(violations) = validate_diagnostics(&analysis.diagnostics, source) {
            panic!("{name}: diagnósticos fuera de contrato: {violations:?}");
        }
        let has_errors = analysis
            .diagnostics
            .iter()
            .any(rustor_contracts::Diagnostic::is_error);
        assert_eq!(
            analysis.ast.is_none(),
            has_errors,
            "{name}: AST y errores incoherentes"
        );
        if let Some(program) = &analysis.ast {
            if let Err(violations) = validate_program(program, source) {
                panic!("{name}: AST fuera de contrato: {violations:?}");
            }
        }
    }
}

#[test]
fn corpus_matches_reviewed_goldens() {
    let bless = std::env::var_os(BLESS_VARIABLE).is_some();
    let mut failures = String::new();
    let cases = cases();
    assert!(
        cases.len() >= 90,
        "el corpus parece incompleto: {}",
        cases.len()
    );
    for case in &cases {
        let name = case.file_name().unwrap().to_string_lossy().into_owned();
        let source = std::fs::read_to_string(case.join("input.rs")).unwrap();
        let result = parse_source(&source);
        check_contract(&name, &source, &result);
        let rendered = render(&result);
        let expected_path = case.join("expected.json");
        if bless {
            std::fs::write(&expected_path, &rendered).unwrap();
            continue;
        }
        match std::fs::read_to_string(&expected_path) {
            Ok(expected) if expected == rendered => {}
            Ok(_) => writeln!(failures, "{name}: la salida difiere de expected.json").unwrap(),
            Err(error) => {
                writeln!(failures, "{name}: no se pudo leer expected.json ({error})").unwrap();
            }
        }
    }
    assert!(
        failures.is_empty(),
        "{failures}\nRevise los cambios y regenere con {BLESS_VARIABLE}=1"
    );
}

#[test]
fn crlf_fixtures_keep_their_line_endings() {
    for case in cases() {
        let name = case.file_name().unwrap().to_string_lossy().into_owned();
        let bytes = std::fs::read(case.join("input.rs")).unwrap();
        let has_crlf = bytes.windows(2).any(|pair| pair == b"\r\n");
        assert_eq!(
            has_crlf,
            name.ends_with("-crlf"),
            "{name}: finales de línea alterados"
        );
    }
}

#[test]
fn analysis_is_deterministic() {
    for case in cases() {
        let source = std::fs::read_to_string(case.join("input.rs")).unwrap();
        assert_eq!(
            render(&parse_source(&source)),
            render(&parse_source(&source))
        );
    }
}
