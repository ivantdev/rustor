/* Generated from the provisional consumer schema. Replace at G1; do not edit. */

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
      kind: "declare";
      message: string;
      bindingId: string;
    }
  | {
      kind: "write";
      message: string;
      bindingId: string;
    }
  | {
      kind: "drop";
      message: string;
      bindingId: string;
    }
  | {
      kind: "copy";
      message: string;
      fromBindingId: string;
      toBindingId: string;
    }
  | {
      kind: "move";
      message: string;
      fromBindingId: string;
      toBindingId: string;
    }
  | {
      kind: "clone";
      message: string;
      fromBindingId: string;
      toBindingId: string;
      allocationId: string;
    }
  | {
      kind: "borrow_start";
      message: string;
      loanId: string;
      referenceBindingId: string;
      targetBindingId: string;
      mutable: boolean;
    }
  | {
      kind: "borrow_end";
      message: string;
      loanId: string;
    }
  | {
      kind: "free";
      message: string;
      allocationId: string;
    }
  | {
      kind: "print";
      message: string;
      text: string;
    };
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
      kind: "string";
      allocationId: string;
    }
  | {
      kind: "reference";
      targetBindingId: string;
      mutable: boolean;
      loanId: string;
    };

export interface Trace {
  contractVersion: "0.1";
  traceId: string;
  clientRevision: number;
  source: string;
  sourceSha256: string;
  executionKind: "didactic";
  grammarRevision: string;
  backendParserRevision: string;
  modelVersion: string;
  compiler: {
    version: string;
    edition: "2021";
    status: "accepted";
  };
  diagnostics: Diagnostic[];
  /**
   * @minItems 2
   * @maxItems 500
   */
  snapshots: [Snapshot, Snapshot, ...Snapshot[]];
}
export interface Diagnostic {
  origin: "antlr" | "syn" | "subset" | "rustc" | "model";
  severity: "error" | "warning" | "note";
  code: string | null;
  message: string;
  explanation: string | null;
  span: Span | null;
  related: {
    message: string;
    span: Span | null;
  }[];
}
export interface Span {
  start: number;
  end: number;
}
export interface Snapshot {
  index: number;
  span: Span | null;
  events: TraceEvent[];
  frames: {
    id: string;
    name: string;
  }[];
  scopes: {
    id: string;
    parentId: string | null;
    frameId: string;
    active: boolean;
  }[];
  bindings: Binding[];
  heap: Allocation[];
  loans: Loan[];
  stdout: string;
}
export interface Binding {
  id: string;
  name: string;
  type: "i32" | "bool" | "String" | "&i32" | "&bool" | "&String" | "&mut i32" | "&mut bool" | "&mut String";
  mutable: boolean;
  scopeId: string;
  state: "live" | "moved" | "dropped";
  value: Value | null;
}
export interface Allocation {
  id: string;
  kind: "string";
  state: "allocated" | "freed";
  ownerBindingId: string | null;
  content: string | null;
}
export interface Loan {
  id: string;
  referenceBindingId: string;
  targetBindingId: string;
  mutable: boolean;
  state: "active" | "ended";
}
