import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { rust } from '@codemirror/lang-rust';
import { HighlightStyle, bracketMatching, syntaxHighlighting } from '@codemirror/language';
import { searchKeymap } from '@codemirror/search';
import { Compartment, EditorState, RangeSet, Text } from '@codemirror/state';
import {
  Decoration,
  EditorView,
  GutterMarker,
  gutterLineClass,
  keymap,
  lineNumbers,
} from '@codemirror/view';
import { tags } from '@lezer/highlight';
import type { Diagnostic, Snapshot, Span, Trace } from '@rustor/contracts-web';
import { memo, useEffect, useMemo, useRef } from 'react';

import { declarationSpans } from './annotations';

import styles from './CodeEditor.module.css';

type Props = {
  diagnostics?: readonly Diagnostic[];
  trace?: Trace;
  step: Snapshot;
  source: string;
  span: Span | null;
  onChange: (source: string) => void;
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
    '&': { height: '100%', backgroundColor: 'transparent', color: 'var(--text)', fontSize: '12px' },
    '.cm-scroller': {
      fontFamily: 'var(--font-code)',
      lineHeight: '1.8',
      overflow: 'auto',
      overscrollBehavior: 'contain',
    },
    '.cm-content': { padding: '14px 0', caretColor: 'var(--primary)' },
    '.cm-line': { padding: '2px 12px', borderLeft: '2px solid transparent' },
    '.cm-current-step': { backgroundColor: '#1B355C66', borderLeftColor: 'var(--primary)' },
    '.cm-invalid-binding': {
      textDecoration: 'line-through',
      color: 'var(--text-muted)',
      opacity: '.7',
    },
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
    '&.cm-focused': { outline: '2px solid var(--primary)', outlineOffset: '-2px' },
  },
  { dark: true },
);

class ExecutionGutter extends GutterMarker {
  elementClass = 'cm-execution-gutter';
}
const executionGutter = new ExecutionGutter();

export const CodeEditor = memo(function CodeEditor({
  diagnostics,
  source,
  span,
  onChange,
  trace,
  step,
}: Props) {
  const declarations = useMemo(
    () => (trace ? declarationSpans(trace) : new Map<string, Span>()),
    [trace],
  );
  const container = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const compartment = useRef(new Compartment());
  const change = useRef(onChange);
  useEffect(() => {
    change.current = onChange;
  }, [onChange]);
  useEffect(() => {
    if (!container.current) return;
    const instance = new EditorView({
      parent: container.current,
      state: EditorState.create({
        extensions: [
          lineNumbers(),
          history(),
          rust(),
          syntaxHighlighting(rustHighlight),
          bracketMatching(),
          // Tab moves focus; editor never traps keyboard users.
          keymap.of(
            [...defaultKeymap, ...historyKeymap, ...searchKeymap].filter(
              (k) => k.key !== indentWithTab.key,
            ),
          ),
          editorTheme,
          compartment.current.of([]),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) change.current(update.state.sliceDoc());
          }),
        ],
      }),
    });
    view.current = instance;
    return () => {
      instance.destroy();
      view.current = null;
    };
  }, []);
  useEffect(() => {
    const instance = view.current;
    if (!instance) return;
    // CodeMirror counts CRLF as one separator; contract spans use original UTF-16.
    const offset = (n: number) => source.slice(0, n).replace(/\r\n/g, '\n').length;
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
    // Suppress programmatic updates in the onChange listener.
    const previous = change.current;
    change.current = () => {};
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
        ...(span
          ? [EditorView.scrollIntoView(offset(span.start), { y: 'nearest', x: 'nearest' })]
          : []),
      ],
    });
    change.current = previous;
  }, [source, span, declarations, step, diagnostics]);
  return <div className={styles.editor} ref={container} />;
});
