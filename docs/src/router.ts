import { useEffect, useState } from 'react';

const read = () => (window.location.hash.replace(/^#/, '') || '/');

/** Minimal hash router: returns the current path, e.g. `/components/button`. */
export function useRoute(): string {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo({ top: 0 }); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

export const href = (path: string) => `#${path}`;
