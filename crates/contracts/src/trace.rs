use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

use crate::ast::TypeName;
use crate::diagnostic::Diagnostic;
use crate::limits::CLIENT_REVISION_MAX;
use crate::source::Span;
use crate::{required_nullable, ContractVersion, Edition};

pub type AllocationId = String;
pub type BindingId = String;
pub type ScopeId = String;
pub type FrameId = String;
pub type LoanId = String;

#[derive(Clone, Copy, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(rename_all = "snake_case")]
pub enum ExecutionKind {
    Didactic,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(rename_all = "snake_case")]
pub enum CompilerStatus {
    Accepted,
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(deny_unknown_fields)]
pub struct Compiler {
    pub version: String,
    pub edition: Edition,
    pub status: CompilerStatus,
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Trace {
    pub contract_version: ContractVersion,
    pub trace_id: String,
    #[schemars(range(max = CLIENT_REVISION_MAX))]
    pub client_revision: u64,
    pub source: String,
    #[schemars(regex(pattern = "^[0-9a-f]{64}$"))]
    pub source_sha256: String,
    pub execution_kind: ExecutionKind,
    pub grammar_revision: String,
    pub backend_parser_revision: String,
    pub model_version: String,
    pub compiler: Compiler,
    pub diagnostics: Vec<Diagnostic>,
    pub snapshots: Vec<Snapshot>,
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(deny_unknown_fields)]
pub struct Snapshot {
    pub index: u32,
    #[serde(deserialize_with = "required_nullable")]
    pub span: Option<Span>,
    pub events: Vec<TraceEvent>,
    pub frames: Vec<Frame>,
    pub scopes: Vec<Scope>,
    pub bindings: Vec<Binding>,
    pub heap: Vec<Allocation>,
    pub loans: Vec<Loan>,
    pub stdout: String,
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(deny_unknown_fields)]
pub struct Frame {
    pub id: FrameId,
    pub name: String,
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Scope {
    pub id: ScopeId,
    #[serde(deserialize_with = "required_nullable")]
    pub parent_id: Option<ScopeId>,
    pub frame_id: FrameId,
    pub active: bool,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(rename_all = "snake_case")]
pub enum BindingState {
    Live,
    Moved,
    Dropped,
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Binding {
    pub id: BindingId,
    pub name: String,
    #[serde(rename = "type")]
    pub type_name: TypeName,
    pub mutable: bool,
    pub scope_id: ScopeId,
    pub state: BindingState,
    #[serde(deserialize_with = "required_nullable")]
    pub value: Option<Value>,
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(
    tag = "kind",
    rename_all = "snake_case",
    rename_all_fields = "camelCase",
    deny_unknown_fields
)]
pub enum Value {
    I32 {
        #[schemars(range(min = i32::MIN, max = i32::MAX))]
        value: i32,
    },
    Bool {
        value: bool,
    },
    String {
        allocation_id: AllocationId,
    },
    Reference {
        target_binding_id: BindingId,
        mutable: bool,
        loan_id: LoanId,
    },
}

#[derive(Clone, Copy, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(rename_all = "snake_case")]
pub enum AllocationKind {
    String,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(rename_all = "snake_case")]
pub enum AllocationState {
    Allocated,
    Freed,
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Allocation {
    pub id: AllocationId,
    pub kind: AllocationKind,
    pub state: AllocationState,
    #[serde(deserialize_with = "required_nullable")]
    pub owner_binding_id: Option<BindingId>,
    #[serde(deserialize_with = "required_nullable")]
    pub content: Option<String>,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(rename_all = "snake_case")]
pub enum LoanState {
    Active,
    Ended,
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Loan {
    pub id: LoanId,
    pub reference_binding_id: BindingId,
    pub target_binding_id: BindingId,
    pub mutable: bool,
    pub state: LoanState,
}

#[derive(Clone, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
#[serde(
    tag = "kind",
    rename_all = "snake_case",
    rename_all_fields = "camelCase",
    deny_unknown_fields
)]
pub enum TraceEvent {
    Start {
        message: String,
    },
    End {
        message: String,
    },
    ScopeEnter {
        message: String,
        scope_id: ScopeId,
    },
    ScopeExit {
        message: String,
        scope_id: ScopeId,
    },
    Declare {
        message: String,
        binding_id: BindingId,
    },
    Write {
        message: String,
        binding_id: BindingId,
    },
    Drop {
        message: String,
        binding_id: BindingId,
    },
    Copy {
        message: String,
        from_binding_id: BindingId,
        to_binding_id: BindingId,
    },
    Move {
        message: String,
        from_binding_id: BindingId,
        to_binding_id: BindingId,
    },
    Clone {
        message: String,
        from_binding_id: BindingId,
        to_binding_id: BindingId,
        allocation_id: AllocationId,
    },
    BorrowStart {
        message: String,
        loan_id: LoanId,
        reference_binding_id: BindingId,
        target_binding_id: BindingId,
        mutable: bool,
    },
    BorrowEnd {
        message: String,
        loan_id: LoanId,
    },
    Free {
        message: String,
        allocation_id: AllocationId,
    },
    Print {
        message: String,
        text: String,
    },
}
