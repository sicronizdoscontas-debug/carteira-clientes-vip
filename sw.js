// Offline seguro: cacheia SOMENTE arquivos estaticos da pagina.
// Nunca guarda dados de clientes (eles vivem no fragmento # do link / PIN).
const CACHE = 'orbita-v18';
const ARQUIVOS = ['./', 'index.html', 'js/entrada-unica.js', 'css/orbita.css', 'js/orbita.js', 'assets/login-galactico.svg', 'assets/clientes-orbita.svg', 'manifest.json', 'assets/icon.svg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ns => Promise.all(ns.filter(n => n !== CACHE).map(n => caches.delete(n)))));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const estatico = url.origin === self.location.origin && /(\/$|index\.html$|entrada-unica\.js$|orbita\.(css|js)$|(login-galactico|clientes-orbita)\.svg$|manifest\.json$|icon\.svg$)/.test(url.pathname);
  if (!estatico) return;
  e.respondWith(fetch(e.request).then(r => {
    const copia = r.clone();
    caches.open(CACHE).then(c => c.put(e.request, copia));
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
