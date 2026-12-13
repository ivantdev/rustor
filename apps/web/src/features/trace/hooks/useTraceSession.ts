import { type Diagnostic, type Trace, limits } from '@rustor/contracts-web';
import { useCallback, useEffect, useReducer, useRef, useState } from 'react';

import { analyzeSource } from '@/features/analysis/client';
import { runtimeHeapId, runtimeLocalId } from '@/features/memory/runtime';
import { type Session, sessionReducer } from '@/features/trace/reducer';
import { parseTrace } from '@/features/trace/validation';
import {
  boundedNumber,
  isText,
  readPreference,
  saveAnalysis,
  writePreference,
} from '@/features/workspace/storage';

type Notice = { text: string; kind: 'info' | 'error' } | null;
type Diagnostics = { items: Diagnostic[]; source: string; stage: string } | null;

export function useTraceSession(
  initialTrace: Trace,
  initialProvenance: Session['provenance'] = 'demo',
  documentState?: {
    id: string;
    source: string;
    initialSession?: Session;
    onSession: (id: string, session: Session) => void;
  },
) {
  const documentId = documentState?.id ?? 'main';
  const key = useCallback(
    (name: string) => (documentId === 'main' ? name : `document:${documentId}:${name}`),
    [documentId],
  );
  const analysisKey =
    !documentState || documentState.id === 'main' ? 'latest' : `document:${documentState.id}`;
  const [session, dispatch] = useReducer(
    sessionReducer,
    { initialTrace, initialProvenance },
    ({ initialTrace, initialProvenance }): Session => {
      if (documentState?.initialSession) return documentState.initialSession;
      const cursor = readPreference(
        key('cursor'),
        { traceId: initialTrace.traceId, index: 0 },
        (value): value is { traceId: string; index: number } =>
          !!value &&
          typeof value === 'object' &&
          'traceId' in value &&
          value.traceId === initialTrace.traceId &&
          'index' in value &&
          boundedNumber(0, initialTrace.snapshots.length - 1)(value.index) &&
          Number.isInteger(value.index),
      );
      return {
        trace: initialTrace,
        cursor: cursor.index,
        draft: readPreference(key('draft'), documentState?.source ?? initialTrace.source, isText),
        stdinDraft: readPreference(
          key('stdin'),
          documentId === 'main' ? initialTrace.stdin : '',
          isText,
        ),
        revision: 1,
        provenance: initialProvenance,
        selectedId: null,
      };
    },
  );
  useEffect(() => {
    if (documentState) documentState.onSession(documentState.id, session);
  }, [documentState, session]);
  const [notice, setNotice] = useState<Notice>(null);
  const [storageFailed, setStorageFailed] = useState(false);
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      const draftSaved = writePreference(key('draft'), session.draft);
      const stdinSaved = writePreference(key('stdin'), session.stdinDraft);
      if (active && (!draftSaved || !stdinSaved)) setStorageFailed(true);
    });
    return () => {
      active = false;
    };
  }, [session.draft, session.stdinDraft, key]);
  useEffect(() => {
    writePreference(key('cursor'), { traceId: session.trace!.traceId, index: session.cursor });
  }, [session.trace, session.cursor, key]);
  useEffect(() => {
    // A new example has no analysis of its own. Do not persist the hidden
    // bootstrap trace as though it belonged to this document.
    if (documentId !== 'main' && session.provenance === 'demo') return;
    let active = true;
    void saveAnalysis(session.trace!, session.provenance, analysisKey).then((saved) => {
      if (active && !saved) setStorageFailed(true);
    });
    return () => {
      active = false;
    };
  }, [session.trace, session.provenance, analysisKey, documentId]);

  const [busy, setBusy] = useState(false);
  const [diagnostics, setDiagnostics] = useState<Diagnostics>(null);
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
  const executionError = trace.diagnostics.find(
    (item) => item.origin === 'model' && item.severity === 'error',
  );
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
    stage:
      session.provenance === 'demo' ? 'fixture manual' : executionError ? 'ejecución' : 'traza',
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
            ? 'Ejemplo cargado. No se ha ejecutado ni compilado este programa.'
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
  async function analyze(): Promise<'trace' | 'diagnostics' | 'runtime_error' | undefined> {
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
        if (
          result.trace.diagnostics.some(
            (item) => item.origin === 'model' && item.severity === 'error',
          )
        ) {
          setNotice({
            text: `Ejecución interrumpida. ${result.trace.snapshots.length} pasos disponibles hasta el fallo; revisa Diagnósticos.`,
            kind: 'error',
          });
          return 'runtime_error';
        }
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
      new Blob([JSON.stringify(trace)], { type: 'application/json' }),
    );
    const link = window.document.createElement('a');
    link.href = url;
    link.download = 'rustor-traza.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function importFile(file: File | undefined) {
    if (!file) return;
    if (file.size > limits.traceBytes) {
      setNotice({
        text: `El archivo supera ${limits.traceBytes / 1024 / 1024} MiB.`,
        kind: 'error',
      });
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
  const select = useCallback(
    (id: string | null) => {
      if (id === null || selectedId === id) return;
      dispatch({ type: 'select', id });
    },
    [selectedId],
  );
  const seek = useCallback((index: number) => dispatch({ type: 'seek', index }), []);

  return {
    session,
    storageFailed,
    trace,
    step,
    selectedId,
    stale,
    notice,
    busy,
    currentDiagnostics,
    executionError,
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
    seek,
    clearNotice: () => setNotice(null),
  };
}
