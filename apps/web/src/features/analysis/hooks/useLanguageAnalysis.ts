import { GRAMMAR_REVISION, type LanguageResult, limits } from '@rustor/contracts-web';
import { validateLanguageResult } from '@rustor/contracts-web/validate';
import type { AnalyzeRequest, AnalyzeResponse } from '@rustor/language-web';
import { createLanguageWorker } from '@rustor/language-web/client';
import { useEffect, useRef, useState } from 'react';

type Reply = { source: string; revision: number; result: LanguageResult | null };
type LocalAnalysis =
  | { status: 'pending' | 'unavailable' }
  | { status: 'ready'; result: LanguageResult };

export function useLanguageAnalysis(source: string, revision: number): LocalAnalysis {
  const worker = useRef<Worker | null>(null);
  const pending = useRef<AnalyzeRequest | null>(null);
  const [reply, setReply] = useState<Reply | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let instance: Worker;
    try {
      instance = createLanguageWorker();
    } catch {
      // oxlint-disable-next-line react/set-state-in-effect -- El constructor del Worker puede fallar de forma síncrona.
      setUnavailable(true);
      return;
    }
    worker.current = instance;
    const receive = ({ data }: MessageEvent<AnalyzeResponse>) => {
      const request = pending.current;
      if (!request || data?.revision !== request.revision) return;
      const validated =
        data.type === 'result' && data.grammarRevision === GRAMMAR_REVISION
          ? validateLanguageResult(data.result, request.source)
          : null;
      setReply({
        source: request.source,
        revision: request.revision,
        result: validated?.ok ? validated.value : null,
      });
    };
    const fail = () => {
      instance.terminate();
      worker.current = null;
      setUnavailable(true);
    };
    instance.addEventListener('message', receive);
    instance.addEventListener('error', fail);
    instance.addEventListener('messageerror', fail);
    return () => {
      instance.removeEventListener('message', receive);
      instance.removeEventListener('error', fail);
      instance.removeEventListener('messageerror', fail);
      instance.terminate();
      worker.current = null;
      pending.current = null;
    };
  }, []);

  useEffect(() => {
    const request: AnalyzeRequest = { type: 'analyze', source, revision };
    pending.current = request;
    if (source.length > limits.sourceBytes) return;
    const timer = setTimeout(() => worker.current?.postMessage(request), 150);
    return () => clearTimeout(timer);
  }, [source, revision]);

  if (source.length > limits.sourceBytes) {
    return {
      status: 'ready',
      result: { outcome: 'limit_exceeded', limit: 'source_bytes', maximum: limits.sourceBytes },
    };
  }
  if (unavailable) return { status: 'unavailable' };
  if (reply?.revision !== revision || reply.source !== source) return { status: 'pending' };
  return reply.result ? { status: 'ready', result: reply.result } : { status: 'unavailable' };
}
