// Conteúdo programático (antiga Leitura interativa): quadro colorido de matérias → índice de tópicos → texto com questões. Aberta a todos os alunos.
import { imagemDe } from '../leitura/imagens.js';
import '../stf.js';
import { S, isAdmin } from '../state.js';
import { padronizar, minutosLeitura } from '../estetica.js';
import { esc, norm, iso, hoje } from '../util.js';
import { db, storage, MODO_DEMO } from '../backend.js';
import { toast, modal } from '../ui.js';
import { visiveis, materiasDe, acharLeitura, chaveQ, carregarMateria, materiaCarregada } from '../leitura/index.js';
import { meuCurso, minhaBanca } from '../cursos.js';
import { TEMAS, temaAtual } from '../temas.js';
import { registrarAuto } from '../caderno-store.js';
import { LETRA, embaralhar, intercalar, carregarHistorico, seloHistorico, registrar, htmlGabarito, htmlQuestao, responder, htmlFlash, cartoesAuto, ligarFlash, chaveDe, contarFlash } from '../questao.js';

// Padrão da banca do aluno: com banca de 4 alternativas (A a D), a múltipla escolha perde uma alternativa errada
// (sempre a mesma para cada questão) e o gabarito e as notas são reajustados.
function padraoBanca(q) {
  const b = minhaBanca();
  if (!b || b.alts !== 4 || !q.alts || q.alts.length <= 4) return q;
  const erradas = q.alts.map((_, k) => k).filter((k) => k !== q.r);
  const tira = erradas[parseInt(chaveQ(q.p), 36) % erradas.length];
  const ficam = q.alts.map((_, k) => k).filter((k) => k !== tira);
  return { ...q, alts: ficam.map((k) => q.alts[k]), r: ficam.indexOf(q.r), n: q.n ? ficam.map((k) => q.n[k]) : q.n };
}
const faixaCurso = () => {
  const c = meuCurso(); if (!c) return '';
  const b = minhaBanca();
  return `<div class="lt-curso"><span></span><div><b>${esc(c.nome)}</b><small>${b ? `Banca: ${esc(b.nome)} · questões no padrão ${esc(b.desc)}` : 'Banca ainda não definida: aparecem questões de todos os formatos'}</small></div></div>`;
};

const ler = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const chave = () => 'risk-lidos-' + (S.user?.id || 'x');
const lidos = () => new Set(ler(chave(), []));
let fonte = ler('risk-fonte', 17);

const POR_PAG = 10;

// ---------- Situação do conteúdo: verde (completo), vermelho (falta), amarelo (precisa atualizar, só admin) ----------
// Tópico completo = cerca de 1 hora de leitura (55 min ou mais) e 100 questões ou mais
// Matéria de consulta (Constituição e o Supremo): conteúdo do STF sob demanda, conta como completa
// Tópico ainda não baixado (texto aprofundado sob demanda): minutos e questões vêm de prof/meta.js
const topicoCompleto = (a) => !!a.consulta || (a._min ?? minutosLeitura(a.html + (a.aprof || ''), 0)) >= 55 && (a._q ?? (a.quiz || []).length) >= 100;
const materiaCompleta = (m) => m.assuntos.length > 0 && m.assuntos.every(topicoCompleto);
let REV = null; // { 'materia' ou 'materia/assunto': [motivos] }
async function carregarRevisoes(mats) {
  if (!isAdmin()) return (REV = {});
  const r = {};
  const add = (k, motivo) => (r[k] = r[k] || []).push(motivo);
  try { for (const x of await db.select('conteudo_revisao', {})) add(x.assunto ? x.materia + '/' + x.assunto : x.materia, x.nota || 'Marcado pelo administrador'); } catch {}
  try {
    const rep = (await db.select('reportes', { resolvido: 'eq.false', limit: 500 })).filter((x) => /^\[Leitura · /.test(x.texto || ''));
    for (const x of rep) { const mm = /^\[Leitura · (.+?) › (.+?)\]/.exec(x.texto); if (!mm) continue;
      const m = mats.find((y) => y.nome === mm[1]); const a = m?.assuntos.find((y) => y.titulo === mm[2]);
      if (m && a) add(m.id + '/' + a.id, 'Erro reportado por aluno'); }
  } catch {}
  return (REV = r);
}
const precisaAtualizar = (m, a) => isAdmin() && REV && (a ? !!REV[m.id + '/' + a.id] : (!!REV[m.id] || m.assuntos.some((x) => REV[m.id + '/' + x.id])));
// Matérias interativas: sem PDF/apostila e sem bolinha de completude
const SEM_PDF = new Set(['redacao-interativa']);
const bolas = (m, a) => {
  if (SEM_PDF.has(m.id)) return '';
  const ok = a ? topicoCompleto(a) : materiaCompleta(m);
  return `<span class="st-bola ${ok ? 'verde' : 'vermelha'}" title="${ok ? 'Completo (≈1 h de leitura e 100+ questões)' : 'Ainda não está completo'}"></span>${precisaAtualizar(m, a) ? '<span class="st-bola amarela" title="Precisa de atualização (só o administrador vê)"></span>' : ''}`;
};

export async function render(el, q) {
  const [mid, aid] = String(q?.get('a') || '').split('/');
  // Baixa o texto completo da matéria só agora (o app abre sem esperar os textos de todas as matérias)
  if (mid && !materiaCarregada(mid)) {
    el.innerHTML = '<div class="lt-baixando"><span class="spin"></span> Abrindo a matéria…</div>';
    try { await carregarMateria(mid); } catch {
      if (!String(location.hash).includes('a=' + mid)) return; // o aluno já mudou de página enquanto baixava
      el.innerHTML = '<div class="card"><b>Não consegui abrir a matéria agora.</b><p class="muted">Verifique a internet e toque em tentar de novo.</p><button class="btn" id="ltDeNovo">Tentar de novo</button></div>';
      el.querySelector('#ltDeNovo').onclick = () => render(el, q);
      return;
    }
    if (!String(location.hash).includes('a=' + mid)) return;
  }
  let m0 = visiveis().find((m) => m.id === mid);
  if (REV === null) await carregarRevisoes(visiveis());
  if (!m0) return quadro(el);
  // Língua estrangeira: o aluno escolhe inglês ou espanhol e vê só os tópicos do idioma escolhido
  if (m0.id === 'lingua-estrangeira') {
    const pedida = q?.get('l');
    if (pedida === 'trocar') { gravar('risk-lingua', ''); return escolherLingua(el, m0); }
    if (pedida === 'en' || pedida === 'es') gravar('risk-lingua', pedida);
    const lg = ler('risk-lingua', '');
    if (lg !== 'en' && lg !== 'es') return escolherLingua(el, m0);
    m0 = filtrarLingua(m0, lg);
  }
  const mat = { ...m0, assuntos: m0.assuntos.map((a) => (a.quiz ? { ...a, quiz: a.quiz.map((x) => embaralhar(padraoBanca(x))) } : a)) };
  let idx = mat.assuntos.findIndex((a) => a.id === aid);
  if (idx < 0) idx = Math.max(0, mat.assuntos.findIndex((a) => a.id === ler('risk-ultimo-' + mat.id, '')));
  gravar('risk-ultimo-' + mat.id, mat.assuntos[idx].id);
  leitura(el, q, mat, idx);
}

// ---------- Língua estrangeira: escolha do idioma ----------
const idiomaDoTopico = (id) => (/^espanhol/.test(id) ? 'es' : /^ingles|^gramatica$/.test(id) ? 'en' : '');
export function filtrarLingua(m, lg) {
  const ass = m.assuntos.filter((a) => { const i = idiomaDoTopico(a.id); return !i || i === lg; });
  return { ...m, nome: m.nome.replace(/\s*\(.*\)\s*$/, '') + (lg === 'en' ? ' · Inglês' : ' · Espanhol'), assuntos: ass, lingua: lg };
}
function escolherLingua(el, m) {
  const conta = (lg) => filtrarLingua(m, lg).assuntos.length;
  el.innerHTML = `<div class="row"><a class="btn sec mini" href="#/leitura">‹ Todas as matérias</a></div>
    <div class="lg-escolha"><div class="mono up">Conteúdo programático</div><h1>Língua Estrangeira</h1>
    <p class="muted">Escolha o idioma que você vai fazer na prova. Você verá só os tópicos desse idioma (as estratégias de leitura valem para os dois). Dá para trocar depois.</p>
    <div class="lg-cards">
      <a class="lg-card" href="#/leitura?a=lingua-estrangeira/&l=en"><span class="lg-flag">EN</span><b>Inglês</b><small>${conta('en')} tópicos · leitura, gramática, vocabulário e textos comentados</small><span class="btn">Estudar inglês</span></a>
      <a class="lg-card" href="#/leitura?a=lingua-estrangeira/&l=es"><span class="lg-flag">ES</span><b>Espanhol</b><small>${conta('es')} tópicos · leitura, gramática, heterossemânticos e textos comentados</small><span class="btn">Estudar espanhol</span></a>
    </div></div>`;
}

// Matérias que aparecem no edital atual do aluno (qualquer edital)
function doMeuEdital() {
  const ids = new Set();
  for (const t of S.topicos || []) for (const m of materiasDe(t.materia)) ids.add(m.id);
  return ids;
}

function quadro(el) {
  const L = lidos(), meu = doMeuEdital();
  // Conteúdo programático em ordem alfabética (os tópicos de cada matéria seguem a ordem de estudo)
  const ordem = [...visiveis()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR', { sensitivity: 'base' }));
  const ultimaBusca = ler('risk-busca-lt', '');
  el.innerHTML = `${faixaCurso()}<div class="mono up">Conteúdo programático</div><h1>Escolha a matéria</h1>
  <p class="muted" style="margin-top:-6px">Textos completos, com quadros, exemplos, pegadinhas e questões no fim de cada tópico. ${isAdmin() ? 'Como administrador, você vê todas as matérias.' : 'Aqui aparecem as matérias do seu edital.'}</p>
  <div class="lt-busca"><span><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg></span><input id="ltBusca" type="search" placeholder="Pesquise a matéria (ex.: Direito Penal, Trânsito, Português)" value="${esc(ultimaBusca)}" autocomplete="off" aria-label="Pesquisar matéria"></div>
  <div class="st-legenda"><span><i class="st-bola verde"></i> Matéria completa</span><span><i class="st-bola vermelha"></i> Ainda em construção</span>${isAdmin() ? '<span><i class="st-bola amarela"></i> Precisa de atualização (só você vê)</span>' : ''}</div>
  <div class="lt-filtros"><div class="lt-chips" id="ltChips">${[['todas', 'Todas'], ['and', 'Em andamento'], ['fim', 'Concluídas'], ['novo', 'Não iniciadas'], ['meu', 'No meu edital']].map(([k, t], i) => `<button type="button" data-f="${k}" class="${i ? '' : 'on'}">${t}</button>`).join('')}</div>
    <label class="lt-ord">Ordenar<select id="ltOrd"><option value="az">A–Z</option><option value="prog">Maior progresso</option></select></label></div>
  <div id="ltRes"></div>
  ${ordem.length ? '' : '<div class="card"><b>Nenhuma matéria liberada ainda.</b><p class="muted">Assim que o seu curso ou edital for definido, as matérias aparecem aqui.</p></div>'}
  <div class="lt-materias" id="ltMats">${ordem.map((m) => {
    const feitos = m.assuntos.filter((a) => L.has(m.id + '/' + a.id)).length, p = Math.round((feitos / m.assuntos.length) * 100);
    return `<a class="lt-mat" data-busca="${esc(norm(m.nome + ' ' + (m.apelidos || []).join(' ')))}" href="#/leitura?a=${m.id}/" style="--c:${m.cor}" data-p="${p}" data-meu="${meu.has(m.id) ? 1 : 0}" data-nome="${esc(m.nome)}">
      ${imagemDe(m.id) ? `<img class="lt-mat-img" src="${imagemDe(m.id)}" alt="" loading="lazy">` : `<span class="lt-mat-img lt-mat-ico">${m.ico}</span>`}
      <span class="lt-mat-ic" aria-hidden="true">${m.ico || ''}</span>
      <div class="lt-mat-txt"><b>${esc(m.nome)}</b>
      <small>${m.assuntos.length} tópicos · ${feitos} lidos${p ? ` · ${p}%` : ''}</small>
      <div class="lt-mat-bar"><div style="width:${p}%"></div></div></div>
      <span class="lt-mat-go" aria-hidden="true">→</span>
      <span class="st-bolas">${bolas(m)}</span>
      ${meu.has(m.id) ? '<span class="lt-mat-tag">No seu edital</span>' : ''}${SEM_PDF.has(m.id) ? '' : `<button class="lt-ap-card" type="button" data-apostila="${m.id}" title="Apostila completa da matéria em PDF">⤓ Apostila</button>`}</a>`;
  }).join('')}</div>`;
  const inp = el.querySelector('#ltBusca'), res = el.querySelector('#ltRes');
  let timer = 0, filtro = 'todas';
  const passa = (c) => { const p = Number(c.dataset.p); return filtro === 'todas' || (filtro === 'and' && p > 0 && p < 100) || (filtro === 'fim' && p >= 100) || (filtro === 'novo' && p === 0) || (filtro === 'meu' && c.dataset.meu === '1'); };
  el.querySelectorAll('#ltChips button').forEach((b) => (b.onclick = () => { filtro = b.dataset.f; el.querySelectorAll('#ltChips button').forEach((x) => x.classList.toggle('on', x === b)); busca(); }));
  el.querySelector('#ltOrd').onchange = (e) => { const box = el.querySelector('#ltMats'); const L2 = [...box.children]; L2.sort((a, b) => e.target.value === 'prog' ? Number(b.dataset.p) - Number(a.dataset.p) || a.dataset.nome.localeCompare(b.dataset.nome, 'pt-BR') : a.dataset.nome.localeCompare(b.dataset.nome, 'pt-BR', { sensitivity: 'base' })); L2.forEach((c) => box.appendChild(c)); };
  const busca = () => {
    const termo = norm(inp.value.trim());
    gravar('risk-busca-lt', inp.value.trim());
    el.querySelectorAll('.lt-mat').forEach((c) => (c.style.display = (!termo || c.dataset.busca.includes(termo)) && passa(c) ? '' : 'none'));
    res.innerHTML = termo && ![...el.querySelectorAll('.lt-mat')].some((c) => c.style.display !== 'none') ? '<div class="card muted">Nenhuma matéria com esse nome.</div>' : '';
  };
  inp.oninput = () => { clearTimeout(timer); timer = setTimeout(busca, 180); };
  el.querySelectorAll('[data-apostila]').forEach((b) => (b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); const m = visiveis().find((x) => x.id === b.dataset.apostila); if (m) pedirApostila(m); }));
  if (ultimaBusca) busca();
}

