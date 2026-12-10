import catalogJson from "../generated/subset-catalog.json" with { type: "json" };
import limitsJson from "../generated/limits.json" with { type: "json" };
import type { Diagnostic, Span } from "./generated/language.js";

export type TemplateParameter = "name" | "text" | "operator" | "construct" | "kind";

export interface CatalogEntry {
  readonly code: string;
  readonly template: string;
  readonly parameter: TemplateParameter | null;
  readonly explanation: string;
}

export interface LanguageLimits {
  readonly maxSourceBytes: number;
  readonly maxAstNodes: number;
  readonly maxNestingDepth: number;
}

export const CONTRACT_VERSION = "0.1";
export const GRAMMAR_REVISION = catalogJson.grammarRevision;
export const MAX_QUOTED_CHARS = 40;

if (catalogJson.contractVersion !== CONTRACT_VERSION) {
  throw new Error(`catálogo con versión ${catalogJson.contractVersion}; se esperaba ${CONTRACT_VERSION}`);
}

export const SUBSET_CATALOG: ReadonlyMap<string, CatalogEntry> = new Map(
  (catalogJson.entries as CatalogEntry[]).map((entry) => [entry.code, Object.freeze(entry)]),
);

export const LANGUAGE_LIMITS: LanguageLimits = Object.freeze({ ...limitsJson });

export function catalogEntry(code: string): CatalogEntry {
  const entry = SUBSET_CATALOG.get(code);
  if (entry === undefined) {
    throw new Error(`código de subconjunto desconocido: ${code}`);
  }
  return entry;
}

export function quoteSource(text: string): string {
  const collapsed = text.replace(/[ \t\r\n]+/g, " ").replace(/^ +| +$/g, "");
  const characters = Array.from(collapsed);
  if (characters.length <= MAX_QUOTED_CHARS) {
    return collapsed;
  }
  return `${characters.slice(0, MAX_QUOTED_CHARS).join("")}…`;
}

export function renderMessage(code: string, argument: string | null): string {
  const entry = catalogEntry(code);
  if (entry.parameter === null) {
    return entry.template;
  }
  return entry.template.split(`{${entry.parameter}}`).join(argument ?? "…");
}

export function subsetDiagnostic(code: string, span: Span | null, argument: string | null = null): Diagnostic {
  return {
    origin: "subset",
    severity: "error",
    code,
    message: renderMessage(code, argument),
    explanation: catalogEntry(code).explanation,
    span,
    related: [],
  };
}
