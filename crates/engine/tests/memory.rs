use std::time::{Duration, Instant};

use rustor_contracts::api::AnalyzeRequest;
use rustor_contracts::trace::{AllocationState, BindingState, LoanState, Trace, TraceEvent, Value};
use rustor_contracts::{LanguageResult, CONTRACT_VERSION};
use rustor_engine::{interpret, ModelError, TraceMetadata};
use rustor_language::parse_source;

const CORE: &str = include_str!("../../../examples/engine/core.rs");
const BORROWS: &str = include_str!("../../../examples/engine/borrows.rs");

fn metadata() -> TraceMetadata {
    TraceMetadata {
        trace_id: "trace:engine-test".into(),
        grammar_revision: "fixture de prueba".into(),
        backend_parser_revision: rustor_language::PARSER_REVISION.into(),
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
    let expected: Trace = serde_json::from_str(include_str!(
        "../../../docs/arquitectura/ejemplos/traza-move.json"
    ))
    .unwrap();
    let mut trace = run(&request.source).unwrap();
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
        Some("binding:0")
    );
    assert_eq!(moved.heap[0].owner_binding_id.as_deref(), Some("binding:1"));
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
    let trace = run(CORE).unwrap();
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
    let trace = run(BORROWS).unwrap();
    let at_two_loans = &trace.snapshots[3];
    assert!(at_two_loans
        .loans
        .iter()
        .all(|loan| loan.target_binding_id == "binding:0"
            && loan.state == LoanState::Active
            && !loan.mutable));
    assert!(matches!(
        trace.snapshots[5].events.as_slice(),
        [TraceEvent::Print { .. }, TraceEvent::BorrowEnd { .. }]
    ));
    assert_eq!(trace.snapshots[5].bindings[2].state, BindingState::Live);
    assert_eq!(trace.snapshots[5].heap[0].state, AllocationState::Allocated);
    assert!(
        matches!(trace.snapshots[9].events.as_slice(), [TraceEvent::Write { binding_id, .. }, TraceEvent::BorrowEnd { .. }] if binding_id == "binding:3")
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
    for operator in ["+", "*"] {
        let source = format!("fn main() {{ let max = 2147483647; let other = max {operator} 2; }}");
        assert!(matches!(
            run(&source),
            Err(ModelError::Discrepancy { span: Some(_), .. })
        ));
    }
    let source = format!("fn main() {{ {} }}", "println!(\"\");\n".repeat(499));
    assert_eq!(
        run(&source),
        Err(ModelError::Limit("cantidad de snapshots"))
    );

    let source = format!(
        "fn main() {{ let big = String::from(\"{}\"); {} }}",
        "á".repeat(7_000),
        "println!(\"{}\", big);\n".repeat(5)
    );
    assert_eq!(
        run(&source),
        Err(ModelError::Limit("tamaño de stdout didáctico"))
    );

    let copies = (0..16)
        .map(|index| format!("let c{index} = big.clone();"))
        .collect::<String>();
    let source = format!(
        "fn main() {{ let big = String::from(\"{}\"); {} let mut n = 0; {} }}",
        "a".repeat(14_000),
        copies,
        "n=0;".repeat(300)
    );
    assert!(matches!(
        run(&source),
        Err(ModelError::Limit("tamaño de JSON"))
    ));
}

fn run(source: &str) -> Result<Trace, ModelError> {
    let request = AnalyzeRequest {
        contract_version: CONTRACT_VERSION,
        client_revision: 1,
        source: source.into(),
        stdin: String::new(),
    };
    let LanguageResult::Analysis(analysis) = parse_source(source) else {
        panic!("el fixture requiere un AST");
    };
    let program = analysis
        .ast
        .unwrap_or_else(|| panic!("fixture rechazado: {:?}", analysis.diagnostics.first()));
    interpret(
        &program,
        &request,
        metadata(),
        Instant::now() + Duration::from_secs(2),
    )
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
