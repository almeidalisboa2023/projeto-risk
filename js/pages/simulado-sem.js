// Simulado semanal: gerar do banco de questões, responder no app, baixar o PDF e lançar no gabarito interativo.
import { tiraFonte } from '../leitura/vf.js';
import { esc } from '../util.js';
import { toast } from '../ui.js';
import { htmlGabarito } from '../questao.js';
import * as SS from '../simulado-sem.js';

let tick = 0;
const pl = (n, a, b) => (n === 1 ? a : b);
const ir = (modo) => { location.hash = '#/simulado-sem' + (modo ? '?modo=' + modo : ''); };
const paras = (s) => String(s ?? '').split(/¶|\n+/).map((t) => t.trim()).filter((t) => t && !/^!\[.*\]\(.*\)$/.test(t));

export async function render(el, q) {
  clearInterval(tick);
  const modo = q?.get?.('modo') || '', sim = SS.atual();
  if (!sim) return telaGerar(el);
  if (sim.feito) return modo === 'comentarios' ? telaComentarios(el, sim) : telaResultado(el, sim);
  if (modo === 'app') return telaApp(el, sim);
  if (modo === 'gabarito') return telaGabarito(el, sim);
  return telaResumo(el, sim);
}

const cabeca = (t, sub) => `<header class="pv-cab"><h1 class="pg-tit">${t}</h1>${sub ? `<p class="muted">${sub}</p>` : ''}</header>`;

// ---------- 1) gerar ----------
async function telaGerar(el) {
  const mats = SS.materiasComQuestoes(), doEd = SS.nomesDoEdital(), MAX = SS.MAX_POR_MATERIA;
  const { BANCAS_NOMES, ORIG_RISK, nomeBanca } = await import('./questoes.js');
  const bancas = [[ORIG_RISK, nomeBanca(ORIG_RISK)], ...BANCAS_NOMES().map((n) => [n, n])];
  el.innerHTML = `${cabeca('Simulado semanal', `Gerado do banco de questões. Até ${MAX} questões por matéria.`)}
  <section class="ss-card"><h2>Conteúdo</h2>
    <div class="ss-topo-l"><span class="muted">Defina quantas questões de cada matéria entram (0 a ${MAX})</span><span class="sp"></span><b id="ssTot">0 questões</b><button class="linkbtn" id="ssZera" type="button">zerar</button></div>
    <div class="ss-mats">${mats.map((m) => { const ini = doEd.has(m.nome) ? Math.min(5, MAX, m.n) : 0; return `<div class="ss-mat ${ini ? 'on' : ''}"><span>${esc(m.nome)}<em>${m.n.toLocaleString('pt-BR')} no banco</em></span><div class="ss-step"><button type="button" data-d="-1" aria-label="Menos">−</button><input type="number" min="0" max="${Math.min(MAX, m.n)}" value="${ini}" data-id="${esc(m.id)}" inputmode="numeric"><button type="button" data-d="1" aria-label="Mais">+</button></div></div>`; }).join('') || '<p class="muted">Nenhuma matéria com questões liberada ainda.</p>'}</div>
  </section>
  <section class="ss-card"><h2>Filtros</h2>
    <div class="ss-form">
      <div class="campo"><label>Tipo</label><select id="ssT"><option value="me">Múltipla escolha (A a E)</option><option value="ce">Certo ou Errado</option><option value="misto">Todos</option></select></div>
      <div class="campo"><label>Banca</label><select id="ssB"><option value="">Todas as bancas</option>${bancas.map(([v, n]) => `<option value="${esc(v)}">${esc(n)}</option>`).join('')}</select></div>
      <div class="campo"><label>Situação</label><select id="ssS"><option value="prioriza">Priorizar não resolvidas</option><option value="novas">Só não resolvidas</option><option value="todas">Todas</option></select></div>
    </div>
    <div class="ss-bt"><button class="btn" id="ssGerar" type="button">Gerar simulado</button><span class="muted" id="ssSt"></span></div>
  </section>`;
  const ins = () => [...el.querySelectorAll('.ss-mat input')];
  const val = (i) => Math.max(0, Math.min(Number(i.max), Math.floor(Number(i.value) || 0)));
  const atualiza = () => { let t = 0; ins().forEach((i) => { const v = val(i); i.value = v; t += v; i.closest('.ss-mat').classList.toggle('on', v > 0); }); el.querySelector('#ssTot').textContent = `${t} ${t === 1 ? 'questão' : 'questões'}`; };
  el.querySelector('.ss-mats').onclick = (e) => { const b = e.target.closest('button[data-d]'); if (!b) return; const i = b.parentNode.querySelector('input'); i.value = val(i) + Number(b.dataset.d); atualiza(); };
  el.querySelector('.ss-mats').oninput = atualiza;
  el.querySelector('#ssZera').onclick = () => { ins().forEach((i) => (i.value = 0)); atualiza(); };
  atualiza();
  el.querySelector('#ssGerar').onclick = async (ev) => {
    const cotas = {}; ins().forEach((i) => { const v = val(i); if (v) cotas[i.dataset.id] = v; });
    const pedido = Object.values(cotas).reduce((a, b) => a + b, 0);
    if (!pedido) return toast('Escolha pelo menos uma questão.', 'erro');
    const b = ev.target, st = el.querySelector('#ssSt'); b.disabled = true; b.textContent = 'Gerando…';
    try {
      const sim = await SS.gerar({ cotas, tipo: el.querySelector('#ssT').value, banca: el.querySelector('#ssB').value, situacao: el.querySelector('#ssS').value, salt: Date.now() % 100000 }, (t) => { st.textContent = t; });
      SS.salvar(sim);
      if (sim.n < pedido) toast(`Com esses filtros o banco tem só ${sim.n} das ${pedido} questões pedidas.`);
      render(el, new URLSearchParams());
    } catch (e) { toast(e.message || 'Não foi possível gerar o simulado.', 'erro'); b.disabled = false; b.textContent = 'Gerar simulado'; st.textContent = ''; }
  };
}

