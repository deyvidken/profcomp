/* Guarda a cartilha para uso sem internet. Com internet, busca sempre a versão mais nova. */
const CAIXA = 'trilha-v1', ARQ = ['./', 'index.html', 'css/estilo.css', 'js/ilustracoes.js', 'js/conteudo.js', 'js/cartilha.js', 'js/painel.js', 'fontes/lexend.woff2', 'fontes/atkinson.woff2', 'fontes/atkinson-italico.woff2', 'icone.svg', 'manifesto.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(CAIXA).then(c => c.addAll(ARQ)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const chave = u.origin + u.pathname;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CAIXA).then(x => x.put(chave, c))) } return r }).catch(() => caches.match(chave).then(r => r || caches.match('index.html'))));
});
