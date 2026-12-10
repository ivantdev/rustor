use std::cell::{Cell, RefCell};
use std::collections::HashMap;
use std::time::{Duration, Instant};

use rustor_contracts::api::AnalyzeRequest;
use rustor_contracts::ast::{
    AssignmentTarget, AssignmentTargetKind, BinaryOperator, Expression, ExpressionKind, Main,
    MainKind, Program, ProgramKind, Statement, StatementKind,
};
use rustor_contracts::source::Span;
use rustor_contracts::trace::{AllocationState, BindingState, LoanState, Trace, TraceEvent, Value};
use rustor_contracts::CONTRACT_VERSION;
use rustor_engine::{interpret, ModelError, TraceMetadata};

const CORE: &str = include_str!("../../../examples/engine/core.rs");
const BORROWS: &str = include_str!("../../../examples/engine/borrows.rs");

fn metadata() -> TraceMetadata {
    TraceMetadata {
        trace_id: "trace:engine-test".into(),
        grammar_revision: "fixture de prueba".into(),
        backend_parser_revision: "AST manual de prueba".into(),
        compiler_version: "rustc 1.98.1 (fixtures de prueba)".into(),
        diagnostics: Vec::new(),
    }
}

#[test]
fn move_preserves_resource_and_keeps_earlier_snapshots_independent() {
    let request: AnalyzeRequest = serde_json::from_str(include_str!(
        "../../../examples/contracts/request-move.json"
    ))
    .unwrap();
    let ast: Program =
        serde_json::from_str(include_str!("../../../examples/contracts/ast-move.json")).unwrap();
    let expected: Trace = serde_json::from_str(include_str!(
        "../../../docs/arquitectura/ejemplos/traza-move.json"
    ))
    .unwrap();
    let mut trace = interpret(
        &ast,
        &request,
        metadata(),
        Instant::now() + Duration::from_secs(2),
    )
    .unwrap();
    assert_eq!(trace.source_sha256, expected.source_sha256);
    assert_eq!(trace.source, expected.source);
    assert_eq!(trace.snapshots.len(), 5);
    let earlier = trace.snapshots[1].clone();
    let moved = &trace.snapshots[2];
    assert_eq!(moved.bindings[0].state, BindingState::Moved);
    assert_eq!(moved.bindings[0].value, None);
    assert_eq!(earlier.heap[0].id, moved.heap[0].id);
    assert_eq!(
        earlier.heap[0].owner_binding_id.as_deref(),
        Some("binding:1")
    );
    assert_eq!(moved.heap[0].owner_binding_id.as_deref(), Some("binding:2"));
    assert_eq!(trace.snapshots[4].heap[0].state, AllocationState::Freed);
    assert_eq!(
        events(&trace)
            .filter(|event| matches!(event, TraceEvent::Free { .. }))
            .count(),
        1
    );
    trace.snapshots[2].heap[0].content = Some("cambio en una copia".into());
    assert_eq!(trace.snapshots[1], earlier);
}

#[test]
fn copies_clones_scope_cleanup_and_string_replacement_match_trusted_rust() {
    let f = Fixture::new(CORE);
    let block = f.statement(StatementKind::Block {
        scope_id: "scope:1".into(),
        close_span: f.span,
        body: vec![
            f.declare("first", false, f.string("primero")),
            f.declare("second", false, f.string("segundo")),
            f.declare("transfer", false, f.string("nuevo")),
            f.assign("out", false, f.read("transfer")),
        ],
    });
    let trace = f
        .run(vec![
            f.declare("original", false, f.string("hola")),
            f.declare(
                "cloned",
                true,
                f.expression(ExpressionKind::Clone {
                    binding_id: f.id("original"),
                }),
            ),
            f.push_str("cloned", "!"),
            f.declare("x", true, f.integer(5)),
            f.declare("y", false, f.read("x")),
            f.declare(
                "a",
                false,
                f.expression(ExpressionKind::Boolean { value: true }),
            ),
            f.declare("b", false, f.read("a")),
            f.assign(
                "x",
                false,
                f.binary(
                    BinaryOperator::Subtract,
                    f.binary(
                        BinaryOperator::Add,
                        f.binary(BinaryOperator::Multiply, f.read("y"), f.integer(2)),
                        f.integer(1),
                    ),
                    f.integer(3),
                ),
            ),
            f.print(f.read("original")),
            f.print(f.read("cloned")),
            f.print(f.read("x")),
            f.print(f.read("y")),
            f.print(f.read("b")),
            f.declare("out", true, f.string("viejo")),
            block,
            f.print(f.read("out")),
        ])
        .unwrap();
    assert_eq!(trace.snapshots[3].heap[0].content.as_deref(), Some("hola"));
    assert_eq!(trace.snapshots[3].heap[1].content.as_deref(), Some("hola!"));
    assert_ne!(trace.snapshots[3].heap[0].id, trace.snapshots[3].heap[1].id);
    assert_eq!(
        trace.snapshots[8].bindings[2].value,
        Some(Value::I32 { value: 8 })
    );
    assert_eq!(
        trace.snapshots[8].bindings[3].value,
        Some(Value::I32 { value: 5 })
    );
    assert_eq!(
        trace.snapshots[8].bindings[5].value,
        Some(Value::Bool { value: true })
    );
    let free_order: Vec<_> = events(&trace)
        .filter_map(|event| match event {
            TraceEvent::Free { allocation_id, .. } => Some(allocation_id.as_str()),
            _ => None,
        })
        .collect();
    assert_eq!(
        free_order,
        ["heap:3", "heap:5", "heap:4", "heap:6", "heap:2", "heap:1"]
    );
    assert_eq!(
        trace.snapshots.last().unwrap().stdout,
        "hola\nhola!\n8\n5\ntrue\nnuevo\n"
    );
    assert_eq!(
        trace.snapshots.last().unwrap().stdout,
        native_stdout("core")
    );
}

