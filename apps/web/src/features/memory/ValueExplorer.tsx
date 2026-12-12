import { useUpdateNodeInternals } from '@xyflow/react';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';

import { MemoryPorts } from './MemoryPorts';
import type { ValueField } from './runtimePresentation';

import styles from './ValueExplorer.module.css';

const pageSize = 16;
export function ValueExplorer({
  fields,
  label,
  nodeId,
  ports,
  activePorts,
}: {
  fields: ValueField[];
  label: string;
  nodeId: string;
  ports: string[];
  activePorts: string[];
}) {
  const id = useId();
  const update = useUpdateNodeInternals();
  const [visiblePorts, setVisiblePorts] = useState<Set<string>>(() => new Set());
  const viewport = useRef<HTMLElement>(null);
  const [page, setPage] = useState(0);
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const entries = useMemo(() => {
    const result: { field: ValueField; path: string; depth: number }[] = [];
    const visit = (items: ValueField[], parent: string, depth: number) =>
      items.forEach((field, index) => {
        const path = `${parent}/${index}`;
        result.push({ field, path, depth });
        if (expanded.has(path) && field.children) visit(field.children, path, depth + 1);
      });
    visit(fields, '', 0);
    return result;
  }, [fields, expanded]);
  const current = Math.min(page, Math.max(0, Math.ceil(entries.length / pageSize) - 1));
  const start = current * pageSize;
  useEffect(() => {
    viewport.current?.scrollTo({ top: 0, left: 0 });
  }, [start]);
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const headerHeight = element.querySelector('thead')?.getBoundingClientRect().height ?? 0;
    const observer = new IntersectionObserver(
      (observations) => {
        setVisiblePorts((previous) => {
          const next = new Set(previous);
          for (const observation of observations) {
            const fieldId = (observation.target as HTMLElement).dataset.fieldRow!;
            if (observation.isIntersecting && observation.intersectionRatio >= 0.99)
              next.add(fieldId);
            else next.delete(fieldId);
          }
          return previous.size === next.size && [...next].every((field) => previous.has(field))
            ? previous
            : next;
        });
      },
      { root: element, rootMargin: `-${headerHeight}px 0px 0px 0px`, threshold: [0, 1] },
    );
    element.querySelectorAll('[data-field-row]').forEach((row) => observer.observe(row));
    let frame = 0;
    const measure = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          update(nodeId);
        });
    };
    element.addEventListener('scroll', measure, { passive: true });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      element.removeEventListener('scroll', measure);
    };
  }, [entries, start, update, nodeId]);
  useEffect(() => {
    update(nodeId);
  }, [update, nodeId, visiblePorts, start, entries]);
  return (
    <section className={`nodrag nopan nowheel ${styles.explorer}`} aria-label={`Explorar ${label}`}>
      <div className={styles.controls}>
        <span aria-live="polite">
          {entries.length
            ? `${start + 1}–${Math.min(start + pageSize, entries.length)} de ${entries.length}`
            : 'Sin campos'}
        </span>
        {entries.length > pageSize ? (
          <>
            <label htmlFor={id}>Ir al elemento</label>
            <input
              id={id}
              type="number"
              min={1}
              max={entries.length}
              placeholder="1"
              onChange={(event) => {
                const index = Number(event.currentTarget.value);
                if (Number.isInteger(index) && index >= 1 && index <= entries.length)
                  setPage(Math.floor((index - 1) / pageSize));
              }}
            />
          </>
        ) : null}
        <button
          type="button"
          aria-label={`Elementos anteriores de ${label}`}
          disabled={!current}
          onClick={() => setPage(current - 1)}
        >
          <ChevronLeft size={14} />
        </button>
        <button
          type="button"
          aria-label={`Elementos siguientes de ${label}`}
          disabled={start + pageSize >= entries.length}
          onClick={() => setPage(current + 1)}
        >
          <ChevronRight size={14} />
        </button>
      </div>
      <section
        ref={viewport}
        className={styles.scroll}
        aria-label={`Campos de ${label}, desplazable`}
        tabIndex={0}
      >
        <table className={styles.values}>
          <caption className="visually-hidden">Elementos de {label}</caption>
          <thead>
            <tr>
              <th scope="col">Índice / campo</th>
              <th scope="col">Valor</th>
            </tr>
          </thead>
          <tbody>
            {entries.slice(start, start + pageSize).map(({ field, path, depth }) => (
              <tr key={path} data-field-row={field.id}>
                <th scope="row">
                  {field.id &&
                  visiblePorts.has(field.id) &&
                  ports.some((port) => port === field.id || port.startsWith(`${field.id}/`)) ? (
                    <MemoryPorts id={field.id} active={activePorts} />
                  ) : null}
                  <div style={{ paddingInlineStart: depth * 12 }}>
                    {field.children?.length ? (
                      <button
                        type="button"
                        aria-label={`${expanded.has(path) ? 'Ocultar' : 'Mostrar'} campos de ${field.name}`}
                        aria-expanded={expanded.has(path)}
                        onClick={() =>
                          setExpanded((previous) => {
                            const next = new Set(previous);
                            if (next.has(path)) next.delete(path);
                            else next.add(path);
                            return next;
                          })
                        }
                      >
                        <ChevronDown
                          size={13}
                          className={expanded.has(path) ? styles.open : undefined}
                        />
                        {field.name}
                      </button>
                    ) : (
                      <span>{field.name}</span>
                    )}
                  </div>
                </th>
                <td>
                  <code>{field.value}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </section>
  );
}
