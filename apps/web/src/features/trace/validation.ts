import Ajv from 'ajv';

import type { Trace } from '@/integrations/contracts/trace.generated';
import schema from '@/integrations/contracts/trace.schema.json';

const validate = new Ajv({ allErrors: true }).compile<Trace>(schema);
export const SOURCE_LIMIT = 16 * 1024;
export const TRACE_LIMIT = 8 * 1024 * 1024;
export const byteLength = (text: string) => new TextEncoder().encode(text).byteLength;

export async function sourceHash(source: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(source));
  return Array.from(new Uint8Array(hash), (v) => v.toString(16).padStart(2, '0')).join('');
}

export function freeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

export async function parseTrace(input: unknown): Promise<Trace> {
  if (byteLength(JSON.stringify(input) ?? '') > TRACE_LIMIT)
    throw new Error('La traza supera 8 MiB.');
  if (!validate(input)) throw new Error('El archivo no cumple el contrato de traza 0.1.');
  const trace = structuredClone(input);
  if (byteLength(trace.source) > SOURCE_LIMIT) throw new Error('La fuente supera 16 KiB.');
  if ((await sourceHash(trace.source)) !== trace.sourceSha256)
    throw new Error('El hash no coincide con la fuente exacta.');
  const validSpan = (span: { start: number; end: number } | null) =>
    !span || (span.start <= span.end && span.end <= trace.source.length);
  if (
    trace.diagnostics.some((d) => !validSpan(d.span) || d.related.some((r) => !validSpan(r.span)))
  )
    throw new Error('Rango de diagnóstico inválido.');
  const metadata = new Map<string, string>();
  for (const [index, step] of trace.snapshots.entries()) {
    if (step.index !== index || !validSpan(step.span) || byteLength(step.stdout) > 65536)
      throw new Error('Índices, rangos o salida de traza inválidos.');
    for (const group of [step.bindings, step.scopes, step.frames, step.heap, step.loans]) {
      if (new Set(group.map((item) => item.id)).size !== group.length)
        throw new Error('Identidades duplicadas.');
    }
    for (const binding of step.bindings) {
      const signature = JSON.stringify([
        binding.name,
        binding.type,
        binding.scopeId,
        binding.mutable,
      ]);
      const key = `binding:${binding.id}`;
      if (metadata.has(key) && metadata.get(key) !== signature)
        throw new Error('Identidad de binding inestable.');
      metadata.set(key, signature);
    }
    for (const scope of step.scopes) {
      if (
        scope.active &&
        (!step.frames.some((f) => f.id === scope.frameId) ||
          (scope.parentId !== null &&
            !step.scopes.some((s) => s.id === scope.parentId && s.active)))
      )
        throw new Error('Ámbito activo sin frame o padre activo.');
    }
    for (const allocation of step.heap) {
      if (allocation.state === 'freed') {
        if (allocation.content !== null || allocation.ownerBindingId !== null)
          throw new Error('Recurso liberado con contenido o propietario.');
      } else {
        const owner = step.bindings.find((b) => b.id === allocation.ownerBindingId);
        if (
          allocation.content === null ||
          owner?.state !== 'live' ||
          owner.value?.kind !== 'string' ||
          owner.value.allocationId !== allocation.id
        )
          throw new Error('Propietario de recurso inválido.');
      }
    }
    for (const binding of step.bindings) {
      if (!step.scopes.some((s) => s.id === binding.scopeId))
        throw new Error('Ámbito de binding desconocido.');
      if (binding.state !== 'live' && binding.value !== null)
        throw new Error('Binding histórico con valor vivo.');
      if (binding.state === 'live' && !binding.value) throw new Error('Binding vivo sin valor.');
      if (
        binding.state === 'live' &&
        !step.scopes.some((s) => s.id === binding.scopeId && s.active)
      )
        throw new Error('Binding vivo en ámbito terminado.');
      if (binding.value?.kind === 'string') {
        const value = binding.value;
        if (
          !step.heap.some(
            (h) =>
              h.id === value.allocationId &&
              h.state === 'allocated' &&
              h.ownerBindingId === binding.id,
          )
        )
          throw new Error('Asignación desconocida.');
      }
      if (binding.value?.kind === 'reference') {
        const value = binding.value;
        if (
          !step.bindings.some((b) => b.id === value.targetBindingId) ||
          !step.loans.some(
            (l) =>
              l.id === value.loanId &&
              l.referenceBindingId === binding.id &&
              l.targetBindingId === value.targetBindingId &&
              l.mutable === value.mutable,
          )
        )
          throw new Error('Referencia o préstamo desconocido.');
      }
    }
    for (const loan of step.loans) {
      const reference = step.bindings.find((b) => b.id === loan.referenceBindingId);
      const target = step.bindings.find((b) => b.id === loan.targetBindingId);
      if (
        !reference ||
        !target ||
        (loan.state === 'active' &&
          (reference.state !== 'live' ||
            target.state !== 'live' ||
            reference.value?.kind !== 'reference' ||
            reference.value.loanId !== loan.id))
      )
        throw new Error('Préstamo activo inválido.');
    }
  }
  return freeze(trace);
}
