/* oxlint-disable jsx-a11y/prefer-tag-over-role -- Interactive ARIA splitter; hr is static. */
import { type PointerEvent, useRef } from 'react';

import styles from './ResizeHandle.module.css';

export function ResizeHandle({
  label,
  orientation,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  orientation: 'horizontal' | 'vertical';
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const start = useRef({ pointer: 0, value: 0 });
  const clamp = (next: number) => Math.round(Math.max(min, Math.min(max, next)));
  function down(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    start.current = { pointer: orientation === 'vertical' ? event.clientX : event.clientY, value };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  }
  return (
    <div
      role="separator"
      tabIndex={0}
      className={styles.handle}
      aria-label={label}
      aria-orientation={orientation}
      aria-valuenow={Math.round(value)}
      aria-valuemin={min}
      aria-valuemax={max}
      onPointerDown={down}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          const pointer = orientation === 'vertical' ? event.clientX : event.clientY;
          onChange(
            clamp(
              start.current.value +
                (pointer - start.current.pointer) * (orientation === 'horizontal' ? -1 : 1),
            ),
          );
        }
      }}
      onPointerUp={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId))
          event.currentTarget.releasePointerCapture(event.pointerId);
      }}
      onKeyDown={(event) => {
        const backward = orientation === 'vertical' ? 'ArrowLeft' : 'ArrowDown';
        const forward = orientation === 'vertical' ? 'ArrowRight' : 'ArrowUp';
        if ([backward, forward, 'Home', 'End'].includes(event.key)) {
          event.preventDefault();
          onChange(
            event.key === 'Home'
              ? min
              : event.key === 'End'
                ? max
                : clamp(value + (event.key === forward ? 16 : -16)),
          );
        }
      }}
    />
  );
}
