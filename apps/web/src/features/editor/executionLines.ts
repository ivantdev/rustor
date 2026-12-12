import type { Trace } from '@rustor/contracts-web';

export type LineOccurrence = { index: number; name: string; call: number; depth: number };

// Original UTF-16 offsets preserve BOM, CRLF and non-ASCII source correlation.
export function executionLines(trace: Trace): Map<number, LineOccurrence[]> {
  const lines = new Map<number, LineOccurrence[]>();
  const starts = [0];
  for (let index = 0; index < trace.source.length; index++)
    if (trace.source[index] === '\n') starts.push(index + 1);
  const lineAt = (offset: number) => {
    let low = 0;
    let high = starts.length;
    while (low + 1 < high) {
      const middle = (low + high) >>> 1;
      if (starts[middle]! <= offset) low = middle;
      else high = middle;
    }
    return low + 1;
  };
  const calls = new Map<string, number>();
  const counts = new Map<string, number>();
  const previous = new Map<string, string>();
  for (const step of trace.snapshots) {
    if (!step.span || step.events.some((event) => event.kind === 'start' || event.kind === 'end'))
      continue;
    const frames = step.runtime?.stack.frames;
    const frame = frames?.at(-1);
    const name = frame?.name ?? step.frames.at(-1)?.name ?? 'main';
    const id = frame?.id ?? step.frames.at(-1)?.id ?? name;
    if (!calls.has(id)) {
      const ordinal = (counts.get(name) ?? 0) + 1;
      counts.set(name, ordinal);
      calls.set(id, ordinal);
    }
    const key = `${id}:${step.span.start}:${step.span.end}`;
    if (key === previous.get(id)) continue;
    previous.set(id, key);
    const occurrence = {
      index: step.index,
      name,
      call: calls.get(id)!,
      depth: frames?.length ?? step.frames.length,
    };
    // Only the recorded statement's starting line is a navigation point.
    // A for/if span can contain an unexecuted body: never invent hits for it.
    const line = lineAt(step.span.start);
    const entries = lines.get(line) ?? [];
    entries.push(occurrence);
    lines.set(line, entries);
  }
  return lines;
}
