// Aba Cronômetro: relógio grande, iniciar/pausar/zerar/parar e as sessões de hoje.
// O tempo também aparece no título da aba do navegador (veja crono.js).
import { S } from '../state.js';
import { esc, hoje, iso } from '../util.js';
import { toast } from '../ui.js';
import * as crono from '../crono.js';
import { listaMaterias, nomePadrao } from '../leitura/catalogo.js';

let tick = 0;
const MAT_FIXAS = ['Lei Orgânica de Minas Gerais'];
const materias = () => listaMaterias([...S.topicos.filter((t) => !t.fora_do_edital).map((t) => t.materia), ...S.sessoes.map((s) => s.materia), ...MAT_FIXAS]);

export async function render(el) {
  clearInterval(tick);
  const c = crono.atual(), h = iso(hoje());
  const sessoes = S.sessoes.filter((s) => s.data === h).slice().sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
  const totMin = sessoes.reduce((n, s) => n + (s.minutos || 0), 0);
  el.innerHTML = `<header class="cr-cab"><h1 class="pg-tit">Cronômetro</h1><p class="muted">Estude com o tempo correndo. Ele também aparece na aba do navegador, mesmo com a página minimizada.</p></header>
  <section class="cr-card">
    ${c ? `<span class="cr-mat">${esc(c.materia)}</span><div class="cr-t" id="crT">${crono.fmt(crono.decorrido(c))}</div><p class="muted">${c.pausado ? 'Pausado' : 'Em andamento'}</p>
      <div class="cr-bt"><button class="btn sec" id="crPa">${c.pausado ? 'Continuar' : 'Pausar'}</button><button class="btn sec" id="crZ">Zerar</button><button class="btn" id="crP">Parar e salvar</button></div>`
    : `<div class="cr-t cr-off">00:00:00</div>
      <datalist id="crDl">${materias().map((m) => `<option value="${esc(m)}">`).join('')}</datalist>
      <div class="cr-ini"><input id="crMat" list="crDl" placeholder="Matéria que vai estudar" aria-label="Matéria"><button class="btn" id="crIni">Iniciar cronômetro</button></div>
      <p class="muted">Se você parar com menos de 30 segundos, o tempo não é salvo.</p>`}
  </section>
  <section class="cr-card cr-lista"><div class="cr-lh"><h2>Hoje</h2><span class="muted">${totMin ? crono.fmtMin(totMin) + ' estudados' : 'nenhuma sessão ainda'}</span></div>
    ${sessoes.length ? sessoes.map((s) => `<div class="cr-it"><b>${esc(s.materia)}</b><span>${crono.fmtMin(s.minutos)}</span></div>`).join('') : '<p class="muted">As sessões que você salvar aparecem aqui.</p>'}
  </section>`;
  const $ = (q) => el.querySelector(q), redo = () => render(el);
  if (c) {
    tick = setInterval(() => { const t = document.getElementById('crT'); if (!t) return clearInterval(tick); t.textContent = crono.fmt(crono.decorrido(crono.atual())); }, 1000);
    $('#crPa').onclick = () => { crono.pausar(); };
    $('#crZ').onclick = () => { if (confirm('Zerar o cronômetro? O tempo marcado até agora não será salvo.')) crono.zerar(true); };
    $('#crP').onclick = async () => { await crono.parar(); redo(); };
  } else {
    const ini = async () => { const m0 = $('#crMat').value.trim(); if (!m0) return toast('Escolha a matéria.', 'erro'); const m = nomePadrao(m0); await crono.iniciar({ materia: m }); redo(); };
    $('#crIni').onclick = ini; $('#crMat').onkeydown = (e) => { if (e.key === 'Enter') ini(); };
  }
}
