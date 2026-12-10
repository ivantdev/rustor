import { CharStreams, Token, type ErrorListener, type Recognizer } from "antlr4";
import { LANGUAGE_LIMITS, type Span } from "@rustor/contracts-web";
import RustLexer from "./generated/RustLexer.js";
import { LimitExceededError, nestingLimit } from "./limits.js";
import { decodeByteString, decodeString } from "./literals.js";
import { CodePointIndex, utf8Length } from "./positions.js";

export const BYTE_ORDER_MARK = "\uFEFF";

export interface SyntaxProblem {
  readonly message: string;
  readonly span: Span;
}

export interface LexicalScan {
  readonly tokens: readonly Token[];
  readonly docComments: readonly Span[];
}

export type LexicalResult =
  | { readonly ok: true; readonly scan: LexicalScan }
  | { readonly ok: false; readonly problem: SyntaxProblem };

const DOC_COMMENT_TYPES = new Set<number>([
  RustLexer.INNER_LINE_DOC,
  RustLexer.INNER_BLOCK_DOC,
  RustLexer.OUTER_LINE_DOC,
  RustLexer.OUTER_BLOCK_DOC,
]);

const OPENING = new Map<number, number>([
  [RustLexer.LPAREN, RustLexer.RPAREN],
  [RustLexer.LSQUAREBRACKET, RustLexer.RSQUAREBRACKET],
  [RustLexer.LCURLYBRACE, RustLexer.RCURLYBRACE],
]);
const CLOSING = new Set<number>(OPENING.values());

/** Cuántos signos `- ! * &` aporta cada token a una cadena de prefijos, igual que los `Punct` de proc-macro2. */
const PREFIX_WEIGHT = new Map<number, number>([
  [RustLexer.MINUS, 1],
  [RustLexer.NOT, 1],
  [RustLexer.STAR, 1],
  [RustLexer.AND, 1],
  [RustLexer.ANDAND, 2],
]);
/** Tokens compuestos que proc-macro2 separa en un signo de prefijo seguido de otro signo. */
const PREFIX_THEN_BREAK = new Set<number>([
  RustLexer.MINUSEQ,
  RustLexer.NE,
  RustLexer.STAREQ,
  RustLexer.ANDEQ,
  RustLexer.RARROW,
]);

export function exceedsSourceLimit(source: string): boolean {
  return utf8Length(source) > LANGUAGE_LIMITS.maxSourceBytes;
}

/** Rango UTF-16 de una línea shebang al inicio (después de un BOM opcional), con la regla de `prescan.rs`. */
export function shebangSpan(source: string): Span | null {
  const start = source.startsWith(BYTE_ORDER_MARK) ? BYTE_ORDER_MARK.length : 0;
  const body = source.slice(start);
  if (!body.startsWith("#!")) {
    return null;
  }
  const afterMarker = body.slice(2);
  const nextSignificant = /[^ \t\r\n]/.exec(afterMarker);
  if (nextSignificant?.[0] === "[") {
    return null;
  }
  const lineEnd = body.search(/[\r\n]/);
  const length = lineEnd === -1 ? body.length : lineEnd;
  return { start, end: start + length };
}

class LexerErrorCollector implements ErrorListener<number> {
  first: SyntaxProblem | null = null;

  constructor(private readonly index: CodePointIndex) {}

  syntaxError(recognizer: Recognizer<number>): void {
    if (this.first !== null) {
      return;
    }
    const lexer = recognizer as unknown as RustLexer;
    const start = this.index.utf16(lexer._tokenStartCharIndex);
    this.first = {
      message: "no se pudo dividir el código en tokens: hay una cadena, un comentario o un delimitador sin cerrar, o un carácter inválido",
      span: { start, end: start },
    };
  }

  reportAmbiguity(): void {}
  reportAttemptingFullContext(): void {}
  reportContextSensitivity(): void {}
}

/** Fuente que se entrega a ANTLR: el BOM se sustituye por un espacio para no desplazar posiciones. */
export function lexableSource(source: string): string {
  return source.startsWith(BYTE_ORDER_MARK) ? ` ${source.slice(BYTE_ORDER_MARK.length)}` : source;
}

