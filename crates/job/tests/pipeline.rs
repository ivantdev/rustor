use std::cell::Cell;
use std::process::Command;
use std::time::Instant;

use rustor_contracts::api::{AnalysisStage, AnalyzeRequest};
use rustor_contracts::ast::{BinaryOperator, Expression, ExpressionKind, Program, StatementKind};
use rustor_contracts::diagnostic::{Diagnostic, DiagnosticOrigin, Severity};
use rustor_contracts::CONTRACT_VERSION;
use rustor_job::{CompileResult, Compiler, Job, Language, ParseResult};
use rustor_runner_protocol::{unix_millis, WorkerFailure, WorkerRequest, WorkerResult};
use uuid::Uuid;

const MOVE_AST: &str = include_str!("../../../examples/contracts/ast-move.json");
const MOVE_SOURCE: &str =
    "fn main() {\n    let s1 = String::from(\"hola\");\n    let s2 = s1;\n}\n";
const MUT_CONFLICT: &str = include_str!("../../../examples/engine/overlapping-mut.rs");
const SHARED_CONFLICT: &str = include_str!("../../../examples/engine/overlapping-shared.rs");

#[derive(Clone, Copy)]
enum ParserCase {
    Move,
    Syntax,
    Unsupported,
    Overflow,
}

impl Language for ParserCase {
    fn revision(&self) -> &str {
        "test-ast-fixture"
    }

    fn parse(&self, _source: &str, _deadline: Instant) -> Result<ParseResult, WorkerFailure> {
        match self {
            Self::Syntax => Ok(ParseResult::Syntax(vec![diagnostic(
                DiagnosticOrigin::Syn,
                None,
            )])),
            Self::Unsupported => Ok(ParseResult::OutsideSubset(vec![diagnostic(
                DiagnosticOrigin::Subset,
                None,
            )])),
            Self::Move => Ok(ParseResult::Supported(
                serde_json::from_str(MOVE_AST).unwrap(),
            )),
            Self::Overflow => {
                let mut program: Program = serde_json::from_str(MOVE_AST).unwrap();
                let StatementKind::Let { initializer, .. } = &mut program.main.body[1].kind else {
                    unreachable!()
                };
                initializer.kind = ExpressionKind::Binary {
                    operator: BinaryOperator::Add,
                    left: Box::new(Expression {
                        id: "node:8".into(),
                        span: initializer.span,
                        kind: ExpressionKind::Integer { value: i32::MAX },
                    }),
                    right: Box::new(Expression {
                        id: "node:9".into(),
                        span: initializer.span,
                        kind: ExpressionKind::Integer { value: 1 },
                    }),
                };
                Ok(ParseResult::Supported(Box::new(program)))
            }
        }
    }
}

// Restricted to checked-in trusted snippets, only in these tests. It is not the role A adapter.
struct CompilerFixture {
    expected: &'static str,
    expected_error: Option<&'static str>,
    calls: Cell<u32>,
}

impl Compiler for CompilerFixture {
    fn version(&self) -> &str {
        "rustc 1.98.1 (fixture)"
    }

    fn compile(&self, source: &str, _deadline: Instant) -> Result<CompileResult, WorkerFailure> {
        assert_eq!(source, self.expected);
        self.calls.set(self.calls.get() + 1);
        let temp = tempfile::tempdir().unwrap();
        let path = temp.path().join("main.rs");
        std::fs::write(&path, source.as_bytes()).unwrap();
        let output = Command::new("rustc")
            .args([
                "--edition=2021",
                "--emit=metadata",
                "--error-format=json",
                "-o",
            ])
            .arg(temp.path().join("main.rmeta"))
            .arg(path)
            .output()
            .unwrap();
        if let Some(code) = self.expected_error {
            assert!(!output.status.success());
            let raw = String::from_utf8(output.stderr).unwrap();
            let message = raw
                .lines()
                .filter_map(|line| serde_json::from_str::<serde_json::Value>(line).ok())
                .find(|diagnostic| diagnostic["code"]["code"] == code)
                .unwrap_or_else(|| panic!("rustc no emitió {code}: {raw}"));
            let mut diagnostic = diagnostic(DiagnosticOrigin::Rustc, Some(code));
            diagnostic.message = message["message"].as_str().unwrap().into();
            return Ok(CompileResult::Rejected(vec![diagnostic]));
        }
        assert!(
            output.status.success(),
            "{}",
            String::from_utf8_lossy(&output.stderr)
        );
        Ok(CompileResult::Accepted(Vec::new()))
    }
}

