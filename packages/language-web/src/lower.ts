/**
 * Visitor ANTLR que convierte el árbol de la gramática al AST normalizado del contrato, con las mismas
 * reglas que `crates/language/src/lower.rs`:
 * 1. una construcción que nunca forma parte del subconjunto se rechaza sin descender en ella;
 * 2. una construcción admitida en otra posición se rechaza según el contexto;
 * 3. una construcción admitida se baja y se analizan todos sus hijos.
 * Las profundidades (`enter`) coinciden llamada por llamada con el adaptador Rust.
 */
import { ParserRuleContext, Token, type TerminalNode } from "antlr4";
import {
  quoteSource,
  subsetDiagnostic,
  type AssignTarget,
  type Block,
  type Diagnostic,
  type Expression,
  type Identifier,
  type MainFunction,
  type PrintPiece,
  type Program,
  type Span,
  type Statement,
  type StringLiteral,
  type TypeAnnotation,
  type TypeName,
} from "@rustor/contracts-web";
import RustParser, {
  ArithmeticOrLogicalExpressionContext,
  ArrayExpressionContext,
  AssignmentExpressionContext,
  AttributedExpressionContext,
  AwaitExpressionContext,
  BlockExpressionContext,
  BorrowExpressionContext,
  BreakExpressionContext,
  CallExpressionContext,
  ClosureExpression_Context,
  ComparisonExpressionContext,
  CompoundAssignmentExpressionContext,
  ContinueExpressionContext,
  DereferenceExpressionContext,
  EnumerationVariantExpression_Context,
  ErrorPropagationExpressionContext,
  ExpressionContext,
  ExpressionStatementContext,
  ExpressionWithBlockContext,
  ExpressionWithBlock_Context,
  FieldExpressionContext,
  Function_Context,
  GroupedExpressionContext,
  IndexExpressionContext,
  ItemContext,
  LazyBooleanExpressionContext,
  LetStatementContext,
  LiteralExpression_Context,
  MacroInvocationAsExpressionContext,
  MacroInvocationContext,
  MacroInvocationSemiContext,
  MethodCallExpressionContext,
  NegationExpressionContext,
  OuterAttributeContext,
  PathExpression_Context,
  PathExpressionContext,
  PathInExpressionContext,
  RangeExpressionContext,
  ReturnExpressionContext,
  StatementsContext,
  StructExpression_Context,
  TupleExpressionContext,
  TupleIndexingExpressionContext,
  TypeCastExpressionContext,
  TypeNoBoundsContext,
  TypePathContext,
  Type_Context,
  InnerAttributeContext,
  CrateContext,
  IdentifierContext,
  SimplePathContext,
} from "./generated/RustParser.js";
import RustParserVisitor from "./generated/RustParserVisitor.js";
import { parsePrintFormat, placeholderCount } from "./format.js";
import { enter } from "./limits.js";
import { decodeInteger, decodeString } from "./literals.js";
import { CodePointIndex, coverSpans } from "./positions.js";

const PLACEHOLDER_NODE = "node:0";
const PLACEHOLDER_SCOPE = "scope:0";
const PLACEHOLDER_BINDING = "binding:0";

const PROGRAM_DEPTH = 1;
const MAIN_DEPTH = 2;
const BODY_DEPTH = 3;

const PATH_KEYWORDS = new Set(["self", "Self", "super", "crate"]);

type ValueContext = "let_initializer" | "assign_value" | "operand" | "print_argument";

/** Expresión de origen: un contexto de expresión o una expresión con bloque usada como instrucción. */
type SourceExpression = ExpressionContext | ExpressionWithBlockContext;

/** Operandos de una asignación reasociada a la derecha, como la construye syn. */
interface AssignParts {
  readonly target: SourceExpression;
  readonly value: AssignValue;
}

type AssignValue =
  | { readonly kind: "expression"; readonly expression: SourceExpression }
  | { readonly kind: "chain"; readonly span: Span };

type Classified =
  | { readonly kind: "integer"; readonly value: number }
  | { readonly kind: "boolean"; readonly value: boolean }
  | { readonly kind: "string_literal" }
  | { readonly kind: "identifier"; readonly name: IdentifierToken }
  | { readonly kind: "binary"; readonly operator: "+" | "-" | "*"; readonly left: ExpressionContext; readonly right: ExpressionContext }
  | { readonly kind: "string_from"; readonly argument: ExpressionContext }
  | { readonly kind: "clone"; readonly receiver: ExpressionContext }
  | { readonly kind: "push_str"; readonly receiver: ExpressionContext; readonly argument: ExpressionContext }
  | { readonly kind: "borrow"; readonly mutable: boolean; readonly operand: BorrowOperand }
  | { readonly kind: "dereference"; readonly operand: ExpressionContext }
  | { readonly kind: "assign"; readonly parts: AssignParts }
  | { readonly kind: "block"; readonly block: BlockExpressionContext }
  | { readonly kind: "print"; readonly invocation: MacroCall }
  | { readonly kind: "unsupported"; readonly code: string; readonly argument: string | null };

/** `&&x` es un único token en ANTLR y dos referencias anidadas en syn. */
type BorrowOperand = { readonly kind: "expression"; readonly expression: ExpressionContext } | { readonly kind: "nested_reference" };

interface IdentifierToken {
  readonly text: string;
  readonly span: Span;
}

/** Invocación de macro, venga de una instrucción con `;` o de una expresión. */
interface MacroCall {
  readonly context: ParserRuleContext;
  readonly path: SimplePathContext;
  readonly delimiter: "paren" | "bracket" | "brace";
  readonly open: Token;
  readonly close: Token;
}

/** Analiza la expresión del argumento de `println!` a partir de su texto exacto. */
export type ArgumentParser = (text: string) => ExpressionContext | null;