export function tokenize(source: string, index: CodePointIndex): LexicalResult {
  const lexer = new RustLexer(CharStreams.fromString(lexableSource(source), true));
  const errors = new LexerErrorCollector(index);
  lexer.removeErrorListeners();
  lexer.addErrorListener(errors);
  const tokens: Token[] = [];
  for (let token = lexer.nextToken(); token.type !== Token.EOF; token = lexer.nextToken()) {
    tokens.push(token);
  }
  if (errors.first !== null) {
    return { ok: false, problem: errors.first };
  }
  const invalidLiteral = findInvalidLiteral(tokens, index);
  if (invalidLiteral !== null) {
    return { ok: false, problem: invalidLiteral };
  }
  const unbalanced = findUnbalancedDelimiter(tokens, index);
  if (unbalanced !== null) {
    return { ok: false, problem: unbalanced };
  }
  return { ok: true, scan: { tokens, docComments: docCommentSpans(tokens, index) } };
}

/** proc-macro2 rechaza al dividir en tokens las cadenas con escapes inválidos; ANTLR las acepta. */
function findInvalidLiteral(tokens: readonly Token[], index: CodePointIndex): SyntaxProblem | null {
  for (const token of tokens) {
    const text = token.text ?? "";
    const invalid =
      (token.type === RustLexer.STRING_LITERAL && decodeString(text) === null) ||
      (token.type === RustLexer.BYTE_STRING_LITERAL && decodeByteString(text) === null);
    if (invalid) {
      return { message: "secuencia de escape inválida en el literal", span: index.span(token.start, token.stop) };
    }
  }
  return null;
}

function findUnbalancedDelimiter(tokens: readonly Token[], index: CodePointIndex): SyntaxProblem | null {
  const open: Token[] = [];
  for (const token of tokens) {
    if (token.channel !== Token.DEFAULT_CHANNEL) {
      continue;
    }
    if (OPENING.has(token.type)) {
      open.push(token);
    } else if (CLOSING.has(token.type)) {
      const opener = open.pop();
      if (opener === undefined || OPENING.get(opener.type) !== token.type) {
        const start = index.utf16(token.start);
        return { message: "delimitador de cierre sin pareja", span: { start, end: index.utf16(token.stop + 1) } };
      }
    }
  }
  const unclosed = open.at(-1);
  if (unclosed !== undefined) {
    const start = index.utf16(unclosed.start);
    return { message: "delimitador sin cerrar", span: { start, end: start } };
  }
  return null;
}

function docCommentSpans(tokens: readonly Token[], index: CodePointIndex): Span[] {
  return tokens.filter((token) => DOC_COMMENT_TYPES.has(token.type)).map((token) => index.span(token.start, token.stop));
}

/** Profundidad de delimitadores y cadenas de prefijos con los mismos máximos que `scan_tokens`. */
export function checkNesting(tokens: readonly Token[]): LimitExceededError | null {
  const maximum = LANGUAGE_LIMITS.maxNestingDepth;
  let depth = 0;
  let prefixRun = 0;
  for (const token of tokens) {
    if (token.channel !== Token.DEFAULT_CHANNEL) {
      continue;
    }
    if (OPENING.has(token.type)) {
      depth += 1;
      prefixRun = 0;
      if (depth > maximum) {
        return nestingLimit();
      }
      continue;
    }
    if (CLOSING.has(token.type)) {
      depth -= 1;
      prefixRun = 0;
      continue;
    }
    const weight = PREFIX_WEIGHT.get(token.type);
    if (weight !== undefined) {
      prefixRun += weight;
      if (prefixRun > maximum) {
        return nestingLimit();
      }
    } else if (PREFIX_THEN_BREAK.has(token.type)) {
      if (prefixRun + 1 > maximum) {
        return nestingLimit();
      }
      prefixRun = 0;
    } else {
      prefixRun = 0;
    }
  }
  return null;
}
