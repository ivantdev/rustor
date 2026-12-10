import type { Diagnostic } from "./generated/language.js";

export function compareCodePoints(left: string, right: string): number {
  const leftPoints = Array.from(left, (character) => character.codePointAt(0) ?? 0);
  const rightPoints = Array.from(right, (character) => character.codePointAt(0) ?? 0);
  const shared = Math.min(leftPoints.length, rightPoints.length);
  for (let position = 0; position < shared; position += 1) {
    const difference = (leftPoints[position] ?? 0) - (rightPoints[position] ?? 0);
    if (difference !== 0) {
      return difference;
    }
  }
  return leftPoints.length - rightPoints.length;
}

const NO_POSITION = 0xffffffff;

export function compareDiagnostics(left: Diagnostic, right: Diagnostic): number {
  const leftStart = left.span?.start ?? NO_POSITION;
  const rightStart = right.span?.start ?? NO_POSITION;
  if (leftStart !== rightStart) {
    return leftStart - rightStart;
  }
  const leftEnd = left.span?.end ?? NO_POSITION;
  const rightEnd = right.span?.end ?? NO_POSITION;
  if (leftEnd !== rightEnd) {
    return leftEnd - rightEnd;
  }
  if (left.code !== right.code) {
    if (left.code === null) {
      return -1;
    }
    if (right.code === null) {
      return 1;
    }
    return compareCodePoints(left.code, right.code);
  }
  return compareCodePoints(left.message, right.message);
}

export function diagnosticsEqual(left: Diagnostic, right: Diagnostic): boolean {
  return JSON.stringify(canonical(left)) === JSON.stringify(canonical(right));
}

function canonical(diagnostic: Diagnostic): unknown[] {
  return [
    diagnostic.origin,
    diagnostic.severity,
    diagnostic.code,
    diagnostic.message,
    diagnostic.explanation,
    diagnostic.span === null ? null : [diagnostic.span.start, diagnostic.span.end],
    diagnostic.related.map((related) => [
      related.message,
      related.span === null ? null : [related.span.start, related.span.end],
    ]),
  ];
}

export function sortDiagnostics(diagnostics: readonly Diagnostic[]): Diagnostic[] {
  const sorted = [...diagnostics].sort(compareDiagnostics);
  return sorted.filter((diagnostic, position) => {
    const previous = sorted[position - 1];
    return previous === undefined || !diagnosticsEqual(previous, diagnostic);
  });
}