#[test]
fn direct_borrows_end_at_last_use_even_inside_an_assignment() {
    let f = Fixture::new(BORROWS);
    let trace = f
        .run(vec![
            f.declare("s", true, f.string("hola")),
            f.declare("r1", false, f.borrow("s", false)),
            f.declare("r2", false, f.borrow("s", false)),
            f.print(f.read("r1")),
            f.print(f.read("r2")),
            f.push_str("s", "!"),
            f.declare("x", true, f.integer(2)),
            f.declare("w", false, f.borrow("x", true)),
            f.assign(
                "w",
                true,
                f.binary(BinaryOperator::Add, f.deref("w"), f.integer(3)),
            ),
            f.declare("r", false, f.borrow("x", false)),
            f.assign(
                "x",
                false,
                f.binary(BinaryOperator::Add, f.deref("r"), f.integer(1)),
            ),
            f.print(f.read("x")),
            f.print(f.read("s")),
        ])
        .unwrap();
    let at_two_loans = &trace.snapshots[3];
    assert!(at_two_loans
        .loans
        .iter()
        .all(|loan| loan.target_binding_id == f.id("s")
            && loan.state == LoanState::Active
            && !loan.mutable));
    assert!(matches!(
        trace.snapshots[5].events.as_slice(),
        [TraceEvent::Print { .. }, TraceEvent::BorrowEnd { .. }]
    ));
    assert_eq!(trace.snapshots[5].bindings[2].state, BindingState::Live);
    assert_eq!(trace.snapshots[5].heap[0].state, AllocationState::Allocated);
    assert!(
        matches!(trace.snapshots[9].events.as_slice(), [TraceEvent::Write { binding_id, .. }, TraceEvent::BorrowEnd { .. }] if *binding_id == f.id("x"))
    );
    assert!(matches!(
        trace.snapshots[11].events.as_slice(),
        [TraceEvent::BorrowEnd { .. }, TraceEvent::Write { .. }]
    ));
    assert_eq!(
        trace.snapshots[11].bindings[3].value,
        Some(Value::I32 { value: 6 })
    );
    assert_eq!(
        trace.snapshots.last().unwrap().stdout,
        "hola\nhola\n6\nhola!\n"
    );
    assert_eq!(
        trace.snapshots.last().unwrap().stdout,
        native_stdout("borrows")
    );
}

#[test]
fn overflow_and_budgets_return_errors_instead_of_partial_traces() {
    let f = Fixture::new("fn main() {}");
    for operator in [BinaryOperator::Add, BinaryOperator::Multiply] {
        let result = f.run(vec![f.statement(StatementKind::Expression {
            expression: f.binary(operator, f.integer(i32::MAX), f.integer(2)),
        })]);
        assert!(matches!(
            result,
            Err(ModelError::Discrepancy { span: Some(_), .. })
        ));
    }
    let prints: Vec<_> = (0..499)
        .map(|_| {
            f.statement(StatementKind::Print {
                format: f.literal(""),
                argument: None,
            })
        })
        .collect();
    assert_eq!(
        f.run(prints),
        Err(ModelError::Limit("cantidad de snapshots"))
    );
    let model_fixture = Fixture::new("fn main() {}");
    let mut body =
        vec![model_fixture.declare("big", false, model_fixture.string(&"á".repeat(8_000)))];
    body.extend((0..5).map(|_| model_fixture.print(model_fixture.read("big"))));
    assert_eq!(
        model_fixture.run(body),
        Err(ModelError::Limit("tamaño de stdout didáctico"))
    );
    let model_fixture = Fixture::new("fn main() {}");
    let mut body = vec![
        model_fixture.declare("big", false, model_fixture.string(&"á".repeat(8_000))),
        model_fixture.declare(
            "copy",
            false,
            model_fixture.expression(ExpressionKind::Clone {
                binding_id: model_fixture.id("big"),
            }),
        ),
    ];
    body.extend((0..350).map(|_| {
        model_fixture.statement(StatementKind::Print {
            format: model_fixture.literal(""),
            argument: None,
        })
    }));
    assert_eq!(
        model_fixture.run(body),
        Err(ModelError::Limit("tamaño de JSON"))
    );
}

