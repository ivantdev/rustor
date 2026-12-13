import {
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completeFromList,
  completionKeymap,
  snippetCompletion,
} from '@codemirror/autocomplete';
import {
  defaultKeymap,
  history,
  historyField,
  historyKeymap,
  indentWithTab,
  isolateHistory,
} from '@codemirror/commands';
import { rust } from '@codemirror/lang-rust';
import {
  HighlightStyle,
  bracketMatching,
  indentOnInput,
  indentUnit,
  syntaxHighlighting,
} from '@codemirror/language';
import {
  highlightSelectionMatches,
  openSearchPanel,
  search,
  searchKeymap,
} from '@codemirror/search';
import { Compartment, EditorState, RangeSet, Text, Transaction } from '@codemirror/state';
import {
  Decoration,
  EditorView,
  GutterMarker,
  crosshairCursor,
  drawSelection,
  dropCursor,
  gutterLineClass,
  highlightActiveLine,
  highlightActiveLineGutter,
  highlightSpecialChars,
  highlightWhitespace,
  keymap,
  lineNumbers,
  rectangularSelection,
} from '@codemirror/view';
import { tags } from '@lezer/highlight';
import type { Diagnostic, Snapshot, Span, Trace } from '@rustor/contracts-web';
import { type Ref, memo, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';

import { declarationSpans } from './annotations';
import { type LineOccurrence, executionLines } from './executionLines';
import { LineExecutionControl } from './LineExecutionControl';

import styles from './CodeEditor.module.css';

export type EditorMemory = {
  json?: ReturnType<EditorState['toJSON']>;
  scrollTop?: number;
  scrollLeft?: number;
};
export type CodeEditorHandle = { clear: () => void };
type Props = {
  ref?: Ref<CodeEditorHandle>;
  memory?: EditorMemory;
  diagnostics?: readonly Diagnostic[];
  trace?: Trace;
  step: Snapshot;
  source: string;
  span: Span | null;
  onChange: (source: string) => void;
  onSeek: (index: number) => void;
};
const rustHighlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.operator], color: '#91B9FF' },
  { tag: [tags.typeName, tags.namespace], color: '#5EEAD4' },
  { tag: tags.string, color: '#C4B5FD' },
  { tag: [tags.number, tags.bool], color: '#C4B5FD' },
  { tag: tags.comment, color: '#A9B2C0' },
]);
const editorTheme = EditorView.theme(
  {
    '&': { height: '100%', backgroundColor: 'transparent', color: 'var(--text)', fontSize: '13px' },
    '.cm-scroller': {
      fontFamily: 'var(--font-code)',
      lineHeight: '22px',
      overflow: 'auto',
      overscrollBehavior: 'contain',
    },
    '.cm-content': { padding: '14px 0', caretColor: 'var(--primary)' },
    '.cm-line': { padding: '0 14px', borderLeft: '2px solid transparent' },
    '.cm-highlightSpace': {
      backgroundImage: 'radial-gradient(circle at center, var(--outline) 1px, transparent 1px)',
      backgroundSize: '1ch 100%',
      backgroundPosition: 'center',
      backgroundRepeat: 'repeat-x',
    },
    '.cm-activeLine': { backgroundColor: '#a9b2c008' },
    '.cm-activeLineGutter': { color: 'var(--text)', backgroundColor: '#a9b2c008' },
    '.cm-panels': {
      backgroundColor: 'var(--surface-high)',
      color: 'var(--text)',
      borderColor: 'var(--border)',
    },
    '.cm-textfield': {
      backgroundColor: 'var(--surface-lowest)',
      color: 'var(--text)',
      border: '1px solid var(--border)',
      borderRadius: '4px',
    },
    '.cm-button': {
      background: 'var(--surface-highest)',
      color: 'var(--text)',
      border: '1px solid var(--border)',
      borderRadius: '4px',
    },
    '.cm-tooltip': {
      backgroundColor: 'var(--surface-high)',
      color: 'var(--text)',
      border: '1px solid var(--border)',
    },
    '.cm-tooltip-autocomplete ul li[aria-selected]': {
      backgroundColor: 'var(--primary-container)',
      color: 'var(--text)',
    },
    '.cm-current-step': { backgroundColor: '#1B355C66', borderLeftColor: 'var(--primary)' },
    '.cm-invalid-binding': {
      textDecoration: 'line-through',
      color: 'var(--text-muted)',
      opacity: '.7',
    },
    '.cm-lineNumbers .cm-gutterElement': { padding: '0 12px 0 6px' },
    '.cm-gutters': {
      backgroundColor: 'transparent',
      color: 'var(--text-muted)',
      border: 'none',
      minWidth: '38px',
    },
    '.cm-execution-gutter': {
      backgroundColor: 'var(--primary-container)',
      color: 'var(--primary)',
    },
    '.cm-cursor': { borderLeftColor: 'var(--primary)' },
    '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': {
      backgroundColor: 'var(--primary-container)',
    },
    '.cm-step': {
      borderBottom: '1px solid var(--primary)',
    },
    '.cm-local-diagnostic': {
      textDecoration: 'underline wavy var(--error)',
    },
    '&.cm-focused': { outline: '1px solid var(--primary)', outlineOffset: '-1px' },
  },
  { dark: true },
);

