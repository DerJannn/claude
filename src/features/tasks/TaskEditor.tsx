import { useState } from 'react';
import { deleteItem, saveItem } from '../../db/repo';
import { TASK_TYPES, type Priority, type Subtask, type Task, type TaskType } from '../../db/types';
import { newId } from '../../lib/id';
import { Sheet } from '../../components/Sheet';
import { IconClose, IconPlus } from '../../components/Icons';
import { PRIORITY_LABEL } from './taskUtils';
import { DateField, TimeField } from '../../components/DateTimeInputs';

export function emptyTask(): Task {
  return {
    id: newId(), title: '', module: '', type: 'Abgabe', due: null, dueTime: null,
    priority: 2, note: '', done: false, subtasks: [], createdAt: Date.now(),
  };
}

// Formular zum Anlegen/Bearbeiten einer Aufgabe.
export function TaskEditor({ task, isNew, modules, onClose }: {
  task: Task;
  isNew: boolean;
  modules: string[]; // bekannte Module als Vorschläge
  onClose: () => void;
}) {
  const [t, setT] = useState<Task>(task);
  const [newSub, setNewSub] = useState('');
  const set = <K extends keyof Task>(key: K, value: Task[K]) => setT((prev) => ({ ...prev, [key]: value }));

  const addSubtask = () => {
    const text = newSub.trim();
    if (!text) return;
    set('subtasks', [...t.subtasks, { id: newId(), text, done: false }]);
    setNewSub('');
  };
  const updateSub = (id: string, patch: Partial<Subtask>) =>
    set('subtasks', t.subtasks.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const removeSub = (id: string) => set('subtasks', t.subtasks.filter((s) => s.id !== id));

  const save = async () => {
    if (!t.title.trim()) return;
    // Noch nicht hinzugefügte Teilaufgabe im Eingabefeld nicht verlieren.
    const pending = newSub.trim() ? [{ id: newId(), text: newSub.trim(), done: false }] : [];
    await saveItem('tasks', { ...t, title: t.title.trim(), module: t.module.trim(), subtasks: [...t.subtasks, ...pending] });
    onClose();
  };

  const remove = async () => {
    if (confirm(`„${t.title || 'Aufgabe'}“ wirklich löschen?`)) {
      await deleteItem('tasks', t.id);
      onClose();
    }
  };

  return (
    <Sheet
      title={isNew ? 'Neue Aufgabe' : 'Aufgabe bearbeiten'}
      onClose={onClose}
      footer={
        <>
          {!isNew && <button className="btn danger-ghost" onClick={remove}>Löschen</button>}
          <button className="btn primary grow" onClick={save} disabled={!t.title.trim()}>Speichern</button>
        </>
      }
    >
      <label className="field">
        <span>Titel</span>
        <input value={t.title} onChange={(e) => set('title', e.target.value)} placeholder="z. B. Hausarbeit Marketing" autoFocus={isNew} />
      </label>

      <label className="field">
        <span>Modul</span>
        <input value={t.module} onChange={(e) => set('module', e.target.value)} list="module-list" placeholder="z. B. Kostenrechnung" />
        <datalist id="module-list">{modules.map((m) => <option key={m} value={m} />)}</datalist>
      </label>

      <div className="field">
        <span>Typ</span>
        <div className="chips wrap">
          {TASK_TYPES.map((ty) => (
            <button key={ty} type="button" className={t.type === ty ? 'chip active' : 'chip'} onClick={() => set('type', ty as TaskType)}>{ty}</button>
          ))}
        </div>
      </div>

      <div className="row top">
        <div className="field grow">
          <span>Fällig am</span>
          <DateField value={t.due} onChange={(v) => set('due', v)} />
        </div>
        <div className="field time-col">
          <span>Uhrzeit</span>
          <TimeField value={t.dueTime} onChange={(v) => set('dueTime', v)} />
        </div>
      </div>

      <div className="field">
        <span>Priorität</span>
        <div className="segmented">
          {([1, 2, 3] as Priority[]).map((p) => (
            <button key={p} type="button" className={t.priority === p ? 'active' : ''} onClick={() => set('priority', p)}>{PRIORITY_LABEL[p]}</button>
          ))}
        </div>
      </div>

      <div className="field">
        <span>Teilaufgaben / Checkliste</span>
        <ul className="subtask-list">
          {t.subtasks.map((s) => (
            <li key={s.id}>
              <button type="button" className={s.done ? 'check checked' : 'check'} onClick={() => updateSub(s.id, { done: !s.done })} aria-label={s.done ? 'Als offen markieren' : 'Abhaken'} />
              <input value={s.text} onChange={(e) => updateSub(s.id, { text: e.target.value })} className={s.done ? 'done-text' : ''} />
              <button type="button" className="icon-btn small" onClick={() => removeSub(s.id)} aria-label="Teilaufgabe entfernen"><IconClose /></button>
            </li>
          ))}
        </ul>
        <div className="row">
          <input className="grow" value={newSub} onChange={(e) => setNewSub(e.target.value)} placeholder="Teilaufgabe hinzufügen"
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSubtask(); } }} />
          <button type="button" className="icon-btn filled" onClick={addSubtask} aria-label="Hinzufügen"><IconPlus /></button>
        </div>
      </div>

      <label className="field">
        <span>Notiz</span>
        <textarea rows={4} value={t.note} onChange={(e) => set('note', e.target.value)} placeholder="Raum, Umfang, Hinweise vom Dozenten …" />
      </label>
    </Sheet>
  );
}
