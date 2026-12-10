import type { AnalyzeRequest, AnalyzeResponse } from "./protocol.js";

export interface WorkerLike {
  postMessage(message: AnalyzeRequest): void;
  addEventListener(type: "message", listener: (event: MessageEvent<AnalyzeResponse>) => void): void;
  terminate(): void;
}

export type AnalysisListener = (response: AnalyzeResponse) => void;

/**
 * Cliente del Worker de análisis: cada envío recibe una revisión creciente y solo se entrega la respuesta
 * de la revisión más reciente; las respuestas superadas se descartan (R14).
 */
export class LanguageClient {
  private latestRevision = 0;

  constructor(
    private readonly worker: WorkerLike,
    private readonly onResult: AnalysisListener,
  ) {
    worker.addEventListener("message", (event) => {
      if (event.data.revision === this.latestRevision) {
        this.onResult(event.data);
      }
    });
  }

  analyze(source: string): number {
    this.latestRevision += 1;
    this.worker.postMessage({ type: "analyze", revision: this.latestRevision, source });
    return this.latestRevision;
  }

  dispose(): void {
    this.worker.terminate();
  }
}

/** Crea el Worker real como módulo ES (Vite resuelve la URL al empaquetar). */
export function createLanguageWorker(): Worker {
  return new Worker(new URL("./worker.ts", import.meta.url), { type: "module", name: "rustor-language" });
}
