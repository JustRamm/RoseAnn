import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './responsive.css'
import App from './App.jsx'
import { playClickSound } from './utils/audio'

// Auto-reload on deployment chunk mismatch
window.addEventListener('vite:preloadError', (event) => {
  console.warn('New deployment detected (vite:preloadError). Reloading page...', event);
  window.location.reload();
});

// Global click event listener for tactile audio feedback
document.addEventListener('click', (e) => {
  const target = e.target.closest('button, a, .selection-card, .btn, [role="button"], input[type="submit"], input[type="button"]');
  if (target) {
    if (target.disabled || target.classList.contains('disabled') || target.getAttribute('aria-disabled') === 'true') {
      return;
    }
    playClickSound();
  }
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Register Service Worker for PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((reg) => {
        console.log('Service Worker registered successfully:', reg.scope);
        
        reg.onupdatefound = () => {
          const installingWorker = reg.installing;
          if (installingWorker) {
            installingWorker.onstatechange = () => {
              if (installingWorker.state === 'installed') {
                if (navigator.serviceWorker.controller) {
                  console.log('New app updates found. Reloading client view.');
                  window.location.reload();
                } else {
                  console.log('App successfully cached for offline exploration.');
                }
              }
            };
          }
        };
      })
      .catch((err) => {
        console.warn('Service Worker registration failed:', err);
      });
  });
}


