// Índice das leituras interativas e ligação com o calendário de QUALQUER edital (matéria + assunto do bloco).
import { norm } from '../util.js';
import transito from './transito.js';
import constitucional from './constitucional.js';
import penal from './penal.js';
import processo from './processo-penal.js';
import portugues from './portugues.js';
import rlm from './rlm.js';
import administrativo from './administrativo.js';
import belovale from './belovale.js';
import { S } from '../state.js';
import { filtrarMaterias, meuCurso } from '../cursos.js';
import { NOVAS } from './novas/index.js';
import { APROFUNDA } from './aprofunda.js';
import { JURIS } from './juris.js';
import { GAB } from './gab/index.js';
import { PROFUNDO } from './profundo.js';
import { STATS, PROF_IDS } from './prof/meta.js';
import { TOPICOS_EXTRA } from './extras-topicos.js';
import { QUESTOES_EXTRA } from './extras-questoes.js';
import { CEBRASPE_EXTRA } from './cebraspe-extra.js';
import { STF_JURIS } from './stf-const.js';
import { COMPLEMENTO } from './complemento.js';
import { OP2 } from './pcmg2.js';
import { ML_IMG } from './ml-img.js';
import { catalogar } from './catalogo.js';
import { PROVAS_EXTRA, PROVAS_MATERIAS, PROVAS_ASSUNTOS } from './provas-reais.js';
import { ADM_INEDITAS } from './adm-ineditas.js';
import { IP_INEDITAS } from './ip/index.js';
import { IP_ASSUNTOS } from './ipx/index.js';
import { ML_DOCS } from './mld/index.js';
import { ML_IDENT } from './mli/index.js';
import { CRI_ASSUNTOS } from './crx/index.js';
import { ajustaListas } from './vf.js';
import { ADM_L02 } from './adm-l02.js';
import { ADM_L03 } from './adm-l03.js';
import { ADM_L04 } from './adm-l04.js';
import { ADM_L05 } from './adm-l05.js';
import { ADM_L06 } from './adm-l06.js';
import { ADM_L07 } from './adm-l07.js';

// Cor e ícone de cada matéria (quadro colorido da página de leitura)
const VISUAL = {
  portugues: ['#2E7D4F', '📝'], rlm: ['#E67E22', '🧮'], constitucional: ['#2B6CB0', '🏛'],
  penal: ['#C8102E', '⚖️'], administrativo: ['#0F766E', '🗂'], belovale: ['#1E3A8A', '🏘'], 'processo-penal': ['#7B3FA0', '🔎'], transito: ['#D4A017', '🚦'],
};
// Ordem do quadro; processo penal vem antes de penal para "Direito Penal e Processual Penal" achar os dois
const junta = (a, x) => (x ? { ...a, aprof: (a.aprof || '') + (x.html || ''), quiz: [...(a.quiz || []), ...(x.quiz || [])], ...(x.meta ? { meta: x.meta } : {}) } : a);
// Texto aprofundado (profundo.js) substitui o texto curto do assunto e soma as questões novas
// O texto antigo não se perde: vai para a aba Aprofundamento como leitura complementar.
const fundo = (a, p) => (p && !p.html ? { ...a, quiz: [...(p.quiz || []), ...(a.quiz || [])] } : p ? { ...a, html: p.html, aprof: `<h3 class="lt-aprof">📚 Leitura complementar: outros exemplos e quadros</h3>${p.ant || ''}${a.html || ''}${a.aprof || ''}`, quiz: [...(p.quiz || []), ...(a.quiz || [])], profundo: true } : a);
const aprofundar = (m) => ({ ...m, assuntos: m.assuntos.map((a) => junta(junta(junta(junta(junta(junta(junta(fundo(a, PROFUNDO[m.id]?.[a.id]), APROFUNDA[m.id]?.[a.id]), JURIS[m.id]?.[a.id]), STF_JURIS[m.id]?.[a.id]), QUESTOES_EXTRA[m.id]?.[a.id]), CEBRASPE_EXTRA[m.id]?.[a.id]), COMPLEMENTO[m.id]?.[a.id]), PROVAS_EXTRA[m.id]?.[a.id])) });
// Gabarito comentado: junta explicação (x), pegadinha (pg) e notas das alternativas (n) pela chave do enunciado (hash FNV-1a)
import { chaveQ } from './chave.js';
export { chaveQ };
const comGab = (m) => { const G = GAB[m.id]; if (!G) return m;
  return { ...m, assuntos: m.assuntos.map((a) => { const g = G[a.id]; if (!g) return a;
    return { ...a, quiz: (a.quiz || []).map((q) => { const v = g[chaveQ(q.p)]; return v ? { ...q, x: v[0] || q.x, pg: v[1] || q.pg || '', n: v[2] || q.n || null, ...(v[3]?.length ? { v: v[3] } : {}), ...(v[4]?.length ? { b: v[4] } : {}), ...(v[5] ? { f: v[5] } : {}), ...(v[6] ? { ex: v[6] } : {}) } : q; }) }; }) };
};
// Tópicos novos (gerados) somados às matérias escritas à mão, na ordem indicada
const comNovos = (m) => { const x = TOPICOS_EXTRA[m.id]; if (!x) return m;
  const ids = new Set(m.assuntos.map((a) => a.id)); const todos = [...m.assuntos, ...x.assuntos.filter((a) => !ids.has(a.id))];
  const pos = new Map((x.ordem || []).map((id, i) => [id, i]));
  return { ...m, assuntos: x.ordem?.length ? todos.sort((a, b) => (pos.get(a.id) ?? 999) - (pos.get(b.id) ?? 999)) : todos }; };
