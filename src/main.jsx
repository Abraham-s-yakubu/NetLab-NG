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

// The fonts in fonts.css. Screens opened later use some the first one does not.
const FONT_FACES = [
  ...[400, 500, 600, 700].map((weight) => `${weight} 1em "Plus Jakarta Sans"`),
  ...[400, 600].map((weight) => `${weight} 1em "JetBrains Mono"`)
];

const initialLowData = getInitialLowData();
let fontStyles = null;
if (initialLowData) {
  document.documentElement.classList.add('low-data');
} else {
  // Dynamically load self-hosted fonts only when Low-data mode is off
  fontStyles = import('./fonts.css');
}

// On a first visit, fonts load before the service worker takes control. Load
// them all and ask for them again so they are saved for offline use. The browser
// keeps its own copy, and Low-data mode loads none.
async function saveFonts() {
  if (!fontStyles) return;
  await fontStyles;
  await Promise.allSettled(FONT_FACES.map((face) => document.fonts.load(face)));
  for (const { name } of performance.getEntriesByType('resource')) {
    if (name.endsWith('.woff2')) fetch(name).catch(() => {});
  }
}

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.addEventListener('controllerchange', saveFonts, {
    once: true
  });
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
