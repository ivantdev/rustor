import { limits } from '../generated/limits.js';
import type {
  AnalyzeRequest, AnalyzeResponse, Binding, Diagnostic, RuntimePath, RuntimeState, RuntimeValue, Snapshot, Span, Trace,
} from '../generated/types.js';
import {
  validateDiagnosticShape, validateRequestShape, validateResponseShape, validateTraceShape,
} from '../generated/validators.js';

import type { Program } from './generated/language.js';
import { isValidSpan } from './positions.js';
import { validateLanguageResult } from './validate.js';

export type {
  Allocation, AllocationKind, AllocationState, AnalyzeRequest, AnalyzeResponse, AnalysisStage, ApiError,
  Binding, BindingState, Compiler, CompilerStatus, ContractTypes, ContractVersion, Edition, ErrorCode,
  ErrorResponse, ExecutionKind, Frame, HealthResponse, Loan, LoanState, Scope, Snapshot, Trace, TraceEvent, Value,
  RuntimeState, RuntimeStack, RuntimeFrame, RuntimeScope, RuntimeLocal, RuntimeHeap, RuntimeValue,
  RuntimeArray, RuntimeAllocationKind, RuntimePath, RuntimeSegment, RuntimePathPart,
} from '../generated/types.js';
export type { RelatedInformation as RelatedDiagnostic } from './generated/language.js';
export { limits } from '../generated/limits.js';
export { validateErrorShape as isErrorResponse, validateHealthShape as isHealthResponse } from '../generated/validators.js';

const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { ignoreBOM: true });

function sourceBytes(source: string): Uint8Array<ArrayBuffer> | null {
  if (source.length > limits.sourceBytes) return null;
  const bytes = encoder.encode(source);
  return bytes.length <= limits.sourceBytes && decoder.decode(bytes) === source ? bytes : null;
}

function stdinBytes(stdin: string): Uint8Array<ArrayBuffer> | null {
  if (stdin.length > limits.stdinBytes) return null;
  const bytes = encoder.encode(stdin);
  return bytes.length <= limits.stdinBytes && decoder.decode(bytes) === stdin ? bytes : null;
}

function spanWithin(span: Span | null, source: string): boolean {
  return span === null || isValidSpan(source, span);
}

function diagnosticWithin(diagnostic: Diagnostic, source: string): boolean {
  return spanWithin(diagnostic.span, source) && diagnostic.related.every(({ span }) => spanWithin(span, source));
}

function jsonShapeWithinBudget(value: unknown, maximumDepth = 128, maximumNodes = 8_000_000) {
  const pending: { value: unknown; depth: number }[] = [{ value, depth: 0 }];
  const visited = new WeakSet<object>();
  let count = 0;
  while (pending.length) {
    const current = pending.pop()!;
    if (++count > maximumNodes || current.depth > maximumDepth) return false;
    if (typeof current.value !== 'object' || current.value === null) continue;
    if (visited.has(current.value)) return false;
    visited.add(current.value);
    const children = Array.isArray(current.value)
      ? current.value
      : Object.values(current.value as Record<string, unknown>);
    for (const child of children) pending.push({ value: child, depth: current.depth + 1 });
  }
  return true;
}

function runtimePathBaseExists(runtime: RuntimeState, path: RuntimePath) {
  if (path.segment.type === 'Stack') {
    const {frame:index,local:target}=path.segment.value;
    const frame = runtime.stack.frames[index];
    return !!frame && frame.locals.some((local) => (local.id ?? local.name) === target);
  }
  return runtime.heap.locations[path.segment.value.index] !== undefined
    && runtime.heap.ids[path.segment.value.index] !== undefined;
}

function runtimeValueTreeValid(runtime: RuntimeState, initial: RuntimeValue) {
  const pending = [initial];
  let count = 0;
  while (pending.length) {
    const value = pending.pop()!;
    if (++count > 100_000) return false;
    switch (value.type) {
      case 'Adt':
        pending.push(...value.value.fields.map(([, child]) => child));
        break;
      case 'Tuple':
        pending.push(...value.value);
        break;
      case 'Array':
        pending.push(...(value.value.type === 'All' ? value.value.value : value.value.value.flat()));
        break;
      case 'Pointer':
        if (!runtimePathBaseExists(runtime, value.value.path)) return false;
        break;
      case 'Bool':
      case 'Char':
      case 'Uint':
      case 'Int':
      case 'Float':
      case 'FnPtr':
      case 'Unallocated':
        break;
    }
  }
  return true;
}

