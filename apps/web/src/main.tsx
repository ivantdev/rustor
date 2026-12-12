import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { parseTrace } from '@/features/trace/validation';
import { restoreAnalysis } from '@/features/workspace/storage';
import move from '@/fixtures/move.json';
import { WorkspacePage } from '@/pages/WorkspacePage';

import '@fontsource/schibsted-grotesk/latin-600.css';
import '@fontsource/reddit-sans/latin-400.css';
import '@fontsource/reddit-sans/latin-500.css';
import '@fontsource/spline-sans-mono/latin-400.css';
import '@xyflow/react/dist/style.css';
import '@/styles/global.css';

const root = createRoot(document.getElementById('root')!);
const keyboardReady = Object.hasOwn(HTMLElement.prototype, 'focusGroup')
  ? Promise.resolve()
  : import('@microsoft/focusgroup-polyfill').then(({ polyfillBodyAndObserve }) => {
      polyfillBodyAndObserve();
    });
keyboardReady
  .then(() => Promise.all([parseTrace(move), restoreAnalysis()]))
  .then(([fallback, saved]) => {
    root.render(
      <StrictMode>
        <WorkspacePage
          initialTrace={saved?.trace ?? fallback}
          initialProvenance={saved?.provenance}
        />
      </StrictMode>,
    );
  })
  .catch(() => {
    root.render(
      <main>
        <h1>No se pudo cargar Rustor</h1>
        <p>
          No se pudo preparar la interfaz o validar el ejemplo inicial. Vuelve a cargar la página.
        </p>
      </main>,
    );
  });