class ExecutionGutter extends GutterMarker {
  elementClass = 'cm-execution-gutter';
}
const executionGutter = new ExecutionGutter();
const rustCompletions = completeFromList([
  ...[
    'let',
    'mut',
    'fn',
    'pub',
    'struct',
    'enum',
    'impl',
    'use',
    'match',
    'if',
    'else',
    'for',
    'while',
    'loop',
    'return',
    'Self',
    'String',
    'Vec',
    'Option',
    'Result',
    'Some',
    'None',
    'Ok',
    'Err',
    'true',
    'false',
  ].map((label) => ({ label, type: /^[A-Z]/.test(label) ? 'type' : 'keyword' })),
  snippetCompletion('fn ${name}(${args}) {\n    ${}\n}', {
    label: 'fn',
    detail: 'función',
    type: 'keyword',
  }),
  snippetCompletion('println!("${}");', { label: 'println!', detail: 'macro', type: 'function' }),
]);

export const CodeEditor = memo(function CodeEditor({
  ref,
  memory,
  diagnostics,
  source,
  span,
  onChange,
  onSeek,
  trace,
  step,
}: Props) {
  const declarations = useMemo(
    () => (trace ? declarationSpans(trace) : new Map<string, Span>()),
    [trace],
  );
  const lineOccurrences = useMemo(
    () => (trace ? executionLines(trace) : new Map<number, LineOccurrence[]>()),
    [trace],
  );
  const [caretLine, setCaretLine] = useState(1);
  const container = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const compartment = useRef(new Compartment());
  const change = useRef(onChange);
  const syncing = useRef(false);
  const previousSpan = useRef<Span | null>(null);
  const initialSource = useRef(source);
  const caret = useRef<HTMLSpanElement>(null);
  useImperativeHandle(
    ref,
    () => ({
      clear() {
        const editor = view.current;
        if (!editor) return;
        editor.dispatch({
          changes: { from: 0, to: editor.state.doc.length, insert: '' },
          selection: { anchor: 0 },
          annotations: [Transaction.userEvent.of('delete'), isolateHistory.of('full')],
        });
        editor.focus();
      },
    }),
    [],
  );
  useEffect(() => {
    change.current = onChange;
  }, [onChange]);
  useEffect(() => {
    if (!container.current) return;
    const extensions = [
      lineNumbers(),
      history(),
      rust(),
      indentOnInput(),
      indentUnit.of('    '),
      EditorState.tabSize.of(4),
      EditorState.allowMultipleSelections.of(true),
      drawSelection(),
      dropCursor(),
      rectangularSelection(),
      crosshairCursor(),
      highlightActiveLine(),
      highlightActiveLineGutter(),
      highlightSpecialChars(),
      highlightWhitespace(),
      highlightSelectionMatches(),
      closeBrackets(),
      autocompletion({ override: [rustCompletions] }),
      search({ top: true }),
      EditorState.phrases.of({
        Find: 'Buscar',
        Replace: 'Reemplazar',
        next: 'siguiente',
        previous: 'anterior',
        all: 'todos',
        replace: 'reemplazar',
        'replace all': 'reemplazar todos',
        'match case': 'Mayúsculas',
        regexp: 'Expresión regular',
        'by word': 'Palabra completa',
        close: 'Cerrar',
      }),
      syntaxHighlighting(rustHighlight),
      bracketMatching(),
      // CodeMirror's Escape-then-Tab escape hatch remains available.
      keymap.of([
        indentWithTab,
        {
          key: 'Mod-Alt-f',
          run: (editor) => {
            openSearchPanel(editor);
            editor.dom.querySelector<HTMLInputElement>('.cm-search input[name="replace"]')?.focus();
            return true;
          },
        },
        ...closeBracketsKeymap,
        ...defaultKeymap,
        ...historyKeymap,
        ...searchKeymap,
        ...completionKeymap,
      ]),
      editorTheme,
      compartment.current.of([]),
      EditorView.updateListener.of((update) => {
        if (update.docChanged && !syncing.current) change.current(update.state.sliceDoc());
        if ((update.selectionSet || update.docChanged) && caret.current) {
          const head = update.state.selection.main.head;
          const line = update.state.doc.lineAt(head);
          setCaretLine(line.number);
          caret.current.textContent = `Ln ${line.number}, Col ${head - line.from + 1}${update.state.selection.ranges.length > 1 ? ` · ${update.state.selection.ranges.length} cursores` : ''}`;
        }
      }),
    ];
    const json = memory?.json;
    const state =
      json && json.doc === initialSource.current
        ? EditorState.fromJSON(json, { extensions }, { history: historyField })
        : EditorState.create({ doc: initialSource.current, extensions });
    const instance = new EditorView({ parent: container.current, state });
    instance.scrollDOM.scrollTop = memory?.scrollTop ?? 0;
    instance.scrollDOM.scrollLeft = memory?.scrollLeft ?? 0;
    const head = state.selection.main.head;
    const line = state.doc.lineAt(head);
    setCaretLine(line.number);
    if (caret.current)
      caret.current.textContent = `Ln ${line.number}, Col ${head - line.from + 1}${state.selection.ranges.length > 1 ? ` · ${state.selection.ranges.length} cursores` : ''}`;
    view.current = instance;
    return () => {
      if (memory) {
        memory.json = instance.state.toJSON({ history: historyField });
        memory.scrollTop = instance.scrollDOM.scrollTop;
        memory.scrollLeft = instance.scrollDOM.scrollLeft;
      }
      instance.destroy();
      view.current = null;
    };
  }, [memory]);
  useEffect(() => {
    const instance = view.current;
    if (!instance) return;
    // CodeMirror counts CRLF as one separator; contract spans use original UTF-16.
    const offset = (n: number) =>
      Math.min(
        source.replace(/\r\n/g, '\n').length,
        source.slice(0, n).replace(/\r\n/g, '\n').length,
      );
    const marks = [];
    const lineStart = span
      ? offset(source.lastIndexOf('\n', Math.max(0, span.start - 1)) + 1)
      : null;
    if (span && span.end > span.start) {
      marks.push(Decoration.line({ class: 'cm-current-step' }).range(lineStart!));
      const from = offset(span.start);
      const to = offset(span.end);
      if (from < to) marks.push(Decoration.mark({ class: 'cm-step' }).range(from, to));
    }
    for (const diagnostic of diagnostics ?? []) {
      if (!diagnostic.span) continue;
      const from = offset(diagnostic.span.start);
      const to = offset(diagnostic.span.end);
      if (from >= to) continue;
      marks.push(
        Decoration.mark({
          class: 'cm-local-diagnostic',
          attributes: { title: diagnostic.message },
        }).range(from, to),
      );
    }
    for (const binding of step.bindings) {
      const declaration = declarations.get(binding.id);
      if (binding.state === 'live' || !declaration) continue;
      marks.push(
        Decoration.mark({
          class: 'cm-invalid-binding',
          attributes: {
            title: `${binding.name}: ${binding.state === 'moved' ? 'invalidado por move' : 'valor destruido'}`,
          },
        }).range(offset(declaration.start), offset(declaration.end)),
      );
    }
    const decorations = Decoration.set(marks, true);
    const extensions = [
      EditorView.contentAttributes.of({
        'aria-label': 'Código Rust',
        'aria-multiline': 'true',
        'aria-readonly': 'false',
        'aria-describedby': 'code-status',
        role: 'textbox',
        tabindex: '0',
        spellcheck: 'false',
      }),
      EditorState.lineSeparator.of(source.includes('\r\n') ? '\r\n' : '\n'),
      EditorView.decorations.of(decorations),
      gutterLineClass.of(
        lineStart === null ? RangeSet.empty : RangeSet.of([executionGutter.range(lineStart)]),
      ),
    ];
    const current = instance.state.sliceDoc();
    const shouldReveal =
      span &&
      (span.start !== previousSpan.current?.start || span.end !== previousSpan.current?.end);
    previousSpan.current = span;
    // External source loads do not become typing transactions. Local edits
    // already live in CodeMirror, retaining selection, scroll and undo groups.
    syncing.current = true;
    try {
      instance.dispatch({
        ...(current !== source
          ? {
              changes: {
                from: 0,
                to: instance.state.doc.length,
                insert: Text.of(source.split(/\r\n|\r|\n/)),
              },
            }
          : {}),
        effects: [
          compartment.current.reconfigure(extensions),
          ...(shouldReveal
            ? [EditorView.scrollIntoView(offset(span.start), { y: 'nearest', x: 'nearest' })]
            : []),
        ],
        annotations: Transaction.addToHistory.of(false),
      });
    } finally {
      syncing.current = false;
    }
  }, [source, span, declarations, step, diagnostics]);
  return (
    <div className={styles.editor}>
      <div className={styles.host} ref={container} />
      <div className={styles.status}>
        <span ref={caret}>Ln 1, Col 1</span>
        <LineExecutionControl
          line={caretLine}
          occurrences={lineOccurrences.get(caretLine) ?? []}
          current={step.index}
          ready={!!trace}
          onSeek={onSeek}
        />
        <span>Espacios: 4 · UTF-8 · Rust</span>
      </div>
    </div>
  );
});
