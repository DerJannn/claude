// Hilfsfunktionen rund um Datumsangaben. Fristen speichern wir als "YYYY-MM-DD"
// (ohne Uhrzeit/Zeitzone), damit es keine Verschiebungen um einen Tag gibt.

/** Heutiges Datum als "YYYY-MM-DD" (lokale Zeit). */
export function todayISO(): string {
  return toISODate(new Date());
}

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Tage von heute bis zum Datum (negativ = Vergangenheit). */
export function daysUntil(iso: string): number {
  const ms = parseISO(iso).getTime() - parseISO(todayISO()).getTime();
  return Math.round(ms / 86_400_000);
}

const fmt = new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' });
const fmtLong = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });

/** z. B. "Mo., 14.12." */
export function formatDate(iso: string): string {
  return fmt.format(parseISO(iso));
}

/** z. B. "Dienstag, 8. Dezember" */
export function formatLongToday(): string {
  return fmtLong.format(new Date());
}

/** Menschlich lesbare Restzeit: "heute", "morgen", "in 5 Tagen", "seit 2 Tagen überfällig". */
export function relativeDue(iso: string): string {
  const d = daysUntil(iso);
  if (d === 0) return 'heute';
  if (d === 1) return 'morgen';
  if (d === -1) return 'seit gestern überfällig';
  if (d < 0) return `seit ${-d} Tagen überfällig`;
  return `in ${d} Tagen`;
}
