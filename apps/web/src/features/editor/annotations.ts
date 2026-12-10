import { rustLanguage } from '@codemirror/lang-rust';

import type { Span, Trace } from '@/integrations/contracts/trace.generated';

// Lezer only locates declaration tokens for presentation; it is not the ANTLR analysis.
// Match the first snapshot span by identity, so shadowed names are never conflated.
export function declarationSpans(trace: Trace): Map<string, Span> {
  const declarations = new Map<string, { name: string; span: Span }>();
  for (const step of trace.snapshots) {
    if (!step.span) continue;
    for (const binding of step.bindings) {
      if (!declarations.has(binding.id))
        declarations.set(binding.id, { name: binding.name, span: step.span });
    }
  }
  const tokens: Span[] = [];
  rustLanguage.parser.parse(trace.source).iterate({
    enter(node) {
      if (node.name === 'BoundIdentifier' && node.node.parent?.name === 'LetDeclaration')
        tokens.push({ start: node.from, end: node.to });
    },
  });
  const result = new Map<string, Span>();
  for (const [id, { name, span }] of declarations) {
    const token = tokens.find(
      (t) =>
        t.start >= span.start && t.end <= span.end && trace.source.slice(t.start, t.end) === name,
    );
    if (token) result.set(id, token);
  }
  return result;
}
