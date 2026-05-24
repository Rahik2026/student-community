import { useRef, useState } from 'react';
import { IconImage, IconClose } from './Icons';
import { useToast } from './Toast';

export default function PostComposer({ onSubmit, placeholder = "Share something with the community…" }) {
  const [content, setContent] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [posting, setPosting] = useState(false);
  const fileRef = useRef(null);
  const { show } = useToast();

  const pickImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      show('Image must be under 5 MB');
      return;
    }
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const clearImage = () => {
    setImageFile(null);
    setPreview('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!content.trim() && !imageFile) return;
    setPosting(true);
    try {
      await onSubmit({ content: content.trim(), imageFile });
      setContent('');
      clearImage();
      show('Posted!');
    } catch (err) {
      show('Error: ' + err.message);
    } finally {
      setPosting(false);
    }
  };

  return (
    <form className="card" onSubmit={submit} style={{ marginBottom: 18 }}>
      <textarea
        className="textarea"
        value={content}
        onChange={e => setContent(e.target.value)}
        placeholder={placeholder}
        rows={3}
      />
      {preview && (
        <div style={{ position: 'relative', marginTop: 10 }}>
          <img src={preview} alt="" style={{ maxHeight: 240, borderRadius: 10, border: '1px solid var(--border)' }} />
          <button type="button" className="icon-btn" onClick={clearImage} style={{ position: 'absolute', top: 6, right: 6 }} aria-label="Remove image">
            <IconClose />
          </button>
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
        <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
          <IconImage /> Add image
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickImage} />
        </label>
        <button className="btn btn-primary" type="submit" disabled={posting || (!content.trim() && !imageFile)}>
          {posting ? 'Posting…' : 'Post'}
        </button>
      </div>
    </form>
  );
}
