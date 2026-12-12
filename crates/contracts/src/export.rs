use schemars::generate::{Contract, SchemaSettings};
use schemars::JsonSchema;
use serde::Serialize;
use serde_json::{json, Value};

use crate::analysis::{LanguageResult, GRAMMAR_REVISION};
use crate::api::{AnalyzeRequest, AnalyzeResponse, ErrorResponse, HealthResponse};
use crate::diagnostic::Diagnostic;
use crate::limits::{self, LANGUAGE_LIMITS};
use crate::subset::{CatalogEntry, CATALOG};
use crate::trace::Trace;
use crate::CONTRACT_VERSION;

/// Archivo generado: nombre relativo y contenido JSON con salto de línea final.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct GeneratedFile {
    pub name: &'static str,
    pub contents: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct Catalog<'a> {
    contract_version: &'a str,
    grammar_revision: &'a str,
    entries: &'a [CatalogEntry],
}

fn pretty(value: &impl Serialize) -> Result<String, serde_json::Error> {
    let mut text = serde_json::to_string_pretty(value)?;
    text.push('\n');
    Ok(text)
}

/// Todos los campos se serializan siempre (los opcionales como `null`), así que el esquema los exige.
fn require_all_properties(value: &mut Value) {
    match value {
        Value::Object(object) => {
            if let Some(Value::Object(properties)) = object.get("properties") {
                let names: Vec<Value> = properties.keys().cloned().map(Value::String).collect();
                object.insert("required".to_owned(), Value::Array(names));
            }
            for child in object.values_mut() {
                require_all_properties(child);
            }
        }
        Value::Array(items) => items.iter_mut().for_each(require_all_properties),
        _ => {}
    }
}

pub fn language_schema() -> Value {
    let mut schema = schemars::schema_for!(LanguageResult).to_value();
    require_all_properties(&mut schema);
    if let Some(object) = schema.as_object_mut() {
        object.insert(
            "$id".to_owned(),
            Value::String(format!(
                "https://rustor.local/contracts/{}/language.schema.json",
                CONTRACT_VERSION.as_str()
            )),
        );
        object.insert(
            "title".to_owned(),
            Value::String("LanguageResult".to_owned()),
        );
    }
    schema
}

#[derive(JsonSchema)]
#[allow(dead_code)]
struct ContractTypes {
    request: AnalyzeRequest,
    response: AnalyzeResponse,
    health: HealthResponse,
    error: ErrorResponse,
    diagnostic: Diagnostic,
    trace: Trace,
}

fn backend_schema() -> Value {
    let mut schema = SchemaSettings::draft07()
        .with(|settings| settings.contract = Contract::Serialize)
        .into_generator()
        .into_root_schema_for::<ContractTypes>()
        .to_value();
    schema["$id"] = json!(format!("urn:rustor:contract:{}", CONTRACT_VERSION.as_str()));
    normalize_integer_formats(&mut schema);
    schema
}

// JSON Schema consumers use standard integer bounds rather than Rust's format names.
fn normalize_integer_formats(schema: &mut Value) {
    match schema {
        Value::Object(fields) => {
            if let Some(format @ ("int32" | "uint32" | "uint64" | "uint")) =
                fields.get("format").and_then(Value::as_str)
            {
                if format == "uint32" {
                    fields.entry("maximum").or_insert(json!(u32::MAX));
                }
                fields.remove("format");
            }
            fields.values_mut().for_each(normalize_integer_formats);
        }
        Value::Array(items) => items.iter_mut().for_each(normalize_integer_formats),
        _ => {}
    }
}

pub fn generated_files() -> Result<Vec<GeneratedFile>, serde_json::Error> {
    Ok(vec![
        GeneratedFile {
            name: "language.schema.json",
            contents: pretty(&language_schema())?,
        },
        GeneratedFile {
            name: "subset-catalog.json",
            contents: pretty(&Catalog {
                contract_version: CONTRACT_VERSION.as_str(),
                grammar_revision: GRAMMAR_REVISION,
                entries: CATALOG,
            })?,
        },
        GeneratedFile {
            name: "limits.json",
            contents: pretty(&LANGUAGE_LIMITS)?,
        },
        GeneratedFile {
            name: "contract.schema.json",
            contents: pretty(&backend_schema())?,
        },
        GeneratedFile {
            name: "backend-limits.json",
            contents: pretty(&json!({
                "sourceBytes": limits::SOURCE_BYTES,
                "stdinBytes": limits::STDIN_BYTES,
                "astNodes": limits::MAX_AST_NODES,
                "astDepth": limits::MAX_NESTING_DEPTH,
                "snapshots": limits::SNAPSHOTS,
                "stdoutBytes": limits::DIDACTIC_STDOUT_BYTES,
                "traceBytes": limits::TRACE_BYTES,
                "responseBytes": limits::WORKER_OUTPUT_BYTES,
            }))?,
        },
    ])
}
