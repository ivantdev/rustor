import type { ComponentPropsWithRef } from 'react';

import styles from './Button.module.css';
type Props = ComponentPropsWithRef<'button'> & { variant?: 'primary' | 'quiet' | 'icon' };
export function Button({ variant = 'quiet', className = '', ...props }: Props) {
  return (
    <button
      type="button"
      className={`${styles.button} ${styles[variant]} ${className}`}
      {...props}
    />
  );
}
