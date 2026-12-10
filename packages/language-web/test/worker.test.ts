import { describe, expect, test } from "vitest";
import { handleMessage, LanguageClient, type AnalyzeRequest, type AnalyzeResponse, type WorkerLike } from "../src/index.js";

describe("protocolo del Worker", () => {
  test("responde con la revisión pedida y el resultado del contrato", () => {
    const response = handleMessage({ type: "analyze", revision: 7, source: "fn main() {\n    let x = 1;\n}\n" });
    expect(response?.type).toBe("result");
    expect(response?.revision).toBe(7);
    expect(response?.type === "result" && response.result.outcome).toBe("analysis");
  });

  test("ignora mensajes que no son peticiones", () => {
    expect(handleMessage({ type: "analyze", revision: 1.5, source: "" })).toBeNull();
    expect(handleMessage("fn main() {}")).toBeNull();
  });

  test("el cliente descarta respuestas de revisiones superadas", () => {
    const listeners: Array<(event: MessageEvent<AnalyzeResponse>) => void> = [];
    const sent: AnalyzeRequest[] = [];
    const worker: WorkerLike = {
      postMessage: (message) => sent.push(message),
      addEventListener: (_type, listener) => listeners.push(listener),
      terminate: () => {},
    };
    const delivered: number[] = [];
    const client = new LanguageClient(worker, (response) => delivered.push(response.revision));
    client.analyze("fn main() {}");
    client.analyze("fn main() { let x = 1; }");
    const [older, newer] = sent.map((request) => handleMessage(request));
    for (const response of [newer, older]) {
      listeners.forEach((listener) => listener({ data: response } as MessageEvent<AnalyzeResponse>));
    }
    expect(delivered).toEqual([2]);
  });
});
