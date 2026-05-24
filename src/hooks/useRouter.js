import { useEffect, useState, useCallback } from 'react';

// Lightweight SPA router using history API. No third-party deps.
// Path format: /dashboard, /homework, /notes, /exams, /community, /groups, /group/:id, /settings, /login

function getPath() {
  return window.location.pathname || '/';
}

export function parseRoute(path) {
  const clean = path.replace(/\/+$/, '') || '/';
  const parts = clean.split('/').filter(Boolean);
  const view = parts[0] || 'dashboard';
  const param = parts[1] || null;
  return { view, param, path: clean };
}

export function useRouter() {
  const [path, setPath] = useState(getPath());

  useEffect(() => {
    const onPop = () => setPath(getPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to, opts = {}) => {
    if (to === getPath()) return;
    if (opts.replace) {
      window.history.replaceState({}, '', to);
    } else {
      window.history.pushState({}, '', to);
    }
    setPath(to);
    // Scroll to top on view change (app-like behavior)
    if (!opts.keepScroll) window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return { path, route: parseRoute(path), navigate };
}
