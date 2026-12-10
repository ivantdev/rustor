use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

use crate::ids::{BindingId, NodeId, ScopeId};
use crate::span::Span;

#[derive(
    Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord, Serialize, Deserialize, JsonSchema,
)]
pub enum TypeName {
    #[serde(rename = "i32")]
    I32,
    #[serde(rename = "bool")]
    Bool,
    #[serde(rename = "String")]
    String,
    #[serde(rename = "&i32")]
    RefI32,
    #[serde(rename = "&bool")]
    RefBool,
    #[serde(rename = "&String")]
    RefString,
    #[serde(rename = "&mut i32")]
    MutRefI32,
    #[serde(rename = "&mut bool")]
    MutRefBool,
    #[serde(rename = "&mut String")]
    MutRefString,
}

impl TypeName {
    pub const fn is_reference(self) -> bool {
        !matches!(self, Self::I32 | Self::Bool | Self::String)
    }

    pub const fn is_mutable_reference(self) -> bool {
        matches!(
            self,
            Self::MutRefI32 | Self::MutRefBool | Self::MutRefString
        )
    }

    pub const fn referent(self) -> Option<Self> {
        match self {
            Self::I32 | Self::Bool | Self::String => None,
            Self::RefI32 | Self::MutRefI32 => Some(Self::I32),
            Self::RefBool | Self::MutRefBool => Some(Self::Bool),
            Self::RefString | Self::MutRefString => Some(Self::String),
        }
    }

    pub const fn reference_to(self, mutable: bool) -> Option<Self> {
        match (self, mutable) {
            (Self::I32, false) => Some(Self::RefI32),
            (Self::Bool, false) => Some(Self::RefBool),
            (Self::String, false) => Some(Self::RefString),
            (Self::I32, true) => Some(Self::MutRefI32),
            (Self::Bool, true) => Some(Self::MutRefBool),
            (Self::String, true) => Some(Self::MutRefString),
            _ => None,
        }
    }

