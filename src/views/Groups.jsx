import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { watchGroups, createGroup, joinGroup } from '../services/dataService';
import { IconPlus, IconUsers } from '../components/Icons';
import Modal from '../components/Modal';
import { useToast } from '../components/Toast';

export default function Groups({ navigate }) {
  const { user } = useAuth();
  const [groups, setGroups] = useState([]);
  const [creating, setCreating] = useState(false);
  const [tab, setTab] = useState('all'); // all | mine
  const [search, setSearch] = useState('');
  const { show } = useToast();

  useEffect(() => {
    return watchGroups(setGroups);
  }, []);

  const q = search.trim().toLowerCase();
  let list = groups;
  if (tab === 'mine') list = list.filter(g => g.members?.includes(user?.uid));
  if (q) list = list.filter(g =>
    (g.name || '').toLowerCase().includes(q) ||
    (g.description || '').toLowerCase().includes(q) ||
    (g.subject || '').toLowerCase().includes(q)
  );

  const join = async (g) => {
    try {
      await joinGroup(g.id);
      show('Joined ' + g.name);
      navigate('/group/' + g.id);
    } catch (err) {
      show('Error: ' + err.message);
    }
  };

  const open = (g) => navigate('/group/' + g.id);

  return (
    <div>
      <div className="page-head">
        <div className="page-title">
          <h1>Groups</h1>
          <div className="subtitle">Collaborate with classmates by subject, topic, or class.</div>
        </div>
        <button className="btn btn-primary" onClick={() => setCreating(true)}><IconPlus /> Create group</button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
        <button className={`btn btn-sm ${tab === 'all' ? 'btn-primary' : ''}`} onClick={() => setTab('all')}>All groups</button>
        <button className={`btn btn-sm ${tab === 'mine' ? 'btn-primary' : ''}`} onClick={() => setTab('mine')}>My groups</button>
        <input className="input" style={{ flex: 1, minWidth: 200 }} placeholder="Search groups…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {list.length === 0 ? (
        <div className="card empty">
          <div className="ico">👥</div>
          {tab === 'mine' ? "You haven't joined any groups yet." : 'No groups found. Create the first one!'}
        </div>
      ) : (
        <div className="grid grid-3">
          {list.map(g => {
            const isMember = g.members?.includes(user?.uid);
            return (
              <div key={g.id} className="card group-card" onClick={() => isMember ? open(g) : null}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <div className="gname">{g.name}</div>
                  {g.subject && <span className="badge">{g.subject}</span>}
                </div>
                <div className="gdesc">{g.description || 'No description'}</div>
                <div className="gmeta">
                  <IconUsers size={13} /> {g.members?.length || 0} members
                  <span>· by {g.createdByName || 'Student'}</span>
                </div>
                <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                  {isMember ? (
                    <button className="btn btn-sm btn-primary" onClick={(e) => { e.stopPropagation(); open(g); }}>Open</button>
                  ) : (
                    <button className="btn btn-sm btn-primary" onClick={(e) => { e.stopPropagation(); join(g); }}>Join</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {creating && (
        <CreateGroupModal
          onClose={() => setCreating(false)}
          onCreated={(id) => { setCreating(false); navigate('/group/' + id); }}
        />
      )}
    </div>
  );
}

function CreateGroupModal({ onClose, onCreated }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [subject, setSubject] = useState('');
  const [saving, setSaving] = useState(false);
  const { show } = useToast();

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const ref = await createGroup({ name: name.trim(), description: description.trim(), subject: subject.trim() });
      show('Group created!');
      onCreated(ref.id);
    } catch (err) {
      show('Error: ' + err.message);
      setSaving(false);
    }
  };

  return (
    <Modal title="Create a new group" onClose={onClose}>
      <form onSubmit={submit}>
        <div className="field">
          <label className="label">Group name</label>
          <input className="input" value={name} onChange={e => setName(e.target.value)} required autoFocus placeholder="e.g. CS101 Study Group" />
        </div>
        <div className="field">
          <label className="label">Description</label>
          <textarea className="textarea" value={description} onChange={e => setDescription(e.target.value)} placeholder="What is this group about?" />
        </div>
        <div className="field">
          <label className="label">Subject (optional)</label>
          <input className="input" value={subject} onChange={e => setSubject(e.target.value)} placeholder="e.g. Computer Science" />
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Creating…' : 'Create group'}</button>
        </div>
      </form>
    </Modal>
  );
}
