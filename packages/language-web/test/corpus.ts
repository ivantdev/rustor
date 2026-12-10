import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Diagnostic, LanguageResult } from "@rustor/contracts-web";

export const CORPUS_DIR = fileURLToPath(new URL("../../../examples/language/", import.meta.url));

export interface CorpusCase {
  readonly name: string;
  readonly source: string;
  readonly expected: LanguageResult;
}

export function loadCorpus(): CorpusCase[] {
  return readdirSync(CORPUS_DIR)
    .filter((name) => statSync(join(CORPUS_DIR, name)).isDirectory())
    .sort()
    .map((name) => ({
      name,
      source: readFileSync(join(CORPUS_DIR, name, "input.rs"), "utf8"),
      expected: JSON.parse(readFileSync(join(CORPUS_DIR, name, "expected.json"), "utf8")) as LanguageResult,
    }));
}

export function isSyntaxRejection(result: LanguageResult): boolean {
  return (
    result.outcome === "analysis" &&
    result.ast === null &&
    result.diagnostics.length === 1 &&
    result.diagnostics[0]?.code === "syntax_error"
  );
}

/** Forma comparable entre adaptadores: los errores de sintaxis solo se comparan por su existencia. */
export function comparable(result: LanguageResult): unknown {
  if (isSyntaxRejection(result)) {
    return { outcome: "analysis", ast: null, diagnostics: ["syntax_error"] };
  }
  if (result.outcome === "analysis") {
    return { ...result, diagnostics: result.diagnostics.map((diagnostic: Diagnostic) => ({ ...diagnostic })) };
  }
  return result;
}
