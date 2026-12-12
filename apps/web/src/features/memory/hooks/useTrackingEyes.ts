import { type RefObject, useEffect } from 'react';

// One passive listener for the scene. Batch geometry reads before transform
// writes, without scheduling React renders for pointer movement.
export function useTrackingEyes(root: RefObject<HTMLDivElement | null>, reduceMotion: boolean) {
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let x = 0,
      y = 0;
    const paint = () => {
      frame = 0;
      const bounds = root.current?.getBoundingClientRect();
      const eyes = Array.from(
        root.current?.querySelectorAll<HTMLElement>('[data-eye-socket]') ?? [],
      );
      const positions = eyes.map((eye) => {
        const rect = eye.getBoundingClientRect();
        const dx = x - rect.left - rect.width / 2;
        const dy = y - rect.top - rect.height / 2;
        const scale = Math.min(2.2, Math.hypot(dx, dy) / 36);
        const angle = Math.atan2(dy, dx);
        return `translate(${Math.cos(angle) * scale}px, ${Math.sin(angle) * scale}px)`;
      });
      if (bounds && root.current && !reduceMotion && !preference.matches) {
        root.current.style.setProperty('--pointer-x', `${x - bounds.left}px`);
        root.current.style.setProperty('--pointer-y', `${y - bounds.top}px`);
      }
      eyes.forEach((eye, i) => {
        const pupil = eye.firstElementChild as HTMLElement | null;
        if (pupil) pupil.style.transform = reduceMotion || preference.matches ? '' : positions[i]!;
      });
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const reset = () => {
      root.current?.style.removeProperty('--pointer-x');
      root.current?.style.removeProperty('--pointer-y');
      root.current?.querySelectorAll<HTMLElement>('[data-eye-socket] > b').forEach((pupil) => {
        pupil.style.transform = '';
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', reset);
    preference.addEventListener('change', reset);
    return () => {
      cancelAnimationFrame(frame);
      reset();
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', reset);
      preference.removeEventListener('change', reset);
    };
  }, [root, reduceMotion]);
}
