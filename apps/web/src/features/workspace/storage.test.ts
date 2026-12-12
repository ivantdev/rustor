import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  boundedNumber,
  isPositions,
  isStringList,
  isText,
  readPreference,
  restoreAnalysis,
  saveAnalysis,
  writePreference,
} from './storage';

const key = 'rustor:workspace:v1:draft';
afterEach(() => vi.unstubAllGlobals());
describe('recuperación local del workspace', () => {
  it('conserva el borrador vacío y texto exacto, incluidos CRLF y Unicode', () => {
    const values = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => values.get(k),
      setItem: (k: string, v: string) => values.set(k, v),
    });
    for (const source of ['', '// 🦀\r\nfn main() {}\r\n']) {
      expect(writePreference('draft', source)).toBe(true);
      expect(readPreference('draft', 'fallback', isText)).toBe(source);
    }
  });
  it('ignora JSON corrupto, tipos ajenos y tamaños fuera de rango', () => {
    const values = new Map([[key, '{broken']]);
    vi.stubGlobal('localStorage', { getItem: (k: string) => values.get(k) });
    expect(readPreference('draft', 'fallback', isText)).toBe('fallback');
    values.set(key, '42');
    expect(readPreference('draft', 'fallback', isText)).toBe('fallback');
    values.set(key, '99999');
    expect(readPreference('draft', 310, boundedNumber(240, 2000))).toBe(310);
  });
  it('sigue funcionando con almacenamiento denegado o lleno', async () => {
    const denied = () => {
      throw new Error('SecurityError / QuotaExceededError');
    };
    vi.stubGlobal('localStorage', { getItem: denied, setItem: denied });
    vi.stubGlobal('indexedDB', { open: denied });
    expect(readPreference('draft', 'fallback', isText)).toBe('fallback');
    expect(writePreference('draft', '')).toBe(false);
    expect(await restoreAnalysis()).toBeNull();
    expect(await saveAnalysis({} as never, 'backend')).toBe(false);
  });
  it('descarta geometría inválida antes de recuperar el canvas', () => {
    expect(isPositions({ scopes: { x: -150, y: 300 } })).toBe(true);
    for (const value of [
      [],
      null,
      { scopes: { x: Infinity, y: 2 } },
      { scopes: { x: 0, y: '1' } },
      { scopes: null },
    ])
      expect(isPositions(value)).toBe(false);
    expect(isStringList(['stack', 'scopes'])).toBe(true);
    expect(isStringList(['stack', 1])).toBe(false);
  });
});
