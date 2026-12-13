import { createHash } from 'node:crypto';

import { describe, expect, it } from 'vitest';

import { createTableModel } from '@/features/memory/tableModel';
import borrow from '@/fixtures/borrow.json';
import move from '@/fixtures/move.json';

import { initialSession, sessionReducer } from './reducer';
import { parseTrace } from './validation';

const sourceHash = (source: string) => createHash('sha256').update(source, 'utf8').digest('hex');

describe('trace boundary and immutable playback', () => {
  it('validates the documented fixture without mutation and rejects a tampered hash', async () => {
    const trace = await parseTrace(move);
    expect(trace).toEqual(move);
    expect(Object.isFrozen(trace.snapshots[2]!.bindings)).toBe(true);
    await expect(parseTrace({ ...move, source: move.source + ' ' })).rejects.toThrow('hash');
  });
  it('rejects malformed variants, indices, spans and freed contents', async () => {
    const invalid = [
      { ...move, contractVersion: '999' },
      { ...move, snapshots: [] },
      { ...move, snapshots: [...move.snapshots, move.snapshots[0]] },
    ];
    for (const input of invalid) await expect(parseTrace(input)).rejects.toThrow();
    const badSpan = structuredClone(move);
    badSpan.snapshots[1]!.span = { start: 0, end: 999 };
    await expect(parseTrace(badSpan)).rejects.toThrow('contrato');
    const badFree = structuredClone(move);
    badFree.snapshots[3]!.heap[0]!.content = 'still live';
    await expect(parseTrace(badFree)).rejects.toThrow('contrato');
    const changedIdentity = structuredClone(move);
    changedIdentity.snapshots[2]!.bindings[0]!.name = 'reutilizado';
    await expect(parseTrace(changedIdentity)).rejects.toThrow('contrato');
  });
  it('preserves original UTF-8 source, CRLF, astral characters and UTF-16 ranges', async () => {
    const source = 'fn main() {\r\n// á 😀\r\n}\r\n';
    const trace = structuredClone(move);
    trace.source = source;
    trace.sourceSha256 = sourceHash(source);
    trace.diagnostics = [];
    trace.snapshots.forEach((s) => {
      s.span = { start: source.indexOf('😀'), end: source.indexOf('😀') + 2 };
    });
    expect((await parseTrace(trace)).source).toBe(source);
    expect(sourceHash(source)).not.toBe(sourceHash(source.replaceAll('\r\n', '\n')));
  });
  it('clamps direct seeks, replays 0 → final → 0 and keeps selection outside trace', async () => {
    const trace = await parseTrace(move);
    let state = sessionReducer(initialSession, {
      type: 'load',
      trace,
      revision: 2,
      provenance: 'demo',
    });
    const original = JSON.stringify(state.trace);
    state = sessionReducer(state, { type: 'seek', index: 999 });
    expect(state.cursor).toBe(4);
    state = sessionReducer(state, { type: 'select', id: 'binding:s2' });
    state = sessionReducer(state, { type: 'seek', index: -100 });
    expect(state.cursor).toBe(0);
    expect(JSON.stringify(state.trace)).toBe(original);
    state = sessionReducer(state, { type: 'seek', index: Number.NaN });
    expect(state.cursor).toBe(0);
  });
  it('keeps the old source when editing and atomically resets cursor/source on load', async () => {
    const trace = await parseTrace(move);
    let state = sessionReducer(initialSession, {
      type: 'load',
      trace,
      revision: 1,
      provenance: 'demo',
    });
    state = sessionReducer(state, { type: 'seek', index: 2 });
    state = sessionReducer(state, { type: 'edit', source: 'fn main() {}' });
    expect(state.trace?.source).toBe(move.source);
    expect(state.revision).toBe(2);
    state = sessionReducer(state, {
      type: 'load',
      trace: await parseTrace(borrow),
      revision: 3,
      provenance: 'import',
    });
    expect(state.draft).toBe(borrow.source);
    expect(state.cursor).toBe(0);
    expect(state.selectedId).toBeNull();
  });
  it('invalidates an analyzed result when stdin changes and restores the input on load', async () => {
    const trace = await parseTrace(move);
    let state = sessionReducer(initialSession, {
      type: 'load',
      trace,
      revision: 3,
      provenance: 'backend',
    });
    state = sessionReducer(state, { type: 'edit_stdin', stdin: 'á\r\n' });
    expect(state.trace?.stdin).toBe('');
    expect(state.stdinDraft).toBe('á\r\n');
    expect(state.revision).toBe(4);
    state = sessionReducer(state, {
      type: 'load',
      trace,
      revision: 5,
      provenance: 'import',
    });
    expect(state.stdinDraft).toBe(trace.stdin);
  });
  it('opens a backend result at its first visible value and preserves the initial snapshot', async () => {
    const trace = await parseTrace(move);
    const state = sessionReducer(initialSession, {
      type: 'load',
      trace,
      revision: 9,
      provenance: 'backend',
    });
    expect(state.cursor).toBe(1);
    expect(state.trace?.snapshots[1]?.bindings[0]?.name).toBe('s1');
    expect(state.draft).toBe(trace.source);
    expect(state.selectedId).toBeNull();
    expect(sessionReducer(state, { type: 'seek', index: 0 }).cursor).toBe(0);
    expect(state.trace).toBe(trace);
  });
  it('opens print-only results at their output and retains step zero for an empty program', async () => {
    const trace = structuredClone(await parseTrace(move));
    trace.snapshots.forEach((step) => {
      step.bindings = [];
      step.stdout = step.index >= 2 ? 'hola\n' : '';
    });
    const state = sessionReducer(initialSession, {
      type: 'load',
      trace,
      revision: 3,
      provenance: 'backend',
    });
    expect(state.cursor).toBe(2);
    trace.snapshots.forEach((step) => {
      step.stdout = '';
    });
    expect(
      sessionReducer(initialSession, {
        type: 'load',
        trace,
        revision: 4,
        provenance: 'backend',
      }).cursor,
    ).toBe(0);
  });
  it('opens an interrupted trace at the failure and preserves replay after editing', async () => {
    const trace = structuredClone(await parseTrace(move));
    trace.diagnostics.push({
      origin: 'model',
      severity: 'error',
      code: 'mir_execution_error',
      message: 'La interpretación se interrumpió.',
      explanation: null,
      span: null,
      related: [],
    });
    const state = sessionReducer(initialSession, {
      type: 'load',
      trace,
      provenance: 'backend',
      revision: 3,
    });
    expect(state.cursor).toBe(trace.snapshots.length - 1);
    expect(state.trace).toBe(trace);
    const edited = sessionReducer(state, { type: 'edit', source: 'fn main() {}' });
    expect(edited.trace).toBe(trace);
    expect(edited.cursor).toBe(state.cursor);
    expect(sessionReducer(edited, { type: 'seek', index: 1 }).cursor).toBe(1);
  });
});

