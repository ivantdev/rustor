import type { Snapshot } from '@rustor/contracts-web';

import { bindingFields, bindingName, scopeName, utf8Bytes } from './presentation';
import { RuntimeTextualView } from './RuntimeTextualView';
import { stateLabel } from './scene';

import styles from './TextualView.module.css';
export function TextualView({
  step,
  onSelect,
}: {
  step: Snapshot;
  onSelect: (id: string) => void;
}) {
  if (step.runtime) return <RuntimeTextualView step={step} onSelect={onSelect} />;
  return (
    <div className={styles.textual}>
      <div className={styles.intro}>
        <h3>El mismo estado, en palabras</h3>
        <p>Inspecciona valores y relaciones sin depender del diagrama.</p>
      </div>
      <section className={styles.table} tabIndex={0} aria-label="Tabla de bindings">
        <table>
          <caption>Bindings y ámbitos · paso {step.index}</caption>
          <thead>
            <tr>
              {['Binding', 'Tipo', 'Estado', 'Valor / relación'].map((t) => (
                <th scope="col" key={t}>
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {step.bindings.map((b) => (
              <tr key={b.id}>
                <th scope="row">
                  <button type="button" onClick={() => onSelect(b.id)}>
                    {b.name}
                  </button>
                  <small>{scopeName(step, b.scopeId)} · Stack</small>
                </th>
                <td>
                  <code>{b.type}</code>
                </td>
                <td>{stateLabel(b.state)}</td>
                <td>
                  {bindingFields(b, step).map((field) => (
                    <small key={field.name} title={field.description}>
                      {field.name}: {field.value}
                    </small>
                  ))}
                  {b.type === 'String' ? <small>cap: no registrada en la traza</small> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!step.bindings.length ? <p>Este paso todavía no tiene bindings.</p> : null}
      </section>
      <section className={styles.table} tabIndex={0} aria-label="Tabla de recursos">
        <table>
          <caption>Recursos heap</caption>
          <thead>
            <tr>
              {['Recurso', 'Estado', 'Propietario', 'Contenido'].map((t) => (
                <th scope="col" key={t}>
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {step.heap.map((h) => (
              <tr key={h.id}>
                <th scope="row">
                  <button type="button" onClick={() => onSelect(h.id)}>
                    {h.id}
                  </button>
                </th>
                <td>{stateLabel(h.state)}</td>
                <td>{h.ownerBindingId ? bindingName(step, h.ownerBindingId) : 'Ninguno'}</td>
                <td>
                  <code>{h.content === null ? 'No accesible' : JSON.stringify(h.content)}</code>
                  {h.content !== null ? (
                    <small>{utf8Bytes(h.content).length} bytes UTF-8</small>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!step.heap.length ? <p>No hay asignaciones heap en este paso.</p> : null}
      </section>
      <div className={styles.table}>
        <h3>Préstamos</h3>
        {step.loans.length ? (
          <ul>
            {step.loans.map((l) => (
              <li key={l.id}>
                <code>{l.referenceBindingId}</code> toma prestado <code>{l.targetBindingId}</code> ·{' '}
                {l.mutable ? 'exclusivo (&mut)' : 'compartido (&)'} · {stateLabel(l.state)}
              </li>
            ))}
          </ul>
        ) : (
          <p>No hay préstamos registrados.</p>
        )}
      </div>
    </div>
  );
}
