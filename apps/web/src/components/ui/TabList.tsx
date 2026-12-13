import { type ReactNode, useEffect, useRef } from 'react';

import styles from './TabList.module.css';

export type TabItem = { id: string; label: ReactNode };

export function TabList({
  label,
  prefix,
  items,
  value,
  onChange,
  variant = 'line',
}: {
  label: string;
  prefix: string;
  items: TabItem[];
  value: string;
  onChange: (id: string) => void;
  variant?: 'line' | 'segment' | 'pill' | 'document';
}) {
  const tabs = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (variant === 'document')
      tabs.current
        ?.querySelector('[aria-selected="true"]')
        ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [value, variant]);
  return (
    <div
      ref={tabs}
      role="tablist"
      aria-label={label}
      className={`${styles.tabs} ${styles[variant]}`}
      {...{ focusgroup: 'tablist nomemory' }}
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          id={`${prefix}-tab-${item.id}`}
          aria-selected={value === item.id}
          title={variant === 'document' && typeof item.label === 'string' ? item.label : undefined}
          {...{ focusgroupstart: value === item.id ? '' : undefined }}
          onFocus={() => {
            if (variant !== 'document') onChange(item.id);
          }}
          onClick={() => onChange(item.id)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
