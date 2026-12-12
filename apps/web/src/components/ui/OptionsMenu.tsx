import { Ellipsis } from 'lucide-react';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';

import { Button } from './Button';

import styles from './OptionsMenu.module.css';

const nativePopover = Object.hasOwn(HTMLElement.prototype, 'popover');
export function OptionsMenu({
  children,
  label = 'Más opciones',
  triggerContent,
  above = false,
}: {
  children: ReactNode;
  label?: string;
  triggerContent?: ReactNode;
  above?: boolean;
}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const element = panel.current;
    const action = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest('button')) return;
      if (nativePopover) element?.hidePopover();
      else setOpen(false);
      trigger.current?.focus();
    };
    element?.addEventListener('click', action);
    return () => element?.removeEventListener('click', action);
  }, []);
  // Small fallback for browsers without Popover; modern browsers own dismissal/focus.
  useEffect(() => {
    if (nativePopover || !open) return;
    const outside = (event: PointerEvent) => {
      if (
        !panel.current?.contains(event.target as Node) &&
        !trigger.current?.contains(event.target as Node)
      )
        setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);
  return (
    <>
      <Button
        ref={trigger}
        variant={triggerContent ? 'quiet' : 'icon'}
        aria-label={label}
        popoverTarget={nativePopover ? id : undefined}
        aria-expanded={nativePopover ? undefined : open}
        aria-controls={id}
        onClick={() => {
          const rect = trigger.current!.getBoundingClientRect();
          panel.current?.style.setProperty('--menu-top', above ? 'auto' : `${rect.bottom + 8}px`);
          panel.current?.style.setProperty(
            '--menu-bottom',
            above ? `${window.innerHeight - rect.top + 8}px` : 'auto',
          );
          panel.current?.style.setProperty(
            '--menu-space',
            `${Math.max(120, above ? rect.top - 16 : window.innerHeight - rect.bottom - 16)}px`,
          );
          panel.current?.style.setProperty(
            '--menu-right',
            `${Math.max(8, window.innerWidth - rect.right)}px`,
          );
          if (!nativePopover) setOpen(!open);
        }}
      >
        {triggerContent ?? <Ellipsis aria-hidden="true" />}
      </Button>
      <div
        ref={panel}
        id={id}
        popover={nativePopover ? 'auto' : undefined}
        hidden={!nativePopover && !open}
        className={styles.menu}
      >
        {children}
      </div>
    </>
  );
}
