import { type Trace, readTrace } from '@rustor/contracts-web';

export function freeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

export async function parseTrace(input: unknown): Promise<Trace> {
  const trace = await readTrace(input);
  if (!trace)
    throw new Error('El archivo no cumple el contrato de traza 0.1 (formato, hash o datos).');
  return freeze(structuredClone(trace));
}
