// Generado por pnpm contracts:generate.

export type DiagnosticOrigin = "antlr" | "syn" | "subset" | "rustc" | "model";
export type Severity = "error" | "warning" | "note";
export type ErrorCode =
  | "invalid_request"
  | "input_too_large"
  | "analysis_limit_exceeded"
  | "busy"
  | "runner_unavailable"
  | "analysis_timeout"
  | "internal_error";
export type ContractVersion = "0.1";
export type ProgramKind = "program";
export type Statement =
  | {
      bindingId: string;
      id: string;
      initializer: Expression;
      kind: "let";
      mutable: boolean;
      name: string;
      span: Span;
      type: TypeName | null;
    }
  | {
      id: string;
      kind: "assign";
      span: Span;
      target: AssignmentTarget;
      value: Expression;
    }
  | {
      body: Statement[];
      closeSpan: Span;
      id: string;
      kind: "block";
      scopeId: string;
      span: Span;
    }
  | {
      argument: Expression | null;
      format: Expression;
      id: string;
      kind: "print";
      span: Span;
    }
  | {
      expression: Expression;
      id: string;
      kind: "expression";
      span: Span;
    };
export type Expression =
  | {
      id: string;
      kind: "integer";
      span: Span;
      value: number;
    }
  | {
      id: string;
      kind: "boolean";
      span: Span;
      value: boolean;
    }
  | {
      id: string;
      kind: "string_literal";
      span: Span;
      value: string;
    }
  | {
      bindingId: string;
      id: string;
      kind: "identifier";
      span: Span;
    }
  | {
      id: string;
      kind: "binary";
      left: Expression;
      operator: BinaryOperator;
      right: Expression;
      span: Span;
    }
  | {
      argument: Expression;
      id: string;
      kind: "string_from";
      span: Span;
    }
  | {
      bindingId: string;
      id: string;
      kind: "clone";
      span: Span;
    }
  | {
      id: string;
      kind: "borrow";
      mutable: boolean;
      span: Span;
      targetBindingId: string;
    }
  | {
      id: string;
      kind: "dereference";
      referenceBindingId: string;
      span: Span;
    }
  | {
      argument: Expression;
      bindingId: string;
      id: string;
      kind: "push_str";
      span: Span;
    };
export type BinaryOperator = "+" | "-" | "*";
export type TypeName =
  "i32" | "bool" | "String" | "&i32" | "&bool" | "&String" | "&mut i32" | "&mut bool" | "&mut String";
export type AssignmentTarget =
  | {
      bindingId: string;
      id: string;
      kind: "binding";
      span: Span;
    }
  | {
      id: string;
      kind: "dereference";
      referenceBindingId: string;
      span: Span;
    };
export type MainKind = "main";
export type AnalyzeResponse =
  | {
      clientRevision: number;
      contractVersion: ContractVersion;
      outcome: "trace";
      requestId: string;
      sourceSha256: string;
      trace: Trace;
    }
  | {
      clientRevision: number;
      contractVersion: ContractVersion;
      diagnostics: Diagnostic[];
      outcome: "diagnostics";
      requestId: string;
      sourceSha256: string;
      stage: AnalysisStage;
    };
export type Edition = "2021";
export type CompilerStatus = "accepted";
export type ExecutionKind = "didactic";
export type BindingState = "live" | "moved" | "dropped";
export type Value =
  | {
      kind: "i32";
      value: number;
    }
  | {
      kind: "bool";
      value: boolean;
    }
  | {
      allocationId: string;
      kind: "string";
    }
  | {
      kind: "reference";
      loanId: string;
      mutable: boolean;
      targetBindingId: string;
    };
