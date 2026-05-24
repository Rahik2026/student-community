import { IconMenu } from './Icons';

const titles = {
  dashboard: 'Dashboard',
  homework: 'Homework',
  notes: 'Notes',
  exams: 'Exams',
  community: 'Community',
  groups: 'Groups',
  group: 'Group',
  settings: 'Settings'
};

export default function Topbar({ route, onMenu }) {
  return (
    <header className="topbar">
      <button className="icon-btn" onClick={onMenu} aria-label="Open menu">
        <IconMenu />
      </button>
      <div style={{ fontWeight: 600 }}>{titles[route.view] || 'SAKLINEHub'}</div>
    </header>
  );
}
