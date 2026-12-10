import type { Span } from "./generated/language.js";

export function isHighSurrogate(unit: number): boolean {
  return unit >= 0xd800 && unit <= 0xdbff;
}

export function isLowSurrogate(unit: number): boolean {
  return unit >= 0xdc00 && unit <= 0xdfff;
}

export function isUtf16Boundary(source: string, offset: number): boolean {
  if (!Number.isInteger(offset) || offset < 0 || offset > source.length) {
    return false;
  }
  if (offset === 0 || offset === source.length) {
    return true;
  }
  return !(isHighSurrogate(source.charCodeAt(offset - 1)) && isLowSurrogate(source.charCodeAt(offset)));
}

export function isValidSpan(source: string, span: Span): boolean {
  return (
    span.start <= span.end && isUtf16Boundary(source, span.start) && isUtf16Boundary(source, span.end)
  );
}

export function spanContains(outer: Span, inner: Span): boolean {
  return outer.start <= inner.start && inner.end <= outer.end;
}

export function utf8ByteLength(source: string): number {
  return new TextEncoder().encode(source).length;
}
