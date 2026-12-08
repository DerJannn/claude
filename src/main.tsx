import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { requestPersistentStorage } from './db/db';
import { initSync } from './sync/sync';
import './styles/global.css';

// Service Worker registrieren: macht die App offline-fähig und
// lädt Updates im Hintergrund (beim nächsten Öffnen aktiv).
registerSW({ immediate: true });
requestPersistentStorage();
initSync(); // Firebase-Sync starten (nur wenn eingerichtet)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
