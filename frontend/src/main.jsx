import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

// Auto-reload if a new deployment invalidated a lazy-loaded JS chunk
window.addEventListener('vite:preloadError', () => {
  window.location.reload();
});

// Clear any stale Service Workers from previous installs so users get the latest UI automatically
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((registrations) => {
    for (const reg of registrations) {
      reg.unregister().then((unregistered) => {
        if (unregistered && !sessionStorage.getItem('sw_cleaned_once')) {
          sessionStorage.setItem('sw_cleaned_once', '1');
          window.location.reload();
        }
      });
    }
  }).catch(() => {});
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
