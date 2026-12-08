import type { Task } from '../../db/types';
import { daysUntil } from '../../lib/dates';

/** Ab wie vielen Tagen eine Aufgabe als "bald fällig" (gelb) gilt. */
export const SOON_DAYS = 3;

export type Urgency = 'overdue' | 'soon' | 'normal' | 'done';

export function urgency(t: Task): Urgency {
  if (t.done) return 'done';
  if (!t.due) return 'normal';
  const d = daysUntil(t.due);
  if (d < 0) return 'overdue';
  if (d <= SOON_DAYS) return 'soon';
  return 'normal';
}

/** Sortierung: nach Fälligkeit, Aufgaben ohne Datum ans Ende, dann nach Priorität. */
export function compareTasks(a: Task, b: Task): number {
  if (a.due !== b.due) {
    if (!a.due) return 1;
    if (!b.due) return -1;
    const byDate = a.due.localeCompare(b.due);
    if (byDate !== 0) return byDate;
  }
  if ((a.dueTime ?? '') !== (b.dueTime ?? '')) return (a.dueTime ?? '99').localeCompare(b.dueTime ?? '99');
  return b.priority - a.priority;
}

export const PRIORITY_LABEL: Record<number, string> = { 1: 'Niedrig', 2: 'Mittel', 3: 'Hoch' };
