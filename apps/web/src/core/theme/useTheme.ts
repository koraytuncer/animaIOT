import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark' | 'system';
type Resolved = 'light' | 'dark';

const STORAGE_KEY = 'anima-theme';

function getStored(): Theme {
  const v = localStorage.getItem(STORAGE_KEY);
  return v === 'light' || v === 'dark' || v === 'system' ? v : 'system';
}

function systemPrefersDark(): boolean {
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function resolve(theme: Theme): Resolved {
  return theme === 'system' ? (systemPrefersDark() ? 'dark' : 'light') : theme;
}

function apply(theme: Theme): void {
  document.documentElement.classList.toggle('dark', resolve(theme) === 'dark');
}

let currentTheme: Theme = getStored();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function setTheme(theme: Theme): void {
  currentTheme = theme;
  localStorage.setItem(STORAGE_KEY, theme);
  apply(theme);
  emit();
}

// Modül import edilir edilmez temayı uygula (render öncesi — sıçrama olmaz).
apply(currentTheme);
// system modundayken işletim sistemi tercihi değişince güncelle.
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (currentTheme === 'system') {
    apply('system');
    emit();
  }
});

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useTheme(): { theme: Theme; resolved: Resolved; setTheme: typeof setTheme } {
  const theme = useSyncExternalStore(subscribe, () => currentTheme);
  return { theme, resolved: resolve(theme), setTheme };
}
