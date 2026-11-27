import path from 'path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      // CJS dist yerine kaynak TS — web/admin Vite yapılandırmasıyla aynı.
      '@repo/types': path.resolve(import.meta.dirname, '../types/src/index.ts'),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
