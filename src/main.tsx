import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';

const StepListPrototype = lazy(
  () => import('./prototypes/step-list/StepListPrototype'),
);

const isStepListPrototype =
  new URLSearchParams(window.location.search).get('prototype') === 'step-list';

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root element #root not found.');
}

createRoot(rootEl).render(
  <StrictMode>
    {isStepListPrototype ? (
      <Suspense fallback={null}>
        <StepListPrototype />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
);
