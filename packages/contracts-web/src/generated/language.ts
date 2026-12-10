/* eslint-disable */
/**
 * Generado por scripts/generate-types.mjs desde generated/language.schema.json.
 * No editar a mano: el origen es crates/contracts.
 */

/**
 * Salida completa de un adaptador: análisis del programa o agotamiento de un presupuesto.
 */
export type LanguageResult =
  | {
      ast: Program | null;
      diagnostics: Diagnostic[];
      outcome: "analysis";
    }
  | {
      limit: LimitKind;
      maximum: number;
      outcome: "limit_exceeded";
    };
/**
 * Identidad opaca de un nodo del AST, asignada en preorden.
 */
export type NodeId = string;
/**
 * Identidad opaca de un binding, asignada en orden de declaración.
 */
export type BindingId = string;
/**
 * Identidad opaca de un ámbito léxico, asignada en preorden de bloques.
 */
export type ScopeId = string;
export type TypeName =
  | "i32"
  | "bool"
  | "String"
  | "&i32"
  | "&bool"
  | "&String"
  | "&mut i32"
  | "&mut bool"
  | "&mut String";
export type Statement =
  | {
      bindingId: BindingId;
      id: NodeId;
      initializer: Expression;
      kind: "let";
      mutable: boolean;
      name: string;
      nameSpan: Span;
      span: Span;
      typeAnnotation: TypeAnnotation | null;
    }
  | {
      id: NodeId;
      kind: "assign";
      span: Span;
      target: AssignTarget;
      value: Expression;
    }
  | {
      id: NodeId;
      kind: "block";
      scopeId: ScopeId;
      span: Span;
      statements: Statement[];
    }
  | {
      argument: Expression | null;
      format: StringLiteral;
      id: NodeId;
      kind: "print";
      pieces: PrintPiece[];
      span: Span;
    }
  | {
      expression: Expression;
      id: NodeId;
      kind: "expression";
      span: Span;
    };
export type Expression =
  | {
      id: NodeId;
      kind: "integer";
      span: Span;
      value: number;
    }
  | {
      id: NodeId;
      kind: "boolean";
      span: Span;
      value: boolean;
    }
  | {
      id: NodeId;
      kind: "string_literal";
      span: Span;
      value: string;
    }
  | {
      bindingId: BindingId | null;
      id: NodeId;
      kind: "identifier";
      name: string;
      span: Span;
    }
  | {
      id: NodeId;
      kind: "binary";
      left: Expression;
      operator: BinaryOperator;
      right: Expression;
      span: Span;
    }
  | {
      argument: StringLiteral;
      id: NodeId;
      kind: "string_from";
      span: Span;
    }
  | {
      id: NodeId;
      kind: "clone";
      receiver: Identifier;
      span: Span;
    }
  | {
      id: NodeId;
      kind: "borrow";
      mutable: boolean;
      span: Span;
      target: Identifier;
    }
  | {
      id: NodeId;
      kind: "dereference";
      reference: Identifier;
      span: Span;
    }
  | {
      argument: StringLiteral;
      id: NodeId;
      kind: "push_str";
      receiver: Identifier;
      span: Span;
    };
export type BinaryOperator = "+" | "-" | "*";
export type AssignTarget =
  | {
      bindingId: BindingId | null;
      id: NodeId;
      kind: "binding";
      name: string;
      span: Span;
    }
  | {
      id: NodeId;
      kind: "dereference";
      reference: Identifier;
      span: Span;
    };
export type PrintPiece =
  | {
      kind: "text";
      value: string;
    }
  | {
      kind: "argument";
    };
export type DiagnosticOrigin = "antlr" | "syn" | "subset" | "rustc" | "model";
export type Severity = "error" | "warning" | "note";
export type LimitKind = "source_bytes" | "nesting_depth" | "ast_nodes";

export interface Program {
  bindings: BindingDeclaration[];
  id: NodeId;
  main: MainFunction;
  scopes: ScopeDeclaration[];
  span: Span;
}
export interface BindingDeclaration {
  declarationId: NodeId;
  id: BindingId;
  mutable: boolean;
  name: string;
  scopeId: ScopeId;
  span: Span;
  type: TypeName | null;
}
/**
 * Intervalo semiabierto `[start, end)` en unidades de código UTF-16 sobre la fuente original.
 */
export interface Span {
  end: number;
  start: number;
}
export interface MainFunction {
  body: Block;
  id: NodeId;
  nameSpan: Span;
  span: Span;
}
export interface Block {
  id: NodeId;
  scopeId: ScopeId;
  span: Span;
  statements: Statement[];
}
export interface StringLiteral {
  id: NodeId;
  span: Span;
  value: string;
}
export interface Identifier {
  bindingId: BindingId | null;
  id: NodeId;
  name: string;
  span: Span;
}
export interface TypeAnnotation {
  id: NodeId;
  span: Span;
  type: TypeName;
}
export interface ScopeDeclaration {
  blockId: NodeId;
  id: ScopeId;
  parentId: ScopeId | null;
  span: Span;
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