// ---------- 2) resumo do simulado gerado ----------
function telaResumo(el, sim) {
  const d = SS.descricao(sim), feitas = SS.nRespondidas(sim), mats = [...new Set(sim.itens.map((i) => i.mnome))];
  const tipoTxt = sim.tipo === 'me' ? 'Múltipla escolha (A a E)' : sim.tipo === 'ce' ? 'Certo ou Errado' : 'Misto: múltipla escolha e Certo/Errado';
  el.innerHTML = `${cabeca(esc(sim.titulo), 'Simulado gerado do banco de questões R.I.S.K.')}
  <section class="ss-card ss-capa">
    <div class="ss-num"><div><b>${sim.n}</b><span>${pl(sim.n, 'questão', 'questões')}</span></div><div><b>${mats.length}</b><span>${pl(mats.length, 'matéria', 'matérias')}</span></div><div><b>${SS.fmtTempo(sim.tempo)}</b><span>tempo sugerido</span></div><div><b>${feitas}/${sim.n}</b><span>respondidas</span></div></div>
    <div class="ss-bt"><button class="btn" id="ssApp" type="button">${feitas ? 'Continuar no app' : 'Responder no app'}</button><button class="btn sec" id="ssPdf" type="button">Baixar PDF</button><button class="btn sec" id="ssGab" type="button">Lançar no gabarito interativo</button></div>
    <p class="muted ss-nota" id="ssSt">Faça a prova no app, ou baixe o PDF, resolva no papel e lance depois as letras no gabarito interativo. Em ambos os casos as questões respondidas entram na meta diária e no total.</p>
  </section>
  <section class="ss-card"><h2>Conteúdo deste simulado</h2>
    ${sim.blocos.map((b) => `<div class="ss-blk"><div><b>${esc(b.nome)}</b><span>${[...new Set(sim.itens.filter((it) => it.bloco === sim.blocos.indexOf(b)).map((it) => it.atitulo))].slice(0, 4).map(esc).join(' • ')}</span></div><em>${b.ate - b.de + 1} ${pl(b.ate - b.de + 1, 'questão', 'questões')} · ${b.de} a ${b.ate}</em></div>`).join('')}
    <div class="ss-meta"><span><b>Formato:</b> ${tipoTxt}</span><span><b>Origem:</b> ${esc(d.bancas.slice(0, 3).map(([b]) => b).join(', '))}</span>${d.formatos.length > 2 ? `<span><b>Inclui:</b> ${esc(d.formatos.slice(2).join(' • '))}</span>` : ''}</div>
  </section>
  <div class="ss-fim"><button class="linkbtn" id="ssOutro" type="button">Gerar outro simulado</button></div>`;
  el.querySelector('#ssApp').onclick = () => ir('app');
  el.querySelector('#ssGab').onclick = () => ir('gabarito');
  el.querySelector('#ssOutro').onclick = () => { if (confirm('Descartar este simulado e gerar outro? As respostas já marcadas serão perdidas.')) { SS.descartar(); render(el, new URLSearchParams()); } };
  baixar(el.querySelector('#ssPdf'), el.querySelector('#ssSt'), sim);
}
function baixar(btn, st, sim) {
  btn.onclick = async () => {
    const t = btn.textContent; btn.disabled = true; btn.textContent = 'Gerando PDF…';
    try {
      const m = await import('../pdf-simulado.js');
      await m.baixarPdfSimulado(sim, (x) => { st.textContent = x; });
      st.textContent = 'PDF gerado. Quando terminar a prova, lance as respostas no gabarito interativo.';
    } catch (e) { toast('Não foi possível gerar o PDF: ' + (e.message || e), 'erro'); st.textContent = ''; }
    btn.disabled = false; btn.textContent = t;
  };
}

