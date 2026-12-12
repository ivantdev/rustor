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
  const legacyTrace = structuredClone(trace);
  delete legacyTrace.stdin;
  delete legacyTrace.stdinSha256;
  const migrated = await readTrace(legacyTrace);
  assert.equal(migrated.stdin, '');
  assert.equal(migrated.stdinSha256, trace.stdinSha256);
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
  assert.equal(isAnalyzeRequest({ ...request, stdin: 'á'.repeat(8192) }), true);
  assert.equal(isAnalyzeRequest({ ...request, stdin: `${'á'.repeat(8192)}a` }), false);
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
    outcome: 'trace', contractVersion: '0.2', requestId: 'request:fixture', clientRevision: 1,
    stdinSha256: trace.stdinSha256,
    sourceSha256: trace.sourceSha256, trace,
  };
  assert.deepEqual(await readAnalyzeResponse(response, request), response);
  assert.equal(await readAnalyzeResponse(response, { ...request, clientRevision: 2 }), null);
  assert.equal(await readAnalyzeResponse(response, { ...request, source: request.source.replaceAll('\n', '\r\n') }), null);
});

test('validates generic MIR runtime values, pointer bases, IDs, stdin offsets and limits', async () => {
  const runtimeTrace = structuredClone(trace);
  runtimeTrace.snapshots[1].runtime = {
    stack: {
      frames: [{
        id: 'frame:main:call0',
        name: 'main',
        location: { start: 0, end: runtimeTrace.source.indexOf('\n') },
        locals: [{
          name: 'node',
          moved_paths: [],
          value: {
            type: 'Adt',
            value: {
              name: 'Node',
              variant: null,
              alloc_kind: { type: 'Box' },
              fields: [
                ['next', {
                  type: 'Pointer',
                  value: {
                    path: {
                      segment: { type: 'Stack', value: { frame: 0, local: 'node' } },
                      parts: [{ type: 'Field', value: 1 }],
                    },
                    range: null,
                  },
                }],
                ['value', { type: 'Int', value: '9007199254740993' }],
              ],
            },
          },
        }],
      }],
    },
    heap: { locations: [{ type: 'Bool', value: true }], ids: ['heap:runtime:0'] },
    stdinOffset: 0,
    stderr: '',
  };
  assert.deepEqual(await readTrace(runtimeTrace), runtimeTrace);

  const scoped = structuredClone(runtimeTrace);
  const scopedFrame = scoped.snapshots[1].runtime.stack.frames[0];
  scopedFrame.scopes = [
    { id: 'for:outer', name: 'for', parentId: null, span: { start: 0, end: runtimeTrace.source.length } },
    { id: 'for:inner', name: 'for', parentId: 'for:outer', span: { start: 0, end: 2 } },
  ];
  scopedFrame.locals[0].scopeId = 'for:inner';
  assert.deepEqual(await readTrace(scoped), scoped);
  scopedFrame.scopes[0].parentId = 'for:inner';
  assert.equal(await readTrace(scoped), null, 'scope cycles are rejected');
  scopedFrame.scopes[0].parentId = null;
  scopedFrame.locals[0].scopeId = 'missing';
  assert.equal(await readTrace(scoped), null, 'unknown local scope is rejected');

  const badHeapPointer = structuredClone(runtimeTrace);
  badHeapPointer.snapshots[1].runtime.stack.frames[0].locals[0].value.value.fields[0][1].value.path.segment = {
    type: 'Heap', value: { index: 3 },
  };
  assert.equal(await readTrace(badHeapPointer), null);

  const duplicateFrame = structuredClone(runtimeTrace);
  duplicateFrame.snapshots[1].runtime.stack.frames.push(structuredClone(duplicateFrame.snapshots[1].runtime.stack.frames[0]));
  assert.equal(await readTrace(duplicateFrame), null);

  const badOffset = structuredClone(runtimeTrace);
  badOffset.snapshots[1].runtime.stdinOffset = 1;
  assert.equal(await readTrace(badOffset), null);

  const tooMuchStderr = structuredClone(runtimeTrace);
  tooMuchStderr.snapshots[1].runtime.stderr = 'x'.repeat(65 * 1024);
  assert.equal(await readTrace(tooMuchStderr), null);

  const deeplyNested = structuredClone(runtimeTrace);
  let nestedValue = { type: 'Bool', value: true };
  for (let index = 0; index < 180; index++) nestedValue = { type: 'Tuple', value: [nestedValue] };
  deeplyNested.snapshots[1].runtime.stack.frames[0].locals[0].value = nestedValue;
  assert.equal(await readTrace(deeplyNested), null);
});
