import type { Trace } from '@rustor/contracts-web';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Braces,
  CircleHelp,
  FileCode2,
  Layers3,
  Play,
  Square,
  Timeline,
  Trash2,
  Waves,
  X,
} from 'lucide-react';
import { Suspense, lazy, useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { OptionsMenu } from '@/components/ui/OptionsMenu';
import { ResizeHandle } from '@/components/ui/ResizeHandle';
import { TabList } from '@/components/ui/TabList';
import { useLanguageAnalysis } from '@/features/analysis/hooks/useLanguageAnalysis';
import { OutputPanel } from '@/features/analysis/OutputPanel';
import { CodeEditor, type CodeEditorHandle } from '@/features/editor/CodeEditor';
import { documentName, examples } from '@/features/examples/catalog';
import { LifetimesView } from '@/features/memory/LifetimesView';
import { useTraceSession } from '@/features/trace/hooks/useTraceSession';
import { Playback } from '@/features/trace/Playback';
import type { Session } from '@/features/trace/reducer';
import { boundedNumber, isBoolean } from '@/features/workspace/storage';
import { useWorkspacePreference } from '@/hooks/useWorkspacePreference';

import type { Documents } from './WorkspaceRoot';

import styles from './WorkspacePage.module.css';

const MemoryCanvas = lazy(() => import('@/features/memory/MemoryCanvas'));
export function WorkspacePage({
  initialTrace,
  initialProvenance,
  documents,
}: {
  initialTrace: Trace;
  initialProvenance?: Session['provenance'];
  documents: Documents;
}) {
  const model = useTraceSession(initialTrace, initialProvenance, documents);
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
    executionError,
  } = model;
  const local = useLanguageAnalysis(session.draft, session.revision);
  const localResult = local.status === 'ready' ? local.result : null;
  const localAnalysis = localResult?.outcome === 'analysis' ? localResult : null;
  const [editorWidth, setEditorWidth] = useWorkspacePreference(
    'editor-width',
    310,
    boundedNumber(240, 16384),
  );
  const workspace = useRef<HTMLDivElement>(null);
  const [editorMax, setEditorMax] = useState(() =>
    Math.max(240, Math.floor(window.innerWidth / 2)),
  );
  const effectiveEditorWidth = Math.min(editorWidth, editorMax);
  useEffect(() => {
    if (!workspace.current) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setEditorMax(Math.max(240, Math.floor(entry.contentRect.width / 2)));
    });
    observer.observe(workspace.current);
    return () => observer.disconnect();
  }, []);
  const [view, setView] = useWorkspacePreference('view', 'memory', (v): v is string =>
    ['memory', 'lifetimes'].includes(v as string),
  );
  const [outputTab, setOutputTab] = useWorkspacePreference(
    'output-tab',
    'console',
    (v): v is string => ['console', 'diagnostics', 'input'].includes(v as string),
  );
  const [outputVersion, setOutputVersion] = useState(0);
  const [reduceMotion, setReduceMotion] = useWorkspacePreference('reduce-motion', false, isBoolean);
  const fileInput = useRef<HTMLInputElement>(null);
  const help = useRef<HTMLDialogElement>(null);
  const hasResult = documents.id === 'main' || session.provenance !== 'demo';
  const traceCurrent = hasResult && !stale && !hasAnalysisErrors && !busy;
  const codeEditor = useRef<CodeEditorHandle>(null);
  const shownSpan = traceCurrent ? step.span : null;
  const activeLine = shownSpan ? session.draft.slice(0, shownSpan.start).split('\n').length : null;
  const localSyntaxDiagnostics = (localAnalysis?.diagnostics ?? []).filter(
    (item) => item.origin !== 'subset',
  );
  const editorDiagnostics = [...localSyntaxDiagnostics, ...currentDiagnostics.items];

  async function analyze() {
    const outcome = await model.analyze();
    if (outcome) {
      setOutputTab(outcome === 'trace' ? 'console' : 'diagnostics');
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
          <img src="/favicon.svg" width="24" height="24" alt="" />
          <span>Rustor</span>
        </a>
        <label className={styles.example}>
          <FileCode2 size={14} aria-hidden="true" />
          <span className="visually-hidden">Ejemplo didáctico</span>
          <select
            aria-label="Ejemplo didáctico"
            value=""
            onChange={(e) => documents.onOpen(e.target.value)}
          >
            <option value="" disabled>
              Abrir ejemplo…
            </option>
            {examples.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} · {item.title}
              </option>
            ))}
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
                id: 'lifetimes',
                label: (
                  <>
                    <Timeline size={14} aria-hidden="true" />
                    Lifetimes
                  </>
                ),
              },
            ]}
          />
        </div>
        <div className={styles.actions}>
          <OptionsMenu>
            <Button aria-label="Importar traza JSON" onClick={() => fileInput.current?.click()}>
              <ArrowUpFromLine aria-hidden="true" />
              Importar traza JSON
            </Button>
            <Button aria-label="Exportar traza JSON" disabled={!hasResult} onClick={model.download}>
              <ArrowDownToLine aria-hidden="true" />
              Exportar traza JSON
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
            <Button
              aria-label="Reducir movimiento"
              aria-pressed={reduceMotion}
              onClick={() => setReduceMotion(!reduceMotion)}
            >
              <Waves aria-hidden="true" />
              Reducir movimiento
            </Button>
          </OptionsMenu>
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
            aria-label="Ayuda de Rustor"
            onClick={() => help.current?.showModal()}
          >
            <CircleHelp aria-hidden="true" />
          </Button>
        </div>
      </header>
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
      <main
        className={styles.workspace}
        ref={workspace}
        style={{ gridTemplateColumns: `${effectiveEditorWidth}px 6px minmax(0, 1fr)` }}
      >
        <section className={styles.editorPanel} aria-labelledby="editor-title">
          <div className={styles.documentTabs}>
            <TabList
              prefix="documents"
              label="Archivos abiertos"
              variant="document"
              value={documents.id}
              onChange={documents.onOpen}
              items={documents.open.map((id) => ({ id, label: documentName(id) }))}
            />
            {documents.id !== 'main' ? (
              <Button
                variant="icon"
                aria-label={`Cerrar ${documentName(documents.id)}`}
                onClick={documents.onClose}
              >
                <X size={14} />
              </Button>
            ) : null}
          </div>
          <div className={styles.panelHeading}>
            <h2 id="editor-title">
              <FileCode2 size={14} aria-hidden="true" />
              {documents.id === 'main' ? 'src/main.rs' : `ejemplos/${documentName(documents.id)}`}
            </h2>
            <div className={styles.editorActions}>
              <span>{activeLine ? `Línea ${activeLine}` : 'Rust'}</span>
              <Button
                variant="icon"
                aria-label="Limpiar código"
                title="Limpiar código (se puede deshacer)"
                disabled={!session.draft}
                onClick={() => codeEditor.current?.clear()}
              >
                <Trash2 size={15} aria-hidden="true" />
              </Button>
            </div>
          </div>
          <div
            className={styles.documentEditor}
            role="tabpanel"
            aria-labelledby={`documents-tab-${documents.id}`}
          >
            <CodeEditor
              ref={codeEditor}
              memory={documents.editor}
              diagnostics={editorDiagnostics}
              source={session.draft}
              span={shownSpan}
              onChange={model.edit}
              onSeek={model.seek}
              trace={traceCurrent ? trace : undefined}
              step={step}
            />
          </div>
          <div className={styles.editorFoot} id="code-status">
            <span>
              {busy
                ? 'Analizando…'
                : !hasResult
                  ? 'Listo para analizar'
                  : hasAnalysisErrors
                    ? 'Revisa los diagnósticos'
                    : stale
                      ? 'Cambios sin analizar'
                      : executionError
                        ? 'Ejecución interrumpida'
                        : 'Análisis actualizado'}
            </span>
            <code>
              {hasResult
                ? `${trace.snapshots.length} pasos${stale ? ' anteriores' : ''}`
                : 'Sin ejecución'}
            </code>
            <span className={styles.editorHint}>Tab: sangría · Esc, Tab: salir</span>
            {hasResult && (stale || hasAnalysisErrors) ? (
              <Button onClick={model.restoreSource}>Restaurar análisis anterior</Button>
            ) : null}
          </div>
          <div className={styles.traceStatus}>
            <span className={styles.dot} />
            {busy
              ? 'Analizando'
              : session.provenance === 'demo'
                ? 'Ejemplo preparado · sin ejecutar'
                : session.provenance === 'import'
                  ? 'Traza importada'
                  : executionError
                    ? 'Traza hasta el fallo'
                    : 'Análisis de Rust'}
          </div>
          {model.storageFailed ? (
            <output className={styles.storageWarning}>
              El navegador no permite guardar este espacio de trabajo.
            </output>
          ) : null}
          {hasResult ? (
            <Playback
              cursor={session.cursor}
              count={trace.snapshots.length}
              onSeek={model.seek}
              message={step.events[0]?.message ?? ''}
            />
          ) : null}
        </section>
        <ResizeHandle
          label="Ancho del editor"
          orientation="vertical"
          value={effectiveEditorWidth}
          min={240}
          max={editorMax}
          onChange={setEditorWidth}
        />
        <section
          className={styles.center}
          role="tabpanel"
          aria-labelledby={`workspace-tab-${view}`}
        >
          <h1 id="workspace-title" tabIndex={-1} className="visually-hidden">
            Explora la memoria
          </h1>
          {hasResult && !traceCurrent ? (
            <output className={styles.previousAnalysis}>
              <strong>{busy ? 'Analizando…' : 'Resultado anterior'}</strong>
              <span>
                {busy
                  ? 'El canvas se actualizará cuando termine.'
                  : 'Pulsa Analizar para actualizar el canvas.'}
              </span>
            </output>
          ) : null}
          {hasResult ? (
            <>
              <div className={styles.sceneView} hidden={view !== 'memory'}>
                <Suspense
                  fallback={<div className={styles.loading}>Preparando el espacio de memoria…</div>}
                >
                  <MemoryCanvas
                    step={step}
                    selectedId={selectedId}
                    onSelect={model.select}
                    reduceMotion={reduceMotion}
                  />
                </Suspense>
              </div>
              {view === 'lifetimes' ? (
                <LifetimesView
                  reduceMotion={reduceMotion}
                  trace={trace}
                  cursor={session.cursor}
                  onSeek={model.seek}
                  selectedId={selectedId}
                  onSelect={model.select}
                />
              ) : null}
            </>
          ) : (
            <div className={styles.loading}>
              <strong>{documentName(documents.id)}</strong>
              <span>Ejemplo editable · pulsa Analizar para explorar su ejecución.</span>
              <span>Tu main.rs se conserva en su pestaña.</span>
            </div>
          )}
          <OutputPanel
            revealVersion={outputVersion}
            step={hasResult ? step : trace.snapshots[0]!}
            diagnostics={
              hasResult ? currentDiagnostics : { items: [], source: session.draft, stage: 'traza' }
            }
            busy={busy}
            tab={outputTab}
            onTabChange={setOutputTab}
            stdin={session.stdinDraft}
            onStdinChange={model.editStdin}
          />
        </section>
      </main>
      <dialog className={styles.help} ref={help} aria-labelledby="help-title">
        <h2 id="help-title">
          <Braces size={22} aria-hidden="true" />
          Lee la memoria, paso a paso
        </h2>
        <p className={styles.helpIntro}>
          Escribe Rust, pulsa Analizar y recorre lo que ocurre con cada valor.
        </p>
        <div className={styles.helpViews}>
          <section>
            <div className={styles.memoryMock} aria-hidden="true">
              <span>
                Stack
                <br />
                <code>s → ptr</code>
              </span>
              <b>→</b>
              <span>
                Heap
                <br />
                <code>"hola"</code>
              </span>
            </div>
            <h3>Memoria</h3>
            <p>
              Mueve y recoge cada tabla desde su encabezado. Despliega filas para explorar campos y
              elementos del heap.
            </p>
          </section>
          <section>
            <div className={styles.lifetimeMock} aria-hidden="true">
              <span>
                s1 <i />
              </span>
              <span>
                s2 <i />
              </span>
            </div>
            <h3>Lifetimes</h3>
            <p>
              Compara los estados observados de cada binding. Pulsa un paso del timeline para llevar
              allí el cursor.
            </p>
          </section>
        </div>
        <ul className={styles.helpTips}>
          <li>
            <strong>Editar sin perder el contexto.</strong> El canvas conserva el último análisis
            hasta que vuelvas a analizar. Código, entrada y distribución se guardan en este
            navegador.
          </li>
          <li>
            <strong>Leer los enlaces.</strong> Las líneas continuas enlazan bindings y propiedad;
            las discontinuas muestran referencias. Una referencia puede seguir visible cuando su
            préstamo ya terminó.
          </li>
          <li>
            <strong>Explorar la ejecución.</strong> Usa los controles de pasos o Ver ejecución en la
            barra del editor para ir a la línea del cursor. Si se repite, elige una ocurrencia.
            Consola muestra stdout, Diagnósticos los errores e Input prepara stdin para el siguiente
            análisis.
          </li>
        </ul>
        <details className={styles.helpShortcuts}>
          <summary>Controles y atajos</summary>
          <p>
            Rueda: desplazamiento vertical · Mayús + rueda: horizontal · Ctrl o ⌘ + rueda: zoom. Los
            ojos permiten colocar tablas con teclado: enfócalos y usa las flechas. Mayús + clic o
            arrastre de selección permite elegir varias tablas y moverlas juntas; Esc limpia la
            selección.
          </p>
          <p>
            Tab: sangría · Esc y después Tab: salir del editor · Mod-F: buscar · Mod-Alt-F:
            reemplazar · Mod-Z: deshacer, también después de limpiar el código. Mod es ⌘ en Mac y
            Ctrl en otros sistemas.
          </p>
          <p>
            Las pestañas admiten flechas de teclado, Inicio y Fin. En Archivos, pulsa Enter para
            abrir la pestaña enfocada.
          </p>
        </details>
        <p className={styles.helpNote}>
          Abrir un ejemplo conserva tu main.rs; pulsa Analizar para ejecutar el ejemplo. Las
          ubicaciones son simbólicas; «—» indica datos no registrados. Lifetimes es una vista
          didáctica de la traza, no las regiones internas exactas del compilador.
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
