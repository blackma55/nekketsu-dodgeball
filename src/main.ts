import './style.css';
import { AppController } from './ui/appController.ts';

function boot(): void {
  const win = window as unknown as { __nekketsuBooted?: boolean };
  if (win.__nekketsuBooted) return;
  win.__nekketsuBooted = true;
  new AppController();

  // Register PWA Service Worker only when served over HTTP/HTTPS (never on file:// or standalone html)
  const isStandalone = !!document.querySelector('meta[name="nekketsu-standalone"]');
  if (
    !isStandalone &&
    (location.protocol === 'https:' || location.protocol === 'http:') &&
    'serviceWorker' in navigator
  ) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
