import { useSyncExternalStore } from 'react';

const subscribe = (onChange) => {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
};

// Routes live in the hash (#/notes/linux-privesc/capabilities) because GitHub
// Pages has no server-side fallback for deep links.
export default function useRoute() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  const [section = '', slug = '', heading = ''] = hash.replace(/^#\/?/, '').split('/');
  return { section: section || 'blog', slug, heading };
}
