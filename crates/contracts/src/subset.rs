use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

use crate::diagnostic::{Diagnostic, DiagnosticOrigin, Severity};
use crate::span::Span;

/// Código estable de un rechazo del subconjunto. Ambos adaptadores emiten el mismo código y mensaje.
#[derive(
    Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, Serialize, Deserialize, JsonSchema,
)]
#[serde(rename_all = "snake_case")]
pub enum SubsetCode {
    UnsupportedShebang,
    UnsupportedDocComment,
    UnsupportedAttribute,
    UnsupportedItem,
    MissingMain,
    UnsupportedMainSignature,
    UnsupportedTailExpression,
    UnsupportedExpressionStatement,
    UnsupportedPattern,
    DeferredInitialization,
    UnsupportedLetElse,
    UnsupportedType,
    UnsupportedExpression,
    UnsupportedOperator,
    UnsupportedLiteral,
    UnsupportedStringLiteral,
    IntegerOutOfRange,
    UnsupportedPath,
    UnsupportedCall,
    UnsupportedMethod,
    UnsupportedMacro,
    UnsupportedPrintFormat,
    UnsupportedPrintArgument,
    UnsupportedStringArgument,
    UnsupportedBorrow,
    UnsupportedDereference,
    UnsupportedAssignmentTarget,
    NonAsciiIdentifier,
    RawIdentifier,
    DuplicateBinding,
    UnsupportedReferenceUse,
    UnsupportedReferenceReassign,
    UnsupportedDereferenceWrite,
    UnsupportedReferenceChain,
    UnsupportedOperandType,
    UnsupportedCloneReceiver,
    UnsupportedMethodReceiver,
}

/// Parámetro con el que se completa la plantilla de un mensaje del catálogo.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "snake_case")]
pub enum TemplateParameter {
    Name,
    Text,
    Operator,
    Construct,
    Kind,
}

impl TemplateParameter {
    pub const fn placeholder(self) -> &'static str {
        match self {
            Self::Name => "{name}",
            Self::Text => "{text}",
            Self::Operator => "{operator}",
            Self::Construct => "{construct}",
            Self::Kind => "{kind}",
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, JsonSchema)]
#[serde(rename_all = "camelCase")]
pub struct CatalogEntry {
    pub code: SubsetCode,
    pub template: &'static str,
    pub parameter: Option<TemplateParameter>,
    pub explanation: &'static str,
}

const ALLOWED_SUMMARY: &str = "El subconjunto admite `fn main()`, `let`/`let mut` inicializados, \
tipos `i32`, `bool` y `String`, referencias directas `&x`/`&mut x`, `+`, `-` y `*` entre `i32`, \
`String::from(\"...\")`, `.clone()`, `.push_str(\"...\")`, bloques `{ ... }` y `println!`.";

