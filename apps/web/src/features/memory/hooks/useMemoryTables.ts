import type { Snapshot } from '@rustor/contracts-web';
import { type Edge, MarkerType, type Node, type OnNodesChange, useNodesStore } from '@xyflow/react';
import { useEffect, useMemo, useState } from 'react';

import type { Rect } from '@/features/memory/edgeRouting';
import {
  type TableId,
  type TableRow,
  createTableModel,
  visibleRow,
} from '@/features/memory/tableModel';
import { tableColumns } from '@/features/memory/tableSizing';
import {
  type Positions,
  isPositions,
  isStringList,
  readPreference,
  writePreference,
} from '@/features/workspace/storage';
import { useWorkspacePreference } from '@/hooks/useWorkspacePreference';

export const tableTitles: Record<TableId, string> = {
  scopes: 'Ámbitos y bindings',
  stack: 'Memoria Stack',
  heap: 'Memoria Heap',
};
const initialPositions = {
  scopes: { x: 0, y: 0 },
  stack: { x: 410, y: 0 },
  heap: { x: 410, y: 350 },
};
const colors = { binding: '#91B9FF', owner: '#5EEAD4', loan: '#C4B5FD', pointer: '#C4B5FD' };
type TableData = {
  table: TableId;
  title: string;
  region?: boolean;
  rows: TableRow[];
  allRows: TableRow[];
  collapsed: boolean;
  expanded: Set<string>;
  selectedId: string | null;
  ports: string[];
  activePorts: string[];
  onToggle: (id: string) => void;
  onExpand: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  onSelect: (id: string | null) => void;
};
export type TableNode = Node<TableData, 'table'>;
export type RoutedEdge = Edge<
  { obstacles: Rect[]; lane: number; sourceSide: 'left' | 'right'; targetSide: 'left' | 'right' },
  'routed'
>;

