import {
  LANGUAGE_LIMITS,
  quoteSource,
  subsetDiagnostic,
  type BindingDeclaration,
  type Block,
  type Diagnostic,
  type Expression,
  type Identifier,
  type Program,
  type ScopeDeclaration,
  type Span,
  type Statement,
  type TypeName,
} from "@rustor/contracts-web";
import { LimitExceededError } from "./limits.js";
import { isReference, referenceTo, referent } from "./types.js";

type UseContext = "let_initializer" | "assign_value" | "operand" | "print_argument" | "statement";

/** Misma segunda pasada que `finalize.rs`: identidades, ámbitos, nombres, tipos y reglas dependientes de tipos. */
export class Finalizer {
  private nextNode = 0;
  private readonly scopes: ScopeDeclaration[] = [];
  private readonly bindings: BindingDeclaration[] = [];
  private readonly visible: Array<Array<[string, string]>> = [];
  private readonly declaredNames = new Set<string>();
  private readonly diagnostics: Diagnostic[] = [];

  constructor(private readonly source: string) {}

  finalize(program: Program): Diagnostic[] {
    program.id = this.nodeId();
    program.main.id = this.nodeId();
    this.block(program.main.body, null);
    if (this.nextNode > LANGUAGE_LIMITS.maxAstNodes) {
      throw new LimitExceededError("ast_nodes", LANGUAGE_LIMITS.maxAstNodes);
    }
    program.scopes = this.scopes;
    program.bindings = this.bindings;
    return this.diagnostics;
  }

  private nodeId(): string {
    const id = `node:${this.nextNode}`;
    this.nextNode += 1;
    return id;
  }

  private report(code: string, span: Span, argument: string | null = null): void {
    this.diagnostics.push(subsetDiagnostic(code, span, argument));
  }

  private block(block: Block, parent: string | null): void {
    block.id = this.nodeId();
    const scopeId = `scope:${this.scopes.length}`;
    block.scopeId = scopeId;
    this.scopes.push({ id: scopeId, parentId: parent, blockId: block.id, span: block.span });
    this.visible.push([]);
    for (const statement of block.statements) {
      this.statement(statement, scopeId);
    }
    this.visible.pop();
  }

  private statement(statement: Statement, scopeId: string): void {
    switch (statement.kind) {
      case "let": {
        statement.id = this.nodeId();
        if (statement.typeAnnotation !== null) {
          statement.typeAnnotation.id = this.nodeId();
        }
        const inferred = this.expression(statement.initializer, "let_initializer");
        const valueType = statement.typeAnnotation?.type ?? inferred;
        if (this.declaredNames.has(statement.name)) {
          this.report("duplicate_binding", statement.nameSpan, statement.name);
        }
        this.declaredNames.add(statement.name);
        const bindingId = `binding:${this.bindings.length}`;
        statement.bindingId = bindingId;
        this.bindings.push({
          id: bindingId,
          name: statement.name,
          mutable: statement.mutable,
          type: valueType,
          scopeId,
          declarationId: statement.id,
          span: statement.nameSpan,
        });
        this.visible.at(-1)?.push([statement.name, bindingId]);
        return;
      }
      case "assign": {
        statement.id = this.nodeId();
        const target = statement.target;
        if (target.kind === "binding") {
          const targetType = this.resolve(target);
          if (targetType !== null && isReference(targetType)) {
            this.report("unsupported_reference_reassign", target.span, target.name);
          }
        } else {
          target.id = this.nodeId();
          const referenceType = this.resolve(target.reference);
          if (referenceType === "&mut bool" || referenceType === "&mut String") {
            this.report("unsupported_dereference_write", target.span);
          }
        }
        this.expression(statement.value, "assign_value");
        return;
      }
      case "block":
        this.block(statement, scopeId);
        return;
      case "print":
        statement.id = this.nodeId();
        statement.format.id = this.nodeId();
        if (statement.argument !== null) {
          this.expression(statement.argument, "print_argument");
        }
        return;
      case "expression":
        statement.id = this.nodeId();
        this.expression(statement.expression, "statement");
        return;
    }
  }

  private resolve(identifier: Identifier): TypeName | null {
    identifier.id = this.nodeId();
    let bindingId: string | null = null;
    for (let frame = this.visible.length - 1; frame >= 0 && bindingId === null; frame -= 1) {
      const entries = this.visible[frame] ?? [];
      for (let position = entries.length - 1; position >= 0; position -= 1) {
        const entry = entries[position];
        if (entry !== undefined && entry[0] === identifier.name) {
          bindingId = entry[1];
          break;
        }
      }
    }
    identifier.bindingId = bindingId;
    if (bindingId === null) {
      return null;
    }
    const binding = this.bindings[Number(bindingId.slice("binding:".length))];
    return binding?.type ?? null;
  }

  private expression(expression: Expression, context: UseContext): TypeName | null {
    switch (expression.kind) {
      case "integer":
        expression.id = this.nodeId();
        return "i32";
      case "boolean":
        expression.id = this.nodeId();
        return "bool";
      case "string_literal":
        expression.id = this.nodeId();
        return null;
      case "identifier": {
        const valueType = this.resolve(expression);
        const copiesReference = context === "let_initializer" || context === "assign_value" || context === "operand";
        if (copiesReference && valueType !== null && isReference(valueType)) {
          this.report("unsupported_reference_use", expression.span, expression.name);
          return null;
        }
        return valueType;
      }
      case "binary": {
        expression.id = this.nodeId();
        const left = this.expression(expression.left, "operand");
        const right = this.expression(expression.right, "operand");
        if (left === "String" || right === "String") {
          this.report("unsupported_operand_type", expression.span);
          return null;
        }
        return left === "i32" && right === "i32" ? "i32" : null;
      }
      case "string_from":
        expression.id = this.nodeId();
        expression.argument.id = this.nodeId();
        return "String";
      case "clone": {
        expression.id = this.nodeId();
        const receiver = this.resolve(expression.receiver);
        if (receiver === "String") {
          return "String";
        }
        if (receiver !== null) {
          this.report("unsupported_clone_receiver", expression.span);
        }
        return null;
      }
      case "borrow": {
        expression.id = this.nodeId();
        const target = this.resolve(expression.target);
        if (target === null) {
          return null;
        }
        if (isReference(target)) {
          this.report("unsupported_reference_chain", expression.span);
          return null;
        }
        return referenceTo(target, expression.mutable);
      }
      case "dereference": {
        expression.id = this.nodeId();
        const reference = this.resolve(expression.reference);
        if (reference === null) {
          return null;
        }
        const pointee = referent(reference);
        if (pointee === "String") {
          this.report("unsupported_dereference", expression.span, quoteSource(this.text(expression.span)));
          return null;
        }
        return pointee;
      }
      case "push_str": {
        expression.id = this.nodeId();
        const receiver = this.resolve(expression.receiver);
        expression.argument.id = this.nodeId();
        if (receiver !== null && isReference(receiver)) {
          this.report("unsupported_method_receiver", expression.span);
        }
        return null;
      }
    }
  }

  private text(span: Span): string {
    return this.source.slice(span.start, span.end);
  }
}
