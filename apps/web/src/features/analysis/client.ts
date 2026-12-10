import { SOURCE_LIMIT, byteLength, parseTrace, sourceHash } from '@/features/trace/validation';
import type { Diagnostic, Trace } from '@/integrations/contracts/trace.generated';

export type AnalysisResult =
  | { outcome: 'trace'; trace: Trace }
  | { outcome: 'diagnostics'; diagnostics: Diagnostic[]; stage: string };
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
  const decoder = new TextDecoder();
  let text = '';
  let bytes = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 9 * 1024 * 1024) throw new Error('La respuesta supera 9 MiB.');
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode()) as unknown;
  } finally {
    await reader.cancel();
    reader.releaseLock();
  }
}

export async function analyzeSource(
  source: string,
  revision: number,
  signal: AbortSignal,
): Promise<AnalysisResult> {
  if (byteLength(source) > SOURCE_LIMIT) throw new Error('El programa supera 16 KiB.');
  const response = await fetch('/api/v1/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contractVersion: '0.1', clientRevision: revision, source }),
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
  const data = await readBounded(response);
  if (
    !data ||
    typeof data !== 'object' ||
    !('outcome' in data) ||
    !('contractVersion' in data) ||
    data.contractVersion !== '0.1' ||
    !('requestId' in data) ||
    typeof data.requestId !== 'string' ||
    !('clientRevision' in data) ||
    data.clientRevision !== revision ||
    !('sourceSha256' in data) ||
    data.sourceSha256 !== (await sourceHash(source))
  )
    throw new Error('La respuesta no corresponde a esta revisión de código.');
  if (data.outcome === 'trace' && 'trace' in data) {
    const trace = await parseTrace(data.trace);
    if (
      trace.source !== source ||
      trace.clientRevision !== revision ||
      trace.sourceSha256 !== data.sourceSha256
    )
      throw new Error('La traza no corresponde a la fuente analizada.');
    return { outcome: 'trace', trace };
  }
  // Reuse the trace diagnostic schema, never trust arbitrary messages/spans.
  if (
    data.outcome === 'diagnostics' &&
    'stage' in data &&
    ['syntax', 'support', 'compile', 'model'].includes(String(data.stage)) &&
    'diagnostics' in data
  ) {
    const { validateDiagnostics } = await import('./diagnostics');
    return {
      outcome: 'diagnostics',
      stage: String(data.stage),
      diagnostics: validateDiagnostics(data.diagnostics, source.length),
    };
  }
  throw new Error('El servicio devolvió un resultado desconocido.');
}
