import { describe, expect, test } from "vitest";
import { validateLanguageResult } from "@rustor/contracts-web/validate";
import { parseSource } from "../src/index.js";
import { comparable, isSyntaxRejection, loadCorpus } from "./corpus.js";

/** Entradas fuera del subconjunto donde los adaptadores difieren de forma documentada. */
const KNOWN_DIVERGENCES = new Map<string, string>([
  ["t22-espacio-no-separable", "proc-macro2 acepta U+00A0 como espacio; ANTLR y rustc lo rechazan"],
]);

const corpus = loadCorpus();

describe("corpus común ANTLR/syn", () => {
  test("el corpus está completo", () => {
    expect(corpus.length).toBeGreaterThanOrEqual(170);
  });

  for (const corpusCase of corpus) {
    const divergence = KNOWN_DIVERGENCES.get(corpusCase.name);
    test.skipIf(divergence !== undefined)(corpusCase.name, () => {
      const actual = parseSource(corpusCase.source);
      const validation = validateLanguageResult(actual, corpusCase.source);
      expect(validation.ok ? [] : validation.violations).toEqual([]);
      expect(comparable(actual)).toEqual(comparable(corpusCase.expected));
      if (isSyntaxRejection(actual)) {
        expect(actual.outcome === "analysis" && actual.diagnostics[0]?.origin).toBe("antlr");
      }
    });
  }
});