export class Lowerer extends RustParserVisitor<Classified> {
  readonly diagnostics: Diagnostic[] = [];
  private codePointOffset = 0;

  constructor(
    private readonly index: CodePointIndex,
    private readonly tokens: readonly Token[],
    private readonly parseArgument: ArgumentParser,
  ) {
    super();
  }

  lowerCrate(crate: CrateContext): Program | null {
    enter(PROGRAM_DEPTH);
    for (const attribute of crate.innerAttribute_list()) {
      this.reportAttribute(attribute);
    }
    let main: MainFunction | null = null;
    for (const item of crate.item_list()) {
      const fn = item.visItem()?.function_();
      if (main === null && fn !== undefined && fn !== null && fn.identifier().getText() === "main" && fn.blockExpression() !== null) {
        main = this.lowerMain(item, fn);
      } else {
        this.report("unsupported_item", this.spanOf(item));
      }
    }
    if (main === null) {
      this.report("missing_main", null);
      return null;
    }
    return {
      id: PLACEHOLDER_NODE,
      span: { start: 0, end: this.index.source.length },
      scopes: [],
      bindings: [],
      main,
    };
  }

  private lowerMain(item: ItemContext, fn: Function_Context): MainFunction {
    enter(MAIN_DEPTH);
    for (const attribute of item.outerAttribute_list()) {
      this.reportAttribute(attribute);
    }
    const qualifiers = fn.functionQualifiers();
    const plain =
      item.visItem().visibility() === null &&
      qualifiers.getChildCount() === 0 &&
      fn.genericParams() === null &&
      fn.functionParameters() === null &&
      fn.functionReturnType() === null &&
      fn.whereClause() === null;
    const nameSpan = this.spanOf(fn.identifier());
    if (!plain) {
      this.report("unsupported_main_signature", nameSpan);
    }
    const body = this.lowerBlock(fn.blockExpression(), BODY_DEPTH);
    return { id: PLACEHOLDER_NODE, span: this.spanOf(item), nameSpan, body };
  }

  private lowerBlock(block: BlockExpressionContext, depth: number): Block {
    enter(depth);
    for (const attribute of block.innerAttribute_list()) {
      this.reportAttribute(attribute);
    }
    const statements = this.lowerStatements(block.statements(), depth + 1);
    return { id: PLACEHOLDER_NODE, span: this.spanOf(block), scopeId: PLACEHOLDER_SCOPE, statements };
  }

  private lowerStatements(statements: StatementsContext | null, depth: number): Statement[] {
    const lowered: Statement[] = [];
    if (statements === null) {
      return lowered;
    }
    const push = (statement: Statement | null): void => {
      if (statement !== null) {
        lowered.push(statement);
      }
    };
    for (const statement of statements.statement_list()) {
      if (statement.SEMI() !== null) {
        continue;
      }
      const item = statement.item();
      if (item !== null) {
        const invocation = item.macroItem()?.macroInvocationSemi() ?? null;
        if (invocation !== null) {
          push(this.lowerStatementMacro(this.macroCallOfStatement(invocation), item.outerAttribute_list(), this.tokenSpan(invocation.SEMI()), depth));
        } else {
          this.report("unsupported_item", this.spanOf(item));
        }
        continue;
      }
      const letStatement = statement.letStatement();
      if (letStatement !== null) {
        push(this.lowerLet(letStatement, depth));
        continue;
      }
      const expressionStatement = statement.expressionStatement();
      if (expressionStatement !== null) {
        push(this.lowerExpressionStatementContext(expressionStatement, depth));
        continue;
      }
      const invocation = statement.macroInvocationSemi();
      if (invocation !== null) {
        push(this.lowerStatementMacro(this.macroCallOfStatement(invocation), [], this.tokenSpan(invocation.SEMI()), depth));
      }
    }
    const tail = statements.expression();
    if (tail !== null) {
      const { attributes, inner } = peelAttributes(tail);
      if (inner instanceof MacroInvocationAsExpressionContext) {
        push(this.lowerStatementMacro(this.macroCallOfExpression(inner.macroInvocation()), attributes, null, depth));
      } else {
        push(this.lowerExpressionStatement(tail, null, true, depth));
      }
    }
    return lowered;
  }

  private lowerExpressionStatementContext(statement: ExpressionStatementContext, depth: number): Statement | null {
    const expression: SourceExpression = statement.expression() ?? statement.expressionWithBlock();
    return this.lowerExpressionStatement(expression, this.tokenSpan(statement.SEMI()), false, depth);
  }

  private lowerStatementMacro(call: MacroCall, attributes: readonly OuterAttributeContext[], semi: Span | null, depth: number): Statement | null {
    enter(depth);
    for (const attribute of attributes) {
      this.reportAttribute(attribute);
    }
    const macroSpan = this.macroSpan(call);
    const span = semi === null ? macroSpan : coverSpans(macroSpan, semi);
    return this.lowerMacroStatement(call, span, depth);
  }

