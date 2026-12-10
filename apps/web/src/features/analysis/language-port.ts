import type { Diagnostic } from '@/integrations/contracts/trace.generated';

/** A2 supplies the real ANTLR worker. This port does not pretend to parse Rust. */
export type LanguageReply = {
  clientRevision: number;
  diagnostics: Diagnostic[];
  ast: unknown | null;
};
export type LanguagePort = {
  analyze(source: string, clientRevision: number): void;
  subscribe(listener: (reply: LanguageReply) => void): () => void;
  dispose(): void;
};

export function createWorkerPort(worker: Worker): LanguagePort {
  return {
    analyze(source, clientRevision) {
      worker.postMessage({ source, clientRevision });
    },
    subscribe(listener) {
      const onMessage = (event: MessageEvent<LanguageReply>) => listener(event.data);
      worker.addEventListener('message', onMessage);
      return () => worker.removeEventListener('message', onMessage);
    },
    dispose() {
      worker.terminate();
    },
  };
}
