const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

// Install prompt handling
let deferredPrompt = null;
const installBtn = document.getElementById('install-btn');
if (installBtn) {
  installBtn.style.display = 'none';
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn.style.display = 'inline-block';
  });
  installBtn.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      installBtn.style.display = 'none';
    }
    deferredPrompt = null;
  });
}

// Network status updates (accessibility)
const statusEl = document.getElementById('network-status');
function updateNetworkStatus() {
  const online = navigator.onLine;
  if (statusEl) statusEl.textContent = online ? 'Online' : 'You are offline. Some features may be unavailable.';
}
window.addEventListener('online', updateNetworkStatus);
window.addEventListener('offline', updateNetworkStatus);
updateNetworkStatus();

// Register service worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/service-worker.js')
      .then((reg) => {
        // Listen for updates
        if (reg.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (!newWorker) return;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // Optionally notify user about update.
              // For now, auto-activate on next load.
              console.info('PWA updated. Reload for latest.');
            }
          });
        });
      })
      .catch((err) => console.error('SW registration failed', err));
  });
}
