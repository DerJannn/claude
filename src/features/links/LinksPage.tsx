import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/db';
import type { Link } from '../../db/types';
import { newId } from '../../lib/id';
import { PageHeader } from '../../components/PageHeader';
import { IconEdit, IconExternal, IconPlus, IconStar } from '../../components/Icons';
import { LinkAnchor, hostOf } from './LinkAnchor';
import { LinkEditor } from './LinkEditor';

export function LinksPage() {
  const links = useLiveQuery(() => db.links.orderBy('order').toArray(), []) ?? [];
  const [editing, setEditing] = useState<{ link: Link; isNew: boolean } | null>(null);

  // Nach Kategorie gruppieren, Reihenfolge der ersten Erwähnung beibehalten.
  const groups = new Map<string, Link[]>();
  for (const l of links) groups.set(l.category, [...(groups.get(l.category) ?? []), l]);

  const addNew = () => setEditing({
    isNew: true,
    link: { id: newId(), title: '', url: '', category: 'HTWK', embed: false, favorite: false,
      order: links.length ? Math.max(...links.map((l) => l.order)) + 1 : 0 },
  });

  return (
    <>
      <PageHeader title="Links" action={<button className="icon-btn filled" onClick={addNew} aria-label="Neuer Link"><IconPlus /></button>} />

      {[...groups.entries()].map(([cat, items]) => (
        <section key={cat} className="section">
          <h2 className="section-title">{cat}</h2>
          <div className="list grouped">
            {items.map((l) => (
              <div key={l.id} className="link-row">
                <LinkAnchor link={l} className="link-main">
                  <div className="link-title">
                    {l.favorite && <IconStar filled className="star" width={16} height={16} />}
                    {l.title}
                  </div>
                  <div className="muted small">{hostOf(l.url)} · {l.embed ? 'in der App' : 'öffnet Safari'}</div>
                </LinkAnchor>
                {!l.embed && <IconExternal className="muted" width={18} height={18} />}
                <button className="icon-btn" onClick={() => setEditing({ link: l, isNew: false })} aria-label={`${l.title} bearbeiten`}><IconEdit /></button>
              </div>
            ))}
          </div>
        </section>
      ))}

      {links.length === 0 && <div className="card empty"><p>Keine Links vorhanden.</p></div>}

      {editing && <LinkEditor link={editing.link} isNew={editing.isNew}
        categories={[...groups.keys()]} onClose={() => setEditing(null)} />}
    </>
  );
}
