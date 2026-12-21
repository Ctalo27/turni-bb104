/* Service worker · Turni */
const CACHE = 'turni-v32';
const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './turno-lavoro.png',
  './turno-riposo.png',
  './css/aggiunte.css',
  './css/base.css',
  './css/calendario.css',
  './css/consigli.css',
  './css/finestre.css',
  './css/oggi.css',
  './js/app/eventi.js',
  './js/app/main.js',
  './js/app/novita.js',
  './js/app/pwa.js',
  './js/app/tastiera.js',
  './js/app/vita.js',
  './js/azioni/editor-orario.js',
  './js/azioni/modifiche.js',
  './js/azioni/navigazione.js',
  './js/azioni/scheda-giorno.js',
  './js/azioni/spostamento.js',
  './js/azioni/tocco-giorno.js',
  './js/config/turnazioni.js',
  './js/core/archivio.js',
  './js/core/consigli.js',
  './js/core/date.js',
  './js/core/festivita.js',
  './js/core/messaggio.js',
  './js/core/orari.js',
  './js/core/regole-switch.js',
  './js/core/riposi.js',
  './js/core/turni.js',
  './js/ui/avvisi.js',
  './js/ui/disegna.js',
  './js/ui/dom.js',
  './js/ui/finestra-giorno.js',
  './js/ui/html-calendario.js',
  './js/ui/menu-turnazione.js',
  './js/ui/mesi-passati.js',
  './js/ui/messaggio-switch.js',
  './js/ui/stato.js',
  './js/ui/tema.js',
  './js/ui/vista-calendario.js',
  './js/ui/vista-consigli.js',
  './js/ui/vista-mese.js',
  './js/ui/vista-oggi.js',
  './js/ui/vista-riepilogo.js',
];

self.addEventListener('install', e => {
  // tutto o niente: con un file mancante resta la versione di prima
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(PRECACHE.map(u => new Request(u, { cache: 'reload' }))))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(async ks => {
        const vecchie = ks.filter(k => k !== CACHE);
        await Promise.all(vecchie.map(k => caches.delete(k)));
        await self.clients.claim();
        // aggiornamento, non prima installazione: le app aperte si ricaricano sulla versione nuova.
        // Senza attendere: la ricarica aspetta che questa attivazione sia finita.
        if (vecchie.length) {
          self.clients.matchAll({ type: 'window' }).then(aperte => aperte.forEach(c => c.navigate(c.url).catch(() => {})));
        }
      })
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // documento: cache-first + aggiornamento in background (l'app funziona offline,
  // la versione nuova arriva al riavvio successivo)
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match('./index.html');
      const net = fetch(req).then(res => {
        if (res && res.ok) cache.put('./index.html', res.clone());
        return res;
      }).catch(() => null);
      if (cached) return cached;
      const res = await net;
      return res || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
    })());
    return;
  }

  // asset propri: cache-first con riempimento; nessuna dipendenza da CDN esterne
  const cacheable = url.origin === location.origin;
  if (!cacheable) return;

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(req);
    if (cached) return cached;
    try {
      const res = await fetch(req);
      if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
      return res;
    } catch (err) {
      return new Response('', { status: 504 });
    }
  })());
});