// Questões de RLM ganham a resolução passo a passo (marca o assunto em cada questão)
const marcaRlm = (m) => (m.id !== 'rlm' && m.id !== 'fisica' ? m : { ...m, assuntos: m.assuntos.map((a) => ({ ...a, quiz: (a.quiz || []).map((q) => ({ ...q, [m.id === 'rlm' ? 'rlm' : 'fis']: a.id })) })) });
// Banco de questões (Operação PCMG 2.0, Traumatologia, Criminologia e Medicina Legal com imagens): entra como assuntos novos de cada matéria
const comOp2 = (m) => { const x = [...(OP2[m.id] || []), ...(m.id === 'medicina-legal' ? [...ML_IDENT, ...ML_DOCS, ...ML_IMG] : []), ...(PROVAS_ASSUNTOS[m.id] || []), ...(m.id === 'processo-penal' ? [...IP_INEDITAS, ...IP_ASSUNTOS] : []), ...(m.id === 'criminologia' ? CRI_ASSUNTOS : []), ...(m.id === 'administrativo' ? [...ADM_INEDITAS, ...ADM_L02, ...ADM_L03, ...ADM_L04, ...ADM_L05, ...ADM_L06, ...ADM_L07] : [])]; if (!x.length) return m;
  const ids = new Set(m.assuntos.map((a) => a.id)); return { ...m, assuntos: [...m.assuntos, ...x.filter((a) => !ids.has(a.id)).map((a) => ({ html: '', chaves: [], arts: 'Operação PCMG 2.0', ...a }))] }; };
const BASES = [portugues, rlm, constitucional, administrativo, processo, penal, transito, belovale, ...NOVAS, ...PROVAS_MATERIAS];
const montar = (m0) => { const m = ajustaListas(catalogar(marcaRlm(comGab(aprofundar(comOp2(comNovos(m0))))))); return { ...m, cor: VISUAL[m.id]?.[0] || m.cor || '#6B6458', ico: VISUAL[m.id]?.[1] || m.ico || '📖', atualizado: m.atualizado || 'novembro de 2026', ...(m.id === 'constituicao-supremo' ? { consulta: true, assuntos: m.assuntos.map((a) => ({ ...a, consulta: true })) } : {}) }; };
// Texto aprofundado (o mais pesado) fica em js/leitura/prof/<matéria>.js e só é baixado quando o aluno abre a matéria.
// Até lá, a matéria tem o texto curto e os números de completude (minutos e questões) vêm de prof/meta.js.
const marcarLeve = (m) => { if (PROF_IDS.includes(m.id) && !PROFUNDO[m.id]) { m._lazy = true; for (const a of m.assuntos) { const s = STATS[m.id]?.[a.id]; if (s) { a._min = s[0]; a._q = s[1]; } } } return m; };
export const MATERIAS_TODAS = BASES.map((m) => marcarLeve(montar(m)));
const CARREGANDO = new Map();
export function carregarMateria(mid) {
  const i = MATERIAS_TODAS.findIndex((m) => m.id === mid); const m = MATERIAS_TODAS[i];
  if (!m || !m._lazy) return Promise.resolve(m || null);
  if (!CARREGANDO.has(mid)) CARREGANDO.set(mid, import(`./prof/${mid}.js`).then((mod) => {
    PROFUNDO[mid] = mod.default; const novo = montar(BASES[i]);
    for (const k of Object.keys(m)) delete m[k];
    Object.assign(m, novo); return m;
  }).catch((e) => { CARREGANDO.delete(mid); throw e; }));
  return CARREGANDO.get(mid);
}
export const materiaCarregada = (mid) => !MATERIAS_TODAS.find((m) => m.id === mid)?._lazy;
export const carregarTodas = (ids = PROF_IDS) => Promise.all(ids.map((id) => carregarMateria(id).catch(() => null)));

