// Cursos do Projeto R.I.S.K.: cada curso segue o último edital do concurso e libera só as matérias dele.
// O aluno escolhe o curso no cadastro; o administrador confere, define a banca e pode remover/restaurar matérias.
import { S, visaoAluno, VISAO_KEY } from './state.js';
import { norm } from './util.js';
import { limparSandbox } from './sandbox.js';

// Bancas: o "padrão" muda o formato das questões mostradas por padrão (C/E ou múltipla escolha)
// e, quando a banca usa 4 alternativas (A a D), as questões de múltipla escolha aparecem com 4 opções.
export const BANCAS = {
  cebraspe: { nome: 'Cebraspe', formato: 'ce', desc: 'Certo ou Errado' },
  fgv: { nome: 'FGV', formato: 'me', alts: 5, desc: 'Múltipla escolha (A a E)' },
  consulplan: { nome: 'Instituto Consulplan', formato: 'me', alts: 4, desc: 'Múltipla escolha (A a D)' },
  fumarc: { nome: 'FUMARC', formato: 'me', alts: 4, desc: 'Múltipla escolha (A a D)' },
  ibfc: { nome: 'IBFC', formato: 'me', desc: 'Múltipla escolha' },
  vunesp: { nome: 'Vunesp', formato: 'me', alts: 5, desc: 'Múltipla escolha (A a E)' },
  fcc: { nome: 'FCC', formato: 'me', alts: 5, desc: 'Múltipla escolha (A a E)' },
  idecan: { nome: 'IDECAN', formato: 'me', desc: 'Múltipla escolha' },
  aocp: { nome: 'Instituto AOCP', formato: 'me', alts: 5, desc: 'Múltipla escolha (A a E)' },
  fundep: { nome: 'Fundep (Gestão de Concursos)', formato: 'me', desc: 'Múltipla escolha' },
};
export const bancaInfo = (id) => BANCAS[id] || null;

// m(id, assuntos?): matéria do curso; sem lista de assuntos = matéria inteira
const m = (id, assuntos = null, obs = '') => ({ id, assuntos, obs });

