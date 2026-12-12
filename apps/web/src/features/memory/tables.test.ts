import type { RuntimeState } from '@rustor/contracts-web';
import { describe, expect, it } from 'vitest';

import { parseTrace } from '@/features/trace/validation';
import borrow from '@/fixtures/borrow.json';
import move from '@/fixtures/move.json';
import vectorRuntime from '@/fixtures/runtime-vector.json';

import { type Point, type Rect, connectionPath, routeLink } from './edgeRouting';
import { lifetimeLanes, lifetimeSegments } from './lifetimes';
import { runtimeItems } from './runtime';
import { createTableModel, visibleRow } from './tableModel';

function crossesInterior(a: Point, b: Point, r: Rect) {
  return a.x === b.x
    ? a.x > r.x &&
        a.x < r.x + r.width &&
        Math.max(a.y, b.y) > r.y &&
        Math.min(a.y, b.y) < r.y + r.height
    : a.y > r.y &&
        a.y < r.y + r.height &&
        Math.max(a.x, b.x) > r.x &&
        Math.min(a.x, b.x) < r.x + r.width;
}

describe('table links', () => {
  it('keeps only the current owner and leaves snapshots immutable', async () => {
    const trace = await parseTrace(move),
      before = JSON.stringify(trace);
    const model = createTableModel(trace.snapshots[2]!);
    expect(
      model.links
        .filter((link) => link.kind === 'owner')
        .map((link) => [link.sourceRow, link.targetRow]),
    ).toEqual([['binding:s2', 'heap:1']]);
    expect(model.rows.stack.find((row) => row.id === 'binding:s1')?.inactive).toBe(true);
    expect(createTableModel(trace.snapshots[3]!).links).toEqual([]);
    expect(JSON.stringify(trace)).toBe(before);
  });
  it('keeps the reference value visible after its loan ends', async () => {
    const trace = await parseTrace(borrow);
    expect(
      createTableModel(trace.snapshots[2]!)
        .links.filter((link) => link.kind === 'loan')
        .map((link) => [link.sourceRow, link.targetRow]),
    ).toEqual([['binding:r', 'binding:x']]);
    expect(createTableModel(trace.snapshots[3]!).links.some((link) => link.kind === 'loan')).toBe(
      false,
    );
    expect(
      createTableModel(trace.snapshots[3]!).links.some(
        (link) =>
          link.kind === 'pointer' &&
          link.sourceRow === 'binding:r' &&
          link.targetRow === 'binding:x',
      ),
    ).toBe(true);
    expect(
      createTableModel(trace.snapshots[3]!).rows.stack.some((row) => row.id === 'binding:r'),
    ).toBe(true);
  });
  it('anchors hidden nested fields to the closest visible parent', () => {
    const rows = [
      { id: 'root', entityId: 'root', label: '', type: '', value: '', state: '' },
      { id: 'root/field:0', entityId: 'root/field:0', label: '', type: '', value: '', state: '' },
    ];
    expect(visibleRow('root/field:0/index:2', rows)).toBe('root/field:0');
    expect(visibleRow('other', rows)).toBeUndefined();
  });
});

describe('consistent String summaries', () => {
  it('uses the same fields in core and MIR, preserving unknown capacity and trace data', async () => {
    const trace = await parseTrace(move);
    const core = trace.snapshots[2]!;
    const before = JSON.stringify(core);
    const row = createTableModel(core).rows.stack.find((item) => item.label === 's2')!;
    expect(row.value).toBe('String { len: 4, cap: — }');
    expect(row.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'ptr', value: 'heap:1' }),
        expect.objectContaining({ name: 'len', value: '4' }),
        expect.objectContaining({ name: 'cap', value: '—' }),
      ]),
    );
    const runtime = structuredClone(core);
    runtime.runtime = structuredClone(vectorRuntime) as RuntimeState;
    const mir = createTableModel(runtime).rows.stack.find((item) => item.label === 's2')!;
    expect(mir.value).toBe('String { len: 4, cap: 4 }');
    expect(row.value).toBe(mir.value.replace('cap: 4', 'cap: —'));
    expect(createTableModel(core).rows.stack.find((item) => item.label === 's1')?.value).toBe('—');
    expect(JSON.stringify(core)).toBe(before);
  });
});

