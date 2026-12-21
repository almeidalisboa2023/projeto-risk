// Banco de questões: todas as questões dos tópicos de todas as matérias, num só lugar, com filtros.
// As questões continuam dentro de cada matéria; aqui o aluno filtra por matéria, assunto, modo e situação.
import { S } from '../state.js';
import { db } from '../backend.js';
import { esc } from '../util.js';
import { MATERIAS_TODAS, comConteudos, comEdicoes, acharLeitura, chaveQ, carregarMateria, materiaCarregada } from '../leitura/index.js';
import { PROF_IDS } from '../leitura/prof/meta.js';
import { embaralhar, intercalar, htmlQuestao, responder, registrar, chaveDe } from '../questao.js';
import { registrarAuto } from '../caderno-store.js';

const F0 = { m: '', a: '', banca: '', conc: '', modo: '', status: '', busca: '', ordem: 'mix', pag: 0, por: 10 };
let F = { ...F0 };
let BANCO = null, HIST = null, sessao = { feitas: 0, ok: 0 };
// Filtros, página e placar da sessão sobrevivem se o celular recarregar o app em segundo plano
try { const g = JSON.parse(sessionStorage.getItem('risk-qb')); if (g?.F) F = { ...F, ...g.F }; if (g?.sessao) sessao = g.sessao; } catch {}
const guardarQb = () => { try { sessionStorage.setItem('risk-qb', JSON.stringify({ F, sessao })); } catch {} };
// Origem de questão de prova real: "Banca · Concurso ANO · Cargo · item N". O número do item não é mostrado.
const ORIG_RISK = '__risk';
const nomeBanca = (v) => (v === ORIG_RISK ? 'R.I.S.K Inéditas' : v);
const sa = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Bancas que o app reconhece sozinho pela origem da questão (basta a banca aparecer em qualquer parte do texto de origem).
const BANCAS = [
  ['Cebraspe', ['cebraspe', 'cespe', 'cespe/unb', 'cespe-unb']], ['FGV', ['fgv', 'fundacao getulio vargas']], ['FCC', ['fcc', 'fundacao carlos chagas']],
  ['Vunesp', ['vunesp']], ['IBFC', ['ibfc']], ['Quadrix', ['quadrix']], ['Instituto AOCP', ['aocp', 'instituto aocp']], ['Cesgranrio', ['cesgranrio']],
  ['IDECAN', ['idecan']], ['Consulplan', ['consulplan']], ['Fundatec', ['fundatec']], ['IADES', ['iades']], ['Instituto Mais', ['instituto mais']],
  ['FUMARC', ['fumarc']], ['Itame', ['itame']], ['Selecon', ['selecon']], ['FAURGS', ['faurgs']], ['UFPR', ['ufpr', 'nc-ufpr']], ['Legalle', ['legalle']],
  ['Instituto Access', ['access', 'instituto access']], ['IBADE', ['ibade']], ['Objetiva', ['objetiva']], ['Instituto Consulpam', ['consulpam']],
  ['CONSULTEC', ['consultec']], ['Gestão Concurso', ['gestao concursos', 'gestao concurso']], ['Mérito', ['merito']], ['Avança SP', ['avanca sp']],
  ['Exército / Marinha / Aeronáutica', ['eceme', 'esa', 'marinha', 'aeronautica']],
].map(([nome, al]) => [nome, al.map((a) => new RegExp('(^|[^a-z0-9])' + a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z0-9]|$)'))]);
// Origem: "Banca · Concurso ANO · Cargo · item N". O número do item não é mostrado nem usado.
function origem(o) {
  const lim = String(o || '').replace(/\s*[·\-–]\s*(item|questão|questao)\s*\d+\s*$/i, '').trim();
  if (!lim) return { banca: ORIG_RISK, conc: '' };
  const partes = lim.split(/\s*[·|]\s*/).filter(Boolean), n = sa(lim);
  const ach = BANCAS.find(([, rs]) => rs.some((r) => r.test(n)));
  if (!ach) return { banca: partes[0], conc: partes.slice(1).join(' · ') };
  const [nome, rs] = ach;
  const resto = partes.map((x) => { let t = x; if (rs.some((r) => r.test(sa(x)))) { t = x.replace(/\(([^)]*)\)/g, (m0, g) => (rs.some((r) => r.test(sa(g))) ? '' : m0)); if (rs.some((r) => r.test(sa(t)))) { const w = sa(t).replace(/[^a-z0-9]/g, '').length <= 24 ? '' : t; t = w; } } return t.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
  return { banca: nome, conc: resto.join(' · ') };
}
const num = (n) => Number(n).toLocaleString('pt-BR');

// Junta as questões de todas as matérias (todos os alunos veem todas, não só as do edital)
function montarBanco() {
  const mats = comEdicoes(comConteudos(MATERIAS_TODAS));
  const lista = [], vistos = new Set(), meta = [];
  for (const m of mats) {
    const assuntos = [];
    for (const a of m.assuntos) {
      let n = 0;
      for (const q0 of a.quiz || []) {
        if (!q0?.p) continue;
        const id = `${m.id}/${a.id}/${chaveQ(q0.p)}`;
        if (vistos.has(id)) continue; vistos.add(id);
        const po = origem(q0.o);
        lista.push({ id, mat: m, a, q: embaralhar(q0), txt: '', banca: po.banca, conc: po.conc });
        n++;
      }
      if (a._q != null) n = Math.max(n, a._q); // matéria ainda não baixada: número de questões vem do resumo
      if (n) assuntos.push({ id: a.id, titulo: a.titulo, n });
    }
    if (assuntos.length) meta.push({ id: m.id, nome: m.nome, cor: m.cor, ico: m.ico, assuntos, n: assuntos.reduce((s, x) => s + x.n, 0) });
  }
  meta.sort((x, y) => x.nome.localeCompare(y.nome, 'pt-BR'));
  return { lista, meta };
}

async function carregarHist() {
  const h = new Map();
  if (!S.user) return h;
  try { (await db.selectAll('respostas_leitura', { user_id: 'eq.' + S.user.id, select: 'chave,acertou,acertos,tentativas,atualizado_em' })).forEach((r) => h.set(r.chave, r)); } catch {}
  return h;
}

// Contexto de cada assunto (para histórico, questões do dia e ligação com o tópico do calendário)
const CTX = new Map();
let topicoFixo = null;
function ctxDe(it) {
  const k = it.mat.id + '/' + it.a.id;
  if (!CTX.has(k)) {
    let tp = topicoFixo && topicoFixo.k === k ? topicoFixo.tp : null;
    if (!tp) tp = (S.topicos || []).find((t) => { const r = acharLeitura(t.materia, t.topico); return r?.a && r.mat.id === it.mat.id && r.a.id === it.a.id; }) || null;
    CTX.set(k, { mat: it.mat, a: it.a, hist: HIST, topicoId: tp?.id || null, materia: tp?.materia || it.mat.nome });
  }
  return CTX.get(k);
}

export async function render(el, query) {
  // Vindo do calendário: "Fazer questões desse assunto" (?m=materia&a=assunto&t=topico) ou link antigo (?topico=id)
  const tId = query?.get('t') || query?.get('topico');
  const tp = tId ? (S.topicos || []).find((t) => t.id === tId) : null;
  // Entrando pelo menu depois de vir do calendário: começa sem o filtro daquele assunto
  if (!query?.get('m') && !tp && topicoFixo) { F = { ...F0 }; topicoFixo = null; }
  if (query?.get('m') || tp) {
    let m = query.get('m') || '', a = query.get('a') || '';
    if (!m && tp) { const r = acharLeitura(tp.materia, tp.topico); if (r) { m = r.mat.id; a = r.a?.id || ''; } }
    F = { ...F, m, a, pag: 0, status: '' };
    topicoFixo = tp && m && a ? { k: m + '/' + a, tp } : null;
  }
  el.innerHTML = `<div class="qb"><div class="qb-hero"><div><div class="mono up">Banco de questões</div><h1>Questões</h1><p class="muted">Carregando o banco…</p></div></div></div>`;
  // Baixa só o necessário: a matéria filtrada (vinda do calendário ou da leitura) ou, sem filtro, todas (uma vez; depois fica guardado no aparelho)
  const precisa = (F.m && PROF_IDS.includes(F.m) ? [F.m] : F.m ? [] : PROF_IDS).filter((id) => !materiaCarregada(id));
  if (precisa.length) {
    const p = el.querySelector('.qb-hero .muted'); let feitas = 0;
    await Promise.all(precisa.map((id) => carregarMateria(id).catch(() => null).then(() => { feitas++; if (p) p.textContent = `Carregando o banco… ${Math.round((100 * feitas) / precisa.length)}%`; })));
    if (!document.body.contains(el) || !String(location.hash).startsWith('#/questoes')) return;
  }
  const sig = PROF_IDS.filter(materiaCarregada).length;
  if (!BANCO || BANCO.sig !== sig) { BANCO = montarBanco(); BANCO.sig = sig; }
  if (!HIST) HIST = await carregarHist();
  CTX.clear();
  const parcial = PROF_IDS.some((id) => !materiaCarregada(id));
  const tot = parcial ? BANCO.meta.reduce((x, m) => x + m.n, 0) : BANCO.lista.length, nME = BANCO.lista.filter((x) => x.q.alts).length;
  const daCal = tp && F.m;
  const doRec = BANCO.lista.filter((it) => (!F.m || it.mat.id === F.m) && (!F.a || it.a.id === F.a));
  const contar = (arr) => { const c = new Map(); arr.forEach((v) => c.set(v, (c.get(v) || 0) + 1)); return [...c.entries()].sort((x, y) => (x[0] === ORIG_RISK) - (y[0] === ORIG_RISK) || x[0].localeCompare(y[0], 'pt-BR')); };
  const achadas = new Map(contar(doRec.map((it) => it.banca)));
  const bancas = [[ORIG_RISK, achadas.get(ORIG_RISK) || 0], ...BANCAS.map(([n]) => [n, achadas.get(n) || 0]), ...[...achadas.entries()].filter(([b]) => b !== ORIG_RISK && !BANCAS.some(([n]) => n === b))];
  const concs = F.banca ? contar(doRec.filter((it) => it.banca === F.banca && it.conc).map((it) => it.conc)) : [];
  el.innerHTML = `
  <div class="qb">
    <div class="qb-hero">
      <div class="qb-hero-txt"><div class="mono up">Banco de questões</div><h1>Questões</h1>
        <p class="muted">Todas as questões do R.I.S.K. em um só lugar, de todas as matérias. Filtre por matéria, assunto, banca e modo; cada resposta vem com o gabarito comentado e entra no seu histórico.</p></div>
      <div class="qb-total" title="Total de questões no banco"><b>${parcial ? '≈ ' : ''}${num(tot)}</b><span>questões no banco</span><small>${parcial ? 'Escolha a matéria (ou Todas) para carregar as questões' : `${num(tot - nME)} Certo/Errado · ${num(nME)} múltipla escolha`}</small></div>
    </div>
    ${painelQ(parcial, tot)}
    ${daCal ? `<div class="qb-cal"><span></span><div><small>Do seu cronograma</small><b>${esc(tp.topico)}</b></div><span class="sp"></span><a class="btn sec mini" href="#/calendario">← Voltar ao calendário</a></div>` : ''}
    <div class="qb-filtros qc-pan">
      <div class="qc-pan-t">FILTROS</div>
      <div class="qc-chips" id="fChips">${[['', 'Todas'], ['resolvidas', 'Resolvidas'], ['novas', 'Não resolvidas'], ['certas', 'Acertei'], ['erradas', 'Errei']].map(([v, n]) => `<button type="button" data-v="${v}" class="${F.status === v ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="qb-f"><label>Matéria</label><select id="fM"><option value="">Todas as matérias</option>${BANCO.meta.map((m) => `<option value="${m.id}" ${m.id === F.m ? 'selected' : ''}>${esc(m.nome)} (${num(m.n)})</option>`).join('')}</select></div>
      <div class="qb-f"><label>Assunto</label><select id="fA" ${F.m ? '' : 'disabled'}><option value="">${F.m ? 'Todos os assuntos' : 'Escolha a matéria primeiro'}</option>${(BANCO.meta.find((m) => m.id === F.m)?.assuntos || []).map((a) => `<option value="${a.id}" ${a.id === F.a ? 'selected' : ''}>${esc(a.titulo)} (${num(a.n)})</option>`).join('')}</select></div>
      <div class="qb-f"><label>Banca</label><select id="fBanca"><option value="">Todas as bancas</option>${bancas.map(([b, n]) => `<option value="${esc(b)}" ${b === F.banca ? 'selected' : ''} ${n || b === F.banca ? '' : 'disabled'}>${esc(nomeBanca(b))} (${num(n)})</option>`).join('')}</select></div>
      <div class="qb-f"><label>Concurso</label><select id="fConc" ${concs.length ? '' : 'disabled'}><option value="">${F.banca ? (concs.length ? 'Todos os concursos' : 'Sem concurso informado') : 'Escolha a banca primeiro'}</option>${concs.map(([c, n]) => `<option value="${esc(c)}" ${c === F.conc ? 'selected' : ''}>${esc(c)} (${num(n)})</option>`).join('')}</select></div>
      <div class="qb-f qb-fmodo"><label>Modo</label><div class="qb-seg" id="fModo">${[['', 'Todos'], ['ce', 'Certo ou errado'], ['me', 'Múltipla escolha']].map(([v, n]) => `<button data-v="${v}" class="${F.modo === v ? 'ativo' : ''}">${n}</button>`).join('')}</div></div>
      <div class="qb-f qb-busca"><label>Buscar no enunciado</label><input id="fB" value="${esc(F.busca)}" placeholder="Ex.: crase, contrapositiva, flagrante"></div>
      <button class="btn sec mini qb-limpa" id="fLimpa" type="button">Limpar filtros</button>
      <div class="qc-aplic">${(() => { const nm = BANCO.meta.find((x) => x.id === F.m), asn = nm?.assuntos.find((x) => x.id === F.a);
        const it = [['m', 'Disciplina', nm?.nome], ['a', 'Assunto', asn?.titulo], ['banca', 'Banca', F.banca && nomeBanca(F.banca)], ['conc', 'Concurso', F.conc], ['modo', 'Modo', F.modo === 'ce' ? 'Certo ou errado' : F.modo === 'me' ? 'Múltipla escolha' : ''], ['status', 'Situação', ({ resolvidas: 'Resolvidas', novas: 'Não resolvidas', certas: 'Acertei', erradas: 'Errei' })[F.status]], ['busca', 'Palavra-chave', F.busca]].filter((x) => x[2]);
        return it.length ? `<span class="qc-aplic-t">Filtros aplicados:</span>` + it.map(([k, t, v]) => `<span class="qc-ap"><button type="button" data-x="${k}" aria-label="Remover filtro ${t}">✕</button><b>${t}</b><em>${esc(v)}</em></span>`).join('') : ''; })()}</div>
      <div class="qc-acoes"><button type="button" class="qc-link" id="fLimpa2">↺ Limpar filtros</button><button type="button" class="qc-filtrar" id="fFiltrar">FILTRAR</button></div>
    </div>
    <div id="qbRlm"></div>
    <div class="qb-barra">
      <div class="qc-conta"><b id="qbN">0</b> <span>QUESTÕES</span></div>
      <span class="sp"></span>
      <div class="qb-seg mini" id="fOrd"><button data-v="mix" class="${F.ordem === 'mix' ? 'ativo' : ''}" title="Certo e Errado intercalados">Intercaladas</button><button data-v="rand" class="${F.ordem === 'rand' ? 'ativo' : ''}">Embaralhar</button></div>
    </div>
    <div id="qbLista"></div>
    <div class="qb-pags" id="qbPags"></div>
  </div>`;

  const $ = (s) => el.querySelector(s);
  $('#fM').onchange = (e) => { F.m = e.target.value; F.a = ''; F.banca = ''; F.conc = ''; F.pag = 0; topicoFixo = null; history.replaceState(null, '', '#/questoes'); render(el, null); };
  $('#fBanca').onchange = (e) => { F.banca = e.target.value; F.conc = ''; F.pag = 0; render(el, null); };
  $('#fConc').onchange = (e) => { F.conc = e.target.value; F.pag = 0; lista(el); };
  $('#fA').onchange = (e) => { F.a = e.target.value; F.pag = 0; lista(el); };
  let tb; $('#fB').oninput = (e) => { clearTimeout(tb); tb = setTimeout(() => { F.busca = e.target.value.trim(); F.pag = 0; lista(el); }, 250); };
  el.querySelectorAll('#fModo button').forEach((b) => (b.onclick = () => { F.modo = b.dataset.v; F.pag = 0; el.querySelectorAll('#fModo button').forEach((x) => x.classList.toggle('ativo', x === b)); lista(el); }));
  el.querySelectorAll('#fOrd button').forEach((b) => (b.onclick = () => { F.ordem = b.dataset.v; F.semente = Math.random(); F.pag = 0; el.querySelectorAll('#fOrd button').forEach((x) => x.classList.toggle('ativo', x === b)); lista(el); }));
  el.querySelectorAll('#fChips button').forEach((b) => (b.onclick = () => { F.status = b.dataset.v; F.pag = 0; render(el, null); }));
  el.querySelectorAll('.qc-ap [data-x]').forEach((b) => (b.onclick = () => { const k = b.dataset.x; F[k] = ''; if (k === 'm') { F.a = ''; F.banca = ''; F.conc = ''; topicoFixo = null; history.replaceState(null, '', '#/questoes'); } if (k === 'banca') F.conc = ''; F.pag = 0; render(el, null); }));
  const bf = $('#fFiltrar'); if (bf) bf.onclick = () => { F.pag = 0; lista(el); el.querySelector('#qbLista')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const limpar = () => { F = { ...F0 }; topicoFixo = null; history.replaceState(null, '', '#/questoes'); render(el, null); };
  $('#fLimpa').onclick = limpar; const l2 = $('#fLimpa2'); if (l2) l2.onclick = limpar;
  window.__qbLimpar = limpar;
  lista(el);
}

const semAcento = (t) => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
function filtrar() {
  const b = F.busca ? semAcento(F.busca) : '';
  let L = BANCO.lista.filter((it) => (!F.m || it.mat.id === F.m) && (!F.a || it.a.id === F.a) && (!F.banca || it.banca === F.banca) && (!F.conc || it.conc === F.conc)
    && (!F.modo || (F.modo === 'me') === !!it.q.alts)
    && (!F.status || (() => { const h = HIST.get(it.id); return F.status === 'novas' ? !h : F.status === 'resolvidas' ? !!h : F.status === 'erradas' ? h && !h.acertou : h && h.acertou; })())
    && (!b || semAcento(it.q.p).includes(b)));
  if (F.ordem === 'rand') { let s = Math.floor((F.semente || 0.5) * 1e9) >>> 0; L = L.map((x) => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return [s, x]; }).sort((x, y) => x[0] - y[0]).map((x) => x[1]); }
  else { const qs = L.map((x) => x.q); L = intercalar(qs, qs.map((_, i) => i)).map((i) => L[i]); }
  return L;
}

const POR_GAB = 80; // 4 colunas x 20 linhas
const RESP = new Map(); // id -> { r, ok }: respostas desta sessão (para reabrir a questão já corrigida)
const ADDS = new Set(); // questões que o aluno mandou para o caderno de erros
const estadoDe = (it) => { const a = RESP.get(it.id); if (a) return a.ok ? 'ok' : 'erro'; const h = HIST?.get(it.id); return h ? (h.acertou ? 'ok' : 'erro') : 'nao'; };

function painelStats(el) {
  const f = sessao.feitas, ok = sessao.ok, pct = f ? Math.round((100 * ok) / f) : 0, $ = (s) => el.querySelector(s);
  const anel = $('#sRing'); if (anel) anel.style.setProperty('--p', pct + '%');
  const set = (s, v) => { const x = $(s); if (x) x.textContent = v; };
  set('#sPct', pct + '%'); set('#sF', f); set('#sO', ok); set('#sE', f - ok);
  const mats = Object.entries(sessao.mat || {});
  const box = $('#sMat'); if (box) box.innerHTML = mats.length ? mats.map(([n, v]) => { const p = Math.round((100 * v.ok) / v.f); return `<div class="qb-sm"><span>${esc(n)}</span><b>${p}%</b><i><em style="width:${p}%"></em></i></div>`; }).join('') : '<p class="muted">Responda para ver o desempenho.</p>';
}

function lista(el) {
  guardarQb();
  const L = filtrar(), N = L.length, box = el.querySelector('#qbLista'), P = 10;
  el.querySelector('#qbN').textContent = num(N);
  el.querySelector('#qbRlm').innerHTML = F.m === 'rlm' ? `<a class="qb-tv" href="#/tabela-verdade"><span></span><div><b>Quadro interativo de tabela-verdade</b><small>Monte a tabela célula por célula e veja em verde o que acertou.</small></div><span class="qb-tv-ir">Abrir →</span></a>` : '';
  const pgs = el.querySelector('#qbPags'); pgs.innerHTML = '';
  if (!N) {
    box.innerHTML = `<div class="qb-vazio"><b>Nenhuma questão com esses filtros.</b><p class="muted">Troque a banca, o modo ou a situação, ou limpe os filtros.</p><button class="btn sec mini" type="button" id="qbVazioLimpa">Limpar filtros</button></div>`;
    box.querySelector('#qbVazioLimpa')?.addEventListener('click', () => window.__qbLimpar?.());
    return;
  }
  F.pag = Math.max(0, Math.min(F.pag || 0, N - 1)); // F.pag = questão em foco (a do gabarito)
  const sel = F.pag, ps = Math.floor(sel / P) * P, pe = Math.min(N, ps + P);
  const bolas = []; for (let i = ps; i < pe; i++) bolas.push(`<button type="button" class="qb-bola ${estadoDe(L[i])}${i === sel ? ' sel' : ''}" data-i="${i}" aria-label="Questão ${i + 1}">${i + 1}</button>`);
  const cards = []; for (let i = ps; i < pe; i++) {
    const it = L[i], add = ADDS.has(it.id);
    cards.push(`<section class="qb-main qb-q lt-q${i === sel ? ' foco' : ''}" data-i="${i}" style="--c:${it.mat.cor}">
      <div class="qb-corpo">${htmlQuestao(it.q, ctxDe(it), i + 1, `<button type="button" class="qb-mark ${add ? 'on' : ''}" data-add="${i}" title="Adicionar ao Caderno de erros" aria-label="Adicionar ao Caderno de erros"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z"/></svg></button>`)}</div></section>`);
  }
  const selAdd = ADDS.has(L[sel].id);
  box.innerHTML = `<div class="qb-prova">
    <aside class="qb-gab">
      <div class="qb-gab-top"><span class="qb-gab-t">◎ Questões</span><span class="qb-gab-n">${sel + 1} / ${num(N)}</span></div>
      <div class="qb-bolas">${bolas.join('')}</div>
      <div class="qb-leg"><span><i class="ok"></i>Acerto</span><span><i class="erro"></i>Erro</span><span><i class="nao"></i>Não respondida</span></div>
      <button type="button" class="qb-add" id="qbAdd">${selAdd ? '✓ No caderno de erros' : 'Adicionar ao Caderno de erros'}</button>
    </aside>
    <div class="qb-lista">${cards.join('')}</div>
    <aside class="qb-st">
      <div class="qb-st-top"><div class="qb-ring" id="sRing"><b id="sPct">0%</b></div><div class="qb-st-n"><b id="sF">0</b><span>RESPONDIDAS</span></div></div>
      <div class="qb-st-ac"><div class="g"><b id="sO">0</b><span>ACERTOS</span></div><div class="r"><b id="sE">0</b><span>ERROS</span></div></div>
      <div class="qb-st-m"><div class="qb-st-mt">DESEMPENHO POR MATÉRIA</div><div id="sMat"></div></div>
    </aside>
  </div>`;
  if (N > P) {
    pgs.innerHTML = `<button data-p="${ps - P}" ${ps ? '' : 'disabled'}>‹ Anteriores</button><span class="qb-pgn">${ps + 1}–${pe} de ${num(N)}</span><button data-p="${ps + P}" ${pe < N ? '' : 'disabled'}>Próximas ›</button>`;
    pgs.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => { F.pag = +b.dataset.p; lista(el); el.querySelector('.qb-prova').scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  }
  painelStats(el);
  const foco = (i) => { F.pag = i; box.querySelectorAll('.qb-bola.sel').forEach((b) => b.classList.remove('sel')); box.querySelector(`.qb-bola[data-i="${i}"]`)?.classList.add('sel'); box.querySelectorAll('.qb-q').forEach((c) => c.classList.toggle('foco', +c.dataset.i === i)); box.querySelector('.qb-gab-n').textContent = `${i + 1} / ${num(N)}`; box.querySelector('#qbAdd').textContent = ADDS.has(L[i].id) ? '✓ No caderno de erros' : 'Adicionar ao Caderno de erros'; guardarQb(); };
  box.querySelectorAll('.qb-bola').forEach((b) => (b.onclick = () => {
    const i = +b.dataset.i;
    if (i >= ps && i < pe) { foco(i); box.querySelector(`.qb-q[data-i="${i}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else { F.pag = i; lista(el); box.querySelector(`.qb-q[data-i="${i}"]`)?.scrollIntoView({ block: 'start' }); }
  }));
  const mandar = (i) => { const it = L[i]; if (ADDS.has(it.id)) return; const ctx = ctxDe(it); registrarAuto(ctx, it.q, false, RESP.get(it.id)?.r ?? null, chaveDe(ctx, it.q)); ADDS.add(it.id); lista(el); };
  box.querySelector('#qbAdd').onclick = () => mandar(F.pag);
  box.querySelectorAll('[data-add]').forEach((b) => (b.onclick = () => mandar(+b.dataset.add)));
  box.querySelectorAll('.qb-q').forEach((d) => {
    const i = +d.dataset.i, it = L[i], ctx = ctxDe(it);
    if (RESP.has(it.id)) { d.dataset.feito = 1; responder(d, it.q, RESP.get(it.id).r); }
    d.addEventListener('click', () => { if (F.pag !== i) foco(i); });
    d.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => {
      if (d.dataset.feito) return; d.dataset.feito = 1;
      const ok = responder(d, it.q, b.dataset.r);
      registrar(ctx, it.q, ok);
      RESP.set(it.id, { r: b.dataset.r, ok });
      sessao.feitas++; if (ok) sessao.ok++;
      sessao.mat ||= {}; const mm = (sessao.mat[it.mat.nome] ||= { f: 0, ok: 0 }); mm.f++; if (ok) mm.ok++;
      guardarQb(); painelStats(el);
      const bola = box.querySelector(`.qb-bola[data-i="${i}"]`); if (bola) { bola.classList.remove('nao', 'ok', 'erro'); bola.classList.add(estadoDe(it)); }
    }));
  });
}


