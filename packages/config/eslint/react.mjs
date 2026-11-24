import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

/**
 * React + TypeScript için ortak ESLint (flat) yapılandırması.
 * Web, admin ve paylaşımlı React paketleri aynı kural setini kullanır.
 *
 * @param {object} options
 * @param {string} options.tsconfigRootDir Çağıran paketin kökü (`import.meta.dirname`).
 * @param {string[]} [options.ignores] Ek yok sayılacak yollar.
 * @param {boolean} [options.fastRefresh] Vite uygulamalarında true; kütüphane paketlerinde false.
 */
export function createReactConfig({ tsconfigRootDir, ignores = [], fastRefresh = true }) {
  return defineConfig([
    globalIgnores(['dist', ...ignores]),
    {
      files: ['**/*.{ts,tsx}'],
      extends: [
        js.configs.recommended,
        tseslint.configs.recommended,
        reactHooks.configs.flat.recommended,
        ...(fastRefresh ? [reactRefresh.configs.vite] : []),
      ],
      languageOptions: {
        globals: globals.browser,
        parserOptions: { tsconfigRootDir },
      },
    },
  ]);
}
