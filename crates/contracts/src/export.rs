use serde::Serialize;
use serde_json::Value;

use crate::analysis::LanguageResult;
use crate::limits::LANGUAGE_LIMITS;
use crate::subset::{CatalogEntry, CATALOG};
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
                "https://rustor.local/contracts/{CONTRACT_VERSION}/language.schema.json"
            )),
        );
        object.insert(
            "title".to_owned(),
            Value::String("LanguageResult".to_owned()),
        );
    }
    schema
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
                contract_version: CONTRACT_VERSION,
                entries: CATALOG,
            })?,
        },
        GeneratedFile {
            name: "limits.json",
            contents: pretty(&LANGUAGE_LIMITS)?,
        },
    ])
}
