import type { ReactNode } from 'react';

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
  variant?: 'line' | 'segment' | 'pill';
}) {
  return (
    <div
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
          {...{ focusgroupstart: value === item.id ? '' : undefined }}
          onFocus={() => onChange(item.id)}
          onClick={() => onChange(item.id)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
