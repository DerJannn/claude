import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/db';
import { daysUntil, formatDate, formatLongToday, relativeDue, todayISO } from '../../lib/dates';
import { IconSettings } from '../../components/Icons';
import { PageHeader } from '../../components/PageHeader';
import { SyncBadge } from '../../components/SyncBadge';
import { LinkAnchor, hostOf } from '../links/LinkAnchor';
import { SOON_DAYS, compareTasks, urgency } from '../tasks/taskUtils';

// Startseite: Was steht heute an?
export function Dashboard() {
  const tasks = useLiveQuery(() => db.tasks.toArray(), []) ?? [];
  const links = useLiveQuery(() => db.links.orderBy('order').toArray(), []) ?? [];

  const open = tasks.filter((t) => !t.done).sort(compareTasks);
  // Fällig = überfällig oder in den nächsten SOON_DAYS Tagen.
  const dueSoon = open.filter((t) => t.due && daysUntil(t.due) <= SOON_DAYS);

  // Nächste Klausur = nächste offene Aufgabe vom Typ "Klausur" ab heute.
  const nextExam = open.find((t) => t.type === 'Klausur' && t.due && t.due >= todayISO());
  const examDays = nextExam?.due ? daysUntil(nextExam.due) : null;

  const quick = links.filter((l) => l.favorite).slice(0, 6);

  return (
    <>
      <PageHeader title="Heute" subtitle={formatLongToday()}
        action={<div className="header-actions"><SyncBadge /><a className="icon-btn" href="#/einstellungen" aria-label="Einstellungen"><IconSettings /></a></div>} />

      {/* Countdown bis zur nächsten Klausur */}
      {nextExam && examDays !== null && (
        <a className="card exam-card" href="#/aufgaben">
          <div>
            <div className="muted small">Nächste Klausur</div>
            <div className="exam-title">{nextExam.module || nextExam.title}</div>
            <div className="muted small">{formatDate(nextExam.due!)}{nextExam.dueTime ? `, ${nextExam.dueTime} Uhr` : ''}</div>
          </div>
          <div className="exam-count">
            <span className="exam-num">{examDays}</span>
            <span className="small">{examDays === 1 ? 'Tag' : 'Tage'}</span>
          </div>
        </a>
      )}

      {/* Vorlesungen – folgt mit dem Stundenplan (Schritt 2) */}
      <section className="section">
        <h2 className="section-title">Vorlesungen heute</h2>
        <div className="card muted small">Der Stundenplan kommt im nächsten Schritt. Danach erscheinen hier deine heutigen Veranstaltungen.</div>
      </section>

      {/* Fällige Aufgaben */}
      <section className="section">
        <h2 className="section-title">Fällig <span className="muted">(überfällig & nächste {SOON_DAYS} Tage)</span></h2>
        {dueSoon.length === 0 ? (
          <div className="card muted small">Nichts dringend. 👍</div>
        ) : (
          <div className="list">
            {dueSoon.slice(0, 6).map((t) => (
              <a key={t.id} href="#/aufgaben" className={`mini-task u-${urgency(t)}`}>
                <span className="grow">{t.title}{t.module && <span className="muted"> · {t.module}</span>}</span>
                <span className="due-rel">{relativeDue(t.due!)}</span>
              </a>
            ))}
            {dueSoon.length > 6 && <a href="#/aufgaben" className="muted small more">+ {dueSoon.length - 6} weitere</a>}
          </div>
        )}
      </section>

      {/* Schnellzugriff */}
      <section className="section">
        <h2 className="section-title">Schnellzugriff</h2>
        <div className="tiles">
          {quick.map((l) => (
            <LinkAnchor key={l.id} link={l} className="tile">
              <span className="tile-title">{l.title}</span>
              <span className="tile-host">{hostOf(l.url)}</span>
            </LinkAnchor>
          ))}
          {quick.length === 0 && <div className="card muted small">Markiere Links mit „Auf der Startseite“, damit sie hier erscheinen.</div>}
        </div>
      </section>
    </>
  );
}
