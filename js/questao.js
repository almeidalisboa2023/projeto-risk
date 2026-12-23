// Peças comuns das questões da leitura, das apostilas e dos simulados:
// histórico por aluno ("acertou/errou anteriormente"), contagem nas questões do dia, gabarito com fala de professor,
// alternativas embaralhadas (para o gabarito não ficar previsível) e flashcards.
import { registrarAuto } from './caderno-store.js';
import { S } from './state.js';
import { db } from './backend.js';
import { esc, iso, hoje } from './util.js';
import { toast } from './ui.js';
import { chaveQ } from './leitura/chave.js';
import { passoAPasso } from './rlm-tutor.js';
import { resolucaoFisica } from './fisica-tutor.js';
import { figura } from './desenhos.js';

export const LETRA = 'ABCDE';
const hash = (s) => parseInt(chaveQ(String(s)), 36) || 0;

// ---------- alternativas embaralhadas ----------
// Cada aluno vê as alternativas numa ordem própria (fixa para ele), então a letra certa varia.
// Questões com "todas/nenhuma das anteriores" ou referência a letras mantêm a ordem original.
const PRESA = /anterior|acima|todas as alternativas|nenhuma das|\b(a|b|c|d|e) e (a|b|c|d|e)\b|alternativas? [a-e]\b/i;
// Se o comentário cita a letra ("a alternativa D..."), a ordem original é mantida: a letra citada não pode divergir da mostrada.
const LETRA_NO_GAB = /\b(alternativas?|letras?)\s+[A-E]\b/i;
const citaLetra = (q) => [q.x, q.pg, q.e, ...(q.v || []), ...(q.b || []), ...(Array.isArray(q.n) ? q.n : [])].some((t) => typeof t === 'string' && LETRA_NO_GAB.test(t));
export function embaralhar(q, semente = S.user?.id || '') {
  if (!q.alts || q.alts.length < 3 || q.alts.some((t) => PRESA.test(t)) || citaLetra(q)) return q;
  let h = hash(semente + '|' + q.p);
  const ord = q.alts.map((_, k) => k);
  for (let i = ord.length - 1; i > 0; i--) { h = (Math.imul(h, 1103515245) + 12345) >>> 0; const j = h % (i + 1); [ord[i], ord[j]] = [ord[j], ord[i]]; }
  return { ...q, alts: ord.map((k) => q.alts[k]), r: ord.indexOf(q.r), n: q.n ? ord.map((k) => q.n[k]) : q.n, _ordem: ord };
}

// Ordem que intercala Certo e Errado (o aluno não consegue "chutar pelo padrão" da página)
export function intercalar(quiz, idx) {
  const me = idx.filter((i) => quiz[i].alts), c = idx.filter((i) => !quiz[i].alts && quiz[i].c), e = idx.filter((i) => !quiz[i].alts && !quiz[i].c);
  const base = [];
  for (let t = 0; c.length || e.length; t++) {
    const querE = ((Math.imul(t + 11, 2654435761) >>> 0) % 2) === 0;
    base.push((querE && e.length) || !c.length ? e.shift() : c.shift());
  }
  const out = [];
  base.forEach((x, i) => { out.push(x); if (i % 3 === 2 && me.length) out.push(me.shift()); });
  return [...out, ...me];
}

// ---------- histórico do aluno ----------
export const chaveDe = (ctx, q) => `${ctx.mat.id}/${ctx.a.id}/${chaveQ(q.p)}`;
export async function carregarHistorico(ctx) {
  ctx.hist = new Map();
  if (!S.user) return ctx.hist;
  try {
    const rows = await db.selectAll('respostas_leitura', { user_id: 'eq.' + S.user.id, chave: `like.${ctx.mat.id}/${ctx.a.id}/*` });
    for (const r of rows) ctx.hist.set(r.chave, r);
  } catch { /* sem a tabela (SQL 14 não rodado) o resto funciona */ }
  return ctx.hist;
}
export function seloHistorico(ctx, q) {
  const h = ctx.hist?.get(chaveDe(ctx, q)); if (!h) return '';
  const d = h.atualizado_em ? new Date(h.atualizado_em).toLocaleDateString('pt-BR') : '';
  const dt = d ? `<span class="qx-data" title="Última resposta">${d}</span>` : '';
  return h.acertou ? `<span class="lt-hist ok" title="${h.acertos || 1} de ${h.tentativas || 1} acertos">✔ Acertou</span>${dt}`
    : `<span class="lt-hist erro" title="${h.acertos || 0} de ${h.tentativas || 1} acertos">✖ Errou</span>${dt}`;
}

