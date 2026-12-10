import { limits } from '../generated/limits.js';
import type {
  AnalyzeRequest, AnalyzeResponse, Diagnostic, Expression, Program, Snapshot, Span, Statement, Trace,
} from '../generated/types.js';
import {
  validateDiagnosticShape, validateProgramShape, validateRequestShape, validateResponseShape, validateTraceShape,
} from '../generated/validators.js';

export type * from '../generated/types.js';
export { limits } from '../generated/limits.js';
export { validateErrorShape as isErrorResponse, validateHealthShape as isHealthResponse } from '../generated/validators.js';

const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { ignoreBOM: true });

function sourceBytes(source: string): Uint8Array<ArrayBuffer> | null {
  if (source.length > limits.sourceBytes) return null;
  const bytes = encoder.encode(source);
  return bytes.length <= limits.sourceBytes && decoder.decode(bytes) === source ? bytes : null;
}

function spanWithin(span: Span | null, source: string): boolean {
  if (span === null) return true;
  const boundary = (offset: number) => offset === 0 || (source.charCodeAt(offset) & 0xfc00) !== 0xdc00;
  return span.start <= span.end && span.end <= source.length && boundary(span.start) && boundary(span.end);
}

function diagnosticWithin(diagnostic: Diagnostic, source: string): boolean {
  return spanWithin(diagnostic.span, source) && diagnostic.related.every(({ span }) => spanWithin(span, source));
}

export function isAnalyzeRequest(value: unknown): value is AnalyzeRequest {
  return validateRequestShape(value) && sourceBytes(value.source) !== null;
}

export function isDiagnostic(value: unknown, source: string): value is Diagnostic {
  return validateDiagnosticShape(value) && diagnosticWithin(value, source);
}

export function isProgram(value: unknown, source: string): value is Program {
  if (!sourceBytes(source)) return false;
  try {
    if (!validateProgramShape(value)) return false;
  } catch (error) {
    if (error instanceof RangeError) return false;
    throw error;
  }
  type Node = Program | Program['main'] | Statement | Expression | Extract<Statement, { kind: 'assign' }>['target'];
  const pending: { node: Node; depth: number }[] = [{ node: value, depth: 1 }];
  const ids = new Set<string>();
  while (pending.length > 0) {
    const { node, depth } = pending.pop()!;
    if (depth > limits.astDepth || ids.size >= limits.astNodes || !node.id || ids.has(node.id)
      || !spanWithin(node.span, source)) return false;
    ids.add(node.id);
    const visit = (child: Node) => pending.push({ node: child, depth: depth + 1 });
    switch (node.kind) {
      case 'program': visit(node.main); break;
      case 'main':
      case 'block':
        if (!spanWithin(node.closeSpan, source)) return false;
        node.body.forEach(visit);
        break;
      case 'let': visit(node.initializer); break;
      case 'assign': visit(node.target); visit(node.value); break;
      case 'print':
        visit(node.format);
        if (node.argument !== null) visit(node.argument);
        break;
      case 'expression': visit(node.expression); break;
      case 'binary': visit(node.left); visit(node.right); break;
      case 'string_from':
      case 'push_str': visit(node.argument); break;
    }
  }
  return true;
}

async function digest(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(hash, (value) => value.toString(16).padStart(2, '0')).join('');
}

function indexById<T extends { id: string }>(entries: T[]): Map<string, T> | null {
  const index = new Map(entries.map((entry) => [entry.id, entry]));
  return index.size === entries.length && !index.has('') ? index : null;
}

class TraceHistory {
  readonly scopes = new Set<string>();
  readonly bindings = new Set<string>();
  readonly heap = new Set<string>();
  readonly loans = new Set<string>();

