import type { RuntimeState } from '@rustor/contracts-web';
import { type Edge, MarkerType } from '@xyflow/react';

import {
  type RuntimeItem,
  runtimeItems,
  runtimePointerTarget,
  runtimeValueDescription,
} from './runtime';
import type { MemoryNode } from './scene';

export type RuntimeRow = { item: RuntimeItem; targets: string[]; pointers: RuntimeItem[] };

export function runtimeRows(root: RuntimeItem, values: RuntimeItem[]): RuntimeRow[] {
  const descendants = values.filter((item) => item.rootId === root.id);
  const collapsed: string[] = [];
  return descendants
    .filter((item) => {
      if (collapsed.some((id) => item.id.startsWith(`${id}/`))) return false;
      if (item.value.type === 'Adt' && item.value.value.alloc_kind) collapsed.push(item.id);
      return true;
    })
    .map((item) => {
      const included = descendants.filter(
        (candidate) =>
          candidate.id === item.id ||
          (collapsed.includes(item.id) && candidate.id.startsWith(`${item.id}/`)),
      );
      return {
        item,
        targets: included.map((candidate) => candidate.id),
        pointers: included.filter((candidate) => candidate.value.type === 'Pointer'),
      };
    });
}

export function createRuntimeScene(runtime: RuntimeState): {
  nodes: MemoryNode[];
  edges: Edge[];
  height: number;
} {
  const { frames, values } = runtimeItems(runtime);
  const roots = values.filter((item) => item.id === item.rootId);
  const nodes: MemoryNode[] = [];
  const edges: Edge[] = [];
  let stackY = 82;
  let heapY = 82;
  for (const frame of frames) {
    nodes.push({
      id: frame.id,
      type: 'memory',
      position: { x: 16, y: stackY },
      width: 332,
      selectable: false,
      focusable: false,
      data: {
        title: frame.name,
        subtitle: `Invocación ${frame.index + 1}`,
        value: '',
        state: 'Activo',
        tone: 'primary',
        category: 'scope',
      },
    });
    stackY += 38;
    for (const item of roots.filter(
      (item) => item.frameId === runtime.stack.frames[frame.index]?.id,
    )) {
      const rows = runtimeRows(item, values);
      nodes.push({
        id: item.id,
        type: 'memory',
        position: { x: 28, y: stackY },
        width: 316,
        ariaLabel: `${item.label}, ${runtimeValueDescription(item.value)}`,
        ariaRole: 'group',
        data: {
          title: item.label,
          subtitle: runtimeValueDescription(item.value),
          value: item.path,
          state: item.moved ? 'Movido' : 'Vivo',
          tone: 'primary',
          category: 'runtime',
          runtimeRows: rows,
        },
      });
      stackY += 76 + rows.length * 30;
    }
    stackY += 22;
  }
  for (const item of roots.filter((item) => item.kind === 'heap')) {
    const rows = runtimeRows(item, values);
    nodes.push({
      id: item.id,
      type: 'memory',
      position: { x: 425, y: heapY },
      width: 330,
      ariaLabel: `${item.label}, ${runtimeValueDescription(item.value)}`,
      ariaRole: 'group',
      data: {
        title: item.label,
        subtitle: runtimeValueDescription(item.value),
        value: 'Asignación observada',
        state: 'Asignado',
        tone: 'turquoise',
        category: 'runtime',
        runtimeRows: rows,
      },
    });
    heapY += 76 + rows.length * 30;
  }
  for (const pointer of values.filter((item) => item.value.type === 'Pointer' && !item.moved)) {
    const target = runtimePointerTarget(runtime, pointer);
    if (!target) continue;
    const owned = values.some(
      (item) =>
        item.rootId === pointer.rootId &&
        pointer.id.startsWith(`${item.id}/`) &&
        item.value.type === 'Adt' &&
        item.value.value.alloc_kind,
    );
    edges.push({
      id: `runtime-edge:${pointer.id}`,
      source: pointer.rootId,
      target: target.rootId,
      sourceHandle: `source:${pointer.id}`,
      targetHandle: `target:${target.id}`,
      label: owned ? 'propiedad' : 'puntero',
      markerEnd: { type: MarkerType.ArrowClosed, color: owned ? '#71DED3' : '#B0C6FF' },
      style: {
        stroke: owned ? '#71DED3' : '#B0C6FF',
        strokeDasharray: owned ? undefined : '5 4',
        strokeWidth: 1.7,
      },
      labelStyle: { fill: '#B0B8C6', fontSize: 10 },
      ariaLabel: `${pointer.path} apunta a ${target.path}`,
    });
  }
  const height = Math.max(stackY, heapY, 500) + 32;
  for (const [id, title, x] of [
    ['runtime-stack', 'Stack', 0],
    ['runtime-heap', 'Heap', 397],
  ] as const) {
    nodes.unshift({
      id,
      type: 'memory',
      position: { x, y: 0 },
      width: id === 'runtime-stack' ? 370 : 400,
      height,
      selectable: false,
      focusable: false,
      zIndex: -2,
      data: {
        title,
        subtitle: id === 'runtime-stack' ? 'Marcos de llamadas' : 'Asignaciones y campos',
        value: '',
        state: '',
        tone: 'muted',
        category: 'region',
      },
    });
  }
  return { nodes, edges, height };
}
