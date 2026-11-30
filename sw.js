// PROJETO R.I.S.K. — app instalável e rápido no celular.
// Estratégia: abre na hora com a cópia guardada no aparelho e atualiza essa cópia em segundo plano.
// A cada lote novo, a VERSAO muda: o celular baixa o sw.js novo, apaga as cópias antigas e passa a usar só as novas.
const VERSAO = 'risk-v55';
const BASICO = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/abertura.js', 'img/logo-3d-bulbo.webp', 'img/logo-3d.webp', 'img/icon-192.png'];
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(VERSAO).then((c) => Promise.all(BASICO.map((u) => c.add(u).catch(() => {})))));
});
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k)))).then(() => self.clients.claim())
));
const guardar = (req, res) => { if (res && res.ok && res.type === 'basic') { const c = res.clone(); caches.open(VERSAO).then((k) => k.put(req, c)).catch(() => {}); } return res; };
self.addEventListener('fetch', (e) => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin) return; // Supabase e outros sites: sempre direto da internet
  if (u.pathname.endsWith('/sw.js')) return;
  e.respondWith(caches.open(VERSAO).then(async (cache) => {
    const chave = req.mode === 'navigate' ? './' : req;
    const salvo = await cache.match(chave, { ignoreSearch: req.mode === 'navigate' });
    const daRede = fetch(req).then((r) => guardar(req.mode === 'navigate' ? new Request('./') : req, r));
    if (salvo) { e.waitUntil(daRede.catch(() => {})); return salvo; } // abre na hora; atualiza em segundo plano
    return daRede.catch(() => cache.match('./'));
  }));
});
// O app pede para guardar (sem abrir) os textos das matérias do curso, para a leitura abrir rápido depois
self.addEventListener('message', (e) => {
  const lista = e.data && e.data.tipo === 'pre-carregar' ? e.data.urls : null; if (!lista) return;
  e.waitUntil(caches.open(VERSAO).then(async (cache) => { for (const url of lista) { if (await cache.match(url)) continue; try { const r = await fetch(url); if (r.ok) await cache.put(url, r); } catch (err) { break; } } }));
});
