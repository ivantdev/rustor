import type { Trace } from '@rustor/contracts-web';

export type Session = {
  trace: Trace | null;
  cursor: number;
  draft: string;
  stdinDraft: string;
  revision: number;
  provenance: 'demo' | 'import' | 'backend';
  selectedId: string | null;
};
export type Action =
  | { type: 'seek'; index: number }
  | { type: 'edit'; source: string }
  | { type: 'edit_stdin'; stdin: string }
  | { type: 'select'; id: string | null }
  | { type: 'load'; trace: Trace; provenance: Session['provenance']; revision: number };
export const initialSession: Session = {
  trace: null,
  cursor: 0,
  draft: '',
  stdinDraft: '',
  revision: 0,
  provenance: 'demo',
  selectedId: null,
};
export function sessionReducer(state: Session, action: Action): Session {
  switch (action.type) {
    case 'seek':
      return {
        ...state,
        cursor: Math.max(
          0,
          Math.min(
            state.trace ? state.trace.snapshots.length - 1 : 0,
            Number.isFinite(action.index) ? Math.trunc(action.index) : 0,
          ),
        ),
      };
    case 'edit':
      return { ...state, draft: action.source, revision: state.revision + 1 };
    case 'edit_stdin':
      return { ...state, stdinDraft: action.stdin, revision: state.revision + 1 };
    case 'select':
      return { ...state, selectedId: action.id };
    case 'load':
      return {
        trace: action.trace,
        draft: action.trace.source,
        stdinDraft: action.trace.stdin,
        revision: action.revision,
        cursor:
          action.provenance === 'backend'
            ? action.trace.diagnostics.some(
                (item) => item.origin === 'model' && item.severity === 'error',
              )
              ? action.trace.snapshots.length - 1
              : Math.max(
                  0,
                  action.trace.snapshots.findIndex(
                    (step) =>
                      step.bindings.some((binding) => binding.state === 'live') ||
                      step.runtime?.stack.frames.some((frame) => frame.locals.length > 0) ||
                      step.stdout.length > 0,
                  ),
                )
            : 0,
        selectedId: null,
        provenance: action.provenance,
      };
  }
}
