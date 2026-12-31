import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app/App';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { registerOffline } from '@/offline/registerOffline';
import { watchInstalling } from '@/offline/useInstall';
import '@/shared/tokens.css';
import '@/shared/global.css';

const root = document.getElementById('root');

if (root === null) {
  throw new Error('index.html must contain an element with the id "root".');
}

createRoot(root).render(
  <StrictMode>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </StrictMode>,
);

registerOffline();
watchInstalling();
