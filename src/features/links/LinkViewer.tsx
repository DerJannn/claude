import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/db';
import { patchItem } from '../../db/repo';
import { IconBack, IconExternal } from '../../components/Icons';
import { hostOf } from './LinkAnchor';

// Zeigt eine Webseite eingebettet (iframe) in der App.
//
// Wichtig: Viele Seiten verbieten das Einbetten (X-Frame-Options / CSP).
// Der Browser zeigt dann einfach eine leere Fläche – technisch kann die App
// das NICHT zuverlässig erkennen. Darum gibt es oben immer einen Hinweis mit
// "In Safari öffnen" und der Option, den Link künftig direkt extern zu öffnen.
export function LinkViewer({ id }: { id: string }) {
  const link = useLiveQuery(() => db.links.get(id), [id]);

  if (link === undefined) return <div className="viewer-loading muted">Lädt …</div>;

  const back = () => (history.length > 1 ? history.back() : (location.hash = '/links'));

  return (
    <div className="viewer">
      <header className="viewer-header">
        <button className="icon-btn" onClick={back} aria-label="Zurück"><IconBack /></button>
        <div className="viewer-title">
          <strong>{link.title}</strong>
          <span className="muted small">{hostOf(link.url)}</span>
        </div>
        <a className="icon-btn" href={link.url} target="_blank" rel="noopener noreferrer" aria-label="In Safari öffnen"><IconExternal /></a>
      </header>
      <div className="viewer-hint">
        <span>Seite bleibt leer? Sie erlaubt kein Einbetten.</span>
        <a href={link.url} target="_blank" rel="noopener noreferrer">In Safari öffnen</a>
        <button className="linklike" onClick={() => {
          // Merken, Seite sofort in Safari öffnen und zurück zur Liste.
          patchItem('links', link.id, { embed: false });
          window.open(link.url, '_blank', 'noopener');
          location.hash = '/links';
        }}>Immer extern</button>
      </div>
      <iframe className="viewer-frame" src={link.url} title={link.title} referrerPolicy="no-referrer-when-downgrade" />
    </div>
  );
}
