import type { Diagnostic, Snapshot } from '@rustor/contracts-web';
import {
  ChevronDown,
  ChevronUp,
  List,
  Maximize2,
  MessageSquareWarning,
  Terminal,
} from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/Button';
import { TabList } from '@/components/ui/TabList';

import styles from './OutputPanel.module.css';

export function OutputPanel({
  step,
  diagnostics,
  busy,
  tab,
  onTabChange,
}: {
  step: Snapshot | null;
  diagnostics: { items: Diagnostic[]; source: string; stage: string };
  busy: boolean;
  tab: string;
  onTabChange: (tab: string) => void;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const errors = diagnostics.items.filter((d) => d.severity === 'error').length;
  const warnings = diagnostics.items.filter((d) => d.severity === 'warning').length;
  return (
    <div className={styles.output} data-expanded={expanded} data-collapsed={collapsed}>
      <div className={styles.heading}>
        <TabList
          prefix="output"
          variant="pill"
          label="Paneles inferiores"
          value={tab}
          onChange={(id) => {
            onTabChange(id);
            setCollapsed(false);
          }}
          items={[
            {
              id: 'console',
              label: (
                <>
                  <Terminal size={14} aria-hidden="true" />
                  Consola (stdout)
                </>
              ),
            },
            {
              id: 'diagnostics',
              label: (
                <>
                  <MessageSquareWarning size={14} aria-hidden="true" />
                  Diagnósticos <span className={styles.count}>{diagnostics.items.length}</span>
                </>
              ),
            },
            {
              id: 'events',
              label: (
                <>
                  <List size={14} aria-hidden="true" />
                  Eventos
                </>
              ),
            },
          ]}
        />
        <div className={styles.controls}>
          {busy ? <progress aria-label="Analizando programa" /> : null}
          <Button
            variant="icon"
            aria-label={expanded ? 'Reducir panel de salida' : 'Ampliar panel de salida'}
            aria-pressed={expanded}
            onClick={() => {
              setExpanded(!expanded);
              setCollapsed(false);
            }}
          >
            <Maximize2 aria-hidden="true" />
          </Button>
          <Button
            variant="icon"
            aria-label={collapsed ? 'Abrir panel de salida' : 'Plegar panel de salida'}
            aria-expanded={!collapsed}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}
          </Button>
        </div>
      </div>
      {!collapsed ? (
        <section
          role="tabpanel"
          aria-labelledby={`output-tab-${tab}`}
          tabIndex={0}
          className={styles.body}
        >
          {tab === 'console' ? (
            <div className={styles.console}>
              <span aria-hidden="true">$</span>
              <pre>
                {step
                  ? step.stdout || '(sin salida en stdout)'
                  : 'Analiza este código para ver su salida.'}
              </pre>
              {step ? <small>Salida hasta el paso {step.index}</small> : null}
              {step?.runtime ? (
                <small>{step.runtime.stdinOffset} bytes leídos de stdin · interpretación MIR</small>
              ) : null}
              {step?.runtime?.stderr ? (
                <>
                  <strong>stderr</strong>
                  <pre>{step.runtime.stderr}</pre>
                </>
              ) : null}
            </div>
          ) : tab === 'diagnostics' ? (
            <>
              <div className={styles.summary}>
                <strong>
                  {errors} errores · {warnings} advertencias
                </strong>
                <span>{diagnostics.stage}</span>
              </div>
              {diagnostics.items.length ? (
                <ul className={styles.messages}>
                  {diagnostics.items.map((d, i) => (
                    <li key={i}>
                      <strong>
                        {d.origin} · {d.severity}
                        {d.code ? ` [${d.code}]` : ''}
                      </strong>
                      <p>{d.message}</p>
                      {d.span ? (
                        <small>
                          Fuente analizada · rango UTF-16 [{d.span.start}, {d.span.end})
                        </small>
                      ) : null}
                      {d.explanation ? <p>{d.explanation}</p> : null}
                      {d.related.length ? (
                        <ul>
                          {d.related.map((r, j) => (
                            <li key={j}>{r.message}</li>
                          ))}
                        </ul>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No hay diagnósticos registrados para esta fuente.</p>
              )}
            </>
          ) : (
            <ol className={styles.events}>
              {step?.events.map((event, i) => (
                <li key={`${event.kind}:${i}`}>
                  <code>{event.kind}</code>
                  <span>{event.message}</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      ) : null}
    </div>
  );
}