export const CURSOS = [
  {
    id: 'prf', tema: 'rodoviario', nome: 'PRF · Policial Rodoviário Federal', curto: 'PRF', banca: 'cebraspe',
    edital: 'Baseado no último edital (PRF 2021, Cebraspe), já com a matéria PRF Multimodal (ferrovias, hidrovias e Amazônia) da Emenda Constitucional 142/2026 (Segurança Pública). Prova objetiva de Certo/Errado + discursiva.',
    materias: [
      m('portugues'), m('rlm'), m('informatica'), m('fisica'), m('etica-cidadania'), m('geopolitica'), m('lingua-estrangeira'),
      m('transito'), m('resolucoes-ctb'), m('prf-multimodal'),
      m('administrativo'), m('constitucional'), m('constituicao-supremo'), m('penal'), m('processo-penal'), m('extravagante'), m('direitos-humanos'),
      m('redacao'), m('redacao-interativa'),
    ],
  },
  {
    id: 'pcmg-investigador', tema: 'civil', nome: 'PCMG · Investigador de Polícia I', curto: 'PCMG Investigador', banca: 'fgv',
    edital: 'Baseado no último edital (Edital nº 04/2024, FGV): 70 questões de múltipla escolha (A a E).',
    materias: [
      m('portugues'), m('rlm'),
      m('informatica', ['hardware-so', 'redes-internet', 'internet-navegadores', 'email-outlook', 'seguranca', 'certificacao-software-livre', 'office', 'apresentacoes'], 'Informática Básica do Edital 04/2024'),
      m('lei-organica-pcmg'),
      m('administrativo'), m('constitucional'), m('constituicao-supremo'), m('penal'), m('processo-penal'),
      m('extravagante', ['hediondos', 'drogas', 'desarmamento', 'abuso', 'maria-penha', 'orcrim', 'interceptacao', 'lep', 'crimes-tributarios', 'crimes-ctb', 'anticrime'], 'Leis do item 5.7 do edital (LEP, hediondos, 8.137, interceptação, CTB, desarmamento, Maria da Penha, drogas, organização criminosa, abuso de autoridade e Pacote Anticrime)'),
      m('direitos-humanos'), m('medicina-legal'), m('criminologia'), m('redacao-interativa'),
    ],
  },
  {
    id: 'pcmg-escrivao', tema: 'civil', nome: 'PCMG · Escrivão de Polícia I', curto: 'PCMG Escrivão', banca: 'fgv',
    edital: 'Último edital de Escrivão foi o de 2021 (FUMARC); o próximo concurso da PCMG está com a FGV, por isso o curso segue o modelo FGV de 2024. Há prova de digitação.',
    materias: [
      m('portugues'), m('rlm'), m('informatica'), m('lei-organica-pcmg'),
      m('administrativo'), m('constitucional'), m('constituicao-supremo'), m('penal'), m('processo-penal'), m('extravagante'),
      m('direitos-humanos'), m('medicina-legal'), m('criminologia'), m('redacao-interativa'),
    ],
  },
  {
    id: 'pcmg-delegado', tema: 'civil', nome: 'PCMG · Delegado de Polícia Substituto', curto: 'PCMG Delegado', banca: 'fgv',
    edital: 'Baseado no último edital (Edital nº 01/2024, FGV): 80 questões objetivas, prova dissertativa e prova oral.',
    materias: [
      m('administrativo'), m('lei-organica-pcmg'), m('constitucional'), m('constituicao-supremo'), m('civil'),
      m('penal'), m('processo-penal'), m('extravagante'),
      m('direitos-humanos'), m('medicina-legal'), m('criminologia'), m('redacao'), m('redacao-interativa'),
    ],
  },
  {
    id: 'belovale-procurador', tema: 'juridico', nome: 'Belo Vale · Procurador I', curto: 'Procurador Belo Vale', banca: 'consulplan',
    edital: 'Edital nº 1/2026 do Município de Belo Vale (Instituto Consulplan), Quadro V: 50 questões de múltipla escolha (A a D). Prova objetiva em 13/12/2026.',
    materias: [
      m('portugues'), m('constitucional'), m('constituicao-supremo'), m('administrativo'), m('processo-civil'), m('civil'),
      m('trabalho'), m('previdenciario'), m('financeiro'), m('ambiental-urbanistico'), m('belovale'), m('redacao-interativa'),
    ],
  },
  {
    id: 'tjsc-tecnico', tema: 'juridico', nome: 'TJ-SC · Técnico Judiciário Auxiliar', curto: 'TJ-SC Técnico', banca: 'fgv',
    edital: 'Baseado na prova de 28/06/2026 (Edital nº 10/2026, FGV): 80 questões de múltipla escolha (A a E), com Legislação do TJSC, Direito e Informática.',
    materias: [
      m('portugues'), m('pjsc'), m('administrativo'), m('etica-cidadania'), m('constitucional'), m('informatica'), m('direitos-humanos'),
      m('financeiro'), m('civil'), m('processo-civil'), m('penal'), m('processo-penal'),
    ],
  },
  {
    id: 'tjsc-analista', tema: 'juridico', nome: 'TJ-SC · Analista Administrativo', curto: 'TJ-SC Analista', banca: 'fgv',
    edital: 'Baseado na prova de 28/06/2026 (Edital nº 10/2026, FGV): 80 questões de múltipla escolha (A a E), com Administração, Gestão de Pessoas e de Materiais, Orçamento e Legislação do TJSC.',
    materias: [
      m('portugues'), m('pjsc'), m('etica-cidadania'), m('administrativo'), m('constitucional'), m('administracao'), m('financeiro'), m('informatica'), m('direitos-humanos'),
    ],
  },
  {
    id: 'mpes-administrador', tema: 'juridico', nome: 'MPE-ES · Agente Técnico (Administrador)', curto: 'MPES Administrador', banca: 'fgv',
    edital: 'Baseado na prova de 02/08/2026 (Edital nº 01/2026, FGV): 60 questões objetivas e 2 discursivas, com Legislação Institucional do MPES, Administração e Direito.',
    materias: [
      m('portugues'), m('rlm'), m('mpes'), m('administracao'), m('administrativo'), m('constitucional'), m('financeiro'), m('etica-cidadania'), m('informatica'),
    ],
  },
  {
    id: 'bnb-2027', tema: 'padrao', nome: 'Banco do Nordeste · 2027', curto: 'Banco do Nordeste 2027', banca: '',
    edital: 'Curso em preparação para o concurso do Banco do Nordeste (2027). A banca e o edital serão definidos quando forem divulgados.',
    materias: [m('portugues'), m('rlm'), m('informatica'), m('administracao'), m('financeiro'), m('constitucional'), m('administrativo')],
  },
];
export const cursoInfo = (id) => CURSOS.find((c) => c.id === id) || null;

