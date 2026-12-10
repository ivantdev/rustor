import {
  BailErrorStrategy,
  CharStreams,
  CommonTokenStream,
  DefaultErrorStrategy,
  ParserRuleContext,
  PredictionMode,
  Token,
  type ErrorListener,
  type Recognizer,
} from "antlr4";
import {
  LANGUAGE_LIMITS,
  sortDiagnostics,
  subsetDiagnostic,
  type Diagnostic,
  type LanguageResult,
  type Span,
} from "@rustor/contracts-web";
import RustLexer from "./generated/RustLexer.js";
import RustParser, {
  ComparisonExpressionContext,
  ExpressionContext,
  RangeExpressionContext,
  type CrateContext,
} from "./generated/RustParser.js";
import { Finalizer } from "./finalize.js";
import { LimitExceededError, nestingLimit } from "./limits.js";
import { Lowerer } from "./lower.js";
import { CodePointIndex } from "./positions.js";
import { checkNesting, exceedsSourceLimit, lexableSource, shebangSpan, tokenize, type SyntaxProblem } from "./prescan.js";

const SYNTAX_ERROR_CODE = "syntax_error";
const SYNTAX_EXPLANATION =
  "El código no es Rust sintácticamente válido. Corrige el error señalado antes de analizar el programa.";

/** Revisión del adaptador web; se registra como `grammarRevision` en cada traza. */
export const GRAMMAR_REVISION = "rustor-language-web 0.1.0 (ANTLR 4.13.2, grammars-v4 3905400)";

class ParserErrorCollector implements ErrorListener<Token> {
  first: SyntaxProblem | null = null;

  constructor(
    private readonly index: CodePointIndex,
    private readonly codePointOffset: number,
  ) {}

  syntaxError(_recognizer: Recognizer<Token>, offendingSymbol: Token | null, _line: number, _column: number, message: string): void {
    if (this.first !== null) {
      return;
    }
    const length = this.index.codePointLength;
    let span: Span;
    if (offendingSymbol === null || offendingSymbol.type === Token.EOF) {
      span = { start: this.index.source.length, end: this.index.source.length };
    } else {
      const start = Math.min(offendingSymbol.start + this.codePointOffset, length);
      span = this.index.span(start, offendingSymbol.stop + this.codePointOffset);
    }
    this.first = { message, span };
  }

  reportAmbiguity(): void {}
  reportAttemptingFullContext(): void {}
  reportContextSensitivity(): void {}
}

function syntaxDiagnostic(problem: SyntaxProblem): Diagnostic {
  return {
    origin: "antlr",
    severity: "error",
    code: SYNTAX_ERROR_CODE,
    message: problem.message,
    explanation: SYNTAX_EXPLANATION,
    span: problem.span,
    related: [],
  };
}

function rejected(diagnostics: Diagnostic[]): LanguageResult {
  return { outcome: "analysis", ast: null, diagnostics: sortDiagnostics(diagnostics) };
}

function limitResult(error: LimitExceededError): LanguageResult {
  return { outcome: "limit_exceeded", limit: error.limit, maximum: error.maximum };
}

type ParseOutcome<T> = { readonly ok: true; readonly tree: T } | { readonly ok: false; readonly problem: SyntaxProblem };

/**
 * Análisis en dos etapas: SLL con rescate inmediato y, solo si falla, LL completo para obtener el error real.
 * Un desbordamiento de pila del parser equivale a superar el límite de anidamiento.
 */
function parseInTwoStages<T>(
  text: string,
  index: CodePointIndex,
  codePointOffset: number,
  rule: (parser: RustParser) => T,
  requireEnd: boolean,
): ParseOutcome<T> {
  const attempt = (mode: number): ParseOutcome<T> => {
    const lexer = new RustLexer(CharStreams.fromString(text, true));
    lexer.removeErrorListeners();
    const tokens = new CommonTokenStream(lexer);
    const parser = new RustParser(tokens);
    parser.removeErrorListeners();
    parser._interp.predictionMode = mode;
    const collector = new ParserErrorCollector(index, codePointOffset);
    if (mode === PredictionMode.SLL) {
      parser._errHandler = new BailErrorStrategy();
    } else {
      parser._errHandler = new DefaultErrorStrategy();
      parser.addErrorListener(collector);
    }
    const tree = rule(parser);
    if (requireEnd && tokens.LA(1) !== Token.EOF) {
      const next = tokens.LT(1);
      const start = index.utf16(next.start + codePointOffset);
      return { ok: false, problem: { message: "se esperaba el final de la expresión", span: { start, end: start } } };
    }
    if (collector.first !== null) {
      return { ok: false, problem: collector.first };
    }
    return { ok: true, tree };
  };
  try {
    return attempt(PredictionMode.SLL);
  } catch (error) {
    if (error instanceof RangeError) {
      throw nestingLimit();
    }
  }
  try {
    return attempt(PredictionMode.LL);
  } catch (error) {
    if (error instanceof RangeError) {
      throw nestingLimit();
    }
    throw error;
  }
}