pub const CATALOG: &[CatalogEntry] = &[
    CatalogEntry {
        code: SubsetCode::UnsupportedShebang,
        template: "La línea inicial `#!` (shebang) no forma parte del subconjunto.",
        parameter: None,
        explanation: "Elimina la primera línea; el programa se analiza como un único archivo Rust.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedDocComment,
        template: "Los comentarios de documentación no forman parte del subconjunto.",
        parameter: None,
        explanation: "Rust trata `///`, `//!`, `/** */` y `/*! */` como atributos. Usa comentarios normales con `//` o `/* */`.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedAttribute,
        template: "Los atributos `#[...]` y `#![...]` no forman parte del subconjunto.",
        parameter: None,
        explanation: "Los atributos cambian cómo compila el programa; el modelo didáctico solo interpreta código sin atributos.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedItem,
        template: "Solo se admite una función `fn main()`; este elemento queda fuera del subconjunto.",
        parameter: None,
        explanation: "Funciones auxiliares, `use`, `mod`, `struct`, `enum`, `impl`, `const`, `static`, `extern crate` y macros propias son ampliaciones futuras.",
    },
    CatalogEntry {
        code: SubsetCode::MissingMain,
        template: "El programa debe definir `fn main()`.",
        parameter: None,
        explanation: "El análisis comienza en `main`; escribe `fn main() { ... }`.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedMainSignature,
        template: "`main` debe declararse como `fn main()` sin parámetros, tipo de retorno, genéricos, visibilidad ni calificadores.",
        parameter: None,
        explanation: "Escribe exactamente `fn main() { ... }`.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedTailExpression,
        template: "Un bloque no puede terminar en una expresión que produce un valor.",
        parameter: None,
        explanation: "Los bloques del subconjunto son instrucciones sin valor de retorno; termina la instrucción con `;`.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedExpressionStatement,
        template: "Esta instrucción no tiene un efecto admitido por el subconjunto.",
        parameter: None,
        explanation: "Como instrucciones se admiten `let`, asignaciones `x = ...` o `*r = ...`, bloques, `println!` y `.push_str(\"...\")`.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedPattern,
        template: "Solo se admiten patrones simples: `let nombre` o `let mut nombre`.",
        parameter: None,
        explanation: "Tuplas, `_`, `ref`, `@` y otros patrones son ampliaciones futuras.",
    },
    CatalogEntry {
        code: SubsetCode::DeferredInitialization,
        template: "Toda declaración `let` debe inicializarse en la misma instrucción.",
        parameter: None,
        explanation: "La declaración diferida (`let r;`) se necesita para ejemplos de referencias que escapan de su ámbito, que están fuera del núcleo.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedLetElse,
        template: "`let ... else` no forma parte del subconjunto.",
        parameter: None,
        explanation: "Usa una declaración `let` simple con inicializador.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedType,
        template: "El tipo `{text}` no forma parte del subconjunto.",
        parameter: Some(TemplateParameter::Text),
        explanation: "Solo se admiten `i32`, `bool`, `String` y referencias directas `&T` o `&mut T` a esos tipos, sin lifetimes explícitos.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedExpression,
        template: "La construcción {construct} no forma parte del subconjunto.",
        parameter: Some(TemplateParameter::Construct),
        explanation: ALLOWED_SUMMARY,
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedOperator,
        template: "El operador `{operator}` no forma parte del subconjunto.",
        parameter: Some(TemplateParameter::Operator),
        explanation: "Solo se admiten `+`, `-` y `*` entre valores `i32`; no hay operadores unarios, de comparación ni lógicos.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedLiteral,
        template: "Los literales {kind} no forman parte del subconjunto.",
        parameter: Some(TemplateParameter::Kind),
        explanation: "Se admiten enteros `i32` sin sufijo o con sufijo `i32`, `true`, `false` y literales de cadena como argumento.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedStringLiteral,
        template: "Un literal de cadena solo se admite como argumento de `String::from`, `.push_str` o `println!`.",
        parameter: None,
        explanation: "El subconjunto no modela `&str` como valor; usa `String::from(\"...\")`.",
    },
    CatalogEntry {
        code: SubsetCode::IntegerOutOfRange,
        template: "El literal entero `{text}` está fuera del rango de `i32`.",
        parameter: Some(TemplateParameter::Text),
        explanation: "Los literales enteros admitidos van de 0 a 2147483647; los negativos se obtienen restando.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedPath,
        template: "La ruta `{text}` no forma parte del subconjunto.",
        parameter: Some(TemplateParameter::Text),
        explanation: "Solo se admiten nombres de variables y la llamada `String::from(\"...\")`.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedCall,
        template: "La llamada `{text}` no forma parte del subconjunto.",
        parameter: Some(TemplateParameter::Text),
        explanation: "La única llamada admitida es `String::from(\"...\")` con un literal de cadena.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedMethod,
        template: "El método `{name}` no se admite en esta forma.",
        parameter: Some(TemplateParameter::Name),
        explanation: "Solo se admiten `x.clone()` sin argumentos y `x.push_str(\"...\")` con un literal, sobre una variable.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedMacro,
        template: "La macro `{text}!` no forma parte del subconjunto.",
        parameter: Some(TemplateParameter::Text),
        explanation: "La única macro admitida es `println!(...)` con paréntesis.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedPrintFormat,
        template: "Este uso de `println!` no forma parte del subconjunto.",
        parameter: None,
        explanation: "Se admiten `println!(\"texto\")` y `println!(\"texto {}\", valor)` con exactamente un `{}`; `{{` y `}}` escriben llaves.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedPrintArgument,
        template: "El argumento `{text}` de `println!` no se admite.",
        parameter: Some(TemplateParameter::Text),
        explanation: "El argumento puede ser un entero, `true`/`false`, una variable, `*referencia` o una operación `+`, `-` o `*`.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedStringArgument,
        template: "El argumento `{text}` debe ser un literal de cadena.",
        parameter: Some(TemplateParameter::Text),
        explanation: "`String::from` y `.push_str` solo reciben un literal como `\"hola\"`.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedBorrow,
        template: "El préstamo `{text}` no se admite en esta posición.",
        parameter: Some(TemplateParameter::Text),
        explanation: "Solo se admite tomar prestada una variable directamente al declarar: `let r = &x;` o `let r = &mut x;`.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedDereference,
        template: "La desreferencia `{text}` no se admite.",
        parameter: Some(TemplateParameter::Text),
        explanation: "Solo se admite `*r` sobre una variable `r` que sea referencia a `i32` o `bool`.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedAssignmentTarget,
        template: "No se admite asignar a `{text}`.",
        parameter: Some(TemplateParameter::Text),
        explanation: "Solo se asigna a una variable (`x = ...`) o a través de una referencia mutable (`*r = ...`).",
    },
    CatalogEntry {
        code: SubsetCode::NonAsciiIdentifier,
        template: "El identificador `{name}` contiene caracteres no ASCII.",
        parameter: Some(TemplateParameter::Name),
        explanation: "El subconjunto solo admite identificadores ASCII; los literales de cadena sí pueden contener cualquier carácter.",
    },
    CatalogEntry {
        code: SubsetCode::RawIdentifier,
        template: "El identificador crudo `{name}` no forma parte del subconjunto.",
        parameter: Some(TemplateParameter::Name),
        explanation: "Usa un nombre que no sea palabra reservada en lugar de `r#nombre`.",
    },
    CatalogEntry {
        code: SubsetCode::DuplicateBinding,
        template: "El nombre `{name}` ya fue declarado.",
        parameter: Some(TemplateParameter::Name),
        explanation: "El núcleo exige nombres únicos en todo el programa; el shadowing es una ampliación futura.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedReferenceUse,
        template: "La referencia `{name}` no puede usarse como valor en esta posición.",
        parameter: Some(TemplateParameter::Name),
        explanation: "Una referencia se lee en `println!` o se desreferencia con `*`; no se copia, mueve, almacena ni opera directamente.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedReferenceReassign,
        template: "La referencia `{name}` no puede reasignarse.",
        parameter: Some(TemplateParameter::Name),
        explanation: "Cada referencia apunta a una única variable durante toda su vida en el subconjunto.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedDereferenceWrite,
        template: "Solo se admite escribir a través de una referencia `&mut i32`.",
        parameter: None,
        explanation: "La escritura `*r = valor` se admite cuando `r` es `&mut i32`.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedReferenceChain,
        template: "No se admiten referencias a referencias.",
        parameter: None,
        explanation: "Toma prestada directamente la variable original: `&x` o `&mut x`.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedOperandType,
        template: "Los operadores aritméticos solo se admiten entre valores `i32`.",
        parameter: None,
        explanation: "Concatenar `String` con `+` o operar con referencias son ampliaciones futuras; usa `*r` para leer un `i32` prestado.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedCloneReceiver,
        template: "`.clone()` solo se admite sobre una variable de tipo `String`.",
        parameter: None,
        explanation: "Los `i32` y `bool` se copian sin `.clone()`; clonar a través de referencias está fuera del núcleo.",
    },
    CatalogEntry {
        code: SubsetCode::UnsupportedMethodReceiver,
        template: "`.push_str` solo se admite directamente sobre una variable `String`.",
        parameter: None,
        explanation: "Modificar un `String` a través de `&mut String` está fuera del núcleo.",
    },
];

