#![allow(
    clippy::unwrap_used,
    clippy::panic,
    reason = "las pruebas fallan explícitamente ante errores"
)]

use std::path::PathBuf;
use std::process::Command;
use std::sync::atomic::{AtomicU32, Ordering};
use std::time::{Duration, Instant};

use rustor_compiler::{
    rustc_arguments, sha256_hex, CompileError, CompileOutcome, CompileStatus, Compiler,
    CompilerConfig, EDITION,
};
use rustor_contracts::validate::validate_diagnostics;
use rustor_contracts::{Diagnostic, DiagnosticOrigin, Severity, SourceIndex, Span};

static NEXT_DIR: AtomicU32 = AtomicU32::new(0);

struct WorkDir(PathBuf);

impl WorkDir {
    fn new() -> Self {
        let sequence = NEXT_DIR.fetch_add(1, Ordering::SeqCst);
        let path = std::env::temp_dir().join(format!(
            "rustor-compiler-test-{}-{sequence}",
            std::process::id()
        ));
        let _stale = std::fs::remove_dir_all(&path);
        Self(path)
    }
}

impl Drop for WorkDir {
    fn drop(&mut self) {
        let _best_effort = std::fs::remove_dir_all(&self.0);
    }
}

fn real_rustc() -> PathBuf {
    let output = Command::new("rustc")
        .args(["--print", "sysroot"])
        .output()
        .unwrap();
    assert!(output.status.success(), "rustc --print sysroot falló");
    let sysroot = PathBuf::from(String::from_utf8(output.stdout).unwrap().trim());
    let name = if cfg!(windows) { "rustc.exe" } else { "rustc" };
    sysroot.join("bin").join(name)
}

fn compiler_with(work_dir: &WorkDir, adjust: impl FnOnce(&mut CompilerConfig)) -> Compiler {
    let mut config = CompilerConfig::new(real_rustc(), &work_dir.0);
    adjust(&mut config);
    Compiler::new(config).unwrap()
}

fn compile(source: &str) -> CompileOutcome {
    let work_dir = WorkDir::new();
    let outcome = compiler_with(&work_dir, |_| {})
        .compile(source, None)
        .unwrap();
    validate_diagnostics(&outcome.diagnostics, source).unwrap();
    assert!(outcome
        .diagnostics
        .iter()
        .all(|diagnostic| diagnostic.origin == DiagnosticOrigin::Rustc));
    assert!(
        !work_dir.0.join("main.rs").exists(),
        "main.rs debe eliminarse"
    );
    assert!(
        !work_dir.0.join("libmain.rmeta").exists(),
        "libmain.rmeta debe eliminarse"
    );
    outcome
}

fn errors(outcome: &CompileOutcome) -> Vec<&Diagnostic> {
    outcome
        .diagnostics
        .iter()
        .filter(|diagnostic| diagnostic.is_error())
        .collect()
}

fn utf16_span_of(source: &str, needle: &str) -> Span {
    let start = source.find(needle).unwrap();
    SourceIndex::new(source)
        .unwrap()
        .byte_range_to_span(start..start + needle.len())
        .unwrap()
}

#[test]
fn rustc_arguments_are_the_fixed_recipe() {
    let arguments: Vec<String> = rustc_arguments()
        .into_iter()
        .map(|argument| argument.into_string().unwrap())
        .collect();
    assert_eq!(
        arguments,
        [
            "--edition=2021",
            "--crate-type=bin",
            "--crate-name=main",
            "--emit=metadata",
            "--error-format=json",
            "--color=never",
            "--out-dir",
            ".",
            "main.rs",
        ]
    );
}

