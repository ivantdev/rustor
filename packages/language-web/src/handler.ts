import { GRAMMAR_REVISION, parseSource } from "./parse.js";
import { isAnalyzeRequest, type AnalyzeResponse } from "./protocol.js";

/** Lógica del Worker sin dependencias del entorno, para probarla también fuera del navegador. */
export function handleMessage(data: unknown): AnalyzeResponse | null {
  if (!isAnalyzeRequest(data)) {
    return null;
  }
  try {
    return { type: "result", revision: data.revision, grammarRevision: GRAMMAR_REVISION, result: parseSource(data.source) };
  } catch (error) {
    return { type: "failure", revision: data.revision, message: error instanceof Error ? error.message : String(error) };
  }
}