  private lowerLet(statement: LetStatementContext, depth: number): Statement | null {
    enter(depth);
    for (const attribute of statement.outerAttribute_list()) {
      this.reportAttribute(attribute);
    }
    const span = this.spanOf(statement);
    const pattern = statement.patternNoTopAlt();
    const identifierPattern = pattern.patternWithoutRange()?.identifierPattern() ?? null;
    let binding: { name: string; nameSpan: Span; mutable: boolean } | null = null;
    if (identifierPattern !== null && identifierPattern.KW_REF() === null && identifierPattern.AT() === null) {
      const name = identifierPattern.identifier();
      const nameSpan = this.spanOf(name);
      this.checkIdentifier(name.getText(), nameSpan);
      binding = { name: name.getText(), nameSpan, mutable: identifierPattern.KW_MUT() !== null };
    } else {
      this.report("unsupported_pattern", this.spanOf(pattern));
    }
    const annotated = statement.type_();
    const typeAnnotation = annotated === null ? undefined : this.lowerType(annotated, depth + 1);
    let initializer: Expression | null = null;
    const value = statement.expression();
    if (value === null) {
      this.report("deferred_initialization", span);
    } else if (statement.KW_ELSE() !== null) {
      this.report("unsupported_let_else", span);
    } else {
      initializer = this.lowerValue(value, "let_initializer", depth + 1);
    }
    if (binding === null || initializer === null || typeAnnotation === null) {
      return null;
    }
    return {
      kind: "let",
      id: PLACEHOLDER_NODE,
      span,
      bindingId: PLACEHOLDER_BINDING,
      name: binding.name,
      nameSpan: binding.nameSpan,
      mutable: binding.mutable,
      typeAnnotation: typeAnnotation ?? null,
      initializer,
    };
  }

  private lowerType(annotated: Type_Context, depth: number): TypeAnnotation | null {
    enter(depth);
    const span = this.spanOf(annotated);
    const typeName = simpleTypeName(annotated);
    if (typeName === null) {
      this.report("unsupported_type", span, this.quote(span));
      return null;
    }
    return { id: PLACEHOLDER_NODE, span, type: typeName };
  }

  private lowerExpressionStatement(expression: SourceExpression, semi: Span | null, isTail: boolean, depth: number): Statement | null {
    enter(depth);
    const { inner, span: outerSpan } = this.stripParentheses(expression);
    const span = semi === null ? outerSpan : coverSpans(outerSpan, semi);
    const classified = this.classify(inner);
    switch (classified.kind) {
      case "unsupported":
        this.report(classified.code, outerSpan, classified.argument);
        return null;
      case "assign":
        return this.lowerAssign(classified.parts, span, depth);
      case "block":
        return { kind: "block", ...this.lowerBlock(classified.block, depth) };
      case "print":
        return this.lowerMacroStatement(classified.invocation, span, depth);
      case "push_str": {
        const push = this.lowerPushStr(classified.receiver, classified.argument, outerSpan, depth + 1);
        return push === null ? null : { kind: "expression", id: PLACEHOLDER_NODE, span, expression: push };
      }
      default:
        this.report(isTail ? "unsupported_tail_expression" : "unsupported_expression_statement", outerSpan);
        return null;
    }
  }

  private lowerMacroStatement(call: MacroCall, span: Span, depth: number): Statement | null {
    const rejection = this.classifyMacro(call);
    if (rejection !== null) {
      this.report(rejection.code, this.macroSpan(call), rejection.argument);
      return null;
    }
    return this.lowerPrint(call, span, depth);
  }

  private lowerPrint(call: MacroCall, span: Span, depth: number): Statement | null {
    const macroSpan = this.macroSpan(call);
    const split = this.splitPrintArguments(call);
    if (split === null) {
      this.report("unsupported_print_format", macroSpan);
      return null;
    }
    const { literal, argument } = split;
    if (literal.type !== RustParser.STRING_LITERAL && literal.type !== RustParser.RAW_STRING_LITERAL) {
      this.report("unsupported_print_format", macroSpan);
      return null;
    }
    const formatSpan = this.tokenSpanOf(literal);
    const formatValue = decodeString(this.index.text(formatSpan));
    if (formatValue === null) {
      this.reportInvalidString(formatSpan);
      return null;
    }
    const pieces: PrintPiece[] | null = parsePrintFormat(formatValue);
    if (pieces === null || placeholderCount(pieces) !== (argument === null ? 0 : 1)) {
      this.report("unsupported_print_format", macroSpan);
      return null;
    }
    enter(depth + 1);
    const format: StringLiteral = { id: PLACEHOLDER_NODE, span: formatSpan, value: formatValue };
    let lowered: Expression | null = null;
    if (argument !== null) {
      const previousOffset = this.codePointOffset;
      this.codePointOffset = argument.offset;
      try {
        lowered = this.lowerValue(argument.expression, "print_argument", depth + 1);
      } finally {
        this.codePointOffset = previousOffset;
      }
      if (lowered === null) {
        return null;
      }
    }
    return { kind: "print", id: PLACEHOLDER_NODE, span, format, pieces, argument: lowered };
  }

  /** Igual que `split_print_arguments`: literal, `,` opcional, una expresión y `,` final opcional. */
  private splitPrintArguments(call: MacroCall): { literal: Token; argument: { expression: ExpressionContext; offset: number } | null } | null {
    const inner = this.tokens.filter(
      (token) => token.channel === Token.DEFAULT_CHANNEL && token.start > call.open.stop && token.stop < call.close.start,
    );
    const literal = inner[0];
    if (literal === undefined || !LITERAL_TOKENS.has(literal.type)) {
      return null;
    }
    if (inner.length === 1) {
      return { literal, argument: null };
    }
    if (inner[1]?.type !== RustParser.COMMA) {
      return null;
    }
    let rest = inner.slice(2);
    if (rest.length === 0) {
      return { literal, argument: null };
    }
    if (rest.at(-1)?.type === RustParser.COMMA) {
      rest = rest.slice(0, -1);
    }
    const first = rest[0];
    const last = rest.at(-1);
    if (first === undefined || last === undefined) {
      return null;
    }
    const text = this.index.source.slice(this.index.utf16(first.start), this.index.utf16(last.stop + 1));
    const expression = this.parseArgument(text);
    if (expression === null) {
      return null;
    }
    return { literal, argument: { expression, offset: first.start } };
  }

