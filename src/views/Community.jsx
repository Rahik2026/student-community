import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { watchFeed, createPost, deletePost } from '../services/dataService';
import PostCard from '../components/PostCard';
import PostComposer from '../components/PostComposer';
import { useToast } from '../components/Toast';

export default function Community() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { show } = useToast();

  useEffect(() => {
    const unsub = watchFeed(list => {
      setPosts(list);
      setLoading(false);
    });
    return unsub;
  }, []);

  const remove = async (id) => {
    if (!confirm('Delete this post?')) return;
    await deletePost(id);
    show('Post deleted');
  };

  return (
    <div>
      <div className="page-head">
        <div className="page-title">
          <h1>Community</h1>
          <div className="subtitle">Share thoughts, questions, and wins with fellow students.</div>
        </div>
      </div>

      <PostComposer onSubmit={createPost} />

      {loading ? (
        <div className="empty"><div className="spinner" style={{ margin: '0 auto' }} /></div>
      ) : posts.length === 0 ? (
        <div className="card empty"><div className="ico">💬</div>No posts yet. Start the conversation!</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {posts.map(p => (
            <PostCard
              key={p.id}
              post={p}
              canDelete={user?.uid === p.userId}
              onDelete={() => remove(p.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
