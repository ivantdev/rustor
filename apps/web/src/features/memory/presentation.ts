import type { Allocation, Binding, Snapshot } from '@rustor/contracts-web';

export type MemoryField = { name: string; value: string; description: string };
export const utf8Bytes = (content: string) => Array.from(new TextEncoder().encode(content));
export const bindingName = (step: Snapshot, id: string) =>
  step.bindings.find((b) => b.id === id)?.name ?? id;
export const scopeName = (step: Snapshot, id: string): string => {
  const scope = step.scopes.find((s) => s.id === id);
  if (!scope) return id;
  if (!scope.parentId) return step.frames.find((f) => f.id === scope.frameId)?.name ?? 'main';
  return `bloque ${step.scopes.filter((s) => s.parentId !== null).findIndex((s) => s.id === id) + 1}`;
};
export function bindingFields(binding: Binding, step: Snapshot): MemoryField[] {
  const value = binding.value;
  if (binding.type === 'String') {
    const allocation =
      value?.kind === 'string' ? step.heap.find((h) => h.id === value.allocationId) : undefined;
    return [
      {
        name: 'ptr',
        value: allocation?.id ?? '—',
        description: 'Destino simbólico de los bytes en el heap; no es una dirección física.',
      },
      {
        name: 'len',
        value:
          allocation?.content !== null && allocation?.content !== undefined
            ? String(utf8Bytes(allocation.content).length)
            : '—',
        description: 'Longitud del contenido en bytes UTF-8, no en caracteres.',
      },
      {
        name: 'cap',
        value: '—',
        description:
          'Capacidad reservada. El contrato de traza actual no la registra; no se deduce de len.',
      },
    ];
  }
  if (value?.kind === 'reference')
    return [
      {
        name: 'ptr',
        value: bindingName(step, value.targetBindingId),
        description: 'La referencia apunta a este binding en el stack; no posee su valor.',
      },
    ];
  return [
    {
      name: 'value',
      value: value && (value.kind === 'i32' || value.kind === 'bool') ? String(value.value) : '—',
      description: 'Este valor se almacena directamente en el stack.',
    },
  ];
}
export function bindingExplanation(binding: Binding, step: Snapshot): string {
  if (binding.state === 'moved')
    return `${binding.name} ya no permite acceder al valor: su propiedad se transfirió con move. Mover un String no copia sus bytes en el heap.`;
  if (binding.state === 'dropped')
    return `Terminó la vida de ${binding.name}. Su valor ya no es accesible desde este ámbito.`;
  if (binding.value?.kind === 'string')
    return `${binding.name} posee un String. En el stack está su descriptor; los bytes UTF-8 están en ${binding.value.allocationId}, en el heap.`;
  if (binding.value?.kind === 'reference') {
    const value = binding.value;
    const loan = step.loans.find((l) => l.id === value.loanId);
    return loan?.state === 'ended'
      ? `El préstamo terminó tras su último uso. Esto no destruye ${binding.name} ni el valor prestado.`
      : `${binding.name} toma prestado ${bindingName(step, value.targetBindingId)} ${value.mutable ? 'de forma exclusiva' : 'de forma compartida'}. La propiedad permanece en el binding de origen.`;
  }
  return `${binding.name} guarda ${binding.type} directamente en el stack. Este valor no necesita una asignación en el heap.`;
}
export function allocationExplanation(allocation: Allocation, step: Snapshot): string {
  return allocation.state === 'freed'
    ? 'La asignación se liberó. Su contenido ya no se puede leer; el identificador queda como registro del paso.'
    : `Estos son los bytes UTF-8 del String que posee ${allocation.ownerBindingId ? bindingName(step, allocation.ownerBindingId) : 'su propietario'}. El descriptor permanece en el stack.`;
}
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
