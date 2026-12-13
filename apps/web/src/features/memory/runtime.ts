import type {
  RuntimePath,
  RuntimePathPart,
  RuntimeScope,
  RuntimeState,
  RuntimeValue,
  Snapshot,
} from '@rustor/contracts-web';

export type RuntimeItem = {
  id: string;
  rootId: string;
  kind: 'stack' | 'heap';
  label: string;
  path: string;
  value: RuntimeValue;
  frameIndex?: number;
  frameId?: string;
  frameName?: string;
  threadId?: number;
  scopeId?: string;
  rustType?: string;
  moved: boolean;
  movedPaths?: RuntimePathPart[][];
  parts: RuntimePathPart[];
};

export type RuntimeFrameItem = {
  id: string;
  index: number;
  name: string;
  threadId?: number;
  location: Snapshot['span'];
  localIds: string[];
  scopes: RuntimeScope[];
};

export function runtimeFrameId(frameId: string) {
  return `runtime-frame:${encodeURIComponent(frameId)}`;
}

export function runtimeLocalId(frameId: string, localName: string) {
  return `runtime-local:${encodeURIComponent(frameId)}:${encodeURIComponent(localName)}`;
}

export function runtimeHeapId(heapId: string) {
  return `runtime-heap:${encodeURIComponent(heapId)}`;
}

function pathPartId(part: RuntimePathPart) {
  switch (part.type) {
    case 'Field':
      return `field:${part.value}`;
    case 'Index':
      return `index:${part.value}`;
    case 'Subslice':
      return `slice:${part.value[0]}:${part.value[1]}`;
  }
}

export function runtimePathId(rootId: string, parts: RuntimePathPart[]) {
  return parts.reduce((id, part) => `${id}/${pathPartId(part)}`, rootId);
}

export function sameRuntimePathPart(left: RuntimePathPart, right: RuntimePathPart) {
  return left.type === right.type && JSON.stringify(left.value) === JSON.stringify(right.value);
}

function wasMoved(paths: RuntimePathPart[][], current: RuntimePathPart[]) {
  return paths.some(
    (path) =>
      path.length <= current.length &&
      path.every((part, index) => sameRuntimePathPart(part, current[index]!)),
  );
}

type ValueChild = { label: string; part: RuntimePathPart | null; value: RuntimeValue };

export function runtimeValueChildren(value: RuntimeValue): ValueChild[] {
  switch (value.type) {
    case 'Adt':
      return value.value.fields.map(([name, child], index) => ({
        label: name,
        part: { type: 'Field', value: index },
        value: child,
      }));
    case 'Tuple':
      return value.value.map((child, index) => ({
        label: `${index}`,
        part: { type: 'Field', value: index },
        value: child,
      }));
    case 'Array': {
      if (value.value.type === 'All')
        return value.value.value.map((child, index) => ({
          label: `[${index}]`,
          part: { type: 'Index', value: index },
          value: child,
        }));
      const [items, summary] = value.value.value;
      return [
        ...items.map((child, index): ValueChild => ({
          label: `[${index}]`,
          part: { type: 'Index', value: index },
          value: child,
        })),
        { label: 'último elemento capturado', part: null, value: summary },
      ];
    }
    case 'Bool':
    case 'Char':
    case 'Uint':
    case 'Int':
    case 'Float':
    case 'FnPtr':
    case 'Pointer':
    case 'Unallocated':
      return [];
  }
}

function rootDescription(value: RuntimeValue) {
  switch (value.type) {
    case 'Bool':
      return `bool · ${value.value}`;
    case 'Char':
      return `char · ${safeChar(value.value)}`;
    case 'Uint':
      return `entero sin signo · ${value.value}`;
    case 'Int':
      return `entero · ${value.value}`;
    case 'Float':
      return `flotante · ${value.value}`;
    case 'FnPtr':
      return 'puntero a función';
    case 'Tuple':
      return `tupla · ${value.value.length} elementos`;
    case 'Array':
      return value.value.type === 'All'
        ? `array · ${value.value.value.length} elementos registrados`
        : `array · ${value.value.value[0].length} iniciales y último elemento`;
    case 'Adt': {
      const variant = value.value.variant ? `::${value.value.variant}` : '';
      const allocation = value.value.alloc_kind;
      const allocated = allocation
        ? allocation.type === 'Box'
          ? ' · Box'
          : ` · ${allocation.type} len=${allocation.value.len}`
        : '';
      return `${value.value.name}${variant}${allocated}`;
    }
    case 'Pointer':
      return 'puntero';
    case 'Unallocated':
      return value.value.alloc_id === null
        ? 'valor no asignado'
        : `asignación ${value.value.alloc_id} no disponible`;
  }
}

function safeChar(codepoint: number) {
  try {
    return JSON.stringify(String.fromCodePoint(codepoint));
  } catch {
    return `U+${codepoint.toString(16).toUpperCase()}`;
  }
}

export function runtimeValueDescription(value: RuntimeValue) {
  if (value.type === 'Pointer') return `puntero → ${describeRuntimePath(value.value.path)}`;
  return rootDescription(value);
}

function describeRuntimePath(path: RuntimePath) {
  const root =
    path.segment.type === 'Stack'
      ? `frame[${path.segment.value.frame}].${path.segment.value.local}`
      : `heap[${path.segment.value.index}]`;
  const parts = path.parts.map((part) => {
    switch (part.type) {
      case 'Field':
        return `.field[${part.value}]`;
      case 'Index':
        return `[${part.value}]`;
      case 'Subslice':
        return `[${part.value[0]}..${part.value[1]}]`;
    }
  });
  return `${root}${parts.join('')}`;
}

function childrenPath(parent: RuntimeItem, child: ValueChild) {
  return child.part ? [...parent.parts, child.part] : parent.parts;
}

