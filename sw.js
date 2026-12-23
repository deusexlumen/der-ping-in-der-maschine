// Netz zuerst, Speicher als Rückfall: online immer die aktuelle Fassung, offline die letzte.
const SPEICHER = 'ping-v1';
const KERN = ['./', 'machine.html', 'assets/antworten.json', 'band-i-content/manifest.json', 'band-i-content/spatial.json',
  ...['absurdistan', 'auftakt', 'beobachter', 'eingriff', 'korrektur', 'latte', 'oeffentlicher-versuch', 'quellen', 'schlussbewegung', 'systeme', 'umdrehung'].map((t) => `band-i-content/${t}.json`),
  'assets/index-DSKAlAPU.js', 'assets/index-DrX0bBHS.css', 'assets/antwort.js', 'assets/antwort.css', 'assets/press-DrD7y497.js', 'assets/reading-Do8b_KYo.js', 'assets/resonance-DpQW-IEB.js',
  'assets/source-serif-4-latin-wght-normal-DMe4EKeb.woff2', 'assets/source-serif-4-latin-wght-italic-B-rCj6ir.woff2', 'assets/ibm-plex-mono-latin-400-normal-DMJ8VG8y.woff2',
  'atelier/titel-normal.woff2', 'atelier/titel-italic.woff2', 'atelier/grain.png', ...Array.from({ length: 11 }, (_, i) => `atelier/${i}.webp`)];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(SPEICHER).then((c) => c.addAll(KERN))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('ping-') && n !== SPEICHER).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('.mp4') || e.request.headers.has('range')) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.status === 200) { const k = r.clone(); e.waitUntil(caches.open(SPEICHER).then((c) => c.put(e.request, k))); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
});
