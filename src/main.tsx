import { createRoot } from 'react-dom/client';
import { HashRouter, Route, Routes } from 'react-router-dom';
import App from './App.tsx';
import { AppErrorBoundary } from './components/AppErrorBoundary.tsx';
import { LanguageProvider } from './i18n/LanguageContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <HashRouter>
      <LanguageProvider>
        <Routes>
          <Route path="*" element={<App />} />
        </Routes>
      </LanguageProvider>
    </HashRouter>
  </AppErrorBoundary>
);