impl SubsetCode {
    pub fn entry(self) -> &'static CatalogEntry {
        CATALOG.get(self.catalog_index()).unwrap_or(&FALLBACK_ENTRY)
    }

    pub const fn as_str(self) -> &'static str {
        match self {
            Self::UnsupportedShebang => "unsupported_shebang",
            Self::UnsupportedDocComment => "unsupported_doc_comment",
            Self::UnsupportedAttribute => "unsupported_attribute",
            Self::UnsupportedItem => "unsupported_item",
            Self::MissingMain => "missing_main",
            Self::UnsupportedMainSignature => "unsupported_main_signature",
            Self::UnsupportedTailExpression => "unsupported_tail_expression",
            Self::UnsupportedExpressionStatement => "unsupported_expression_statement",
            Self::UnsupportedPattern => "unsupported_pattern",
            Self::DeferredInitialization => "deferred_initialization",
            Self::UnsupportedLetElse => "unsupported_let_else",
            Self::UnsupportedType => "unsupported_type",
            Self::UnsupportedExpression => "unsupported_expression",
            Self::UnsupportedOperator => "unsupported_operator",
            Self::UnsupportedLiteral => "unsupported_literal",
            Self::UnsupportedStringLiteral => "unsupported_string_literal",
            Self::IntegerOutOfRange => "integer_out_of_range",
            Self::UnsupportedPath => "unsupported_path",
            Self::UnsupportedCall => "unsupported_call",
            Self::UnsupportedMethod => "unsupported_method",
            Self::UnsupportedMacro => "unsupported_macro",
            Self::UnsupportedPrintFormat => "unsupported_print_format",
            Self::UnsupportedPrintArgument => "unsupported_print_argument",
            Self::UnsupportedStringArgument => "unsupported_string_argument",
            Self::UnsupportedBorrow => "unsupported_borrow",
            Self::UnsupportedDereference => "unsupported_dereference",
            Self::UnsupportedAssignmentTarget => "unsupported_assignment_target",
            Self::NonAsciiIdentifier => "non_ascii_identifier",
            Self::RawIdentifier => "raw_identifier",
            Self::DuplicateBinding => "duplicate_binding",
            Self::UnsupportedReferenceUse => "unsupported_reference_use",
            Self::UnsupportedReferenceReassign => "unsupported_reference_reassign",
            Self::UnsupportedDereferenceWrite => "unsupported_dereference_write",
            Self::UnsupportedReferenceChain => "unsupported_reference_chain",
            Self::UnsupportedOperandType => "unsupported_operand_type",
            Self::UnsupportedCloneReceiver => "unsupported_clone_receiver",
            Self::UnsupportedMethodReceiver => "unsupported_method_receiver",
        }
    }

    const fn catalog_index(self) -> usize {
        match self {
            Self::UnsupportedShebang => 0,
            Self::UnsupportedDocComment => 1,
            Self::UnsupportedAttribute => 2,
            Self::UnsupportedItem => 3,
            Self::MissingMain => 4,
            Self::UnsupportedMainSignature => 5,
            Self::UnsupportedTailExpression => 6,
            Self::UnsupportedExpressionStatement => 7,
            Self::UnsupportedPattern => 8,
            Self::DeferredInitialization => 9,
            Self::UnsupportedLetElse => 10,
            Self::UnsupportedType => 11,
            Self::UnsupportedExpression => 12,
            Self::UnsupportedOperator => 13,
            Self::UnsupportedLiteral => 14,
            Self::UnsupportedStringLiteral => 15,
            Self::IntegerOutOfRange => 16,
            Self::UnsupportedPath => 17,
            Self::UnsupportedCall => 18,
            Self::UnsupportedMethod => 19,
            Self::UnsupportedMacro => 20,
            Self::UnsupportedPrintFormat => 21,
            Self::UnsupportedPrintArgument => 22,
            Self::UnsupportedStringArgument => 23,
            Self::UnsupportedBorrow => 24,
            Self::UnsupportedDereference => 25,
            Self::UnsupportedAssignmentTarget => 26,
            Self::NonAsciiIdentifier => 27,
            Self::RawIdentifier => 28,
            Self::DuplicateBinding => 29,
            Self::UnsupportedReferenceUse => 30,
            Self::UnsupportedReferenceReassign => 31,
            Self::UnsupportedDereferenceWrite => 32,
            Self::UnsupportedReferenceChain => 33,
            Self::UnsupportedOperandType => 34,
            Self::UnsupportedCloneReceiver => 35,
            Self::UnsupportedMethodReceiver => 36,
        }
    }
}