    pub const fn as_str(self) -> &'static str {
        match self {
            Self::I32 => "i32",
            Self::Bool => "bool",
            Self::String => "String",
            Self::RefI32 => "&i32",
            Self::RefBool => "&bool",
            Self::RefString => "&String",
            Self::MutRefI32 => "&mut i32",
            Self::MutRefBool => "&mut bool",
            Self::MutRefString => "&mut String",
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize, JsonSchema)]
pub enum BinaryOperator {
    #[serde(rename = "+")]
    Add,
    #[serde(rename = "-")]
    Subtract,
    #[serde(rename = "*")]
    Multiply,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Program {
    pub id: NodeId,
    pub span: Span,
    pub scopes: Vec<ScopeDeclaration>,
    pub bindings: Vec<BindingDeclaration>,
    pub main: MainFunction,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ScopeDeclaration {
    pub id: ScopeId,
    pub parent_id: Option<ScopeId>,
    pub block_id: NodeId,
    pub span: Span,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct BindingDeclaration {
    pub id: BindingId,
    pub name: String,
    pub mutable: bool,
    #[serde(rename = "type")]
    pub value_type: Option<TypeName>,
    pub scope_id: ScopeId,
    pub declaration_id: NodeId,
    pub span: Span,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct MainFunction {
    pub id: NodeId,
    pub span: Span,
    pub name_span: Span,
    pub body: Block,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Block {
    pub id: NodeId,
    pub span: Span,
    pub scope_id: ScopeId,
    pub statements: Vec<Statement>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum Statement {
    Let(LetStatement),
    Assign(AssignStatement),
    Block(Block),
    Print(PrintStatement),
    Expression(ExpressionStatement),
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct LetStatement {
    pub id: NodeId,
    pub span: Span,
    pub binding_id: BindingId,
    pub name: String,
    pub name_span: Span,
    pub mutable: bool,
    pub type_annotation: Option<TypeAnnotation>,
    pub initializer: Expression,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct TypeAnnotation {
    pub id: NodeId,
    pub span: Span,
    #[serde(rename = "type")]
    pub type_name: TypeName,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct AssignStatement {
    pub id: NodeId,
    pub span: Span,
    pub target: AssignTarget,
    pub value: Expression,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum AssignTarget {
    Binding(Identifier),
    Dereference(DereferenceTarget),
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct DereferenceTarget {
    pub id: NodeId,
    pub span: Span,
    pub reference: Identifier,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct PrintStatement {
    pub id: NodeId,
    pub span: Span,
    pub format: StringLiteral,
    pub pieces: Vec<PrintPiece>,
    pub argument: Option<Expression>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(tag = "kind", rename_all = "snake_case", deny_unknown_fields)]
pub enum PrintPiece {
    Text { value: String },
    Argument,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ExpressionStatement {
    pub id: NodeId,
    pub span: Span,
    pub expression: Expression,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum Expression {
    Integer(IntegerLiteral),
    Boolean(BooleanLiteral),
    StringLiteral(StringLiteral),
    Identifier(Identifier),
    Binary(BinaryExpression),
    StringFrom(StringFrom),
    Clone(CloneExpression),
    Borrow(BorrowExpression),
    Dereference(DereferenceExpression),
    PushStr(PushStrExpression),
}

impl Expression {
    pub const fn id(&self) -> NodeId {
        match self {
            Self::Integer(node) => node.id,
            Self::Boolean(node) => node.id,
            Self::StringLiteral(node) => node.id,
            Self::Identifier(node) => node.id,
            Self::Binary(node) => node.id,
            Self::StringFrom(node) => node.id,
            Self::Clone(node) => node.id,
            Self::Borrow(node) => node.id,
            Self::Dereference(node) => node.id,
            Self::PushStr(node) => node.id,
        }
    }

    pub const fn span(&self) -> Span {
        match self {
            Self::Integer(node) => node.span,
            Self::Boolean(node) => node.span,
            Self::StringLiteral(node) => node.span,
            Self::Identifier(node) => node.span,
            Self::Binary(node) => node.span,
            Self::StringFrom(node) => node.span,
            Self::Clone(node) => node.span,
            Self::Borrow(node) => node.span,
            Self::Dereference(node) => node.span,
            Self::PushStr(node) => node.span,
        }
    }

    pub fn span_mut(&mut self) -> &mut Span {
        match self {
            Self::Integer(node) => &mut node.span,
            Self::Boolean(node) => &mut node.span,
            Self::StringLiteral(node) => &mut node.span,
            Self::Identifier(node) => &mut node.span,
            Self::Binary(node) => &mut node.span,
            Self::StringFrom(node) => &mut node.span,
            Self::Clone(node) => &mut node.span,
            Self::Borrow(node) => &mut node.span,
            Self::Dereference(node) => &mut node.span,
            Self::PushStr(node) => &mut node.span,
        }
    }

    pub const fn kind(&self) -> &'static str {
        match self {
            Self::Integer(_) => "integer",
            Self::Boolean(_) => "boolean",
            Self::StringLiteral(_) => "string_literal",
            Self::Identifier(_) => "identifier",
            Self::Binary(_) => "binary",
            Self::StringFrom(_) => "string_from",
            Self::Clone(_) => "clone",
            Self::Borrow(_) => "borrow",
            Self::Dereference(_) => "dereference",
            Self::PushStr(_) => "push_str",
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct IntegerLiteral {
    pub id: NodeId,
    pub span: Span,
    #[schemars(range(min = 0))]
    pub value: i32,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct BooleanLiteral {
    pub id: NodeId,
    pub span: Span,
    pub value: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct StringLiteral {
    pub id: NodeId,
    pub span: Span,
    pub value: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Identifier {
    pub id: NodeId,
    pub span: Span,
    pub name: String,
    pub binding_id: Option<BindingId>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct BinaryExpression {
    pub id: NodeId,
    pub span: Span,
    pub operator: BinaryOperator,
    pub left: Box<Expression>,
    pub right: Box<Expression>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct StringFrom {
    pub id: NodeId,
    pub span: Span,
    pub argument: StringLiteral,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct CloneExpression {
    pub id: NodeId,
    pub span: Span,
    pub receiver: Identifier,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct BorrowExpression {
    pub id: NodeId,
    pub span: Span,
    pub mutable: bool,
    pub target: Identifier,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct DereferenceExpression {
    pub id: NodeId,
    pub span: Span,
    pub reference: Identifier,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct PushStrExpression {
    pub id: NodeId,
    pub span: Span,
    pub receiver: Identifier,
    pub argument: StringLiteral,
}
