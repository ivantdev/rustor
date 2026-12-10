import { Ajv2020, type ErrorObject, type ValidateFunction } from "ajv/dist/2020.js";
import schema from "../generated/language.schema.json" with { type: "json" };
import type {
  BindingDeclaration,
  Block,
  Diagnostic,
  Expression,
  Identifier,
  LanguageResult,
  Program,
  ScopeId,
  Span,
  Statement,
  StringLiteral,
} from "./generated/language.js";
import { isValidSpan, spanContains } from "./positions.js";
import { LANGUAGE_LIMITS } from "./catalog.js";

export interface ContractViolation {
  readonly location: string;
  readonly problem: string;
}

export type ValidationResult<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly violations: readonly ContractViolation[] };

const ajv = new Ajv2020({ allErrors: true, strict: true });
ajv.addFormat("uint32", {
  type: "number",
  validate: (value: number) => Number.isInteger(value) && value >= 0 && value <= 0xffff_ffff,
});
ajv.addFormat("int32", {
  type: "number",
  validate: (value: number) => Number.isInteger(value) && value >= -0x8000_0000 && value <= 0x7fff_ffff,
});
const schemaValidator: ValidateFunction<LanguageResult> = ajv.compile<LanguageResult>(schema);

function schemaViolations(errors: readonly ErrorObject[] | null | undefined): ContractViolation[] {
  return (errors ?? []).map((error) => ({
    location: error.instancePath === "" ? "/" : error.instancePath,
    problem: error.message ?? error.keyword,
  }));
}

export function validateSchema(value: unknown): ValidationResult<LanguageResult> {
  if (schemaValidator(value)) {
    return { ok: true, value };
  }
  return { ok: false, violations: schemaViolations(schemaValidator.errors) };
}

export function validateLanguageResult(value: unknown, source: string): ValidationResult<LanguageResult> {
  const structural = validateSchema(value);
  if (!structural.ok) {
    return structural;
  }
  const result = structural.value;
  const violations: ContractViolation[] = [];
  if (result.outcome === "analysis") {
    violations.push(...diagnosticsViolations(result.diagnostics, source));
    const hasErrors = result.diagnostics.some((diagnostic) => diagnostic.severity === "error");
    if (hasErrors && result.ast !== null) {
      violations.push({ location: "ast", problem: "un análisis con errores no puede tener AST" });
    }
    if (!hasErrors && result.ast === null) {
      violations.push({ location: "ast", problem: "un análisis sin errores debe tener AST" });
    }
    if (result.ast !== null) {
      violations.push(...programViolations(result.ast, source));
    }
  } else if (result.maximum !== expectedMaximum(result.limit)) {
    violations.push({ location: "maximum", problem: `el máximo de ${result.limit} no coincide con limits.json` });
  }
  return violations.length === 0 ? { ok: true, value: result } : { ok: false, violations };
}

function expectedMaximum(limit: string): number {
  switch (limit) {
    case "source_bytes":
      return LANGUAGE_LIMITS.maxSourceBytes;
    case "ast_nodes":
      return LANGUAGE_LIMITS.maxAstNodes;
    default:
      return LANGUAGE_LIMITS.maxNestingDepth;
  }
}

export function diagnosticsViolations(diagnostics: readonly Diagnostic[], source: string): ContractViolation[] {
  const violations: ContractViolation[] = [];
  diagnostics.forEach((diagnostic, position) => {
    const location = `diagnostics[${position}]`;
    if (diagnostic.span !== null && !isValidSpan(source, diagnostic.span)) {
      violations.push({ location, problem: `span ${formatSpan(diagnostic.span)} inválido para la fuente` });
    }
    if (diagnostic.message.trim() === "") {
      violations.push({ location, problem: "mensaje vacío" });
    }
    diagnostic.related.forEach((related, relatedPosition) => {
      if (related.span !== null && !isValidSpan(source, related.span)) {
        violations.push({
          location: `${location}.related[${relatedPosition}]`,
          problem: `span ${formatSpan(related.span)} inválido para la fuente`,
        });
      }
    });
  });
  return violations;
}

export function programViolations(program: Program, source: string): ContractViolation[] {
  return new ProgramChecker(program, source).check();
}

function formatSpan(span: Span): string {
  return `${span.start}..${span.end}`;
}

function parseId(prefix: string, id: string): number | null {
  const match = new RegExp(`^${prefix}:(0|[1-9][0-9]*)$`).exec(id);
  return match?.[1] === undefined ? null : Number(match[1]);
}

