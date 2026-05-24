import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { signOutUser } from '../services/authService';
import { updateProfile } from 'firebase/auth';
import { auth, db } from '../services/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { useToast } from '../components/Toast';

export default function Settings() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.displayName || '');
  const [saving, setSaving] = useState(false);
  const { show } = useToast();

  const save = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await updateProfile(auth.currentUser, { displayName: name.trim() });
      await updateDoc(doc(db, 'users', user.uid), { name: name.trim() });
      show('Profile updated');
    } catch (err) {
      show('Error: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-head">
        <div className="page-title">
          <h1>Settings</h1>
          <div className="subtitle">Manage your profile and account.</div>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h2 style={{ marginBottom: 14 }}>Profile</h2>
          <form onSubmit={save}>
            <div className="field">
              <label className="label">Display name</label>
              <input className="input" value={name} onChange={e => setName(e.target.value)} required />
            </div>
            <div className="field">
              <label className="label">Email</label>
              <input className="input" value={user?.email || ''} disabled />
            </div>
            <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
          </form>
        </div>

        <div className="card">
          <h2 style={{ marginBottom: 14 }}>About</h2>
          <p style={{ color: 'var(--text-dim)', fontSize: 14, lineHeight: 1.6 }}>
            <strong style={{ color: 'var(--text)' }}>SAKLINEHub</strong> is a student productivity and community platform built to help you stay organized and connected.
          </p>
          <p style={{ color: 'var(--text-dim)', fontSize: 13, marginTop: 12 }}>Version 1.0.0</p>
          <div style={{ borderTop: '1px solid var(--border)', margin: '18px 0' }} />
          <h3 style={{ marginBottom: 8 }}>Account</h3>
          <button className="btn btn-danger" onClick={() => signOutUser()}>Sign out</button>
        </div>
      </div>
    </div>
  );
}
