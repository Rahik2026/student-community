import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { watchHomework, addHomework, updateHomework, deleteHomework } from '../services/dataService';
import { IconPlus, IconCheck, IconTrash, IconEdit } from '../components/Icons';
import Modal from '../components/Modal';
import { formatDate, daysUntil } from '../utils/format';
import { useToast } from '../components/Toast';

export default function Homework() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [modal, setModal] = useState(null); // null or { id?, title, subject, dueDate }
  const [filter, setFilter] = useState('all');
  const { show } = useToast();

  useEffect(() => {
    if (!user) return;
    return watchHomework(user.uid, setItems);
  }, [user]);

  const filtered = items.filter(i => {
    if (filter === 'pending') return i.status !== 'done';
    if (filter === 'done') return i.status === 'done';
    return true;
  });

  const save = async (data) => {
    try {
      if (data.id) {
        await updateHomework(data.id, { title: data.title, subject: data.subject, dueDate: data.dueDate });
        show('Homework updated');
      } else {
        await addHomework({ userId: user.uid, title: data.title, subject: data.subject, dueDate: data.dueDate });
        show('Homework added');
      }
      setModal(null);
    } catch (err) {
      show('Error: ' + err.message);
    }
  };

  const toggle = (item) => updateHomework(item.id, { status: item.status === 'done' ? 'pending' : 'done' });

  const remove = async (id) => {
    if (!confirm('Delete this homework?')) return;
    await deleteHomework(id);
    show('Deleted');
  };

  return (
    <div>
      <div className="page-head">
        <div className="page-title">
          <h1>Homework</h1>
          <div className="subtitle">Track your assignments and stay on top of deadlines.</div>
        </div>
        <button className="btn btn-primary" onClick={() => setModal({})}><IconPlus /> Add homework</button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
        {['all', 'pending', 'done'].map(f => (
          <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : ''}`} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card empty">
          <div className="ico">📝</div>
          No homework here yet. Add your first assignment.
        </div>
      ) : (
        <div>
          {filtered.map(h => {
            const d = daysUntil(h.dueDate);
            const isDone = h.status === 'done';
            return (
              <div key={h.id} className="row">
                <button className={`checkbox ${isDone ? 'checked' : ''}`} onClick={() => toggle(h)} aria-label="Toggle">
                  {isDone && <IconCheck size={14} />}
                </button>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="title" style={{ textDecoration: isDone ? 'line-through' : 'none', opacity: isDone ? 0.5 : 1 }}>{h.title}</div>
                  <div className="sub">{h.subject || 'No subject'} · Due {formatDate(h.dueDate)}</div>
                </div>
                {!isDone && d !== null && (
                  <span className={`badge ${d < 0 ? 'danger' : d <= 2 ? 'warn' : ''}`}>
                    {d < 0 ? 'Overdue' : d === 0 ? 'Today' : `${d}d left`}
                  </span>
                )}
                <button className="icon-btn" onClick={() => setModal(h)} aria-label="Edit"><IconEdit /></button>
                <button className="icon-btn" onClick={() => remove(h.id)} aria-label="Delete"><IconTrash /></button>
              </div>
            );
          })}
        </div>
      )}

      {modal && <HomeworkModal initial={modal} onSave={save} onClose={() => setModal(null)} />}
    </div>
  );
}

function HomeworkModal({ initial, onSave, onClose }) {
  const [title, setTitle] = useState(initial.title || '');
  const [subject, setSubject] = useState(initial.subject || '');
  const [dueDate, setDueDate] = useState(initial.dueDate || '');
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    await onSave({ id: initial.id, title: title.trim(), subject: subject.trim(), dueDate });
    setSaving(false);
  };

  return (
    <Modal title={initial.id ? 'Edit homework' : 'New homework'} onClose={onClose}>
      <form onSubmit={submit}>
        <div className="field">
          <label className="label">Title</label>
          <input className="input" value={title} onChange={e => setTitle(e.target.value)} required autoFocus placeholder="e.g. Read chapter 5" />
        </div>
        <div className="field">
          <label className="label">Subject</label>
          <input className="input" value={subject} onChange={e => setSubject(e.target.value)} placeholder="e.g. Math" />
        </div>
        <div className="field">
          <label className="label">Due date</label>
          <input className="input" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </Modal>
  );
}
