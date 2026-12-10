import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'vitest';
import { isAnalyzeRequest, isDiagnostic, isProgram, readAnalyzeResponse, readTrace } from '@rustor/contracts-web';

async function fixture(path) {
  return JSON.parse(await readFile(new URL(`../../../${path}`, import.meta.url), 'utf8'));
}

const [request, { ast }, diagnostic, trace] = await Promise.all([
  fixture('examples/contracts/request-move.json'),
  fixture('examples/language/t02-move-string-multilinea/expected.json'),
  fixture('examples/contracts/diagnostic-move.json'),
  fixture('docs/arquitectura/ejemplos/traza-move.json'),
]);

test('accepts the canonical request, AST, diagnostic and design trace', async () => {
  assert.ok(isAnalyzeRequest(request));
  assert.ok(isProgram(ast, request.source));
  assert.ok(isDiagnostic(diagnostic, request.source));
  assert.deepEqual(await readTrace(trace), trace);
  assert.equal(trace.modelVersion, 'design-fixture-only');
  assert.deepEqual(trace.snapshots.map(({ index }) => index), [0, 1, 2, 3, 4]);
  const [declared, moved, freed] = trace.snapshots.slice(1, 4);
  assert.equal(declared.heap[0].id, moved.heap[0].id);
  assert.equal(declared.heap[0].ownerBindingId, declared.bindings[0].id);
  assert.equal(moved.heap[0].ownerBindingId, moved.bindings[1].id);
  assert.equal(moved.bindings[0].state, 'moved');
  assert.equal(moved.bindings[0].value, null);
  assert.equal(freed.heap[0].state, 'freed');
  assert.equal(trace.snapshots.flatMap(({ events }) => events).filter(({ kind }) => kind === 'free').length, 1);
});

test('rejects unknown fields and kinds, malformed ranges and tampered hashes', async () => {
  assert.equal(isAnalyzeRequest({ ...request, image: 'otra' }), false);
  assert.equal(isAnalyzeRequest({ ...request, clientRevision: 2 ** 53 }), false);
  assert.equal(isAnalyzeRequest({ ...request, source: '\ud800' }), false);
  const badAst = structuredClone(ast);
  badAst.main.body.statements[0].initializer.kind = 'other';
  assert.equal(isProgram(badAst, request.source), false);
  assert.equal(isDiagnostic({ ...diagnostic, span: { start: 10, end: 9 } }, request.source), false);
  const unicodeDiagnostic = { ...diagnostic, related: [] };
  assert.equal(isDiagnostic({ ...unicodeDiagnostic, span: { start: 2, end: 3 } }, 'á🚀\r\nz'), false);
  assert.equal(isDiagnostic({ ...unicodeDiagnostic, span: { start: 5, end: 7 } }, 'á🚀\r\nz'), false);
  assert.equal(isDiagnostic({ ...unicodeDiagnostic, span: { start: 1, end: 3 } }, 'á🚀\r\nz'), true);
  assert.equal(await readTrace({ ...trace, sourceSha256: '0'.repeat(64) }), null);
  const invalidTrace = structuredClone(trace);
  invalidTrace.snapshots[2].heap[0].ownerBindingId = invalidTrace.snapshots[2].bindings[0].id;
  assert.equal(await readTrace(invalidTrace), null);
});

test('binds a response to the exact source and request revision', async () => {
  const response = {
    outcome: 'trace', contractVersion: '0.1', requestId: 'request:fixture', clientRevision: 1,
    sourceSha256: trace.sourceSha256, trace,
  };
  assert.deepEqual(await readAnalyzeResponse(response, request), response);
  assert.equal(await readAnalyzeResponse(response, { ...request, clientRevision: 2 }), null);
  assert.equal(await readAnalyzeResponse(response, { ...request, source: request.source.replaceAll('\n', '\r\n') }), null);
});
