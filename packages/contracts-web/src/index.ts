export type * from "./generated/language.js";
import type { Expression, Statement } from "./generated/language.js";

export type LetStatement = Extract<Statement, { kind: "let" }>;
export type AssignStatement = Extract<Statement, { kind: "assign" }>;
export type BlockStatement = Extract<Statement, { kind: "block" }>;
export type PrintStatement = Extract<Statement, { kind: "print" }>;
export type ExpressionStatement = Extract<Statement, { kind: "expression" }>;
export type ExpressionKind = Expression["kind"];
export type ExpressionOf<K extends ExpressionKind> = Extract<Expression, { kind: K }>;

export * from "./catalog.js";
export * from "./diagnostics.js";
export * from "./positions.js";
export * from "./backend.js";
