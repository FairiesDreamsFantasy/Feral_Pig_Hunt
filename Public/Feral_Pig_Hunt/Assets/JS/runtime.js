/**
 * Feral Pig Hunt - Client-side runtime initializers & Service Worker Registration
 * Version: 0.7 (2026-12-05)
 */
(function () {
  console.log('[Feral Pig Hunt] Initializing client-side arcade engine runtime v0.7.');
  if ('serviceWorker' in navigator && (window.isSecureContext || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker
        .register('./SW.js')
        .catch(function () {
          return navigator.serviceWorker.register('./Sw.js');
        })
        .then(function (registration) {
          if (registration) {
            console.log('[ServiceWorker] Registration successful with scope:', registration.scope);
          }
        })
        .catch(function () {
          // Gracefully handle preview sandboxes or insecure contexts
        });
    });
  }
  window.addEventListener(
    'keydown',
    function (e) {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        if (document.activeElement && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
          e.preventDefault();
        }
      }
    },
    { passive: false }
  );
})();
