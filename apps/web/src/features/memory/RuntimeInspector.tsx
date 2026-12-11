import type { Snapshot, Trace } from '@rustor/contracts-web';
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { TabList } from '@/components/ui/TabList';

import { runtimeItems, runtimePointerTarget, runtimeValueDescription } from './runtime';

import styles from './Inspector.module.css';

export function RuntimeInspector({
  trace,
  step,
  selectedId,
  onSelect,
  onSeek,
  goBack,
  goForward,
  canGoBack,
  canGoForward,
}: {
  trace: Trace;
  step: Snapshot;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onSeek: (index: number) => void;
  goBack: () => void;
  goForward: () => void;
  canGoBack: boolean;
  canGoForward: boolean;
}) {
  const [tab, setTab] = useState('properties');
  const runtime = step.runtime!;
  const items = useMemo(() => runtimeItems(runtime), [runtime]);
  const selected = items.values.find((item) => item.id === selectedId);
  const target = selected ? runtimePointerTarget(runtime, selected) : null;
  const related = items.values.filter(
    (item) =>
      item.value.type === 'Pointer' && runtimePointerTarget(runtime, item)?.id === selectedId,
  );
  const children = selected
    ? items.values.filter(
        (item) =>
          item.id.startsWith(`${selected.id}/`) && item.parts.length === selected.parts.length + 1,
      )
    : [];
  const history = useMemo(() => {
    if (tab !== 'history' || !selectedId) return [];
    let previous: string | undefined;
    const entries: { index: number; text: string }[] = [];
    for (const snapshot of trace.snapshots) {
      const item = snapshot.runtime
        ? runtimeItems(snapshot.runtime).values.find((value) => value.id === selectedId)
        : undefined;
      const current = item ? JSON.stringify([item.value, item.moved]) : undefined;
      if (current !== previous) {
        entries.push({
          index: snapshot.index,
          text: item ? runtimeValueDescription(item.value) : 'Ya no está en este paso',
        });
        previous = current;
      }
    }
    return entries;
  }, [trace, selectedId, tab]);
  return (
    <aside className={styles.inspector} aria-labelledby="inspector-title">
      <div className={styles.heading}>
        <Button
          variant="icon"
          aria-label="Selección anterior"
          disabled={!canGoBack}
          onClick={goBack}
        >
          ←
        </Button>
        <Button
          variant="icon"
          aria-label="Selección siguiente"
          disabled={!canGoForward}
          onClick={goForward}
        >
          →
        </Button>
        <h2 id="inspector-title">Inspector</h2>
        <span>MIR</span>
      </div>
      <nav className={styles.path} aria-label="Ruta de memoria">
        <span>{selected?.frameName ?? 'Memoria'}</span>
        <span>›</span>
        <code>{selected?.path ?? 'Selecciona un valor'}</code>
      </nav>
      <TabList
        prefix="inspector"
        label="Secciones del inspector"
        value={tab}
        onChange={setTab}
        items={[
          { id: 'properties', label: 'Propiedades' },
          { id: 'relations', label: 'Relaciones' },
          { id: 'history', label: 'Historial' },
        ]}
      />
      <section
        role="tabpanel"
        aria-labelledby={`inspector-tab-${tab}`}
        tabIndex={0}
        className={styles.content}
      >
        {tab === 'properties' ? (
          <>
            {selected ? (
              <>
                <div className={styles.identity}>
                  <div>
                    <h3>{selected.label}</h3>
                    <code>{runtimeValueDescription(selected.value)}</code>
                  </div>
                  <span className={styles.badge}>{selected.moved ? 'Movido' : 'Observado'}</span>
                </div>
                <dl className={styles.grid}>
                  <div>
                    <dt>Almacenamiento</dt>
                    <dd>{selected.kind === 'stack' ? 'Stack' : 'Heap'}</dd>
                  </div>
                  <div>
                    <dt>Identidad</dt>
                    <dd>{selected.id}</dd>
                  </div>
                  <div>
                    <dt>Ruta</dt>
                    <dd>{selected.path}</dd>
                  </div>
                  {selected.frameName ? (
                    <div>
                      <dt>Llamada</dt>
                      <dd>{selected.frameName}</dd>
                    </div>
                  ) : null}
                </dl>
                <div className={styles.list}>
                  <h3>Campos y elementos</h3>
                  {children.length ? (
                    children.map((child) => (
                      <button type="button" key={child.id} onClick={() => onSelect(child.id)}>
                        <code>{child.label}</code>
                        <span>{child.moved ? 'Movido' : runtimeValueDescription(child.value)}</span>
                      </button>
                    ))
                  ) : (
                    <p>{runtimeValueDescription(selected.value)}</p>
                  )}
                </div>
                {target ? (
                  <Button onClick={() => onSelect(target.id)}>Seguir destino: {target.path}</Button>
                ) : null}
              </>
            ) : (
              <div className={styles.empty}>
                <h3>{selectedId ? 'La selección no está en este paso' : 'Selecciona un valor'}</h3>
                <p>Elige una variable, un campo o una asignación del heap.</p>
              </div>
            )}
            <div className={styles.list}>
              <h3>Marcos de llamadas</h3>
              {runtime.stack.frames.map((frame, index) => (
                <div key={frame.id}>
                  <h4>
                    {index + 1}. {frame.name}
                  </h4>
                  {items.values
                    .filter((item) => item.frameId === frame.id && item.id === item.rootId)
                    .map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={item.id === selectedId}
                        onClick={() => onSelect(item.id)}
                      >
                        <code>{item.label}</code>
                        <span>{runtimeValueDescription(item.value)}</span>
                      </button>
                    ))}
                </div>
              ))}
            </div>
            <div className={styles.list}>
              <h3>Asignaciones heap</h3>
              {items.values
                .filter((item) => item.kind === 'heap' && item.id === item.rootId)
                .map((item) => (
                  <button key={item.id} type="button" onClick={() => onSelect(item.id)}>
                    <code>{item.label}</code>
                    <span>{runtimeValueDescription(item.value)}</span>
                  </button>
                ))}
            </div>
          </>
        ) : tab === 'relations' ? (
          <div className={styles.relationships}>
            <h3>Punteros y destinos</h3>
            {target ? (
              <Button onClick={() => onSelect(target.id)}>Seguir destino: {target.path}</Button>
            ) : (
              <p>Esta selección no contiene un puntero directo.</p>
            )}
            {related.map((item) => (
              <Button key={item.id} onClick={() => onSelect(item.id)}>
                Desde {item.path}
              </Button>
            ))}
            <p>
              Las conexiones muestran lugares observados durante la ejecución. No son intervalos NLL
              del compilador.
            </p>
          </div>
        ) : (
          <div className={styles.history}>
            <h3>Historial de la selección</h3>
            <ol>
              {history.map((item) => (
                <li key={item.index}>
                  <button
                    type="button"
                    aria-current={item.index === step.index ? 'step' : undefined}
                    onClick={() => onSeek(item.index)}
                  >
                    <code>P{item.index}</code>
                    <span>{item.text}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>
      <div className={styles.note}>
        {runtime.stdinOffset} bytes leídos de stdin · {runtime.stack.frames.length} llamadas activas
      </div>
    </aside>
  );
}