export function isAsciiIdentifier(name: string): boolean {
  return /^[A-Za-z_][A-Za-z0-9_]*$/.test(name) && name !== "_";
}

class ProgramChecker {
  private readonly violations: ContractViolation[] = [];
  private nextNode = 0;
  private nextScope = 0;
  private declaredLets = 0;
  private readonly bindings = new Map<string, BindingDeclaration>();

  constructor(
    private readonly program: Program,
    private readonly source: string,
  ) {}

  check(): ContractViolation[] {
    const program = this.program;
    const whole: Span = { start: 0, end: this.source.length };
    if (program.span.start !== whole.start || program.span.end !== whole.end) {
      this.report("program", `el programa debe cubrir ${formatSpan(whole)}`);
    }
    this.node(program.id, program.span, whole, "program");
    this.checkBindingTable();
    this.checkScopeTable();
    const main = program.main;
    this.node(main.id, main.span, program.span, "main");
    this.spanInside(main.nameSpan, main.span, "main.nameSpan");
    this.block(main.body, main.span, null);
    if (this.nextScope !== program.scopes.length) {
      this.report("scopes", "la tabla de ámbitos no coincide con los bloques del AST");
    }
    if (this.declaredLets !== program.bindings.length) {
      this.report("bindings", "la tabla de bindings no coincide con las declaraciones `let`");
    }
    return this.violations;
  }

  private report(location: string, problem: string): void {
    this.violations.push({ location, problem });
  }

  private checkBindingTable(): void {
    this.program.bindings.forEach((binding, position) => {
      const location = `bindings[${position}]`;
      if (binding.id !== `binding:${position}`) {
        this.report(location, `se esperaba binding:${position}`);
      }
      if (!isAsciiIdentifier(binding.name)) {
        this.report(location, "nombre no ASCII o vacío");
      }
      if (!isValidSpan(this.source, binding.span)) {
        this.report(location, "span inválido");
      }
      this.bindings.set(binding.id, binding);
    });
  }

  private checkScopeTable(): void {
    this.program.scopes.forEach((scope, position) => {
      const location = `scopes[${position}]`;
      if (scope.id !== `scope:${position}`) {
        this.report(location, `se esperaba scope:${position}`);
      }
      const parent = scope.parentId === null ? null : parseId("scope", scope.parentId);
      const parentOk = scope.parentId === null ? position === 0 : parent !== null && position > 0 && parent < position;
      if (!parentOk) {
        this.report(location, "padre inválido");
      }
    });
  }

  private node(id: string, span: Span, parent: Span, location: string): void {
    const expected = `node:${this.nextNode}`;
    this.nextNode += 1;
    if (id !== expected) {
      this.report(location, `identidad ${id}; el preorden exige ${expected}`);
    }
    this.spanInside(span, parent, location);
  }

  private spanInside(span: Span, parent: Span, location: string): void {
    if (!isValidSpan(this.source, span)) {
      this.report(location, `span ${formatSpan(span)} inválido para la fuente`);
    } else if (!spanContains(parent, span)) {
      this.report(location, `span ${formatSpan(span)} fuera de su padre ${formatSpan(parent)}`);
    }
  }

  private block(block: Block, parent: Span, parentScope: ScopeId | null): void {
    this.node(block.id, block.span, parent, "block");
    const expectedScope = `scope:${this.nextScope}`;
    const scope = this.program.scopes[this.nextScope];
    this.nextScope += 1;
    if (block.scopeId !== expectedScope) {
      this.report("block", `ámbito ${block.scopeId}; se esperaba ${expectedScope}`);
    }
    if (scope === undefined) {
      this.report("block", `${expectedScope} no existe en la tabla`);
    } else if (
      scope.blockId !== block.id ||
      scope.span.start !== block.span.start ||
      scope.span.end !== block.span.end ||
      scope.parentId !== parentScope
    ) {
      this.report("block", `${expectedScope} no describe este bloque`);
    }
    for (const statement of block.statements) {
      this.statement(statement, block.span, block.scopeId);
    }
  }

