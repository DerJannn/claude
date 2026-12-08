import { useEffect, useState } from 'react';
import { addDaysISO, formatFull, isoToGerman, parseGermanDate, parseTime } from '../lib/dates';

// Textfelder zum Eintippen von Datum und Uhrzeit (statt der iOS-Drehräder).
// Der Wert wird bei jeder gültigen Eingabe übernommen, beim Verlassen des
// Feldes wird die Anzeige ordentlich formatiert (z. B. "14.12." -> "14.12.2026").

export function DateField({ value, onChange }: { value: string | null; onChange: (v: string | null) => void }) {
  const [text, setText] = useState(value ? isoToGerman(value) : '');
  const [focused, setFocused] = useState(false);

  // Wert von außen geändert (z. B. Schnellknopf) -> Text anpassen
  useEffect(() => {
    if (!focused) setText(value ? isoToGerman(value) : '');
  }, [value, focused]);

  const parsed = parseGermanDate(text);
  const invalid = text.trim() !== '' && !parsed;

  const handle = (t: string) => {
    setText(t);
    if (t.trim() === '') onChange(null);
    else {
      const p = parseGermanDate(t);
      if (p) onChange(p);
    }
  };

  return (
    <div className="dt-field">
      <input
        value={text}
        onChange={(e) => handle(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        inputMode="decimal"
        placeholder="TT.MM. (z. B. 14.12.)"
        aria-invalid={invalid}
        className={invalid ? 'invalid' : ''}
        autoComplete="off"
      />
      <div className={invalid ? 'dt-hint error' : 'dt-hint muted'}>
        {invalid ? 'Ungültiges Datum' : value ? formatFull(value) : 'Ohne Frist'}
      </div>
      <div className="chips wrap dt-quick">
        <button type="button" className="chip small" onClick={() => onChange(addDaysISO(0))}>Heute</button>
        <button type="button" className="chip small" onClick={() => onChange(addDaysISO(1))}>Morgen</button>
        <button type="button" className="chip small" onClick={() => onChange(addDaysISO(7))}>+1 Woche</button>
        {value && <button type="button" className="chip small" onClick={() => onChange(null)}>Keine Frist</button>}
      </div>
    </div>
  );
}

export function TimeField({ value, onChange }: { value: string | null; onChange: (v: string | null) => void }) {
  const [text, setText] = useState(value ?? '');
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setText(value ?? '');
  }, [value, focused]);

  const invalid = text.trim() !== '' && !parseTime(text);

  const handle = (t: string) => {
    setText(t);
    if (t.trim() === '') onChange(null);
    else {
      const p = parseTime(t);
      if (p) onChange(p);
    }
  };

  return (
    <div className="dt-field">
      <input
        value={text}
        onChange={(e) => handle(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        inputMode="decimal"
        placeholder="HH:MM"
        aria-invalid={invalid}
        className={invalid ? 'invalid' : ''}
        autoComplete="off"
      />
      <div className={invalid ? 'dt-hint error' : 'dt-hint muted'}>{invalid ? 'Ungültig' : value ? `${value} Uhr` : 'optional'}</div>
    </div>
  );
}
