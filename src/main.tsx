import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  // Con registerType "autoUpdate", cuando hay una versión nueva la app se
  // recarga sola. El navegador solo la busca al abrir la app desde cero, así
  // que también la buscamos al volver a la app y cada hora. Un entrenamiento
  // en curso no se pierde: se guarda en el dispositivo.
  registerSW({
    immediate: true,
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      const check = () => {
        if (navigator.onLine) registration.update().catch(() => {});
      };
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') check();
      });
      window.setInterval(check, 60 * 60 * 1000);
    }
  });
}

createRoot(document.getElementById('root')!).render(<App />);