  validate(step: Snapshot): boolean {
    const frames = indexById(step.frames);
    const scopes = indexById(step.scopes);
    const bindings = indexById(step.bindings);
    const heap = indexById(step.heap);
    const loans = indexById(step.loans);
    if (!frames || !scopes || !bindings || !heap || !loans) return false;
    for (const scope of scopes.values()) {
      if (!scope.active) continue;
      const parent = scope.parentId === null ? null : scopes.get(scope.parentId);
      if (!frames.has(scope.frameId) || (scope.parentId !== null
        && (!parent?.active || parent.id === scope.id || parent.frameId !== scope.frameId))) return false;
    }
    for (const binding of bindings.values()) {
      const value = binding.value;
      if (binding.state !== 'live') {
        if (value !== null) return false;
        continue;
      }
      if (!value || !scopes.get(binding.scopeId)?.active) return false;
      if (value.kind === 'string') {
        const allocation = heap.get(value.allocationId);
        if (binding.type !== 'String' || allocation?.state !== 'allocated' || allocation.ownerBindingId !== binding.id) return false;
      } else if (value.kind === 'reference') {
        const loan = loans.get(value.loanId);
        if (!binding.type.startsWith('&') || loan?.referenceBindingId !== binding.id
          || loan.targetBindingId !== value.targetBindingId || loan.mutable !== value.mutable) return false;
      } else if (binding.type !== value.kind) return false;
    }
    for (const allocation of heap.values()) {
      if (allocation.state === 'freed') {
        if (allocation.ownerBindingId !== null || allocation.content !== null) return false;
      } else {
        const owner = allocation.ownerBindingId === null ? undefined : bindings.get(allocation.ownerBindingId);
        if (allocation.content === null || owner?.state !== 'live' || owner.value?.kind !== 'string'
          || owner.value.allocationId !== allocation.id) return false;
      }
    }
    const activeTargets = new Map<string, boolean>();
    for (const loan of loans.values()) {
      if (loan.state === 'ended') continue;
      const target = bindings.get(loan.targetBindingId);
      const reference = bindings.get(loan.referenceBindingId);
      if (target?.state !== 'live' || reference?.state !== 'live' || target.type.startsWith('&')
        || (loan.mutable && !target.mutable) || reference.type !== `&${loan.mutable ? 'mut ' : ''}${target.type}`
        || reference.value?.kind !== 'reference' || reference.value.loanId !== loan.id
        || (activeTargets.has(target.id) && (loan.mutable || activeTargets.get(target.id)))) return false;
      activeTargets.set(target.id, loan.mutable);
    }
    scopes.forEach(({ id }) => this.scopes.add(id));
    bindings.forEach(({ id }) => this.bindings.add(id));
    heap.forEach(({ id }) => this.heap.add(id));
    loans.forEach(({ id }) => this.loans.add(id));
    return step.events.every((event) => {
      switch (event.kind) {
        case 'scope_enter': case 'scope_exit': return this.scopes.has(event.scopeId);
        case 'declare': case 'write': case 'drop': return this.bindings.has(event.bindingId);
        case 'copy': case 'move': return this.bindings.has(event.fromBindingId) && this.bindings.has(event.toBindingId);
        case 'clone': return this.bindings.has(event.fromBindingId) && this.bindings.has(event.toBindingId)
          && this.heap.has(event.allocationId);
        case 'borrow_start': return this.loans.has(event.loanId) && this.bindings.has(event.referenceBindingId)
          && this.bindings.has(event.targetBindingId);
        case 'borrow_end': return this.loans.has(event.loanId);
        case 'free': return this.heap.has(event.allocationId);
        case 'start': case 'end': case 'print': return true;
      }
    });
  }
}

/** Checks a decoded JSON trace before playback or export. Requires HTTPS or localhost for Web Crypto. */
export async function readTrace(value: unknown): Promise<Trace | null> {
  if (!validateTraceShape(value)) return null;
  const { source, snapshots } = value;
  const bytes = sourceBytes(source);
  if (!bytes || snapshots.length < 2 || snapshots.length > limits.snapshots
    || snapshots[0].events[0]?.kind !== 'start' || snapshots.at(-1)?.events.at(-1)?.kind !== 'end'
    || ![value.traceId, value.grammarRevision, value.backendParserRevision, value.modelVersion, value.compiler.version].every(Boolean)
    || !value.diagnostics.every((item) => diagnosticWithin(item, source))
    || encoder.encode(JSON.stringify(value)).length > limits.traceBytes) return null;
  const history = new TraceHistory();
  if (!snapshots.every((step, index) => step.index === index && spanWithin(step.span, source)
    && encoder.encode(step.stdout).length <= limits.stdoutBytes && history.validate(step))) return null;
  return value.sourceSha256 === await digest(bytes) ? value : null;
}

export async function readAnalyzeResponse(value: unknown, request: AnalyzeRequest): Promise<AnalyzeResponse | null> {
  if (!validateResponseShape(value) || value.clientRevision !== request.clientRevision) return null;
  const source = request.source;
  if (value.outcome === 'trace') {
    if (value.trace.source !== source || value.trace.clientRevision !== request.clientRevision
      || value.trace.sourceSha256 !== value.sourceSha256 || !await readTrace(value.trace)) return null;
  } else {
    const bytes = sourceBytes(source);
    if (!bytes || value.sourceSha256 !== await digest(bytes)
      || !value.diagnostics.every((item) => diagnosticWithin(item, source))) return null;
  }
  return value;
}