// Conta a resposta: grava o histórico da questão e junta as respostas para as "questões de hoje"
const filas = new Map();
export function registrar(ctx, q, ok) {
  if (!S.user) return;
  registrarAuto(ctx, q, ok, ULT && ULT.q === q ? ULT.r : null, chaveDe(ctx, q));
  const k = chaveDe(ctx, q), ant = ctx.hist?.get(k);
  const reg = { id: S.user.id + ':' + k, user_id: S.user.id, chave: k, acertou: ok, tentativas: (ant?.tentativas || 0) + 1, acertos: (ant?.acertos || 0) + (ok ? 1 : 0), atualizado_em: new Date().toISOString() };
  ctx.hist?.set(k, reg);
  db.insert('respostas_leitura', [reg], { upsert: true, onConflict: 'id' }).catch(() => {});
  const fk = ctx.mat.id + '/' + ctx.a.id;
  const f = filas.get(fk) || { ctx, feitas: 0, acertos: 0, timer: null, total: 0 };
  f.feitas++; f.acertos += ok ? 1 : 0; f.total++; filas.set(fk, f);
  clearTimeout(f.timer); f.timer = setTimeout(() => descarregar(fk), 2000);
  ctx.aoContar?.(f.total);
}
async function descarregar(fk) {
  const f = filas.get(fk); if (!f || !f.feitas) return;
  const { ctx } = f, feitas = f.feitas, acertos = f.acertos; f.feitas = 0; f.acertos = 0; clearTimeout(f.timer); f.timer = null;
  try {
    const [log] = await db.insert('question_logs', [{ user_id: S.user.id, edital_id: S.edital?.id || null, topico_id: ctx.topicoId || null, materia: ctx.materia || ctx.mat.nome, data: iso(hoje()), feitas, acertos, origem: 'app' }]);
    if (log) S.logs.push(log);
  } catch (e) { f.feitas += feitas; f.acertos += acertos; toast('Não consegui salvar as respostas: ' + e.message, 'erro'); }
}
const tudo = () => { for (const k of filas.keys()) descarregar(k); };
window.addEventListener('hashchange', tudo); window.addEventListener('pagehide', tudo);

// ---------- gabarito em forma de bate-papo com o professor ----------
// Escolhe sempre um índice válido (nada de "undefined" no texto).
const um = (lista, n) => lista[((n >>> 0) % lista.length + lista.length) % lista.length];
const ABRE_OK = ['Boa! Mandou bem.', 'Isso aí, acertou!', 'Perfeito, é isso mesmo.', 'Show! Você pegou a ideia.', 'Acertou! Agora vamos garantir que foi pelo motivo certo, e não no chute.', 'Muito bem! Essa a banca adora cobrar.'];
const ABRE_ERRO = ['Calma, essa derruba muita gente. Vem comigo que eu te mostro.', 'Não foi dessa vez, mas olha que interessante o que está por trás dela.', 'Errar aqui é ótimo: agora você não erra na prova. Olha só.', 'Quase! O detalhe que pegou você é justamente o que a banca gosta de trocar.', 'Essa é clássica de prova. Bora entender de vez.', 'Tranquilo, essa tem uma casca de banana. Vou te explicar.'];
const POR_QUE = ['E por quê?', 'Vamos ao motivo:', 'Pensa comigo:', 'O raciocínio é este:', 'Repara no detalhe:', 'Olha o que a lei diz:'];
const ERRADO_PORQUE = ['O erro do item está aqui:', 'Onde está a pegadinha?', 'O que deixa o item errado é isto:', 'A banca trocou um detalhe:'];
const OUTRAS = ['E as outras alternativas? Olha por que cada uma cai:', 'Agora vamos olhar as outras, porque a banca pode cobrar qualquer uma delas:', 'Bora passar pelas demais, uma por uma:'];
const FECHO = ['Pra levar pra prova:', 'Anota aí:', 'Resumindo em uma frase:'];
const msg = (t, cls = '') => t ? `<div class="lt-msg ${cls}"><div class="lt-bal">${t}</div></div>` : '';
const corta = (t, n = 140) => { t = String(t ?? ''); return t.length > n ? t.slice(0, n - 1) + '…' : t; };

