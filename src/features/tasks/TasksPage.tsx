import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/db';
import type { Task } from '../../db/types';
import { PageHeader } from '../../components/PageHeader';
import { IconPlus } from '../../components/Icons';
import { TaskCard } from './TaskCard';
import { TaskEditor, emptyTask } from './TaskEditor';
import { compareTasks } from './taskUtils';

type StatusFilter = 'open' | 'done' | 'all';

export function TasksPage() {
  // useLiveQuery: Liste aktualisiert sich automatisch, wenn sich die Datenbank ändert.
  const tasks = useLiveQuery(() => db.tasks.toArray(), []) ?? [];
  const [status, setStatus] = useState<StatusFilter>('open');
  const [module, setModule] = useState<string>('');
  const [editing, setEditing] = useState<{ task: Task; isNew: boolean } | null>(null);

  const modules = useMemo(
    () => [...new Set(tasks.map((t) => t.module).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'de')),
    [tasks],
  );

  const visible = tasks
    .filter((t) => (status === 'all' ? true : status === 'done' ? t.done : !t.done))
    .filter((t) => !module || t.module === module)
    .sort(compareTasks);

  const openCount = tasks.filter((t) => !t.done).length;

  return (
    <>
      <PageHeader title="Aufgaben" subtitle={`${openCount} offen`}
        action={<button className="icon-btn filled" onClick={() => setEditing({ task: emptyTask(), isNew: true })} aria-label="Neue Aufgabe"><IconPlus /></button>} />

      <div className="filters">
        <div className="segmented">
          <button className={status === 'open' ? 'active' : ''} onClick={() => setStatus('open')}>Offen</button>
          <button className={status === 'done' ? 'active' : ''} onClick={() => setStatus('done')}>Erledigt</button>
          <button className={status === 'all' ? 'active' : ''} onClick={() => setStatus('all')}>Alle</button>
        </div>
        {modules.length > 0 && (
          <select value={module} onChange={(e) => setModule(e.target.value)} aria-label="Nach Modul filtern">
            <option value="">Alle Module</option>
            {modules.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="card empty">
          <p>{tasks.length === 0 ? 'Noch keine Aufgaben.' : 'Keine Aufgaben für diesen Filter.'}</p>
          {tasks.length === 0 && (
            <button className="btn primary" onClick={() => setEditing({ task: emptyTask(), isNew: true })}>Erste Aufgabe anlegen</button>
          )}
        </div>
      ) : (
        <div className="list">
          {visible.map((t) => <TaskCard key={t.id} task={t} onOpen={() => setEditing({ task: t, isNew: false })} />)}
        </div>
      )}

      {editing && <TaskEditor task={editing.task} isNew={editing.isNew} modules={modules} onClose={() => setEditing(null)} />}
    </>
  );
}
