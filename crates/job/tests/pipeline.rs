use std::path::PathBuf;
use std::process::Command;

use rustor_compiler::{Compiler, CompilerConfig};
use rustor_contracts::api::{AnalysisStage, AnalyzeRequest};
use rustor_contracts::diagnostic::DiagnosticOrigin;
use rustor_contracts::source::source_sha256;
use rustor_contracts::trace::{BindingState, TraceEvent};
use rustor_contracts::CONTRACT_VERSION;
use rustor_job::{Job, SynLanguage, GRAMMAR_REVISION};
use rustor_runner_protocol::{unix_millis, WorkerFailure, WorkerRequest, WorkerResult};
use uuid::Uuid;

const MOVE: &str = include_str!("../../../examples/language/t02-move-string-multilinea/input.rs");
const BORROWS: &str = include_str!("../../../examples/engine/borrows.rs");

fn run(source: &str) -> WorkerResult {
    run_with_stdin(source, "")
}

fn run_with_stdin(source: &str, stdin: &str) -> WorkerResult {
    let sysroot = Command::new("rustc")
        .args(["--print", "sysroot"])
        .output()
        .unwrap();
    assert!(sysroot.status.success());
    let rustc =
        PathBuf::from(std::str::from_utf8(&sysroot.stdout).unwrap().trim()).join("bin/rustc");
    let work = tempfile::tempdir().unwrap();
    let compiler = Compiler::new(CompilerConfig::new(rustc, work.path())).unwrap();
    let job = Job {
        grammar_revision: GRAMMAR_REVISION.into(),
        language: SynLanguage,
        compiler,
    };
    let result = job.analyze(WorkerRequest {
        request: AnalyzeRequest {
            contract_version: CONTRACT_VERSION,
            client_revision: 12,
            source: source.into(),
            stdin: stdin.into(),
        },
        job_id: Uuid::new_v4(),
        deadline_unix_ms: unix_millis() + 15_000,
    });
    assert!(std::fs::read_dir(work.path()).unwrap().next().is_none());
    result
}

#[test]
fn does_not_silently_ignore_stdin_before_virtual_reader_is_integrated() {
    let result = run_with_stdin("fn main() {}", "8\n");
    let WorkerResult::Diagnostics { stage, diagnostics } = result else {
        panic!("se esperaba rechazo explícito del modelo 0.1: {result:?}");
    };
    assert_eq!(stage, AnalysisStage::Support);
    assert_eq!(
        diagnostics[0].code.as_deref(),
        Some("stdin_not_supported_by_model")
    );
}

#[test]
fn actual_parser_and_rustc_produce_the_move_trace() {
    let result = run(MOVE);
    let WorkerResult::Trace { trace } = result else {
        panic!("se esperaba una traza: {result:?}");
    };
    assert_eq!(trace.source, MOVE);
    assert_eq!(trace.source_sha256, source_sha256(MOVE));
    assert_eq!(trace.grammar_revision, GRAMMAR_REVISION);
    assert_eq!(
        trace.backend_parser_revision,
        rustor_language::PARSER_REVISION
    );
    assert!(trace.compiler.version.starts_with("rustc 1.98.1"));
    assert_eq!(trace.client_revision, 12);
    assert_eq!(trace.snapshots.len(), 5);
    assert!(trace
        .diagnostics
        .iter()
        .any(|diagnostic| diagnostic.code.as_deref() == Some("unused_variables")));
    let moved = &trace.snapshots[2];
    assert_eq!(moved.bindings[0].state, BindingState::Moved);
    assert_eq!(moved.heap[0].owner_binding_id.as_deref(), Some("binding:1"));
    assert!(matches!(moved.events.as_slice(), [TraceEvent::Move { .. }]));
    trace.validate().unwrap();
}

#[test]
fn actual_borrows_and_unicode_keep_semantics_and_source() {
    let result = run(BORROWS);
    let WorkerResult::Trace { trace } = result else {
        panic!("se esperaba una traza: {result:?}");
    };
    assert_eq!(
        trace.snapshots.last().unwrap().stdout,
        "hola\nhola\n6\nhola!\n"
    );
    assert!(trace.snapshots.iter().any(|step| matches!(
        step.events.as_slice(),
        [TraceEvent::Print { .. }, TraceEvent::BorrowEnd { .. }]
    )));

    let source = include_str!("../../../examples/language/t12-unicode-crlf/input.rs");
    let result = run(source);
    let WorkerResult::Trace { trace } = result else {
        panic!("se esperaba una traza Unicode: {result:?}");
    };
    assert!(source.contains("\r\n"));
    assert_eq!(trace.source, source);
    assert_eq!(trace.source_sha256, source_sha256(source));
    trace.validate().unwrap();
}

#[test]
fn rejects_syntax_support_and_real_compiler_errors_at_their_stages() {
    const SYNTAX: &str =
        include_str!("../../../examples/language/t14-sintaxis-incompleta/input.rs");
    const UNSUPPORTED: &str = include_str!("../../../examples/language/t09-let-diferido/input.rs");
    let cases = [
        (
            SYNTAX,
            AnalysisStage::Syntax,
            DiagnosticOrigin::Syn,
            "syntax_error",
        ),
        (
            UNSUPPORTED,
            AnalysisStage::Support,
            DiagnosticOrigin::Subset,
            "deferred_initialization",
        ),
        (
            include_str!("../../../examples/language/t03-uso-tras-move/input.rs"),
            AnalysisStage::Compile,
            DiagnosticOrigin::Rustc,
            "E0382",
        ),
        (
            include_str!("../../../examples/language/t06-dos-mutables/input.rs"),
            AnalysisStage::Compile,
            DiagnosticOrigin::Rustc,
            "E0499",
        ),
        (
            include_str!("../../../examples/language/t07-compartido-y-mutable/input.rs"),
            AnalysisStage::Compile,
            DiagnosticOrigin::Rustc,
            "E0502",
        ),
    ];
    for (source, expected_stage, origin, code) in cases {
        let result = run(source);
        let WorkerResult::Diagnostics { stage, diagnostics } = result else {
            panic!("se esperaban diagnósticos: {result:?}");
        };
        assert_eq!(stage, expected_stage);
        assert!(
            diagnostics
                .iter()
                .any(|diagnostic| diagnostic.code.as_deref() == Some(code)
                    && diagnostic.origin == origin),
            "no se encontró {code}: {diagnostics:?}"
        );
    }
}

#[test]
fn distinguishes_model_discrepancy_and_language_limits() {
    let overflow = "fn main() { let mut max = 2147483647; let r = &mut max; *r = *r + 1; }";
    let result = run(overflow);
    assert!(
        matches!(result, WorkerResult::Diagnostics { stage: AnalysisStage::Model, ref diagnostics }
        if diagnostics.iter().any(|item| item.origin == DiagnosticOrigin::Model && item.code.as_deref() == Some("model_error"))),
        "{result:?}"
    );
    let excessive = include_str!("../../../examples/language/t22-nodos-excedidos/input.rs");
    assert!(matches!(
        run(excessive),
        WorkerResult::Failed {
            failure: WorkerFailure::Limit
        }
    ));
}
