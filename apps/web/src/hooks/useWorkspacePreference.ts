import { useEffect, useRef, useState } from 'react';

import { readPreference, writePreference } from '@/features/workspace/storage';

/** Small, versioned preferences; defer drag writes, flush the latest value on reload. */
export function useWorkspacePreference<T>(
  key: string,
  fallback: T,
  valid: (value: unknown) => value is T,
) {
  const [value, setValue] = useState(() => readPreference(key, fallback, valid));
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
    const timer = window.setTimeout(() => writePreference(key, value), 150);
    return () => window.clearTimeout(timer);
  }, [key, value]);
  useEffect(() => {
    const flush = () => {
      writePreference(key, latest.current);
    };
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [key]);
  return [value, setValue] as const;
}