  private lowerAssign(parts: AssignParts, span: Span, depth: number): Statement | null {
    const target = this.lowerAssignTarget(parts.target, depth + 1);
    let value: Expression | null;
    if (parts.value.kind === "chain") {
      enter(depth + 1);
      this.report("unsupported_expression", parts.value.span, "asignación como valor");
      value = null;
    } else {
      value = this.lowerValue(parts.value.expression, "assign_value", depth + 1);
    }
    if (target === null || value === null) {
      return null;
    }
    return { kind: "assign", id: PLACEHOLDER_NODE, span, target, value };
  }

  private lowerAssignTarget(target: SourceExpression, depth: number): AssignTarget | null {
    enter(depth);
    const { inner, span: outerSpan } = this.stripParentheses(target);
    if (inner instanceof PathExpression_Context) {
      const name = singleIdentifier(inner.pathExpression(), this);
      if (name !== null) {
        return { kind: "binding", ...this.identifier(name, outerSpan) };
      }
    } else if (inner instanceof DereferenceExpressionContext) {
      const { inner: operand, span: operandSpan } = this.stripParentheses(inner.expression());
      if (operand instanceof PathExpression_Context) {
        const name = singleIdentifier(operand.pathExpression(), this);
        if (name !== null) {
          enter(depth + 1);
          const reference = this.identifier(name, operandSpan);
          return { kind: "dereference", id: PLACEHOLDER_NODE, span: outerSpan, reference };
        }
      }
    }
    this.report("unsupported_assignment_target", outerSpan, this.quote(outerSpan));
    return null;
  }

  private lowerValue(expression: ExpressionContext, context: ValueContext, depth: number): Expression | null {
    enter(depth);
    const { inner, span } = this.stripParentheses(expression);
    const classified = this.classify(inner);
    if (classified.kind === "unsupported") {
      this.report(classified.code, span, classified.argument);
      return null;
    }
    const rejection = this.inadmissible(classified, context, span);
    if (rejection !== null) {
      this.report(rejection.code, span, rejection.argument);
      return null;
    }
    switch (classified.kind) {
      case "integer":
        return { kind: "integer", id: PLACEHOLDER_NODE, span, value: classified.value };
      case "boolean":
        return { kind: "boolean", id: PLACEHOLDER_NODE, span, value: classified.value };
      case "identifier":
        return { kind: "identifier", ...this.identifier(classified.name, span) };
      case "binary": {
        const left = this.lowerValue(classified.left, "operand", depth + 1);
        const right = this.lowerValue(classified.right, "operand", depth + 1);
        if (left === null || right === null) {
          return null;
        }
        return { kind: "binary", id: PLACEHOLDER_NODE, span, operator: classified.operator, left, right };
      }
      case "string_from": {
        const argument = this.lowerStringArgument(classified.argument, depth + 1);
        return argument === null ? null : { kind: "string_from", id: PLACEHOLDER_NODE, span, argument };
      }
      case "clone": {
        const receiver = this.lowerReceiver(classified.receiver, depth + 1);
        return receiver === null ? null : { kind: "clone", id: PLACEHOLDER_NODE, span, receiver };
      }
      case "borrow":
        return this.lowerBorrow(classified.mutable, classified.operand, span, depth);
      case "dereference": {
        const { inner: operand, span: operandSpan } = this.stripParentheses(classified.operand);
        const name = operand instanceof PathExpression_Context ? singleIdentifier(operand.pathExpression(), this) : null;
        if (name === null) {
          this.report("unsupported_dereference", span, this.quote(span));
          return null;
        }
        enter(depth + 1);
        return { kind: "dereference", id: PLACEHOLDER_NODE, span, reference: this.identifier(name, operandSpan) };
      }
      default:
        return null;
    }
  }

  private inadmissible(classified: Classified, context: ValueContext, span: Span): { code: string; argument: string | null } | null {
    let admitted: boolean;
    switch (classified.kind) {
      case "integer":
      case "boolean":
      case "identifier":
      case "binary":
      case "dereference":
        admitted = true;
        break;
      case "string_from":
      case "clone":
        admitted = context !== "print_argument";
        break;
      case "borrow":
        admitted = context === "let_initializer";
        break;
      default:
        admitted = false;
    }
    if (admitted) {
      return null;
    }
    if (context === "print_argument") {
      return { code: "unsupported_print_argument", argument: this.quote(span) };
    }
    const construct = (name: string): { code: string; argument: string } => ({ code: "unsupported_expression", argument: name });
    switch (classified.kind) {
      case "string_literal":
        return { code: "unsupported_string_literal", argument: null };
      case "borrow":
        return { code: "unsupported_borrow", argument: this.quote(span) };
      case "push_str":
        return construct("`.push_str(...)` como valor");
      case "assign":
        return construct("asignación como valor");
      case "block":
        return construct("bloque como valor");
      case "print":
        return construct("`println!` como valor");
      default:
        return null;
    }
  }

  private lowerBorrow(mutable: boolean, operand: BorrowOperand, span: Span, depth: number): Expression | null {
    if (operand.kind === "nested_reference") {
      this.report("unsupported_reference_chain", span);
      return null;
    }
    const { inner, span: operandSpan } = this.stripParentheses(operand.expression);
    if (inner instanceof BorrowExpressionContext) {
      this.report("unsupported_reference_chain", span);
      return null;
    }
    const name = inner instanceof PathExpression_Context ? singleIdentifier(inner.pathExpression(), this) : null;
    if (name === null) {
      this.report("unsupported_borrow", span, this.quote(span));
      return null;
    }
    enter(depth + 1);
    return { kind: "borrow", id: PLACEHOLDER_NODE, span, mutable, target: this.identifier(name, operandSpan) };
  }

