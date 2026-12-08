import { useRef, useState } from 'react';
import { downloadBackup, restoreBackup } from '../../db/backup';
import { setTheme, useTheme } from '../../lib/theme';
import type { ThemeSetting } from '../../db/types';
import { IconBack } from '../../components/Icons';
import { SyncSection } from './SyncSection';

export function SettingsPage() {
  const theme = useTheme();
  const fileInput = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const onImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // gleiche Datei erneut wählbar
    if (!file) return;
    if (!confirm('Backup einspielen? Alle aktuellen Daten in der App werden dadurch ersetzt.')) return;
    try {
      const r = await restoreBackup(file);
      setMsg({ ok: true, text: `Wiederhergestellt: ${r.tasks} Aufgaben, ${r.links} Links.` });
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    }
  };

  const themes: [ThemeSetting, string][] = [['system', 'Automatisch'], ['light', 'Hell'], ['dark', 'Dunkel']];

  return (
    <>
      <header className="page-header">
        <a className="icon-btn" href="#/" aria-label="Zurück"><IconBack /></a>
        <h1 className="grow">Einstellungen</h1>
      </header>

      <section className="section">
        <h2 className="section-title">Darstellung</h2>
        <div className="segmented">
          {themes.map(([v, label]) => (
            <button key={v} className={theme === v ? 'active' : ''} onClick={() => setTheme(v)}>{label}</button>
          ))}
        </div>
      </section>

      <SyncSection />

      <section className="section">
        <h2 className="section-title">Backup</h2>
        <div className="card stack">
          <p className="small muted">Zusätzliche Sicherung als Datei, z. B. über „In Dateien sichern“ in iCloud Drive.
            Ohne Sync ist das die einzige Kopie deiner Daten.</p>
          <button className="btn primary" onClick={() => downloadBackup()}>Backup exportieren</button>
          <button className="btn" onClick={() => fileInput.current?.click()}>Backup importieren …</button>
          <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={onImport} />
          {msg && <p className={msg.ok ? 'ok small' : 'error small'}>{msg.text}</p>}
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Info</h2>
        <div className="card small muted">Uni-App · Version {__APP_VERSION__}<br />Läuft offline · Daten verlassen dein Gerät nur mit aktivem Sync (dein Firebase-Projekt).</div>
      </section>
    </>
  );
}
