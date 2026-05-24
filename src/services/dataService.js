import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  getDoc,
  getDocs,
  limit
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, auth } from './firebase';

/* ---------------- HOMEWORK ---------------- */
export function watchHomework(userId, cb) {
  const q = query(collection(db, 'homework'), where('userId', '==', userId));
  return onSnapshot(q, snap => {
    const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    list.sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''));
    cb(list);
  });
}
export const addHomework = (data) =>
  addDoc(collection(db, 'homework'), { ...data, status: 'pending', createdAt: serverTimestamp() });
export const updateHomework = (id, data) => updateDoc(doc(db, 'homework', id), data);
export const deleteHomework = (id) => deleteDoc(doc(db, 'homework', id));

/* ---------------- NOTES ---------------- */
export function watchNotes(userId, cb) {
  const q = query(collection(db, 'notes'), where('userId', '==', userId));
  return onSnapshot(q, snap => {
    const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    list.sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0));
    cb(list);
  });
}
export const addNote = (data) =>
  addDoc(collection(db, 'notes'), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
export const updateNote = (id, data) =>
  updateDoc(doc(db, 'notes', id), { ...data, updatedAt: serverTimestamp() });
export const deleteNote = (id) => deleteDoc(doc(db, 'notes', id));

/* ---------------- EXAMS ---------------- */
export function watchExams(userId, cb) {
  const q = query(collection(db, 'exams'), where('userId', '==', userId));
  return onSnapshot(q, snap => {
    const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    list.sort((a, b) => (a.date || '').localeCompare(b.date || ''));
    cb(list);
  });
}
export const addExam = (data) =>
  addDoc(collection(db, 'exams'), { ...data, createdAt: serverTimestamp() });
export const updateExam = (id, data) => updateDoc(doc(db, 'exams', id), data);
export const deleteExam = (id) => deleteDoc(doc(db, 'exams', id));

/* ---------------- COMMUNITY POSTS ---------------- */
export function watchFeed(cb, max = 50) {
  const q = query(collection(db, 'posts'), orderBy('timestamp', 'desc'), limit(max));
  return onSnapshot(q, snap => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
}

export async function createPost({ content, imageFile }) {
  const user = auth.currentUser;
  if (!user) throw new Error('Not signed in');
  let imageUrl = '';
  if (imageFile) {
    imageUrl = await uploadImage(`posts/${user.uid}/${Date.now()}_${imageFile.name}`, imageFile);
  }
  return addDoc(collection(db, 'posts'), {
    userId: user.uid,
    userName: user.displayName || user.email?.split('@')[0] || 'Student',
    userPhoto: user.photoURL || '',
    content,
    imageUrl,
    timestamp: serverTimestamp()
  });
}

export const deletePost = (id) => deleteDoc(doc(db, 'posts', id));

/* ---------------- COMMENTS ---------------- */
export function watchComments(postId, cb) {
  const q = query(collection(db, 'comments'), where('postId', '==', postId));
  return onSnapshot(q, snap => {
    const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    list.sort((a, b) => (a.timestamp?.seconds || 0) - (b.timestamp?.seconds || 0));
    cb(list);
  });
}
export async function addComment(postId, text) {
  const user = auth.currentUser;
  if (!user) throw new Error('Not signed in');
  return addDoc(collection(db, 'comments'), {
    postId,
    userId: user.uid,
    userName: user.displayName || user.email?.split('@')[0] || 'Student',
    text,
    timestamp: serverTimestamp()
  });
}
export const deleteComment = (id) => deleteDoc(doc(db, 'comments', id));

/* ---------------- GROUPS ---------------- */
export function watchGroups(cb) {
  const q = query(collection(db, 'groups'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, snap => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
}

export async function getGroup(id) {
  const snap = await getDoc(doc(db, 'groups', id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export function watchGroup(id, cb) {
  return onSnapshot(doc(db, 'groups', id), snap => {
    cb(snap.exists() ? { id: snap.id, ...snap.data() } : null);
  });
}

export async function createGroup({ name, description, subject }) {
  const user = auth.currentUser;
  if (!user) throw new Error('Not signed in');
  return addDoc(collection(db, 'groups'), {
    name,
    description,
    subject: subject || '',
    createdBy: user.uid,
    createdByName: user.displayName || user.email?.split('@')[0] || 'Student',
    members: [user.uid],
    createdAt: serverTimestamp()
  });
}

export async function joinGroup(groupId) {
  const user = auth.currentUser;
  if (!user) throw new Error('Not signed in');
  return updateDoc(doc(db, 'groups', groupId), { members: arrayUnion(user.uid) });
}

export async function leaveGroup(groupId) {
  const user = auth.currentUser;
  if (!user) throw new Error('Not signed in');
  return updateDoc(doc(db, 'groups', groupId), { members: arrayRemove(user.uid) });
}

export async function removeMember(groupId, memberId) {
  return updateDoc(doc(db, 'groups', groupId), { members: arrayRemove(memberId) });
}

export async function deleteGroup(groupId) {
  // Note: also clears posts/comments for that group
  const posts = await getDocs(query(collection(db, 'groupPosts'), where('groupId', '==', groupId)));
  await Promise.all(posts.docs.map(p => deleteDoc(p.ref)));
  return deleteDoc(doc(db, 'groups', groupId));
}

/* ---------------- GROUP POSTS ---------------- */
export function watchGroupPosts(groupId, cb) {
  const q = query(collection(db, 'groupPosts'), where('groupId', '==', groupId));
  return onSnapshot(q, snap => {
    const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    list.sort((a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0));
    cb(list);
  });
}

export async function createGroupPost(groupId, { content, imageFile }) {
  const user = auth.currentUser;
  if (!user) throw new Error('Not signed in');
  let imageUrl = '';
  if (imageFile) {
    imageUrl = await uploadImage(`groupPosts/${groupId}/${user.uid}/${Date.now()}_${imageFile.name}`, imageFile);
  }
  return addDoc(collection(db, 'groupPosts'), {
    groupId,
    userId: user.uid,
    userName: user.displayName || user.email?.split('@')[0] || 'Student',
    userPhoto: user.photoURL || '',
    content,
    imageUrl,
    timestamp: serverTimestamp()
  });
}
export const deleteGroupPost = (id) => deleteDoc(doc(db, 'groupPosts', id));

/* ---------------- STORAGE ---------------- */
export async function uploadImage(path, file) {
  const r = ref(storage, path);
  const snap = await uploadBytes(r, file);
  return getDownloadURL(snap.ref);
}