  private lowerPushStr(receiver: ExpressionContext, argument: ExpressionContext, span: Span, depth: number): Expression | null {
    enter(depth);
    const lowered = this.lowerReceiver(receiver, depth + 1);
    const literal = this.lowerStringArgument(argument, depth + 1);
    if (lowered === null || literal === null) {
      return null;
    }
    return { kind: "push_str", id: PLACEHOLDER_NODE, span, receiver: lowered, argument: literal };
  }

  private lowerReceiver(receiver: ExpressionContext, depth: number): Identifier | null {
    enter(depth);
    const { inner, span } = this.stripParentheses(receiver);
    const name = inner instanceof PathExpression_Context ? singleIdentifier(inner.pathExpression(), this) : null;
    if (name === null) {
      this.report("unsupported_path", span, this.quote(span));
      return null;
    }
    return this.identifier(name, span);
  }

  private lowerStringArgument(argument: ExpressionContext, depth: number): StringLiteral | null {
    enter(depth);
    const { inner, span } = this.stripParentheses(argument);
    const literal = inner instanceof LiteralExpression_Context ? inner.literalExpression() : null;
    const token = literal?.STRING_LITERAL() ?? literal?.RAW_STRING_LITERAL() ?? null;
    if (token !== null) {
      const value = decodeString(this.index.text(this.tokenSpanOf(token.symbol)));
      if (value !== null) {
        return { id: PLACEHOLDER_NODE, span, value };
      }
      this.reportInvalidString(span);
      return null;
    }
    this.report("unsupported_string_argument", span, this.quote(span));
    return null;
  }

  private reportInvalidString(span: Span): void {
    this.report("unsupported_literal", span, "de cadena con escapes no válidos");
  }

  private identifier(name: IdentifierToken, span: Span): Identifier {
    this.checkIdentifier(name.text, name.span);
    return { id: PLACEHOLDER_NODE, span, name: name.text, bindingId: null };
  }

  private checkIdentifier(name: string, span: Span): void {
    if (name.startsWith("r#")) {
      this.report("raw_identifier", span, name);
    } else if (!/^[\x00-\x7f]*$/.test(name)) {
      this.report("non_ascii_identifier", span, name);
    }
  }

  /** Quita paréntesis y atributos externos, informando los atributos de cada capa; el rango cubre la capa externa. */
  private stripParentheses(expression: SourceExpression): { inner: SourceExpression; span: Span } {
    const span = this.spanOf(expression);
    let current: SourceExpression = expression;
    for (;;) {
      if (current instanceof GroupedExpressionContext) {
        for (const attribute of current.innerAttribute_list()) {
          this.reportAttribute(attribute);
        }
        current = current.expression();
      } else if (current instanceof AttributedExpressionContext) {
        for (const attribute of current.outerAttribute_list()) {
          this.reportAttribute(attribute);
        }
        current = current.expression();
      } else if (current instanceof ExpressionWithBlock_Context) {
        current = current.expressionWithBlock();
      } else if (current instanceof ExpressionWithBlockContext && current.expressionWithBlock() !== null) {
        for (const attribute of current.outerAttribute_list()) {
          this.reportAttribute(attribute);
        }
        current = current.expressionWithBlock();
      } else {
        return { inner: current, span };
      }
    }
  }

  private classify(expression: SourceExpression): Classified {
    if (expression instanceof ExpressionWithBlockContext) {
      return this.classifyWithBlock(expression);
    }
    return this.visit(expression);
  }

  private classifyWithBlock(expression: ExpressionWithBlockContext): Classified {
    const block = expression.blockExpression();
    if (block !== null) {
      return expression.loopLabel() !== null ? unsupportedConstruct("bloque etiquetado") : { kind: "block", block };
    }
    if (expression.asyncBlockExpression() !== null) {
      return unsupportedConstruct("`async`");
    }
    if (expression.unsafeBlockExpression() !== null) {
      return unsupportedConstruct("`unsafe`");
    }
    const loop = expression.loopExpression();
    if (loop !== null) {
      if (loop.iteratorLoopExpression() !== null) {
        return unsupportedConstruct("`for`");
      }
      if (loop.infiniteLoopExpression() !== null) {
        return unsupportedConstruct("`loop`");
      }
      return unsupportedConstruct("`while`");
    }
    if (expression.ifExpression() !== null || expression.ifLetExpression() !== null) {
      return unsupportedConstruct("`if`");
    }
    if (expression.matchExpression() !== null) {
      return unsupportedConstruct("`match`");
    }
    return unsupportedConstruct("desconocida");
  }

  override visitChildren(): Classified {
    return unsupportedConstruct("desconocida");
  }

  override visitAttributedExpression = (context: AttributedExpressionContext): Classified => this.classify(this.stripParentheses(context).inner);
  override visitGroupedExpression = (context: GroupedExpressionContext): Classified => this.classify(this.stripParentheses(context).inner);
  override visitExpressionWithBlock_ = (context: ExpressionWithBlock_Context): Classified => this.classify(this.stripParentheses(context).inner);

  override visitLiteralExpression_ = (context: LiteralExpression_Context): Classified => {
    const literal = context.literalExpression();
    const kind = (name: string): Classified => ({ kind: "unsupported", code: "unsupported_literal", argument: name });
    if (literal.KW_TRUE() !== null) {
      return { kind: "boolean", value: true };
    }
    if (literal.KW_FALSE() !== null) {
      return { kind: "boolean", value: false };
    }
    const span = this.spanOf(literal);
    const text = this.index.text(span);
    if (literal.INTEGER_LITERAL() !== null) {
      const decoded = decodeInteger(text);
      if (decoded.ok) {
        return { kind: "integer", value: decoded.value };
      }
      if (decoded.error === "out_of_range") {
        return { kind: "unsupported", code: "integer_out_of_range", argument: quoteSource(text) };
      }
      if (decoded.error === "suffix") {
        return kind(`enteros con sufijo \`${decoded.suffix}\``);
      }
      return kind("enteros mal formados");
    }
    if (literal.STRING_LITERAL() !== null || literal.RAW_STRING_LITERAL() !== null) {
      return decodeString(text) === null ? kind("de cadena con escapes no válidos") : { kind: "string_literal" };
    }
    if (literal.FLOAT_LITERAL() !== null) {
      return kind("de punto flotante");
    }
    if (literal.CHAR_LITERAL() !== null) {
      return kind("de carácter");
    }
    if (literal.BYTE_LITERAL() !== null) {
      return kind("de byte");
    }
    if (literal.BYTE_STRING_LITERAL() !== null || literal.RAW_BYTE_STRING_LITERAL() !== null) {
      return kind("de cadena de bytes");
    }
    return kind("no reconocidos");
  };