// Junta os conteúdos enviados em PDF pelo administrador: tópico novo, complemento de tópico ou matéria nova.
// Complementar um tópico "em produção" troca o aviso pelo texto enviado.
const escH = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function comConteudos(base = MATERIAS_TODAS, lista = S.conteudos || []) {
  if (!lista.length) return base;
  const mapa = new Map(base.map((m) => [m.id, { ...m, assuntos: [...m.assuntos] }]));
  for (const c of lista) {
    let m = mapa.get(c.materia_id);
    if (!m) {
      m = { id: c.materia_id, nome: c.materia_nome || c.materia_id, apelidos: [norm(c.materia_nome || '')].filter(Boolean), assuntos: [],
        cor: '#6B6458', ico: '📄', atualizado: 'material enviado', nova: true, cursos: c.cursos || [] };
      mapa.set(m.id, m);
    } else if (m.nova) m.cursos = [...new Set([...(m.cursos || []), ...(c.cursos || [])])];
    const quando = c.created_at ? new Date(c.created_at).toLocaleDateString('pt-BR') : '';
    const i = c.assunto_id ? m.assuntos.findIndex((a) => a.id === c.assunto_id) : -1;
    if (i >= 0) {
      const a = m.assuntos[i];
      const html = /class="lt-producao"/.test(a.html)
        ? a.html.replace(/<div class="lt-producao">[\s\S]*?<\/div>/, '') + c.html
        : a.html + `<h3>📄 Complemento: ${escH(c.titulo)}</h3>` + c.html;
      m.assuntos[i] = { ...a, html, quiz: [...(a.quiz || []), ...(c.quiz || [])] };
    } else {
      m.assuntos.push({ id: 'pdf-' + c.id, titulo: c.titulo, arts: 'Material enviado' + (quando ? ' em ' + quando : ''), chaves: [norm(c.titulo)], html: c.html, quiz: c.quiz || [], extra: true });
    }
  }
  return [...mapa.values()];
}

// Matérias que o aluno logado pode ver: as do curso dele (definido pelo administrador), sem as removidas.
// Administrador ou conta sem curso: todas. Para quem tem curso, a matéria do curso aparece mesmo que o edital não cite o município.
// Textos editados pelo administrador (tabela leitura_edicoes) substituem o texto do tópico
export function comEdicoes(base) {
  const ed = new Map((S.edicoes || []).map((e) => [e.id, e]));
  if (!ed.size) return base;
  return base.map((m) => ({ ...m, assuntos: m.assuntos.map((a) => { const e = ed.get(m.id + '/' + a.id); return e ? { ...a, html: e.html, editado: e.atualizado_em || true } : a; }) }));
}
export function visiveis() {
  const v = filtrarMaterias(comEdicoes(comConteudos()));
  return meuCurso() ? v.map((m) => (m.soEdital ? { ...m, soEdital: null } : m)) : v;
}

// Todas as matérias cujo nome bate com o nome usado no edital (ex.: "Língua Portuguesa", "Português", "Noções de Direito Penal")
export function materiasDe(nome) {
  const m = norm(nome);
  const ed = norm([S.edital?.concurso, S.edital?.cargo].filter(Boolean).join(' '));
  return visiveis().filter((x) => (!x.soEdital || ed.includes(x.soEdital)) && x.apelidos.some((a) => m.includes(a)));
}
export const materiaDe = (nome) => materiasDe(nome)[0] || null;

function melhorAssunto(lista, texto, minimo = 0) {
  let melhor = null, tam = 0;
  for (const mat of lista) for (const a of mat.assuntos) for (const c of a.chaves) {
    if (c.length >= minimo && c.length > tam && texto.includes(c)) { melhor = { mat, a }; tam = c.length; }
  }
  return melhor;
}

// Acha a leitura do bloco do calendário. Retorna o assunto exato ou, se só a matéria bater, a matéria inteira.
// Normaliza citações de resoluções: "Res. nº 1.031/2026", "Resolução CONTRAN nº 432" → "resolucao 1031/2026", "resolucao 432"
const normRes = (t) => t.replace(/\bres\.\s*/g, 'resolucao ').replace(/resolu[cç][aã]o(\s+do)?(\s+contran)?\s*(n[oº°]\.?\s*)?/g, 'resolucao ').replace(/(\d)\.(\d{3})/g, '$1$2');
const ehResolucao = (t) => /resoluc(ao|oes)|\bres\s*\d/.test(t);
export function acharLeitura(materia, topico) {
  const t = normRes(norm(topico));
  let mats = materiasDe(materia);
  // Tópico de Resolução do CONTRAN dentro de "Legislação de Trânsito": procura primeiro nas Resoluções
  if (ehResolucao(t)) {
    const res = visiveis().filter((x) => x.id === 'resolucoes-ctb');
    if (res.length) { const r0 = melhorAssunto(res, t); if (r0) return { mat: r0.mat, a: r0.a, link: `#/leitura?a=${r0.mat.id}/${r0.a.id}`, rotulo: r0.a.titulo };
      mats = [...res, ...mats.filter((x) => x.id !== 'resolucoes-ctb')]; }
  }
  let r = mats.length ? melhorAssunto(mats, t) : null;
  // Edital com nome de matéria diferente (ex.: "Conhecimentos Básicos"): procura pelo assunto em todas, com chaves longas
  if (!r && !mats.length) r = melhorAssunto(visiveis().filter((x) => !x.soEdital), t, 9);
  if (r) return { mat: r.mat, a: r.a, link: `#/leitura?a=${r.mat.id}/${r.a.id}`, rotulo: r.a.titulo };
  if (mats.length) return { mat: mats[0], a: null, link: `#/leitura?a=${mats[0].id}/`, rotulo: mats[0].nome };
  return null;
}
