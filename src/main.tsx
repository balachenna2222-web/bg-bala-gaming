import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

if (typeof window !== 'undefined') {
  const isElectron = Boolean(
    (window as unknown as { electronAPI?: { isElectron?: boolean } }).electronAPI?.isElectron
  );
  if (!isElectron) {
    registerSW({ immediate: true });
  }
}

createRoot(document.getElementById('root')!).render(<App />);
