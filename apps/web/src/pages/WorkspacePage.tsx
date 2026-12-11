import type { Trace } from '@rustor/contracts-web';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Braces,
  CircleHelp,
  FileCode2,
  Layers3,
  List,
  Play,
  Square,
  Waves,
} from 'lucide-react';
import { Suspense, lazy, useRef, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { TabList } from '@/components/ui/TabList';
import { useLanguageAnalysis } from '@/features/analysis/hooks/useLanguageAnalysis';
import { OutputPanel } from '@/features/analysis/OutputPanel';
import { CodeEditor } from '@/features/editor/CodeEditor';
import { StdinEditor } from '@/features/editor/StdinEditor';
import { Inspector } from '@/features/memory/Inspector';
import { TextualView } from '@/features/memory/TextualView';
import { useTraceSession } from '@/features/trace/hooks/useTraceSession';
import { Playback } from '@/features/trace/Playback';
import borrow from '@/fixtures/borrow.json';
import move from '@/fixtures/move.json';

import styles from './WorkspacePage.module.css';

const MemoryCanvas = lazy(() => import('@/features/memory/MemoryCanvas'));
const localLimitLabels = {
  source_bytes: 'tamaño de la fuente en bytes',
  ast_nodes: 'número de nodos del AST',
  nesting_depth: 'profundidad del AST',
};

export function WorkspacePage({ initialTrace }: { initialTrace: Trace }) {
  const model = useTraceSession(initialTrace);
  const {
    session,
    trace,
    step,
    selectedId,
    stale,
    notice,
    busy,
    currentDiagnostics,
    hasAnalysisErrors,
  } = model;
  const local = useLanguageAnalysis(session.draft, session.revision);
  const localResult = local.status === 'ready' ? local.result : null;
  const localAnalysis = localResult?.outcome === 'analysis' ? localResult : null;
  const [view, setView] = useState('memory');
  const [outputTab, setOutputTab] = useState('console');
  const [outputVersion, setOutputVersion] = useState(0);
  const [example, setExample] = useState('move');
  const [reduceMotion, setReduceMotion] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const help = useRef<HTMLDialogElement>(null);
  const traceVisible = !stale && !hasAnalysisErrors && !busy;
  const shownSpan = traceVisible ? step.span : null;
  const activeLine = shownSpan ? session.draft.slice(0, shownSpan.start).split('\n').length : null;
  const localSyntaxDiagnostics = (localAnalysis?.diagnostics ?? []).filter(
    (item) => item.origin !== 'subset',
  );
  const editorDiagnostics = [...localSyntaxDiagnostics, ...currentDiagnostics.items];
  const stdinByteCount = new TextEncoder().encode(session.stdinDraft).length;

  async function analyze() {
    const outcome = await model.analyze();
    if (outcome) {
      setOutputTab(outcome === 'diagnostics' ? 'diagnostics' : 'console');
      setOutputVersion((previous) => previous + 1);
    }
  }

  return (
    <div className={styles.app} data-motion={reduceMotion ? 'reduce' : 'system'}>
      <a className="skip-link" href="#workspace-title">
        Saltar al espacio de trabajo
      </a>
      <header className={styles.header}>
        <a className={styles.brand} href="/" aria-label="Rustor, inicio">
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <rect
              x="2"
              y="4"
              width="7"
              height="16"
              rx="2"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <rect
              x="15"
              y="4"
              width="7"
              height="16"
              rx="2"
              fill="none"
              stroke="var(--turquoise)"
              strokeWidth="1.6"
            />
            <path d="M9 12h6" stroke="currentColor" strokeWidth="1.6" />
          </svg>
          <span>Rustor</span>
        </a>
        <label className={styles.example}>
          <FileCode2 size={14} aria-hidden="true" />
          <span className="visually-hidden">Ejemplo didáctico</span>
          <select
            aria-label="Ejemplo didáctico"
            value={example}
            onChange={(e) => {
              const next = e.target.value;
              setExample(next);
              setOutputTab('console');
              void model.load(next === 'move' ? move : borrow, 'demo');
            }}
          >
            <option value="move">propiedad.rs</option>
            <option value="borrow">prestamo.rs</option>
          </select>
        </label>
        <div className={styles.viewSwitch}>
          <TabList
            prefix="workspace"
            variant="segment"
            label="Vista de memoria"
            value={view}
            onChange={setView}
            items={[
              {
                id: 'memory',
                label: (
                  <>
                    <Layers3 size={14} aria-hidden="true" />
                    Memoria
                  </>
                ),
              },
              {
                id: 'text',
                label: (
                  <>
                    <List size={14} aria-hidden="true" />
                    Vista textual
                  </>
                ),
              },
            ]}
          />
        </div>
        <div className={styles.actions}>
          <Button
            variant="icon"
            aria-label="Importar traza JSON"
            onClick={() => fileInput.current?.click()}
          >
            <ArrowUpFromLine aria-hidden="true" />
          </Button>
          <Button variant="icon" aria-label="Exportar traza JSON" onClick={model.download}>
            <ArrowDownToLine aria-hidden="true" />
          </Button>
          <input
            type="file"
            accept="application/json,.json"
            hidden
            ref={fileInput}
            onChange={(e) => {
              void model.importFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          {busy ? (
            <Button onClick={model.cancel}>
              <Square aria-hidden="true" />
              Cancelar
            </Button>
          ) : (
            <Button
              variant="primary"
              onClick={() => {
                void analyze();
              }}
            >
              <Play aria-hidden="true" />
              Analizar
            </Button>
          )}
          <Button
            variant="icon"
            aria-label="Reducir movimiento"
            aria-pressed={reduceMotion}
            onClick={() => setReduceMotion(!reduceMotion)}
          >
            <Waves aria-hidden="true" />
          </Button>
          <Button
            variant="icon"
            aria-label="Ayuda de Rustor"
            onClick={() => help.current?.showModal()}
          >
            <CircleHelp aria-hidden="true" />
          </Button>
        </div>
      </header>
      <div className={styles.provenance}>
        <span className={styles.dot} />
        <strong>
          {busy
            ? 'Analizando código'
            : hasAnalysisErrors
              ? 'Errores del programa'
              : stale
                ? 'Cambios sin analizar'
                : session.provenance === 'demo'
                  ? 'Demo manual'
                  : session.provenance === 'import'
                    ? 'Traza importada'
                    : 'Análisis del backend'}
        </strong>
        <span>
          {!traceVisible
            ? 'La memoria se actualizará con un análisis válido de este código.'
            : session.provenance === 'demo'
              ? 'Explora una traza de ejemplo. No se ha compilado ni ejecutado Rust.'
              : 'Modelo didáctico · ubicaciones simbólicas'}
        </span>
      </div>
      {notice ? (
        <div className={`${styles.notice} ${notice.kind === 'error' ? styles.error : ''}`}>
          <output aria-live={notice.kind === 'error' ? 'assertive' : 'polite'}>
            {notice.text}
          </output>
          <Button variant="icon" aria-label="Cerrar aviso" onClick={model.clearNotice}>
            ×
          </Button>
        </div>
      ) : null}
      <main className={styles.workspace}>
        <section className={styles.editorPanel} aria-labelledby="editor-title">
          <div className={styles.panelHeading}>
            <h2 id="editor-title">
              <FileCode2 size={14} aria-hidden="true" />
              src/main.rs
            </h2>
            <span>{activeLine ? `Línea ${activeLine}` : 'Rust'}</span>
          </div>
          <CodeEditor
            diagnostics={editorDiagnostics}
            source={session.draft}
            span={shownSpan}
            onChange={model.edit}
            trace={traceVisible ? trace : undefined}
            step={step}
          />
          <StdinEditor
            value={session.stdinDraft}
            byteCount={stdinByteCount}
            onChange={model.editStdin}
          />
          {stale ? (
            <div className={styles.stale}>
              <strong>{hasAnalysisErrors ? 'Análisis con errores' : 'Cambios sin analizar'}</strong>
              <p>
                {hasAnalysisErrors
                  ? 'Corrige los errores del código y vuelve a analizar.'
                  : 'Analiza el código y la entrada estándar para actualizar los pasos y la memoria.'}
              </p>
              <Button onClick={model.restoreSource}>Restaurar análisis anterior</Button>
            </div>
          ) : null}
          <div className={styles.editorFoot} id="code-status">
            <span>
              {busy
                ? 'Analizando…'
                : hasAnalysisErrors
                  ? 'Revisa los diagnósticos'
                  : stale
                    ? 'Código o entrada modificados'
                    : 'Código del análisis actual'}
            </span>
            {traceVisible ? <code>{trace.snapshots.length} pasos</code> : null}
          </div>
          <details className={styles.localAnalysis}>
            <summary>Validación local (ANTLR)</summary>
            {local.status === 'pending' ? <p>Revisando el borrador…</p> : null}
            {local.status === 'unavailable' ? <p>Validación local no disponible.</p> : null}
            {localResult?.outcome === 'limit_exceeded' ? (
              <p>
                El borrador supera el límite local de {localLimitLabels[localResult.limit]} (
                {localResult.maximum}).
              </p>
            ) : null}
            {localAnalysis ? (
              localSyntaxDiagnostics.length ? (
                <ul>
                  {localSyntaxDiagnostics.map(({ code, message, span }, index) => (
                    <li key={index}>
                      {code ? <code>{code} </code> : null}
                      {message}
                      {span ? (
                        <small>
                          {' '}
                          · Rango UTF-16 [{span.start}, {span.end})
                        </small>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Revisión sintáctica local completada para el borrador.</p>
              )
            ) : null}
            {localAnalysis?.ast ? (
              <details>
                <summary>AST normalizado</summary>
                <pre>{JSON.stringify(localAnalysis.ast, null, 2)}</pre>
              </details>
            ) : null}
            <p>
              Pulsa Analizar para comprobar compatibilidad, compilación y ejecución en el servidor.
            </p>
          </details>
        </section>
        <section
          className={styles.center}
          role="tabpanel"
          aria-labelledby={`workspace-tab-${view}`}
        >
          <h1 id="workspace-title" tabIndex={-1} className="visually-hidden">
            Explora la memoria
          </h1>
          {!traceVisible ? (
            <div className={styles.pendingMemory} aria-busy={busy}>
              <FileCode2 size={28} aria-hidden="true" />
              <h2>
                {busy
                  ? 'Analizando el código…'
                  : hasAnalysisErrors
                    ? 'Corrige los errores del programa'
                    : 'Código modificado'}
              </h2>
              <p>
                {busy
                  ? 'Comprobando el programa y preparando sus pasos.'
                  : hasAnalysisErrors
                    ? 'Los diagnósticos están abiertos abajo. Corrige el código y vuelve a analizar.'
                    : 'Pulsa Analizar para ver la memoria y los pasos de este código.'}
              </p>
            </div>
          ) : view === 'memory' ? (
            <Suspense
              fallback={<div className={styles.loading}>Preparando el espacio de memoria…</div>}
            >
              <MemoryCanvas
                key={trace.traceId}
                step={step}
                selectedId={selectedId}
                onSelect={model.select}
                reduceMotion={reduceMotion}
              />
            </Suspense>
          ) : (
            <TextualView step={step} onSelect={model.select} />
          )}
          <OutputPanel
            key={outputVersion}
            step={traceVisible ? step : null}
            diagnostics={currentDiagnostics}
            busy={busy}
            tab={outputTab}
            onTabChange={setOutputTab}
          />
        </section>
        {traceVisible ? (
          <Inspector
            trace={trace}
            step={step}
            selectedId={selectedId}
            onSelect={model.select}
            onSeek={model.seek}
            goBack={model.goBack}
            goForward={model.goForward}
            canGoBack={model.canGoBack}
            canGoForward={model.canGoForward}
          />
        ) : (
          <aside className={styles.pendingInspector} aria-label="Inspector">
            <h2>Inspector</h2>
            <p>Las variables del código aparecerán después de un análisis válido.</p>
          </aside>
        )}
      </main>
      <Playback
        cursor={session.cursor}
        count={trace.snapshots.length}
        onSeek={model.seek}
        message={
          traceVisible
            ? (step.events[0]?.message ?? '')
            : 'Analiza el código para recorrer sus pasos.'
        }
        disabled={!traceVisible}
      />
      <dialog className={styles.help} ref={help} aria-labelledby="help-title">
        <h2 id="help-title">
          <Braces size={22} aria-hidden="true" />
          Lee la memoria, paso a paso
        </h2>
        <ol>
          <li>Avanza para ejecutar una instrucción del ejemplo.</li>
          <li>
            En Stack, mira los valores y descriptores. Un String tiene <code>ptr</code>,{' '}
            <code>len</code> y <code>cap</code>; su contenido está en Heap.
          </li>
          <li>
            Una flecha sólida indica propiedad. Una discontinua representa un préstamo. Las flechas
            solo muestran relaciones vigentes.
          </li>
          <li>
            Selecciona una variable: Propiedades explica su valor; Relaciones permite seguir el
            destino; Historial lleva a sus cambios.
          </li>
          <li>
            La consola muestra solo stdout. Diagnósticos contiene mensajes del análisis y Eventos
            describe el paso.
          </li>
        </ol>
        <p>
          Las demos son trazas manuales. Las ubicaciones son simbólicas; capacidad y tamaño de
          memoria no registrados se muestran con «—».
        </p>
        <p>
          Tab entra y sale del editor. Las pestañas admiten flechas de teclado. La vista textual
          ofrece una alternativa al diagrama.
        </p>
        <form method="dialog">
          <Button type="submit" variant="primary">
            Entendido
          </Button>
        </form>
      </dialog>
    </div>
  );
}
