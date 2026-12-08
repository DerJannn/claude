import { useState } from 'react';
import { deleteItem, saveItem } from '../../db/repo';
import type { Link } from '../../db/types';
import { Sheet } from '../../components/Sheet';

export function LinkEditor({ link, isNew, categories, onClose }: {
  link: Link;
  isNew: boolean;
  categories: string[];
  onClose: () => void;
}) {
  const [l, setL] = useState<Link>(link);
  const set = <K extends keyof Link>(k: K, v: Link[K]) => setL((p) => ({ ...p, [k]: v }));

  // "htwk-leipzig.de" ohne https:// eingegeben? -> automatisch ergänzen.
  const normalizedUrl = /^https?:\/\//i.test(l.url.trim()) ? l.url.trim() : `https://${l.url.trim()}`;
  const valid = l.title.trim() !== '' && l.url.trim() !== '';

  const save = async () => {
    if (!valid) return;
    await saveItem('links', { ...l, title: l.title.trim(), url: normalizedUrl, category: l.category.trim() || 'Sonstiges' });
    onClose();
  };
  const remove = async () => {
    if (confirm(`Link „${l.title}“ löschen?`)) {
      await deleteItem('links', l.id);
      onClose();
    }
  };

  return (
    <Sheet title={isNew ? 'Neuer Link' : 'Link bearbeiten'} onClose={onClose}
      footer={<>
        {!isNew && <button className="btn danger-ghost" onClick={remove}>Löschen</button>}
        <button className="btn primary grow" onClick={save} disabled={!valid}>Speichern</button>
      </>}>
      <label className="field"><span>Name</span>
        <input value={l.title} onChange={(e) => set('title', e.target.value)} placeholder="z. B. Prüfungsamt" autoFocus={isNew} />
      </label>
      <label className="field"><span>Adresse (URL)</span>
        <input value={l.url} onChange={(e) => set('url', e.target.value)} inputMode="url" autoCapitalize="off" autoCorrect="off" placeholder="https://…" />
      </label>
      <label className="field"><span>Kategorie</span>
        <input value={l.category} onChange={(e) => set('category', e.target.value)} list="cat-list" placeholder="z. B. HTWK" />
        <datalist id="cat-list">{categories.map((c) => <option key={c} value={c} />)}</datalist>
      </label>
      <label className="toggle">
        <input type="checkbox" checked={l.embed} onChange={(e) => set('embed', e.target.checked)} />
        <span><strong>In der App anzeigen</strong><br /><small className="muted">Klappt nur, wenn die Seite Einbetten erlaubt. Sonst öffnet der Link in Safari.</small></span>
      </label>
      <label className="toggle">
        <input type="checkbox" checked={l.favorite} onChange={(e) => set('favorite', e.target.checked)} />
        <span><strong>Auf der Startseite</strong><br /><small className="muted">Als große Kachel im Schnellzugriff (max. 6).</small></span>
      </label>
    </Sheet>
  );
}
