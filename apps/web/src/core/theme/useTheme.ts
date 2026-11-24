import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark' | 'system';
type Resolved = 'light' | 'dark';

/**
 * Gece/gündüz modu şimdilik devre dışı — uygulama her zaman açık temada çalışır.
 * API (theme / resolved / setTheme) korunur; mod yeniden açılacağı zaman yalnızca
 * `resolveTheme` ve kalıcılık (localStorage) bu dosyada geri eklenir.
 */
const DARK_MODE_ENABLED = false;

function systemPrefersDark(): boolean {
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function resolveTheme(theme: Theme): Resolved {
  if (!DARK_MODE_ENABLED) return 'light';
  if (theme === 'system') return systemPrefersDark() ? 'dark' : 'light';
  return theme;
}

function apply(theme: Theme): void {
  document.documentElement.classList.toggle('dark', resolveTheme(theme) === 'dark');
}

let currentTheme: Theme = 'light';
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function setTheme(theme: Theme): void {
  currentTheme = DARK_MODE_ENABLED ? theme : 'light';
  apply(currentTheme);
  emit();
}

// Modül import edilir edilmez temayı uygula (render öncesi — sıçrama olmaz).
apply(currentTheme);

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useTheme(): { theme: Theme; resolved: Resolved; setTheme: typeof setTheme } {
  const theme = useSyncExternalStore(subscribe, () => currentTheme);
  return { theme, resolved: resolveTheme(theme), setTheme };
}
