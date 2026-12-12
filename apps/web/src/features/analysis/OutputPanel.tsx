import type { Diagnostic, Snapshot } from '@rustor/contracts-web';
import {
  ChevronDown,
  ChevronUp,
  Keyboard,
  Maximize2,
  MessageSquareWarning,
  Terminal,
} from 'lucide-react';
import { useEffect } from 'react';

import { Button } from '@/components/ui/Button';
import { ResizeHandle } from '@/components/ui/ResizeHandle';
import { TabList } from '@/components/ui/TabList';
import { StdinEditor } from '@/features/editor/StdinEditor';
import { boundedNumber, isBoolean } from '@/features/workspace/storage';
import { useWorkspacePreference } from '@/hooks/useWorkspacePreference';

import styles from './OutputPanel.module.css';

export function OutputPanel({
  revealVersion = 0,
  step,
  diagnostics,
  busy,
  tab,
  onTabChange,
  stdin,
  onStdinChange,
}: {
  revealVersion?: number;
  step: Snapshot | null;
  diagnostics: { items: Diagnostic[]; source: string; stage: string };
  busy: boolean;
  tab: string;
  onTabChange: (tab: string) => void;
  stdin: string;
  onStdinChange: (value: string) => void;
}) {
  const [height, setHeight] = useWorkspacePreference('output-height', 152, boundedNumber(90, 520));
  const [collapsed, setCollapsed] = useWorkspacePreference('output-collapsed', false, isBoolean);
  const [expanded, setExpanded] = useWorkspacePreference('output-expanded', false, isBoolean);
  useEffect(() => {
    if (revealVersion > 0) setCollapsed(false);
  }, [revealVersion, setCollapsed]);
  const errors = diagnostics.items.filter((d) => d.severity === 'error').length;
  const warnings = diagnostics.items.filter((d) => d.severity === 'warning').length;
  return (
    <div className={styles.output} data-expanded={expanded} data-collapsed={collapsed}>
      {!collapsed ? (
        <ResizeHandle
          label="Altura del panel de salida"
          orientation="horizontal"
          value={height}
          min={90}
          max={520}
          onChange={(next) => {
            setHeight(next);
            setExpanded(false);
          }}
        />
      ) : null}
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
                  Consola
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
              id: 'input',
              label: (
                <>
                  <Keyboard size={14} aria-hidden="true" />
                  Input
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
          style={{ height: expanded ? 330 : height }}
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
            <StdinEditor
              value={stdin}
              byteCount={new TextEncoder().encode(stdin).length}
              onChange={onStdinChange}
            />
          )}
        </section>
      ) : null}
    </div>
  );
}
