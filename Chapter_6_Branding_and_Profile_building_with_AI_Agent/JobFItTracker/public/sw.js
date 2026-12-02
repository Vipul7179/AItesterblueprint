// Minimal pass-through Service Worker for PWA installability.
// Intentionally does NOT cache private user data, Supabase API calls, or HTML responses.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", () => {
  // Network-only pass-through: avoids stale job application data and insecure caching.
});