  override visitPathExpression_ = (context: PathExpression_Context): Classified => {
    const name = singleIdentifier(context.pathExpression(), this);
    if (name !== null) {
      return { kind: "identifier", name };
    }
    return { kind: "unsupported", code: "unsupported_path", argument: this.quote(this.spanOf(context)) };
  };

  override visitArithmeticOrLogicalExpression = (context: ArithmeticOrLogicalExpressionContext): Classified => {
    const left = context.expression(0);
    const right = context.expression(1);
    if (context.PLUS() !== null) {
      return { kind: "binary", operator: "+", left, right };
    }
    if (context.MINUS() !== null) {
      return { kind: "binary", operator: "-", left, right };
    }
    if (context.STAR() !== null) {
      return { kind: "binary", operator: "*", left, right };
    }
    return unsupportedOperator(this.operatorText(context));
  };

  override visitComparisonExpression = (context: ComparisonExpressionContext): Classified =>
    unsupportedOperator(this.index.text(this.spanOf(context.comparisonOperator())));

  override visitLazyBooleanExpression = (context: LazyBooleanExpressionContext): Classified =>
    unsupportedOperator(this.operatorText(context));

  override visitCompoundAssignmentExpression = (context: CompoundAssignmentExpressionContext): Classified =>
    unsupportedOperator(this.index.text(this.spanOf(context.compoundAssignOperator())));

  override visitNegationExpression = (context: NegationExpressionContext): Classified => unsupportedOperator(context.MINUS() !== null ? "-" : "!");

  override visitDereferenceExpression = (context: DereferenceExpressionContext): Classified => ({ kind: "dereference", operand: context.expression() });

  override visitBorrowExpression = (context: BorrowExpressionContext): Classified => {
    if (context.ANDAND() !== null) {
      return { kind: "borrow", mutable: false, operand: { kind: "nested_reference" } };
    }
    return { kind: "borrow", mutable: context.KW_MUT() !== null, operand: { kind: "expression", expression: context.expression() } };
  };

  override visitCallExpression = (context: CallExpressionContext): Classified => {
    const callee = context.expression();
    const path = callee instanceof PathExpression_Context ? callee.pathExpression().pathInExpression() : null;
    const isStringFrom = path !== null && isStringFromPath(path);
    return this.classifyCall(isStringFrom, context.callParams()?.expression_list() ?? [], context);
  };

  override visitStructExpression_ = (context: StructExpression_Context): Classified => {
    const structure = context.structExpression();
    const tuple = structure.structExprTuple();
    if (tuple !== null) {
      return this.classifyCall(isStringFromPath(tuple.pathInExpression()), tuple.expression_list(), context);
    }
    if (structure.structExprUnit() !== null) {
      return this.classifyPath(structure.structExprUnit().pathInExpression(), context);
    }
    return unsupportedConstruct("de estructura `Tipo { ... }`");
  };

  override visitEnumerationVariantExpression_ = (context: EnumerationVariantExpression_Context): Classified => {
    const variant = context.enumerationVariantExpression();
    const tuple = variant.enumExprTuple();
    if (tuple !== null) {
      return this.classifyCall(isStringFromPath(tuple.pathInExpression()), tuple.expression_list(), context);
    }
    if (variant.enumExprFieldless() !== null) {
      return this.classifyPath(variant.enumExprFieldless().pathInExpression(), context);
    }
    return unsupportedConstruct("de estructura `Tipo { ... }`");
  };

  override visitMethodCallExpression = (context: MethodCallExpressionContext): Classified => {
    const segment = context.pathExprSegment();
    const name = segment.pathIdentSegment().getText();
    let receiver: SourceExpression = context.expression();
    while (receiver instanceof GroupedExpressionContext) {
      receiver = receiver.expression();
    }
    const plain = segment.genericArgs() === null && receiver instanceof PathExpression_Context;
    const argumentsList = context.callParams()?.expression_list() ?? [];
    if (name === "clone" && plain && argumentsList.length === 0) {
      return { kind: "clone", receiver: context.expression() };
    }
    const argument = argumentsList[0];
    if (name === "push_str" && plain && argumentsList.length === 1 && argument !== undefined) {
      return { kind: "push_str", receiver: context.expression(), argument };
    }
    return { kind: "unsupported", code: "unsupported_method", argument: name };
  };

  override visitAssignmentExpression = (context: AssignmentExpressionContext): Classified => ({ kind: "assign", parts: this.assignParts(context) });

  override visitMacroInvocationAsExpression = (context: MacroInvocationAsExpressionContext): Classified => {
    const call = this.macroCallOfExpression(context.macroInvocation());
    const rejection = this.classifyMacro(call);
    return rejection === null ? { kind: "print", invocation: call } : { kind: "unsupported", ...rejection };
  };

