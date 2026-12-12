import type { ReactFlowInstance } from '@xyflow/react';
import { type RefObject, useEffect } from 'react';

// Handle wheel gestures in capture phase, before React Flow's scroll handler.
// Zoom at the pointer; pan explicitly so Shift
// behaves identically on macOS and other platforms, including wheels that
// already translate Shift into deltaX. Keep local scroll regions independent.
export function useCanvasWheel(
  root: RefObject<HTMLDivElement | null>,
  flow: Pick<ReactFlowInstance, 'getViewport' | 'setViewport'> | null,
) {
  useEffect(() => {
    const element = root.current;
    if (!element || !flow) return;
    const wheel = (event: WheelEvent) => {
      // Command is macOS's usual shortcut modifier; Control also covers pinch.
      const zooming = event.ctrlKey || event.metaKey;
      if (!zooming && event.target instanceof Element && event.target.closest('.nowheel')) return;
      const amount = event.deltaY || event.deltaX;
      if (!amount) return;
      const unit =
        event.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? 20
          : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? event.shiftKey
              ? element.clientWidth
              : element.clientHeight
            : 1;
      const distance = amount * unit;
      const viewport = flow.getViewport();
      event.preventDefault();
      event.stopPropagation();
      if (zooming) {
        const rect = element.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const zoom = Math.max(0.2, Math.min(1.75, viewport.zoom * Math.exp(-distance * 0.005)));
        const scale = zoom / viewport.zoom;
        void flow.setViewport(
          { x: x - (x - viewport.x) * scale, y: y - (y - viewport.y) * scale, zoom },
          { duration: 0 },
        );
        return;
      }
      void flow.setViewport(
        {
          ...viewport,
          x: viewport.x - (event.shiftKey ? distance : 0),
          y: viewport.y - (event.shiftKey ? 0 : distance),
        },
        { duration: 0 },
      );
    };
    element.addEventListener('wheel', wheel, { capture: true, passive: false });
    return () => element.removeEventListener('wheel', wheel, true);
  }, [root, flow]);
}
