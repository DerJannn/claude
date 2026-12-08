import Dexie, { type EntityTable } from 'dexie';
import type { Link, Task } from './types';
import { defaultLinks } from './defaults';
import { newId } from '../lib/id';

// Lokale Datenbank (IndexedDB) über die Bibliothek Dexie.
// Die Strings in stores() sind die Felder, nach denen gesucht/sortiert wird.
export const db = new Dexie('uni-app') as Dexie & {
  tasks: EntityTable<Task, 'id'>;
  links: EntityTable<Link, 'id'>;
  settings: EntityTable<{ key: string; value: unknown }, 'key'>;
};

db.version(1).stores({
  tasks: 'id, due, module, type, done',
  links: 'id, order, category',
  settings: 'key',
});

// Beim allerersten Start die Standard-Links eintragen.
db.on('populate', (tx) => {
  tx.table('links').bulkAdd(defaultLinks(newId));
});

// Den Browser bitten, unsere Daten nicht automatisch zu löschen
// (iOS räumt sonst bei Speichermangel ggf. auf).
export async function requestPersistentStorage() {
  try {
    if (navigator.storage?.persist) await navigator.storage.persist();
  } catch {
    /* nicht unterstützt – egal */
  }
}