fn diagnostic(origin: DiagnosticOrigin, code: Option<&str>) -> Diagnostic {
    Diagnostic {
        origin,
        severity: Severity::Error,
        code: code.map(str::to_owned),
        message: "diagnóstico de prueba".into(),
        explanation: None,
        span: None,
        related: Vec::new(),
    }
}

fn run(
    parser: ParserCase,
    source: &'static str,
    expected_error: Option<&'static str>,
) -> (WorkerResult, u32) {
    let mut input = WorkerRequest {
        request: AnalyzeRequest {
            contract_version: CONTRACT_VERSION,
            client_revision: 12,
            source: source.into(),
        },
        job_id: Uuid::new_v4(),
        deadline_unix_ms: unix_millis() + 5000,
    };
    let job = Job {
        grammar_revision: "test-fixture".into(),
        language: parser,
        compiler: CompilerFixture {
            expected: source,
            expected_error,
            calls: Cell::new(0),
        },
    };
    if matches!(parser, ParserCase::Unsupported | ParserCase::Syntax) {
        input.request.source = source.replace('\n', "\r\n");
    }
    (job.analyze(input), job.compiler.calls.get())
}

#[test]
fn syntax_and_support_stop_before_compilation() {
    for (case, stage) in [
        (ParserCase::Syntax, AnalysisStage::Syntax),
        (ParserCase::Unsupported, AnalysisStage::Support),
    ] {
        let (result, calls) = run(case, "fn main() { }\n", None);
        assert_eq!(calls, 0);
        assert!(
            matches!(result, WorkerResult::Diagnostics { stage: returned, .. } if returned == stage)
        );
    }
}

#[test]
fn positive_compilation_leads_to_trace_and_preserves_original_source() {
    let (result, calls) = run(ParserCase::Move, MOVE_SOURCE, None);
    assert_eq!(calls, 1);
    let WorkerResult::Trace { trace } = result else {
        panic!("se esperaba una traza: {result:?}");
    };
    assert_eq!(trace.source, MOVE_SOURCE);
    assert_eq!(trace.client_revision, 12);
    assert_eq!(trace.snapshots.len(), 5);
}

#[test]
fn compiler_borrow_errors_precede_the_engine() {
    // The parser double deliberately supplies the move AST. It would produce a trace if run.
    for (source, code) in [(MUT_CONFLICT, "E0499"), (SHARED_CONFLICT, "E0502")] {
        let (result, calls) = run(ParserCase::Move, source, Some(code));
        assert_eq!(calls, 1);
        assert!(
            matches!(result, WorkerResult::Diagnostics { stage: AnalysisStage::Compile, diagnostics }
            if diagnostics[0].code.as_deref() == Some(code) && diagnostics[0].origin == DiagnosticOrigin::Rustc)
        );
    }
}

#[test]
fn unsupported_model_result_after_successful_compile_is_distinct_from_rustc_and_limits() {
    let (result, _) = run(ParserCase::Overflow, MOVE_SOURCE, None);
    assert!(
        matches!(result, WorkerResult::Diagnostics { stage: AnalysisStage::Model, diagnostics }
        if diagnostics[0].origin == DiagnosticOrigin::Model && diagnostics[0].code.as_deref() == Some("model_error"))
    );
}