/** syn rechaza como error de sintaxis `a < b < c` y `a..b..c`; la gramática los asocia sin queja. */
function findChainedOperator(root: ParserRuleContext, index: CodePointIndex): SyntaxProblem | null {
  const pending: ParserRuleContext[] = [root];
  while (pending.length > 0) {
    const node = pending.pop();
    if (node === undefined) {
      break;
    }
    const chained =
      (node instanceof ComparisonExpressionContext && node.expression_list().some((operand) => operand instanceof ComparisonExpressionContext)) ||
      (node instanceof RangeExpressionContext && node.expression_list().some((operand) => operand instanceof RangeExpressionContext));
    if (chained) {
      const operator = node.getChild(1);
      const symbol = operator instanceof ParserRuleContext ? operator.start : (operator as unknown as { symbol: Token }).symbol;
      return {
        message: node instanceof ComparisonExpressionContext ? "los operadores de comparación no pueden encadenarse" : "los rangos no pueden encadenarse",
        span: index.span(symbol.start, symbol.stop),
      };
    }
    for (const child of node.children ?? []) {
      if (child instanceof ParserRuleContext) {
        pending.push(child);
      }
    }
  }
  return null;
}

function analyze(source: string): LanguageResult {
  if (exceedsSourceLimit(source)) {
    throw new LimitExceededError("source_bytes", LANGUAGE_LIMITS.maxSourceBytes);
  }
  const index = new CodePointIndex(source);
  const shebang = shebangSpan(source);
  if (shebang !== null) {
    return rejected([subsetDiagnostic("unsupported_shebang", shebang)]);
  }
  const lexical = tokenize(source, index);
  if (!lexical.ok) {
    return rejected([syntaxDiagnostic(lexical.problem)]);
  }
  const nesting = checkNesting(lexical.scan.tokens);
  if (nesting !== null) {
    throw nesting;
  }
  const diagnostics: Diagnostic[] = lexical.scan.docComments.map((span) => subsetDiagnostic("unsupported_doc_comment", span));
  const parsed = parseInTwoStages(lexableSource(source), index, 0, (parser): CrateContext => parser.crate(), false);
  if (!parsed.ok) {
    return rejected([syntaxDiagnostic(parsed.problem)]);
  }
  const chained = findChainedOperator(parsed.tree, index);
  if (chained !== null) {
    return rejected([syntaxDiagnostic(chained)]);
  }
  const parseArgument = (text: string): ExpressionContext | null => {
    const argument = parseInTwoStages(text, new CodePointIndex(text), 0, (parser) => parser.expression(), true);
    if (!argument.ok || findChainedOperator(argument.tree, index) !== null) {
      return null;
    }
    return argument.tree;
  };
  const lowerer = new Lowerer(index, lexical.scan.tokens, parseArgument);
  const program = lowerer.lowerCrate(parsed.tree);
  diagnostics.push(...lowerer.diagnostics);
  if (program === null || diagnostics.length > 0) {
    return rejected(diagnostics);
  }
  const semantic = new Finalizer(source).finalize(program);
  if (semantic.length > 0) {
    return rejected(semantic);
  }
  return { outcome: "analysis", ast: program, diagnostics: [] };
}

/** Analiza la fuente exacta y devuelve el resultado del contrato; nunca evalúa el programa. */
export function parseSource(source: string): LanguageResult {
  try {
    return analyze(source);
  } catch (error) {
    if (error instanceof LimitExceededError) {
      return limitResult(error);
    }
    throw error;
  }
}
