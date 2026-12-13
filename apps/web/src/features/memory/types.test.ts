import type { RuntimeState } from '@rustor/contracts-web';
import { describe, expect, it } from 'vitest';

import { parseTrace } from '@/features/trace/validation';
import move from '@/fixtures/move.json';

import { lifetimeLanes } from './lifetimes';
import { runtimeItems } from './runtime';
import { valueType } from './runtimePresentation';
import { createTableModel } from './tableModel';
import { tableColumns } from './tableSizing';

describe('compiler types across views', () => {
  it('preserves Rust types in scopes, stack and lifetimes independently of values', async () => {
    const trace = structuredClone(await parseTrace(move));
    const step = trace.snapshots[0]!;
    step.runtime = {
      stack: {
        frames: [
          {
            id: 'frame:1',
            name: 'main',
            location: null,
            threadId: 0,
            locals: [
              {
                name: 'byte',
                rustType: 'u8',
                value: { type: 'Uint', value: '3' },
                moved_paths: [],
              },
              {
                name: 'index',
                rustType: 'usize',
                value: { type: 'Uint', value: '3' },
                moved_paths: [],
              },
              {
                name: 's',
                rustType: '&[u8]',
                value: { type: 'Unallocated', value: { alloc_id: null } },
                moved_paths: [],
              },
              {
                name: 'text',
                rustType: '&str',
                value: { type: 'Unallocated', value: { alloc_id: null } },
                moved_paths: [],
              },
              {
                name: 'total',
                rustType: 'i64',
                value: { type: 'Int', value: '3' },
                moved_paths: [],
              },
            ],
          },
        ],
      },
      heap: { ids: [], locations: [] },
      stdinOffset: 0,
      stderr: '',
    };
    trace.snapshots = [step];
    const before = JSON.stringify(trace);
    const model = createTableModel(step);
    const lanes = lifetimeLanes(trace);
    for (const [name, type] of [
      ['byte', 'u8'],
      ['index', 'usize'],
      ['s', '&[u8]'],
      ['text', '&str'],
      ['total', 'i64'],
    ]) {
      expect(model.rows.scopes.find((row) => row.label === name)?.type).toBe(type);
      expect(model.rows.stack.find((row) => row.label === name)?.type).toBe(type);
      expect(lanes.find((lane) => lane.label === name)?.type).toBe(type);
    }
    expect(JSON.stringify(trace)).toBe(before);
  });

  it('identifies missing legacy types and never invents a numeric width', () => {
    expect(valueType({ type: 'Uint', value: '255' })).toContain('no registrado');
    expect(valueType({ type: 'Int', value: '3' }, 'i128')).toBe('i128');
    expect(valueType({ type: 'Float', value: '0.5' }, 'f32')).toBe('f32');
    expect(
      valueType({ type: 'Unallocated', value: { alloc_id: null } }, '&mut std::vec::Vec<u16>'),
    ).toBe('&mut Vec<u16>');
  });

  it('does not propagate the enclosing type to captured fields', () => {
    const runtime: RuntimeState = {
      stack: {
        frames: [
          {
            id: 'f',
            name: 'main',
            location: null,
            locals: [
              {
                name: 'wrapper',
                rustType: 'Wrapper',
                moved_paths: [],
                value: {
                  type: 'Adt',
                  value: {
                    name: 'Wrapper',
                    variant: null,
                    alloc_kind: null,
                    fields: [['count', { type: 'Uint', value: '1' }]],
                  },
                },
              },
            ],
          },
        ],
      },
      heap: { ids: [], locations: [] },
      stdinOffset: 0,
      stderr: '',
    };
    const values = runtimeItems(runtime).values;
    expect(values[0]?.rustType).toBe('Wrapper');
    expect(values[1]?.rustType).toBeUndefined();
  });

  it('separates repeated calls and threads in lifetime contexts', async () => {
    const trace = structuredClone(await parseTrace(move));
    const step = trace.snapshots[0]!;
    const frame = {
      name: 'calculate',
      location: null,
      locals: [
        {
          id: 'x',
          name: 'x',
          rustType: 'u32',
          value: { type: 'Uint' as const, value: '1' },
          moved_paths: [],
        },
      ],
    };
    step.runtime = {
      stack: {
        frames: [
          { ...frame, id: 'f1', threadId: 0 },
          { ...frame, id: 'f2', threadId: 1 },
        ],
      },
      heap: { ids: [], locations: [] },
      stdinOffset: 0,
      stderr: '',
    };
    trace.snapshots = [step];
    const lanes = lifetimeLanes(trace);
    expect(new Set(lanes.map((lane) => lane.group)).size).toBe(2);
    expect(lanes[0]?.group).toContain('Hilo 0');
    expect(lanes[1]?.group).toContain('Hilo 1');
    expect(createTableModel(step).rows.stack.filter((row) => row.group)).toHaveLength(2);
  });

  it('budgets state text and both port gutters in compact tables', () => {
    const row = {
      id: 'r',
      entityId: 'r',
      label: 's',
      type: '&[u8]',
      value: '↗',
      state: 'Compartido',
    };
    for (const table of ['scopes', 'stack', 'heap'] as const) {
      const columns = tableColumns(table, [row]);
      expect(columns.at(-1)).toBeGreaterThanOrEqual(row.state.length * 6.7 + 48);
    }
  });
});
