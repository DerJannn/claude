import { db } from './db';
import type { Link, Task } from './types';

// Export/Import aller Daten als JSON-Datei (Backup).

const APP_ID = 'htwk-uni-app';
const BACKUP_VERSION = 1;

interface BackupFile {
  app: typeof APP_ID;
  version: number;
  exportedAt: string;
  data: { tasks: Task[]; links: Link[] };
}

export async function createBackup(): Promise<BackupFile> {
  const [tasks, links] = await Promise.all([db.tasks.toArray(), db.links.toArray()]);
  return { app: APP_ID, version: BACKUP_VERSION, exportedAt: new Date().toISOString(), data: { tasks, links } };
}

/** Backup als Datei speichern. Auf dem iPhone über das Teilen-Menü ("In Dateien sichern"). */
export async function downloadBackup() {
  const backup = await createBackup();
  const name = `uni-app-backup-${backup.exportedAt.slice(0, 10)}.json`;
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const file = new File([blob], name, { type: 'application/json' });

  // iOS: Teilen-Menü funktioniert in der installierten App zuverlässiger als Downloads.
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Uni-App Backup' });
      return;
    } catch (e) {
      if ((e as Error).name === 'AbortError') return; // Nutzer hat abgebrochen
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Backup einlesen. Ersetzt alle vorhandenen Daten. Wirft einen Fehler bei ungültiger Datei. */
export async function restoreBackup(file: File): Promise<{ tasks: number; links: number }> {
  let parsed: BackupFile;
  try {
    parsed = JSON.parse(await file.text());
  } catch {
    throw new Error('Die Datei ist kein gültiges JSON.');
  }
  if (parsed?.app !== APP_ID || !parsed.data) {
    throw new Error('Das ist keine Backup-Datei dieser App.');
  }
  const tasks = Array.isArray(parsed.data.tasks) ? parsed.data.tasks : [];
  const links = Array.isArray(parsed.data.links) ? parsed.data.links : [];

  // Alles in einer Transaktion: entweder komplett oder gar nicht.
  await db.transaction('rw', db.tasks, db.links, async () => {
    await db.tasks.clear();
    await db.links.clear();
    await db.tasks.bulkAdd(tasks);
    await db.links.bulkAdd(links);
  });
  return { tasks: tasks.length, links: links.length };
}