export function htmlGabarito(q, ok, marcada) {
  // Gabarito no formato "professor": veredito, explicação, "Vamos entender", desenho, bizu e gabarito final.
  // Campos: x (explicação principal), v (lista "Vamos entender"), b (lista "Bizu"), pg (pegadinha), n (nota de cada alternativa), e (fundamento), d (desenho).
  const h = hash(q.p), me = Array.isArray(q.alts) && q.alts.length;
  const r = me ? Math.max(0, Math.min(q.alts.length - 1, Number(q.r) || 0)) : 0;
  const x = String(q.x || '').trim(), e = String(q.e || '').trim(), pg = String(q.pg || '').trim();
  const lista = (v) => (Array.isArray(v) ? v : String(v || '').split('||')).map((t) => String(t).trim()).filter(Boolean);
  const ul = (itens) => `<ul class="lt-gl">${itens.map((t) => `<li>${esc(t).replace(/^([^:]{2,60}):/, '<b>$1:</b>')}</li>`).join('')}</ul>`;
  const prof = String(q.prof || '').trim().replace(/^letra [A-E]\.?$/i, '');
  const partes = [];
  // 0) faixa do resultado: verde se acertou, vermelha se errou
  const gabTxt0 = me ? `letra ${LETRA[r]}` : (q.c ? 'CERTO' : 'ERRADO');
  partes.push(`<div class="lt-res ${ok ? 'ok' : 'erro'}"><b>${ok ? 'Você acertou' : 'Você errou'}</b><span>Gabarito: <em>${gabTxt0}</em></span></div>`);
  // 1) veredito do item
  const ver = me ? `LETRA ${LETRA[r]}!` : (q.c ? '✓ CERTO!' : '✕ ERRADO!');
  if (me) partes.push(`<p class="lt-gx">A resposta é a letra <b>${LETRA[r]}</b>: “${esc(corta(q.alts[r], 260))}”.</p>`);
  // 2) explicação curta: fala do professor + explicação (sem repetir)
  let base = q.rlm || q.fis ? '' : x || (!prof ? e : '');
  if (prof && base && (base.includes(prof) || prof.includes(base))) base = prof.length > base.length ? '' : base;
  const temRica = lista(q.v).length > 0;
  if (!temRica && (prof || base)) {
    const txt = [prof, base].filter(Boolean).map((t) => esc(t)).join(' ');
    partes.push(`<div class="lt-gs lt-gpq"><div><b>Por quê?</b><p class="lt-gx">${txt}</p></div></div>`);
  } else {
    if (prof) partes.push(`<p class="lt-gx">${esc(prof)}</p>`);
    if (base) partes.push(`<p class="lt-gx">${esc(base)}</p>`);
  }
  // 3) vamos entender
  const ent = lista(q.v);
  if (ent.length) partes.push(`<div class="lt-gs lt-gpq"><div><b>Vamos entender</b>${ul(ent)}</div></div>`);
  if (pg) partes.push(`<p class="lt-gx lt-gpeg"><b>Pegadinha:</b> ${esc(pg)}</p>`);
  // 4) desenho
  if (q.d) { const f = figura(q.d, q.dl); if (f) partes.push(`<div class="lt-gs"><b>Veja no desenho:</b>${f}</div>`); }
  // 5) quem errou a múltipla escolha + comentário de cada alternativa
  const m = marcada === undefined || marcada === null || marcada === '' ? -1 : Number(marcada);
  if (me && !ok && m >= 0 && m < q.alts.length && m !== r) {
    const nota = Array.isArray(q.n) ? String(q.n[m] || '').trim() : '';
    partes.push(`<p class="lt-gx lt-gsua">Você marcou a <b>${LETRA[m]}</b> (“${esc(corta(q.alts[m]))}”). ${nota ? esc(nota) : 'Ela parece certa à primeira vista, mas não é o que a regra diz: compare com a correta, palavra por palavra.'}</p>`);
  }
  if (me && Array.isArray(q.n) && q.n.length === q.alts.length && q.n.every((t) => /^Alternativa [A-E] - (Correta|Incorreta)\./.test(String(t || '').trim()))) {
    partes.push(`<div class="lt-gs"><b>Vejamos a análise das assertivas:</b><ul class="lt-gn">${q.alts.map((t, k) => { const nt = String(q.n[k] || '').trim(); return `<li class="${k === r ? 'ok' : ''}">${esc(nt)}</li>`; }).join('')}</ul><p class="lt-gx"><b>Portanto, o gabarito é a alternativa ${LETRA[r]}.</b></p></div>`);
  } else if (me && Array.isArray(q.n) && q.n.some((t) => String(t || '').trim())) {
    partes.push(`<div class="lt-gs"><b>${um(OUTRAS, h >>> 5)}</b><ul class="lt-gn">${q.alts.map((t, k) => { const nt = String(q.n[k] || '').trim(); return `<li class="${k === r ? 'ok' : ''}"><b>${LETRA[k]}</b> ${k === r ? '✔' : '✘'} ${nt ? esc(nt) : esc(corta(t, 120))}</li>`; }).join('')}</ul></div>`);
  }
  // 5b) aplicação prática: caso concreto ou fictício (só aparece quando existe um exemplo útil)
  const ex = String(q.ex || '').trim().replace(/^caso\s*:\s*/i, '');
  if (ex) partes.push(`<div class="lt-gs lt-gap"><div><b>Aplicação prática</b><p class="lt-gx">${esc(ex)}</p></div></div>`);
  // 6) bizu
  const biz = lista(q.b);
  if (!biz.length && e && (x || prof)) biz.push(e);
  if (biz.length) partes.push(`<div class="lt-gs lt-gbiz"><div><b>Bizu para a prova</b>${ul(biz)}</div></div>`);
  // RLM e Física: resolução passo a passo
  let pp = ''; if (q.rlm) { try { pp = passoAPasso(q); } catch { pp = ''; } }
  if (q.rlm && !pp && (x || e)) partes.splice(1, 0, `<p class="lt-gx">${esc(x || e)}</p>`);
  if (q.fis) { try { pp = resolucaoFisica(q); } catch { pp = ''; } if (!pp && (x || e)) partes.splice(1, 0, `<p class="lt-gx">${esc(x || e)}</p>`); }
  // 7) gabarito final
  if (q.f || (e && biz[0] !== e)) partes.push(`<p class="lt-gfim"><small>${esc(corta(q.f || e, 200))}</small></p>`);
  return `<div class="lt-gab lt-gab2">${partes.join('')}${pp}</div>`;
}

