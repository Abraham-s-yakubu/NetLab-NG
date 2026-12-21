import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

const LOW_DATA_KEY = 'netlab-low-data';

function getInitialLowData() {
  try {
    const saved = localStorage.getItem(LOW_DATA_KEY);
    if (saved !== null) return saved === 'true';
    if (typeof navigator !== 'undefined' && navigator.connection?.saveData) {
      return true;
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
  return false;
}

const initialLowData = getInitialLowData();
if (initialLowData) {
  document.documentElement.classList.add('low-data');
} else {
  // Dynamically load self-hosted fonts only when Low-data mode is off
  import('./fonts.css');
}

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Service worker registration is best-effort
    });
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App initialLowData={initialLowData} />
  </StrictMode>
);
