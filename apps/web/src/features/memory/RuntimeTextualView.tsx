import type { Snapshot } from '@rustor/contracts-web';

import { runtimeItems, runtimePointerTarget, runtimeValueDescription } from './runtime';

import styles from './TextualView.module.css';

export function RuntimeTextualView({
  step,
  onSelect,
}: {
  step: Snapshot;
  onSelect: (id: string) => void;
}) {
  const runtime = step.runtime!;
  const { values } = runtimeItems(runtime);
  return (
    <div className={styles.textual}>
      <div className={styles.intro}>
        <h3>Estado de la ejecución MIR</h3>
        <p>
          Paso {step.index} · {runtime.stack.frames.length} marcos de llamada ·{' '}
          {runtime.stdinOffset} bytes leídos de stdin.
        </p>
      </div>
      <section className={styles.table} tabIndex={0} aria-label="Tabla de memoria MIR">
        <table>
          <caption>Variables, campos y recursos observados</caption>
          <thead>
            <tr>
              {['Lugar', 'Almacenamiento', 'Valor', 'Destino'].map((name) => (
                <th scope="col" key={name}>
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {values.map((item) => {
              const target = runtimePointerTarget(runtime, item);
              return (
                <tr key={item.id}>
                  <th scope="row">
                    <button type="button" onClick={() => onSelect(item.id)}>
                      {item.path}
                    </button>
                  </th>
                  <td>{item.kind === 'stack' ? 'Stack' : 'Heap'}</td>
                  <td>{item.moved ? 'Movido' : runtimeValueDescription(item.value)}</td>
                  <td>
                    {target ? (
                      <button type="button" onClick={() => onSelect(target.id)}>
                        {target.path}
                      </button>
                    ) : (
                      '—'
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!values.length ? <p>No hay valores vivos en este paso.</p> : null}
      </section>
    </div>
  );
}
