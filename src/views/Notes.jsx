import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { watchNotes, addNote, updateNote, deleteNote } from '../services/dataService';
import { IconPlus, IconTrash, IconEdit } from '../components/Icons';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';

export default function Notes() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [modal, setModal] = useState(null);
  const [search, setSearch] = useState('');
  const { show } = useToast();

  useEffect(() => {
    if (!user) return;
    return watchNotes(user.uid, setItems);
  }, [user]);

  const q = search.trim().toLowerCase();
  const filtered = q ? items.filter(n =>
    (n.title || '').toLowerCase().includes(q) ||
    (n.content || '').toLowerCase().includes(q) ||
    (n.subject || '').toLowerCase().includes(q)
  ) : items;

  const save = async (data) => {
    try {
      if (data.id) {
        await updateNote(data.id, { title: data.title, content: data.content, subject: data.subject });
        show('Note saved');
      } else {
        await addNote({ userId: user.uid, title: data.title, content: data.content, subject: data.subject });
        show('Note created');
      }
      setModal(null);
    } catch (err) {
      show('Error: ' + err.message);
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this note?')) return;
    await deleteNote(id);
    show('Note deleted');
  };

  return (
    <div>
      <div className="page-head">
        <div className="page-title">
          <h1>Notes</h1>
          <div className="subtitle">Your personal knowledge base.</div>
        </div>
        <button className="btn btn-primary" onClick={() => setModal({})}><IconPlus /> New note</button>
      </div>

      <div className="field" style={{ marginBottom: 18 }}>
        <input className="input" placeholder="Search notes…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {filtered.length === 0 ? (
        <div className="card empty"><div className="ico">📓</div>{search ? 'No matching notes.' : 'No notes yet. Create your first one.'}</div>
      ) : (
        <div className="grid grid-3">
          {filtered.map(n => (
            <div key={n.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8, cursor: 'pointer' }} onClick={() => setModal(n)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <h3 style={{ flex: 1 }}>{n.title || 'Untitled'}</h3>
                {n.subject && <span className="badge">{n.subject}</span>}
              </div>
              <p style={{ color: 'var(--text-dim)', fontSize: 13, lineHeight: 1.5, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 5, WebkitBoxOrient: 'vertical' }}>
                {n.content || 'No content'}
              </p>
              <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end', marginTop: 4 }}>
                <button className="icon-btn" onClick={(e) => { e.stopPropagation(); setModal(n); }} aria-label="Edit"><IconEdit /></button>
                <button className="icon-btn" onClick={(e) => { e.stopPropagation(); remove(n.id); }} aria-label="Delete"><IconTrash /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && <NoteModal initial={modal} onSave={save} onClose={() => setModal(null)} />}
    </div>
  );
}

function NoteModal({ initial, onSave, onClose }) {
  const [title, setTitle] = useState(initial.title || '');
  const [subject, setSubject] = useState(initial.subject || '');
  const [content, setContent] = useState(initial.content || '');
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return;
    setSaving(true);
    await onSave({ id: initial.id, title: title.trim() || 'Untitled', subject: subject.trim(), content });
    setSaving(false);
  };

  return (
    <Modal title={initial.id ? 'Edit note' : 'New note'} onClose={onClose}>
      <form onSubmit={submit}>
        <div className="field">
          <label className="label">Title</label>
          <input className="input" value={title} onChange={e => setTitle(e.target.value)} autoFocus placeholder="Note title" />
        </div>
        <div className="field">
          <label className="label">Subject</label>
          <input className="input" value={subject} onChange={e => setSubject(e.target.value)} placeholder="e.g. Physics" />
        </div>
        <div className="field">
          <label className="label">Content</label>
          <textarea className="textarea" value={content} onChange={e => setContent(e.target.value)} rows={8} placeholder="Write your note…" />
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </Modal>
  );
}