  override visitFieldExpression = (_context: FieldExpressionContext): Classified => unsupportedConstruct("de acceso a campo `x.campo`");
  override visitTupleIndexingExpression = (_context: TupleIndexingExpressionContext): Classified => unsupportedConstruct("de acceso a campo `x.campo`");
  override visitAwaitExpression = (_context: AwaitExpressionContext): Classified => unsupportedConstruct("`.await`");
  override visitIndexExpression = (_context: IndexExpressionContext): Classified => unsupportedConstruct("de indexación `x[i]`");
  override visitErrorPropagationExpression = (_context: ErrorPropagationExpressionContext): Classified => unsupportedConstruct("`?`");
  override visitTypeCastExpression = (_context: TypeCastExpressionContext): Classified => unsupportedConstruct("`as`");
  override visitRangeExpression = (_context: RangeExpressionContext): Classified => unsupportedConstruct("de rango `..`");
  override visitContinueExpression = (_context: ContinueExpressionContext): Classified => unsupportedConstruct("`continue`");
  override visitBreakExpression = (_context: BreakExpressionContext): Classified => unsupportedConstruct("`break`");
  override visitReturnExpression = (_context: ReturnExpressionContext): Classified => unsupportedConstruct("`return`");
  override visitArrayExpression = (_context: ArrayExpressionContext): Classified => unsupportedConstruct("de arreglo `[...]`");
  override visitTupleExpression = (_context: TupleExpressionContext): Classified => unsupportedConstruct("de tupla `(a, b)`");
  override visitClosureExpression_ = (_context: ClosureExpression_Context): Classified => unsupportedConstruct("closure `|x| ...`");

  private classifyCall(isStringFrom: boolean, argumentsList: readonly ExpressionContext[], whole: ParserRuleContext): Classified {
    const argument = argumentsList[0];
    if (isStringFrom && argumentsList.length === 1 && argument !== undefined) {
      return { kind: "string_from", argument };
    }
    return { kind: "unsupported", code: "unsupported_call", argument: this.quote(this.spanOf(whole)) };
  }

  private classifyPath(path: PathInExpressionContext, whole: ParserRuleContext): Classified {
    const name = singleIdentifierOfPath(path, this);
    if (name !== null) {
      return { kind: "identifier", name };
    }
    return { kind: "unsupported", code: "unsupported_path", argument: this.quote(this.spanOf(whole)) };
  }

  /** syn asocia `a = b = c` a la derecha; ANTLR lo hace a la izquierda. Se reconstruye la forma de syn. */
  private assignParts(context: AssignmentExpressionContext): AssignParts {
    const operands: ExpressionContext[] = [context.expression(1)];
    let left = context.expression(0);
    while (left instanceof AssignmentExpressionContext) {
      operands.unshift(left.expression(1));
      left = left.expression(0);
    }
    const first = operands[0] ?? context.expression(1);
    if (operands.length === 1) {
      return { target: left, value: { kind: "expression", expression: first } };
    }
    const last = operands.at(-1) ?? first;
    return { target: left, value: { kind: "chain", span: coverSpans(this.spanOf(first), this.spanOf(last)) } };
  }

  private classifyMacro(call: MacroCall): { code: string; argument: string | null } | null {
    const segments = call.path.simplePathSegment_list();
    const isPrintln = call.path.PATHSEP_list().length === 0 && segments.length === 1 && segments[0]?.identifier()?.getText() === "println";
    if (!isPrintln) {
      return { code: "unsupported_macro", argument: this.quote(this.spanOf(call.path)) };
    }
    if (call.delimiter !== "paren") {
      return { code: "unsupported_print_format", argument: null };
    }
    return null;
  }

  private macroCallOfStatement(invocation: MacroInvocationSemiContext): MacroCall {
    const [open, close, delimiter] =
      invocation.LPAREN() !== null
        ? [invocation.LPAREN(), invocation.RPAREN(), "paren" as const]
        : invocation.LSQUAREBRACKET() !== null
          ? [invocation.LSQUAREBRACKET(), invocation.RSQUAREBRACKET(), "bracket" as const]
          : [invocation.LCURLYBRACE(), invocation.RCURLYBRACE(), "brace" as const];
    return { context: invocation, path: invocation.simplePath(), delimiter, open: open.symbol, close: close.symbol };
  }

  private macroCallOfExpression(invocation: MacroInvocationContext): MacroCall {
    const tree = invocation.delimTokenTree();
    const [open, close, delimiter] =
      tree.LPAREN() !== null
        ? [tree.LPAREN(), tree.RPAREN(), "paren" as const]
        : tree.LSQUAREBRACKET() !== null
          ? [tree.LSQUAREBRACKET(), tree.RSQUAREBRACKET(), "bracket" as const]
          : [tree.LCURLYBRACE(), tree.RCURLYBRACE(), "brace" as const];
    return { context: invocation, path: invocation.simplePath(), delimiter, open: open.symbol, close: close.symbol };
  }

  /** Rango de la macro sin el `;`: desde la ruta hasta el delimitador de cierre. */
  private macroSpan(call: MacroCall): Span {
    return coverSpans(this.spanOf(call.path), this.tokenSpanOf(call.close));
  }

  /** Texto exacto del operador binario: el hijo entre los dos operandos (`shl`/`shr` son reglas de dos tokens). */
  private operatorText(context: ParserRuleContext): string {
    const operator = context.getChild(1);
    if (operator instanceof ParserRuleContext) {
      return this.index.text(this.spanOf(operator));
    }
    const symbol = (operator as TerminalNode | null)?.symbol;
    return symbol === undefined ? "" : this.index.text(this.tokenSpanOf(symbol));
  }

  spanOf(context: ParserRuleContext): Span {
    const stop = context.stop ?? context.start;
    return this.index.span(context.start.start + this.codePointOffset, stop.stop + this.codePointOffset);
  }

  tokenSpanOf(token: Token): Span {
    return this.index.span(token.start + this.codePointOffset, token.stop + this.codePointOffset);
  }