// Procura no título, nas palavras-chave e no texto de cada tópico. Título pesa mais que o texto.
const textoCache = new Map();
const textoDe = (m, a) => { const k = m.id + '/' + a.id; if (!textoCache.has(k)) textoCache.set(k, String(a.html || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ')); return textoCache.get(k); };
function buscar(mats, termo) {
  const partes = termo.split(/\s+/).filter(Boolean);
  const out = [];
  for (const m of mats) for (const a of m.assuntos) {
    const tit = norm(a.titulo || ''), ch = norm((a.chaves || []).join(' ') + ' ' + (a.arts || '')), mn = norm(m.nome);
    const txt = textoDe(m, a), tn = norm(txt);
    let pts = 0;
    for (const p of partes) {
      if (tit.includes(p)) pts += 10; else if (ch.includes(p)) pts += 6; else if (mn.includes(p)) pts += 3; else if (tn.includes(p)) pts += 1; else { pts = 0; break; }
    }
    if (!pts) continue;
    let trecho = '';
    const i = tn.indexOf(partes[0]);
    if (i >= 0 && !tit.includes(partes[0])) trecho = (i > 60 ? '…' : '') + txt.slice(Math.max(0, i - 60), i + 120).trim() + '…';
    out.push({ m, a, pts, trecho });
  }
  return out.sort((x, y) => y.pts - x.pts).slice(0, 40);
}
// Destaca o termo pesquisado (sem acento e sem diferenciar maiúsculas)
function marca(texto, termo) {
  const t = esc(texto), n = norm(texto);
  const p = termo.split(/\s+/)[0]; const i = n.indexOf(p);
  if (!p || i < 0 || n.length !== texto.length) return t;
  return esc(texto.slice(0, i)) + '<mark class="lt-hl">' + esc(texto.slice(i, i + p.length)) + '</mark>' + esc(texto.slice(i + p.length));
}

// ---------- Apostila da matéria (PDF com todos os tópicos) ----------
const m0DaLeitura = (mat) => { const m = visiveis().find((x) => x.id === mat.id) || mat; return m.id === 'lingua-estrangeira' && mat.lingua ? filtrarLingua(m, mat.lingua) : m; };
async function pedirApostila(m0) {
  if (!materiaCarregada(m0.id)) { toast('Preparando a matéria…'); try { await carregarMateria(m0.id); } catch { toast('Sem internet para preparar a apostila.', 'erro'); return; } m0 = visiveis().find((x) => x.id === m0.id) || m0; }
  let m = m0;
  if (m.id === 'lingua-estrangeira' && !m.lingua) { const lg = ler('risk-lingua', ''); if (lg === 'en' || lg === 'es') m = filtrarLingua(m, lg); }
  const nq = m.assuntos.reduce((s, a) => s + (a.quiz || []).length, 0);
  modal(`<h3>Apostila de ${esc(m.nome)}</h3>
    <p class="muted" style="font-size:14px">PDF completo dos <b>${m.assuntos.length} tópicos</b>, com sumário, quadros coloridos (números que caem, bizus, cartões para memorizar, pegadinhas, lei seca, jurisprudência e casos práticos) e sem flashcards nem botões.</p>
    <label class="check"><input type="checkbox" id="apQ"> Incluir as questões de cada tópico com gabarito comentado (${nq} questões; o arquivo fica bem maior)</label>
    <div class="row" style="margin-top:14px"><span class="sp"></span><button class="btn" id="apOk">⤓ Gerar apostila</button></div>`, {
    onMount: (box, close) => {
      box.querySelector('#apOk').onclick = async () => {
        const comQuestoes = box.querySelector('#apQ').checked; close();
        const tela = document.createElement('div'); tela.className = 'pdf-gerando'; tela.innerHTML = '<div><span class="spin"></span><b>Gerando a apostila</b><small id="pdfMsg">Preparando…</small></div>'; document.body.appendChild(tela);
        try {
          const mat = { ...m, assuntos: m.assuntos.map((a) => (a.quiz ? { ...a, quiz: a.quiz.map((x) => padraoBanca(x)) } : a)) };
          const { baixarApostila } = await import('../pdf-topico.js');
          await baixarApostila(mat, { comQuestoes }, (t) => { const x = tela.querySelector('#pdfMsg'); if (x && t) x.textContent = t; });
          toast('Apostila baixada.');
        } catch (e) { console.error(e); toast(e.message || 'Não foi possível gerar a apostila.', 'erro'); }
        finally { tela.remove(); }
      };
    },
  });
}

function leitura(el, q, mat, idx) {
  const a = mat.assuntos[idx], L = lidos(), k = mat.id + '/' + a.id;
  const nME = (a.quiz || []).filter((x) => x.alts).length, nCE = (a.quiz || []).length - nME;
  const feitos = mat.assuntos.filter((x) => L.has(mat.id + '/' + x.id)).length;
  const ir = (i) => `#/leitura?a=${mat.id}/${mat.assuntos[i].id}`;
  const fav = new Set(ler('risk-fav-' + (S.user?.id || 'x'), []));
  el.innerHTML = `<div class="lt-pro">
  <div class="lt-top">
    <div class="lt-top-esq"><a class="lt-tb" href="#/leitura">← Voltar</a><button class="lt-tb" id="ltCap" type="button">Capítulos</button>${mat.lingua ? '<a class="lt-tb" href="#/leitura?a=lingua-estrangeira/&l=trocar">Trocar idioma</a>' : ''}</div>
    <div class="lt-top-tit"><small>${esc(mat.nome)}</small><b>${esc(a.titulo)}</b></div>
    <div class="lt-top-dir"><label class="lt-concl" title="Marcar este tópico como concluído"><span>Concluído</span><input type="checkbox" id="ltConcl" ${L.has(k) ? 'checked' : ''}><i></i></label></div>
  </div>
  <nav class="lt-ferr" aria-label="Ferramentas de leitura">
    ${SEM_PDF.has(mat.id) ? '' : '<button type="button" id="ltPdf" title="Baixar este tópico em PDF">↓</button>'}
    <button type="button" id="ltNota" title="Minhas anotações deste tópico">&#9998;</button>
    <button type="button" id="ltFav" class="${fav.has(k) ? 'on' : ''}" title="Favoritar tópico">${fav.has(k) ? '★' : '☆'}</button>
    <button type="button" id="ltTela" title="Tela cheia">&#9974;</button>
    <button type="button" id="ltMais" title="Aumentar letra">A+</button>
    <button type="button" id="ltMenos" title="Diminuir letra">A−</button>
    <button type="button" id="ltErro" title="Reportar erro neste texto">!</button>
  </nav>
  ${mat.recorte ? `<div class="lt-recorte"><b>Recorte do seu edital:</b> ${esc(mat.recorte)}. Aparecem só os tópicos cobrados.</div>` : ''}
  <div class="lt-wrap" style="--c:${mat.cor}">
    <aside class="card lt-indice" id="ltIndice">
      <div class="row" style="margin:2px 0 6px"><div class="mono up">Capítulos · ${feitos}/${mat.assuntos.length} concluídos</div><span class="sp"></span><button class="linkbtn lt-fecha-cap" id="ltCapX" type="button">✕</button></div>
      <div class="lt-mat-bar" style="margin-bottom:10px"><div style="width:${Math.round((feitos / mat.assuntos.length) * 100)}%"></div></div>
      <select id="ltSel" class="lt-sel-mob">${mat.assuntos.map((x, i) => `<option value="${i}" ${i === idx ? 'selected' : ''}>${i + 1}. ${esc(x.titulo)}${L.has(mat.id + '/' + x.id) ? ' ✓' : ''}</option>`).join('')}</select>
      <ol class="lt-lista">${mat.assuntos.map((x, i) => `<li class="${i === idx ? 'on' : ''} ${L.has(mat.id + '/' + x.id) ? 'lido' : ''}"><a href="${ir(i)}">${bolas(mat, x)}${esc(x.titulo)}</a></li>`).join('')}</ol>
      ${SEM_PDF.has(mat.id) ? '' : '<button class="btn sec mini lt-ap-btn" id="ltApostila" type="button">⤓ Apostila da matéria (PDF)</button>'}
    </aside>
    <article class="card lt-texto">
      <div class="lt-meta"><span class="pill">${idx + 1} de ${mat.assuntos.length}</span>${a.arts ? `<span class="pill">${esc(a.arts)}</span>` : ''}<span class="pill lt-tempo" title="Leitura do texto essencial + aprofundamento">⏱ ~${minutosLeitura(a.html + (a.aprof || ''), 0)} min</span><span class="sp"></span>
        ${isAdmin() ? '<button class="btn sec mini" id="ltEditar" title="Só o administrador vê este botão">Editar conteúdo</button>' : ''}</div>
      <h2 class="lt-h">${esc(a.titulo)}</h2>
      <p class="muted lt-sub">${a.editado ? 'Revisado pelo administrador' : 'Atualizado em ' + esc(String(mat.atualizado || '').split(' · ')[0]) + ' · ' + (a.quiz || []).length + ' questões neste tópico'}</p>
      <p class="muted lt-ia">Texto, questões e flashcards elaborados com auxílio de inteligência artificial e revisados pela equipe do PROJETO R.I.S.K. Achou algo errado? Use “Reportar erro”.</p>
      ${isAdmin() ? `<div class="st-admin">${bolas(mat, a)} <b>${topicoCompleto(a) ? 'Tópico completo' : `Faltam: ${minutosLeitura(a.html + (a.aprof || ''), 0) < 55 ? `leitura (${minutosLeitura(a.html + (a.aprof || ''), 0)} de 55 min)` : ''}${minutosLeitura(a.html + (a.aprof || ''), 0) < 55 && (a.quiz || []).length < 100 ? ' e ' : ''}${(a.quiz || []).length < 100 ? `questões (${(a.quiz || []).length} de 100)` : ''}`}</b>
        ${(REV?.[mat.id + '/' + a.id] || []).length ? `<span class="muted">· ${esc(REV[mat.id + '/' + a.id].join('; '))}</span>` : ''}<span class="sp"></span>
        <button class="btn mini sec" id="stMarca">${(REV?.[mat.id + '/' + a.id] || []).some((x) => x !== 'Erro reportado por aluno') ? 'Tirar marca de atualização' : 'Marcar para atualizar'}</button></div>` : ''}
      <div class="abas lt-abas" id="ltAbas">
        <button data-aba="ess" class="on">Essencial</button>
        ${a.aprof ? '<button data-aba="apr">Aprofundamento</button>' : ''}
        <button data-aba="jur" hidden>Jurisprudência</button>
        ${a.quiz?.length ? `<button data-aba="qst">Questões (${a.quiz.length})</button>` : ''}
      </div>
      <div class="lt-corpo" style="font-size:${fonte}px">
        <section data-pane="ess">${a.html}</section>
        ${a.aprof ? `<section data-pane="apr" hidden>${a.aprof}</section>` : ''}
        <section data-pane="jur" hidden><p class="muted">Súmulas e decisões dos tribunais superiores que mais caem sobre este tópico. Confira sempre se houve mudança recente de entendimento.</p></section>
      </div>
      ${a.quiz?.length ? `<section data-pane="qst" hidden>${blocoQuiz(a)}</section>` : ''}
      ${mat.lei ? `<p class="muted" style="font-size:13px;margin-top:18px">Material de estudo do Projeto R.I.S.K. Confira sempre o <a href="${mat.lei}" target="_blank" rel="noopener">texto oficial atualizado</a>.</p>` : ''}
      <div class="row" style="margin-top:12px">
        <button class="btn ${L.has(k) ? 'sec' : ''}" id="ltLido">${L.has(k) ? '✓ Lido (desmarcar)' : 'Marcar como lido'}</button><span class="sp"></span>
        ${idx > 0 ? `<a class="btn sec" href="${ir(idx - 1)}">‹ Anterior</a>` : ''}${idx < mat.assuntos.length - 1 ? `<a class="btn sec" href="${ir(idx + 1)}">Próximo ›</a>` : ''}
      </div>
    </article>
  </div></div>`;

  const $ = (s) => el.querySelector(s);
  // Ferramentas do leitor
  const ind = $('#ltIndice');
  $('#ltCap').onclick = () => ind.classList.toggle('aberto');
  $('#ltCapX').onclick = () => ind.classList.remove('aberto');
  $('#ltConcl').onchange = () => { const s2 = lidos(); s2.has(k) ? s2.delete(k) : s2.add(k); gravar(chave(), [...s2]); render(el, q); };
  if ($('#ltApostila')) $('#ltApostila').onclick = () => pedirApostila(m0DaLeitura(mat));
  import('../redacao.js').then((r) => r.montarExercicios(el.querySelector('.lt-texto'), S.user?.id || 'x')).catch(() => {});
  if ($('#ltPdf')) $('#ltPdf').onclick = async () => {
    const b = $('#ltPdf'); if (b.disabled) return; b.disabled = true;
    const tela = document.createElement('div'); tela.className = 'pdf-gerando'; tela.innerHTML = '<div><span class="spin"></span><b>Gerando o seu PDF</b><small id="pdfMsg">Preparando…</small></div>'; document.body.appendChild(tela);
    try { const { baixarPdfTopico } = await import('../pdf-topico.js'); await baixarPdfTopico(mat, a, (t) => { const m = tela.querySelector('#pdfMsg'); if (m && t) m.textContent = t; }); toast('PDF baixado.'); }
    catch (e) { console.error(e); toast(e.message || 'Não foi possível gerar o PDF.', 'erro'); }
    finally { tela.remove(); b.disabled = false; }
  };
  $('#ltTela').onclick = () => { const r = el.querySelector('.lt-pro'); if (document.fullscreenElement) document.exitFullscreen(); else (r.requestFullscreen ? r.requestFullscreen() : null)?.catch?.(() => {}); };
  $('#ltFav').onclick = () => { const f = new Set(ler('risk-fav-' + (S.user?.id || 'x'), [])); f.has(k) ? f.delete(k) : f.add(k); gravar('risk-fav-' + (S.user?.id || 'x'), [...f]); const on = f.has(k); $('#ltFav').classList.toggle('on', on); $('#ltFav').textContent = on ? '★' : '☆'; toast(on ? 'Tópico favoritado.' : 'Favorito removido.'); };
  $('#ltNota').onclick = () => { const kn = 'risk-nota-' + (S.user?.id || 'x') + '-' + k; modal(`<h3>Minhas anotações</h3><p class="muted" style="font-size:13.5px">${esc(a.titulo)} · ficam salvas neste aparelho.</p><textarea id="ntT" style="min-height:200px">${esc(ler(kn, ''))}</textarea><button class="btn" id="ntS" style="margin-top:8px">Salvar</button>`, { onMount: (m, close) => (m.querySelector('#ntS').onclick = () => { gravar(kn, m.querySelector('#ntT').value); toast('Anotação salva.'); close(); }) }); };
  // índice com rolagem própria: deixa o tópico atual visível dentro dele, sem mexer na rolagem da página
  { const ind = $('.lt-indice'), on = $('.lt-lista li.on');
    if (ind && on && ind.scrollHeight > ind.clientHeight) ind.scrollTop = Math.max(0, on.offsetTop - ind.offsetTop - ind.clientHeight / 3); }
  // padrão visual (quadros de lei, caixas, marca-texto) em qualquer texto, inclusive os vindos de PDF
  padronizar($('[data-pane="ess"]'), $('[data-pane="apr"]'));
  // Jurisprudência: junta os blocos espalhados no texto numa aba própria
  // (só nas matérias de Direito; nas demais, os quadros ficam no próprio texto e a aba não aparece)
  const jur = $('[data-pane="jur"]');
  if (ehDireito(mat)) {
    el.querySelectorAll('[data-pane="ess"] .lt-juris, [data-pane="apr"] .lt-juris').forEach((j) => jur.appendChild(j));
    // jurisprudência comentada fica no texto e ganha uma cópia na aba de jurisprudência
    el.querySelectorAll('[data-pane="ess"] .lt-jc, [data-pane="apr"] .lt-jc').forEach((j) => jur.appendChild(j.cloneNode(true)));
    if (jur.querySelector('.lt-juris, .lt-jc')) $('[data-aba="jur"]').hidden = false;
  }
  el.querySelectorAll('#ltAbas [data-aba]').forEach((b) => (b.onclick = () => {
    el.querySelectorAll('#ltAbas [data-aba]').forEach((y) => y.classList.toggle('on', y === b));
    el.querySelectorAll('[data-pane]').forEach((p) => (p.hidden = p.dataset.pane !== b.dataset.aba));
    try { sessionStorage.setItem('risk-aba-' + mat.id + '/' + a.id, b.dataset.aba); } catch {}
  }));
  // Se o celular recarregou o app, reabre a aba em que o aluno estava (Aprofundamento, Jurisprudência, Questões)
  try { const ab = sessionStorage.getItem('risk-aba-' + mat.id + '/' + a.id); const bt = ab && ab !== 'ess' ? el.querySelector(`#ltAbas [data-aba="${ab}"]:not([hidden])`) : null; if (bt) bt.click(); } catch {}
  if (typeof a.montar === 'function') a.montar(el);
  const stB = $('#stMarca');
  if (stB) stB.onclick = async () => {
    const marcado = (REV?.[mat.id + '/' + a.id] || []).some((x) => x !== 'Erro reportado por aluno');
    try {
      if (marcado) await db.remove('conteudo_revisao', { materia: 'eq.' + mat.id, assunto: 'eq.' + a.id });
      else { const nota = prompt('O que precisa ser atualizado? (ex.: lei nova, súmula alterada)', '') ; if (nota === null) return; await db.insert('conteudo_revisao', [{ materia: mat.id, assunto: a.id, nota: nota || 'Marcado pelo administrador' }]); }
      REV = null; await carregarRevisoes(visiveis()); toast(marcado ? 'Marca retirada.' : 'Tópico marcado para atualização.'); leitura(el, q, mat, idx);
    } catch (e) { toast('Rode a atualização 24 do Supabase para usar as marcas. (' + e.message + ')', 'erro'); }
  };
  $('#ltErro').onclick = () => modal(`<h3>Reportar erro</h3><p class="muted" style="font-size:14px">${esc(mat.nome)} › ${esc(a.titulo)}</p>
    <textarea id="erT" style="min-height:120px" placeholder="Descreva o erro: o trecho, o que está errado e, se souber, a fonte correta."></textarea><button class="btn" id="erE" style="margin-top:8px">Enviar</button>`, {
    onMount: (m, close) => (m.querySelector('#erE').onclick = async () => {
      const t = m.querySelector('#erT').value.trim(); if (!t) return toast('Descreva o erro.', 'erro');
      try { await db.insert('reportes', [{ user_id: S.user.id, texto: `[Leitura · ${mat.nome} › ${a.titulo}] ${t}` }]); toast('Obrigado! O erro foi enviado para revisão.'); close(); } catch (e) { toast(e.message, 'erro'); }
    }),
  });
  const fonteAjusta = (d) => { fonte = Math.min(24, Math.max(14, fonte + d)); gravar('risk-fonte', fonte); $('.lt-corpo').style.fontSize = fonte + 'px'; };
  $('#ltMenos').onclick = () => fonteAjusta(-1);
  $('#ltMais').onclick = () => fonteAjusta(1);
  $('#ltSel').onchange = () => { location.hash = ir(Number($('#ltSel').value)); };
  // Flashcards: os do conteúdo, ou um baralho automático com os itens de Certo/Errado
  const ess = $('[data-pane="ess"]');
  if (!ess.querySelector('.lt-flash') && a.quiz?.length) ess.insertAdjacentHTML('beforeend', htmlFlash(cartoesAuto(a.quiz), '🃏 Revisão rápida em flashcards: clique no cartão para ver a resposta'));
  // RLM (lógica): atalho para o quadro interativo de tabela-verdade
  if (mat.id === 'rlm' && ['proposicoes', 'equivalencias', 'logica-argumentacao'].includes(a.id)) ess.insertAdjacentHTML('afterbegin', '<a class="qb-tv lt-tvbox" href="#/tabela-verdade"><span></span><div><b>Quadro interativo de tabela-verdade</b><small>Monte a tabela célula por célula, todos os dias: o que estiver certo fica verde, o errado fica vermelho e o app mostra o porquê.</small></div><span class="qb-tv-ir">Treinar →</span></a>');
  const ctx = contexto(mat, a);
  const ligar = () => ligarFlash(el, ctx);
  if (S.user && !S.flashFeitos) contarFlash().then(ligar); else ligar();
  if (a.quiz?.length) carregarHistorico(ctx).then(() => { const ja = questoesDoPdf(el, ctx); perguntasNoTexto(el, ctx, ja); questoesJuris(el, ctx); quiz(el, mat, a, ctx); });
  if (isAdmin()) $('#ltEditar').onclick = () => editar(el, q, mat, a);
  $('#ltLido').onclick = () => { const s = lidos(); s.has(k) ? s.delete(k) : s.add(k); gravar(chave(), [...s]); render(el, q); };
}


// Bloco de questões (usado na leitura e nas apostilas)
export function blocoQuiz(a) {
  const nME = (a.quiz || []).filter((x) => x.alts).length, nCE = (a.quiz || []).length - nME;
  const tid = temaAtual(), T = TEMAS[tid] || {};
  const cab = '<h3>Teste seu conhecimento</h3>';
  return `<div class="lt-quiz">${cab}
        <div class="lt-qgrid"><div class="lt-qmain">
        <p class="muted" style="margin-top:0">${nCE} de Certo ou Errado${nME ? ` e ${nME} de múltipla escolha` : ''}. <span id="ltPlacar"></span></p>
        <div class="row lt-qbar">${nME && nCE ? `<select id="ltTipo"><option value="">Todos os tipos</option><option value="ce">Só Certo/Errado</option><option value="me">Só múltipla escolha</option></select>` : ''}
          <select id="ltHist"><option value="">Todas as questões</option><option value="novas">Só as que nunca respondi</option><option value="erradas">Só as que errei</option><option value="semacerto">Esconder as que já acertei</option></select>
          <button class="btn sec mini" id="ltMist">Embaralhar</button><span class="sp"></span><span class="muted" style="font-size:13px" id="ltPag"></span>
          <button class="btn sec mini" id="ltAnt">‹</button><button class="btn sec mini" id="ltProx">›</button></div>
        <div id="ltLista"></div>
        <div class="row" style="margin-top:12px"><button class="btn sec lt-nav" id="ltAnt2">← Anterior</button><button class="btn lt-nav lt-nav-p" id="ltProx2">Próximas →</button><span class="sp"></span>
          <span class="muted" style="font-size:13px" id="ltSalvar"></span></div>
        <p class="muted" style="font-size:13px;margin-bottom:0">Cada resposta entra sozinha nas suas questões do dia, nos pontos fracos e nas revisões.</p></div>
        <aside class="lt-desemp" id="ltDesemp" aria-live="polite">
          <button type="button" class="ld-topo" id="ldTog" aria-expanded="false" aria-controls="ldCorpo"><span class="ld-tt">Seu desempenho</span><span class="ld-mini"><b id="ldPctM">—</b><i id="ldOkM">0 ✓</i><i id="ldErrM">0 ✗</i></span><span class="ld-seta" aria-hidden="true">▾</span></button>
          <div class="ld-corpo" id="ldCorpo">
            <div class="ld-geral"><div class="ld-anel"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" class="ld-fundo"/><circle cx="22" cy="22" r="18" class="ld-arco" id="ldArco" stroke-dasharray="0 113"/></svg><b id="ldPct">—</b></div>
              <div class="ld-n"><b id="ldResp">0</b><small>respondidas</small></div></div>
            <div class="ld-par"><div class="ld-n ok"><b id="ldOk">0</b><small>acertos</small></div><div class="ld-n bad"><b id="ldErr">0</b><small>erros</small></div></div>
            <div class="ld-res"><small>Resumo por matéria</small><div class="ld-lin"><span id="ldMatN">Matéria</span><em id="ldMatP">—</em></div><div class="ld-barra"><i id="ldMatB" style="width:0%"></i></div></div>
            <div class="ld-res"><small>Resumo por assunto</small><div class="ld-lin"><span id="ldAssN">Assunto</span><em id="ldAssP">—</em></div><div class="ld-barra"><i id="ldAssB" style="width:0%"></i></div></div>
            <div class="ld-bizu" id="ldBizu" hidden><small>Bizu da prova</small><p id="ldBizuT"></p></div>
          </div>
        </aside></div></div>`;
}

// Contexto das questões de um tópico (para histórico e contagem)
function contexto(mat, a) {
  const tp = (S.topicos || []).find((t) => { const r = acharLeitura(t.materia, t.topico); return r?.a && r.mat.id === mat.id && r.a.id === a.id; });
  return { mat, a, topicoId: tp?.id || null, materia: tp?.materia || mat.nome };
}

// Questões dentro do texto: um "Pare e responda" depois de algumas seções (prefere as que o aluno ainda não acertou)
// Questões que estavam no meio do PDF: aparecem no mesmo lugar, para responder (marcador .lt-qpdf com a chave do enunciado)
function questoesDoPdf(el, ctx) {
  const usadas = new Set();
  const q = ctx.a.quiz || [];
  el.querySelectorAll('[data-pane="ess"] .lt-qpdf[data-k]').forEach((mk) => {
    const i = q.findIndex((x) => chaveQ(x.p) === mk.dataset.k); if (i < 0) { mk.remove(); return; }
    usadas.add(i);
    const box = document.createElement('div'); box.className = 'lt-qin lt-q'; box.dataset.q = i;
    box.innerHTML = `<b class="lt-tit">Questão do material</b>` + htmlQuestao(q[i], ctx);
    mk.replaceWith(box);
    box.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => { if (box.dataset.feito) return; box.dataset.feito = 1; registrar(ctx, q[i], responder(box, q[i], b.dataset.r)); }));
  });
  if (usadas.size) el.querySelectorAll('.lt-q-aviso').forEach((x) => x.remove());
  return usadas;
}

// Matérias de Direito (só nelas aparece a aba de Jurisprudência)
const DIREITO = new Set(['administrativo', 'constitucional', 'penal', 'processo-penal', 'processo', 'extravagante', 'lei-organica-pcmg', 'direitos-humanos', 'civil', 'processo-civil', 'financeiro', 'previdenciario', 'trabalho', 'ambiental-urbanistico', 'transito', 'belovale']);
const ehDireito = (mat) => DIREITO.has(mat.id) || /^(direito|legisla|lei |c[oó]digo)/i.test(norm(mat.nome || ''));
const JURIS_CS = /\b(STF|STJ|TST|TSE|TJ[A-Z]{2}|RE \d|REsp|HC \d|RHC|ADI|ADPF|ADC)\b/;
const JURIS_CI = /\b(s[uú]mula|tema \d|jurisprud[eê]ncia|repercuss[aã]o geral|recurso repetitivo)/i;
const JURIS_RE = { test: (t) => JURIS_CS.test(t) || JURIS_CI.test(t) };
// Questões sobre jurisprudência também dentro da aba Jurisprudência
function questoesJuris(el, ctx) {
  const pane = el.querySelector('[data-pane="jur"]'); const bt = el.querySelector('[data-aba="jur"]');
  if (!pane || !ehDireito(ctx.mat)) return;
  const q = ctx.a.quiz || [];
  const idx = q.map((x, i) => [x, i]).filter(([x]) => JURIS_RE.test(`${x.p} ${x.prof || ''} ${x.x || ''}`)).map(([, i]) => i);
  if (!idx.length) return;
  bt.hidden = false;
  // Jurisprudência comentada antes das questões: cada entendimento cobrado, com a explicação
  const REF_RE = /((?:S|s)[uú]mula\s+(?:Vinculante\s+)?(?:n[ºo°.]\s*)?\d+(?:\s+do\s+(?:STF|STJ|TST))?|Tema\s+(?:n[ºo°.]\s*)?[\d.]+(?:\s+d[oa]\s+(?:STF|STJ|[Rr]epercuss[aã]o [Gg]eral))?|\b(?:RE|REsp|HC|RHC|ADI|ADPF|ADC|AgRg)\s+(?:n[ºo°.]\s*)?[\d.]+|\bSTF\b|\bSTJ\b|\bTST\b|\bTSE\b)/;
  const ESP_RE = new RegExp(REF_RE.source.split('|\\bSTF')[0] + ')');
  const vistos = new Set(); const cards = [];
  idx.forEach((i) => {
    const x = q[i]; const exp = String(x.x || x.prof || '').trim(); if (!exp) return;
    const chave = exp.slice(0, 80); if (vistos.has(chave)) return; vistos.add(chave);
    const t = `${x.p} ${exp}`; const esp = t.match(ESP_RE);
    const ref = ((esp && esp[0]) || (t.match(REF_RE) || ['Tribunais superiores'])[0]).replace(/\s+/g, ' ');
    cards.push({ ref: /^(STF|STJ|TST|TSE)$/i.test(ref) ? `Entendimento do ${ref.toUpperCase()}` : ref, exp, resumo: x.e || '' });
  });
  if (cards.length) {
    const jc = document.createElement('div'); jc.className = 'lt-jauto';
    jc.innerHTML = `<h3 style="margin-top:18px">Jurisprudência comentada (${cards.length})</h3><p class="muted" style="margin-top:0">Leia a explicação de cada entendimento antes de responder às questões abaixo.</p>` +
      cards.map((c, k) => `<div class="lt-jc" style="border-left:4px solid var(--brand, #b8860b);padding:10px 14px;margin:10px 0;border-radius:8px;background:color-mix(in srgb, var(--brand, #b8860b) 7%, transparent)">
        <b>${k + 1}. ${c.ref}</b><p style="margin:6px 0 0">${c.exp}</p>${c.resumo ? `<p style="margin:6px 0 0"><b>Em resumo:</b> ${c.resumo}</p>` : ''}</div>`).join('');
    pane.appendChild(jc);
  }
  const box = document.createElement('div'); box.className = 'lt-jq';
  box.innerHTML = `<h3 style="margin-top:22px">Questões de jurisprudência (${idx.length})</h3><p class="muted" style="margin-top:0">Questões do tópico que cobram súmulas, temas e decisões dos tribunais.</p>`;
  idx.forEach((i, k) => {
    const d = document.createElement('div'); d.className = 'lt-q'; d.dataset.q = i;
    d.innerHTML = htmlQuestao(q[i], ctx, k + 1);
    d.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => { if (d.dataset.feito) return; d.dataset.feito = 1; registrar(ctx, q[i], responder(d, q[i], b.dataset.r)); }));
    box.appendChild(d);
  });
  pane.appendChild(box);
}

