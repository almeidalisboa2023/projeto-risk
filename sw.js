// PROJETO R.I.S.K. — app instalável e rápido no celular.
// Estratégia: busca sempre a versão nova na internet; a cópia do aparelho só entra sem internet ou se a rede demorar.
// A cada lote novo, a VERSAO muda: o celular baixa o sw.js novo, apaga as cópias antigas e passa a usar só as novas.
const VERSAO = 'risk-v158';
const BASICO = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/abertura.js', 'img/risk-marca.webp', 'img/risk-logo-h.webp', 'img/montserrat-var.woff', 'img/risk-icon-192.png', 'manifest.webmanifest'];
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
  // Sempre tenta a versão NOVA da internet primeiro (assim o que sobe no site aparece na hora).
  // Se a internet falhar ou demorar mais de 4 s, abre a cópia guardada no aparelho.
  e.respondWith(caches.open(VERSAO).then(async (cache) => {
    const nav = req.mode === 'navigate', chave = nav ? './' : req;
    const daRede = fetch(req, { cache: 'no-cache' }).then((r) => guardar(nav ? new Request('./') : req, r));
    const salvo = cache.match(chave, { ignoreSearch: nav });
    const lento = new Promise((ok) => setTimeout(ok, 4000)).then(() => salvo);
    try {
      const r = await Promise.race([daRede, lento]);
      if (r) { e.waitUntil(daRede.catch(() => {})); return r; }
      return await daRede;
    } catch (err) { return (await salvo) || (await cache.match('./')) || Response.error(); }
  }));
});
// O app pede para guardar (sem abrir) os textos das matérias do curso, para a leitura abrir rápido depois
self.addEventListener('message', (e) => {
  const lista = e.data && e.data.tipo === 'pre-carregar' ? e.data.urls : null; if (!lista) return;
  e.waitUntil(caches.open(VERSAO).then(async (cache) => { for (const url of lista) { if (await cache.match(url)) continue; try { const r = await fetch(url); if (r.ok) await cache.put(url, r); } catch (err) { break; } } }));
});
