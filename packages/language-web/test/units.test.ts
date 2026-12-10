import { describe, expect, test } from "vitest";
import { decodeInteger, decodeString } from "../src/literals.js";
import { parsePrintFormat } from "../src/format.js";
import { CodePointIndex } from "../src/positions.js";
import { shebangSpan } from "../src/prescan.js";
import { parseSource } from "../src/index.js";

describe("literales", () => {
  test("enteros", () => {
    expect(decodeInteger("1_000i32")).toEqual({ ok: true, value: 1000 });
    expect(decodeInteger("0x7fff_ffff")).toEqual({ ok: true, value: 2147483647 });
    expect(decodeInteger("2147483648")).toEqual({ ok: false, error: "out_of_range" });
    expect(decodeInteger("5u8")).toEqual({ ok: false, error: "suffix", suffix: "u8" });
    expect(decodeInteger("0o8")).toEqual({ ok: false, error: "malformed" });
  });
  test("cadenas", () => {
    expect(decodeString(String.raw`"a\tb\u{1F980}\x41"`)).toBe("a\tb🦀A");
    expect(decodeString(String.raw`r#"x "y""#`)).toBe('x "y"');
    expect(decodeString(`${String.raw`"a\ `.trimEnd()}\n   b"`)).toBe("ab");
    expect(decodeString(String.raw`"\q"`)).toBeNull();
    expect(decodeString(String.raw`"\u{D800}"`)).toBeNull();
    expect(decodeString(String.raw`"\x80"`)).toBeNull();
    expect(decodeString('"a\r\nb"')).toBe("a\nb");
  });
  test("formato de println", () => {
    expect(parsePrintFormat("x = {} {{y}}")).toEqual([{ kind: "text", value: "x = " }, { kind: "argument" }, { kind: "text", value: " {y}" }]);
    expect(parsePrintFormat("{:?}")).toBeNull();
    expect(parsePrintFormat("}")).toBeNull();
  });
});

describe("posiciones", () => {
  test("puntos de código a UTF-16", () => {
    const index = new CodePointIndex("a🦀b");
    expect(index.span(1, 1)).toEqual({ start: 1, end: 3 });
    expect(index.utf16(2)).toBe(3);
  });
  test("shebang", () => {
    expect(shebangSpan("#!/bin/x\nfn main(){}")).toEqual({ start: 0, end: 8 });
    expect(shebangSpan("#![allow(x)]")).toBeNull();
    expect(shebangSpan("\uFEFF#!x")).toEqual({ start: 1, end: 4 });
  });
});

describe("parseSource", () => {
  test("S02-AC03: move con bindings resueltos", () => {
    const result = parseSource('fn main() { let s1 = String::from("hola"); let s2 = s1; }\n');
    expect(result.outcome).toBe("analysis");
    if (result.outcome !== "analysis" || result.ast === null) throw new Error("se esperaba AST");
    const [first, second] = result.ast.main.body.statements;
    expect(first?.kind === "let" && first.bindingId).toBe("binding:0");
    expect(second?.kind === "let" && second.initializer.kind === "identifier" && second.initializer.bindingId).toBe("binding:0");
  });
  test("S02-AC04: error sintáctico sin AST", () => {
    const result = parseSource("fn main() {\n    let x = ;\n}\n");
    expect(result.outcome === "analysis" && result.ast).toBeNull();
    expect(result.outcome === "analysis" && result.diagnostics[0]?.code).toBe("syntax_error");
  });
  test("una fuente de 16 KiB se analiza en tiempo razonable", () => {
    const source = "fn main() {\n    let x = 1;\n" + Array.from({ length: 600 }, (_, i) => `    let a${i} = x;\n`).join("") + "}\n";
    const started = performance.now();
    expect(parseSource(source).outcome).toBe("analysis");
    expect(performance.now() - started).toBeLessThan(5000);
  });
});