fn events(trace: &Trace) -> impl Iterator<Item = &TraceEvent> {
    trace.snapshots.iter().flat_map(|snapshot| &snapshot.events)
}

fn native_stdout(fixture: &str) -> String {
    let mut binary = std::env::temp_dir();
    binary.push(format!("rustor-test-{}-{fixture}", std::process::id()));
    let file = std::path::Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("../../examples/engine")
        .join(format!("{fixture}.rs"));
    let compiled = std::process::Command::new("rustc")
        .args(["--edition=2021", "-o"])
        .arg(&binary)
        .arg(file)
        .output()
        .unwrap();
    assert!(
        compiled.status.success(),
        "{}",
        String::from_utf8_lossy(&compiled.stderr)
    );
    let result = std::process::Command::new(&binary).output();
    std::fs::remove_file(binary).unwrap();
    let result = result.unwrap();
    assert!(result.status.success());
    String::from_utf8(result.stdout).unwrap()
}

// These tests hand the engine resolved nodes and test invariants independently of either parser.
struct Fixture<'a> {
    source: &'a str,
    span: Span,
    next: Cell<u32>,
    bindings: RefCell<HashMap<&'static str, String>>,
}

impl<'a> Fixture<'a> {
    fn new(source: &'a str) -> Self {
        Self {
            source,
            span: Span {
                start: 0,
                end: source.encode_utf16().count() as u32,
            },
            next: Cell::new(2),
            bindings: RefCell::default(),
        }
    }

    fn node(&self) -> String {
        self.next.set(self.next.get() + 1);
        format!("node:{}", self.next.get())
    }

    fn id(&self, name: &'static str) -> String {
        let mut bindings = self.bindings.borrow_mut();
        let count = bindings.len() + 1;
        bindings
            .entry(name)
            .or_insert_with(|| format!("binding:{count}"))
            .clone()
    }

    fn expression(&self, kind: ExpressionKind) -> Expression {
        Expression {
            id: self.node(),
            span: self.span,
            kind,
        }
    }
    fn statement(&self, kind: StatementKind) -> Statement {
        Statement {
            id: self.node(),
            span: self.span,
            kind,
        }
    }
    fn integer(&self, value: i32) -> Expression {
        self.expression(ExpressionKind::Integer { value })
    }
    fn literal(&self, value: &str) -> Expression {
        self.expression(ExpressionKind::StringLiteral {
            value: value.into(),
        })
    }
    fn string(&self, value: &str) -> Expression {
        self.expression(ExpressionKind::StringFrom {
            argument: Box::new(self.literal(value)),
        })
    }
    fn read(&self, name: &'static str) -> Expression {
        self.expression(ExpressionKind::Identifier {
            binding_id: self.id(name),
        })
    }
    fn borrow(&self, name: &'static str, mutable: bool) -> Expression {
        self.expression(ExpressionKind::Borrow {
            target_binding_id: self.id(name),
            mutable,
        })
    }
    fn deref(&self, name: &'static str) -> Expression {
        self.expression(ExpressionKind::Dereference {
            reference_binding_id: self.id(name),
        })
    }
    fn binary(&self, operator: BinaryOperator, left: Expression, right: Expression) -> Expression {
        self.expression(ExpressionKind::Binary {
            operator,
            left: Box::new(left),
            right: Box::new(right),
        })
    }
    fn declare(&self, name: &'static str, mutable: bool, initializer: Expression) -> Statement {
        self.statement(StatementKind::Let {
            binding_id: self.id(name),
            name: name.into(),
            mutable,
            annotation: None,
            initializer,
        })
    }
    fn assign(&self, name: &'static str, dereference: bool, value: Expression) -> Statement {
        let kind = if dereference {
            AssignmentTargetKind::Dereference {
                reference_binding_id: self.id(name),
            }
        } else {
            AssignmentTargetKind::Binding {
                binding_id: self.id(name),
            }
        };
        self.statement(StatementKind::Assign {
            target: AssignmentTarget {
                id: self.node(),
                span: self.span,
                kind,
            },
            value,
        })
    }
    fn print(&self, argument: Expression) -> Statement {
        self.statement(StatementKind::Print {
            format: self.literal("{}"),
            argument: Some(argument),
        })
    }
    fn push_str(&self, name: &'static str, string: &str) -> Statement {
        self.statement(StatementKind::Expression {
            expression: self.expression(ExpressionKind::PushStr {
                binding_id: self.id(name),
                argument: Box::new(self.literal(string)),
            }),
        })
    }
    fn run(&self, body: Vec<Statement>) -> Result<Trace, ModelError> {
        let request = AnalyzeRequest {
            contract_version: CONTRACT_VERSION,
            client_revision: 1,
            source: self.source.into(),
        };
        let program = Program {
            id: "node:1".into(),
            kind: ProgramKind::Program,
            span: self.span,
            main: Main {
                id: "node:2".into(),
                kind: MainKind::Main,
                span: self.span,
                close_span: self.span,
                scope_id: "scope:main".into(),
                body,
            },
        };
        interpret(
            &program,
            &request,
            metadata(),
            Instant::now() + Duration::from_secs(2),
        )
    }
}
