import type { Snapshot } from '@rustor/contracts-web';

import { bindingFields, scopeName, stateLabel, utf8Bytes } from './presentation';
import { runtimeItems, runtimePointerTarget } from './runtime';
import {
  type ValueField,
  collectionInfo,
  collectionSummary,
  compactValue,
  stringPreview,
  valueFields,
  valueType,
} from './runtimePresentation';

export type TableId = 'scopes' | 'stack' | 'heap';
export type TableRow = {
  id: string;
  entityId: string;
  label: string;
  type: string;
  value: string;
  state: string;
  depth?: number;
  group?: boolean;
  parent?: string;
  inactive?: boolean;
  details?: ValueField[];
  owner?: string;
  lengthCapacity?: string;
};
export type TableLink = {
  id: string;
  source: TableId;
  sourceRow: string;
  target: TableId;
  targetRow: string;
  kind: 'binding' | 'owner' | 'loan' | 'pointer';
  label: string;
};
export type TableModel = { rows: Record<TableId, TableRow[]>; links: TableLink[] };

export function createTableModel(step: Snapshot): TableModel {
  const rows: TableModel['rows'] = { scopes: [], stack: [], heap: [] };
  const links: TableLink[] = [];
  if (step.runtime) {
    const { frames, values } = runtimeItems(step.runtime);
    const valueById = new Map(values.map((item) => [item.id, item]));
    const ancestors = (id: string) => {
      const result = [];
      let parent = id.slice(0, id.lastIndexOf('/'));
      while (parent) {
        const item = valueById.get(parent);
        if (item) result.unshift(item);
        const slash = parent.lastIndexOf('/');
        if (slash < 0) break;
        parent = parent.slice(0, slash);
      }
      return result;
    };
    for (const frame of frames) {
      const frameRows: TableRow[] = [];
      frameRows.push({
        id: frame.id,
        entityId: frame.id,
        label: `${frame.threadId == null ? '' : `Hilo ${frame.threadId} · `}${frame.name} · ${frame.id.replace('runtime-frame:', '')}`,
        type: '',
        value: '',
        state: 'Activo',
        group: true,
      });
      const scopeDepth = new Map<string, number>();
      const scopeRow = (id: string) => `runtime-scope:${frame.id}:${encodeURIComponent(id)}`;
      for (const scope of frame.scopes) {
        const depth = scope.parentId ? (scopeDepth.get(scope.parentId) ?? 0) + 1 : 1;
        scopeDepth.set(scope.id, depth);
        frameRows.push({
          id: scopeRow(scope.id),
          entityId: scopeRow(scope.id),
          label: scope.name,
          type: '',
          value: '',
          state: 'Activo',
          group: true,
          depth,
          parent: scope.parentId ? scopeRow(scope.parentId) : frame.id,
        });
      }
      for (const item of values.filter(
        (value) =>
          value.kind === 'stack' && value.frameIndex === frame.index && value.id === value.rootId,
      )) {
        frameRows.push({
          id: item.id,
          entityId: item.id,
          label: item.label,
          type: valueType(item.value, item.rustType),
          value: '',
          state: item.moved ? 'Movido' : 'Vivo',
          inactive: item.moved,
          depth: item.scopeId ? (scopeDepth.get(item.scopeId) ?? 0) + 1 : 1,
          parent: item.scopeId ? scopeRow(item.scopeId) : frame.id,
        });
        if (!item.moved)
          links.push({
            id: `binding:${item.id}`,
            source: 'scopes',
            sourceRow: item.id,
            target: 'stack',
            targetRow: item.id,
            kind: 'binding',
            label: 'binding',
          });
      }
      const appendScope = (parent?: string) => {
        const children = frameRows.filter((row) => row.parent === parent);
        for (const row of [
          ...children.filter((row) => !row.group),
          ...children.filter((row) => row.group),
        ]) {
          rows.scopes.push(row);
          if (row.group) appendScope(row.id);
        }
      };
      appendScope();
    }
    for (const item of values) {
      rows[item.kind].push({
        id: item.id,
        entityId: item.id,
        label: item.label,
        type: valueType(item.value, item.rustType),
        details: valueFields(item.value, item.id),
        value: item.moved ? '—' : compactValue(item.value),
        state: item.moved ? 'Movido' : item.value.type === 'Unallocated' ? 'No disponible' : 'Vivo',
        inactive: item.moved || item.value.type === 'Unallocated',
        depth: item.parts.length,
        parent: item.id === item.rootId ? undefined : item.id.slice(0, item.id.lastIndexOf('/')),
      });
      if (item.moved || item.value.type !== 'Pointer') continue;
      const target = runtimePointerTarget(step.runtime, item);
      if (!target || valueById.get(target.id)?.moved) continue;
      const owned = ancestors(item.id).some(
        (parent) => parent.value.type === 'Adt' && parent.value.value.alloc_kind,
      );
      links.push({
        id: `pointer:${item.id}`,
        source: item.kind,
        sourceRow: item.id,
        target: target.kind,
        targetRow: target.id,
        kind: owned ? 'owner' : 'pointer',
        label: owned ? 'ptr · propiedad' : 'puntero observado',
      });
    }
    for (const row of rows.stack) {
      const item = valueById.get(row.id)!;
      if (item.value.type === 'Pointer' && !item.moved) {
        const target = runtimePointerTarget(step.runtime, item);
        const observed = target ? valueById.get(target.id) : undefined;
        if (observed) row.value = `&${observed.path.replace(`${observed.frameName}.`, '')}`;
      }
      if (!collectionInfo(item.value) || item.moved) continue;
      const link = links.find(
        (candidate) => candidate.kind === 'owner' && candidate.sourceRow.startsWith(`${row.id}/`),
      );
      const target = link ? valueById.get(link.targetRow) : undefined;
      const root = target ? valueById.get(target.rootId) : undefined;
      if (root) row.details?.unshift({ name: 'ptr', value: root.label });
    }
    for (const row of rows.heap.filter((item) => !item.parent)) {
      const owners = links.filter(
        (link) =>
          link.kind === 'owner' &&
          link.target === 'heap' &&
          (link.targetRow === row.id || link.targetRow.startsWith(`${row.id}/`)),
      );
      const owningValues = owners.map((link) => {
        const source = valueById.get(link.sourceRow)!;
        // Prefer the outer String over its implementation Vec; preserve user struct fields.
        const parents = ancestors(source.id);
        return (
          parents.find((item) => collectionInfo(item.value)) ??
          parents.find((item) => item.value.type === 'Adt' && item.value.value.alloc_kind) ??
          source
        );
      });
      row.owner =
        [...new Set(owningValues.map((item) => item.path.replace(`${item.frameName}.`, '')))].join(
          ', ',
        ) || '—';
      const collection = owningValues.map((item) => collectionInfo(item.value)).find(Boolean);
      if (collection) {
        row.type = collection.kind;
        row.lengthCapacity = `${collection.len ?? '—'} / ${collection.cap ?? '—'}`;
        const value = valueById.get(row.id)!.value;
        if (collection.kind === 'String')
          row.value = stringPreview(value, collection.len) ?? compactValue(value);
        row.details = [
          { name: 'len', value: collection.len ?? 'No registrada' },
          { name: 'cap', value: collection.cap ?? 'No registrada' },
          ...valueFields(value, row.id),
        ];
      }
    }
    if (
      frames.length > 1 ||
      frames.some((frame) => frame.scopes.length || (frame.threadId ?? 0) > 0)
    ) {
      const original = rows.stack;
      const rootRows = new Map(original.filter((row) => !row.parent).map((row) => [row.id, row]));
      rows.stack = rows.scopes.flatMap((scope): TableRow[] => {
        if (scope.group) return [{ ...scope, value: '', details: undefined }];
        const row = rootRows.get(scope.id);
        return row ? [{ ...row, parent: scope.parent }] : [];
      });
      rows.stack.push(...original.filter((row) => row.parent));
    }
    return { rows, links };
  }
  const visited = new Set<string>();
  function addScope(id: string, depth: number) {
    const scope = step.scopes.find((s) => s.id === id);
    if (!scope || visited.has(id)) return;
    visited.add(id);
    rows.scopes.push({
      id,
      entityId: id,
      label: scopeName(step, id),
      type: '',
      value: '',
      state: scope.active ? 'Activo' : 'Terminado',
      inactive: !scope.active,
      group: true,
      depth,
      parent: scope.parentId ?? undefined,
    });
    for (const binding of step.bindings.filter((b) => b.scopeId === id)) {
      const live = binding.state === 'live' && scope.active;
      const fields = bindingFields(binding, step);
      rows.scopes.push({
        id: binding.id,
        entityId: binding.id,
        label: binding.name,
        type: binding.type,
        value: '',
        state: stateLabel(binding.state),
        depth: depth + 1,
        parent: id,
        inactive: !live,
      });
      const loans = step.loans.filter(
        (l) => l.targetBindingId === binding.id && l.state === 'active',
      );
      const value = binding.value;
      const referenceLoan =
        value?.kind === 'reference'
          ? step.loans.find((loan) => loan.id === value.loanId)
          : undefined;
      rows.stack.push({
        id: binding.id,
        entityId: binding.id,
        label: binding.name,
        type: binding.type,
        value:
          binding.type === 'String'
            ? live
              ? collectionSummary(
                  'String',
                  fields.find((f) => f.name === 'len')?.value,
                  fields.find((f) => f.name === 'cap')?.value,
                )
              : '—'
            : fields.map((f) => `${f.name}: ${f.value}`).join(' · '),
        state: !live
          ? binding.state === 'live'
            ? 'Fuera de ámbito'
            : stateLabel(binding.state)
          : value?.kind === 'reference'
            ? referenceLoan?.state === 'active'
              ? value.mutable
                ? 'Exclusivo'
                : 'Compartido'
              : 'Préstamo terminado'
            : loans.length
              ? 'Prestado'
              : 'Libre',
        inactive: !live,
        details: fields,
      });
      if (live)
        links.push({
          id: `binding:${binding.id}`,
          source: 'scopes',
          sourceRow: binding.id,
          target: 'stack',
          targetRow: binding.id,
          kind: 'binding',
          label: 'binding',
        });
      if (!live) continue;
      if (
        value?.kind === 'string' &&
        step.heap.some((h) => h.id === value.allocationId && h.state === 'allocated')
      )
        links.push({
          id: `owner:${binding.id}`,
          source: 'stack',
          sourceRow: binding.id,
          target: 'heap',
          targetRow: value.allocationId,
          kind: 'owner',
          label: 'ptr · propiedad',
        });
      if (
        value?.kind === 'reference' &&
        step.bindings.some((b) => b.id === value.targetBindingId && b.state === 'live')
      )
        links.push({
          id: `loan:${value.loanId}`,
          source: 'stack',
          sourceRow: binding.id,
          target: 'stack',
          targetRow: value.targetBindingId,
          kind: referenceLoan?.state === 'active' ? 'loan' : 'pointer',
          label: value.mutable ? '&mut · exclusivo' : '& · compartido',
        });
    }
    for (const child of step.scopes.filter((s) => s.parentId === id)) addScope(child.id, depth + 1);
  }
  for (const scope of step.scopes) addScope(scope.parentId ?? scope.id, 0);
  for (const heap of step.heap) {
    const bytes = heap.content === null ? null : utf8Bytes(heap.content);
    rows.heap.push({
      id: heap.id,
      entityId: heap.id,
      label: heap.id,
      type: 'String',
      value: heap.content === null ? 'Contenido liberado' : JSON.stringify(heap.content),
      state: stateLabel(heap.state),
      inactive: heap.state === 'freed',
      owner:
        heap.state === 'allocated'
          ? (step.bindings.find((b) => b.id === heap.ownerBindingId)?.name ?? '—')
          : '—',
      lengthCapacity: `${bytes?.length ?? '—'} / —`,
      details: [
        {
          name: 'Dueño',
          value: step.bindings.find((b) => b.id === heap.ownerBindingId)?.name ?? '—',
        },
        { name: 'len (UTF-8)', value: bytes ? `${bytes.length} bytes` : '—' },
        { name: 'cap', value: 'No registrada' },
        ...(bytes
          ? [
              {
                name: 'Bytes UTF-8',
                value: bytes.map((b) => b.toString(16).padStart(2, '0')).join(' ') || '(vacío)',
              },
            ]
          : []),
      ],
    });
  }
  return { rows, links };
}

// Descendant ports attach to the closest visible ancestor when a value is folded.
export function visibleRow(id: string, visible: TableRow[], allRows = visible): string | undefined {
  if (visible.some((row) => row.id === id)) return id;
  let parent = allRows.find((row) => row.id === id)?.parent;
  while (parent) {
    if (visible.some((row) => row.id === parent)) return parent;
    parent = allRows.find((row) => row.id === parent)?.parent;
  }
  return (
    visible.find((r) => r.id === id)?.id ??
    visible.filter((r) => id.startsWith(`${r.id}/`)).sort((a, b) => b.id.length - a.id.length)[0]
      ?.id
  );
}
