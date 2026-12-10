use std::path::PathBuf;

use rustor_contracts::api::{AnalyzeRequest, AnalyzeResponse, ErrorResponse, HealthResponse};
use rustor_contracts::ast::Program;
use rustor_contracts::diagnostic::Diagnostic;
use rustor_contracts::limits;
use rustor_contracts::trace::Trace;
use schemars::{
    generate::{Contract, SchemaSettings},
    JsonSchema,
};
use serde_json::{json, Value};

#[derive(JsonSchema)]
#[allow(dead_code)]
struct ContractTypes {
    request: AnalyzeRequest,
    response: AnalyzeResponse,
    health: HealthResponse,
    error: ErrorResponse,
    program: Program,
    diagnostic: Diagnostic,
    trace: Trace,
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let output = PathBuf::from(
        std::env::args_os()
            .nth(1)
            .ok_or("falta el directorio de salida")?,
    );
    std::fs::create_dir_all(&output)?;
    let schema = SchemaSettings::draft07()
        .with(|settings| settings.contract = Contract::Serialize)
        .into_generator()
        .into_root_schema_for::<ContractTypes>();
    let mut schema = serde_json::to_value(schema)?;
    schema["$id"] = json!("urn:rustor:contract:0.1");
    for name in ["Statement", "Expression", "AssignmentTarget"] {
        merge_tagged_node_fields(&mut schema["definitions"][name]);
    }
    normalize_integer_formats(&mut schema);
    std::fs::write(
        output.join("contract.schema.json"),
        format!("{}\n", serde_json::to_string_pretty(&schema)?),
    )?;

    let limits = json!({
        "sourceBytes": limits::SOURCE_BYTES,
        "astNodes": limits::AST_NODES,
        "astDepth": limits::AST_DEPTH,
        "snapshots": limits::SNAPSHOTS,
        "stdoutBytes": limits::DIDACTIC_STDOUT_BYTES,
        "traceBytes": limits::TRACE_BYTES,
    });
    std::fs::write(
        output.join("limits.json"),
        format!("{}\n", serde_json::to_string_pretty(&limits)?),
    )?;
    Ok(())
}

// Preserve the flat discriminated union when converting the AST to TypeScript.
fn merge_tagged_node_fields(schema: &mut Value) {
    let node = schema.as_object_mut().expect("esquema de nodo AST");
    let fields = node.remove("properties").expect("campos del nodo AST");
    let required = node
        .remove("required")
        .expect("campos obligatorios del nodo AST");
    node.remove("type");
    for variant in node
        .get_mut("oneOf")
        .and_then(Value::as_array_mut)
        .expect("variantes del AST")
    {
        variant["properties"]
            .as_object_mut()
            .expect("campos de variante")
            .extend(
                fields
                    .as_object()
                    .expect("campos comunes")
                    .iter()
                    .map(|(key, value)| (key.clone(), value.clone())),
            );
        variant["required"]
            .as_array_mut()
            .expect("campos obligatorios de variante")
            .extend(
                required
                    .as_array()
                    .expect("campos comunes obligatorios")
                    .iter()
                    .cloned(),
            );
        variant["additionalProperties"] = json!(false);
    }
}

// JSON Schema consumers use standard integer bounds rather than Rust's format names.
fn normalize_integer_formats(schema: &mut Value) {
    match schema {
        Value::Object(fields) => {
            if let Some(format @ ("int32" | "uint32" | "uint64")) =
                fields.get("format").and_then(Value::as_str)
            {
                if format == "uint32" {
                    fields.entry("maximum").or_insert(json!(u32::MAX));
                }
                fields.remove("format");
            }
            for field in fields.values_mut() {
                normalize_integer_formats(field);
            }
        }
        Value::Array(items) => items.iter_mut().for_each(normalize_integer_formats),
        _ => {}
    }
}
