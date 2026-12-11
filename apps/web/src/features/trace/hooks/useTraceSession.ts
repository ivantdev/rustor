import { type Diagnostic, type Trace, limits } from '@rustor/contracts-web';
import { useEffect, useReducer, useRef, useState } from 'react';

import { analyzeSource } from '@/features/analysis/client';
import { runtimeHeapId, runtimeLocalId } from '@/features/memory/runtime';
import { sessionReducer } from '@/features/trace/reducer';
import { parseTrace } from '@/features/trace/validation';

type Notice = { text: string; kind: 'info' | 'error' } | null;
type Diagnostics = { items: Diagnostic[]; source: string; stage: string } | null;

export function useTraceSession(initialTrace: Trace) {
  const [session, dispatch] = useReducer(sessionReducer, {
    trace: initialTrace,
    cursor: 0,
    draft: initialTrace.source,
    stdinDraft: initialTrace.stdin,
    revision: 1,
    provenance: 'demo',
    selectedId: null,
  });
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState(false);
  const [diagnostics, setDiagnostics] = useState<Diagnostics>(null);
  const [selection, setSelection] = useState<{ ids: (string | null)[]; index: number }>({
    ids: [null],
    index: 0,
  });
  const sessionRef = useRef(session);
  useEffect(() => {
    sessionRef.current = session;
  }, [session]);
  const ticket = useRef(0);
  const request = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      ticket.current++;
      request.current?.abort();
    },
    [],
  );

  const trace = session.trace!;
  const step = trace.snapshots[session.cursor]!;
  const selectedId =
    session.selectedId ??
    step.bindings.filter((binding) => binding.state === 'live').at(-1)?.id ??
    step.bindings.at(-1)?.id ??
    step.heap.at(-1)?.id ??
    (step.runtime?.stack.frames.at(-1)?.locals[0]
      ? runtimeLocalId(
          step.runtime.stack.frames.at(-1)!.id,
          step.runtime.stack.frames.at(-1)!.locals[0]!.id ??
            step.runtime.stack.frames.at(-1)!.locals[0]!.name,
        )
      : null) ??
    (step.runtime?.heap.ids[0] ? runtimeHeapId(step.runtime.heap.ids[0]) : null) ??
    null;
  const stale = session.draft !== trace.source || session.stdinDraft !== trace.stdin;
  const currentDiagnostics = diagnostics ?? {
    items: stale ? [] : trace.diagnostics,
    source: stale ? session.draft : trace.source,
    stage: session.provenance === 'demo' ? 'fixture manual' : 'traza',
  };

  function invalidate() {
    ticket.current++;
    request.current?.abort();
    request.current = null;
    setBusy(false);
  }
  function edit(source: string) {
    if (request.current)
      setNotice({ text: 'El análisis anterior se canceló porque cambió el código.', kind: 'info' });
    else setNotice(null);
    invalidate();
    setDiagnostics(null);
    dispatch({ type: 'edit', source });
  }
  function editStdin(stdin: string) {
    if (request.current)
      setNotice({ text: 'El análisis anterior se canceló porque cambió stdin.', kind: 'info' });
    else setNotice(null);
    invalidate();
    setDiagnostics(null);
    dispatch({ type: 'edit_stdin', stdin });
  }
  function commitTrace(next: Trace, provenance: 'demo' | 'import' | 'backend', revision: number) {
    dispatch({ type: 'load', trace: next, provenance, revision });
    setSelection({ ids: [null], index: 0 });
    setDiagnostics(null);
  }
  async function load(input: unknown, provenance: 'demo' | 'import') {
    invalidate();
    const current = ticket.current;
    setNotice(null);
    try {
      const next = await parseTrace(input);
      if (current !== ticket.current) return;
      commitTrace(next, provenance, sessionRef.current.revision + 1);
      setNotice({
        text:
          provenance === 'demo'
            ? 'Demo manual cargada. No se ha ejecutado ni compilado este programa.'
            : 'Traza importada y validada. Su origen no ha sido autenticado.',
        kind: 'info',
      });
    } catch (error) {
      if (current === ticket.current)
        setNotice({
          text: error instanceof Error ? error.message : 'No se pudo cargar la traza.',
          kind: 'error',
        });
    }
  }
  async function analyze(): Promise<'trace' | 'diagnostics' | undefined> {
    invalidate();
    const current = ticket.current;
    const { draft, stdinDraft, revision } = sessionRef.current;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setNotice(null);
    setDiagnostics(null);
    try {
      const result = await analyzeSource(draft, stdinDraft, revision, controller.signal);
      if (current !== ticket.current || sessionRef.current.revision !== revision) return;
      if (result.outcome === 'trace') {
        commitTrace(result.trace, 'backend', revision);
        setNotice({
          text: `Análisis completo. ${result.trace.snapshots.length} pasos cargados; recórrelos con los controles inferiores.`,
          kind: 'info',
        });
      } else {
        setDiagnostics({ items: result.diagnostics, source: draft, stage: result.stage });
        setNotice({
          text: 'El programa tiene errores. Revisa los diagnósticos del código analizado.',
          kind: 'info',
        });
      }
      return result.outcome;
    } catch (error) {
      if (current !== ticket.current) return;
      const text =
        error instanceof Error && error.name === 'TimeoutError'
          ? 'La solicitud superó los 20 segundos.'
          : error instanceof Error && error.name === 'AbortError'
            ? 'Análisis cancelado.'
            : error instanceof TypeError
              ? 'No se pudo conectar con el servicio de análisis.'
              : error instanceof Error
                ? error.message
                : 'No se pudo analizar el programa.';
      setNotice({ text, kind: 'error' });
    } finally {
      if (current === ticket.current) {
        request.current = null;
        setBusy(false);
      }
    }
  }
  function cancel() {
    invalidate();
    setNotice({
      text: 'Solicitud cancelada. El servidor debe confirmar la limpieza del trabajo.',
      kind: 'info',
    });
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(trace, null, 2)], { type: 'application/json' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = 'rustor-traza.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function importFile(file: File | undefined) {
    if (!file) return;
    if (file.size > limits.traceBytes) {
      setNotice({ text: 'El archivo supera 8 MiB.', kind: 'error' });
      return;
    }
    invalidate();
    const current = ticket.current;
    try {
      const raw = await file.text();
      if (current === ticket.current) await load(JSON.parse(raw), 'import');
    } catch {
      if (current === ticket.current)
        setNotice({ text: 'No se pudo importar un JSON válido.', kind: 'error' });
    }
  }
  function select(id: string | null) {
    // Keep one contextual selection. Clicking it/the background must not add an
    // invisible history entry; store the resolved identity before following a link.
    if (id === null || selectedId === id) return;
    const ids = [...selection.ids.slice(0, selection.index), selectedId, id].slice(-100);
    setSelection({ ids, index: ids.length - 1 });
    dispatch({ type: 'select', id });
  }
  function navigateSelection(delta: number) {
    const index = Math.max(0, Math.min(selection.ids.length - 1, selection.index + delta));
    setSelection({ ...selection, index });
    dispatch({ type: 'select', id: selection.ids[index] ?? null });
  }

  return {
    session,
    trace,
    step,
    selectedId,
    stale,
    notice,
    busy,
    currentDiagnostics,
    hasAnalysisErrors: diagnostics?.items.some((item) => item.severity === 'error') ?? false,
    edit,
    editStdin,
    restoreSource: () => {
      invalidate();
      setDiagnostics(null);
      dispatch({
        type: 'load',
        trace,
        provenance: sessionRef.current.provenance,
        revision: sessionRef.current.revision + 1,
      });
    },
    load,
    analyze,
    cancel,
    download,
    importFile,
    select,
    seek: (index: number) => dispatch({ type: 'seek', index }),
    clearNotice: () => setNotice(null),
    goBack: () => navigateSelection(-1),
    goForward: () => navigateSelection(1),
    canGoBack: selection.index > 0,
    canGoForward: selection.index < selection.ids.length - 1,
  };
}
