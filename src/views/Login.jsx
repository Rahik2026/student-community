import { useState } from 'react';
import { signInEmail, signUpEmail, signInGoogle } from '../services/authService';
import { IconGoogle } from '../components/Icons';
import Footer from '../components/Footer';

export default function Login() {
  const [mode, setMode] = useState('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'signup') {
        if (password.length < 6) throw new Error('Password must be at least 6 characters');
        await signUpEmail(name.trim(), email.trim(), password);
      } else {
        await signInEmail(email.trim(), password);
      }
    } catch (err) {
      setError(prettyError(err));
    } finally {
      setLoading(false);
    }
  };

  const google = async () => {
    setError('');
    setLoading(true);
    try {
      await signInGoogle();
    } catch (err) {
      setError(prettyError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div className="glass auth-card">
          <div className="brand">
            <div className="brand-logo">S</div>
            <div>
              <div className="brand-name">SAKLINEHub</div>
              <div className="brand-sub">Study Hub for students</div>
            </div>
          </div>

          <div className="auth-tabs">
            <button type="button" className={`auth-tab ${mode === 'signin' ? 'active' : ''}`} onClick={() => setMode('signin')}>Sign in</button>
            <button type="button" className={`auth-tab ${mode === 'signup' ? 'active' : ''}`} onClick={() => setMode('signup')}>Create account</button>
          </div>

          <form onSubmit={submit}>
            {mode === 'signup' && (
              <div className="field">
                <label className="label">Full name</label>
                <input className="input" value={name} onChange={e => setName(e.target.value)} required placeholder="Your name" />
              </div>
            )}
            <div className="field">
              <label className="label">Email</label>
              <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="you@example.com" autoComplete="email" />
            </div>
            <div className="field">
              <label className="label">Password</label>
              <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="••••••••" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />
            </div>
            {error && <div className="error-text">{error}</div>}
            <button className="btn btn-primary btn-block" type="submit" disabled={loading} style={{ marginTop: 6 }}>
              {loading ? <span className="spinner" /> : (mode === 'signup' ? 'Create account' : 'Sign in')}
            </button>
          </form>

          <div className="divider">or</div>

          <button className="btn btn-block" onClick={google} disabled={loading}>
            <IconGoogle /> Continue with Google
          </button>
        </div>
        <Footer />
      </div>
    </div>
  );
}

function prettyError(err) {
  const code = err?.code || '';
  if (code.includes('invalid-credential') || code.includes('wrong-password')) return 'Incorrect email or password.';
  if (code.includes('user-not-found')) return 'No account found with that email.';
  if (code.includes('email-already')) return 'An account with this email already exists.';
  if (code.includes('weak-password')) return 'Password must be at least 6 characters.';
  if (code.includes('popup-closed')) return 'Sign-in popup closed.';
  if (code.includes('network')) return 'Network error. Check your connection.';
  return err?.message || 'Something went wrong.';
}