  private statement(statement: Statement, parent: Span, scope: ScopeId): void {
    switch (statement.kind) {
      case "let":
        this.letStatement(statement, parent, scope);
        return;
      case "assign":
        this.node(statement.id, statement.span, parent, "assign");
        if (statement.target.kind === "binding") {
          this.identifier(statement.target, statement.span);
        } else {
          this.node(statement.target.id, statement.target.span, statement.span, "assign.target");
          this.identifier(statement.target.reference, statement.target.span);
        }
        this.expression(statement.value, statement.span);
        return;
      case "block":
        this.block(statement, parent, scope);
        return;
      case "print": {
        this.node(statement.id, statement.span, parent, "print");
        this.stringLiteral(statement.format, statement.span);
        const placeholders = statement.pieces.filter((piece) => piece.kind === "argument").length;
        if (placeholders !== (statement.argument === null ? 0 : 1)) {
          this.report("print", "los marcadores `{}` no coinciden con el argumento");
        }
        if (statement.argument !== null) {
          this.expression(statement.argument, statement.span);
        }
        return;
      }
      case "expression":
        this.node(statement.id, statement.span, parent, "expression_statement");
        if (statement.expression.kind !== "push_str") {
          this.report("expression_statement", "solo `push_str` es una instrucción de expresión");
        }
        this.expression(statement.expression, statement.span);
        return;
    }
  }

  private letStatement(node: Extract<Statement, { kind: "let" }>, parent: Span, scope: ScopeId): void {
    this.node(node.id, node.span, parent, "let");
    this.spanInside(node.nameSpan, node.span, "let.nameSpan");
    const expected = `binding:${this.declaredLets}`;
    this.declaredLets += 1;
    if (node.bindingId !== expected) {
      this.report("let", `binding ${node.bindingId}; se esperaba ${expected}`);
    }
    const binding = this.bindings.get(node.bindingId);
    if (binding === undefined) {
      this.report("let", `${node.bindingId} no existe en la tabla`);
    } else {
      const annotation = node.typeAnnotation?.type ?? null;
      const consistent =
        binding.name === node.name &&
        binding.mutable === node.mutable &&
        binding.declarationId === node.id &&
        binding.scopeId === scope &&
        binding.span.start === node.nameSpan.start &&
        binding.span.end === node.nameSpan.end &&
        (annotation === null || annotation === binding.type);
      if (!consistent) {
        this.report("let", `${node.bindingId} no coincide con su declaración`);
      }
    }
    if (node.typeAnnotation !== null) {
      this.node(node.typeAnnotation.id, node.typeAnnotation.span, node.span, "let.typeAnnotation");
    }
    this.expression(node.initializer, node.span);
  }

  private identifier(identifier: Identifier, parent: Span): void {
    this.node(identifier.id, identifier.span, parent, "identifier");
    if (!isAsciiIdentifier(identifier.name)) {
      this.report("identifier", `nombre \`${identifier.name}\` inválido`);
    }
    if (identifier.bindingId !== null) {
      const binding = this.bindings.get(identifier.bindingId);
      if (binding === undefined) {
        this.report("identifier", `${identifier.bindingId} no existe`);
      } else if (binding.name !== identifier.name) {
        this.report("identifier", `${identifier.bindingId} no se llama \`${identifier.name}\``);
      }
    }
  }

  private stringLiteral(literal: StringLiteral, parent: Span): void {
    this.node(literal.id, literal.span, parent, "string_literal");
  }

  private expression(expression: Expression, parent: Span): void {
    switch (expression.kind) {
      case "integer":
        this.node(expression.id, expression.span, parent, "integer");
        if (expression.value < 0) {
          this.report("integer", "los literales enteros del subconjunto no son negativos");
        }
        return;
      case "boolean":
        this.node(expression.id, expression.span, parent, "boolean");
        return;
      case "string_literal":
        this.stringLiteral(expression, parent);
        return;
      case "identifier":
        this.identifier(expression, parent);
        return;
      case "binary":
        this.node(expression.id, expression.span, parent, "binary");
        this.expression(expression.left, expression.span);
        this.expression(expression.right, expression.span);
        return;
      case "string_from":
        this.node(expression.id, expression.span, parent, "string_from");
        this.stringLiteral(expression.argument, expression.span);
        return;
      case "clone":
        this.node(expression.id, expression.span, parent, "clone");
        this.identifier(expression.receiver, expression.span);
        return;
      case "borrow":
        this.node(expression.id, expression.span, parent, "borrow");
        this.identifier(expression.target, expression.span);
        return;
      case "dereference":
        this.node(expression.id, expression.span, parent, "dereference");
        this.identifier(expression.reference, expression.span);
        return;
      case "push_str":
        this.node(expression.id, expression.span, parent, "push_str");
        this.identifier(expression.receiver, expression.span);
        this.stringLiteral(expression.argument, expression.span);
        return;
    }
  }
}