// ---------- lápis: risca e desrisca uma alternativa (não conta como resposta) ----------
if (typeof document !== 'undefined' && !window.__ltRisca) {
  window.__ltRisca = 1;
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest?.('.lt-risca'); if (!b) return;
    ev.preventDefault(); ev.stopPropagation();
    const w = b.closest('.lt-altw'); const on = w.classList.toggle('riscada');
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  }, true);
}

// ---------- uma questão interativa (usada dentro do texto) ----------
// ---------- cartão de questão no estilo "banco de questões" ----------
// Código Q estável (vem do enunciado), caminho Disciplina -> Assunto, banca e ano, alternativas com a letra em caixa,
// botão RESPONDER (marca a alternativa, depois confirma) e barra de ações no rodapé.
export const codigoQ = (q) => 'Q' + String(100000 + (hash(q.p) % 900000));
const anoDe = (o) => (String(o || '').match(/\b(19|20)\d\d\b/) || [''])[0];
const bancaDe = (o) => { const t = String(o || '').trim(); if (!t || /^R\.?I\.?S\.?K/i.test(t)) return 'R.I.S.K Inéditas'; return t.replace(/\s*[·\-–]\s*(item|questão|questao)\s*\d+\s*$/i, '').split(/\s*[·|]\s*/)[0]; };
export function htmlQuestao(q, ctx, n = '', extra = '') {
  const op = q.alts
    ? `<div class="lt-alts">${q.alts.map((t, k) => `<div class="lt-altw"><button type="button" class="lt-risca" title="Riscar a alternativa ${LETRA[k]}" aria-label="Riscar a alternativa ${LETRA[k]}">&#9998;</button><button class="lt-alt" data-r="${k}"><b>${LETRA[k]}</b> <span class="lt-alt-t">${esc(t)}</span></button></div>`).join('')}</div>`
    : `<div class="lt-alts lt-alts-ce"><div class="lt-altw"><button type="button" class="lt-alt" data-r="1"><b>C</b> <span class="lt-alt-t">Certo</span></button></div><div class="lt-altw"><button type="button" class="lt-alt" data-r="0"><b>E</b> <span class="lt-alt-t">Errado</span></button></div></div>`;
  const txP = (t) => { const m = String(t).trim().match(/^!\[([^\]]*)\]\((\/img\/[\w\/.-]+)\)$/); return m ? `<p class="lt-tx-img"><img src="${m[2]}" alt="${esc(m[1])}" loading="lazy" style="max-width:100%;height:auto;border-radius:8px"></p>` : `<p>${esc(String(t).trim())}</p>`; };
  const tx = q.tx ? `<div class="lt-tx">${String(q.tx).split('¶').map(txP).join('')}</div>` : '';
  const cam = ctx?.mat?.nome ? `${esc(ctx.mat.nome)}${ctx.a?.titulo ? ' <i>→</i> ' + esc(ctx.a.titulo) : ''}` : '';
  const ano = anoDe(q.o);
  const meta = `<div class="qc-meta"><span><b>Banca:</b> ${esc(bancaDe(q.o))}</span>${ano ? `<span><b>Ano:</b> ${ano}</span>` : ''}${q.nv ? `<span><b>Nível:</b> ${esc(q.nv)}</span>` : ''}${seloHistorico(ctx, q)}</div>`;
  const cab = `<div class="qc-h"><span class="qc-cod">${codigoQ(q)}</span>${n ? `<span class="qc-n">Questão ${n}</span>` : ''}<span class="qc-cam">${cam}</span>${extra}</div>${meta}`;
  const resp = `<div class="qc-acao"><button type="button" class="qc-resp" disabled>RESPONDER</button></div>`;
  const rod = `<div class="qc-rod"><button type="button" class="qc-b" data-qc="prof" title="Comentário do professor depois de responder"><i></i>COMENTÁRIO DO PROFESSOR</button><button type="button" class="qc-b" data-qc="nota" data-k="${codigoQ(q)}"><i>&#9998;</i>ANOTAÇÕES</button><button type="button" class="qc-b" data-qc="est"><i></i>ESTATÍSTICAS</button></div><div class="qc-painel" hidden></div>`;
  return `${cab}${tx}<p class="qx-e">${esc(q.p)}</p>${op}${resp}<div class="lt-q-res"></div>${rod}`;
}
let ULT = null; // última alternativa marcada (o caderno de erros guarda o que o aluno respondeu)
// Para quem corrige fora da tela de questão (simulados): informa o que o aluno marcou, para o caderno de erros guardar
export const lembrarMarcada = (q, r) => { ULT = { q, r }; };
export function responder(box, q, r) {
  ULT = { q, r };
  const ok = q.alts ? Number(r) === q.r : (r === '1') === q.c;
  const certa = q.alts ? String(q.r) : (q.c ? '1' : '0');
  box.querySelectorAll('[data-r]').forEach((y) => { y.disabled = true; const m = y.dataset.r === String(r); y.classList.toggle('lt-marcado', m); if (y.dataset.r === certa) y.classList.add('lt-certa'); else if (m) y.classList.add('lt-errada'); });
  box.classList.remove('ok', 'erro');
  box.classList.add(ok ? 'ok' : 'erro');
  box.querySelector('.lt-q-res').innerHTML = htmlGabarito(q, ok, r);
  const rb = box.querySelector('.qc-resp'); if (rb) rb.parentElement.hidden = true;
  return ok;
}