// ---------- 3) responder no app ----------
function telaApp(el, sim) {
  if (!sim.inicio) { sim.inicio = Date.now(); SS.salvar(sim); }
  const alvo = sim.tempo * 60000;
  el.innerHTML = `${cabeca(esc(sim.titulo), 'Responda com calma: o gabarito e os comentários aparecem só ao finalizar.')}
  <div class="ss-barra"><div><b id="ssProg">0</b> de ${sim.n} respondidas<span class="ss-tempo" id="ssRel"></span></div><div class="ss-barra-bt"><button class="btn sec" id="ssVolta" type="button">Voltar</button><button class="btn" id="ssFim" type="button">Finalizar e corrigir</button></div></div>
  <div class="ss-lista">${sim.itens.map((it, i) => `<article class="ss-q" data-i="${i}">
    <div class="ss-qh"><b>Questão ${i + 1}</b><span>${esc(it.mnome)} · ${esc(it.atitulo)}</span></div>
    ${paras(it.q.tx).map((t) => `<p class="ss-tx">${esc(t)}</p>`).join('')}
    ${paras(tiraFonte(it.q.p)).map((t) => `<p class="ss-en">${esc(t)}</p>`).join('')}
    <div class="ss-alts">${it.q.alts ? it.q.alts.map((t, k) => `<button type="button" class="ss-alt" data-k="${k}"><b>${SS.LETRAS[k]}</b><span>${esc(t)}</span></button>`).join('') : `<button type="button" class="ss-alt" data-k="1"><b>C</b><span>Certo</span></button><button type="button" class="ss-alt" data-k="0"><b>E</b><span>Errado</span></button>`}</div>
  </article>`).join('')}</div>`;
  const marca = () => {
    el.querySelectorAll('.ss-q').forEach((a) => { const r = sim.resp[a.dataset.i]; a.querySelectorAll('.ss-alt').forEach((b) => b.classList.toggle('on', r !== undefined && String(r) === b.dataset.k)); a.classList.toggle('feita', r !== undefined); });
    el.querySelector('#ssProg').textContent = SS.nRespondidas(sim);
  };
  el.querySelector('.ss-lista').onclick = (e) => {
    const b = e.target.closest('.ss-alt'); if (!b) return;
    const i = b.closest('.ss-q').dataset.i;
    if (String(sim.resp[i]) === b.dataset.k) delete sim.resp[i]; else sim.resp[i] = b.dataset.k;
    SS.salvar(sim); marca();
  };
  const rel = el.querySelector('#ssRel');
  const atualiza = () => { if (!rel.isConnected) return clearInterval(tick); const ms = Date.now() - sim.inicio, s = Math.floor(ms / 1000); rel.textContent = `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; rel.classList.toggle('passou', ms > alvo); };
  atualiza(); tick = setInterval(atualiza, 1000);
  el.querySelector('#ssVolta').onclick = () => ir('');
  el.querySelector('#ssFim').onclick = () => fecha(el, sim, 'app');
  marca();
}

// ---------- 4) gabarito interativo ----------
function telaGabarito(el, sim) {
  el.innerHTML = `${cabeca('Gabarito interativo', 'Lance as letras que você marcou na prova em papel. Questões em branco não são contadas.')}
  <div class="ss-barra"><div><b id="ssProg">0</b> de ${sim.n} lançadas</div><div class="ss-barra-bt"><button class="btn sec" id="ssVolta" type="button">Voltar</button><button class="btn" id="ssFim" type="button">Corrigir e contabilizar</button></div></div>
  <section class="ss-card ss-folha">${sim.itens.map((it, i) => `<div class="ss-lin" data-i="${i}"><b>${String(i + 1).padStart(2, '0')}</b>${(it.q.alts ? SS.LETRAS.split('') : ['C', 'E']).map((l, k) => `<button type="button" class="ss-bol" data-k="${it.q.alts ? k : l === 'C' ? 1 : 0}" aria-label="Questão ${i + 1}, alternativa ${l}">${l}</button>`).join('')}</div>`).join('')}</section>`;
  const marca = () => {
    el.querySelectorAll('.ss-lin').forEach((a) => { const r = sim.resp[a.dataset.i]; a.querySelectorAll('.ss-bol').forEach((b) => b.classList.toggle('on', r !== undefined && String(r) === b.dataset.k)); });
    el.querySelector('#ssProg').textContent = SS.nRespondidas(sim);
  };
  el.querySelector('.ss-folha').onclick = (e) => {
    const b = e.target.closest('.ss-bol'); if (!b) return;
    const i = b.closest('.ss-lin').dataset.i;
    if (String(sim.resp[i]) === b.dataset.k) delete sim.resp[i]; else sim.resp[i] = b.dataset.k;
    SS.salvar(sim); marca();
  };
  el.querySelector('#ssVolta').onclick = () => ir('');
  el.querySelector('#ssFim').onclick = () => fecha(el, sim, 'gabarito');
  marca();
}

function fecha(el, sim, origem) {
  const f = SS.nRespondidas(sim);
  if (!f) return toast('Responda pelo menos uma questão.', 'erro');
  const falta = sim.n - f;
  if (falta && !confirm(`${falta} ${pl(falta, 'questão está', 'questões estão')} em branco e não será contada. Corrigir assim mesmo?`)) return;
  SS.finalizar(sim, origem);
  ir('');
  render(el, new URLSearchParams());
}

// ---------- 5) resultado ----------
function telaResultado(el, sim) {
  const f = sim.feito, pc = f.feitas ? Math.round((f.acertos / f.feitas) * 100) : 0, br = sim.n - f.feitas;
  el.innerHTML = `${cabeca(esc(sim.titulo), 'Resultado')}
  <section class="ss-card ss-res"><div class="ss-num"><div><b>${f.acertos}</b><span>${pl(f.acertos, 'acerto', 'acertos')}</span></div><div><b>${f.feitas - f.acertos}</b><span>${pl(f.feitas - f.acertos, 'erro', 'erros')}</span></div><div><b>${pc}%</b><span>de aproveitamento</span></div><div><b>${f.feitas}/${sim.n}</b><span>contabilizadas</span></div></div>
    <p class="muted">${f.feitas} ${pl(f.feitas, 'questão entrou', 'questões entraram')} na meta diária e no total de questões feitas.${br ? ` ${br} em branco ${pl(br, 'não foi contada', 'não foram contadas')}.` : ''}</p>
    <div class="ss-bt"><a class="btn" href="#/simulado-sem?modo=comentarios">Ver gabarito comentado</a><button class="btn sec" id="ssPdf" type="button">Baixar PDF</button><button class="btn sec" id="ssNovo" type="button">Gerar novo simulado</button></div><p class="muted ss-nota" id="ssSt"></p></section>
  <section class="ss-card"><h2>Desempenho por bloco</h2><div class="ss-tab">${f.porBloco.map((b) => `<div class="ss-tl"><span>${esc(b.nome)}</span><i><u style="width:${b.feitas ? Math.round((b.acertos / b.feitas) * 100) : 0}%"></u></i><b>${b.feitas ? Math.round((b.acertos / b.feitas) * 100) : 0}%</b><em>${b.acertos}/${b.total}</em></div>`).join('')}</div></section>`;
  el.querySelector('#ssNovo').onclick = () => { SS.descartar(); render(el, new URLSearchParams()); };
  baixar(el.querySelector('#ssPdf'), el.querySelector('#ssSt'), sim);
}

function telaComentarios(el, sim) {
  el.innerHTML = `${cabeca(esc(sim.titulo), 'Gabarito comentado')}<div class="ss-fim" style="text-align:left;margin:0 0 16px"><a class="btn sec" href="#/simulado-sem">Voltar ao resultado</a></div>
  <div class="ss-lista">${sim.itens.map((it, i) => {
    const r = sim.resp[i], fez = SS.respondeu(sim, i), ok = fez && SS.acertou(it, r);
    return `<details class="ss-q ${fez ? (ok ? 'certa' : 'errada') : ''}"><summary><b>Questão ${i + 1}</b><span>${esc(it.mnome)} · ${esc(it.atitulo)}</span><em>${fez ? `Você marcou ${SS.rotuloResp(it, r)} · gabarito ${SS.rotuloGab(it)} · ${ok ? 'acertou' : 'errou'}` : `Em branco · gabarito ${SS.rotuloGab(it)}`}</em></summary>
      ${paras(it.q.tx).map((t) => `<p class="ss-tx">${esc(t)}</p>`).join('')}${paras(tiraFonte(it.q.p)).map((t) => `<p class="ss-en">${esc(t)}</p>`).join('')}
      ${it.q.alts ? `<ol class="ss-ol">${it.q.alts.map((t, k) => `<li class="${k === it.q.r ? 'ok' : ''}"><b>${SS.LETRAS[k]}</b> ${esc(t)}</li>`).join('')}</ol>` : ''}
      ${htmlGabarito(it.q, ok, fez ? r : null)}</details>`;
  }).join('')}</div>`;
}
