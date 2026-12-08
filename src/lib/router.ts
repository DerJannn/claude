import { useEffect, useState } from 'react';

// Minimaler "Router" über den Hash in der URL (z. B. #/aufgaben).
// Vorteil: funktioniert auf GitHub Pages ohne Server-Konfiguration und offline.

export function currentPath(): string {
  return window.location.hash.replace(/^#/, '') || '/';
}

export function navigate(path: string) {
  window.location.hash = path;
}

export function useRoute(): string {
  const [path, setPath] = useState(currentPath);
  useEffect(() => {
    const onChange = () => {
      setPath(currentPath());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return path;
}
