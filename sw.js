// Always try the network first; use the saved copy only when offline
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(request).then((response) => {
    if (response.ok) { const copy = response.clone(); caches.open('skikda-v1').then((cache) => cache.put(request, copy)); }
    return response;
  }).catch(() => caches.match(request)));
});