// ---------- flashcards ----------
// Cartões que viram ao clicar. Os do texto vêm do conteúdo; se o tópico não tiver, monta com os itens de Certo/Errado.
export function htmlFlash(cartoes, titulo = '🃏 Flashcards: clique no cartão para ver a resposta') {
  if (!cartoes.length) return '';
  return `<div class="lt-flash-box"><b class="lt-tit">${titulo}</b><div class="lt-flash">${cartoes.map(([f, v, ver]) => `<button type="button" class="lt-fc"${ver ? ` data-v="${ver}"` : ''}><span class="fr"><span>${f}</span></span><span class="vs"><span>${v}</span></span></button>`).join('')}</div></div>`;
}
const VIRA_C = ['Certo! E olha o porquê:', 'Tá certo. Repara:', 'Certinho. A lógica é esta:'];
const VIRA_E = ['Errado! O pulo do gato:', 'Errado. Onde está a casca de banana:', 'Errado, e a banca adora isso:'];
export function cartoesAuto(quiz, max = 8) {
  return quiz.filter((q) => !q.alts && !q.tx && String(q.p || '').length < 240 && (q.x || q.e || q.prof)).slice(0, 60)
    .sort((a, b) => hash(a.p) - hash(b.p)).slice(0, max)
    .map((q) => {
      const h = hash(q.p), fala = String(q.prof || q.x || q.e || '').trim();
      return [`<small>Certo ou errado?</small>${esc(q.p)}`,
        `<b>${um(q.c ? VIRA_C : VIRA_E, h)}</b> ${esc(corta(fala, 360))}${q.e && q.e !== fala ? `<small>${esc(corta(q.e, 160))}</small>` : ''}`, q.c ? 'ok' : 'erro'];
    });
}
// Frente colorida (cores alternadas); verso verde quando a resposta é "verdadeiro/sim" e vermelho quando é "falso/não".
const CORES_FC = ['#2B6CB0', '#7B3FA0', '#0F766E', '#C05621', '#B83280', '#2F855A', '#C8102E', '#4C51BF'];
const SIM = /^\W*(sim|certo|certa|correto|correta|verdadeir|pode\b|cabe\b|vale\b|é constitucional|tem\b|há\b|sempre)/i;
const NAO = /^\W*(n[aã]o\b|errado|errada|incorret|fals|nunca|nenhum|nada|é inconstitucional|vedad|proibid)/i;
export function veredito(fc) {
  if (fc.dataset.v) return fc.dataset.v;
  const t = fc.querySelector('.vs')?.textContent.trim() || '';
  return NAO.test(t) ? 'erro' : SIM.test(t) ? 'ok' : '';
}
export function ligarFlash(el, ctx = null) {
  el.querySelectorAll('.lt-fc').forEach((c, i) => {
    c.style.setProperty('--fc', CORES_FC[i % CORES_FC.length]);
    const v = veredito(c); if (v) c.classList.add('v-' + v);
    c.onclick = () => {
      c.classList.toggle('virado');
      if (c.classList.contains('virado') && !c.dataset.contou) { c.dataset.contou = 1; registrarFlash(ctx, c); }
    };
  });
}
// Cada cartão virado conta na métrica "flashcards feitos" (tela inicial)
export function registrarFlash(ctx, c) {
  if (!S.user || !ctx) return;
  const chave = `${ctx.mat.id}/${ctx.a.id}/${chaveQ(c.querySelector('.fr')?.textContent || '')}`;
  const id = S.user.id + ':' + chave;
  S.flashFeitos = S.flashFeitos || new Map();
  const ant = S.flashFeitos.get(id);
  const reg = { id, user_id: S.user.id, chave, vezes: (ant?.vezes || 0) + 1, atualizado_em: new Date().toISOString() };
  S.flashFeitos.set(id, reg);
  db.insert('flashcards_feitos', [reg], { upsert: true, onConflict: 'id' }).catch(() => {});
}
export async function contarFlash() {
  if (!S.user) return { cartoes: 0, viradas: 0 };
  try {
    const rows = await db.selectAll('flashcards_feitos', { user_id: 'eq.' + S.user.id, select: 'id,vezes' });
    S.flashFeitos = new Map(rows.map((r) => [r.id, r]));
    return { cartoes: rows.length, viradas: rows.reduce((s, r) => s + (r.vezes || 1), 0) };
  } catch { return null; }
}

