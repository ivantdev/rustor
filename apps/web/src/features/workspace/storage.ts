import type { Trace } from '@rustor/contracts-web';

import type { Session } from '@/features/trace/reducer';
import { parseTrace } from '@/features/trace/validation';

const prefix = 'rustor:workspace:v1:';
export function readPreference<T>(
  key: string,
  fallback: T,
  valid: (value: unknown) => value is T,
): T {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(prefix + key) ?? 'null');
    return valid(value) ? value : fallback;
  } catch {
    return fallback;
  }
}
export function writePreference(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(prefix + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
export const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean';
export const isText = (value: unknown): value is string => typeof value === 'string';
export const boundedNumber =
  (min: number, max: number) =>
  (value: unknown): value is number =>
    typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
export const isStringList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.length <= 2000 && value.every(isText);
export type Positions = Record<string, { x: number; y: number }>;
export function isPositions(value: unknown): value is Positions {
  return (
    !!value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    Object.keys(value).length <= 2000 &&
    Object.values(value).every(
      (point) =>
        point &&
        typeof point === 'object' &&
        boundedNumber(-1e6, 1e6)(point.x) &&
        boundedNumber(-1e6, 1e6)(point.y),
    )
  );
}
export type SavedTrace = { trace: Trace; provenance: Session['provenance'] };
function isProvenance(value: unknown): value is Session['provenance'] {
  return value === 'backend' || value === 'import' || value === 'demo';
}
function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('rustor-workspace', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('analysis');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Almacenamiento ocupado'));
  });
}
export async function restoreAnalysis(key = 'latest'): Promise<SavedTrace | null> {
  let db: IDBDatabase | undefined;
  try {
    db = await database();
    const saved = await new Promise<unknown>((resolve, reject) => {
      const request = db!.transaction('analysis').objectStore('analysis').get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    if (
      !saved ||
      typeof saved !== 'object' ||
      !('trace' in saved) ||
      !('provenance' in saved) ||
      !isProvenance(saved.provenance)
    )
      return null;
    return { trace: await parseTrace(saved.trace), provenance: saved.provenance };
  } catch {
    return null;
  } finally {
    db?.close();
  }
}
export async function saveAnalysis(
  trace: Trace,
  provenance: Session['provenance'],
  key = 'latest',
): Promise<boolean> {
  let db: IDBDatabase | undefined;
  try {
    db = await database();
    await new Promise<void>((resolve, reject) => {
      const transaction = db!.transaction('analysis', 'readwrite');
      transaction.objectStore('analysis').put({ trace, provenance }, key);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
    return true;
  } catch {
    return false;
  } finally {
    db?.close();
  }
}