// Curso efetivo do aluno logado (o que o administrador definiu)
export const meuCurso = () => { const v = visaoAluno(); if (v) return cursoInfo(v.curso); return S.profile?.role === 'admin' ? null : cursoInfo(S.profile?.curso); };
export const minhaBanca = () => { const v = visaoAluno(); if (v) return bancaInfo(v.banca ?? cursoInfo(v.curso)?.banca) || null; return bancaInfo(S.profile?.banca) || null; };
export function entrarVisao(curso, banca) { const ant = visaoAluno(); if (!ant || ant.curso !== curso) limparSandbox(); try { sessionStorage.setItem(VISAO_KEY, JSON.stringify({ curso, banca: banca ?? cursoInfo(curso)?.banca ?? '' })); } catch {} }
export function sairVisao() { limparSandbox(); try { sessionStorage.removeItem(VISAO_KEY); } catch {} }

// Matérias do curso com os ajustes do administrador (tabela cursos_ajustes): tira as excluídas e põe as incluídas.
export function materiasDoCurso(c, ajustes = S.cursosAjustes || []) {
  if (!c) return [];
  const aj = ajustes.find((x) => x.curso === c.id) || {};
  const fora = new Set(aj.excluidas || []);
  const lista = c.materias.filter((it) => !fora.has(it.id));
  for (const id of aj.incluidas || []) if (!fora.has(id) && !lista.some((it) => it.id === id)) lista.push(m(id));
  return lista;
}

// Filtra a lista completa de matérias para o aluno: só as do curso, sem as removidas pelo administrador,
// e com os assuntos restritos ao que o edital cobra. Sem curso definido (contas antigas) ou administrador: tudo.
export function filtrarMaterias(todas, perfil = S.profile) {
  return todas; // plataforma de questões: todos os alunos têm acesso ao mesmo conteúdo geral (sem edital específico)
  // eslint-disable-next-line no-unreachable
  const v = perfil === S.profile ? visaoAluno() : null;
  if (v) perfil = { role: 'aluno', curso: v.curso, materias_removidas: [] };
  if (!perfil || perfil.role === 'admin') return todas;
  const c = cursoInfo(perfil.curso);
  // Aluno sem curso definido: vê só as matérias que aparecem no edital dele
  if (!c) {
    const nomes = [...new Set((S.topicos || []).map((t) => norm(t.materia || '')))].filter(Boolean);
    return todas.filter((m) => !m.nova && nomes.some((n) => (m.apelidos || []).some((a) => n.includes(a))));
  }
  const fora = new Set(perfil.materias_removidas || []);
  const out = [];
  for (const item of materiasDoCurso(c)) {
    if (fora.has(item.id)) continue;
    const mat = todas.find((x) => x.id === item.id);
    if (!mat) continue;
    if (!item.assuntos) { out.push(mat); continue; }
    const ass = mat.assuntos.filter((a) => a.extra || item.assuntos.includes(a.id)); // tópicos enviados em PDF entram sempre
    if (ass.length) out.push({ ...mat, assuntos: ass, recorte: item.obs });
  }
  // Matérias novas criadas a partir de PDF, marcadas pelo administrador para este curso
  for (const mat of todas) if (mat.nova && (mat.cursos || []).includes(c.id) && !fora.has(mat.id)) out.push(mat);
  return out;
}

// Cursos criados ou apagados pelo administrador: os criados (tabela cursos_extra) entram na lista; os apagados saem dela.
export function aplicarCursos(extras = [], ajustes = []) {
  const fora = new Set(ajustes.filter((a) => a.removido).map((a) => a.curso));
  for (const e of extras) if (!CURSOS.some((c) => c.id === e.id)) CURSOS.push({ id: e.id, tema: e.tema || 'padrao', nome: e.nome, curto: e.curto || e.nome, banca: e.banca || '', edital: e.edital || '', materias: [], extra: true });
  for (let i = CURSOS.length - 1; i >= 0; i--) if (fora.has(CURSOS[i].id)) { (CURSOS_APAGADOS.push(CURSOS[i])); CURSOS.splice(i, 1); }
}
export const CURSOS_APAGADOS = [];