// ---------- marcar a alternativa e confirmar em RESPONDER ----------
if (typeof document !== 'undefined' && !window.__qcSel) {
  window.__qcSel = 1;
  let liberar = false;
  document.addEventListener('click', (ev) => {
    const t = ev.target; if (!t?.closest) return;
    const alt = t.closest('.lt-alt[data-r]');
    if (alt && !liberar) {
      const box = alt.closest('.lt-q, .qb-q, .qb-corpo') || alt.parentElement;
      const rb = box?.querySelector('.qc-resp'); if (!rb || alt.disabled) return;
      ev.preventDefault(); ev.stopPropagation();
      box.querySelectorAll('.lt-alt.qc-sel').forEach((x) => x.classList.remove('qc-sel'));
      alt.classList.add('qc-sel'); rb.disabled = false; rb.dataset.r = alt.dataset.r; return;
    }
    const rb = t.closest('.qc-resp');
    if (rb) {
      ev.preventDefault(); ev.stopPropagation();
      const box = rb.closest('.lt-q, .qb-q, .qb-corpo') || rb.parentElement.parentElement;
      const alt = box.querySelector('.lt-alt.qc-sel'); if (!alt) return;
      liberar = true; try { alt.click(); } finally { liberar = false; }
      return;
    }
    const b = t.closest('.qc-b'); if (!b) return;
    ev.preventDefault(); ev.stopPropagation();
    const box = b.closest('.lt-q, .qb-q, .qb-corpo') || b.parentElement.parentElement, pn = box.querySelector('.qc-painel'), k = b.dataset.qc;
    if (k === 'prof') {
      const r = box.querySelector('.lt-q-res');
      if (!r || !r.innerHTML.trim()) { toast('Responda a questão para abrir o comentário do professor.'); return; }
      r.classList.toggle('qc-fecha'); return;
    }
    if (pn.dataset.aberto === k && !pn.hidden) { pn.hidden = true; pn.dataset.aberto = ''; return; }
    pn.dataset.aberto = k; pn.hidden = false;
    if (k === 'nota') {
      const kk = 'risk-nota-' + b.dataset.k; let v = ''; try { v = localStorage.getItem(kk) || ''; } catch {}
      pn.innerHTML = `<textarea class="qc-nota" rows="3" placeholder="Escreva sua anotação sobre esta questão…"></textarea><small class="muted">Fica salva neste aparelho.</small>`;
      const ta = pn.querySelector('textarea'); ta.value = v;
      ta.oninput = () => { try { localStorage.setItem(kk, ta.value); } catch {} };
    } else {
      const h = box.querySelector('.lt-hist'); pn.innerHTML = h ? `<p class="qc-est">${h.title ? esc(h.title) : h.textContent}</p>` : '<p class="qc-est">Você ainda não respondeu esta questão.</p>';
    }
  }, true);
}
