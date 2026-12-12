import { useState } from 'react';
import { WEEKS, type Task } from '../data/programme';
import { currentWeek, useStore, type TaskLog } from '../lib/store';
import { useT } from '../lib/i18n';
import { Bar, Card, Rating } from '../ui';

export default function Programme() {
  const { s } = useStore();
  const t = useT();
  const [n, setN] = useState(currentWeek(s));
  const wk = WEEKS[n - 1];
  const done = wk.tasks.filter(x => s.taskLogs[x.id]).length;
  return (
    <>
      <h1>{t('programme')}</h1>
      <div className="weeks" role="group" aria-label="Choose week">
        {WEEKS.map(w => {
          const d = w.tasks.filter(x => s.taskLogs[x.id]).length;
          return <button key={w.n} aria-pressed={w.n === n} onClick={() => setN(w.n)}>{t('week')} {w.n}<small>{d}/7</small></button>;
        })}
      </div>
      <Card>
        <h2>{t('week')} {wk.n}: {wk.title}</h2>
        {wk.lesson.map(p => <p key={p}>{p}</p>)}
        <div className="tips">{wk.tips.map(x => <div key={x}>{x}</div>)}</div>
        <div className="stat"><span>Done</span><Bar value={done} max={7} tone="ok" /><span>{done}/7</span></div>
      </Card>
      {wk.tasks.map((task, i) => <TaskRow key={task.id} task={task} day={i + 1} />)}
    </>
  );
}

function TaskRow({ task, day }: { task: Task; day: number }) {
  const { s, set } = useStore();
  const t = useT();
  const log = s.taskLogs[task.id];
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<TaskLog>(log ?? { doneAt: '' });
  const save = () => {
    set(x => ({ ...x, taskLogs: { ...x.taskLogs, [task.id]: { ...draft, doneAt: log?.doneAt ?? new Date().toISOString() } } }));
    setOpen(false);
  };
  const undo = () => set(x => { const tl = { ...x.taskLogs }; delete tl[task.id]; return { ...x, taskLogs: tl }; });
  return (
    <Card className={`task ${log ? 'is-done' : ''}`}>
      <div className="thead">
        <span className="daynum">{t('day')} {day}</span>
        <div>
          <p className="ttitle">{task.title}</p>
          <p className="muted small">{task.technique}{log ? ` · done ${new Date(log.doneAt).toLocaleDateString()}` : ''}
            {log?.before !== undefined && log?.after !== undefined ? ` · nervousness ${log.before} → ${log.after}` : ''}</p>
        </div>
      </div>
      <div className="row">
        {task.tool && <a className="btn" href={`#tool-${task.tool}`}>Open tool</a>}
        {!open && <button className={log ? '' : 'primary'} onClick={() => { setDraft(log ?? { doneAt: '' }); setOpen(true); }}>{log ? 'Edit' : 'Mark done'}</button>}
        {log && !open && <button className="ghost" onClick={undo}>Undo</button>}
      </div>
      {open && (
        <div className="logform">
          <Rating id={`${task.id}-b`} label={t('anxietyBefore')} value={draft.before} onChange={v => setDraft({ ...draft, before: v })} />
          <Rating id={`${task.id}-a`} label={t('anxietyAfter')} value={draft.after} onChange={v => setDraft({ ...draft, after: v })} />
          <label htmlFor={`${task.id}-n`}>{t('note')}</label>
          <input id={`${task.id}-n`} type="text" value={draft.note ?? ''} onChange={e => setDraft({ ...draft, note: e.target.value })} placeholder="What happened? What did you learn?" />
          <div className="row"><button className="primary" onClick={save}>{t('save')}</button><button className="ghost" onClick={() => setOpen(false)}>Cancel</button></div>
        </div>
      )}
    </Card>
  );
}
