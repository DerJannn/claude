import { useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db';
import type { ThemeSetting } from '../db/types';

// Hell/Dunkel: "system" folgt der iPhone-Einstellung, sonst fest.
export function useTheme(): ThemeSetting {
  const setting = useLiveQuery(() => db.settings.get('theme'), [])?.value as ThemeSetting | undefined;
  const theme = setting ?? 'system';
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', theme);
  }, [theme]);
  return theme;
}

export function setTheme(value: ThemeSetting) {
  return db.settings.put({ key: 'theme', value });
}
