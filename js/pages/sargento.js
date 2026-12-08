// Sargento R.I.S.K.: treino em áudio. O aluno ouve a questão, responde e ouve a correção falada, num tom firme, para fixar o conteúdo.
// A voz vem do próprio aparelho (speechSynthesis): funciona com todas as questões do app, sem arquivos de áudio e sem custo.
import { esc } from '../util.js';
import { MATERIAS_TODAS, comConteudos, comEdicoes, chaveQ, carregarMateria, carregarTodas } from '../leitura/index.js';
import { PROF_IDS } from '../leitura/prof/meta.js';
import { registrar } from '../questao.js';

const LETRA = 'ABCDE';
const CFG_KEY = 'risk-sargento-cfg', ERR_KEY = 'risk-sargento-erros';
const lerCfg = () => { try { return { tom: 'pesado', vel: 1, pausa: 8, livre: false, voz: '', ordem: 'mix', modo: '', ...JSON.parse(localStorage.getItem(CFG_KEY) || '{}') }; } catch { return { tom: 'pesado', vel: 1, pausa: 8, livre: false, voz: '', ordem: 'mix', modo: '' }; } };
const gravaCfg = (c) => { try { localStorage.setItem(CFG_KEY, JSON.stringify(c)); } catch {} };
const lerErros = () => { try { return new Set(JSON.parse(localStorage.getItem(ERR_KEY) || '[]')); } catch { return new Set(); } };
const gravaErros = (s) => { try { localStorage.setItem(ERR_KEY, JSON.stringify([...s].slice(-800))); } catch {} };
const hash = (t) => { let h = 5381; for (const c of String(t)) h = (Math.imul(h, 33) + c.codePointAt(0)) >>> 0; return h; };
const um = (l, n) => l[((n >>> 0) % l.length + l.length) % l.length];