const FALLBACK_ENTRY: CatalogEntry = CatalogEntry {
    code: SubsetCode::UnsupportedExpression,
    template: "La construcción no forma parte del subconjunto.",
    parameter: None,
    explanation: ALLOWED_SUMMARY,
};

/// Longitud máxima, en escalares Unicode, de un fragmento de fuente citado en un mensaje.
pub const MAX_QUOTED_CHARS: usize = 40;

/// Normaliza un fragmento de fuente para citarlo: colapsa espacios, tabuladores y saltos de línea, y lo trunca.
pub fn quote_source(text: &str) -> String {
    let mut collapsed = String::with_capacity(text.len());
    let mut previous_was_space = false;
    for character in text.chars() {
        if matches!(character, ' ' | '\t' | '\r' | '\n') {
            if !previous_was_space {
                collapsed.push(' ');
            }
            previous_was_space = true;
        } else {
            collapsed.push(character);
            previous_was_space = false;
        }
    }
    let trimmed = collapsed.trim_matches(' ');
    if trimmed.chars().count() <= MAX_QUOTED_CHARS {
        return trimmed.to_owned();
    }
    let mut truncated: String = trimmed.chars().take(MAX_QUOTED_CHARS).collect();
    truncated.push('…');
    truncated
}

pub fn render_message(code: SubsetCode, argument: Option<&str>) -> String {
    let entry = code.entry();
    match (entry.parameter, argument) {
        (Some(parameter), Some(value)) => entry.template.replace(parameter.placeholder(), value),
        (Some(parameter), None) => entry.template.replace(parameter.placeholder(), "…"),
        (None, _) => entry.template.to_owned(),
    }
}

