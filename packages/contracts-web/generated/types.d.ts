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
export type ContractVersion = "0.1" | "0.2";
export type ExecutionMode = "supervised_processes";
export type AnalyzeResponse =
  | {
      clientRevision: number;
      contractVersion: ContractVersion;
      outcome: "trace";
      requestId: string;
      sourceSha256: string;
      stdinSha256: string;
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
      stdinSha256: string;
    };
export type Edition = "2021";
export type CompilerStatus = "accepted";
export type ExecutionKind = "didactic";
export type BindingState = "live" | "moved" | "dropped";
export type TypeName =
  "i32" | "bool" | "String" | "&i32" | "&bool" | "&String" | "&mut i32" | "&mut bool" | "&mut String";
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
export type RuntimeValue =
  | {
      type: "Bool";
      value: boolean;
    }
  | {
      type: "Char";
      value: number;
    }
  | {
      type: "Uint";
      value: string;
    }
  | {
      type: "Int";
      value: string;
    }
  | {
      type: "Float";
      value: string;
    }
  | {
      type: "FnPtr";
    }
  | {
      type: "Tuple";
      value: RuntimeValue[];
    }
  | {
      type: "Array";
      value: RuntimeArray;
    }
  | {
      type: "Adt";
      value: {
        alloc_kind: RuntimeAllocationKind | null;
        fields: [string, RuntimeValue][];
        name: string;
        variant: string | null;
      };
    }
  | {
      type: "Pointer";
      value: {
        path: RuntimePath;
        range: number | null;
      };
    }
  | {
      type: "Unallocated";
      value: {
        alloc_id: number | null;
      };
    };
export type RuntimeArray =
  | {
      type: "All";
      value: RuntimeValue[];
    }
  | {
      type: "Only";
      /**
       * @minItems 2
       * @maxItems 2
       */
      value: [RuntimeValue[], RuntimeValue];
    };
export type RuntimeAllocationKind =
  | {
      type: "String";
      value: {
        len: number;
      };
    }
  | {
      type: "Vec";
      value: {
        len: number;
      };
    }
  | {
      type: "Box";
    };
export type RuntimePathPart =
  | {
      type: "Field";
      value: number;
    }
  | {
      type: "Index";
      value: number;
    }
  | {
      type: "Subslice";
      /**
       * @minItems 2
       * @maxItems 2
       */
      value: [number, number];
    };
export type RuntimeSegment =
  | {
      type: "Stack";
      value: {
        frame: number;
        local: string;
      };
    }
  | {
      type: "Heap";
      value: {
        index: number;
      };
    };
export type AnalysisStage = "syntax" | "support" | "compile" | "model";

export interface ContractTypes {
  diagnostic: Diagnostic;
  error: ErrorResponse;
  health: HealthResponse;
  request: AnalyzeRequest;
  response: AnalyzeResponse;
  trace: Trace;
}
export interface Diagnostic {
  code: string | null;
  explanation: string | null;
  message: string;
  origin: DiagnosticOrigin;
  related: RelatedInformation[];
  severity: Severity;
  span: Span | null;
}
export interface RelatedInformation {
  message: string;
  span: Span | null;
}
/**
 * Intervalo semiabierto `[start, end)` en unidades de código UTF-16 sobre la fuente original.
 */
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
  executionMode: ExecutionMode;
  executionReady: boolean;
  grammarRevision: string | null;
  modelVersion: string | null;
  runnerAvailable: boolean;
  serviceVersion: string;
}
export interface AnalyzeRequest {
  clientRevision: number;
  contractVersion: ContractVersion;
  source: string;
  stdin: string;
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
  stdin: string;
  stdinSha256: string;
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
  runtime?: RuntimeState | null;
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
/**
 * Memory observed while interpreting compiler MIR. Dynamic pointers are not NLL loan regions.
 */
export interface RuntimeState {
  heap: RuntimeHeap;
  stack: RuntimeStack;
  stderr: string;
  stdinOffset: number;
}
export interface RuntimeHeap {
  ids: string[];
  locations: RuntimeValue[];
}
export interface RuntimePath {
  parts: RuntimePathPart[];
  segment: RuntimeSegment;
}
export interface RuntimeStack {
  frames: RuntimeFrame[];
}
export interface RuntimeFrame {
  id: string;
  locals: RuntimeLocal[];
  location: Span | null;
  name: string;
  scopes?: RuntimeScope[];
  threadId?: number | null;
}
export interface RuntimeLocal {
  id?: string | null;
  moved_paths: RuntimePathPart[][];
  name: string;
  rustType?: string | null;
  scopeId?: string | null;
  value: RuntimeValue;
}
export interface RuntimeScope {
  id: string;
  name: string;
  parentId: string | null;
  span: Span;
}
export interface Scope {
  active: boolean;
  frameId: string;
  id: string;
  parentId: string | null;
}