describe('adaptive routes', () => {
  it('uses cubic tangents facing the ports in either table order', () => {
    expect(connectionPath({ x: 200, y: 80 }, { x: 400, y: 120 }, 'right', 'left', [])).toBe(
      'M 200 80 C 290 80, 310 120, 400 120',
    );
    expect(connectionPath({ x: 400, y: 80 }, { x: 200, y: 120 }, 'left', 'right', [])).toBe(
      'M 400 80 C 310 80, 290 120, 200 120',
    );
  });
  it('leaves an inset row port before routing around an intervening table', () => {
    const path = connectionPath({ x: 184, y: 80 }, { x: 616, y: 100 }, 'right', 'left', [
      { x: 0, y: 0, width: 200, height: 180 },
      { x: 300, y: 10, width: 180, height: 180 },
      { x: 600, y: 0, width: 200, height: 180 },
    ]);
    expect(path).toContain('Q');
    expect(path).toMatch(/^M 184 80/);
    expect(path).toMatch(/616 100$/);
  });
  for (const reversed of [false, true])
    it(`avoids all tables with ${reversed ? 'reversed' : 'normal'} order`, () => {
      const left = { x: 0, y: 0, width: 200, height: 180 },
        right = { x: 600, y: 0, width: 200, height: 180 },
        middle = { x: 300, y: 10, width: 180, height: 180 };
      const start = reversed ? { x: 600, y: 80 } : { x: 200, y: 80 },
        end = reversed ? { x: 200, y: 100 } : { x: 600, y: 100 };
      const path = routeLink(start, end, reversed ? 'left' : 'right', reversed ? 'right' : 'left', [
        left,
        middle,
        right,
      ]);
      expect(path[0]).toEqual(start);
      expect(path.at(-1)).toEqual(end);
      for (let i = 1; i < path.length; i++) {
        expect(path[i]!.x === path[i - 1]!.x || path[i]!.y === path[i - 1]!.y).toBe(true);
        for (const obstacle of [left, middle, right])
          expect(crossesInterior(path[i - 1]!, path[i]!, obstacle)).toBe(false);
      }
    });
  it('routes references around the outside of their own table', () => {
    const rect = { x: 50, y: 30, width: 500, height: 300 };
    const path = routeLink({ x: 550, y: 80 }, { x: 550, y: 220 }, 'right', 'right', [rect]);
    expect(path.some((p) => p.x > 550)).toBe(true);
    for (let i = 1; i < path.length; i++)
      expect(crossesInterior(path[i - 1]!, path[i]!, rect)).toBe(false);
  });
});

describe('lifetime timeline', () => {
  it('merges repeated observations and keeps an unobserved gap empty', () => {
    const cell = { state: 'Observado', tone: 'owner' as const, note: 'MIR' };
    const lane = {
      id: 'local',
      label: 'x',
      type: 'Int',
      group: 'main',
      cells: new Map([
        [1, cell],
        [2, { ...cell }],
        [4, cell],
      ]),
    };
    expect(
      lifetimeSegments(lane, 0, 5).map((segment) => [
        segment.start,
        segment.length,
        segment.cell?.state,
      ]),
    ).toEqual([
      [0, 1, undefined],
      [1, 2, 'Observado'],
      [3, 1, undefined],
      [4, 1, 'Observado'],
    ]);
  });
  it('joins adjacent equal states without inventing presence in gaps', async () => {
    const lane = lifetimeLanes(await parseTrace(borrow)).find((l) => l.label === 'x')!;
    const segments = lifetimeSegments(lane, 0, borrow.snapshots.length);
    expect(segments.reduce((sum, segment) => sum + segment.length, 0)).toBe(
      borrow.snapshots.length,
    );
    for (const segment of segments)
      for (let i = segment.start; i < segment.start + segment.length; i++)
        expect(segment.cell).toEqual(lane.cells.get(i));
  });
  it('separates binding existence from a loan ending', async () => {
    const trace = await parseTrace(borrow);
    const lanes = lifetimeLanes(trace);
    const reference = lanes.find((lane) => lane.label === 'r')!;
    expect(reference.cells.get(2)?.state).toBe('Préstamo activo');
    expect(reference.cells.get(3)?.state).toBe('Préstamo terminado');
    expect(lanes.find((lane) => lane.label === 'x')?.cells.get(2)?.state).toBe('Prestado');
  });
});