function perguntasNoTexto(el, ctx, ja = new Set()) {
  const ess = el.querySelector('[data-pane="ess"]'); if (!ess || ess.querySelector('.lt-qin:not([data-pdf])') || ja.size) return;
  const marcadores = [...ess.querySelectorAll('.lt-pare')];
  const h3 = [...ess.querySelectorAll(':scope > h3')];
  const pontos = marcadores.length ? marcadores : h3.filter((_, i) => i > 0 && i % 2 === 0);
  if (!pontos.length && h3.length > 1) pontos.push(h3[h3.length - 1]);
  const q = ctx.a.quiz; if (!q?.length || !pontos.length) return;
  const nao = q.map((_, i) => i).filter((i) => !ctx.hist.get(chaveDe(ctx, q[i]))?.acertou);
  const pool = intercalar(q, nao.length >= pontos.length ? nao : q.map((_, i) => i));
  pontos.slice(0, 8).forEach((p, k) => {
    const i = pool[k]; if (i === undefined) return;
    const box = document.createElement('div'); box.className = 'lt-qin lt-q'; box.dataset.q = i;
    box.innerHTML = `<b class="lt-tit">Pare e responda</b>` + htmlQuestao(q[i], ctx);
    p.before(box);
    box.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => { if (box.dataset.feito) return; box.dataset.feito = 1; registrar(ctx, q[i], responder(box, q[i], b.dataset.r)); }));
  });
}