export function useMemoryTables(
  step: Snapshot,
  selectedId: string | null,
  onSelect: (id: string | null) => void,
) {
  const registeredHandles = useNodesStore((state) =>
    [...state.nodeLookup.values()]
      .flatMap((node) =>
        (['source', 'target'] as const).flatMap(
          (type) =>
            node.internals.handleBounds?.[type]?.map(
              (handle) => `${node.id}:${type}:${handle.id}`,
            ) ?? [],
        ),
      )
      .sort()
      .join('|'),
  );
  const handleSet = useMemo(() => new Set(registeredHandles.split('|')), [registeredHandles]);
  const model = useMemo(() => createTableModel(step), [step]);
  const [positions, setPositions] = useWorkspacePreference<Positions>(
    'table-positions',
    {},
    isPositions,
  );
  const [collapsed, setCollapsed] = useState<Set<string>>(
    () => new Set(readPreference('tables-collapsed', [], isStringList)),
  );
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(readPreference('rows-expanded', [], isStringList)),
  );
  const [measurements, setMeasurements] = useState<
    Record<string, { width: number; height: number }>
  >({});
  const [announcement, setAnnouncement] = useState('');
  const [selectedTables, setSelectedTables] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    writePreference('tables-collapsed', [...collapsed]);
  }, [collapsed]);
  useEffect(() => {
    writePreference('rows-expanded', [...expanded]);
  }, [expanded]);
  const toggle = <T>(state: Set<T>, id: T) => {
    const next = new Set(state);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  };
  const visible = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(model.rows).map(([table, rows]) => [
          table,
          rows.filter((row) => {
            if (table === 'heap') return !row.parent;
            if (table === 'stack' && row.parent && !rows.find((r) => r.id === row.parent)?.group)
              return false;
            let parent = row.parent;
            while (parent) {
              if (expanded.has(`fold:${parent}`)) return false;
              parent = rows.find((r) => r.id === parent)?.parent;
            }
            return true;
          }),
        ]),
      ) as Record<TableId, TableRow[]>,
    [model, expanded],
  );
  const allocations = model.rows.heap.filter((row) => !row.parent);
  const allocationPositions = new Map<string, { x: number; y: number }>();
  let nextAllocationY = Math.max(
    initialPositions.heap.y,
    (measurements.stack?.height ?? 250) + 100,
  );
  for (const root of allocations) {
    const id = `allocation:${root.id}`;
    allocationPositions.set(id, { x: initialPositions.heap.x, y: nextAllocationY });
    nextAllocationY += (measurements[id]?.height ?? 140) + 32;
  }
  const stackX = tableColumns('scopes', visible.scopes).reduce((a, b) => a + b, 0) + 80;
  const cards = [
    {
      id: 'scopes',
      table: 'scopes' as const,
      title: tableTitles.scopes,
      rows: visible.scopes,
      allRows: model.rows.scopes,
      position: initialPositions.scopes,
    },
    {
      id: 'stack',
      table: 'stack' as const,
      title: tableTitles.stack,
      rows: visible.stack,
      allRows: model.rows.stack,
      position: { ...initialPositions.stack, x: stackX },
    },
    ...allocations.map((root) => {
      const id = `allocation:${root.id}`;
      const position = allocationPositions.get(id)!;
      return {
        id,
        table: 'heap' as const,
        title: `${root.type} · ${root.label}`,
        rows: [root],
        allRows: model.rows.heap.filter(
          (row) => row.id === root.id || row.id.startsWith(`${root.id}/`),
        ),
        position: { ...position, x: stackX },
      };
    }),
  ];
  const rowCards = new Map(
    cards.flatMap((card) => card.allRows.map((row) => [`${card.table}:${row.id}`, card] as const)),
  );
  const cardFor = (table: TableId, row: string) => rowCards.get(`${table}:${row}`);
  const nodes: TableNode[] = cards.map((card) => ({
    id: card.id,
    type: 'table',
    position: positions[card.id] ?? card.position,
    width: collapsed.has(card.id)
      ? 248
      : tableColumns(card.table, card.rows).reduce((a, b) => a + b, 0),
    measured: measurements[card.id],
    dragHandle: '.table-drag-handle',
    selectable: true,
    selected: selectedTables.has(card.id),
    ariaRole: 'group',
    ariaLabel: card.title,
    focusable: true,
    data: {
      table: card.table,
      title: card.title,
      rows: card.rows,
      allRows: card.allRows,
      collapsed: collapsed.has(card.id),
      expanded,
      selectedId,
      ports: [
        ...new Set(
          model.links
            .flatMap((link) => [
              cardFor(link.source, link.sourceRow)?.id === card.id ? link.sourceRow : '',
              cardFor(link.target, link.targetRow)?.id === card.id ? link.targetRow : '',
            ])
            .filter(Boolean),
        ),
      ],
      activePorts: [],
      onToggle: (id) => setCollapsed((previous) => toggle(previous, id)),
      onExpand: (row) => setExpanded((previous) => toggle(previous, row)),
      onSelect: (entityId) => {
        onSelect(entityId);
      },
      onMove: (id, x, y) => {
        const moving = selectedTables.has(id)
          ? cards.filter((card) => selectedTables.has(card.id))
          : cards.filter((card) => card.id === id);
        setPositions((previous) => {
          const next = { ...previous };
          for (const card of moving) {
            const current = previous[card.id] ?? card.position;
            next[card.id] = { x: current.x + x, y: current.y + y };
          }
          return next;
        });
        setAnnouncement(
          moving.length > 1 ? `${moving.length} tablas desplazadas` : `${card.title} desplazada`,
        );
      },
    },
  }));
  const obstacles = nodes.map((n) => ({
    ...n.position,
    width: n.measured?.width ?? n.width!,
    height:
      n.measured?.height ??
      (collapsed.has(n.id) ? 42 : n.data.table === 'heap' ? 210 : 80 + n.data.rows.length * 38),
  }));
  const edges: RoutedEdge[] = model.links.flatMap((link, index) => {
    const sourceCard = cardFor(link.source, link.sourceRow);
    const targetCard = cardFor(link.target, link.targetRow);
    if (!sourceCard || !targetCard) return [];
    const source = nodes.find((node) => node.id === sourceCard.id)!;
    const target = nodes.find((node) => node.id === targetCard.id)!;
    // Expanded fields can own ports too. If a field is paged away or clipped
    // by its scroll viewport, attach to its closest visible ancestor instead.
    const renderedRows = (node: TableNode, type: 'source' | 'target') => [
      ...node.data.rows,
      ...node.data.allRows.filter((row) =>
        handleSet.has(`${node.id}:${type}:${type}:left:${row.id}`),
      ),
    ];
    const sourceRow = collapsed.has(source.id)
      ? link.sourceRow
      : visibleRow(link.sourceRow, renderedRows(source, 'source'), source.data.allRows);
    const targetRow = collapsed.has(target.id)
      ? link.targetRow
      : visibleRow(link.targetRow, renderedRows(target, 'target'), target.data.allRows);
    if (!sourceRow || !targetRow) return [];
    const sourceLeft = source.position.x;
    const targetLeft = target.position.x;
    const sourceWidth = source.width!;
    const targetWidth = target.width!;
    // Tables above/below one another share an outside lane. Opposite ports
    // would needlessly wrap the route around the bottom of the destination.
    const sourceSide = targetLeft + targetWidth <= sourceLeft ? 'left' : 'right';
    const targetSide = sourceLeft + sourceWidth <= targetLeft ? 'left' : 'right';
    if (
      !handleSet.has(`${source.id}:source:source:${sourceSide}:${sourceRow}`) ||
      !handleSet.has(`${target.id}:target:target:${targetSide}:${targetRow}`)
    )
      return [];
    const color = colors[link.kind];
    return [
      {
        id: link.id,
        type: 'routed',
        source: source.id,
        target: target.id,
        sourceHandle: `source:${sourceSide}:${sourceRow}`,
        targetHandle: `target:${targetSide}:${targetRow}`,
        label: link.label,
        selected:
          model.rows[link.source].find((r) => r.id === link.sourceRow)?.entityId === selectedId,
        markerEnd: { type: MarkerType.ArrowClosed, color, width: 10, height: 10 },
        style: {
          stroke: color,
          strokeWidth: 1.8,
          strokeDasharray: link.kind === 'loan' || link.kind === 'pointer' ? '5 4' : undefined,
        },
        ariaLabel: `${link.label}: ${link.sourceRow} → ${link.targetRow}`,
        data: { obstacles, lane: index % 4, sourceSide, targetSide },
      },
    ];
  });
  for (const edge of edges) {
    nodes.find((node) => node.id === edge.source)?.data.activePorts.push(edge.sourceHandle!);
    nodes.find((node) => node.id === edge.target)?.data.activePorts.push(edge.targetHandle!);
  }
  const heapNodes = nodes.filter((node) => node.data.table === 'heap');
  const left = heapNodes.length
    ? Math.min(...heapNodes.map((node) => node.position.x)) - 20
    : initialPositions.heap.x - 20;
  const top = heapNodes.length
    ? Math.min(...heapNodes.map((node) => node.position.y)) - 48
    : initialPositions.heap.y - 48;
  const right = heapNodes.length
    ? Math.max(...heapNodes.map((node) => node.position.x + node.width!)) + 20
    : initialPositions.heap.x + 530;
  const bottom = heapNodes.length
    ? Math.max(...heapNodes.map((node) => node.position.y + (node.measured?.height ?? 210))) + 20
    : initialPositions.heap.y + 180;
  nodes.unshift({
    id: 'heap-region',
    type: 'table',
    position: { x: left, y: top },
    width: right - left,
    height: bottom - top,
    measured: measurements['heap-region'],
    zIndex: -1,
    selectable: false,
    draggable: false,
    focusable: false,
    data: {
      ...nodes[0]!.data,
      region: true,
      table: 'heap',
      title: tableTitles.heap,
      rows: [],
      allRows: [],
    },
  });
  const onNodesChange: OnNodesChange<TableNode> = (changes) => {
    const selection = changes.getByType('select');
    if (selection.length)
      setSelectedTables((previous) => {
        const next = new Set(previous);
        for (const change of selection) {
          if (change.selected) next.add(change.id);
          else next.delete(change.id);
        }
        return next;
      });
    const moves = changes.getByType('position');
    if (moves.length)
      setPositions((previous) => {
        const next = { ...previous };
        for (const change of moves) if (change.position) next[change.id] = change.position;
        return next;
      });
    const sizes = changes.getByType('dimensions');
    if (sizes.length)
      setMeasurements((previous) => {
        const next = { ...previous };
        let changed = false;
        for (const change of sizes)
          if (
            change.dimensions &&
            (previous[change.id]?.width !== change.dimensions.width ||
              previous[change.id]?.height !== change.dimensions.height)
          ) {
            next[change.id] = change.dimensions;
            changed = true;
          }
        return changed ? next : previous;
      });
  };
  return {
    nodes,
    edges,
    announcement,
    clearTableSelection: () => setSelectedTables(new Set()),
    onNodesChange,
    announceMove: (id: string) => {
      const count = selectedTables.has(id)
        ? cards.filter((card) => selectedTables.has(card.id)).length
        : 1;
      setAnnouncement(
        count > 1
          ? `${count} tablas desplazadas`
          : `${cards.find((card) => card.id === id)?.title ?? 'Asignación'} desplazada`,
      );
    },
    reset: () => {
      setPositions({});
      setAnnouncement('Distribución restablecida');
    },
  };
}
