import { useSyncExternalStore } from 'react';

// Aktueller Sync-Zustand, damit die Oberfläche ihn anzeigen kann.
export type SyncState =
  | { kind: 'disabled' } // keine Firebase-Konfiguration eingetragen
  | { kind: 'loading' } // Firebase wird geladen / Login wird geprüft
  | { kind: 'signedOut'; error?: string }
  | { kind: 'signedIn'; email: string; phase: 'syncing' | 'synced' | 'offline'; error?: string };

let state: SyncState = { kind: 'loading' };
const listeners = new Set<() => void>();

export function getSyncState() {
  return state;
}

export function setSyncState(next: SyncState) {
  state = next;
  listeners.forEach((l) => l());
}

export function useSyncState(): SyncState {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb); },
    () => state,
  );
}
