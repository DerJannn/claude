import { patchItem } from '../../db/repo';
import type { Task } from '../../db/types';
import { formatDate, relativeDue } from '../../lib/dates';
import { urgency } from './taskUtils';

// Eine Zeile in der Aufgabenliste. Farbiger Rand: rot = überfällig, gelb = bald fällig.
export function TaskCard({ task, onOpen }: { task: Task; onOpen: () => void }) {
  const u = urgency(task);
  const subDone = task.subtasks.filter((s) => s.done).length;

  const toggleDone = (e: React.MouseEvent) => {
    e.stopPropagation(); // nicht gleichzeitig den Editor öffnen
    patchItem('tasks', task.id, { done: !task.done });
  };

  return (
    <div className={`task-card u-${u}`} onClick={onOpen} role="button" tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') onOpen(); }}>
      <button className={task.done ? 'check checked' : 'check'} onClick={toggleDone}
        aria-label={task.done ? 'Als offen markieren' : 'Als erledigt markieren'} />
      <div className="task-main">
        <div className={task.done ? 'task-title done-text' : 'task-title'}>
          {task.priority === 3 && !task.done && <span className="prio-dot" title="Hohe Priorität" />}
          {task.title}
        </div>
        <div className="task-meta">
          <span className="tag">{task.type}</span>
          {task.module && <span>{task.module}</span>}
          {task.subtasks.length > 0 && <span>✓ {subDone}/{task.subtasks.length}</span>}
        </div>
      </div>
      {task.due && (
        <div className="task-due">
          <div>{formatDate(task.due)}</div>
          {!task.done && <div className="due-rel">{relativeDue(task.due)}</div>}
          {task.dueTime && <div className="muted">{task.dueTime}</div>}
        </div>
      )}
    </div>
  );
}
