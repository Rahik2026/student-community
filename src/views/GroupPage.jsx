import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  watchGroup, watchGroupPosts, createGroupPost, deleteGroupPost,
  joinGroup, leaveGroup, deleteGroup, removeMember
} from '../services/dataService';
import PostComposer from '../components/PostComposer';
import PostCard from '../components/PostCard';
import Modal from '../components/Modal';
import { IconBack, IconUsers, IconTrash } from '../components/Icons';
import { useToast } from '../components/Toast';

export default function GroupPage({ groupId, navigate }) {
  const { user } = useAuth();
  const [group, setGroup] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showMembers, setShowMembers] = useState(false);
  const { show } = useToast();

  useEffect(() => {
    if (!groupId) return;
    const u1 = watchGroup(groupId, g => { setGroup(g); setLoading(false); });
    const u2 = watchGroupPosts(groupId, setPosts);
    return () => { u1(); u2(); };
  }, [groupId]);

  if (loading) {
    return <div className="empty"><div className="spinner" style={{ margin: '0 auto' }} /></div>;
  }

  if (!group) {
    return (
      <div>
        <button className="btn" onClick={() => navigate('/groups')}><IconBack /> Back</button>
        <div className="card empty" style={{ marginTop: 18 }}>
          <div className="ico">❌</div>This group no longer exists.
        </div>
      </div>
    );
  }

  const isMember = group.members?.includes(user?.uid);
  const isAdmin = group.createdBy === user?.uid;

  const join = async () => {
    await joinGroup(group.id);
    show('Joined ' + group.name);
  };

  const leave = async () => {
    if (!confirm('Leave this group?')) return;
    await leaveGroup(group.id);
    show('Left group');
    navigate('/groups');
  };

  const destroy = async () => {
    if (!confirm('Delete this group permanently? All its posts will be removed.')) return;
    await deleteGroup(group.id);
    show('Group deleted');
    navigate('/groups');
  };

  const kick = async (uid) => {
    if (!confirm('Remove this member from the group?')) return;
    await removeMember(group.id, uid);
    show('Member removed');
  };

  const post = (data) => createGroupPost(group.id, data);
  const removePost = async (id) => {
    if (!confirm('Delete this post?')) return;
    await deleteGroupPost(id);
    show('Deleted');
  };

  return (
    <div>
      <button className="btn btn-sm btn-ghost" onClick={() => navigate('/groups')} style={{ marginBottom: 12 }}>
        <IconBack /> Back to groups
      </button>

      <div className="glass" style={{ padding: 24, marginBottom: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: 22 }}>{group.name}</h1>
              {group.subject && <span className="badge">{group.subject}</span>}
              {isAdmin && <span className="badge success">Admin</span>}
            </div>
            <p style={{ color: 'var(--text-dim)', marginTop: 6, fontSize: 14 }}>{group.description || 'No description'}</p>
            <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text-faint)', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <button className="btn btn-sm btn-ghost" onClick={() => setShowMembers(true)}>
                <IconUsers size={14} /> {group.members?.length || 0} members
              </button>
              <span>· created by {group.createdByName || 'Student'}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {!isMember && <button className="btn btn-primary" onClick={join}>Join group</button>}
            {isMember && !isAdmin && <button className="btn btn-danger" onClick={leave}>Leave group</button>}
            {isAdmin && <button className="btn btn-danger" onClick={destroy}><IconTrash /> Delete group</button>}
          </div>
        </div>
      </div>

      {!isMember ? (
        <div className="card empty">
          <div className="ico">🔒</div>
          Join this group to see and create posts.
        </div>
      ) : (
        <>
          <PostComposer onSubmit={post} placeholder={`Share something in ${group.name}…`} />
          {posts.length === 0 ? (
            <div className="card empty"><div className="ico">📢</div>No posts in this group yet. Be the first!</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {posts.map(p => (
                <PostCard
                  key={p.id}
                  post={p}
                  canDelete={p.userId === user?.uid || isAdmin}
                  onDelete={() => removePost(p.id)}
                />
              ))}
            </div>
          )}
        </>
      )}

      {showMembers && (
        <Modal title={`Members (${group.members?.length || 0})`} onClose={() => setShowMembers(false)}>
          <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
            {(group.members || []).map(uid => (
              <div key={uid} className="row">
                <div className="avatar" style={{ width: 28, height: 28, fontSize: 11 }}>
                  {uid.charAt(0).toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="title" style={{ fontSize: 13 }}>
                    {uid === group.createdBy ? (group.createdByName || 'Admin') : `User ${uid.slice(0, 6)}…`}
                    {uid === user?.uid && ' (You)'}
                  </div>
                  <div className="sub">{uid === group.createdBy ? 'Admin' : 'Member'}</div>
                </div>
                {isAdmin && uid !== user?.uid && (
                  <button className="btn btn-sm btn-danger" onClick={() => kick(uid)}>Remove</button>
                )}
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}
