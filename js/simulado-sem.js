// Simulado semanal: gerado do banco de questões, respondido no app ou no PDF (com lançamento no gabarito interativo).
// Guarda o simulado neste aparelho; ao corrigir, as questões respondidas entram na meta diária e no total de questões.
import { S } from './state.js';
import { db } from './backend.js';
import { MATERIAS_TODAS, comConteudos, comEdicoes, carregarMateria, materiaCarregada, visiveis, chaveQ } from './leitura/index.js';
import { embaralhar, registrar, lembrarMarcada, chaveDe } from './questao.js';

export const LETRAS = 'ABCDE';
const uid = () => S.user?.id || 'local';
const KA = () => `risk-sim-atual-${uid()}`, KH = () => `risk-sim-hist-${uid()}`;
const le = (k, vazio) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v ?? vazio; } catch { return vazio; } };
const grava = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

export const atual = () => le(KA(), null);
export const salvar = (sim) => grava(KA(), sim);
export const descartar = () => grava(KA(), null);
export const historico = () => le(KH(), []);

// Semana do ano (ISO) para dar nome ao simulado
export function semanaIso(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const dia = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - dia); const ini = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t - ini) / 864e5 + 1) / 7);
}

// ---------- matérias com questões ----------
export function materiasComQuestoes() {
  const out = [];
  for (const m of visiveis()) {
    const n = (m.assuntos || []).reduce((s, a) => s + (a.quiz ? a.quiz.length : a._q || 0), 0);
    if (n > 0) out.push({ id: m.id, nome: m.nome, n });
  }
  return out.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}
export const nomesDoEdital = () => new Set((S.topicos || []).map((t) => t.materia));

