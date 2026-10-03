const CACHE_NAME = 'roseann-cache-v4';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/brand/O.png',
  '/brand/roseann_pwa_icon.png'
];

// Install Event - Pre-cache basic shells
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

// Activate Event - Clean all old caches
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event - Network-first for scripts and navigations
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);

  // Bypass cache for Supabase / API requests (Always Network Only)
  if (url.hostname.includes('supabase.co') || url.pathname.includes('/api/')) {
    e.respondWith(
      fetch(e.request).catch(() => {
        return new Response(JSON.stringify({ error: 'offline', message: 'Offline. Database connection unavailable.' }), {
          headers: { 'Content-Type': 'application/json' }
        });
      })
    );
    return;
  }

  // Only handle HTTP/HTTPS protocols
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return;
  }

  // Network-First for JS chunks and page navigation to prevent stale deployment mismatches
  if (e.request.mode === 'navigate' || url.pathname.endsWith('.js') || url.pathname.includes('/assets/')) {
    e.respondWith(
      fetch(e.request).catch(() => {
        return caches.match(e.request).then((cached) => cached || (e.request.mode === 'navigate' ? caches.match('/index.html') : null));
      })
    );
    return;
  }

  // Stale-While-Revalidate for static images and styles
  e.respondWith(
    caches.match(e.request).then((cachedResponse) => {
      const fetchPromise = fetch(e.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && e.request.method === 'GET') {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(e.request, responseToCache);
          });
        }
        return networkResponse;
      }).catch(() => null);

      return cachedResponse || fetchPromise;
    })
  );
});

// Push Event - Receive background push notifications for order milestones and new releases
self.addEventListener('push', (event) => {
  let payload = {
    title: 'Roseann Luxury Atelier',
    message: 'New craftsmanship milestone update from the workshop.',
    icon: '/brand/roseann_pwa_icon.png',
    badge: '/brand/O.png',
    link: '/profile?tab=orders'
  };

  if (event.data) {
    try {
      payload = { ...payload, ...event.data.json() };
    } catch {
      payload.message = event.data.text();
    }
  }

  const options = {
    body: payload.message || payload.body,
    icon: payload.icon || '/brand/roseann_pwa_icon.png',
    badge: payload.badge || '/brand/O.png',
    vibrate: [120, 60, 120],
    data: {
      url: payload.link || payload.url || '/profile?tab=orders'
    }
  };

  event.waitUntil(
    self.registration.showNotification(payload.title, options)
  );
});

// Handle Notification Clicks - Navigate/Focus the App
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const urlToOpen = event.notification.data ? event.notification.data.url : '/';
  
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // Focus existing tab if open
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if (client.url.includes(urlToOpen) && 'focus' in client) {
          return client.focus();
        }
      }
      // Or open a new tab
      if (self.clients.openWindow) {
        return self.clients.openWindow(urlToOpen);
      }
    })
  );
});

