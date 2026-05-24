import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { watchExams, addExam, updateExam, deleteExam } from '../services/dataService';
import { IconPlus, IconTrash, IconEdit } from '../components/Icons';
import Modal from '../components/Modal';
import { formatDate, daysUntil } from '../utils/format';
import { useToast } from '../components/Toast';

export default function Exams() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [modal, setModal] = useState(null);
  const { show } = useToast();

  useEffect(() => {
    if (!user) return;
    return watchExams(user.uid, setItems);
  }, [user]);

  const save = async (data) => {
    try {
      if (data.id) {
        await updateExam(data.id, { title: data.title, date: data.date, reminder: data.reminder });
        show('Exam updated');
      } else {
        await addExam({ userId: user.uid, title: data.title, date: data.date, reminder: data.reminder });
        show('Exam added');
      }
      setModal(null);
    } catch (err) {
      show('Error: ' + err.message);
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this exam?')) return;
    await deleteExam(id);
    show('Deleted');
  };

  return (
    <div>
      <div className="page-head">
        <div className="page-title">
          <h1>Exams</h1>
          <div className="subtitle">All your upcoming exams in one place.</div>
        </div>
        <button className="btn btn-primary" onClick={() => setModal({})}><IconPlus /> Add exam</button>
      </div>

      {items.length === 0 ? (
        <div className="card empty"><div className="ico">📅</div>No exams yet.</div>
      ) : (
        <div>
          {items.map(e => {
            const d = daysUntil(e.date);
            const past = d !== null && d < 0;
            return (
              <div key={e.id} className="row" style={{ opacity: past ? 0.55 : 1 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="title">{e.title}</div>
                  <div className="sub">{formatDate(e.date)} {e.reminder ? `· Reminder: ${e.reminder}` : ''}</div>
                </div>
                {d !== null && (
                  <span className={`badge ${past ? '' : d <= 3 ? 'danger' : d <= 7 ? 'warn' : 'success'}`}>
                    {past ? 'Past' : d === 0 ? 'Today' : `${d}d`}
                  </span>
                )}
                <button className="icon-btn" onClick={() => setModal(e)} aria-label="Edit"><IconEdit /></button>
                <button className="icon-btn" onClick={() => remove(e.id)} aria-label="Delete"><IconTrash /></button>
              </div>
            );
          })}
        </div>
      )}

      {modal && <ExamModal initial={modal} onSave={save} onClose={() => setModal(null)} />}
    </div>
  );
}

function ExamModal({ initial, onSave, onClose }) {
  const [title, setTitle] = useState(initial.title || '');
  const [date, setDate] = useState(initial.date || '');
  const [reminder, setReminder] = useState(initial.reminder || '');
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    await onSave({ id: initial.id, title: title.trim(), date, reminder });
    setSaving(false);
  };

  return (
    <Modal title={initial.id ? 'Edit exam' : 'New exam'} onClose={onClose}>
      <form onSubmit={submit}>
        <div className="field">
          <label className="label">Exam name</label>
          <input className="input" value={title} onChange={e => setTitle(e.target.value)} required autoFocus placeholder="e.g. Mathematics Midterm" />
        </div>
        <div className="field">
          <label className="label">Date</label>
          <input className="input" type="date" value={date} onChange={e => setDate(e.target.value)} required />
        </div>
        <div className="field">
          <label className="label">Reminder (optional)</label>
          <input className="input" value={reminder} onChange={e => setReminder(e.target.value)} placeholder="e.g. Review chapters 1–4" />
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </Modal>
  );
}