export type TraceEvent =
  | {
      kind: "start";
      message: string;
    }
  | {
      kind: "end";
      message: string;
    }
  | {
      kind: "scope_enter";
      message: string;
      scopeId: string;
    }
  | {
      kind: "scope_exit";
      message: string;
      scopeId: string;
    }
  | {
      bindingId: string;
      kind: "declare";
      message: string;
    }
  | {
      bindingId: string;
      kind: "write";
      message: string;
    }
  | {
      bindingId: string;
      kind: "drop";
      message: string;
    }
  | {
      fromBindingId: string;
      kind: "copy";
      message: string;
      toBindingId: string;
    }
  | {
      fromBindingId: string;
      kind: "move";
      message: string;
      toBindingId: string;
    }
  | {
      allocationId: string;
      fromBindingId: string;
      kind: "clone";
      message: string;
      toBindingId: string;
    }
  | {
      kind: "borrow_start";
      loanId: string;
      message: string;
      mutable: boolean;
      referenceBindingId: string;
      targetBindingId: string;
    }
  | {
      kind: "borrow_end";
      loanId: string;
      message: string;
    }
  | {
      allocationId: string;
      kind: "free";
      message: string;
    }
  | {
      kind: "print";
      message: string;
      text: string;
    };
export type AllocationKind = "string";
export type AllocationState = "allocated" | "freed";
export type LoanState = "active" | "ended";
export type AnalysisStage = "syntax" | "support" | "compile" | "model";

export interface ContractTypes {
  diagnostic: Diagnostic;
  error: ErrorResponse;
  health: HealthResponse;
  program: Program;
  request: AnalyzeRequest;
  response: AnalyzeResponse;
  trace: Trace;
}
export interface Diagnostic {
  code: string | null;
  explanation: string | null;
  message: string;
  origin: DiagnosticOrigin;
  related: RelatedDiagnostic[];
  severity: Severity;
  span: Span | null;
}
export interface RelatedDiagnostic {
  message: string;
  span: Span | null;
}
export interface Span {
  end: number;
  start: number;
}
export interface ErrorResponse {
  error: ApiError;
}
export interface ApiError {
  code: ErrorCode;
  message: string;
  requestId: string;
}
export interface HealthResponse {
  backendParserRevision: string | null;
  compilerVersion: string | null;
  contractVersion: ContractVersion;
  grammarRevision: string | null;
  modelVersion: string | null;
  podmanProfileVerified: boolean;
  runnerAvailable: boolean;
  serviceVersion: string;
}
export interface Program {
  id: string;
  kind: ProgramKind;
  main: Main;
  span: Span;
}
export interface Main {
  body: Statement[];
  closeSpan: Span;
  id: string;
  kind: MainKind;
  scopeId: string;
  span: Span;
}
export interface AnalyzeRequest {
  clientRevision: number;
  contractVersion: ContractVersion;
  source: string;
}
export interface Trace {
  backendParserRevision: string;
  clientRevision: number;
  compiler: Compiler;
  contractVersion: ContractVersion;
  diagnostics: Diagnostic[];
  executionKind: ExecutionKind;
  grammarRevision: string;
  modelVersion: string;
  snapshots: Snapshot[];
  source: string;
  sourceSha256: string;
  traceId: string;
}
export interface Compiler {
  edition: Edition;
  status: CompilerStatus;
  version: string;
}
export interface Snapshot {
  bindings: Binding[];
  events: TraceEvent[];
  frames: Frame[];
  heap: Allocation[];
  index: number;
  loans: Loan[];
  scopes: Scope[];
  span: Span | null;
  stdout: string;
}
export interface Binding {
  id: string;
  mutable: boolean;
  name: string;
  scopeId: string;
  state: BindingState;
  type: TypeName;
  value: Value | null;
}
export interface Frame {
  id: string;
  name: string;
}
export interface Allocation {
  content: string | null;
  id: string;
  kind: AllocationKind;
  ownerBindingId: string | null;
  state: AllocationState;
}
export interface Loan {
  id: string;
  mutable: boolean;
  referenceBindingId: string;
  state: LoanState;
  targetBindingId: string;
}
export interface Scope {
  active: boolean;
  frameId: string;
  id: string;
  parentId: string | null;
}
