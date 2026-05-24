import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { watchComments, addComment, deleteComment } from '../services/dataService';
import { IconSend, IconTrash } from './Icons';
import { timeAgo } from '../utils/format';

export default function PostCard({ post, onDelete, canDelete }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [show, setShow] = useState(false);
  const [text, setText] = useState('');
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    if (!show) return;
    return watchComments(post.id, setComments);
  }, [show, post.id]);

  const submit = async (e) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    setPosting(true);
    try {
      await addComment(post.id, t);
      setText('');
    } finally {
      setPosting(false);
    }
  };

  const initial = (post.userName || 'S').charAt(0).toUpperCase();
  return (
    <div className="card post">
      <div className="post-head">
        <div className="avatar" style={{ width: 36, height: 36 }}>
          {post.userPhoto ? <img src={post.userPhoto} alt="" /> : initial}
        </div>
        <div style={{ flex: 1 }}>
          <div className="name">{post.userName || 'Student'}</div>
          <div className="time">{timeAgo(post.timestamp)}</div>
        </div>
        {canDelete && (
          <button className="icon-btn" onClick={onDelete} aria-label="Delete"><IconTrash /></button>
        )}
      </div>
      {post.content && <div className="post-body">{post.content}</div>}
      {post.imageUrl && (
        <div className="post-img">
          <img src={post.imageUrl} alt="" loading="lazy" />
        </div>
      )}
      <div className="post-actions">
        <button className="btn btn-sm btn-ghost" onClick={() => setShow(s => !s)}>
          💬 {show ? 'Hide comments' : 'Comments'}
        </button>
      </div>
      {show && (
        <div style={{ marginTop: 10 }}>
          {comments.length === 0 && <div style={{ color: 'var(--text-faint)', fontSize: 12, padding: '8px 10px' }}>No comments yet. Be the first!</div>}
          {comments.map(c => (
            <div key={c.id} className="comment">
              <div className="avatar" style={{ width: 28, height: 28, fontSize: 11 }}>
                {(c.userName || 'S').charAt(0).toUpperCase()}
              </div>
              <div className="body" style={{ flex: 1 }}>
                <div className="name">{c.userName || 'Student'} <span style={{ color: 'var(--text-faint)', fontWeight: 400, fontSize: 11, marginLeft: 4 }}>{timeAgo(c.timestamp)}</span></div>
                <div>{c.text}</div>
              </div>
              {user?.uid === c.userId && (
                <button className="icon-btn" onClick={() => deleteComment(c.id)} aria-label="Delete comment"><IconTrash size={14} /></button>
              )}
            </div>
          ))}
          <form onSubmit={submit} style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <input className="input" value={text} onChange={e => setText(e.target.value)} placeholder="Write a comment…" />
            <button type="submit" className="btn btn-primary" disabled={posting || !text.trim()} aria-label="Send"><IconSend /></button>
          </form>
        </div>
      )}
    </div>
  );
}
