import { useAuth } from '../context/AuthContext';
import { signOutUser } from '../services/authService';
import {
  IconDashboard, IconHomework, IconNotes, IconExam,
  IconCommunity, IconGroups, IconSettings, IconLogout, IconClose
} from './Icons';

const items = [
  { path: '/dashboard', label: 'Dashboard', icon: IconDashboard },
  { path: '/homework', label: 'Homework', icon: IconHomework },
  { path: '/notes', label: 'Notes', icon: IconNotes },
  { path: '/exams', label: 'Exams', icon: IconExam },
];
const items2 = [
  { path: '/community', label: 'Community Feed', icon: IconCommunity },
  { path: '/groups', label: 'Groups', icon: IconGroups },
];
const items3 = [
  { path: '/settings', label: 'Settings', icon: IconSettings },
];

export default function Sidebar({ route, navigate, open, onClose }) {
  const { user } = useAuth();
  const initial = (user?.displayName || user?.email || 'S').charAt(0).toUpperCase();

  const isActive = (p) => '/' + (route.view || '') === p || (p === '/groups' && route.view === 'group');

  const go = (p) => {
    navigate(p);
    if (onClose) onClose();
  };

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="brand">
        <div className="brand-logo">S</div>
        <div style={{ flex: 1 }}>
          <div className="brand-name">SAKLINEHub</div>
          <div className="brand-sub">Study smarter</div>
        </div>
        <button className="icon-btn" onClick={onClose} style={{ display: open ? 'inline-grid' : 'none' }} aria-label="Close sidebar">
          <IconClose />
        </button>
      </div>

      <nav className="nav">
        <div className="nav-section">Personal</div>
        {items.map(it => {
          const Icon = it.icon;
          return (
            <button key={it.path} className={`nav-item ${isActive(it.path) ? 'active' : ''}`} onClick={() => go(it.path)}>
              <Icon /> {it.label}
            </button>
          );
        })}
        <div className="nav-section">Community</div>
        {items2.map(it => {
          const Icon = it.icon;
          return (
            <button key={it.path} className={`nav-item ${isActive(it.path) ? 'active' : ''}`} onClick={() => go(it.path)}>
              <Icon /> {it.label}
            </button>
          );
        })}
        <div className="nav-section">Account</div>
        {items3.map(it => {
          const Icon = it.icon;
          return (
            <button key={it.path} className={`nav-item ${isActive(it.path) ? 'active' : ''}`} onClick={() => go(it.path)}>
              <Icon /> {it.label}
            </button>
          );
        })}
        <button className="nav-item" onClick={() => signOutUser()}>
          <IconLogout /> Sign out
        </button>
      </nav>

      <div className="sidebar-user">
        <div className="avatar">
          {user?.photoURL ? <img src={user.photoURL} alt="" /> : initial}
        </div>
        <div className="meta">
          <div className="name">{user?.displayName || user?.email?.split('@')[0] || 'Student'}</div>
          <div className="email">{user?.email}</div>
        </div>
      </div>
    </aside>
  );
}
