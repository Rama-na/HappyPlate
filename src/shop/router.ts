import { useEffect, useSyncExternalStore } from 'react';

/** Hash routes (`#/menu`), because GitHub Pages can only serve one real page. */
const read = () => (window.location.hash.startsWith('#/') ? window.location.hash.slice(1) : '/');

export function useRoute(): string {
  return useSyncExternalStore(
    (l) => { window.addEventListener('hashchange', l); return () => window.removeEventListener('hashchange', l); },
    read,
  );
}

export const go = (path: string): void => { window.location.hash = path; };

export function useTitle(title: string): void {
  useEffect(() => { document.title = title; }, [title]);
}