// Questões: páginas de 10, filtros (tipo e histórico), embaralhar, Certo/Errado e múltipla escolha
export function quiz(el, mat, a, ctx0) {
  const $ = (s) => el.querySelector(s);
  const ctx = ctx0 || contexto(mat, a);
  if (!ctx.hist) { carregarHistorico(ctx).then(() => quiz(el, mat, a, ctx)); return; }
  const resp = new Map(); // índice da questão → resposta dada
  let ordem = intercalar(a.quiz, a.quiz.map((_, i) => i)), pag = 0;
  const hist = (i) => ctx.hist.get(chaveDe(ctx, a.quiz[i]));
  const filtrada = () => {
    const t = $('#ltTipo')?.value, h = $('#ltHist')?.value;
    return ordem.filter((i) => (!t || (t === 'me') === !!a.quiz[i].alts)
      && (!h || (h === 'novas' && !hist(i)) || (h === 'erradas' && hist(i) && !hist(i).acertou) || (h === 'semacerto' && !hist(i)?.acertou)));
  };
  const placar = () => {
    const c = [...resp.values()].filter((v) => v.ok).length;
    $('#ltPlacar').textContent = resp.size ? `Placar: ${c}/${resp.size} (${Math.round((100 * c) / resp.size)}%)` : '';
    const n = resp.size, pc = n ? Math.round((100 * c) / n) : 0, d = el.querySelector('#ltDesemp');
    if (d) {
      const T = (q, v) => { const x = d.querySelector(q); if (x) x.textContent = v; };
      T('#ldResp', n); T('#ldOk', c); T('#ldErr', n - c); T('#ldPct', n ? pc + '%' : '—');
      T('#ldPctM', n ? pc + '%' : '—'); T('#ldOkM', c + ' ✓'); T('#ldErrM', (n - c) + ' ✗');
      d.querySelector('#ldArco').setAttribute('stroke-dasharray', `${(113 * pc) / 100} 113`);
      d.classList.toggle('bom', n > 0 && pc >= 70); d.classList.toggle('ruim', n > 0 && pc < 60);
      resumos(d);
      const ult = [...resp.keys()].pop(), qb = a.quiz[ult];
      bizu(d, qb);
    }
  };
  // resumo por matéria e por assunto: dados reais do histórico do aluno (última resposta de cada questão)
  const matHist = new Map(); let matCarregada = false;
  const pct = (m, pref) => { let t = 0, ok = 0; for (const [k, v] of m) { if (pref && !k.startsWith(pref)) continue; t++; if (v.acertou) ok++; } return t ? { p: Math.round((100 * ok) / t), t } : null; };
  const resumos = (d) => {
    const mer = new Map(matHist); for (const [k, v] of ctx.hist || []) mer.set(k, v);
    const M = pct(mer, ctx.mat.id + '/'), A = pct(ctx.hist || new Map(), '');
    const pone = (id, r) => { d.querySelector('#ld' + id + 'P').textContent = r ? r.p + '%' : '—'; d.querySelector('#ld' + id + 'B').style.width = (r ? r.p : 0) + '%'; d.querySelector('#ld' + id + 'P').title = r ? r.t + ' questões respondidas' : 'Sem respostas ainda'; };
    pone('Mat', M); pone('Ass', A);
    d.querySelector('#ldMatN').textContent = ctx.mat.nome || 'Matéria'; d.querySelector('#ldAssN').textContent = ctx.a.titulo || 'Assunto';
  };
  const bizu = (d, q) => {
    const lista = (v) => (Array.isArray(v) ? v : String(v || '').split('||')).map((t) => String(t).trim()).filter(Boolean);
    let t = q ? (lista(q.b)[0] || '') : '';
    if (!t) { const q2 = a.quiz.find((x) => lista(x.b).length); t = q2 ? lista(q2.b)[0] : ''; }
    const b = d.querySelector('#ldBizu'); if (!t) { b.hidden = true; return; }
    b.hidden = false; d.querySelector('#ldBizuT').textContent = t.length > 190 ? t.slice(0, 187) + '…' : t;
  };
  { const d0 = el.querySelector('#ltDesemp');
    if (d0) {
      const tog = d0.querySelector('#ldTog'); tog.onclick = () => { const on = d0.classList.toggle('aberto'); tog.setAttribute('aria-expanded', on ? 'true' : 'false'); };
      if (S.user && !MODO_DEMO) db.selectAll('respostas_leitura', { user_id: 'eq.' + S.user.id, chave: `like.${ctx.mat.id}/*` }).then((rows) => { for (const r of rows) matHist.set(r.chave, r); matCarregada = true; resumos(d0); }).catch(() => { resumos(d0); });
      resumos(d0); bizu(d0, null);
    } }
  ctx.aoContar = (n) => { const st = $('#ltSalvar'); if (st) st.textContent = `✓ ${n} ${n === 1 ? 'resposta contada' : 'respostas contadas'} nas questões de hoje`; };
  const ADD = new Set(); // questões mandadas ao caderno de erros nesta visita
  const estQ = (i) => { const r = resp.get(i); if (r) return r.ok ? 'ok' : 'erro'; const h = ctx.hist?.get(chaveDe(ctx, a.quiz[i])); return h ? (h.acertou ? 'ok' : 'erro') : 'nao'; };
  // Gabarito em bolinhas (4 colunas x 20 linhas por página) + as questões da página (10 a 50). pag = questão em foco.
  const por = 10; // sempre 10 questões por página
  const desenhar = () => {
    const lista = filtrada(), N = lista.length, box0 = $('#ltLista'), P = por;
    $('#ltPag').textContent = N ? `Questão ${Math.min(pag, N - 1) + 1} de ${N}` : '';
    if (!N) { box0.innerHTML = '<p class="muted">Nenhuma questão com esse filtro.</p>'; ['#ltAnt', '#ltAnt2', '#ltProx', '#ltProx2'].forEach((s) => ($(s).disabled = true)); return; }
    pag = Math.max(0, Math.min(pag, N - 1));
    const sel = pag, ps = Math.floor(sel / P) * P, pe = Math.min(N, ps + P);
    ['#ltAnt', '#ltAnt2'].forEach((x) => ($(x).disabled = ps === 0));
    ['#ltProx', '#ltProx2'].forEach((x) => ($(x).disabled = pe >= N));
    const bolas = []; for (let k = ps; k < pe; k++) bolas.push(`<button type="button" class="qb-bola ${estQ(lista[k])}${k === sel ? ' sel' : ''}" data-k="${k}" aria-label="Questão ${k + 1}">${k + 1}</button>`);
    const cards = []; for (let k = ps; k < pe; k++) { const i = lista[k], add = ADD.has(i);
      cards.push(`<section class="qb-main lt-q${k === sel ? ' foco' : ''}" data-q="${i}" data-k="${k}">
        <header class="qb-mcab"><div class="qb-mid"><span class="qb-ico" aria-hidden="true">&#9776;</span><div><div class="qb-mt">Questão <b>${k + 1}</b> de ${N}</div><div class="qb-ms">${esc(ctx.mat.nome || '')} <i>|</i> ${esc(a.titulo || '')}</div></div></div><button type="button" class="qb-mark qb-markt ${add ? 'on' : ''}" data-add="${i}" aria-label="Adicionar ao Caderno de Erros">${add ? '✓ No Caderno de Erros' : 'Adicionar ao Caderno de Erros'}</button></header>
        <div class="qb-corpo">${htmlQuestao(a.quiz[i], ctx)}</div></section>`); }
    box0.innerHTML = `<div class="qb-prova duo"><aside class="qb-gab">
      <div class="qb-gab-top"><span class="qb-gab-t">◎ Questões</span><span class="qb-gab-n">${sel + 1} / ${N}</span></div>
      <div class="qb-bolas">${bolas.join('')}</div>
      <div class="qb-leg"><span><i class="ok"></i>Acerto</span><span><i class="erro"></i>Erro</span><span><i class="nao"></i>Não respondida</span></div>
      <button type="button" class="qb-add" id="ltAdd">${ADD.has(lista[sel]) ? '✓ No caderno de erros' : 'Adicionar ao Caderno de erros'}</button>
    </aside><div class="qb-lista">${cards.join('')}</div></div>`;
    const foco = (k) => { pag = k; box0.querySelectorAll('.qb-bola.sel').forEach((b) => b.classList.remove('sel')); box0.querySelector(`.qb-bola[data-k="${k}"]`)?.classList.add('sel'); box0.querySelectorAll('.lt-q').forEach((c) => c.classList.toggle('foco', +c.dataset.k === k)); box0.querySelector('.qb-gab-n').textContent = `${k + 1} / ${N}`; $('#ltPag').textContent = `Questão ${k + 1} de ${N}`; box0.querySelector('#ltAdd').textContent = ADD.has(lista[k]) ? '✓ No caderno de erros' : 'Adicionar ao Caderno de erros'; };
    box0.querySelectorAll('.qb-bola').forEach((b) => (b.onclick = () => {
      const k = +b.dataset.k;
      if (k >= ps && k < pe) { foco(k); box0.querySelector(`.lt-q[data-k="${k}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      else { pag = k; desenhar(); box0.querySelector(`.lt-q[data-k="${k}"]`)?.scrollIntoView({ block: 'start' }); }
    }));
    const mandar = (i) => { if (ADD.has(i)) return; const q = a.quiz[i]; registrarAuto(ctx, q, false, resp.get(i)?.r ?? null, chaveDe(ctx, q)); ADD.add(i); desenhar(); };
    box0.querySelector('#ltAdd').onclick = () => mandar(lista[pag]);
    box0.querySelectorAll('[data-add]').forEach((b) => (b.onclick = () => mandar(+b.dataset.add)));
    box0.querySelectorAll('.lt-q').forEach((box) => {
      const i = Number(box.dataset.q), k = +box.dataset.k, q = a.quiz[i];
      box.addEventListener('click', () => { if (pag !== k) foco(k); });
      if (resp.has(i)) responder(box, q, resp.get(i).r);
      box.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => {
        if (resp.has(i)) return;
        const ok = responder(box, q, b.dataset.r);
        resp.set(i, { r: b.dataset.r, ok }); placar(); registrar(ctx, q, ok);
        const bl = box0.querySelector(`.qb-bola[data-k="${k}"]`); if (bl) { bl.classList.remove('nao', 'ok', 'erro'); bl.classList.add(estQ(i)); }
        box.querySelector('.lt-q-res').insertAdjacentHTML('beforeend', '<div><button class="linkbtn" data-de-novo>Responder de novo</button></div>');
        box.querySelector('[data-de-novo]').onclick = () => { resp.delete(i); desenhar(); placar(); };
      }));
    });
  };
  const ir = (d) => { pag = Math.max(0, Math.floor(pag / por) * por + d * por); desenhar(); $('.lt-quiz').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  $('#ltAnt').onclick = $('#ltAnt2').onclick = () => ir(-1);
  $('#ltProx').onclick = $('#ltProx2').onclick = () => ir(1);
  if ($('#ltTipo')) {
    // padrão da banca do aluno (ele pode trocar), mas só quando o tópico tem questões suficientes nesse formato;
    // senão mostra todas, para o aluno da FGV/Consulplan não ficar com o banco quase vazio
    const b = minhaBanca();
    if (b) {
      const nFmt = (a.quiz || []).filter((x) => (b.formato === 'me') === !!x.alts).length;
      $('#ltTipo').value = nFmt >= 10 ? b.formato : '';
    }
    $('#ltTipo').onchange = () => { pag = 0; desenhar(); };
  }
  $('#ltHist').onchange = () => { pag = 0; desenhar(); };
  $('#ltMist').onclick = () => { ordem = intercalar(a.quiz, ordem.map((i) => [Math.random(), i]).sort((x, y) => x[0] - y[0]).map((x) => x[1])); pag = 0; desenhar(); };
  desenhar();
}

// ---------- imagens no editor (só administrador) ----------
// Insere a imagem onde estava o cursor; depois, clicando nela, dá para mudar posição, tamanho, legenda,
// subir/descer de bloco ou arrastar para qualquer ponto do texto.
const POS = { esq: 'lt-fig-esq', centro: 'lt-fig-centro', dir: 'lt-fig-dir' };
const TAM = { p: 'lt-fig-p', m: 'lt-fig-m', g: 'lt-fig-g' };
function figuraHtml(src, legenda, pos, tam, alt) {
  return `<figure class="lt-fig ${POS[pos] || POS.centro} ${TAM[tam] || TAM.m}" contenteditable="false" draggable="true"><img src="${esc(src)}" alt="${esc(alt || legenda || 'Imagem ilustrativa')}" loading="lazy">${legenda ? `<figcaption>${esc(legenda)}</figcaption>` : ''}</figure>`;
}
function ligarImagens(area, corpo) {
  let faixa = null; // ponto do texto onde a imagem vai entrar
  const guarda = () => { const sel = getSelection(); if (sel.rangeCount && area.contains(sel.anchorNode)) faixa = sel.getRangeAt(0).cloneRange(); };
  area.addEventListener('keyup', guarda); area.addEventListener('mouseup', guarda);
  const blocoDe = (n) => { while (n && n.parentNode !== area) n = n.parentNode; return n && n !== area ? n : null; };
  const inserir = (htmlFig) => {
    const tmp = document.createElement('div'); tmp.innerHTML = htmlFig; const fig = tmp.firstElementChild;
    const bl = faixa ? blocoDe(faixa.startContainer) : null;
    if (bl) bl.after(fig); else area.appendChild(fig);
    seleciona(fig); fig.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };
  corpo.querySelector('[data-img]').onclick = () => {
    guarda();
    modal(`<h3>Inserir imagem</h3>
      <p class="muted" style="font-size:13px;margin-top:-6px">A imagem entra logo depois do parágrafo onde está o cursor. Depois você pode arrastá-la ou usar ↑ ↓ para mudar de lugar.</p>
      <div class="campo"><label>Arquivo (JPG, PNG ou WebP, até 5 MB)</label><input type="file" id="imF" accept="image/*"></div>
      <div class="campo"><label>ou endereço da imagem (https://…)</label><input id="imU" placeholder="https://" style="width:100%"></div>
      <div class="ed-prev" id="imP" hidden></div>
      <div class="campo"><label>Legenda (opcional)</label><input id="imL" style="width:100%" placeholder="Ex.: Fluxo do inquérito policial"></div>
      <div class="row"><div class="campo"><label>Posição</label><select id="imPos"><option value="centro">Centro (sozinha na linha)</option><option value="esq">À esquerda, texto ao lado</option><option value="dir">À direita, texto ao lado</option></select></div>
        <div class="campo"><label>Tamanho</label><select id="imTam"><option value="p">Pequena</option><option value="m" selected>Média</option><option value="g">Largura total</option></select></div></div>
      <p class="muted" style="font-size:12px">Use imagens próprias ou com direito de uso. Evite brasões e logotipos oficiais.</p>
      <div class="row"><span class="sp"></span><button class="btn" id="imOk">Inserir</button></div>`, {
      onMount: (m, close) => {
        const $ = (q) => m.querySelector(q); let arq = null;
        $('#imF').onchange = (e) => { arq = e.target.files[0] || null; if (!arq) return; if (arq.size > 5 * 1024 * 1024) { arq = null; e.target.value = ''; return toast('A imagem deve ter até 5 MB.', 'erro'); } $('#imP').hidden = false; $('#imP').innerHTML = `<img src="${URL.createObjectURL(arq)}" alt="">`; };
        $('#imOk').onclick = async (ev) => {
          const url = $('#imU').value.trim();
          if (!arq && !/^https:\/\//i.test(url)) return toast('Escolha um arquivo ou cole um endereço https://', 'erro');
          ev.target.disabled = true;
          try {
            let src = url;
            if (arq) { const ext = (arq.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, ''); src = await storage.upload('leitura', `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`, arq); }
            inserir(figuraHtml(src, $('#imL').value.trim(), $('#imPos').value, $('#imTam').value));
            if (MODO_DEMO && arq) toast('No modo demonstração a imagem some ao recarregar.');
            close();
          } catch (e) { toast(/bucket|not found|leitura/i.test(e.message) ? 'Rode a atualização 17 no Supabase para poder enviar imagens.' : e.message, 'erro'); ev.target.disabled = false; }
        };
      },
    });
  };
  // Barra de ajuste da imagem selecionada
  const barra = document.createElement('div'); barra.className = 'ed-figbar'; barra.hidden = true;
  barra.innerHTML = `<button data-f="esq" title="À esquerda">⬅</button><button data-f="centro" title="Centro">⬛</button><button data-f="dir" title="À direita">→</button><span></span><button data-t="p">P</button><button data-t="m">M</button><button data-t="g">G</button><span></span><button data-mv="-1" title="Subir um bloco">↑</button><button data-mv="1" title="Descer um bloco">↓</button><button data-leg title="Legenda">Legenda</button><button data-del title="Remover">✕</button>`;
  corpo.appendChild(barra);
  let sel = null;
  const posiciona = () => { if (!sel) return; const r = sel.getBoundingClientRect(), c = corpo.getBoundingClientRect(); barra.style.top = `${r.top - c.top - 44 + corpo.scrollTop}px`; barra.style.left = `${Math.max(0, r.left - c.left)}px`; };
  function seleciona(fig) { area.querySelectorAll('.ed-sel').forEach((x) => x.classList.remove('ed-sel')); sel = fig; if (fig) { fig.classList.add('ed-sel'); barra.hidden = false; posiciona(); } else barra.hidden = true; }
  area.addEventListener('click', (e) => { const f = e.target.closest('figure.lt-fig'); seleciona(f && area.contains(f) ? f : null); });
  barra.onmousedown = (e) => e.preventDefault();
  barra.querySelectorAll('[data-f]').forEach((b) => (b.onclick = () => { if (!sel) return; Object.values(POS).forEach((c) => sel.classList.remove(c)); sel.classList.add(POS[b.dataset.f]); posiciona(); }));
  barra.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => { if (!sel) return; Object.values(TAM).forEach((c) => sel.classList.remove(c)); sel.classList.add(TAM[b.dataset.t]); posiciona(); }));
  barra.querySelectorAll('[data-mv]').forEach((b) => (b.onclick = () => { if (!sel) return; if (b.dataset.mv === '-1') sel.previousElementSibling?.before(sel); else sel.nextElementSibling?.after(sel); posiciona(); sel.scrollIntoView({ block: 'nearest' }); }));
  barra.querySelector('[data-leg]').onclick = () => { if (!sel) return; const atual = sel.querySelector('figcaption')?.textContent || ''; const t = prompt('Legenda da imagem (deixe vazio para tirar):', atual); if (t === null) return; let fc = sel.querySelector('figcaption'); if (!t.trim()) { fc?.remove(); return; } if (!fc) { fc = document.createElement('figcaption'); sel.appendChild(fc); } fc.textContent = t.trim(); const im = sel.querySelector('img'); if (im && (!im.alt || im.alt === 'Imagem ilustrativa')) im.alt = t.trim(); };
  barra.querySelector('[data-del]').onclick = () => { if (sel && confirm('Remover esta imagem do texto?')) { sel.remove(); seleciona(null); } };
  window.addEventListener('scroll', posiciona, { passive: true });
  // Arrastar e soltar em qualquer ponto do texto
  let arrastando = null;
  area.addEventListener('dragstart', (e) => { const f = e.target.closest?.('figure.lt-fig'); if (!f) return; arrastando = f; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); f.classList.add('ed-arrastando'); });
  area.addEventListener('dragend', () => { arrastando?.classList.remove('ed-arrastando'); arrastando = null; area.querySelectorAll('.ed-alvo').forEach((x) => x.classList.remove('ed-alvo', 'ed-alvo-baixo')); });
  area.addEventListener('dragover', (e) => {
    if (!arrastando) return; e.preventDefault();
    area.querySelectorAll('.ed-alvo').forEach((x) => x.classList.remove('ed-alvo', 'ed-alvo-baixo'));
    const bl = blocoDe(e.target); if (!bl || bl === arrastando) return;
    const r = bl.getBoundingClientRect(); bl.classList.add('ed-alvo'); if (e.clientY > r.top + r.height / 2) bl.classList.add('ed-alvo-baixo');
  });
  area.addEventListener('drop', (e) => {
    if (!arrastando) return; e.preventDefault();
    const bl = blocoDe(e.target);
    if (bl && bl !== arrastando) { const r = bl.getBoundingClientRect(); if (e.clientY > r.top + r.height / 2) bl.after(arrastando); else bl.before(arrastando); }
    area.querySelectorAll('.ed-alvo').forEach((x) => x.classList.remove('ed-alvo', 'ed-alvo-baixo'));
    seleciona(arrastando); arrastando.classList.remove('ed-arrastando'); arrastando = null;
  });
}

// ---------- edição do texto pelo administrador ----------
// Edita o texto "cru" do tópico (sem as questões e marcações automáticas) e grava em leitura_edicoes: vale para todos os alunos.
const limparEdicao = (html) => {
  const t = document.createElement('template'); t.innerHTML = html;
  t.content.querySelectorAll('script,iframe,object,embed,style,link,meta').forEach((x) => x.remove());
  t.content.querySelectorAll('*').forEach((x) => [...x.attributes].forEach((at) => { if (/^on/i.test(at.name) || /javascript:/i.test(at.value) || ['contenteditable', 'draggable'].includes(at.name)) x.removeAttribute(at.name); }));
  t.content.querySelectorAll('img').forEach((im) => { if (!/^(https:|data:image\/|blob:)/i.test(im.getAttribute('src') || '')) im.closest('figure')?.remove() ?? im.remove(); });
  t.content.querySelectorAll('.ed-sel').forEach((x) => x.classList.remove('ed-sel'));
  t.content.querySelectorAll('.ed-figbar').forEach((x) => x.remove());
  return t.innerHTML.replace(/<p>\s*(<br>)?\s*<\/p>/g, '').trim();
};
function editar(el, q, mat, a) {
  const corpo = el.querySelector('.lt-corpo');
  el.querySelectorAll('[data-pane="qst"], #ltAbas').forEach((x) => (x.hidden = true));
  const editado = (S.edicoes || []).some((e) => e.id === mat.id + '/' + a.id);
  corpo.innerHTML = `<div class="ed-barra">
      <button data-c="bold" title="Negrito"><b>B</b></button>
      <button data-m="mark" title="Marca-texto">Destacar</button>
      <button data-b="h3" title="Título da seção">Título</button>
      <button data-b="p" title="Parágrafo normal">¶ Texto</button>
      <button data-c="insertUnorderedList" title="Lista">• Lista</button>
      <button data-x="lt-peg" title="Caixa de atenção">Atenção</button>
      <button data-x="lt-dica" title="Caixa de dica">Dica</button>
      <button data-x="lt-ex" title="Caixa de exemplo">Exemplo</button>
      <button data-x="lt-lei" title="Quadro de texto da lei">Lei</button>
      <button data-img title="Inserir imagem no ponto onde está o cursor">Imagem</button>
      <button data-c="undo" title="Desfazer">↶</button>
      <button data-html title="Editar o código HTML">&lt;/&gt;</button>
    </div>
    <div class="ed-area" contenteditable="true">${a.html}</div>
    <textarea class="ed-cod" hidden></textarea>
    <div class="row" style="margin-top:10px"><button class="btn sec" id="edCanc">Cancelar</button>
      ${editado ? '<button class="btn sec" id="edVolta" title="Apaga a edição e volta ao texto original do app">Restaurar original</button>' : ''}
      <span class="sp"></span><span class="muted" style="font-size:12.5px">Vale para todos os alunos.</span><button class="btn verde" id="edOk">Salvar</button></div>`;
  const area = corpo.querySelector('.ed-area'), cod = corpo.querySelector('.ed-cod');
  const bloco = () => { let n = getSelection().anchorNode; while (n && n.parentNode !== area) n = n.parentNode; return n && n !== area ? n : null; };
  corpo.querySelectorAll('.ed-barra button').forEach((b) => (b.onmousedown = (ev) => ev.preventDefault()));
  corpo.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => document.execCommand(b.dataset.c)));
  corpo.querySelectorAll('[data-b]').forEach((b) => (b.onclick = () => document.execCommand('formatBlock', false, b.dataset.b)));
  corpo.querySelector('[data-m]').onclick = () => {
    const s = getSelection(); if (!s.rangeCount || s.isCollapsed) return toast('Selecione o trecho que quer destacar.', 'erro');
    const r = s.getRangeAt(0), mk = document.createElement('mark'); mk.className = 'lt-hl';
    try { r.surroundContents(mk); } catch { toast('Selecione um trecho dentro de um mesmo parágrafo.', 'erro'); }
  };
  const TIT = { 'lt-peg': 'Atenção', 'lt-dica': 'Dica de memorização', 'lt-ex': 'Exemplo', 'lt-lei': 'Texto da lei' };
  corpo.querySelectorAll('[data-x]').forEach((b) => (b.onclick = () => {
    const n = bloco(); if (!n) return toast('Clique dentro do parágrafo que vai virar caixa.', 'erro');
    if (n.nodeType === 1 && n.classList.contains(b.dataset.x)) { n.replaceWith(...[...n.childNodes].filter((c) => !c.classList?.contains('lt-tit'))); return; }
    const d = document.createElement('div'); d.className = b.dataset.x; d.innerHTML = `<b class="lt-tit">${TIT[b.dataset.x]}</b> `;
    n.before(d); d.appendChild(n);
  }));
  ligarImagens(area, corpo);
  corpo.querySelector('[data-html]').onclick = () => {
    if (cod.hidden) { cod.value = area.innerHTML; cod.hidden = false; area.hidden = true; }
    else { area.innerHTML = cod.value; cod.hidden = true; area.hidden = false; }
  };
  const volta = () => render(el, q);
  corpo.querySelector('#edCanc').onclick = volta;
  const id = mat.id + '/' + a.id;
  corpo.querySelector('#edVolta')?.addEventListener('click', async () => {
    if (!confirm('Apagar a edição e voltar ao texto original deste tópico?')) return;
    try { await db.remove('leitura_edicoes', { id: 'eq.' + id }); S.edicoes = (S.edicoes || []).filter((e) => e.id !== id); toast('Texto original restaurado.'); volta(); } catch (er) { toast(er.message, 'erro'); }
  });
  corpo.querySelector('#edOk').onclick = async (ev) => {
    const html = limparEdicao(cod.hidden ? area.innerHTML : cod.value);
    if (html.replace(/<[^>]+>/g, '').trim().length < 20) return toast('O texto ficou vazio.', 'erro');
    ev.target.disabled = true;
    const reg = { id, html, editado_por: S.user.id, atualizado_em: new Date().toISOString() };
    try {
      await db.insert('leitura_edicoes', [reg], { upsert: true, onConflict: 'id' });
      S.edicoes = [...(S.edicoes || []).filter((e) => e.id !== id), reg];
      toast('Texto salvo. Já vale para todos os alunos.'); volta();
    } catch (er) { ev.target.disabled = false; toast(/leitura_edicoes/.test(er.message) ? 'Rode a atualização 15 no Supabase antes de editar.' : er.message, 'erro'); }
  };
}
