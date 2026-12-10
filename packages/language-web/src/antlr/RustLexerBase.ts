import { Lexer, Token, type CharStream } from "antlr4";
import RustLexer from "../generated/RustLexer.js";

const CHARACTER_DOT = 0x2e;
const CHARACTER_UNDERSCORE = 0x5f;
const CHARACTER_F = 0x66;
const CHARACTER_THREE = 0x33;
const CHARACTER_TWO = 0x32;
const CHARACTER_SIX = 0x36;
const CHARACTER_FOUR = 0x34;

function isAsciiLetter(character: number): boolean {
  return (character >= 0x61 && character <= 0x7a) || (character >= 0x41 && character <= 0x5a);
}

let tokensBeforeFieldDotCache: ReadonlySet<number> | undefined;

function tokensBeforeFieldDot(): ReadonlySet<number> {
  tokensBeforeFieldDotCache ??= new Set<number>([
    RustLexer.CHAR_LITERAL,
    RustLexer.STRING_LITERAL,
    RustLexer.RAW_STRING_LITERAL,
    RustLexer.BYTE_LITERAL,
    RustLexer.BYTE_STRING_LITERAL,
    RustLexer.RAW_BYTE_STRING_LITERAL,
    RustLexer.INTEGER_LITERAL,
    RustLexer.DEC_LITERAL,
    RustLexer.HEX_LITERAL,
    RustLexer.OCT_LITERAL,
    RustLexer.BIN_LITERAL,
    RustLexer.KW_SUPER,
    RustLexer.KW_SELFVALUE,
    RustLexer.KW_SELFTYPE,
    RustLexer.KW_CRATE,
    RustLexer.KW_DOLLARCRATE,
    RustLexer.GT,
    RustLexer.RCURLYBRACE,
    RustLexer.RSQUAREBRACKET,
    RustLexer.RPAREN,
    RustLexer.KW_AWAIT,
    RustLexer.NON_KEYWORD_IDENTIFIER,
    RustLexer.RAW_IDENTIFIER,
    RustLexer.KW_MACRORULES,
  ]);
  return tokensBeforeFieldDotCache;
}

export default abstract class RustLexerBase extends Lexer {
  private lastToken: Token | null = null;
  private secondLastToken: Token | null = null;

  constructor(input: CharStream) {
    super(input);
  }

  override nextToken(): Token {
    const next = super.nextToken();
    if (next.channel === Token.DEFAULT_CHANNEL) {
      this.secondLastToken = this.lastToken;
      this.lastToken = next;
    }
    return next;
  }

  FloatDotPossible(): boolean {
    const next = this._input.LA(1);
    if (next === CHARACTER_DOT || next === CHARACTER_UNDERSCORE) {
      return false;
    }
    if (next === CHARACTER_F) {
      const second = this._input.LA(2);
      const third = this._input.LA(3);
      return (second === CHARACTER_THREE && third === CHARACTER_TWO) || (second === CHARACTER_SIX && third === CHARACTER_FOUR);
    }
    return !isAsciiLetter(next);
  }

  FloatLiteralPossible(): boolean {
    if (this.lastToken === null || this.secondLastToken === null) {
      return true;
    }
    if (this.lastToken.type !== RustLexer.DOT) {
      return true;
    }
    return !tokensBeforeFieldDot().has(this.secondLastToken.type);
  }
}
