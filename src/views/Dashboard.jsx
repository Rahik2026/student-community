import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { watchHomework, watchExams, watchNotes } from '../services/dataService';
import { formatDate, daysUntil } from '../utils/format';

export default function Dashboard({ navigate }) {
  const { user } = useAuth();
  const [hw, setHw] = useState([]);
  const [exams, setExams] = useState([]);
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    if (!user) return;
    const u1 = watchHomework(user.uid, setHw);
    const u2 = watchExams(user.uid, setExams);
    const u3 = watchNotes(user.uid, setNotes);
    return () => { u1(); u2(); u3(); };
  }, [user]);

  const pending = hw.filter(h => h.status !== 'done');
  const upcoming = exams.filter(e => {
    const d = daysUntil(e.date);
    return d !== null && d >= 0;
  });
  const dueToday = pending.filter(h => daysUntil(h.dueDate) === 0);
  const dueSoon = pending.filter(h => {
    const d = daysUntil(h.dueDate);
    return d !== null && d > 0 && d <= 7;
  });

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  })();

  return (
    <div>
      <div className="page-head">
        <div className="page-title">
          <h1>{greeting}, {user?.displayName?.split(' ')[0] || 'Student'} 👋</h1>
          <div className="subtitle">Here's a snapshot of your academic life today.</div>
        </div>
      </div>

      <div className="grid grid-4" style={{ marginBottom: 22 }}>
        <Stat label="Pending homework" value={pending.length} onClick={() => navigate('/homework')} />
        <Stat label="Upcoming exams" value={upcoming.length} onClick={() => navigate('/exams')} />
        <Stat label="Notes" value={notes.length} onClick={() => navigate('/notes')} />
        <Stat label="Due today" value={dueToday.length} onClick={() => navigate('/homework')} />
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h2>Due this week</h2>
            <button className="btn btn-sm btn-ghost" onClick={() => navigate('/homework')}>View all →</button>
          </div>
          {dueSoon.length === 0 && dueToday.length === 0 ? (
            <div className="empty"><div className="ico">📋</div>Nothing due this week. Nice!</div>
          ) : (
            <>
              {[...dueToday, ...dueSoon].slice(0, 6).map(h => {
                const d = daysUntil(h.dueDate);
                return (
                  <div key={h.id} className="row">
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="title">{h.title}</div>
                      <div className="sub">{h.subject || 'No subject'} · {formatDate(h.dueDate)}</div>
                    </div>
                    <span className={`badge ${d === 0 ? 'danger' : d <= 2 ? 'warn' : ''}`}>
                      {d === 0 ? 'Today' : `${d}d left`}
                    </span>
                  </div>
                );
              })}
            </>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h2>Upcoming exams</h2>
            <button className="btn btn-sm btn-ghost" onClick={() => navigate('/exams')}>View all →</button>
          </div>
          {upcoming.length === 0 ? (
            <div className="empty"><div className="ico">📚</div>No exams scheduled.</div>
          ) : (
            upcoming.slice(0, 6).map(e => {
              const d = daysUntil(e.date);
              return (
                <div key={e.id} className="row">
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="title">{e.title}</div>
                    <div className="sub">{formatDate(e.date)}</div>
                  </div>
                  <span className={`badge ${d <= 3 ? 'danger' : d <= 7 ? 'warn' : 'success'}`}>
                    {d === 0 ? 'Today' : `${d}d`}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, onClick }) {
  return (
    <button className="stat" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={onClick}>
      <span className="label">{label}</span>
      <span className="value">{value}</span>
    </button>
  );
}
