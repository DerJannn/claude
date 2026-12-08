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

// ---------- Eingabe per Tastatur ----------
// Erlaubt deutsche Kurzformen, damit man Datum/Uhrzeit schnell eintippen kann.
// Trennzeichen: Punkt, Komma (iPhone-Zifferntastatur), Schrägstrich, Minus, Leerzeichen.

/**
 * "14.12." / "14.12.26" / "14,12,2026" / "1412" / "141226" -> "2026-12-14"
 * Ohne Jahr: dieses Jahr – außer das Datum liegt über 2 Monate zurück, dann nächstes Jahr.
 * Gibt null zurück, wenn die Eingabe kein gültiges Datum ist.
 */
export function parseGermanDate(input: string): string | null {
  const s = input.trim();
  if (!s) return null;
  let d: number, m: number, y: number | undefined;

  const parts = s.split(/[.,/\-\s]+/).filter(Boolean);
  if (parts.length >= 2 && parts.length <= 3 && parts.every((p) => /^\d+$/.test(p))) {
    d = +parts[0];
    m = +parts[1];
    if (parts[2]) y = +parts[2];
  } else if (/^\d{4}$|^\d{6}$|^\d{8}$/.test(s)) {
    // nur Ziffern: TTMM, TTMMJJ, TTMMJJJJ
    d = +s.slice(0, 2);
    m = +s.slice(2, 4);
    if (s.length > 4) y = +s.slice(4);
  } else {
    return null;
  }

  if (y !== undefined && y < 100) y += 2000;
  const today = parseISO(todayISO());
  if (y === undefined) {
    y = today.getFullYear();
    const candidate = new Date(y, m - 1, d);
    if (today.getTime() - candidate.getTime() > 61 * 86_400_000) y += 1;
  }

  const date = new Date(y, m - 1, d);
  // Ungültige Daten wie 31.02. erkennen (JS würde sie still in den März schieben)
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  return toISODate(date);
}

/** "14" / "930" / "1430" / "14:30" / "14,30" / "14.30" -> "14:30". Null bei ungültiger Eingabe. */
export function parseTime(input: string): string | null {
  const s = input.trim();
  if (!s) return null;
  let h: number, min: number;
  const m = s.match(/^(\d{1,2})(?:[:.,\s]+(\d{1,2}))?$/);
  if (m) {
    h = +m[1];
    min = m[2] ? +m[2] : 0;
  } else if (/^\d{3,4}$/.test(s)) {
    h = +s.slice(0, s.length - 2);
    min = +s.slice(-2);
  } else {
    return null;
  }
  if (h > 23 || min > 59) return null;
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
}

/** "2026-12-14" -> "14.12.2026" (Anzeige im Eingabefeld) */
export function isoToGerman(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
}

/** "Montag, 14.12.2026" – Bestätigung unter dem Eingabefeld */
export function formatFull(iso: string): string {
  const wd = new Intl.DateTimeFormat('de-DE', { weekday: 'long' }).format(parseISO(iso));
  return `${wd}, ${isoToGerman(iso)}`;
}

/** Datum in n Tagen ab heute als ISO. */
export function addDaysISO(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return toISODate(d);
}
