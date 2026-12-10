import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { quoteSource, renderMessage, sortDiagnostics, SUBSET_CATALOG, isValidSpan } from "../src/index.js";
import { validateLanguageResult, validateSchema } from "../src/validate.js";

const fixture = JSON.parse(readFileSync(new URL("../../../examples/contracts/ast-move.json", import.meta.url), "utf8"));
const source = readFileSync(new URL("../../../examples/contracts/ast-move.rs", import.meta.url), "utf8");

describe("contrato 0.1", () => {
  test("el fixture de G1 cumple esquema y semántica", () => {
    const result = validateLanguageResult(fixture, source);
    expect(result.ok ? [] : result.violations).toEqual([]);
  });

  test("rechaza campos desconocidos y uniones inválidas", () => {
    expect(validateSchema({ ...fixture, extra: 1 }).ok).toBe(false);
    expect(validateSchema({ outcome: "limit_exceeded", limit: "otra", maximum: 1 }).ok).toBe(false);
  });

  test("detecta identidades fuera de preorden", () => {
    const tampered = structuredClone(fixture);
    tampered.ast.main.id = "node:9";
    const result = validateLanguageResult(tampered, source);
    expect(result.ok).toBe(false);
  });

  test("detecta AST junto a errores", () => {
    const tampered = structuredClone(fixture);
    tampered.diagnostics = [{ origin: "subset", severity: "error", code: "missing_main", message: "x", explanation: null, span: null, related: [] }];
    expect(validateLanguageResult(tampered, source).ok).toBe(false);
  });

  test("catálogo y mensajes", () => {
    expect(SUBSET_CATALOG.size).toBe(37);
    expect(renderMessage("duplicate_binding", "x")).toBe("El nombre `x` ya fue declarado.");
    expect(quoteSource("a\n   b")).toBe("a b");
    expect(quoteSource("x".repeat(45))).toBe(`${"x".repeat(40)}…`);
  });

  test("spans UTF-16 y orden de diagnósticos", () => {
    expect(isValidSpan("a🦀", { start: 1, end: 3 })).toBe(true);
    expect(isValidSpan("a🦀", { start: 2, end: 3 })).toBe(false);
    const base = { origin: "subset" as const, severity: "error" as const, explanation: null, related: [] };
    const sorted = sortDiagnostics([
      { ...base, code: "b", message: "m", span: { start: 5, end: 6 } },
      { ...base, code: "a", message: "m", span: null },
      { ...base, code: "a", message: "m", span: { start: 1, end: 2 } },
      { ...base, code: "a", message: "m", span: { start: 1, end: 2 } },
    ]);
    expect(sorted.map((diagnostic) => diagnostic.code)).toEqual(["a", "b", "a"]);
  });
});