function runtimeWithinLimits(runtime: RuntimeState, source: string, stdin: string) {
  const frames = runtime.stack.frames;
  if (!Array.isArray(frames) || !Array.isArray(runtime.heap.locations) || !Array.isArray(runtime.heap.ids)
    || runtime.heap.locations.length !== runtime.heap.ids.length
    || !Number.isSafeInteger(runtime.stdinOffset) || runtime.stdinOffset < 0
    || runtime.stdinOffset > encoder.encode(stdin).length
    || encoder.encode(runtime.stderr).length > limits.stdoutBytes) return false;
  const frameIds = new Set<string>();
  for (const frame of frames) {
    if (!frame.id || frameIds.has(frame.id) || !frame.name || !spanWithin(frame.location, source)) return false;
    frameIds.add(frame.id);
    const scopes = new Set<string>();
    if ((frame.scopes?.length ?? 0) > 128) return false;
    for (const scope of frame.scopes ?? []) {
      if (!scope.id || !scope.name || scopes.has(scope.id) || !spanWithin(scope.span, source)
        || (scope.parentId != null && !scopes.has(scope.parentId))) return false;
      scopes.add(scope.id);
    }
    const names = new Set<string>();
    for (const local of frame.locals) {
      if (local.rustType != null && (!local.rustType || local.rustType.length > 4096)) return false;
      if (local.scopeId != null && !scopes.has(local.scopeId)) return false;
      if (!local.name || names.has(local.id ?? local.name) || !runtimeValueTreeValid(runtime, local.value)) return false;
      names.add(local.id ?? local.name);
    }
  }
  const heapIds = new Set<string>();
  for (const id of runtime.heap.ids) {
    if (!id || heapIds.has(id)) return false;
    heapIds.add(id);
  }
  return runtime.heap.locations.every((value) => runtimeValueTreeValid(runtime, value));
}

export function isAnalyzeRequest(value: unknown): value is AnalyzeRequest {
  return validateRequestShape(value) && sourceBytes(value.source) !== null && stdinBytes(value.stdin) !== null;
}

export function isDiagnostic(value: unknown, source: string): value is Diagnostic {
  return validateDiagnosticShape(value) && diagnosticWithin(value, source);
}

export function isProgram(value: unknown, source: string): value is Program {
  if (value === null || !sourceBytes(source)) return false;
  try {
    return validateLanguageResult({ outcome: 'analysis', ast: value, diagnostics: [] }, source).ok;
  } catch (error) {
    if (error instanceof RangeError) return false;
    throw error;
  }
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
  readonly bindings = new Map<string, Binding>();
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
      if (!frames.has(scope.frameId) || (scope.parentId != null
        && (!parent?.active || parent.id === scope.id || parent.frameId !== scope.frameId))) return false;
    }
    for (const binding of bindings.values()) {
      const previous = this.bindings.get(binding.id);
      if (previous && (binding.name !== previous.name || binding.type !== previous.type
        || binding.scopeId !== previous.scopeId || binding.mutable !== previous.mutable)) return false;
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
    bindings.forEach((binding, id) => this.bindings.set(id, binding));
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
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    const legacy = value as Record<string, unknown>;
    if (legacy.contractVersion === '0.1' && legacy.stdin === undefined && legacy.stdinSha256 === undefined) {
      const emptyInput = encoder.encode('');
      value = { ...legacy, stdin: '', stdinSha256: await digest(emptyInput) };
    }
  }
  if (!jsonShapeWithinBudget(value)) return null;
  if (!validateTraceShape(value)) return null;
  const { source, snapshots } = value;
  const bytes = sourceBytes(source);
  const inputBytes = stdinBytes(value.stdin);
  if (!bytes || snapshots.length < 2 || snapshots.length > limits.snapshots
    || snapshots[0]?.events[0]?.kind !== 'start' || snapshots.at(-1)?.events.at(-1)?.kind !== 'end'
    || ![value.traceId, value.grammarRevision, value.backendParserRevision, value.modelVersion, value.compiler.version].every(Boolean)
    || !value.diagnostics.every((item) => diagnosticWithin(item, source))
    || !snapshots.every((step) => !step.runtime || (encoder.encode(step.stdout).length + encoder.encode(step.runtime.stderr).length <= limits.stdoutBytes && runtimeWithinLimits(step.runtime, source, value.stdin)))
    || encoder.encode(JSON.stringify(value)).length > limits.traceBytes) return null;
  const history = new TraceHistory();
  if (!snapshots.every((step, index) => step.index === index && spanWithin(step.span, source)
    && encoder.encode(step.stdout).length <= limits.stdoutBytes && history.validate(step))) return null;
  return bytes && inputBytes && value.sourceSha256 === await digest(bytes)
    && value.stdinSha256 === await digest(inputBytes) ? value : null;
}

export async function readAnalyzeResponse(value: unknown, request: AnalyzeRequest): Promise<AnalyzeResponse | null> {
  if (!jsonShapeWithinBudget(value) || !validateResponseShape(value) || value.clientRevision !== request.clientRevision
    || value.stdinSha256 !== await digest(stdinBytes(request.stdin)!)) return null;
  const source = request.source;
  if (value.outcome === 'trace') {
    if (value.trace.source !== source || value.trace.clientRevision !== request.clientRevision
      || value.trace.sourceSha256 !== value.sourceSha256 || value.trace.stdin !== request.stdin
      || !await readTrace(value.trace)) return null;
  } else {
    const bytes = sourceBytes(source);
    if (!bytes || value.sourceSha256 !== await digest(bytes)
      || !value.diagnostics.every((item) => diagnosticWithin(item, source))) return null;
  }
  return value;
}
