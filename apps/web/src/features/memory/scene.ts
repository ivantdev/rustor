import type { Snapshot } from '@rustor/contracts-web';
import { type Edge, MarkerType, type Node } from '@xyflow/react';

import { type MemoryField, bindingFields, bindingName, scopeName, utf8Bytes } from './presentation';
import { type RuntimeRow, createRuntimeScene } from './runtimeScene';

export type MemoryData = {
  title: string;
  subtitle: string;
  value: string;
  state: string;
  tone: 'primary' | 'turquoise' | 'lavender' | 'muted';
  category: 'binding' | 'heap' | 'scope' | 'region' | 'runtime';
  runtimeRows?: RuntimeRow[];
  onSelect?: (id: string) => void;
  selectedId?: string | null;
  fields?: MemoryField[];
  bytes?: number[];
  owner?: string;
  inactive?: boolean;
};
export type MemoryNode = Node<MemoryData, 'memory'>;
export const stateLabel = (state: string) =>
  ({
    live: 'Vivo',
    moved: 'Movido',
    dropped: 'Destruido',
    allocated: 'Asignado',
    freed: 'Liberado',
    active: 'Activo',
    ended: 'Terminado',
  })[state] ?? state;
export function describeValue(binding: Snapshot['bindings'][number]): string {
  const value = binding.value;
  if (!value) return 'Sin valor accesible';
  switch (value.kind) {
    case 'i32':
    case 'bool':
      return String(value.value);
    case 'string':
      return `Posee ${value.allocationId}`;
    case 'reference':
      return `${value.mutable ? '&mut' : '&'} → ${value.targetBindingId}`;
  }
}
export function createScene(
  step: Snapshot,
  includeInactive = true,
): { nodes: MemoryNode[]; edges: Edge[]; height: number } {
  if (step.runtime) return createRuntimeScene(step.runtime);
  const scopes = step.scopes.filter((s) => includeInactive || s.active);
  const bindings = step.bindings.filter(
    (b) => scopes.some((s) => s.id === b.scopeId) && (includeInactive || b.state === 'live'),
  );
  const heaps = step.heap.filter((h) => includeInactive || h.state === 'allocated');
  const nodes: MemoryNode[] = [];
  let top = 82;
  for (const scope of scopes) {
    const items = bindings.filter((b) => b.scopeId === scope.id);
    const height = Math.max(120, items.length * 158 + 42);
    nodes.push({
      id: scope.id,
      type: 'memory',
      position: { x: 12, y: top },
      width: 334,
      height,
      selectable: false,
      focusable: false,
      zIndex: -1,
      data: {
        title: scopeName(step, scope.id),
        subtitle: scope.parentId ? 'ámbito anidado' : 'fn main()',
        value: '',
        state: scope.active ? 'Activo' : 'Terminado',
        tone: 'primary',
        category: 'scope',
      },
    });
    items.forEach((binding, i) =>
      nodes.push({
        id: binding.id,
        type: 'memory',
        position: { x: 26, y: top + 38 + i * 158 },
        width: 310,
        ariaLabel: `${binding.name}, ${binding.type}, ${stateLabel(binding.state)}, ${describeValue(binding)}`,
        ariaRole: 'group',
        data: {
          title: binding.name,
          subtitle: `${binding.type}${binding.mutable ? ' · mut' : ''}`,
          value: describeValue(binding),
          state: stateLabel(binding.state),
          fields: bindingFields(binding, step),
          inactive: binding.state !== 'live',
          tone:
            binding.state !== 'live'
              ? 'muted'
              : binding.value?.kind === 'reference'
                ? binding.value.mutable
                  ? 'lavender'
                  : 'primary'
                : binding.type === 'String'
                  ? 'turquoise'
                  : 'primary',
          category: 'binding',
        },
      }),
    );
    top += height + 20;
  }
  heaps.forEach((heap, i) =>
    nodes.push({
      id: heap.id,
      type: 'memory',
      position: { x: 448, y: 120 + i * 200 },
      width: 310,
      ariaLabel: `${heap.id}, String, ${stateLabel(heap.state)}`,
      ariaRole: 'group',
      data: {
        title: heap.id,
        subtitle: 'bytes UTF-8',
        value: heap.content === null ? 'Contenido liberado' : JSON.stringify(heap.content),
        bytes: heap.content === null ? undefined : utf8Bytes(heap.content),
        owner: heap.ownerBindingId ? bindingName(step, heap.ownerBindingId) : undefined,
        inactive: heap.state === 'freed',
        state: stateLabel(heap.state),
        tone: heap.state === 'freed' ? 'muted' : 'turquoise',
        category: 'heap',
      },
    }),
  );
  const height = Math.max(430, top + 12, 160 + heaps.length * 200);
  if (scopes.length || heaps.length) {
    for (const [title, x, subtitle] of [
      ['Stack', 0, 'variables y descriptores'],
      ['Heap', 432, 'contenido de String'],
    ] as const) {
      nodes.unshift({
        id: `region:${title}`,
        type: 'memory',
        position: { x, y: 30 },
        width: 344,
        height: height - 30,
        selectable: false,
        focusable: false,
        zIndex: -2,
        data: { title, subtitle, value: '', state: '', tone: 'muted', category: 'region' },
      });
    }
  }
  const edges: Edge[] = [];
  for (const binding of bindings) {
    if (binding.state !== 'live' || !step.scopes.some((s) => s.id === binding.scopeId && s.active))
      continue;
    const value = binding.value;
    if (
      value?.kind === 'string' &&
      heaps.some((h) => h.id === value.allocationId && h.state === 'allocated')
    ) {
      edges.push({
        id: `owner:${binding.id}`,
        source: binding.id,
        target: value.allocationId,
        label: 'ptr · posee',
        type: 'default',
        markerEnd: { type: MarkerType.ArrowClosed, color: '#5EEAD4', width: 18, height: 18 },
        style: { stroke: '#5EEAD4', strokeWidth: 2 },
        labelStyle: { fill: '#5EEAD4', fontSize: 11 },
        labelBgPadding: [6, 4],
      });
    }
    if (
      value?.kind === 'reference' &&
      bindings.some((b) => b.id === value.targetBindingId && b.state === 'live') &&
      step.loans.some((l) => l.id === value.loanId && l.state === 'active')
    ) {
      const color = value.mutable ? '#C4B5FD' : '#91B9FF';
      edges.push({
        id: `loan:${value.loanId}`,
        source: binding.id,
        target: value.targetBindingId,
        label: value.mutable ? '&mut · exclusivo' : '& · compartido',
        type: 'smoothstep',
        markerEnd: { type: MarkerType.ArrowClosed, color, width: 18, height: 18 },
        style: { stroke: color, strokeWidth: 2, strokeDasharray: '5 4' },
        labelStyle: { fill: color, fontSize: 11 },
        labelBgPadding: [6, 4],
      });
    }
  }
  return { nodes, edges, height };
}
