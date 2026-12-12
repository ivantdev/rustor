import { StepForward } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { OptionsMenu } from '@/components/ui/OptionsMenu';

import type { LineOccurrence } from './executionLines';

export function LineExecutionControl({
  line,
  occurrences,
  current,
  ready,
  onSeek,
}: {
  line: number;
  occurrences: LineOccurrence[];
  current: number;
  ready: boolean;
  onSeek: (index: number) => void;
}) {
  const label = `Ver ejecución de línea ${line}`;
  if (occurrences.length <= 1)
    return (
      <Button
        variant="quiet"
        aria-label={label}
        disabled={!ready || occurrences.length === 0}
        onClick={() => onSeek(occurrences[0]!.index)}
      >
        <StepForward size={13} aria-hidden="true" />
        {!ready
          ? 'Analiza para navegar'
          : occurrences.length
            ? 'Ver ejecución'
            : 'Sin paso registrado'}
      </Button>
    );
  const nearest = occurrences.reduce((a, b) =>
    Math.abs(a.index - current) <= Math.abs(b.index - current) ? a : b,
  );
  return (
    <OptionsMenu
      above
      label={label}
      triggerContent={
        <>
          <StepForward size={13} aria-hidden="true" />
          Ver ejecuciones ({occurrences.length})
        </>
      }
    >
      <p>
        Línea {line} · {occurrences.length} ocurrencias
      </p>
      {occurrences.map((occurrence) => (
        <Button
          key={occurrence.index}
          aria-current={occurrence.index === nearest.index ? 'step' : undefined}
          onClick={() => onSeek(occurrence.index)}
        >
          Paso {occurrence.index} · {occurrence.name} · llamada {occurrence.call}
          {occurrence.depth > 1 ? ` · profundidad ${occurrence.depth}` : ''}
        </Button>
      ))}
    </OptionsMenu>
  );
}
