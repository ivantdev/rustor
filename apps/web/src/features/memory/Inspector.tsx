import type { Snapshot, Trace } from '@rustor/contracts-web';
import { ArrowLeft, ArrowRight, ArrowUpRight, MousePointer2 } from 'lucide-react';
import { useMemo, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { TabList } from '@/components/ui/TabList';

import {
  allocationExplanation,
  bindingExplanation,
  bindingFields,
  bindingName,
  entityHistory,
  scopeName,
  utf8Bytes,
} from './presentation';
import { RuntimeInspector } from './RuntimeInspector';
import { stateLabel } from './scene';

import styles from './Inspector.module.css';

export function Inspector(props: Parameters<typeof LegacyInspector>[0]) {
  return props.step.runtime ? <RuntimeInspector {...props} /> : <LegacyInspector {...props} />;
}

function LegacyInspector({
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
  const binding = step.bindings.find((b) => b.id === selectedId);
  const heap = step.heap.find((h) => h.id === selectedId);
  const history = useMemo(
    () => (selectedId ? entityHistory(trace, selectedId) : []),
    [trace, selectedId],
  );
  const fields = binding ? bindingFields(binding, step) : [];
  const reference = binding?.value?.kind === 'reference' ? binding.value : null;
  const stringValue = binding?.value?.kind === 'string' ? binding.value : null;
  const relatedLoans = step.loans.filter(
    (l) => l.referenceBindingId === selectedId || l.targetBindingId === selectedId,
  );
  const hasSelection = !!(binding || heap);

  return (
    <aside className={styles.inspector} aria-labelledby="inspector-title">
      <div className={styles.heading}>
        <Button
          variant="icon"
          aria-label="Selección anterior"
          disabled={!canGoBack}
          onClick={goBack}
        >
          <ArrowLeft aria-hidden="true" />
        </Button>
        <Button
          variant="icon"
          aria-label="Selección siguiente"
          disabled={!canGoForward}
          onClick={goForward}
        >
          <ArrowRight aria-hidden="true" />
        </Button>
        <h2 id="inspector-title">Inspector</h2>
        <span>Propiedades</span>
      </div>
      <nav className={styles.path} aria-label="Ruta de memoria">
        <span>{binding ? scopeName(step, binding.scopeId) : 'main'}</span>
        <span>›</span>
        <span>{heap ? 'Heap' : 'Stack'}</span>
        {hasSelection ? (
          <>
            <span>›</span>
            <code>{binding?.name ?? heap?.id}</code>
          </>
        ) : null}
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
            {hasSelection ? (
              <>
                <div className={styles.identity}>
                  <div>
                    <h3>{binding?.name ?? heap?.id}</h3>
                    <code>{binding?.type ?? 'String · bytes UTF-8'}</code>
                  </div>
                  <span className={styles.badge}>
                    {stateLabel(binding?.state ?? heap?.state ?? '')}
                  </span>
                </div>
                <dl className={styles.grid}>
                  <div>
                    <dt>Ámbito</dt>
                    <dd>{binding ? scopeName(step, binding.scopeId) : 'Heap'}</dd>
                  </div>
                  <div>
                    <dt>Almacenamiento</dt>
                    <dd>{binding ? 'Stack' : 'Heap'}</dd>
                  </div>
                  {binding ? (
                    <>
                      <div>
                        <dt>mut · mutable</dt>
                        <dd>{binding.mutable ? 'Sí' : 'No'}</dd>
                      </div>
                      <div>
                        <dt>Al asignar</dt>
                        <dd>
                          {binding.type === 'String' || binding.type.startsWith('&mut')
                            ? 'Move'
                            : 'Copy'}
                          <small>
                            {binding.type === 'String'
                              ? 'Transfiere la propiedad'
                              : binding.type.startsWith('&mut')
                                ? 'Transfiere la referencia'
                                : binding.type.startsWith('&')
                                  ? 'Copia la referencia'
                                  : 'Copia el valor'}
                          </small>
                        </dd>
                      </div>
                    </>
                  ) : null}
                  {fields.map((field) => (
                    <div key={field.name} title={field.description}>
                      <dt>{field.name}</dt>
                      <dd>
                        {field.value}
                        {field.name === 'cap' ? <small>No registrada</small> : null}
                        {field.name === 'len' && field.value !== '—' ? (
                          <small>bytes UTF-8</small>
                        ) : null}
                      </dd>
                    </div>
                  ))}
                  {heap ? (
                    <>
                      <div>
                        <dt>len · bytes UTF-8</dt>
                        <dd>{heap.content === null ? '—' : utf8Bytes(heap.content).length}</dd>
                      </div>
                      <div>
                        <dt>cap</dt>
                        <dd>
                          — <small>No registrada</small>
                        </dd>
                      </div>
                      <div>
                        <dt>owner</dt>
                        <dd>
                          {heap.ownerBindingId ? bindingName(step, heap.ownerBindingId) : 'Ninguno'}
                        </dd>
                      </div>
                      <div>
                        <dt>Contenido</dt>
                        <dd>
                          {heap.content === null ? 'No accesible' : JSON.stringify(heap.content)}
                        </dd>
                      </div>
                    </>
                  ) : null}
                </dl>
                <div className={styles.explanation}>
                  <h4>Qué ocurre aquí</h4>
                  <p>
                    {binding
                      ? bindingExplanation(binding, step)
                      : heap
                        ? allocationExplanation(heap, step)
                        : ''}
                  </p>
                </div>
                {binding?.type === 'String' ? (
                  <details className={styles.fieldHelp}>
                    <summary>Cómo leer un String</summary>
                    <p>
                      <code>ptr</code> identifica dónde están sus bytes. <code>len</code> cuenta
                      bytes UTF-8. <code>cap</code> indica espacio reservado; esta traza todavía no
                      lo registra.
                    </p>
                    <p>
                      El descriptor está en el stack. Su contenido está en el heap. No se asume una
                      ABI, un tamaño de puntero ni una dirección física.
                    </p>
                  </details>
                ) : null}
                {stringValue ? (
                  <Button
                    onClick={() => {
                      onSelect(stringValue.allocationId);
                      setTab('properties');
                    }}
                  >
                    Ver recurso <ArrowUpRight aria-hidden="true" />
                  </Button>
                ) : null}
                {reference ? (
                  <Button onClick={() => onSelect(reference.targetBindingId)}>
                    Ver binding prestado <ArrowUpRight aria-hidden="true" />
                  </Button>
                ) : null}
                {heap?.ownerBindingId ? (
                  <Button onClick={() => onSelect(heap.ownerBindingId)}>
                    Ver propietario <ArrowUpRight aria-hidden="true" />
                  </Button>
                ) : null}
              </>
            ) : (
              <div className={styles.empty}>
                <MousePointer2 size={22} aria-hidden="true" />
                <h3>{selectedId ? 'No está en este paso' : 'Empieza por una variable'}</h3>
                <p>
                  {selectedId
                    ? 'La selección pertenece a otro momento. Avanza, retrocede o elige una variable disponible.'
                    : 'Avanza un paso. Después, selecciona una variable del stack para ver qué almacena y de quién es su valor.'}
                </p>
              </div>
            )}
            <div className={styles.list}>
              <h4>Variables en este paso</h4>
              {step.bindings.length ? (
                step.bindings.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    aria-pressed={selectedId === b.id}
                    onClick={() => onSelect(b.id)}
                  >
                    <span>
                      <code>{b.name}</code>
                      <small>{b.type}</small>
                    </span>
                    <span>{stateLabel(b.state)}</span>
                  </button>
                ))
              ) : (
                <p>Todavía no se declaró ninguna variable.</p>
              )}
            </div>
            {step.heap.length ? (
              <div className={styles.list}>
                <h4>Asignaciones en el heap</h4>
                {step.heap.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    aria-pressed={selectedId === h.id}
                    onClick={() => onSelect(h.id)}
                  >
                    <code>{h.id}</code>
                    <span>{stateLabel(h.state)}</span>
                  </button>
                ))}
              </div>
            ) : null}
          </>
        ) : tab === 'relations' ? (
          <div className={styles.relationships}>
            <h3>Propiedad y préstamos</h3>
            {stringValue ? (
              <>
                <p>
                  <code>{binding?.name}</code> posee el contenido de{' '}
                  <code>{stringValue.allocationId}</code>.
                </p>
                <Button onClick={() => onSelect(stringValue.allocationId)}>
                  Seguir ptr <ArrowUpRight aria-hidden="true" />
                </Button>
              </>
            ) : null}
            {heap?.ownerBindingId ? (
              <>
                <p>Su propietario está en el stack.</p>
                <Button onClick={() => onSelect(heap.ownerBindingId)}>
                  Ver {bindingName(step, heap.ownerBindingId)} <ArrowUpRight aria-hidden="true" />
                </Button>
              </>
            ) : null}
            {relatedLoans.map((loan) => (
              <div key={loan.id}>
                <p>
                  <code>{bindingName(step, loan.referenceBindingId)}</code> →{' '}
                  <code>{bindingName(step, loan.targetBindingId)}</code>
                </p>
                <p>
                  {loan.mutable ? 'Préstamo exclusivo (&mut)' : 'Préstamo compartido (&)'} ·{' '}
                  {stateLabel(loan.state)}
                </p>
                <Button onClick={() => onSelect(loan.targetBindingId)}>Seguir destino</Button>
              </div>
            ))}
            {!stringValue && !heap?.ownerBindingId && !relatedLoans.length ? (
              <p>
                {binding?.state === 'moved'
                  ? 'La relación de propiedad de este nombre dejó de estar vigente con move.'
                  : 'No hay relaciones vigentes registradas para esta selección.'}
              </p>
            ) : null}
          </div>
        ) : (
          <div className={styles.history}>
            <h3>Historial de la selección</h3>
            <p>Eventos de toda la traza. Selecciona uno para ir a ese paso.</p>
            {history.length ? (
              <ol>
                {history.map(({ index, event }, i) => (
                  <li key={`${index}:${i}`}>
                    <button
                      type="button"
                      aria-current={index === step.index ? 'step' : undefined}
                      onClick={() => onSeek(index)}
                    >
                      <code>
                        P{index} · {event.kind}
                      </code>
                      <span>{event.message}</span>
                      {index > step.index ? <small>Paso posterior</small> : null}
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <p>Selecciona una variable o asignación con eventos registrados.</p>
            )}
          </div>
        )}
      </section>
      <div className={styles.note}>Datos de la traza · ubicaciones simbólicas</div>
    </aside>
  );
}
