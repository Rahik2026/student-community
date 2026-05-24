import { useEffect, useState, Suspense, lazy } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/Toast';
import { useRouter } from './hooks/useRouter';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Footer from './components/Footer';

// Lazy-load views to keep initial bundle small (faster first paint)
const Login = lazy(() => import('./views/Login'));
const Dashboard = lazy(() => import('./views/Dashboard'));
const Homework = lazy(() => import('./views/Homework'));
const Notes = lazy(() => import('./views/Notes'));
const Exams = lazy(() => import('./views/Exams'));
const Community = lazy(() => import('./views/Community'));
const Groups = lazy(() => import('./views/Groups'));
const GroupPage = lazy(() => import('./views/GroupPage'));
const Settings = lazy(() => import('./views/Settings'));

function ViewSwitch({ route, navigate }) {
  const { view, param } = route;
  switch (view) {
    case 'dashboard': return <Dashboard navigate={navigate} />;
    case 'homework': return <Homework />;
    case 'notes': return <Notes />;
    case 'exams': return <Exams />;
    case 'community': return <Community />;
    case 'groups': return <Groups navigate={navigate} />;
    case 'group': return <GroupPage groupId={param} navigate={navigate} />;
    case 'settings': return <Settings />;
    default: return <Dashboard navigate={navigate} />;
  }
}

function Shell() {
  const { user, loading } = useAuth();
  const { route, navigate, path } = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close mobile menu on view change
  useEffect(() => { setMenuOpen(false); }, [path]);

  // Auth-aware routing: redirect to /login when signed out, away from /login when signed in
  useEffect(() => {
    if (loading) return;
    if (!user && route.view !== 'login') {
      navigate('/login', { replace: true });
    } else if (user && route.view === 'login') {
      navigate('/dashboard', { replace: true });
    } else if (user && route.view === '' ) {
      navigate('/dashboard', { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, loading, route.view]);

  if (loading) {
    return (
      <div className="full-loader">
        <div className="spinner" />
      </div>
    );
  }

  if (!user) {
    return (
      <Suspense fallback={<div className="full-loader"><div className="spinner" /></div>}>
        <Login />
      </Suspense>
    );
  }

  return (
    <div className="app">
      <Sidebar route={route} navigate={navigate} open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className={`backdrop ${menuOpen ? 'show' : ''}`} onClick={() => setMenuOpen(false)} />
      <div className="main">
        <Topbar route={route} onMenu={() => setMenuOpen(true)} />
        <main className="content">
          <Suspense fallback={<div className="empty"><div className="spinner" style={{ margin: '0 auto' }} /></div>}>
            <ViewSwitch route={route} navigate={navigate} />
          </Suspense>
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Shell />
      </ToastProvider>
    </AuthProvider>
  );
}
