import { describe, expect, it } from 'vitest';

import { declarationSpans } from '@/features/editor/annotations';
import { parseTrace } from '@/features/trace/validation';
import borrow from '@/fixtures/borrow.json';
import move from '@/fixtures/move.json';

import { bindingExplanation, bindingFields, entityHistory } from './presentation';

describe('educational memory presentation', () => {
  it('counts UTF-8 bytes without inventing capacity or a physical address', async () => {
    const trace = structuredClone(await parseTrace(move));
    const step = trace.snapshots[1]!;
    step.heap[0]!.content = 'aé😀';
    const fields = bindingFields(step.bindings[0]!, step);
    expect(Object.fromEntries(fields.map((field) => [field.name, field.value]))).toEqual({
      ptr: 'heap:1',
      len: '7',
      cap: '—',
    });
    expect(fields[0]!.description).toContain('no es una dirección física');
  });

  it('does not expose the old descriptor after ownership moves', async () => {
    const trace = await parseTrace(move);
    const step = trace.snapshots[2]!;
    const moved = step.bindings.find((binding) => binding.state === 'moved')!;
    expect(bindingFields(moved, step).every((field) => field.value === '—')).toBe(true);
    expect(bindingExplanation(moved, step)).toContain('no copia sus bytes');
  });

  it('separates the last use of a borrow from destruction of its binding', async () => {
    const trace = await parseTrace(borrow);
    const step = trace.snapshots[3]!;
    const reference = step.bindings.find((binding) => binding.name === 'r')!;
    expect(reference.state).toBe('live');
    expect(bindingExplanation(reference, step)).toContain('no destruye');
    expect(
      entityHistory(trace, reference.id).map(({ index, event }) => [index, event.kind]),
    ).toContainEqual([3, 'borrow_end']);
  });

  it('links heap history to creation, ownership transfer and release without new events', async () => {
    const trace = await parseTrace(move);
    const history = entityHistory(trace, 'heap:1');
    expect(history.map(({ index, event }) => [index, event.kind])).toEqual([
      [1, 'declare'],
      [2, 'move'],
      [3, 'drop'],
      [3, 'free'],
    ]);
    expect(
      history.every(({ index, event }) => trace.snapshots[index]!.events.includes(event)),
    ).toBe(true);
  });
});

describe('declaration invalidation', () => {
  it('distinguishes shadowed names and keeps raw UTF-16 offsets through Unicode/CRLF', async () => {
    const trace = structuredClone(await parseTrace(move));
    const source =
      '// 😀\r\nfn main() {\r\n  let s = String::from("a");\r\n  {\r\n    let s = String::from("b");\r\n  }\r\n}\r\n';
    trace.source = source;
    const outerStart = source.indexOf('let s');
    const innerStart = source.lastIndexOf('let s');
    const outer = { ...trace.snapshots[1]!.bindings[0]!, id: 'outer', name: 's' };
    const inner = { ...outer, id: 'inner' };
    trace.snapshots.splice(3);
    trace.snapshots[1]!.span = { start: outerStart, end: source.indexOf(';', outerStart) + 1 };
    trace.snapshots[1]!.bindings = [outer];
    trace.snapshots[2]!.span = { start: innerStart, end: source.indexOf(';', innerStart) + 1 };
    trace.snapshots[2]!.bindings = [outer, inner];
    const spans = declarationSpans(trace);
    expect(spans.get('outer')).toEqual({ start: outerStart + 4, end: outerStart + 5 });
    expect(spans.get('inner')).toEqual({ start: innerStart + 4, end: innerStart + 5 });
  });
});
