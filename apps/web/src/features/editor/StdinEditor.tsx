import { type ChangeEvent, type ClipboardEvent, useLayoutEffect, useRef } from 'react';

import styles from './StdinEditor.module.css';

export function normalizeTextAreaValue(value: string) {
  return value.replace(/\r\n?/g, '\n');
}

function normalizedOffsetToRaw(value: string, offset: number) {
  let rawOffset = 0;
  let normalizedOffset = 0;
  while (rawOffset < value.length && normalizedOffset < offset) {
    if (value[rawOffset] === '\r' && value[rawOffset + 1] === '\n') rawOffset++;
    rawOffset++;
    normalizedOffset++;
  }
  return rawOffset;
}

function preferredLineEnding(value: string, rawOffset: number) {
  const before = value
    .slice(0, rawOffset)
    .match(/\r\n|\r|\n/g)
    ?.at(-1);
  if (before) return before;
  const after = value.slice(rawOffset).match(/\r\n|\r|\n/)?.[0];
  return after ?? '\n';
}

export function applyNormalizedEdit(previous: string, nextView: string) {
  const previousView = normalizeTextAreaValue(previous);
  let prefix = 0;
  while (
    prefix < previousView.length &&
    prefix < nextView.length &&
    previousView[prefix] === nextView[prefix]
  ) {
    prefix++;
  }
  let suffix = 0;
  while (
    suffix < previousView.length - prefix &&
    suffix < nextView.length - prefix &&
    previousView[previousView.length - 1 - suffix] === nextView[nextView.length - 1 - suffix]
  ) {
    suffix++;
  }
  const start = normalizedOffsetToRaw(previous, prefix);
  const end = normalizedOffsetToRaw(previous, previousView.length - suffix);
  const insertedView = nextView.slice(prefix, nextView.length - suffix);
  const newline = preferredLineEnding(previous, start);
  const inserted = insertedView.replaceAll('\n', newline);
  return previous.slice(0, start) + inserted + previous.slice(end);
}

type Props = {
  value: string;
  byteCount: number;
  onChange: (value: string) => void;
};

export function StdinEditor({ value, byteCount, onChange }: Props) {
  const editor = useRef<HTMLTextAreaElement>(null);
  const rawValue = useRef(value);

  useLayoutEffect(() => {
    rawValue.current = value;
  }, [value]);

  function paste(event: ClipboardEvent<HTMLTextAreaElement>) {
    const pasted = event.clipboardData.getData('text/plain');
    if (!pasted) return;
    event.preventDefault();
    const element = event.currentTarget;
    const start = normalizedOffsetToRaw(rawValue.current, element.selectionStart);
    const end = normalizedOffsetToRaw(rawValue.current, element.selectionEnd);
    const next = rawValue.current.slice(0, start) + pasted + rawValue.current.slice(end);
    const caret = element.selectionStart + normalizeTextAreaValue(pasted).length;
    rawValue.current = next;
    onChange(next);
    requestAnimationFrame(() => element.setSelectionRange(caret, caret));
  }

  function change(event: ChangeEvent<HTMLTextAreaElement>) {
    const next = applyNormalizedEdit(rawValue.current, event.currentTarget.value);
    rawValue.current = next;
    onChange(next);
  }

  return (
    <div className={styles.field}>
      <label htmlFor="workspace-stdin">Entrada estándar (stdin)</label>
      <textarea
        ref={editor}
        id="workspace-stdin"
        name="stdin"
        value={normalizeTextAreaValue(value)}
        aria-describedby="workspace-stdin-help"
        aria-invalid={byteCount > 16 * 1024}
        onChange={change}
        onPaste={paste}
        spellCheck={false}
      />
      <small id="workspace-stdin-help">
        Opcional · {byteCount} / 16 KiB UTF-8.
        {byteCount > 16 * 1024 ? ' Reduce la entrada para poder analizar.' : ''} Conserva CRLF/LF al
        pegar; las líneas nuevas siguen el salto más cercano (LF si está vacío). No es una consola
        interactiva.
      </small>
    </div>
  );
}