// Painel de indicadores do aluno (usa o histórico real de respostas)
function painelQ(parcial, tot) {
  const L = BANCO.lista; let res = 0, ok = 0;
  const dias = new Map();
  for (const it of L) { const h = HIST.get(it.id); if (!h) continue; res++; if (h.acertou) ok++;
    const d = String(h.atualizado_em || '').slice(0, 10); if (d) { const x = dias.get(d) || [0, 0]; x[0]++; if (h.acertou) x[1]++; dias.set(d, x); } }
  for (const l of S.logs || []) if (l.feitas > 0 && !dias.has(l.data)) dias.set(l.data, [0, 0]);
  const iso = (d) => d.toISOString().slice(0, 10), hoje = new Date(); hoje.setHours(12, 0, 0, 0);
  let seq = 0; for (let d = new Date(hoje); ; d.setDate(d.getDate() - 1)) { if (dias.has(iso(d))) seq++; else if (seq || iso(d) !== iso(hoje)) break; if (seq > 1000) break; }
  const erros = res - ok, apr = res ? Math.round((ok / res) * 1000) / 10 : 0, pend = Math.max(0, tot - res);
  const cols = []; for (let i = 13; i >= 0; i--) { const d = new Date(hoje); d.setDate(d.getDate() - i); const x = dias.get(iso(d)); cols.push(x && x[0] ? Math.round((x[1] / x[0]) * 100) : null); }
  const tem = cols.some((c) => c != null);
  const bars = tem ? `<svg class="qd-g" viewBox="0 0 280 70" preserveAspectRatio="none" role="img" aria-label="Acerto por dia nos últimos 14 dias">${cols.map((c, i) => c == null ? `<rect x="${i * 20 + 3}" y="66" width="14" height="3" rx="1.5" fill="rgba(255,255,255,.1)"/>` : `<rect x="${i * 20 + 3}" y="${68 - (c / 100) * 64}" width="14" height="${(c / 100) * 64}" rx="2.5" fill="${c >= 70 ? '#D4A83C' : '#5B6479'}"/>`).join('')}</svg>` : '<p class="dc-vazio">Responda questões para ver a evolução dos últimos 14 dias.</p>';
  const k = (cl, v, t) => `<div class="qd-k ${cl}"><b>${v}</b><span>${t}</span></div>`;
  return `<section class="qd"><div class="qd-ks">
    ${k('', parcial ? '≈ ' + num(tot) : num(tot), 'Questões disponíveis')}${k('', num(res), 'Resolvidas')}${k('ok', num(ok), 'Acertadas')}${k('bad', num(erros), 'Erradas')}
    ${k('ouro', res ? apr.toString().replace('.', ',') + '%' : '—', 'Aproveitamento')}${k('', num(pend), 'Pendentes')}${k('', seq + (seq === 1 ? ' dia' : ' dias'), 'Sequência praticando')}</div>
    <div class="qd-ev"><div class="qd-evh"><b>Evolução do desempenho</b><small>acerto por dia · últimos 14 dias · conforme a última resposta de cada questão</small></div>${bars}</div></section>`;
}
