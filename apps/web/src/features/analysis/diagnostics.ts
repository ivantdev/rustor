import Ajv from 'ajv';

import type { Diagnostic } from '@/integrations/contracts/trace.generated';
import schema from '@/integrations/contracts/trace.schema.json';
const validate = new Ajv().compile<Diagnostic[]>({
  $defs: schema.$defs,
  type: 'array',
  items: { $ref: '#/$defs/Diagnostic' },
});
export function validateDiagnostics(value: unknown, length: number): Diagnostic[] {
  if (
    !validate(value) ||
    value.some((d) =>
      [d.span, ...d.related.map((r) => r.span)].some(
        (s) => s && (s.start > s.end || s.end > length),
      ),
    )
  )
    throw new Error('Los diagnósticos no cumplen el contrato.');
  return value;
}
