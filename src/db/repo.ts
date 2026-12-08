import { db } from './db';
import type { Link, Task } from './types';
import { pushDelete, pushDoc, pushReplaceAll } from '../sync/sync';

// Zentrale Stelle für alle Änderungen an Aufgaben und Links.
// 1. Änderung lokal speichern (IndexedDB) -> App reagiert sofort, auch offline.
// 2. Wenn angemeldet: Änderung an Firebase schicken (Sync zu anderen Geräten).
// Die Oberfläche schreibt deshalb nie direkt in db.tasks/db.links.

export type Collection = 'tasks' | 'links';
type ItemOf<C extends Collection> = C extends 'tasks' ? Task : Link;

const table = <C extends Collection>(c: C) => (c === 'tasks' ? db.tasks : db.links) as unknown as import('dexie').Table<ItemOf<C>, string>;

/** Neu anlegen oder komplett überschreiben. */
export async function saveItem<C extends Collection>(c: C, item: ItemOf<C>) {
  const stamped = { ...item, updatedAt: Date.now() };
  await table(c).put(stamped);
  pushDoc(c, stamped);
}

/** Einzelne Felder ändern (z. B. abhaken). */
export async function patchItem<C extends Collection>(c: C, id: string, patch: Partial<ItemOf<C>>) {
  const current = await table(c).get(id);
  if (!current) return;
  await saveItem(c, { ...current, ...patch });
}

export async function deleteItem(c: Collection, id: string) {
  await table(c).delete(id);
  pushDelete(c, id);
}

/** Alles ersetzen (Backup einspielen). */
export async function replaceAll(tasks: Task[], links: Link[]) {
  const now = Date.now();
  tasks = tasks.map((t) => ({ ...t, updatedAt: now }));
  links = links.map((l) => ({ ...l, updatedAt: now }));
  await db.transaction('rw', db.tasks, db.links, async () => {
    await db.tasks.clear();
    await db.links.clear();
    await db.tasks.bulkAdd(tasks);
    await db.links.bulkAdd(links);
  });
  await pushReplaceAll({ tasks, links });
}
