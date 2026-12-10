use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

use crate::source::Span;

pub type NodeId = String;
pub type BindingId = String;
pub type ScopeId = String;

#[derive(Clone, Copy, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
pub enum TypeName {
    #[serde(rename = "i32")]
    I32,
    #[serde(rename = "bool")]
    Bool,
    String,
    #[serde(rename = "&i32")]
    I32Ref,
    #[serde(rename = "&bool")]
    BoolRef,
    #[serde(rename = "&String")]
    StringRef,
    #[serde(rename = "&mut i32")]
    I32Mut,
    #[serde(rename = "&mut bool")]
    BoolMut,
    #[serde(rename = "&mut String")]
    StringMut,
}

impl TypeName {
    pub fn reference(self, mutable: bool) -> Option<Self> {
        match (self, mutable) {
            (Self::I32, false) => Some(Self::I32Ref),
            (Self::Bool, false) => Some(Self::BoolRef),
            (Self::String, false) => Some(Self::StringRef),
            (Self::I32, true) => Some(Self::I32Mut),
            (Self::Bool, true) => Some(Self::BoolMut),
            (Self::String, true) => Some(Self::StringMut),
            _ => None,
        }
    }

    pub fn is_reference(self) -> bool {
        !matches!(self, Self::I32 | Self::Bool | Self::String)
    }
}

#[derive(Clone, Copy, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(rename_all = "snake_case")]
pub enum ProgramKind {
    Program,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(rename_all = "snake_case")]
pub enum MainKind {
    Main,
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(deny_unknown_fields)]
pub struct Program {
    pub id: NodeId,
    pub span: Span,
    pub kind: ProgramKind,
    pub main: Main,
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Main {
    pub id: NodeId,
    pub span: Span,
    pub kind: MainKind,
    pub scope_id: ScopeId,
    pub close_span: Span,
    pub body: Vec<Statement>,
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
pub struct Statement {
    pub id: NodeId,
    pub span: Span,
    #[serde(flatten)]
    pub kind: StatementKind,
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(
    tag = "kind",
    rename_all = "snake_case",
    rename_all_fields = "camelCase",
    deny_unknown_fields
)]
pub enum StatementKind {
    Let {
        binding_id: BindingId,
        name: String,
        mutable: bool,
        #[serde(rename = "type", deserialize_with = "crate::required_nullable")]
        annotation: Option<TypeName>,
        initializer: Expression,
    },
    Assign {
        target: AssignmentTarget,
        value: Expression,
    },
    Block {
        scope_id: ScopeId,
        close_span: Span,
        body: Vec<Statement>,
    },
    Print {
        format: Expression,
        #[serde(deserialize_with = "crate::required_nullable")]
        argument: Option<Expression>,
    },
    Expression {
        expression: Expression,
    },
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
pub struct AssignmentTarget {
    pub id: NodeId,
    pub span: Span,
    #[serde(flatten)]
    pub kind: AssignmentTargetKind,
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(
    tag = "kind",
    rename_all = "snake_case",
    rename_all_fields = "camelCase",
    deny_unknown_fields
)]
pub enum AssignmentTargetKind {
    Binding { binding_id: BindingId },
    Dereference { reference_binding_id: BindingId },
}

#[derive(Clone, Copy, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
pub enum BinaryOperator {
    #[serde(rename = "+")]
    Add,
    #[serde(rename = "-")]
    Subtract,
    #[serde(rename = "*")]
    Multiply,
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
pub struct Expression {
    pub id: NodeId,
    pub span: Span,
    #[serde(flatten)]
    pub kind: ExpressionKind,
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(
    tag = "kind",
    rename_all = "snake_case",
    rename_all_fields = "camelCase",
    deny_unknown_fields
)]
pub enum ExpressionKind {
    Integer {
        #[schemars(range(min = i32::MIN, max = i32::MAX))]
        value: i32,
    },
    Boolean {
        value: bool,
    },
    StringLiteral {
        value: String,
    },
    Identifier {
        binding_id: BindingId,
    },
    Binary {
        operator: BinaryOperator,
        left: Box<Expression>,
        right: Box<Expression>,
    },
    StringFrom {
        argument: Box<Expression>,
    },
    Clone {
        binding_id: BindingId,
    },
    Borrow {
        target_binding_id: BindingId,
        mutable: bool,
    },
    Dereference {
        reference_binding_id: BindingId,
    },
    PushStr {
        binding_id: BindingId,
        argument: Box<Expression>,
    },
}
