import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { LANGUAGE_STORAGE_KEY } from '@/core/i18n/config';

// Testler tr (yedek dil) ile çalışır — jsdom'un navigator.language'ı (en-US) algılanmasın.
window.localStorage.setItem(LANGUAGE_STORAGE_KEY, 'tr');
const { i18nReady } = await import('@/core/i18n');
await i18nReady;

afterEach(() => {
  cleanup();
});
