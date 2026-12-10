import type { LanguageResult } from "@rustor/contracts-web";

/** Petición al Worker: la fuente exacta y la revisión del editor que la produjo. */
export interface AnalyzeRequest {
  readonly type: "analyze";
  readonly revision: number;
  readonly source: string;
}

export type AnalyzeResponse =
  | { readonly type: "result"; readonly revision: number; readonly grammarRevision: string; readonly result: LanguageResult }
  | { readonly type: "failure"; readonly revision: number; readonly message: string };

export function isAnalyzeRequest(value: unknown): value is AnalyzeRequest {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    candidate["type"] === "analyze" &&
    typeof candidate["source"] === "string" &&
    typeof candidate["revision"] === "number" &&
    Number.isSafeInteger(candidate["revision"])
  );
}