  private tokenSpan(node: TerminalNode | null): Span | null {
    return node === null ? null : this.tokenSpanOf(node.symbol);
  }

  private quote(span: Span): string {
    return quoteSource(this.index.text(span));
  }

  private report(code: string, span: Span | null, argument: string | null = null): void {
    this.diagnostics.push(subsetDiagnostic(code, span, argument));
  }

  private reportAttribute(attribute: OuterAttributeContext | InnerAttributeContext): void {
    this.report("unsupported_attribute", this.spanOf(attribute));
  }
}

const LITERAL_TOKENS = new Set<number>([
  RustParser.CHAR_LITERAL,
  RustParser.STRING_LITERAL,
  RustParser.RAW_STRING_LITERAL,
  RustParser.BYTE_LITERAL,
  RustParser.BYTE_STRING_LITERAL,
  RustParser.RAW_BYTE_STRING_LITERAL,
  RustParser.INTEGER_LITERAL,
  RustParser.FLOAT_LITERAL,
  RustParser.KW_TRUE,
  RustParser.KW_FALSE,
]);

function unsupportedConstruct(name: string): Classified {
  return { kind: "unsupported", code: "unsupported_expression", argument: name };
}

function unsupportedOperator(operator: string): Classified {
  return { kind: "unsupported", code: "unsupported_operator", argument: operator };
}

function peelAttributes(expression: ExpressionContext): { attributes: OuterAttributeContext[]; inner: ExpressionContext } {
  const attributes: OuterAttributeContext[] = [];
  let current = expression;
  while (current instanceof AttributedExpressionContext) {
    attributes.push(...current.outerAttribute_list());
    current = current.expression();
  }
  return { attributes, inner: current };
}

interface SpanSource {
  spanOf(context: ParserRuleContext): Span;
}

function singleIdentifier(path: PathExpressionContext, spans: SpanSource): IdentifierToken | null {
  const inExpression = path.pathInExpression();
  return inExpression === null ? null : singleIdentifierOfPath(inExpression, spans);
}

function singleIdentifierOfPath(path: PathInExpressionContext, spans: SpanSource): IdentifierToken | null {
  const segments = path.pathExprSegment_list();
  const segment = segments[0];
  if (segments.length !== 1 || segment === undefined || path.PATHSEP_list().length !== 0 || segment.genericArgs() !== null) {
    return null;
  }
  const identifier: IdentifierContext | null = segment.pathIdentSegment().identifier();
  if (identifier === null || PATH_KEYWORDS.has(identifier.getText())) {
    return null;
  }
  return { text: identifier.getText(), span: spans.spanOf(identifier) };
}

function isStringFromPath(path: PathInExpressionContext): boolean {
  const segments = path.pathExprSegment_list();
  return (
    path.PATHSEP_list().length === segments.length - 1 &&
    segments.length === 2 &&
    segments.every((segment) => segment.genericArgs() === null) &&
    segments[0]?.pathIdentSegment().getText() === "String" &&
    segments[1]?.pathIdentSegment().getText() === "from"
  );
}

const BASE_TYPES = new Set<TypeName>(["i32", "bool", "String"]);

/** `i32`, `bool`, `String`, `&T` y `&mut T` sin lifetime; ANTLR puede reconocer una ruta simple como objeto de trait. */
function simpleTypeName(annotated: Type_Context): TypeName | null {
  const noBounds = annotated.typeNoBounds();
  if (noBounds !== null) {
    return typeNameOfNoBounds(noBounds, true);
  }
  const traitObject = annotated.traitObjectType();
  if (traitObject !== null && traitObject.KW_DYN() === null) {
    const bounds = traitObject.typeParamBounds();
    const bound = bounds.typeParamBound_list()[0];
    const traitBound = bound?.traitBound() ?? null;
    if (bounds.typeParamBound_list().length === 1 && bounds.PLUS_list().length === 0 && traitBound !== null) {
      return plainTraitBoundPath(traitBound);
    }
  }
  return null;
}

function typeNameOfNoBounds(type: TypeNoBoundsContext, allowReference: boolean): TypeName | null {
  const reference = type.referenceType();
  if (reference !== null) {
    if (!allowReference || reference.ANDAND() !== null || reference.lifetime() !== null) {
      return null;
    }
    const base = typeNameOfNoBounds(reference.typeNoBounds(), false);
    if (base === null) {
      return null;
    }
    return (reference.KW_MUT() !== null ? `&mut ${base}` : `&${base}`) as TypeName;
  }
  const path = type.typePath();
  if (path !== null) {
    return baseTypeOfPath(path);
  }
  const traitObject = type.traitObjectTypeOneBound();
  if (traitObject !== null && traitObject.KW_DYN() === null) {
    return plainTraitBoundPath(traitObject.traitBound());
  }
  return null;
}

function plainTraitBoundPath(bound: { QUESTION(): TerminalNode | null; forLifetimes(): unknown; LPAREN(): TerminalNode | null; typePath(): TypePathContext }): TypeName | null {
  if (bound.QUESTION() !== null || bound.forLifetimes() !== null || bound.LPAREN() !== null) {
    return null;
  }
  return baseTypeOfPath(bound.typePath());
}

function baseTypeOfPath(path: TypePathContext): TypeName | null {
  const segments = path.typePathSegment_list();
  const segment = segments[0];
  if (segments.length !== 1 || segment === undefined || path.PATHSEP_list().length !== 0) {
    return null;
  }
  if (segment.PATHSEP() !== null || segment.genericArgs() !== null || segment.typePathFn() !== null) {
    return null;
  }
  const name = segment.pathIdentSegment().identifier()?.getText() ?? "";
  return BASE_TYPES.has(name as TypeName) ? (name as TypeName) : null;
}

