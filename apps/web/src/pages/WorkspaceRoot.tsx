import type { Trace } from '@rustor/contracts-web';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { EditorMemory } from '@/features/editor/CodeEditor';
import { examples } from '@/features/examples/catalog';
import type { Session } from '@/features/trace/reducer';
import {
  isStringList,
  isText,
  readPreference,
  restoreAnalysis,
  writePreference,
} from '@/features/workspace/storage';

import { WorkspacePage } from './WorkspacePage';

export type Documents = {
  id: string;
  source: string;
  initialSession?: Session;
  editor: EditorMemory;
  open: string[];
  onOpen: (id: string) => void;
  onClose: () => void;
  onSession: (id: string, session: Session) => void;
};

export function WorkspaceRoot({
  initialTrace,
  initialProvenance,
}: {
  initialTrace: Trace;
  initialProvenance?: Session['provenance'];
}) {
  const cache = useRef(new Map<string, Session>());
  const ticket = useRef(0);
  const editors = useRef(new Map<string, EditorMemory>());
  const [open, setOpen] = useState(() => {
    const saved = readPreference('open-documents', ['main'], isStringList);
    return [...new Set(['main', ...saved.filter((id) => examples.some((e) => e.id === id))])];
  });
  const [active, setActive] = useState<{
    id: string;
    trace: Trace;
    provenance?: Session['provenance'];
    session?: Session;
    editor: EditorMemory;
  }>({ id: 'main', trace: initialTrace, provenance: initialProvenance, editor: {} });
  const onSession = useCallback((id: string, session: Session) => {
    cache.current.set(id, session);
  }, []);
  const onOpen = useCallback(
    async (id: string) => {
      if (id !== 'main' && !examples.some((item) => item.id === id)) return;
      const current = ++ticket.current;
      if (id === active.id) return;
      editors.current.set(active.id, active.editor);
      const editor = editors.current.get(id) ?? {};
      const cached = cache.current.get(id);
      const saved = cached
        ? null
        : await restoreAnalysis(id === 'main' ? 'latest' : `document:${id}`);
      if (current !== ticket.current) return;
      setOpen((previous) => [...new Set([...previous, id])]);
      setActive({
        id,
        editor,
        session: cached,
        trace: cached?.trace ?? saved?.trace ?? initialTrace,
        provenance:
          cached?.provenance ?? saved?.provenance ?? (id === 'main' ? initialProvenance : 'demo'),
      });
      writePreference('active-document', id);
    },
    [initialTrace, initialProvenance, active],
  );
  const restore = useRef(onOpen);
  useEffect(() => {
    const id = readPreference('active-document', 'main', isText);
    if (id !== 'main') void restore.current(id);
    const pending = ticket;
    return () => {
      pending.current++;
    };
    // Restore once. Later selection is explicit and invalidates pending loads.
  }, []);
  useEffect(() => {
    writePreference('open-documents', open);
  }, [open]);
  return (
    <WorkspacePage
      key={active.id}
      initialTrace={active.trace}
      initialProvenance={active.provenance}
      documents={{
        id: active.id,
        source: examples.find((e) => e.id === active.id)?.source ?? active.trace.source,
        initialSession: active.session,
        editor: active.editor,
        open,
        onSession,
        onOpen: (id) => {
          void onOpen(id);
        },
        onClose: () => {
          if (active.id === 'main') return;
          setOpen((previous) => previous.filter((id) => id !== active.id));
          void onOpen('main');
        },
      }}
    />
  );
}
