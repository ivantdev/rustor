import type { Trace } from '@rustor/contracts-web';
import { ChevronLeft, ChevronRight, Focus, Timeline } from 'lucide-react';
import { memo, useEffect, useMemo, useRef, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { useTrackingEyes } from '@/features/memory/hooks/useTrackingEyes';
import {
  boundedNumber,
  isStringList,
  readPreference,
  writePreference,
} from '@/features/workspace/storage';
import { useWorkspacePreference } from '@/hooks/useWorkspacePreference';

import { lifetimeLanes, lifetimeSegments } from './lifetimes';

import surface from './CanvasSurface.module.css';
import styles from './LifetimesView.module.css';

const windowSize = 6;
export const LifetimesView = memo(function LifetimesView({
  trace,
  cursor,
  onSeek,
  selectedId,
  onSelect,
  reduceMotion = false,
}: {
  reduceMotion?: boolean;
  trace: Trace;
  cursor: number;
  onSeek: (index: number) => void;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}) {
  const canvas = useRef<HTMLDivElement>(null);
  useTrackingEyes(canvas, reduceMotion);
  const lanes = useMemo(() => lifetimeLanes(trace), [trace]);
  const [offset, setOffset] = useWorkspacePreference<number | null>(
    'lifetime-window',
    null,
    (v): v is number | null => v === null || (boundedNumber(0, 1e6)(v) && Number.isInteger(v)),
  );
  const [collapsed, setCollapsed] = useState<Set<string>>(
    () => new Set(readPreference('lifetime-collapsed', [], isStringList)),
  );
  useEffect(() => {
    writePreference('lifetime-collapsed', [...collapsed]);
  }, [collapsed]);
  const start = Math.min(
    offset ?? Math.max(0, cursor - Math.floor(windowSize / 2)),
    Math.max(0, trace.snapshots.length - windowSize),
  );
  const steps = trace.snapshots.slice(start, start + windowSize);
  const groups = [...new Set(lanes.map((lane) => lane.group))];
  function seek(index: number) {
    setOffset(null);
    onSeek(index);
  }
  return (
    <div ref={canvas} className={`${styles.lifetimes} ${surface.surface}`}>
      <div className={styles.toolbar}>
        <span>
          <Timeline size={15} aria-hidden="true" /> Ventana activa · selecciona un paso para mover
          el cabezal
        </span>
        <div>
          <Button
            variant="icon"
            aria-label="Ventana anterior"
            disabled={!start}
            onClick={() => setOffset(Math.max(0, start - windowSize))}
          >
            <ChevronLeft />
          </Button>
          <span>
            P{start}–P{start + steps.length - 1}
          </span>
          <Button variant="icon" aria-label="Centrar cabezal" onClick={() => setOffset(null)}>
            <Focus />
          </Button>
          <Button
            variant="icon"
            aria-label="Ventana siguiente"
            disabled={start + windowSize >= trace.snapshots.length}
            onClick={() =>
              setOffset(Math.min(trace.snapshots.length - windowSize, start + windowSize))
            }
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
      <div className={styles.navigator}>
        <label>
          Ventana
          <input
            aria-label="Posición de ventana de lifetimes"
            type="range"
            min="0"
            max={Math.max(0, trace.snapshots.length - windowSize)}
            value={start}
            onChange={(e) => setOffset(Number(e.target.value))}
          />
        </label>
        <label>
          Ir al paso
          <input
            aria-label="Ir al paso de lifetimes"
            type="number"
            min="0"
            max={trace.snapshots.length - 1}
            value={cursor}
            onChange={(e) => {
              if (e.target.value !== '')
                seek(Math.max(0, Math.min(trace.snapshots.length - 1, Number(e.target.value))));
            }}
          />
        </label>
      </div>
      <div className={styles.stage}>
        <section
          className={styles.scroll}
          tabIndex={0}
          aria-label="Timeline de lifetimes, desplazable"
        >
          <div className={styles.timelineWrap}>
            <table className={styles.timeline}>
              <caption className="visually-hidden">
                Lifetimes por snapshot. Cabezal en el paso {cursor}.
              </caption>
              <colgroup>
                <col style={{ width: 208 }} />
                {steps.map((_, i) => (
                  <col key={start + i} />
                ))}
                <col style={{ width: 112 }} />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col">Contexto / binding</th>
                  {steps.map((step, i) => {
                    const index = start + i;
                    const line = step.span
                      ? trace.source.slice(0, step.span.start).split('\n').length
                      : null;
                    return (
                      <th scope="col" key={index} data-current={index === cursor}>
                        <button
                          type="button"
                          aria-label={`Ir al paso ${index}${line ? `, línea ${line}` : ''}`}
                          aria-current={index === cursor ? 'step' : undefined}
                          onClick={() => seek(index)}
                        >
                          P{index}
                          {line ? <small> · L{line}</small> : null}
                        </button>
                      </th>
                    );
                  })}
                  <th scope="col">En el cabezal</th>
                </tr>
              </thead>
              {groups.map((group) => (
                <tbody key={group}>
                  <tr className={styles.group}>
                    <th colSpan={steps.length + 2}>
                      <button
                        type="button"
                        aria-expanded={!collapsed.has(group)}
                        onClick={() =>
                          setCollapsed((previous) => {
                            const next = new Set(previous);
                            if (next.has(group)) next.delete(group);
                            else next.add(group);
                            return next;
                          })
                        }
                      >
                        {collapsed.has(group) ? '▸' : '▾'} {group}
                      </button>
                      <span>Estados registrados</span>
                    </th>
                  </tr>
                  {!collapsed.has(group)
                    ? lanes
                        .filter((lane) => lane.group === group)
                        .map((lane) => (
                          <tr key={lane.id} data-selected={lane.id === selectedId}>
                            <th scope="row">
                              <button
                                type="button"
                                aria-pressed={lane.id === selectedId}
                                onClick={() => onSelect(lane.id)}
                              >
                                {lane.label}
                              </button>
                              <small>{lane.type}</small>
                            </th>
                            {lifetimeSegments(lane, start, steps.length).map((segment) => (
                              <td
                                key={segment.start}
                                colSpan={segment.length}
                                className={styles.segmentSlot}
                                style={{ backgroundSize: `${100 / segment.length}% 100%` }}
                              >
                                <div
                                  className={styles.segment}
                                  data-tone={segment.cell?.tone}
                                  data-state={segment.cell?.state}
                                  title={segment.cell?.note}
                                >
                                  {segment.cell ? (
                                    <span>
                                      {segment.cell.tone === 'inactive' ? '× ' : ''}
                                      {segment.cell.state}
                                    </span>
                                  ) : null}
                                  <div
                                    className={styles.stepTargets}
                                    style={{
                                      gridTemplateColumns: `repeat(${segment.length}, 1fr)`,
                                    }}
                                  >
                                    {Array.from({ length: segment.length }, (_, i) => {
                                      const index = segment.start + i;
                                      return (
                                        <button
                                          type="button"
                                          key={index}
                                          disabled={!segment.cell}
                                          aria-label={`${lane.label}, paso ${index}: ${segment.cell?.state ?? 'No registrado'}`}
                                          onClick={() => {
                                            onSelect(lane.id);
                                            seek(index);
                                          }}
                                        />
                                      );
                                    })}
                                  </div>
                                </div>
                              </td>
                            ))}
                            <td className={styles.headState}>
                              <span data-tone={lane.cells.get(cursor)?.tone}>
                                {lane.cells.get(cursor)?.state ?? 'No presente'}
                              </span>
                            </td>
                          </tr>
                        ))
                    : null}
                </tbody>
              ))}
            </table>
            {cursor >= start && cursor < start + steps.length ? (
              <span
                className={styles.playhead}
                aria-hidden="true"
                style={{
                  left: `calc(208px + (100% - 320px) * ${(cursor - start + 0.5) / steps.length})`,
                }}
              />
            ) : null}
          </div>
          {!lanes.length ? (
            <p className={styles.empty}>No hay bindings registrados en esta traza.</p>
          ) : null}
        </section>
        <div className={styles.context}>
          <strong>
            P{cursor}
            {trace.snapshots[cursor]?.span
              ? ` · L${trace.source.slice(0, trace.snapshots[cursor]!.span!.start).split('\n').length}`
              : ''}
          </strong>
          <span>
            {trace.snapshots[cursor]?.events.map((event) => event.message).join(' · ') ||
              'Estado registrado de la ejecución'}
          </span>
        </div>
      </div>
      <div className={styles.legend}>
        <span>● Binding vivo / observado</span>
        <span>▰ Préstamo activo</span>
        <span>▧ Movido o terminado</span>
      </div>
      <p className={styles.disclaimer}>
        {trace.snapshots.some((step) => step.runtime)
          ? 'MIR: valores observados en el hilo activo. Los huecos no significan que un valor haya terminado; lifetimes y permisos no registrados.'
          : 'Modelo didáctico de validez y préstamos registrados; no son regiones internas exactas del compilador.'}
      </p>
    </div>
  );
});