pub fn subset_diagnostic(
    code: SubsetCode,
    span: Option<Span>,
    argument: Option<&str>,
) -> Diagnostic {
    Diagnostic {
        origin: DiagnosticOrigin::Subset,
        severity: Severity::Error,
        code: Some(code.as_str().to_owned()),
        message: render_message(code, argument),
        explanation: Some(code.entry().explanation.to_owned()),
        span,
        related: Vec::new(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn catalog_is_indexed_by_code_and_names_match_serde() {
        for (position, entry) in CATALOG.iter().enumerate() {
            assert_eq!(entry.code.catalog_index(), position, "{:?}", entry.code);
            let serialized = serde_json::to_value(entry.code).unwrap();
            assert_eq!(
                serialized,
                serde_json::Value::String(entry.code.as_str().to_owned())
            );
        }
    }

    #[test]
    fn templates_declare_their_parameter() {
        for entry in CATALOG {
            for parameter in [
                TemplateParameter::Name,
                TemplateParameter::Text,
                TemplateParameter::Operator,
                TemplateParameter::Construct,
                TemplateParameter::Kind,
            ] {
                let used = entry.template.contains(parameter.placeholder());
                assert_eq!(used, entry.parameter == Some(parameter), "{:?}", entry.code);
            }
        }
    }

    #[test]
    fn messages_are_rendered_with_their_argument() {
        let diagnostic = subset_diagnostic(
            SubsetCode::DuplicateBinding,
            Some(Span::new(1, 2)),
            Some("x"),
        );
        assert_eq!(diagnostic.message, "El nombre `x` ya fue declarado.");
        assert_eq!(diagnostic.code.as_deref(), Some("duplicate_binding"));
        assert_eq!(diagnostic.origin, DiagnosticOrigin::Subset);
        assert!(diagnostic.explanation.is_some());
    }

    #[test]
    fn quoted_source_is_collapsed_and_truncated() {
        assert_eq!(quote_source("  a \r\n\t b  "), "a b");
        let long = "é".repeat(50);
        let quoted = quote_source(&long);
        assert_eq!(quoted.chars().count(), MAX_QUOTED_CHARS + 1);
        assert!(quoted.ends_with('…'));
    }
}
