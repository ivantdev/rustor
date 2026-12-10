import type { Span } from "@rustor/contracts-web";

/** Traduce índices de ANTLR (puntos de código) a desplazamientos UTF-16 de la fuente original. */
export class CodePointIndex {
  private readonly utf16Offsets: Uint32Array;

  constructor(readonly source: string) {
    const offsets: number[] = [];
    let offset = 0;
    for (const character of source) {
      offsets.push(offset);
      offset += character.length;
    }
    offsets.push(offset);
    this.utf16Offsets = Uint32Array.from(offsets);
  }

  get codePointLength(): number {
    return this.utf16Offsets.length - 1;
  }

  utf16(codePoint: number): number {
    const clamped = Math.min(Math.max(codePoint, 0), this.codePointLength);
    return this.utf16Offsets[clamped] ?? this.source.length;
  }

  /** `start` y `stop` inclusivos, como los guarda un token o contexto de ANTLR. */
  span(start: number, stop: number): Span {
    const begin = this.utf16(start);
    const end = stop < start ? begin : this.utf16(stop + 1);
    return { start: begin, end };
  }

  text(span: Span): string {
    return this.source.slice(span.start, span.end);
  }
}

export function coverSpans(first: Span, second: Span): Span {
  return { start: Math.min(first.start, second.start), end: Math.max(first.end, second.end) };
}

export function utf8Length(source: string): number {
  let bytes = 0;
  for (const character of source) {
    const codePoint = character.codePointAt(0) ?? 0;
    bytes += codePoint < 0x80 ? 1 : codePoint < 0x800 ? 2 : codePoint < 0x10000 ? 3 : 4;
  }
  return bytes;
}
