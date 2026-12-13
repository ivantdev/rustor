import type { Trace } from '@rustor/contracts-web';

import { scopeName, stateLabel } from './presentation';
import { runtimeLocalId } from './runtime';
import { valueType } from './runtimePresentation';

export type LifetimeCell = { state: string; tone: 'owner' | 'loan' | 'inactive'; note: string };
export type LifetimeLane = {
  id: string;
  label: string;
  type: string;
  group: string;
  cells: Map<number, LifetimeCell>;
};

export function lifetimeSegments(lane: LifetimeLane, start: number, count: number) {
  const segments: { start: number; length: number; cell: LifetimeCell | undefined }[] = [];
  for (let index = start; index < start + count; index++) {
    const cell = lane.cells.get(index),
      previous = segments.at(-1);
    if (
      previous &&
      previous.cell?.tone === cell?.tone &&
      previous.cell?.state === cell?.state &&
      previous.cell?.note === cell?.note
    )
      previous.length++;
    else segments.push({ start: index, length: 1, cell });
  }
  return segments;
}

export function lifetimeLanes(trace: Trace): LifetimeLane[] {
  const lanes = new Map<string, LifetimeLane>();
  trace.snapshots.forEach((step, index) => {
    const add = (id: string, label: string, type: string, group: string, cell: LifetimeCell) => {
      if (!lanes.has(id)) lanes.set(id, { id, label, type, group, cells: new Map() });
      lanes.get(id)!.cells.set(index, cell);
    };
    if (step.runtime) {
      for (const frame of step.runtime.stack.frames) {
        const scopePath = (id: string | null | undefined): string => {
          const scope = frame.scopes?.find((s) => s.id === id);
          return scope ? `${scopePath(scope.parentId)} / ${scope.name}` : '';
        };
        for (const local of frame.locals) {
          const moved = local.moved_paths.some((path) => !path.length);
          const unavailable = local.value.type === 'Unallocated';
          add(
            runtimeLocalId(frame.id, local.id ?? local.name),
            local.name,
            valueType(local.value, local.rustType ?? undefined),
            `${frame.threadId == null ? '' : `Hilo ${frame.threadId} · `}${frame.name} · ${frame.id}${scopePath(local.scopeId)}`,
            {
              state: moved ? 'Movido' : unavailable ? 'No disponible' : 'Observado',
              tone: moved || unavailable ? 'inactive' : 'owner',
              note: 'Presencia en snapshot MIR del hilo activo; permisos y lifetime no registrados.',
            },
          );
        }
      }
    } else {
      for (const binding of step.bindings) {
        const active =
          binding.state === 'live' && step.scopes.some((s) => s.id === binding.scopeId && s.active);
        const reference = binding.value?.kind === 'reference';
        const loan = reference
          ? step.loans.find(
              (l) => binding.value?.kind === 'reference' && l.id === binding.value.loanId,
            )
          : undefined;
        const borrowed = step.loans.filter(
          (l) => l.targetBindingId === binding.id && l.state === 'active',
        );
        add(binding.id, binding.name, binding.type, scopeName(step, binding.scopeId), {
          state: !active
            ? binding.state === 'live'
              ? 'Fuera de ámbito'
              : stateLabel(binding.state)
            : reference
              ? loan?.state === 'active'
                ? 'Préstamo activo'
                : 'Préstamo terminado'
              : borrowed.length
                ? 'Prestado'
                : 'Vivo',
          tone:
            !active || (reference && loan?.state !== 'active')
              ? 'inactive'
              : reference
                ? 'loan'
                : 'owner',
          note: !active
            ? 'El valor ya no es accesible.'
            : reference
              ? 'Validez didáctica del préstamo registrado.'
              : borrowed.length
                ? `${borrowed.length} préstamo(s) activo(s)`
                : 'Binding vivo en este snapshot.',
        });
      }
    }
  });
  for (const lane of lanes.values()) {
    let ended = false;
    for (const [index, cell] of lane.cells) {
      if (cell.tone === 'inactive' && ended) lane.cells.delete(index);
      ended = cell.tone === 'inactive';
    }
  }
  return [...lanes.values()];
}