// ---------- texto para fala ----------
const ORD_M = ['', 'primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto', 'sétimo', 'oitavo', 'nono'];
const ORD_F = ['', 'primeira', 'segunda', 'terceira', 'quarta', 'quinta', 'sexta', 'sétima', 'oitava', 'nona'];
export const tiraHtml = (t) => String(t ?? '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\*\*|__|`/g, '').replace(/\s+/g, ' ').trim();
export function falaTxt(t) {
  return tiraHtml(t)
    .replace(/[\u{1F300}-\u{1FAFF}☀-➿⭐️]/gu, ' ')
    .replace(/\bSV\s*(\d+)/g, 'Súmula Vinculante $1')
    .replace(/\barts\.\s*/gi, 'artigos ').replace(/\bart\.\s*/gi, 'artigo ')
    .replace(/§§\s*/g, 'parágrafos ').replace(/§\s*/g, 'parágrafo ')
    .replace(/\binc\.\s*/gi, 'inciso ').replace(/\bparág\.\s*/gi, 'parágrafo ')
    .replace(/\b(\d)\s*º/g, (_, n) => ORD_M[+n] || n).replace(/\b(\d)\s*ª/g, (_, n) => ORD_F[+n] || n).replace(/(\d+)\s*[ºª]/g, '$1')
    .replace(/\b(\d{1,3}(?:\.\d{3})*)\/(\d{4})\b/g, '$1 de $2')
    .replace(/R\$\s*([\d.,]+)/g, '$1 reais')
    .replace(/(\d)\s*%/g, '$1 por cento')
    .replace(/≠/g, ' diferente de ').replace(/≥/g, ' maior ou igual a ').replace(/≤/g, ' menor ou igual a ').replace(/→/g, ', ').replace(/×/g, ' versus ').replace(/ = /g, ' igual a ').replace(/\s[–—-]\s/g, ', ')
    .replace(/\be\/ou\b/gi, 'e ou').replace(/\s*\/\s*/g, ' barra ').replace(/[()]/g, ', ').replace(/\s+,/g, ',').replace(/,\s*,/g, ',').replace(/,\s*\./g, '.')
    .replace(/\s+/g, ' ').trim();
}
const ABREV = /\b(art|arts|inc|al|cf|ex|obs|v|vs|dr|sr|sra|prof|etc|nº|p|pp|ss|cap|par)\.\s/gi;
// Quebra o texto em frases curtas (o celular corta falas longas)
export function frases(t) {
  const s = tiraHtml(t).replace(ABREV, (m) => m.slice(0, -1) + '\u0002');
  let ps = s.split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ"“(\d])/).map((x) => x.replace(/\u0002/g, ' ').trim()).filter(Boolean);
  const out = [];
  for (const p of ps) {
    if (p.length <= 230) { out.push(p); continue; }
    let atual = '';
    for (const pedaco of p.split(/(?<=[,;:])\s+/)) { if ((atual + ' ' + pedaco).length > 200 && atual) { out.push(atual.trim()); atual = pedaco; } else atual += ' ' + pedaco; }
    if (atual.trim()) out.push(atual.trim());
  }
  const junta = [];
  for (const p of out) { if (junta.length && junta[junta.length - 1].length < 22) junta[junta.length - 1] += ' ' + p; else junta.push(p); }
  return junta;
}

// ---------- roteiros ----------
const F = (t, e = false) => ({ t, e });
export function roteiroPergunta(q) {
  const r = [];
  if (q.alts) {
    frases(q.p).forEach((t) => r.push(F(t)));
    q.alts.forEach((a, i) => frases(`Letra ${LETRA[i]}. ${tiraHtml(a)}`).forEach((t) => r.push(F(t))));
  } else { frases(q.p).forEach((t) => r.push(F(t))); r.push(F('Certo ou errado?', true)); }
  return r;
}
const ABRE_ERRO = ['ERROU, recruta! Isso aqui cai em prova. Presta atenção.', 'Errou! Não foi dessa vez. Escuta com atenção, que a banca cobra isso de novo.', 'Errado! E é por isso que a gente treina. Foco agora.', 'Errou! Sem choro. Escuta a correção e grava.'];
const ABRE_OK = ['Acertou! Mas não relaxa. Agora grava o porquê.', 'Isso! Mandou bem. Só que acertar no chute não vale: escuta o motivo.', 'Certo! Agora garante que foi por conhecimento.', 'Acertou. A prova não perdoa, então vamos fixar.'];
const ABRE_SEM = ['Tempo esgotado! Na prova, branco é ponto perdido. Escuta a resposta.', 'Sem resposta? Na prova isso custa caro. Escuta a correção.'];
const FECHA = ['Grava isso. Próxima, sem moleza.', 'Fixou? Então bora pra próxima.', 'Isso aí é ponto garantido. Próxima.', 'Repete isso mentalmente. Próxima questão.'];
export function roteiroCorrecao(q, ok, marcada, tom = 'pesado') {
  const pesado = tom === 'pesado', h = hash(q.p), r = [];
  const sem = marcada === null || marcada === undefined;
  if (pesado) r.push(F(sem ? um(ABRE_SEM, h) : ok ? um(ABRE_OK, h) : um(ABRE_ERRO, h), true));
  else r.push(F(sem ? 'Tempo esgotado.' : ok ? 'Você acertou.' : 'Você errou.'));
  if (q.alts) r.push(F(`A resposta correta é a letra ${LETRA[q.r]}: ${tiraHtml(q.alts[q.r])}.`, true));
  else r.push(F(q.c ? 'O item está CERTO.' : 'O item está ERRADO.', true));
  const x = tiraHtml(q.x).replace(/^Item (certo|errado)\.\s*/i, '');
  frases(x).forEach((t) => r.push(F(t)));
  (q.v || []).slice(0, 3).forEach((t) => { const s = tiraHtml(t); if (s.length > 14) r.push(...frases(s).map((y) => F(y))); });
  if (q.pg) r.push(F(pesado ? 'Atenção à pegadinha!' : 'Pegadinha.', true), ...frases(q.pg).map((y) => F(y)));
  const b = tiraHtml((q.b || [])[0] || '');
  if (b) { r.push(F(pesado ? 'Grava isso:' : 'Para levar para a prova:', true), ...frases(b).map((y) => F(y, pesado))); if (pesado) r.push(F('Repete comigo:'), ...frases(b).map((y) => F(y, true))); }
  if (pesado) r.push(F(um(FECHA, h >>> 3)));
  return r;
}

// ---------- voz ----------
let VOZES = [];
const carregaVozes = () => { VOZES = (window.speechSynthesis?.getVoices?.() || []).filter((v) => /^pt/i.test(v.lang)); return VOZES; };
const melhorVoz = (nome) => {
  const l = carregaVozes(); if (!l.length) return null;
  return l.find((v) => v.name === nome) || l.find((v) => /pt[-_]BR/i.test(v.lang) && /felipe|daniel|ricardo|luciano|male|masc|google/i.test(v.name)) || l.find((v) => /pt[-_]BR/i.test(v.lang)) || l[0];
};
let fala = { id: 0, uts: [] };
function pararFala() { fala.id++; try { window.speechSynthesis?.cancel(); } catch {} }
// Fala a lista de frases, uma por vez. Retorna uma promessa que resolve no fim (ou quando interrompida).
function falar(lista, i0, cfg, aoFrase) {
  return new Promise((resolve) => {
    const sy = window.speechSynthesis; if (!sy) return resolve('sem-voz');
    pararFala(); const meu = ++fala.id; const voz = melhorVoz(cfg.voz);
    const passo = (i) => {
      if (meu !== fala.id) return resolve('parou');
      if (i >= lista.length) return resolve('fim');
      aoFrase?.(i);
      const f = lista[i], u = new SpeechSynthesisUtterance(falaTxt(f.t));
      u.lang = voz?.lang || 'pt-BR'; if (voz) u.voice = voz;
      const base = cfg.tom === 'pesado' ? 1.04 : 1;
      u.rate = Math.max(0.6, Math.min(2, base * cfg.vel * (f.e ? 0.94 : 1)));
      u.pitch = cfg.tom === 'pesado' ? (f.e ? 0.55 : 0.75) : 1; u.volume = 1;
      u.onend = () => passo(i + 1); u.onerror = (e) => { if (e.error === 'interrupted' || e.error === 'canceled') return; passo(i + 1); };
      fala.uts = [u]; sy.speak(u);
    };
    passo(i0);
  });
}

// ---------- página ----------
export async function render(el) {
  const cfg = lerCfg();
  if (!('speechSynthesis' in window)) { el.innerHTML = '<div class="card"><h3>Sem voz neste aparelho</h3><p class="muted">O navegador não tem síntese de voz. Abra o app no Chrome, Safari ou Edge atualizados.</p></div>'; return; }
  const mats = comEdicoes(comConteudos(MATERIAS_TODAS)).filter((m) => PROF_IDS.includes(m.id) || (m.assuntos || []).some((a) => (a.quiz || []).length));
  const salvo = lerErros();
  el.innerHTML = `<div class="sg-wrap">
    <div class="card sg-cfg"><div class="mono up">Treino em áudio</div><h2 style="margin:4px 0 4px">🎖 Sargento R.I.S.K.</h2>
      <p class="muted" style="margin:0 0 12px">Você ouve a questão, responde, e o Sargento corrige em voz alta, sem enrolação, repetindo o bizu para você gravar. Serve para as questões de todas as matérias. Use fone de ouvido.</p>
      <div class="sg-grade">
        <label>Matéria<select id="sgM"><option value="">Escolha a matéria</option>${mats.map((m) => `<option value="${m.id}">${esc(m.ico || '')} ${esc(m.nome)}</option>`).join('')}<option value="__todas">Todas as matérias</option></select></label>
        <label>Assunto<select id="sgA" disabled><option value="">Todos os assuntos</option></select></label>
        <label>Tipo<select id="sgT"><option value="">Certo/Errado e múltipla escolha</option><option value="ce">Só certo ou errado</option><option value="me">Só múltipla escolha</option></select></label>
        <label>Ordem<select id="sgO"><option value="mix">Embaralhada</option><option value="seq">Em sequência</option></select></label>
        <label>Tom da voz<select id="sgTom"><option value="pesado">Pesado (firme, repete o bizu)</option><option value="normal">Normal</option></select></label>
        <label>Voz<select id="sgV"></select></label>
        <label>Velocidade <b id="sgVelT"></b><input type="range" id="sgVel" min="0.7" max="1.6" step="0.05"></label>
        <label>Tempo para pensar <b id="sgPaT"></b><input type="range" id="sgPa" min="3" max="20" step="1"></label>
      </div>
      <label class="sg-chk"><input type="checkbox" id="sgLivre"> <span><b>Modo mãos livres</b>: lê a questão, espera o tempo de pensar, corrige em voz alta e passa para a próxima, sozinho. Bom para ouvir andando ou dirigindo.</span></label>
      <label class="sg-chk"><input type="checkbox" id="sgErr"> <span>Só as que eu errei no Sargento <b>(${salvo.size})</b></span></label>
      <div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap"><button class="btn" id="sgIr">▶ Começar o treino</button><button class="btn sec" id="sgTesta">🔊 Testar a voz</button><span class="muted" id="sgInfo"></span></div>
    </div>
    <div id="sgArea"></div></div>`;
  const $ = (s) => el.querySelector(s), area = $('#sgArea');
  const selM = $('#sgM'), selA = $('#sgA'), selV = $('#sgV');
  $('#sgT').value = cfg.modo; $('#sgO').value = cfg.ordem; $('#sgTom').value = cfg.tom; $('#sgVel').value = cfg.vel; $('#sgPa').value = cfg.pausa; $('#sgLivre').checked = cfg.livre;
  const rotulo = () => { $('#sgVelT').textContent = Number($('#sgVel').value).toFixed(2).replace('.', ',') + '×'; $('#sgPaT').textContent = $('#sgPa').value + ' s'; };
  const lerForm = () => { Object.assign(cfg, { modo: $('#sgT').value, ordem: $('#sgO').value, tom: $('#sgTom').value, vel: Number($('#sgVel').value), pausa: Number($('#sgPa').value), livre: $('#sgLivre').checked, voz: selV.value }); gravaCfg(cfg); };
  const vozes = () => { const l = carregaVozes(); selV.innerHTML = l.length ? l.map((v) => `<option value="${esc(v.name)}">${esc(v.name)} (${esc(v.lang)})</option>`).join('') : '<option value="">Voz padrão do aparelho</option>'; if (cfg.voz && l.some((v) => v.name === cfg.voz)) selV.value = cfg.voz; else if (l.length) selV.value = melhorVoz('')?.name || ''; };
  vozes(); window.speechSynthesis.onvoiceschanged = vozes; rotulo();
  el.querySelectorAll('select,input').forEach((n) => n.addEventListener('change', () => { lerForm(); rotulo(); }));
  $('#sgVel').addEventListener('input', rotulo); $('#sgPa').addEventListener('input', rotulo);
  $('#sgTesta').onclick = () => { lerForm(); falar([F('Sargento R.I.S.K. na escuta.', true), F('Atenção, recruta. Você vai ouvir a questão, responder, e eu corrijo na hora.')], 0, cfg); };
  selM.onchange = () => {
    const m = mats.find((x) => x.id === selM.value);
    selA.disabled = !m; selA.innerHTML = '<option value="">Todos os assuntos</option>' + (m ? (m.assuntos || []).map((a) => `<option value="${a.id}">${esc(a.titulo)}</option>`).join('') : '');
  };
  window.addEventListener('hashchange', () => { pararFala(); }, { once: true });

  $('#sgIr').onclick = async () => {
    lerForm();
    if (!selM.value) { $('#sgInfo').textContent = 'Escolha a matéria.'; return; }
    $('#sgInfo').innerHTML = '<span class="spin"></span> Preparando as questões…';
    if (selM.value === '__todas') await carregarTodas(); else await carregarMateria(selM.value).catch(() => null);
    const todas = comEdicoes(comConteudos(MATERIAS_TODAS)), erros = lerErros(), vistos = new Set(), fila = [];
    for (const m of todas) {
      if (selM.value !== '__todas' && m.id !== selM.value) continue;
      for (const a of m.assuntos || []) {
        if (selA.value && a.id !== selA.value) continue;
        for (const q of a.quiz || []) {
          if (!q?.p || q.p.length > 650) continue; // textos-base longos pedem leitura na tela
          if (cfg.modo === 'ce' && q.alts) continue; if (cfg.modo === 'me' && !q.alts) continue;
          const id = `${m.id}/${a.id}/${chaveQ(q.p)}`; if (vistos.has(id)) continue; vistos.add(id);
          if ($('#sgErr').checked && !erros.has(id)) continue;
          fila.push({ id, m, a, q });
        }
      }
    }
    if (!fila.length) { $('#sgInfo').textContent = 'Nenhuma questão com esses filtros.'; return; }
    if (cfg.ordem === 'mix') for (let i = fila.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [fila[i], fila[j]] = [fila[j], fila[i]]; }
    $('#sgInfo').textContent = `${fila.length} questões na fila.`;
    treino(area, fila, cfg);
    area.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
}

function treino(area, fila, cfg) {
  let i = 0, fase = 'pergunta', marcada = null, ok = false, acertos = 0, feitas = 0, roteiro = [], pos = 0, tocando = false, tempo = null, token = 0, trava = null;
  const erros = lerErros();
  const hist = new Map();
  const wake = async () => { try { trava = await navigator.wakeLock?.request('screen'); } catch {} };
  const solta = () => { try { trava?.release(); } catch {} trava = null; };
  const fim = () => { token++; pararFala(); clearInterval(tempo); solta(); };
  window.addEventListener('hashchange', fim, { once: true });

  const item = () => fila[i];
  const desenha = () => {
    const { m, a, q } = item(), ce = !q.alts;
    const alts = ce ? [['C', 'CERTO'], ['E', 'ERRADO']] : q.alts.map((t, k) => [LETRA[k], t]);
    const cert = (k) => (ce ? (k === 0) === !!q.c : k === q.r);
    const marc = (k) => marcada === k;
    area.innerHTML = `<div class="sg-card">
      <div class="sg-topo"><div class="sg-av">🎖</div><div><b>SARGENTO R.I.S.K.</b><small>${esc(m.nome)} · ${esc(a.titulo)}</small></div><span class="sg-n">Questão ${i + 1} de ${fila.length}</span><div class="sg-bar"><i style="width:${Math.round((i / fila.length) * 100)}%"></i></div></div>
      <div class="sg-corpo">
        <p class="sg-enun">${esc(tiraHtml(q.p))}</p>
        <div class="sg-alts ${ce ? 'ce' : ''}">${alts.map(([l, t], k) => `<button class="sg-alt ${fase === 'gabarito' ? (cert(k) ? 'ok' : marc(k) ? 'no' : '') : ''}" data-k="${k}" ${fase === 'gabarito' ? 'disabled' : ''}><b>${l}</b><span>${esc(tiraHtml(t))}</span><em>${fase === 'gabarito' ? (cert(k) ? '✓' : marc(k) ? '✕' : '') : ''}</em></button>`).join('')}</div>
        <div class="sg-play"><button class="sg-pp" id="sgPP" aria-label="Tocar ou pausar">${tocando ? '❚❚' : '▶'}</button>
          <div class="sg-pi"><small>${fase === 'pergunta' ? 'Leitura da questão' : 'Correção em áudio'}</small><div class="sg-pbar"><i id="sgPb" style="width:${roteiro.length ? Math.round((pos / roteiro.length) * 100) : 0}%"></i></div></div>
          <button class="sg-mini" id="sgRep" title="Ouvir de novo">↺</button></div>
        ${fase === 'pergunta' && cfg.livre ? '<div class="sg-pensa" id="sgPensa"></div>' : ''}
        <div class="sg-leg" id="sgLeg"></div>
        ${fase === 'gabarito' ? `<div class="sg-veredito ${marcada === null ? 'sem' : ok ? 'ok' : 'no'}"><b>${marcada === null ? 'Sem resposta' : ok ? 'Você acertou' : 'Você errou'}</b><span>${ce ? (q.c ? 'Gabarito: CERTO' : 'Gabarito: ERRADO') : `Gabarito: letra ${LETRA[q.r]}`}</span></div>` : ''}
        <div class="sg-acoes">${fase === 'pergunta' ? '<button class="btn sec" id="sgRev">Revelar a resposta</button>' : ''}<button class="btn" id="sgProx">${i + 1 < fila.length ? 'Próxima ▶' : 'Terminar'}</button></div>
        <div class="sg-placar muted">Nesta sessão: ${acertos} acertos em ${feitas}${erros.size ? ` · ${erros.size} para revisar` : ''}</div>
      </div></div>`;
    area.querySelectorAll('.sg-alt').forEach((b) => (b.onclick = () => responder(+b.dataset.k)));
    area.querySelector('#sgPP').onclick = alterna; area.querySelector('#sgRep').onclick = () => tocar(0);
    area.querySelector('#sgProx').onclick = proxima;
    const rev = area.querySelector('#sgRev'); if (rev) rev.onclick = () => revelar(null);
    legenda();
  };
  const legenda = () => {
    const leg = area.querySelector('#sgLeg'); if (!leg) return;
    leg.innerHTML = roteiro.map((f, k) => `<span class="${k === pos && tocando ? 'on' : ''} ${f.e ? 'e' : ''}">${esc(f.t)}</span>`).join(' ');
    const pb = area.querySelector('#sgPb'); if (pb) pb.style.width = (roteiro.length ? Math.round(((pos + (tocando ? 0.5 : 0)) / roteiro.length) * 100) : 0) + '%';
    const on = leg.querySelector('.on'); if (on && leg.scrollHeight > leg.clientHeight) leg.scrollTop = on.offsetTop - leg.clientHeight / 2;
    const pp = area.querySelector('#sgPP'); if (pp) pp.textContent = tocando ? '❚❚' : '▶';
  };
  const tocar = async (de) => {
    const meu = token; tocando = true; pos = de; legenda();
    const r = await falar(roteiro, de, cfg, (k) => { pos = k; legenda(); });
    if (meu !== token) return;
    if (r === 'fim') { tocando = false; pos = roteiro.length; legenda(); aoTerminar(); } else if (r === 'sem-voz') { tocando = false; legenda(); }
  };
  const alterna = () => { if (tocando) { token++; const p = pos; pararFala(); tocando = false; area._retoma = p; legenda(); } else tocar(Math.min(area._retoma ?? pos, roteiro.length - 1)); };
  const aoTerminar = () => {
    if (!cfg.livre) return;
    if (fase === 'pergunta') {
      let falta = cfg.pausa; const pe = area.querySelector('#sgPensa'); const meu = token;
      const pinta = () => { if (pe) pe.innerHTML = `<div class="sg-rel">${falta}</div><span>Pensa! Eu corrijo em ${falta} segundos.</span>`; };
      pinta(); clearInterval(tempo);
      tempo = setInterval(() => { if (meu !== token) return clearInterval(tempo); falta--; if (falta <= 0) { clearInterval(tempo); revelar(null); } else pinta(); }, 1000);
    } else { const meu = token; setTimeout(() => { if (meu === token) proxima(); }, 1400); }
  };
  const responder = (k) => {
    if (fase !== 'pergunta') return;
    const { q } = item(); marcada = k; ok = q.alts ? k === q.r : (k === 0) === !!q.c;
    revelar(k);
  };
  const revelar = (k) => {
    clearInterval(tempo); token++; pararFala(); tocando = false;
    const { m, a, q } = item(); fase = 'gabarito'; marcada = k;
    ok = k === null ? false : q.alts ? k === q.r : (k === 0) === !!q.c;
    if (k !== null) {
      feitas++; if (ok) { acertos++; erros.delete(item().id); } else erros.add(item().id); gravaErros(erros);
      try { registrar({ mat: m, a, hist, topicoId: null, materia: m.nome }, q, ok); } catch {}
    } else { erros.add(item().id); gravaErros(erros); }
    roteiro = roteiroCorrecao(q, ok, k, cfg.tom); pos = 0; desenha(); tocar(0);
  };
  const proxima = () => {
    clearInterval(tempo); token++; pararFala(); tocando = false;
    if (i + 1 >= fila.length) { solta(); area.innerHTML = `<div class="sg-card"><div class="sg-corpo" style="text-align:center;padding:28px 16px"><h2>🎖 Treino concluído</h2><p>${acertos} acertos em ${feitas} respondidas, de ${fila.length} questões.</p><p class="muted">As que você errou ficam guardadas: marque "Só as que eu errei no Sargento" para refazer.</p></div></div>`; return; }
    i++; fase = 'pergunta'; marcada = null; roteiro = roteiroPergunta(item().q); pos = 0; area._retoma = 0; desenha(); tocar(0);
  };
  wake();
  roteiro = roteiroPergunta(item().q); desenha(); tocar(0);
}
