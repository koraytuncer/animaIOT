import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/core/api/queryClient';
import { i18nReady } from '@/core/i18n';
import '@/core/theme/useTheme'; // temayı render öncesi uygula (FOUC engelle)
import './index.css';
import App from './App.tsx';

function renderApp() {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </QueryClientProvider>
    </StrictMode>,
  );
}

// Seçili dilin paketi yüklenmeden render edilirse arayüz bir an yedek dilde görünür.
void i18nReady.then(renderApp, renderApp);
