import { CharStreams, Token } from "antlr4";
import { describe, expect, test } from "vitest";
import RustLexer from "../src/generated/RustLexer.js";

const literals = [
  String.raw`"\\"`,
  String.raw`"a\\\"b"`,
  String.raw`"\n\t\x41\u{1F980}"`,
  String.raw`"\u{1_F9_80}"`,
  '"a\\\nb"',
  '"a\\\r\n   b"',
  String.raw`b"\\"`,
  String.raw`b"a\\\"b"`,
  String.raw`b"\xFF\n\t"`,
  'b"a\\\nb"',
  'b"a\\\r\n   b"',
];

const lineComments = [
  ["//", "\n"],
  ["//", "\r\n"],
  ["// ", "\n"],
  ["// ", "\r\n"],
  ["///", "\n"],
  ["///", "\r\n"],
  ["//!", "\n"],
  ["//!", "\r\n"],
] as const;

describe("límites de tokens del lexer", () => {
  test.each(literals)("consume el escape completo y termina el literal %j", (literal) => {
    const lexer = new RustLexer(CharStreams.fromString(literal + '; let next = "next";', true));
    const tokens = lexer.getAllTokens().filter((token) => token.channel === Token.DEFAULT_CHANNEL);
    expect(tokens.map((token) => token.text)).toEqual([literal, ";", "let", "next", "=", '"next"', ";"]);
    const expectedType = literal.startsWith('b"') ? RustLexer.BYTE_STRING_LITERAL : RustLexer.STRING_LITERAL;
    expect(tokens[0]?.type).toBe(expectedType);
  });

  test.each(lineComments)("el comentario %j termina antes de %j", (comment, newline) => {
    const lexer = new RustLexer(CharStreams.fromString(comment + newline + "fn main() {}", true));
    const tokens = lexer.getAllTokens();
    expect(tokens[0]?.text).toBe(comment);
    expect(tokens[0]?.channel).toBe(Token.HIDDEN_CHANNEL);
    const visible = tokens.filter((token) => token.channel === Token.DEFAULT_CHANNEL);
    expect(visible.map((token) => token.text)).toEqual(["fn", "main", "(", ")", "{", "}"]);
    expect(visible[0]?.start).toBe(comment.length + newline.length);
  });

  test("conserva un comentario vacío al final del archivo", () => {
    const lexer = new RustLexer(CharStreams.fromString("//", true));
    expect(lexer.getAllTokens().map((token) => token.text)).toEqual(["//"]);
  });
});
