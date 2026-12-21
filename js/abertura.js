// Abertura do app: logo do Projeto R.I.S.K. Concursos com barra de carregamento; some sozinha quando o app abre.
// (Arquivo separado porque a política de segurança do site bloqueia scripts escritos dentro do HTML.)
(function () {
  var el = document.getElementById('intro'); if (!el) return;
  // Barra fina de carregamento (0 a 100%) logo abaixo da logo
  var barra = document.createElement('div'); barra.className = 'intro-carga';
  barra.innerHTML = '<div class="intro-trilho"><i></i></div><span>0%</span>';
  el.querySelector('.intro-palco').appendChild(barra);
  var faixa = barra.querySelector('i'), txt = barra.querySelector('span'), pct = 0, alvo = 0, t0c = Date.now();
  var mostra = function (p) { pct = p; faixa.style.width = p + '%'; txt.textContent = Math.floor(p) + '%'; };
  // Etapas reais: página baixada (20%), app iniciado (45%), dados da conta (70%), tela montada (100%)
  var etapa = function (p) { if (p > alvo) alvo = p; };
  etapa(20);
  window.addEventListener('load', function () { etapa(45); });
  var anda = setInterval(function () {
    var teto = alvo >= 100 ? 100 : Math.min(95, alvo + Math.min(25, (Date.now() - t0c) / 400)); // avança devagar até a próxima etapa
    var prox = pct + Math.max(alvo >= 100 ? 2.5 : 0.6, (teto - pct) * 0.12);
    mostra(Math.min(teto, prox));
    if (pct >= 100) clearInterval(anda);
  }, 50);
  var calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saindo = false;
  var fim = function () { // completa a barra até 100% (animada) e só então some
    if (!el.isConnected || saindo) return; saindo = true; etapa(100);
    var espera = setInterval(function () { if (pct >= 100) { clearInterval(espera); setTimeout(function () { el.classList.add('sai'); setTimeout(function () { el.remove(); }, 600); }, 350); } }, 50);
  };
  // A abertura fica na tela até o app terminar de carregar (mínimo de 1,2 s, máximo de 12 s), com barra de 0 a 100%, para não aparecer tela de "carregando"
  // O #app vem depois deste script no HTML: procura-o na hora de conferir
  var pronto = false, minimo = false, appEl = function () { return document.getElementById('app'); };
  var tenta = function () { if (pronto && minimo) fim(); };
  // pronto = a tela de verdade apareceu (login, vitrine ou o painel já preenchido, sem o "carregando")
  var ok = function () { var app = appEl(); if (!app) return false; return app.querySelector('.login, .pub') || (app.querySelector('#pagina') && !app.querySelector('#pagina > .loading') && app.querySelector('#pagina').children.length); };
  if (window.MutationObserver) new MutationObserver(function (m, o) { var app = appEl(); if (app && app.querySelector('#pagina, .login, .pub')) etapa(70); if (ok()) { pronto = true; o.disconnect(); tenta(); } }).observe(document.documentElement, { childList: true, subtree: true });
  else pronto = true;
  setTimeout(function () { minimo = true; tenta(); }, calmo ? 200 : 1200);
  setTimeout(fim, 12000); // nunca prende o aluno na abertura
  el.addEventListener('click', fim); // um toque pula a abertura
})();
