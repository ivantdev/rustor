import type { RuntimeValue } from '@rustor/contracts-web';

import { runtimePathId, runtimeValueChildren } from './runtime';

export function valueType(value: RuntimeValue, rustType?: string): string {
  if (rustType)
    return rustType.replace(
      /\b(?:std|alloc|core)::(?:string::String|vec::Vec|boxed::Box|option::Option|result::Result|rc::(?:Rc|Weak)|sync::Arc)\b/g,
      (name) => name.split('::').at(-1)!,
    );
  if (value.type === 'Adt')
    return `${value.value.name}${value.value.variant ? `::${value.value.variant}` : ''}`;
  return {
    Int: 'Entero (tipo no registrado)',
    Uint: 'Entero sin signo (tipo no registrado)',
    Bool: 'bool',
    Char: 'char',
    Float: 'Flotante (tipo no registrado)',
    Pointer: 'Referencia (tipo no registrado)',
    FnPtr: 'fn',
    Unallocated: '—',
    Tuple: 'tuple',
    Array: 'array',
  }[value.type];
}

export function collectionSummary(kind: string, len?: string, cap?: string): string {
  return `${kind} { len: ${len ?? '—'}, cap: ${cap ?? '—'} }`;
}

export function compactValue(value: RuntimeValue, depth = 0): string {
  switch (value.type) {
    case 'Bool':
    case 'Int':
    case 'Uint':
    case 'Float':
      return String(value.value);
    case 'Char':
      try {
        return JSON.stringify(String.fromCodePoint(value.value));
      } catch {
        return `U+${value.value.toString(16).toUpperCase()}`;
      }
    case 'Unallocated':
      return '—';
    case 'FnPtr':
      return 'fn';
    case 'Pointer':
      return '↗';
    case 'Array': {
      const items = value.value.type === 'All' ? value.value.value : value.value.value[0];
      return `[${items
        .slice(0, 6)
        .map((item) => compactValue(item, depth + 1))
        .join(', ')}${items.length > 6 || value.value.type === 'Only' ? ', …' : ''}]`;
    }
    case 'Tuple':
      return depth > 1
        ? '(…)'
        : `(${value.value.map((item) => compactValue(item, depth + 1)).join(', ')})`;
    case 'Adt': {
      const collection = collectionInfo(value);
      if (collection) return collectionSummary(value.value.name, collection.len, collection.cap);
      if (depth > 1) return valueType(value);
      const fields = value.value.fields;
      return fields.length
        ? `{ ${fields
            .slice(0, 3)
            .map(([name, child]) => `${name}: ${compactValue(child, depth + 1)}`)
            .join(', ')}${fields.length > 3 ? ', …' : ''} }`
        : valueType(value);
    }
  }
}

// Read the captured fields, including Rust's transparent capacity wrapper.
// Never infer capacity from length, allocation size, or a truncated array.
function integer(value: RuntimeValue): string | undefined {
  if (value.type === 'Uint' || value.type === 'Int') return value.value;
  if (value.type === 'Adt' && value.value.fields.length === 1)
    return integer(value.value.fields[0]![1]);
  return undefined;
}
function namedField(value: RuntimeValue, name: string): RuntimeValue | undefined {
  if (value.type !== 'Adt') return undefined;
  const direct = value.value.fields.find(([field]) => field === name);
  if (direct) return direct[1];
  for (const [, child] of value.value.fields) {
    const found = namedField(child, name);
    if (found) return found;
  }
  return undefined;
}
export function collectionInfo(
  value: RuntimeValue,
): { kind: 'String' | 'Vec'; len?: string; cap?: string } | undefined {
  if (value.type !== 'Adt') return undefined;
  const allocation = value.value.alloc_kind;
  const stringBuffer = value.value.fields.some(
    ([name, child]) =>
      name === 'vec' && child.type === 'Adt' && child.value.alloc_kind?.type === 'Vec',
  );
  const kind =
    allocation?.type === 'String' || (value.value.name === 'String' && stringBuffer)
      ? 'String'
      : allocation?.type === 'Vec'
        ? 'Vec'
        : undefined;
  if (!kind) return undefined;
  const len = namedField(value, 'len');
  const cap = namedField(value, 'cap');
  return {
    kind,
    len: len
      ? integer(len)
      : allocation && allocation.type !== 'Box'
        ? String(allocation.value.len)
        : undefined,
    cap: cap ? integer(cap) : undefined,
  };
}
export type ValueField = {
  id?: string;
  name: string;
  value: string;
  description?: string;
  children?: ValueField[];
};

export function valueFields(value: RuntimeValue, id?: string): ValueField[] {
  const collection = collectionInfo(value);
  if (collection)
    return [
      { name: 'len', value: collection.len ?? 'No registrada' },
      { name: 'cap', value: collection.cap ?? 'No registrada' },
    ];
  return runtimeValueChildren(value).flatMap((child): ValueField[] => [
    ...(!child.part ? [{ name: '…', value: 'Elementos intermedios no capturados' }] : []),
    {
      ...(id && child.part ? { id: runtimePathId(id, [child.part]) } : {}),
      name: child.part ? child.label : '… último (capturado)',
      value: compactValue(child.value),
      children: valueFields(
        child.value,
        id && child.part ? runtimePathId(id, [child.part]) : undefined,
      ),
    },
  ]);
}
export function stringPreview(value: RuntimeValue, len: string | undefined): string | undefined {
  if (
    value.type !== 'Array' ||
    value.value.type !== 'All' ||
    value.value.value.length !== Number(len)
  )
    return undefined;
  const bytes: number[] = [];
  for (const item of value.value.value) {
    if (item.type !== 'Uint' || !/^\d+$/.test(item.value) || Number(item.value) > 255)
      return undefined;
    bytes.push(Number(item.value));
  }
  try {
    return JSON.stringify(new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes)));
  } catch {
    return undefined;
  }
}
