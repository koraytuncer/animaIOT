import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const repoRoot = path.resolve(__dirname, '../..');

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, '');
  // Simülatör ekranı yalnızca dev sunucusunda ya da açıkça istenirse derlemeye girer.
  const simulatorEnabled = mode !== 'production' || env.VITE_ENABLE_SIMULATOR === 'true';

  return {
    plugins: [react(), tailwindcss()],
    define: {
      // Derleme zamanı sabiti: false olduğunda simülatör kodu paketten tamamen elenir.
      __SIMULATOR_ENABLED__: JSON.stringify(simulatorEnabled),
    },
    resolve: {
      dedupe: ['react', 'react-dom', '@tanstack/react-query'],
      alias: {
        '@': path.resolve(__dirname, './src'),
        // CJS dist yerine kaynak TS — Vite named export'ları doğru çözer.
        '@repo/types': path.resolve(repoRoot, 'packages/types/src/index.ts'),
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
