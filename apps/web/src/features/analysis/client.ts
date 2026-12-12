import {
  type AnalyzeRequest,
  type AnalyzeResponse,
  CONTRACT_VERSION,
  isAnalyzeRequest,
  limits,
  readAnalyzeResponse,
} from '@rustor/contracts-web';

import { freeze } from '@/features/trace/validation';

const messages: Record<number, string> = {
  400: 'La solicitud no cumple el contrato del servicio.',
  413: 'El programa supera el tamaño permitido.',
  422: 'El análisis alcanzó un límite de recursos. Reduce el programa.',
  429: 'El servicio está ocupado. Inténtalo de nuevo más tarde.',
  503: 'El servicio de análisis no está disponible.',
  504: 'El análisis superó su tiempo máximo.',
};

async function readBounded(response: Response): Promise<unknown> {
  if (!response.body) throw new Error('El servicio devolvió una respuesta vacía.');
  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let text = '';
  let bytes = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limits.responseBytes)
        throw new Error(`La respuesta supera ${limits.responseBytes / 1024 / 1024} MiB.`);
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode()) as unknown;
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}

export async function analyzeSource(
  source: string,
  stdin: string,
  revision: number,
  signal: AbortSignal,
): Promise<AnalyzeResponse> {
  if (
    source.length > limits.sourceBytes ||
    new TextEncoder().encode(source).length > limits.sourceBytes
  )
    throw new Error('El programa supera 16 KiB.');
  if (new TextEncoder().encode(stdin).length > limits.stdinBytes)
    throw new Error('La entrada estándar supera 16 KiB.');
  const request: AnalyzeRequest = {
    contractVersion: CONTRACT_VERSION,
    clientRevision: revision,
    source,
    stdin,
  };
  if (!isAnalyzeRequest(request))
    throw new Error('La fuente o revisión no cumple el contrato de análisis.');
  const response = await fetch('/api/v1/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    signal: AbortSignal.any([signal, AbortSignal.timeout(20_000)]),
  });
  if (!response.ok) {
    const retry = response.headers.get('Retry-After');
    throw new Error(
      (messages[response.status] ?? 'No se pudo completar el análisis.') +
        (response.status === 429 && retry && /^\d{1,4}$/.test(retry)
          ? ` Reintenta en ${retry} s.`
          : ''),
    );
  }
  const result = await readAnalyzeResponse(await readBounded(response), request);
  if (!result) throw new Error('La respuesta no cumple el contrato para esta revisión de código.');
  return freeze(result);
}
