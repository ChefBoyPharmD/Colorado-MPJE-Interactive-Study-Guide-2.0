const CACHE_NAME = 'co-mpje-study-guide-v2';
// A list of essential files to be pre-cached
const URLS_TO_CACHE = [
  '/',
  '/index.html',
];

// Install event: Pre-cache the app shell
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(URLS_TO_CACHE);
      })
      .then(() => self.skipWaiting())
  );
});

// Activate event: Clean up old caches
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event: Serve from cache, fallback to network, and cache new assets
self.addEventListener('fetch', event => {
  // We only want to cache GET requests
  if (event.request.method !== 'GET') {
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(cache => {
      return cache.match(event.request)
        .then(response => {
          // Cache hit - return the response from cache
          if (response) {
            return response;
          }

          // Not in cache - fetch from the network
          return fetch(event.request).then(
            networkResponse => {
              // Check if we received a valid response to cache
              if (networkResponse && networkResponse.status === 200) {
                 // We can only cache responses of type 'basic' or 'cors'.
                 // Opaque responses (from cross-origin requests without CORS) cannot be inspected and are risky to cache.
                 if (networkResponse.type === 'basic' || networkResponse.type === 'cors') {
                    const responseToCache = networkResponse.clone();
                    cache.put(event.request, responseToCache);
                 }
              }
              return networkResponse;
            }
          ).catch(error => {
            console.error('Fetch failed; user is likely offline.', error);
            // Optionally, return a fallback offline page here
          });
        });
    })
  );
});