export function runtimeItems(runtime: RuntimeState): {
  frames: RuntimeFrameItem[];
  values: RuntimeItem[];
} {
  const frames = runtime.stack.frames.map((frame, index) => ({
    id: runtimeFrameId(frame.id),
    index,
    name: frame.name,
    threadId: frame.threadId ?? undefined,
    location: frame.location,
    localIds: frame.locals.map((local) => runtimeLocalId(frame.id, local.id ?? local.name)),
    scopes: frame.scopes ?? [],
  }));
  const values: RuntimeItem[] = [];
  const addTree = (item: RuntimeItem) => {
    values.push(item);
    runtimeValueChildren(item.value).forEach((child, index) => {
      if (!child.part) {
        values.push({
          ...item,
          id: `${item.id}/summary:${index}`,
          label: child.label,
          path: `${item.path}.summary`,
          value: child.value,
          rustType: undefined,
        });
        return;
      }
      const parts = childrenPath(item, child);
      const root = item.rootId;
      addTree({
        ...item,
        id: runtimePathId(root, parts),
        label: child.label,
        path: `${item.path}${child.part.type === 'Field' ? `.${child.label}` : child.label}`,
        value: child.value,
        rustType: undefined,
        parts,
        moved: wasMoved(item.movedPaths ?? [], parts),
        movedPaths: item.movedPaths,
      });
    });
  };
  runtime.stack.frames.forEach((frame, frameIndex) => {
    frame.locals.forEach((local) => {
      const rootId = runtimeLocalId(frame.id, local.id ?? local.name);
      addTree({
        id: rootId,
        rootId,
        kind: 'stack',
        label: local.name,
        path: `${frame.name}.${local.name}`,
        value: local.value,
        frameIndex,
        frameId: frame.id,
        frameName: frame.name,
        threadId: frame.threadId ?? undefined,
        scopeId: local.scopeId ?? undefined,
        rustType: local.rustType ?? undefined,
        moved: wasMoved(local.moved_paths, []),
        movedPaths: local.moved_paths,
        parts: [],
      });
    });
  });
  runtime.heap.locations.forEach((value, index) => {
    const heapId = runtime.heap.ids[index] ?? `location:${index}`;
    const rootId = runtimeHeapId(heapId);
    addTree({
      id: rootId,
      rootId,
      kind: 'heap',
      label: heapId,
      path: heapId,
      value,
      moved: false,
      parts: [],
    });
  });
  return { frames, values };
}

function getValueAtParts(value: RuntimeValue, parts: RuntimePathPart[]) {
  let current = value;
  let label = '';
  for (const part of parts) {
    if (part.type === 'Field') {
      if (current.type === 'Adt') {
        const field = current.value.fields[part.value];
        if (!field) return null;
        [label, current] = field;
      } else if (current.type === 'Tuple') {
        const child = current.value[part.value];
        if (!child) return null;
        label = `${part.value}`;
        current = child;
      } else return null;
    } else if (part.type === 'Index') {
      if (current.type === 'Array') {
        const values = current.value.type === 'All' ? current.value.value : current.value.value[0];
        const child = values[part.value];
        if (!child) return null;
        label = `[${part.value}]`;
        current = child;
      } else return null;
    } else {
      label = `[${part.value[0]}..${part.value[1]}]`;
    }
  }
  return { value: current, label };
}

export function resolveRuntimePath(runtime: RuntimeState, path: RuntimePath): RuntimeItem | null {
  let rootId: string;
  let rootValue: RuntimeValue | undefined;
  let kind: RuntimeItem['kind'];
  let rootLabel: string;
  let frameIndex: number | undefined;
  let frameId: string | undefined;
  let frameName: string | undefined;
  if (path.segment.type === 'Stack') {
    const { frame: index, local: localName } = path.segment.value;
    const frame = runtime.stack.frames[index];
    const local = frame?.locals.find((candidate) => (candidate.id ?? candidate.name) === localName);
    if (!frame || !local) return null;
    rootId = runtimeLocalId(frame.id, local.id ?? local.name);
    rootValue = local.value;
    kind = 'stack';
    rootLabel = local.name;
    frameIndex = index;
    frameId = frame.id;
    frameName = frame.name;
  } else {
    const { index } = path.segment.value;
    rootValue = runtime.heap.locations[index];
    if (!rootValue) return null;
    const heapId = runtime.heap.ids[index] ?? `location:${index}`;
    rootId = runtimeHeapId(heapId);
    kind = 'heap';
    rootLabel = heapId;
  }
  const target = getValueAtParts(rootValue, path.parts);
  if (!target) return null;
  const pathLabel = path.parts.length
    ? `${rootLabel}${path.parts
        .map((part) => {
          if (part.type === 'Field') return `.field[${part.value}]`;
          if (part.type === 'Index') return `[${part.value}]`;
          return `[${part.value[0]}..${part.value[1]}]`;
        })
        .join('')}`
    : rootLabel;
  return {
    id: runtimePathId(rootId, path.parts),
    rootId,
    kind,
    label: target.label || rootLabel,
    path: pathLabel,
    value: target.value,
    frameIndex,
    frameId,
    frameName,
    moved: false,
    parts: path.parts,
  };
}

export function runtimePointerTarget(runtime: RuntimeState, item: RuntimeItem) {
  return item.value.type === 'Pointer' ? resolveRuntimePath(runtime, item.value.value.path) : null;
}

export function runtimePointerPath(item: RuntimeItem) {
  return item.value.type === 'Pointer' ? describeRuntimePath(item.value.value.path) : null;
}

export function runtimeMIRNotice(runtime: RuntimeState) {
  return `MIR dinámico · ${runtime.stdinOffset} bytes de stdin consumidos`;
}
