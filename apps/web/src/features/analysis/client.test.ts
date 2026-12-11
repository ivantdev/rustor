import { afterEach, describe, expect, it, vi } from 'vitest';

import move from '@/fixtures/move.json';

import { analyzeSource } from './client';

afterEach(() => vi.unstubAllGlobals());
const signal = () => new AbortController().signal;
const body = () => ({
  outcome: 'trace',
  contractVersion: '0.2',
  requestId: 'test',
  clientRevision: 1,
  sourceSha256: move.sourceSha256,
  stdinSha256: move.stdinSha256,
  trace: move,
});
describe('HTTP integration (explicit controlled doubles, not a real backend)', () => {
  it('sends only exact source/revision/contract and validates returned trace', async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json(body()));
    vi.stubGlobal('fetch', fetcher);
    const result = await analyzeSource(move.source, '', 1, signal());
    expect(result.outcome).toBe('trace');
    expect(JSON.parse(fetcher.mock.calls[0]![1].body)).toEqual({
      contractVersion: '0.2',
      clientRevision: 1,
      source: move.source,
      stdin: '',
    });
  });
  it.each([413, 422, 429, 503, 504])(
    'distinguishes HTTP %s without publishing a trace',
    async (status) => {
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue(new Response(null, { status, headers: { 'Retry-After': '2' } })),
      );
      await expect(analyzeSource(move.source, '', 1, signal())).rejects.toThrow();
    },
  );
  it('rejects mismatched revision and source hash', async () => {
    for (const replacement of [{ clientRevision: 0 }, { sourceSha256: '0'.repeat(64) }]) {
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue(Response.json({ ...body(), ...replacement })),
      );
      await expect(analyzeSource(move.source, '', 1, signal())).rejects.toThrow('revisión');
    }
  });
  it('rejects source above limit before sending HTTP', async () => {
    const fetcher = vi.fn();
    vi.stubGlobal('fetch', fetcher);
    await expect(analyzeSource('😀'.repeat(4097), '', 1, signal())).rejects.toThrow('16 KiB');
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('accepts the diagnostic envelope and rejects invalid spans', async () => {
    const { trace, ...header } = body();
    const diagnostics = {
      ...header,
      outcome: 'diagnostics',
      stage: 'compile',
      diagnostics: trace.diagnostics,
    };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(diagnostics)));
    expect((await analyzeSource(move.source, '', 1, signal())).outcome).toBe('diagnostics');

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        Response.json({
          ...diagnostics,
          diagnostics: [{ ...trace.diagnostics[0], span: { start: 0, end: 999 } }],
        }),
      ),
    );
    await expect(analyzeSource(move.source, '', 1, signal())).rejects.toThrow('contrato');
  });
  it('propagates cancellation to fetch', async () => {
    const controller = new AbortController();
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_url, init: RequestInit) =>
          new Promise((_resolve, reject) => {
            init.signal?.addEventListener(
              'abort',
              () => reject(new DOMException('Aborted', 'AbortError')),
              { once: true },
            );
          }),
      ),
    );
    const pending = analyzeSource(move.source, '', 1, controller.signal);
    controller.abort();
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  });
});
