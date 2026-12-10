import type { Trace } from '@/integrations/contracts/trace.generated';

export type Session = {
  trace: Trace | null;
  cursor: number;
  draft: string;
  revision: number;
  provenance: 'demo' | 'import' | 'backend';
  selectedId: string | null;
};
export type Action =
  | { type: 'seek'; index: number }
  | { type: 'edit'; source: string }
  | { type: 'select'; id: string | null }
  | { type: 'load'; trace: Trace; provenance: Session['provenance']; revision: number };
export const initialSession: Session = {
  trace: null,
  cursor: 0,
  draft: '',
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
    case 'select':
      return { ...state, selectedId: action.id };
    case 'load':
      return {
        trace: action.trace,
        draft: action.trace.source,
        revision: action.revision,
        cursor: 0,
        selectedId: null,
        provenance: action.provenance,
      };
  }
}
