// Datentypen der App. Alles wird lokal im Browser (IndexedDB) gespeichert.

export const TASK_TYPES = [
  'Hausarbeit',
  'Präsentation',
  'Klausur',
  'Abgabe',
  'Anmeldung',
  'Sonstiges',
] as const;
export type TaskType = (typeof TASK_TYPES)[number];

/** 1 = niedrig, 2 = mittel, 3 = hoch */
export type Priority = 1 | 2 | 3;

export interface Subtask {
  id: string;
  text: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  module: string; // Freitext, z. B. "Marketing"
  type: TaskType;
  due: string | null; // Datum als "YYYY-MM-DD" oder null (ohne Frist)
  dueTime: string | null; // optional "HH:MM"
  priority: Priority;
  note: string;
  done: boolean;
  subtasks: Subtask[];
  createdAt: number;
  /** Zeitpunkt der letzten Änderung (ms) – entscheidet beim Sync, welcher Stand neuer ist */
  updatedAt?: number;
}

export interface Link {
  id: string;
  title: string;
  url: string;
  category: string;
  /** true = Seite in der App (iframe) anzeigen, false = in Safari öffnen */
  embed: boolean;
  /** Als große Kachel auf der Startseite anzeigen */
  favorite: boolean;
  order: number;
  updatedAt?: number;
}

export type ThemeSetting = 'system' | 'light' | 'dark';
