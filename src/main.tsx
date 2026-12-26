import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initDiagnosticsLogger } from './utils/diagnosticsLogger';

initDiagnosticsLogger();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Ignore SW registration error in restricted preview frames
    });
  });
}

createRoot(document.getElementById('root')!).render(<App />);
