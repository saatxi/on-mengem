import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary';
// Font autoallotjada: funciona offline (PWA) i no envia la IP dels visitants a Google
import '@fontsource-variable/plus-jakarta-sans';
import './index.css';

// Preferència de l'antic selector d'estils, que ja no existeix
try {
  localStorage.removeItem('style');
} catch {
  // Sense accés a l'emmagatzematge: no hi ha res a netejar
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
);