// ---------- sorteio com semente (o mesmo simulado se repete na mesma semana, até pedir outro) ----------
function rng(semente) {
  let h = 1779033703 ^ semente.length;
  for (let i = 0; i < semente.length; i++) { h = Math.imul(h ^ semente.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}
const sorteia = (arr, r) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

async function historicoRespostas() {
  const h = new Set();
  if (!S.user) return h;
  try { (await db.selectAll('respostas_leitura', { user_id: 'eq.' + S.user.id, select: 'chave' })).forEach((r) => h.add(r.chave)); } catch { /* sem histórico: tudo conta como novo */ }
  return h;
}

// ---------- geração ----------
export async function gerar({ mats, n, tipo = 'me', novas = true, salt = 0 }, avisa = () => {}) {
  const falta = mats.filter((id) => !materiaCarregada(id));
  let feitas = 0;
  await Promise.all(falta.map((id) => carregarMateria(id).catch(() => null).then(() => { feitas++; avisa(`Carregando as matérias… ${Math.round((100 * feitas) / falta.length)}%`); })));
  avisa('Sorteando as questões…');
  const feitasChaves = novas ? await historicoRespostas() : new Set();
  const semana = semanaIso(), ano = new Date().getFullYear();
  const r = rng(`${ano}-${semana}|${uid()}|${salt}|${mats.join(',')}|${tipo}`);
  const base = comEdicoes(comConteudos(MATERIAS_TODAS)).filter((m) => mats.includes(m.id));
  const quer = (q) => (tipo === 'me' ? !!q.alts : tipo === 'ce' ? !q.alts : true);
  const vistos = new Set();
  // reservatório por matéria, intercalando os assuntos (variedade) e deixando por último as que já foram resolvidas
  const pool = new Map();
  for (const m of base) {
    const porAss = [];
    for (const a of m.assuntos || []) {
      const itens = [];
      for (const q0 of a.quiz || []) {
        if (!q0?.p) continue;
        const id = `${m.id}/${a.id}/${chaveQ(q0.p)}`; if (vistos.has(id)) continue; vistos.add(id);
        itens.push({ id, mid: m.id, mnome: m.nome, aid: a.id, atitulo: a.titulo, q0, ok: quer(q0), nova: !feitasChaves.has(id) });
      }
      if (itens.length) porAss.push(sorteia(itens, r));
    }
    pool.set(m.id, { m, porAss: sorteia(porAss, r) });
  }
  // próxima questão da matéria: tipo pedido e ainda não resolvida primeiro; depois o tipo pedido; assuntos em rodízio
  const passos = [(x) => x.ok && x.nova, (x) => x.ok];
  const proxima = (id) => {
    const p = pool.get(id);
    for (const ps of passos) {
      for (let k = 0; k < p.porAss.length; k++) {
        const l = p.porAss[k], i = l.findIndex(ps);
        if (i >= 0) { const [it] = l.splice(i, 1); p.porAss.push(p.porAss.splice(k, 1)[0]); return it; }
      }
    }
    return null;
  };
  const quota = new Map(mats.map((id) => [id, Math.floor(n / mats.length)]));
  const sobra = sorteia(mats, r);
  for (let i = 0; i < n % mats.length; i++) quota.set(sobra[i], quota.get(sobra[i]) + 1);
  const escolhidas = new Map(mats.map((id) => [id, []]));
  let misturou = false, total = 0;
  for (const id of mats) {
    while (escolhidas.get(id).length < quota.get(id)) { const it = proxima(id); if (!it) break; escolhidas.get(id).push(it); total++; }
  }
  // quem não completou a cota cede a vaga às outras matérias
  for (let achou = true; total < n && achou;) {
    achou = false;
    for (const id of mats) { if (total >= n) break; const it = proxima(id); if (it) { escolhidas.get(id).push(it); total++; achou = true; } }
  }
  if (total < n && tipo !== 'misto') { // ainda falta: aceita o outro tipo
    for (const id of mats) {
      const p = pool.get(id);
      for (const l of p.porAss) while (l.length && total < n) { escolhidas.get(id).push(l.shift()); total++; misturou = true; }
    }
  }
  if (!total) throw new Error('Não há questões com essas opções. Tente outras matérias ou o tipo "Misto".');
  // monta o caderno: um bloco por matéria (ou por assunto, se for uma matéria só)
  const itens = [], blocos = [];
  const umaMateria = mats.length === 1;
  const ordemMats = mats.filter((id) => escolhidas.get(id).length);
  for (const id of ordemMats) {
    const lista = escolhidas.get(id);
    if (umaMateria) {
      const aids = [...new Set(lista.map((x) => x.aid))];
      for (const aid of aids) { const g = lista.filter((x) => x.aid === aid); blocos.push({ nome: g[0].atitulo, mid: id, de: itens.length + 1, ate: itens.length + g.length }); g.forEach((x) => itens.push(x)); }
    } else {
      blocos.push({ nome: lista[0].mnome, mid: id, de: itens.length + 1, ate: itens.length + lista.length });
      sorteia(lista, r).forEach((x) => itens.push(x));
    }
  }
  const snap = itens.map((x, i) => {
    const q = embaralhar(x.q0); const { _ordem, ...q1 } = q;
    return { id: x.id, mid: x.mid, mnome: x.mnome, aid: x.aid, atitulo: x.atitulo, bloco: blocos.findIndex((b) => i + 1 >= b.de && i + 1 <= b.ate), q: q1 };
  });
  const tem = { me: snap.some((x) => x.q.alts), ce: snap.some((x) => !x.q.alts) };
  const tipoFinal = tem.me && tem.ce ? 'misto' : tem.me ? 'me' : 'ce';
  const hoje = new Date();
  return {
    id: Date.now().toString(36), criado: hoje.toISOString().slice(0, 10), semana, ano, salt, tipo: tipoFinal, completou: misturou && tipo !== 'misto',
    titulo: `Simulado Semanal ${String(semana).padStart(2, '0')}/${ano}`, n: snap.length, blocos, itens: snap,
    tempo: Math.max(10, Math.round((snap.length * 3.4) / 5) * 5), resp: {}, inicio: null, feito: null,
  };
}

// ---------- respostas ----------
export const ehME = (it) => !!it.q.alts;
export const certaDe = (it) => (it.q.alts ? String(it.q.r) : it.q.c ? '1' : '0');
export const acertou = (it, r) => (it.q.alts ? Number(r) === it.q.r : (r === '1') === !!it.q.c);
export const respondeu = (sim, i) => sim.resp[i] !== undefined && sim.resp[i] !== null && sim.resp[i] !== '';
export const nRespondidas = (sim) => sim.itens.reduce((s, _, i) => s + (respondeu(sim, i) ? 1 : 0), 0);
export const rotuloGab = (it) => (it.q.alts ? LETRAS[it.q.r] : it.q.c ? 'C' : 'E');
export const rotuloResp = (it, r) => (r === undefined || r === null || r === '' ? '' : it.q.alts ? LETRAS[Number(r)] : r === '1' ? 'C' : 'E');

// Corrige, conta as questões respondidas (meta diária e total) e guarda no histórico
export function finalizar(sim, origem) {
  if (sim.feito) return sim.feito;
  const porBloco = sim.blocos.map((b) => ({ nome: b.nome, de: b.de, ate: b.ate, total: b.ate - b.de + 1, feitas: 0, acertos: 0 }));
  let feitas = 0, acertos = 0;
  sim.itens.forEach((it, i) => {
    if (!respondeu(sim, i)) return;
    const r = sim.resp[i], ok = acertou(it, r);
    feitas++; if (ok) acertos++;
    const b = porBloco[it.bloco]; if (b) { b.feitas++; if (ok) b.acertos++; }
    const ctx = { mat: { id: it.mid, nome: it.mnome }, a: { id: it.aid, titulo: it.atitulo }, materia: it.mnome, hist: new Map() };
    lembrarMarcada(it.q, r);
    try { registrar(ctx, it.q, ok); } catch { /* a contagem nunca impede a correção */ }
  });
  sim.feito = { data: new Date().toISOString(), origem, feitas, acertos, total: sim.n, porBloco };
  salvar(sim);
  const h = historico().filter((x) => x.id !== sim.id);
  h.unshift({ id: sim.id, titulo: sim.titulo, data: sim.feito.data.slice(0, 10), acertos, feitas, total: sim.n, origem, blocos: porBloco.map((b) => ({ nome: b.nome, acertos: b.acertos, total: b.total })) });
  grava(KH(), h.slice(0, 60));
  return sim.feito;
}

// Descrição do conteúdo (usada na tela e na capa do PDF)
export function descricao(sim) {
  const bancas = new Map();
  for (const it of sim.itens) { const o = String(it.q.o || '').trim(); const b = !o || /^R\.?I\.?S\.?K/i.test(o) ? 'R.I.S.K Inéditas' : o.replace(/\s*[·\-–]\s*(item|questão|questao)\s*\d+\s*$/i, '').split(/\s*[·|]\s*/)[0]; bancas.set(b, (bancas.get(b) || 0) + 1); }
  const formatos = [];
  const f = { me: 0, ce: 0, tx: 0, itens: 0, rel: 0, neg: 0 };
  for (const it of sim.itens) {
    const p = String(it.q.p || '');
    if (it.q.alts) f.me++; else f.ce++;
    if (it.q.tx) f.tx++;
    if (/\bI\.\s.+\bII\.\s/s.test(p) || /\n\s*I\s*[.\-–)]/.test(p)) f.itens++;
    if (/relacione|\(\s*\)\s/i.test(p)) f.rel++;
    if (/incorret|errad[ao]\b|não (é|está|se)|exceto/i.test(p.split('\n').pop() || p)) f.neg++;
  }
  if (f.me) formatos.push('Múltipla escolha (A a E)');
  if (f.ce) formatos.push('Certo ou Errado');
  if (f.tx) formatos.push('Questões com texto-base');
  if (f.itens) formatos.push('Itens I, II e III');
  if (f.rel) formatos.push('Relacione as colunas');
  if (f.neg) formatos.push('Comando “assinale a incorreta”');
  return { bancas: [...bancas.entries()].sort((a, b) => b[1] - a[1]), formatos, f };
}
export const fmtTempo = (min) => { const h = Math.floor(min / 60), m = min % 60; return h ? `${h}h${m ? String(m).padStart(2, '0') : ''}` : `${m} min`; };