describe('memory meaning', () => {
  it('moves ownership to s2 without reallocating or drawing a live arrow from s1', async () => {
    const trace = await parseTrace(move);
    const scene = createTableModel(trace.snapshots[2]!);
    expect(
      scene.links.filter((e) => e.kind === 'owner').map((e) => [e.sourceRow, e.targetRow]),
    ).toEqual([['binding:s2', 'heap:1']]);
    expect(scene.rows.stack.some((n) => n.id === 'binding:s1' && n.state === 'Movido')).toBe(true);
  });
  it('removes ownership edges at free/scope exit', async () => {
    const trace = await parseTrace(move);
    expect(createTableModel(trace.snapshots[3]!).links).toEqual([]);
    expect(createTableModel(trace.snapshots[4]!).links).toEqual([]);
  });
  it('points a borrow at a binding and ends the edge at last use, preserving the binding', async () => {
    const trace = await parseTrace(borrow);
    expect(
      createTableModel(trace.snapshots[2]!)
        .links.filter((e) => e.kind === 'loan')
        .map((e) => [e.sourceRow, e.targetRow]),
    ).toEqual([['binding:r', 'binding:x']]);
    expect(createTableModel(trace.snapshots[3]!).links.filter((e) => e.kind === 'loan')).toEqual(
      [],
    );
    expect(trace.snapshots[3]!.bindings.find((b) => b.name === 'r')?.state).toBe('live');
  });
});