#[test]
fn sha256_matches_known_vectors() {
    assert_eq!(
        sha256_hex(""),
        "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    );
    assert_eq!(
        sha256_hex("abc"),
        "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
    );
}

#[test]
fn compiler_records_its_exact_version() {
    let work_dir = WorkDir::new();
    let compiler = compiler_with(&work_dir, |_| {});
    assert!(
        compiler.version().starts_with("rustc 1."),
        "{}",
        compiler.version()
    );
}

#[test]
fn missing_compiler_is_a_spawn_error() {
    let work_dir = WorkDir::new();
    let config = CompilerConfig::new(work_dir.0.join("no-existe-rustc"), &work_dir.0);
    assert!(matches!(Compiler::new(config), Err(CompileError::Spawn(_))));
}

#[test]
fn move_fixture_is_accepted_with_unused_variable_warning() {
    let source = "fn main() {\n    let s = String::from(\"hola\");\n    let t = s;\n}\n";
    let outcome = compile(source);
    assert_eq!(outcome.status, CompileStatus::Accepted);
    assert_eq!(outcome.edition, EDITION);
    assert_eq!(outcome.source_sha256, sha256_hex(source));
    let warning = outcome
        .diagnostics
        .iter()
        .find(|diagnostic| diagnostic.code.as_deref() == Some("unused_variables"))
        .unwrap();
    assert_eq!(warning.severity, Severity::Warning);
    let name = source.find("let t").unwrap() + 4;
    let expected = SourceIndex::new(source)
        .unwrap()
        .byte_range_to_span(name..name + 1)
        .unwrap();
    assert_eq!(warning.span, Some(expected));
    assert!(warning.explanation.is_some());
}

#[test]
fn clean_program_has_no_diagnostics() {
    let outcome = compile("fn main() {\n    let x: i32 = 1 + 2;\n    println!(\"{}\", x);\n}\n");
    assert_eq!(outcome.status, CompileStatus::Accepted);
    assert!(outcome.diagnostics.is_empty(), "{:?}", outcome.diagnostics);
}

#[test]
fn use_after_move_is_e0382() {
    let source = "fn main() {\n    let s = String::from(\"a\");\n    let t = s;\n    println!(\"{}\", s);\n    println!(\"{}\", t);\n}\n";
    let outcome = compile(source);
    assert_eq!(outcome.status, CompileStatus::Rejected);
    let errors = errors(&outcome);
    assert_eq!(errors.len(), 1, "{errors:?}");
    let error = errors[0];
    assert_eq!(error.code.as_deref(), Some("E0382"));
    let use_offset = source.rfind("\", s)").unwrap() + 3;
    let expected = SourceIndex::new(source)
        .unwrap()
        .byte_range_to_span(use_offset..use_offset + 1)
        .unwrap();
    assert_eq!(error.span, Some(expected));
    assert!(
        !error.related.is_empty(),
        "debe explicar dónde ocurrió el movimiento"
    );
    assert!(error.explanation.as_deref().unwrap().contains("mov"));
}

#[test]
fn two_mutable_borrows_are_e0499() {
    let source = "fn main() {\n    let mut s = String::from(\"a\");\n    let a = &mut s;\n    let b = &mut s;\n    println!(\"{}\", a);\n    println!(\"{}\", b);\n}\n";
    let outcome = compile(source);
    assert_eq!(outcome.status, CompileStatus::Rejected);
    let errors = errors(&outcome);
    assert_eq!(errors.len(), 1, "{errors:?}");
    assert_eq!(errors[0].code.as_deref(), Some("E0499"));
    let second = source.rfind("&mut s").unwrap();
    let expected = SourceIndex::new(source)
        .unwrap()
        .byte_range_to_span(second..second + 6)
        .unwrap();
    assert_eq!(errors[0].span, Some(expected));
}

#[test]
fn mutation_while_borrowed_is_e0502() {
    let source = "fn main() {\n    let mut s = String::from(\"a\");\n    let r = &s;\n    s.push_str(\"b\");\n    println!(\"{}\", r);\n}\n";
    let outcome = compile(source);
    assert_eq!(outcome.status, CompileStatus::Rejected);
    let errors = errors(&outcome);
    assert_eq!(errors.len(), 1, "{errors:?}");
    assert_eq!(errors[0].code.as_deref(), Some("E0502"));
    assert_eq!(
        errors[0].span,
        Some(utf16_span_of(source, "s.push_str(\"b\")"))
    );
}

#[test]
fn unicode_and_crlf_ranges_are_utf16() {
    let source = "fn main() {\r\n    let saludo = \"ñandú 🦀\";\r\n    let x: i32 = \"á\";\r\n    println!(\"{}{}\", saludo, x);\r\n}\r\n";
    let outcome = compile(source);
    assert_eq!(outcome.status, CompileStatus::Rejected);
    let errors = errors(&outcome);
    assert_eq!(errors[0].code.as_deref(), Some("E0308"));
    assert_eq!(errors[0].span, Some(utf16_span_of(source, "\"á\"")));
}

#[test]
fn byte_order_mark_is_counted_in_ranges() {
    let source = "\u{feff}fn main() {\n    let x: i32 = true;\n    println!(\"{}\", x);\n}\n";
    let outcome = compile(source);
    assert_eq!(outcome.status, CompileStatus::Rejected);
    let errors = errors(&outcome);
    assert_eq!(errors[0].code.as_deref(), Some("E0308"));
    assert_eq!(errors[0].span, Some(utf16_span_of(source, "true")));
}

#[test]
fn oversized_source_is_rejected_before_running_rustc() {
    let work_dir = WorkDir::new();
    let compiler = compiler_with(&work_dir, |_| {});
    let source = format!("fn main() {{}}\n{}", " ".repeat(16 * 1024));
    assert!(matches!(
        compiler.compile(&source, None),
        Err(CompileError::SourceTooLarge)
    ));
    assert!(!work_dir.0.join("main.rs").exists());
}

#[test]
fn compile_budget_is_enforced() {
    let work_dir = WorkDir::new();
    let compiler = compiler_with(&work_dir, |config| {
        config.timeout = Duration::from_millis(1);
    });
    let result = compiler.compile("fn main() {}\n", None);
    assert!(matches!(result, Err(CompileError::Timeout)), "{result:?}");
    assert!(!work_dir.0.join("main.rs").exists());
}

#[test]
fn caller_deadline_is_enforced() {
    let work_dir = WorkDir::new();
    let compiler = compiler_with(&work_dir, |_| {});
    let result = compiler.compile("fn main() {}\n", Some(Instant::now()));
    assert!(matches!(result, Err(CompileError::Timeout)), "{result:?}");
}

#[test]
fn output_limit_is_enforced() {
    let work_dir = WorkDir::new();
    let compiler = compiler_with(&work_dir, |config| config.output_limit = 16);
    let result = compiler.compile("fn main() {\n    let x: i32 = true;\n}\n", None);
    assert!(
        matches!(result, Err(CompileError::OutputLimitExceeded(16))),
        "{result:?}"
    );
}
