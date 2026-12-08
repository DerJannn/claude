import { useSyncState } from '../sync/status';

// Kleiner Hinweis auf der Startseite, wenn der Sync gerade nicht synchron ist.
export function SyncBadge() {
  const s = useSyncState();
  if (s.kind !== 'signedIn') return null;
  if (s.error) return <a href="#/einstellungen" className="sync-badge error">Sync-Problem</a>;
  if (s.phase === 'offline') return <a href="#/einstellungen" className="sync-badge">Offline</a>;
  return null;
}
