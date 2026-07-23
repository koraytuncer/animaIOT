import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const repoRoot = path.resolve(__dirname, '../..');

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, '');

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      dedupe: ['react', 'react-dom', '@tanstack/react-query'],
      alias: {
        '@': path.resolve(__dirname, './src'),
        // CJS dist yerine kaynak TS — Vite named export'ları doğru çözer.
        '@repo/types': path.resolve(repoRoot, 'packages/types/src/index.ts'),
        '@repo/http': path.resolve(repoRoot, 'packages/http/src/index.ts'),
        '@repo/ui': path.resolve(repoRoot, 'packages/ui/src/index.ts'),
      },
    },
    server: {
      port: 5174,
      proxy: {
        '/api': env.API_PROXY_TARGET ?? 'http://localhost:3000',
      },
    },
  };
});
