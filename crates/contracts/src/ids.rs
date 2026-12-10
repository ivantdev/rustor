use std::borrow::Cow;
use std::fmt;

use schemars::{json_schema, JsonSchema, Schema, SchemaGenerator};
use serde::de::Error as _;
use serde::{Deserialize, Deserializer, Serialize, Serializer};

macro_rules! opaque_id {
    ($name:ident, $prefix:literal, $pattern:literal, $description:literal) => {
        #[doc = $description]
        #[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord)]
        pub struct $name(u32);

        impl $name {
            pub const PREFIX: &'static str = $prefix;

            pub const fn new(index: u32) -> Self {
                Self(index)
            }

            pub const fn index(self) -> u32 {
                self.0
            }

            pub fn parse(text: &str) -> Option<Self> {
                let digits = text.strip_prefix($prefix)?.strip_prefix(':')?;
                let canonical = !digits.is_empty()
                    && digits.bytes().all(|byte| byte.is_ascii_digit())
                    && (digits == "0" || !digits.starts_with('0'));
                if !canonical {
                    return None;
                }
                digits.parse().ok().map(Self)
            }
        }

        impl fmt::Display for $name {
            fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
                write!(formatter, "{}:{}", $prefix, self.0)
            }
        }

        impl Serialize for $name {
            fn serialize<S: Serializer>(&self, serializer: S) -> Result<S::Ok, S::Error> {
                serializer.collect_str(self)
            }
        }

        impl<'de> Deserialize<'de> for $name {
            fn deserialize<D: Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
                let text = Cow::<'de, str>::deserialize(deserializer)?;
                Self::parse(&text).ok_or_else(|| {
                    D::Error::custom(format!(
                        "identificador inválido `{text}`; se esperaba `{}:<n>`",
                        $prefix
                    ))
                })
            }
        }

        impl JsonSchema for $name {
            fn schema_name() -> Cow<'static, str> {
                Cow::Borrowed(stringify!($name))
            }

            fn json_schema(_generator: &mut SchemaGenerator) -> Schema {
                json_schema!({
                    "type": "string",
                    "pattern": $pattern,
                    "description": $description
                })
            }
        }
    };
}

opaque_id!(
    NodeId,
    "node",
    "^node:(0|[1-9][0-9]*)$",
    "Identidad opaca de un nodo del AST, asignada en preorden."
);
opaque_id!(
    ScopeId,
    "scope",
    "^scope:(0|[1-9][0-9]*)$",
    "Identidad opaca de un ámbito léxico, asignada en preorden de bloques."
);
opaque_id!(
    BindingId,
    "binding",
    "^binding:(0|[1-9][0-9]*)$",
    "Identidad opaca de un binding, asignada en orden de declaración."
);

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ids_round_trip_through_json() {
        let json = serde_json::to_string(&NodeId::new(12)).unwrap();
        assert_eq!(json, "\"node:12\"");
        let parsed: NodeId = serde_json::from_str(&json).unwrap();
        assert_eq!(parsed, NodeId::new(12));
    }

    #[test]
    fn non_canonical_ids_are_rejected() {
        for text in [
            "node:",
            "node:01",
            "node:-1",
            "scope:1",
            "node:1a",
            "node:4294967296",
            "nod:1",
        ] {
            assert_eq!(NodeId::parse(text), None, "{text}");
        }
        assert_eq!(ScopeId::parse("scope:0"), Some(ScopeId::new(0)));
        assert_eq!(BindingId::parse("binding:7"), Some(BindingId::new(7)));
    }

    #[test]
    fn deserialization_reports_invalid_ids() {
        let error = serde_json::from_str::<BindingId>("\"binding:x\"").unwrap_err();
        assert!(error.to_string().contains("identificador inválido"));
    }
}