describe('MIR table fields', () => {
  it('keeps nested pointer endpoints reachable through collapsed ancestor rows', async () => {
    const step = structuredClone((await parseTrace(move)).snapshots[1]!);
    step.runtime = {
      stack: {
        frames: [
          {
            id: 'call:main:0',
            name: 'main',
            location: null,
            locals: [
              {
                name: 'root',
                moved_paths: [],
                value: {
                  type: 'Adt',
                  value: {
                    name: 'Node',
                    variant: null,
                    alloc_kind: { type: 'Box' },
                    fields: [
                      [
                        'ptr',
                        {
                          type: 'Pointer',
                          value: {
                            path: {
                              segment: { type: 'Heap', value: { index: 0 } },
                              parts: [{ type: 'Field', value: 0 }],
                            },
                            range: null,
                          },
                        },
                      ],
                    ],
                  },
                },
              },
            ],
          },
        ],
      },
      heap: {
        ids: ['H1'],
        locations: [
          {
            type: 'Adt',
            value: {
              name: 'Node',
              variant: null,
              alloc_kind: null,
              fields: [['value', { type: 'Int', value: '7' }]],
            },
          },
        ],
      },
      stdinOffset: 0,
      stderr: '',
    };
    const model = createTableModel(step);
    const link = model.links.find((l) => l.kind === 'owner')!;
    const roots = model.rows.stack.filter((row) => !row.parent);
    expect(link.sourceRow).toContain('/field:0');
    expect(visibleRow(link.sourceRow, roots, model.rows.stack)).toBe(roots[0]!.id);
    expect(
      visibleRow(
        link.targetRow,
        model.rows.heap.filter((row) => !row.parent),
        model.rows.heap,
      ),
    ).toBe('runtime-heap:H1');
    expect(model.rows.scopes[1]?.parent).toBe(model.rows.scopes[0]?.id);
    const before = JSON.stringify(step);
    expect(runtimeItems(step.runtime).values.length).toBe(4);
    expect(
      lifetimeLanes({ ...(await parseTrace(move)), snapshots: [step] })[0]?.cells.get(0)?.note,
    ).toContain('no registrados');
    expect(JSON.stringify(step)).toBe(before);
  });
});

// Captured from the user's String + vec![0; 26]; vec[1] = 1234 program,
// through the real single-container API (contract 0.2). No allocation metadata is invented.
describe('captured vector presentation', () => {
  it('uses the owner and captured capacity without exposing compiler wrappers', async () => {
    const step = structuredClone((await parseTrace(move)).snapshots[1]!);
    step.runtime = vectorRuntime as RuntimeState;
    const before = JSON.stringify(step.runtime);
    const model = createTableModel(step);
    const roots = model.rows.heap.filter((row) => !row.parent);
    expect(roots.map((row) => [row.owner, row.lengthCapacity])).toEqual([
      ['s2', '4 / 4'],
      ['vec', '26 / 26'],
    ]);
    expect(roots[0]?.value).toBe('"hola"');
    expect(roots[1]?.value).toContain('1234');
    expect(roots[1]?.details).toContainEqual({
      id: `${roots[1]!.id}/index:1`,
      name: '[1]',
      value: '1234',
      children: [],
    });
    expect(roots[1]?.details?.at(-1)?.name).toContain('último');
    expect(model.rows.stack.filter((row) => !row.parent).map((row) => row.label)).toEqual([
      's1',
      's2',
      'vec',
    ]);
    expect(JSON.stringify(step.runtime)).toBe(before);
  });
  it('does not infer an absent capacity from len or heap samples', async () => {
    const step = structuredClone((await parseTrace(move)).snapshots[1]!);
    step.runtime = JSON.parse(
      JSON.stringify(vectorRuntime).replaceAll('"cap"', '"not_capacity"'),
    ) as RuntimeState;
    expect(
      createTableModel(step)
        .rows.heap.filter((row) => !row.parent)
        .map((row) => row.lengthCapacity),
    ).toEqual(['4 / —', '26 / —']);
  });
});

// A user type named String is not std::string::String.
it('retains user-defined String fields instead of treating the name as a collection', async () => {
  const step = structuredClone((await parseTrace(move)).snapshots[1]!);
  step.runtime = structuredClone(vectorRuntime) as RuntimeState;
  step.runtime.stack.frames[0]!.locals[0]!.value = {
    type: 'Adt',
    value: {
      name: 'String',
      variant: null,
      alloc_kind: null,
      fields: [['label', { type: 'Int', value: '42' }]],
    },
  };
  step.runtime.stack.frames[0]!.locals[0]!.moved_paths = [];
  const row = createTableModel(step).rows.stack.find((item) => item.label === 's1')!;
  expect(row.details).toEqual([
    { id: `${row.id}/field:0`, name: 'label', value: '42', children: [] },
  ]);
});
