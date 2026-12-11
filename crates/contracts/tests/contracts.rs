use rustor_contracts::api::AnalyzeRequest;
use rustor_contracts::ast::{Program, Statement};
use rustor_contracts::diagnostic::Diagnostic;
use rustor_contracts::source::{span_from_utf8, Span};
use rustor_contracts::trace::{AllocationState, BindingState, Trace, TraceEvent};
use rustor_contracts::{LanguageResult, SourceIndex};
use serde_json::{json, Value};

const REQUEST: &str = include_str!("../../../examples/contracts/request-move.json");
const AST: &str =
    include_str!("../../../examples/language/t02-move-string-multilinea/expected.json");
const DIAGNOSTIC: &str = include_str!("../../../examples/contracts/diagnostic-move.json");
const TRACE: &str = include_str!("../../../docs/arquitectura/ejemplos/traza-move.json");

fn ast_fixture() -> Option<Program> {
    match serde_json::from_str(AST).ok()? {
        LanguageResult::Analysis(analysis) => analysis.ast,
        LanguageResult::LimitExceeded(_) => None,
    }
}

#[test]
fn valid_fixtures_and_move_invariants() {
    let request: AnalyzeRequest = serde_json::from_str(REQUEST).unwrap();
    request.validate().unwrap();
    let ast = ast_fixture().unwrap();
    ast.validate(&request.source).unwrap();
    let diagnostic: Diagnostic = serde_json::from_str(DIAGNOSTIC).unwrap();
    assert!(diagnostic.spans_within(&SourceIndex::new(&request.source).unwrap()));
    let trace: Trace = serde_json::from_str(TRACE).unwrap();
    trace.validate().unwrap();
    assert_eq!(trace.source, request.source);
    assert_eq!(trace.snapshots.len(), 5);
    assert_eq!(trace.model_version, "design-fixture-only");
    assert_eq!(trace.grammar_revision, "PENDING_IMPORT");
    assert_eq!(trace.backend_parser_revision, "PENDING_PARSER_DECISION");
    let declared = &trace.snapshots[1];
    let moved = &trace.snapshots[2];
    assert_eq!(declared.heap[0].id, moved.heap[0].id);
    assert_eq!(
        declared.heap[0].owner_binding_id.as_ref(),
        Some(&declared.bindings[0].id)
    );
    assert_eq!(
        moved.heap[0].owner_binding_id.as_ref(),
        Some(&moved.bindings[1].id)
    );
    assert_eq!(moved.bindings[0].state, BindingState::Moved);
    assert_eq!(moved.bindings[0].value, None);
    assert_eq!(trace.snapshots[4].heap[0].state, AllocationState::Freed);
    assert_eq!(
        trace
            .snapshots
            .iter()
            .flat_map(|snapshot| &snapshot.events)
            .filter(|event| matches!(event, TraceEvent::Free { .. }))
            .count(),
        1
    );
}

#[test]
fn rejects_unknown_fields_variants_and_missing_nullable_fields() {
    let mut request: Value = serde_json::from_str(REQUEST).unwrap();
    request["flags"] = json!(["--edition=2024"]);
    assert!(serde_json::from_value::<AnalyzeRequest>(request).is_err());
    let mut ast = serde_json::to_value(ast_fixture().unwrap()).unwrap();
    ast["main"]["body"]["statements"][0]["initializer"]["kind"] = json!("other");
    assert!(serde_json::from_value::<Program>(ast).is_err());
    let mut diagnostic: Value = serde_json::from_str(DIAGNOSTIC).unwrap();
    diagnostic.as_object_mut().unwrap().remove("span");
    assert!(serde_json::from_value::<Diagnostic>(diagnostic).is_err());
}

#[test]
fn rejects_inverted_and_non_character_utf16_ranges() {
    let request: AnalyzeRequest = serde_json::from_str(REQUEST).unwrap();
    let mut ast = ast_fixture().unwrap();
    let Statement::Let(declaration) = &mut ast.main.body.statements[0] else {
        panic!("se esperaba let");
    };
    declaration.span = Span { start: 15, end: 14 };
    assert!(ast.validate(&request.source).is_err());
    let mut trace: Trace = serde_json::from_str(TRACE).unwrap();
    trace.snapshots[1].span = Some(Span {
        start: 0,
        end: 1000,
    });
    assert!(trace.validate().is_err());

    let unicode = "á🚀\r\nz";
    assert_eq!(
        span_from_utf8(unicode, 2, 6),
        Some(Span { start: 1, end: 3 })
    );
    assert_eq!(
        span_from_utf8(unicode, 7, 9),
        Some(Span { start: 4, end: 6 })
    );
    assert_eq!(span_from_utf8(unicode, 3, 6), None);
    let offsets = SourceIndex::new(unicode).unwrap();
    assert!(!offsets.is_valid_span(Span { start: 2, end: 3 }));
    assert!(offsets.is_valid_span(Span { start: 1, end: 3 }));
}

#[test]
fn validates_stdin_by_utf8_bytes_and_keeps_source_and_input_hashes_separate() {
    let mut request: AnalyzeRequest = serde_json::from_str(REQUEST).unwrap();
    request.contract_version = rustor_contracts::ContractVersion::V0_2;
    request.stdin = "á".repeat(8192);
    request.validate().unwrap();
    request.stdin.push('a');
    assert!(request.validate().is_err());
    assert_eq!(
        rustor_contracts::source::source_sha256("same"),
        rustor_contracts::source::stdin_sha256("same")
    );
    let mut trace: Trace = serde_json::from_str(TRACE).unwrap();
    trace.contract_version = rustor_contracts::ContractVersion::V0_2;
    trace.stdin = "x".repeat(rustor_contracts::limits::STDIN_BYTES + 1);
    trace.stdin_sha256 = rustor_contracts::source::stdin_sha256(&trace.stdin);
    assert!(matches!(
        trace.validate(),
        Err(rustor_contracts::ContractError::Limit(_))
    ));
}
