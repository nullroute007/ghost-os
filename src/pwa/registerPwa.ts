export function registerGhostPwa() {
  if (!('serviceWorker' in navigator)) return;
  const swCode = `
    const CACHE = 'ghost-os-v4-cache';
    self.addEventListener('install', (e) => {
      e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./'])));
    });
    self.addEventListener('fetch', (e) => {
      e.respondWith(caches.match(e.request).then((res) => res || fetch(e.request)));
    });
  `;
  const blob = new Blob([swCode], { type: 'application/javascript' });
  const url = URL.createObjectURL(blob);
  navigator.serviceWorker.register(url).catch(() => {});
}
