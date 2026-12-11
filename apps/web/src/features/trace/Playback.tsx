import { ChevronLeft, ChevronRight, SkipBack, SkipForward } from 'lucide-react';

import { Button } from '@/components/ui/Button';

import styles from './Playback.module.css';
export function Playback({
  cursor,
  count,
  onSeek,
  message,
  disabled = false,
}: {
  cursor: number;
  count: number;
  onSeek: (index: number) => void;
  message: string;
  disabled?: boolean;
}) {
  return (
    <footer className={styles.playback} aria-label="Reproducción de pasos">
      <div className={styles.controls}>
        <Button
          variant="icon"
          aria-label="Primer paso"
          disabled={disabled || cursor === 0}
          onClick={() => onSeek(0)}
        >
          <SkipBack aria-hidden="true" />
        </Button>
        <Button
          variant="icon"
          aria-label="Paso anterior"
          disabled={disabled || cursor === 0}
          onClick={() => onSeek(cursor - 1)}
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        <Button
          variant="primary"
          aria-label="Paso siguiente"
          disabled={disabled || cursor >= count - 1}
          onClick={() => onSeek(cursor + 1)}
        >
          <ChevronRight aria-hidden="true" />
        </Button>
        <Button
          variant="icon"
          aria-label="Último paso"
          disabled={disabled || cursor >= count - 1}
          onClick={() => onSeek(count - 1)}
        >
          <SkipForward aria-hidden="true" />
        </Button>
      </div>
      <label className={styles.slider}>
        Paso <strong>{disabled ? '—' : `${cursor} / ${count - 1}`}</strong>
        <input
          type="range"
          min="0"
          max={count - 1}
          value={cursor}
          disabled={disabled}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="Índice del paso"
        />
      </label>
      <output className={styles.message}>{message}</output>
      <span className={styles.local}>{disabled ? 'Pendiente de análisis' : 'Replay local'}</span>
    </footer>
  );
}
