import { auth, db, functions, MODO_DEMO } from './backend.js';
import { S, carregarTudo, trocarEdital, isAdmin, visaoAluno } from './state.js';
import { esc } from './util.js';
import { toast, loading } from './ui.js';
import { flutuante, atualizaTitulo } from './crono.js';
import { CURSOS, cursoInfo, entrarVisao, sairVisao, BANCAS, meuCurso } from './cursos.js';
import { situacao, acessoVencido, fmtData, diasRestantes, AVISO_DIAS } from './acesso.js';
import { TERMOS_VERSAO } from './privacidade.js';
import { rodapeLegal } from './fornecedor.js';
import { temaAtual } from './temas.js';
import { faiscas, inclinar, logo3D } from './intro.js';
import { fundoDoCurso, resolverFundo } from './fundos.js';

// Botão flutuante de suporte (WhatsApp), em todas as telas
(function suporteZap() {
  if (document.getElementById('suporteZap')) return;
  const a = document.createElement('a');
  a.id = 'suporteZap'; a.className = 'suporte-zap'; a.target = '_blank'; a.rel = 'noopener noreferrer';
  a.href = 'https://wa.me/5538992420298?text=' + encodeURIComponent('Olá! Preciso de ajuda com o Projeto R.I.S.K.');
  a.setAttribute('aria-label', 'Suporte pelo WhatsApp'); a.title = 'Suporte pelo WhatsApp';
  a.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.4A8.4 8.4 0 1 1 21 11.5z"/><path d="M9 8.5c.3 2.6 2.9 5.2 5.5 5.5l1.3-1.3-2-1-.9.7c-.9-.4-1.6-1.1-2-2l.7-.9-1-2z" fill="currentColor" stroke="none"/></svg><span>Suporte</span>';
  document.body.appendChild(a);
})();


// Ícones do menu: traço fino, todos no mesmo estilo (herdam a cor do texto)
const svg = (d) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  painel: svg('<rect x="3" y="3" width="7.5" height="9" rx="1.8"/><rect x="13.5" y="3" width="7.5" height="5.5" rx="1.8"/><rect x="13.5" y="12" width="7.5" height="9" rx="1.8"/><rect x="3" y="15.5" width="7.5" height="5.5" rx="1.8"/>'),
  calendario: svg('<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  horas: svg('<path d="M4 19V9M10 19V5M16 19v-7M21 19H3"/>'),
  cronometro: svg('<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 2.5h5M12 2.5v3"/>'),
  registrar: svg('<path d="M4 20h4.2L19.4 8.8a2.2 2.2 0 0 0-3.1-3.1L5.1 16.9z"/><path d="M14.5 7.5l3 3"/>'),
  questoes: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="1" fill="currentColor"/>'),
  caderno: svg('<path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6z"/><path d="M9.5 3v18M13 8.5h3.5M13 12.5h3.5"/>'),
  'tabela-verdade': svg('<rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>'),
  leitura: svg('<path d="M3 5.8c2.6-1.1 5.6-.9 9 1 3.4-1.9 6.4-2.1 9-1V19c-2.6-1.1-5.6-.9-9 1-3.4-1.9-6.4-2.1-9-1z"/><path d="M12 6.8V20"/>'),
  redacao: svg('<path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3v5h5M8.5 13h7M8.5 17h4.5"/>'),
  apostilas: svg('<path d="M12 3L3.5 7 12 11l8.5-4z"/><path d="M3.5 12L12 16l8.5-4M3.5 17L12 21l8.5-4"/>'),
  materiais: svg('<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2.2h7.5A2.5 2.5 0 0 1 21 9.7v8.8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5z"/>'),
  simulados: svg('<rect x="5.5" y="4" width="13" height="17" rx="2.2"/><path d="M9.5 2.8h5v3h-5zM9 13.2l2.2 2.3L15.5 11"/>'),
  edital: svg('<path d="M8.5 6H21M8.5 12H21M8.5 18H21"/><circle cx="4" cy="6" r=".9" fill="currentColor"/><circle cx="4" cy="12" r=".9" fill="currentColor"/><circle cx="4" cy="18" r=".9" fill="currentColor"/>'),
  perfil: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c.6-4 4-6 8-6s7.4 2 8 6"/>'),
  admin: svg('<path d="M12 3l8 3v5.5c0 4.7-3.3 8.1-8 9.5-4.7-1.4-8-4.8-8-9.5V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>'),
  tema: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none"/>'),
  sair: svg('<path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M16 8l4 4-4 4M20 12H9"/>'),
  menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
};
const PAGINAS = {
  painel: ['Painel', IC['painel'], () => import('./pages/painel.js')],
  calendario: ['Cronograma', IC['calendario'], () => import('./pages/cronograma-hub.js')],
  horas: ['Horas de estudo', IC['horas'], () => import('./pages/horas.js')],
  cronometro: ['Cronômetro', IC['cronometro'], () => import('./pages/cronometro.js')],
  registrar: ['Registrar questões', IC['registrar'], () => import('./pages/registrar.js')],
  questoes: ['Questões', IC['questoes'], () => import('./pages/questoes.js')],
  caderno: ['Caderno de erros', IC['caderno'], () => import('./pages/caderno.js')],
  'tabela-verdade': ['Tabela-verdade', IC['tabela-verdade'], () => import('./pages/tabela-verdade.js')],
  leitura: ['Conteúdo programático', IC['leitura'], () => import('./pages/leitura.js')],
  redacao: ['Treino de redação', IC['redacao'], () => import('./pages/redacao-treino.js')],
  apostilas: ['Apostilas', IC['apostilas'], () => import('./pages/apostilas.js')],
  materiais: ['Materiais', IC['materiais'], () => import('./pages/materiais.js')],
  simulados: ['Simulados', IC['simulados'], () => import('./pages/simulados-pastas.js')],
  'simulado-sem': ['Simulado semanal', IC['simulados'], () => import('./pages/simulado-sem.js')],
  'simulado-treino': ['Simulado', IC['simulados'], () => import('./pages/simulados.js')],
  'simulados-pdf': ['Simulados em PDF', IC['simulados'], () => import('./pages/simulados-pdf.js')],
  edital: ['Edital', IC['edital'], () => import('./pages/edital.js')],
  perfil: ['Perfil', IC['perfil'], () => import('./pages/perfil.js')],
  admin: ['Administrador', IC['admin'], () => import('./pages/admin.js')],
};
// Páginas que existem, mas não aparecem no menu (abertas por links de dentro do app)
const OCULTAS = new Set(['tabela-verdade']);
// Plataforma de questões: o conteúdo de estudo fica desativado (os arquivos continuam no site)
const DESATIVADAS = new Set(['calendario', 'leitura', 'apostilas', 'materiais', 'edital', 'redacao', 'simulados-pdf', 'simulado-sem', 'simulado-treino']);
const root = document.getElementById('app');

export function tema() { return document.documentElement.dataset.theme || 'dark'; } // padrão da marca: escuro
export function alternaTema() {
  const novo = tema() === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = novo;
  try { localStorage.setItem('risk-tema', novo); } catch {}
  return novo;
}

async function iniciar() {
  const tipo = auth.fromUrlHash();
  const u = await auth.loadUser();
  if (!u) return deslogado();
  S.user = u;
  if (tipo === 'recovery') return telaNovaSenha();
  // Compra feita na Hotmart com o mesmo e-mail: libera o acesso na hora
  try { if (!MODO_DEMO) { const n = await db.rpc('verificar_minha_compra'); if (Number(n) > 0) { toast('Pagamento reconhecido! Seu acesso foi liberado.'); functions.invoke('avisar-liberacao', {}).catch(() => {}); } } } catch {}
  try { await carregarTudo(); } catch (e) { root.innerHTML = `<div class="login"><div class="card"><h2>Não foi possível carregar</h2><p>${esc(e.message)}</p><button class="btn" id="tentaDeNovo">Tentar de novo</button></div></div>`; root.querySelector('#tentaDeNovo').onclick = () => location.reload(); return; }
  if (S.profile.bloqueado) return telaAviso('Acesso bloqueado', 'Fale com o administrador do Projeto R.I.S.K.', false, false, true);
  // Todo aluno informa WhatsApp e dados uma vez (inclusive quem já entrou liberado pela compra)
  if (S.profile.role !== 'admin' && !S.profile.dados_ok_em && S.profile.status !== 'recusado') return telaCadastroCurso();
  if (S.profile.role !== 'admin' && !S.profile.termos_aceitos_em && S.profile.status !== 'recusado' && !MODO_DEMO) return telaAceite();
  if (S.profile.role !== 'admin' && S.profile.status === 'pendente') {
    if (!S.profile.curso_solicitado || /[?&]compra=ok/.test(location.search)) return telaPagamento(/[?&]compra=ok/.test(location.search));
    const c = cursoInfo(S.profile.curso_solicitado);
    return telaAviso('Cadastro em análise', `Olá, ${esc((S.profile.nome || '').split(' ')[0] || 'tudo bem')}! Recebemos o seu cadastro (${esc(S.user.email)})${c ? ` para o curso <b>${esc(c.nome)}</b>` : ''}. Se você comprou pela Hotmart com este e-mail, o acesso é liberado sozinho assim que o pagamento for confirmado (Pix e cartão em minutos; boleto em até 3 dias úteis). Caso contrário, o administrador confere os seus dados e libera. Clique em “Verificar de novo” depois de pagar.`, true, true, true, 'Liberar acesso');
  }
  if (acessoVencido(S.profile)) return telaAviso('Seu acesso venceu', `O seu acesso venceu em <b>${fmtData(S.profile.acesso_ate)}</b>. O seu histórico continua guardado: renovando, você volta de onde parou. Depois de pagar a renovação com este e-mail (${esc(S.user.email)}), clique em “Verificar de novo”.`, true, false, true, 'Renovar acesso');
  if (S.profile.role !== 'admin' && S.profile.status === 'recusado') return telaAviso('Cadastro não aprovado', 'O seu cadastro não foi aprovado pelo administrador. Se acha que foi um engano, entre em contato.');
  window.addEventListener('hashchange', rota);
  window.addEventListener('risk-crono', () => { if (/calendario|painel|horas|cronometro/.test(location.hash) || !location.hash) rota(); });
  rota();
  import('./pages/vitrine.js').then((v) => v.retomarCompra()).catch(() => {});
}

// Faixa do modo aluno (só o administrador vê)
function faixaVisao(v) {
  return `<div class="faixa-visao"><b>Modo aluno</b>: você está vendo o app como um aluno do curso
    <select id="visCurso" aria-label="Curso">${CURSOS.map((c) => `<option value="${c.id}" ${c.id === v.curso ? 'selected' : ''}>${esc(c.curto)}</option>`).join('')}</select>
    banca <select id="visBanca" aria-label="Banca"><option value="">não definida</option>${Object.entries(BANCAS).map(([k, b]) => `<option value="${k}" ${k === v.banca ? 'selected' : ''}>${esc(b.nome)}</option>`).join('')}</select>
    <button class="btn mini" id="visSair">Sair do modo aluno</button>
    <small class="faixa-obs">Aluno novo de teste: começa sem cronograma. O que você fizer aqui não é salvo e some ao sair.</small></div>`;
}

// Aviso no topo para o aluno com acesso perto de vencer
function faixaVencimento() {
  const p = S.profile; if (!p || p.role === 'admin') return '';
  const d = diasRestantes(p);
  if (d === null || d < 0 || d > AVISO_DIAS) return '';
  return `<div class="faixa-venc">Seu acesso ${d === 0 ? 'vence <b>hoje</b>' : `vence em <b>${d} dia${d === 1 ? '' : 's'}</b> (${fmtData(p.acesso_ate)})`}. Renove com o mesmo e-mail para continuar.</div>`;
}

// Menu: 6 itens. Cada item abre um grupo de telas, que aparecem como abas no topo da página.
const GRUPOS = [
  { id: 'painel', nome: 'Início', abas: [['painel', 'Início']] },
  { id: 'questoes', nome: 'Questões', abas: [['questoes', 'Resolver'], ['caderno', 'Caderno de erros'], ['registrar', 'Registrar questões']], extra: ['tabela-verdade'] },
  { id: 'simulados', nome: 'Simulados', abas: [['simulados', 'Simulados']] },
  { id: 'horas', nome: 'Desempenho', abas: [['horas', 'Desempenho']] },
  { id: 'cronometro', nome: 'Cronômetro', abas: [['cronometro', 'Cronômetro']] },
];
const grupoDe = (k) => GRUPOS.find((g) => g.abas.some(([x]) => x === k) || (g.extra || []).includes(k)) || GRUPOS[0];

const RI = {
  adm: svg('<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/>'),
  perfil: svg('<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.4 7-5.4s6.2 1.8 7 5.4"/>'),
  tema: svg('<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>'),
  sair: svg('<path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10M15 8l4 4-4 4M19 12H9"/>'),
};

function layout(atual) {
  const ativos = S.editais.filter((e) => e.ativo !== false);
  const vis = visaoAluno();
  const g = grupoDe(atual);
  const abas = g.abas.length > 1 ? `<nav class="abas-pg" aria-label="${esc(g.nome)}">${g.abas.map(([k, n]) => `<a href="#/${k}" class="${k === atual ? 'on' : ''}">${n}</a>`).join('')}</nav>` : '';
  const inf = [['painel', 'Início'], ['questoes', 'Questões'], ['simulados', 'Simulados'], ['horas', 'Desempenho'], ['cronometro', 'Cronômetro']];
  return `${MODO_DEMO ? '<div class="demo">Modo demonstração – dados de exemplo salvos só neste navegador</div>' : ''}${vis ? faixaVisao(vis) : ''}
  <div class="shell">
    <nav class="side" id="side">
      <a class="logo-img" href="#/painel" title="PROJETO R.I.S.K."><img src="img/risk-logo.png" alt="PROJETO R.I.S.K." width="220" height="66"></a>
      ${GRUPOS.map((x) => `<a class="item ${x.id === g.id ? 'ativo' : ''}" href="#/${x.id}">${x.nome}</a>`).join('')}
      <div class="rodape">
        <div class="rd-user"><span class="rd-av">${esc((S.profile.nome || S.user.email || '?').trim().charAt(0).toUpperCase())}</span><div><b class="rd-nome">${esc(S.profile.nome || S.user.email)}</b><small>${isAdmin() ? 'Administrador' : 'Aluno'}</small></div></div>
        <div class="rd-links">${isAdmin() ? `<a href="#/admin" class="${atual === 'admin' ? 'on' : ''}">${RI.adm}<span>Administração${S.pendentes ? ` <i class="badge">${S.pendentes}</i>` : ''}</span></a>` : ''}<a href="#/perfil" class="${atual === 'perfil' ? 'on' : ''}">${RI.perfil}<span>Perfil</span></a><a href="#" id="btnTema">${RI.tema}<span>${tema() === 'dark' ? 'Modo claro' : 'Modo escuro'}</span></a><a href="#" id="btnSair">${RI.sair}<span>Sair</span></a></div>
      </div>
    </nav>
    <main class="main">${faixaVencimento()}<div class="row" style="margin-bottom:8px"><button class="btn sec mini burger" id="burger">${IC.menu}<span>Menu</span></button></div>${abas}<div id="pagina">${loading()}</div></main>
    <nav class="inf" aria-label="Menu principal">${inf.map(([k, n]) => `<a href="#/${k}" class="${k === g.id ? 'on' : ''}">${n}</a>`).join('')}<a href="#" id="infMais" class="${['perfil', 'admin'].includes(g.id) || ['perfil', 'admin'].includes(atual) ? 'on' : ''}">Mais</a></nav>
  </div>`;
}

// Identidade visual do curso: fundo temático (PRF, tribunal, procurador, bombeiro, polícia…)
const FUNDOS = { rodoviario: 'rodoviario', juridico: 'juridico', bombeiro: 'bombeiro', civil: 'civil', pm: 'pm', federal: 'federal', gm: 'padrao' };
function identidade() {
  const h = document.documentElement;
  let t = 'padrao'; try { t = temaAtual() || 'padrao'; } catch {}
  let f = FUNDOS[t] || 'padrao';
  const cargo = [S.edital?.cargo, S.edital?.concurso].filter(Boolean).join(' ');
  if (t === 'juridico' && /procurad|advoga/i.test(cargo + ' ' + (meuCurso()?.nome || ''))) f = 'procurador';
  // Foto escolhida pelo administrador para o curso (galeria do app ou foto enviada)
  const cid = meuCurso()?.id || S.edital?.curso || '';
  const esc0 = resolverFundo(fundoDoCurso(cid));
  if (esc0) f = esc0.id;
  // Sem foto de fundo: o site usa o fundo liso do tema (a escolha de foto foi desativada)
  void esc0; void f; h.style.removeProperty('--fundo'); delete h.dataset.fundo;
  h.dataset.curso = t;
  // Quem tem curso e nunca escolheu claro/escuro começa no modo imersivo (escuro)
  let salvo = null; try { salvo = localStorage.getItem('risk-tema'); } catch {}
  if (!salvo && t !== 'padrao') h.dataset.theme = 'dark';
  if (!h.dataset.theme) h.dataset.theme = tema(); // fixa claro/escuro para o fundo combinar com os cartões
}

// Páginas que o aluno não pode "perder" ao trocar de tela: leitura de um tópico, questões, pegadinhas, tabela-verdade e redação.
// Ao sair delas, a página fica guardada (com respostas, abas e rolagem); ao voltar para o mesmo endereço, ela reaparece igual.
const GUARDAR = /^#\/(leitura\?a=[^/&]+\/[^&]+|questoes|pegadinhas|tabela-verdade|redacao)/;
const GUARDADAS = new Map();
let rotaAtual = null;
const lerRolagem = () => { try { return JSON.parse(sessionStorage.getItem('risk-rolagem')) || {}; } catch { return {}; } };
const gravarRolagem = (h, y) => { try { const r = lerRolagem(); r[h] = Math.round(y); const ks = Object.keys(r); if (ks.length > 40) delete r[ks[0]]; sessionStorage.setItem('risk-rolagem', JSON.stringify(r)); } catch {} };
let tRol = null; window.addEventListener('scroll', () => { clearTimeout(tRol); tRol = setTimeout(() => { if (rotaAtual && GUARDAR.test(rotaAtual)) gravarRolagem(rotaAtual, window.scrollY); }, 250); }, { passive: true });
export const esquecerPaginas = () => GUARDADAS.clear();
async function rota() {
  identidade();
  const hash = location.hash || '#/painel';
  const [nome, query] = (location.hash.replace(/^#\/?/, '') || 'painel').split('?');
  const k = PAGINAS[nome] && !DESATIVADAS.has(nome) && (nome !== 'admin' || isAdmin()) ? nome : 'painel';
  document.querySelectorAll('.modal-bg').forEach((m) => m.remove()); // trocar de página fecha janelas abertas
  const velha = document.getElementById('pagina');
  if (velha && rotaAtual && rotaAtual !== hash && GUARDAR.test(rotaAtual) && velha.children.length && !velha.querySelector(':scope > .loading')) {
    GUARDADAS.delete(rotaAtual); GUARDADAS.set(rotaAtual, { no: velha, y: window.scrollY }); gravarRolagem(rotaAtual, window.scrollY);
    while (GUARDADAS.size > 6) GUARDADAS.delete(GUARDADAS.keys().next().value);
  }
  rotaAtual = hash;
  root.innerHTML = layout(k);
  document.title = `${PAGINAS[k][0]} · PROJETO R.I.S.K.`; atualizaTitulo();
  abasSobTitulo();
  document.getElementById('burger').onclick = () => document.getElementById('side').classList.toggle('aberto');
  document.getElementById('infMais').onclick = (e) => { e.preventDefault(); document.getElementById('side').classList.toggle('aberto'); };
  document.querySelectorAll('#side a[href^="#/"]').forEach((a) => a.addEventListener('click', () => document.getElementById('side').classList.remove('aberto')));
  document.getElementById('btnSair').onclick = (e) => { e.preventDefault(); auth.signOut(); location.hash = ''; location.reload(); };
  document.getElementById('btnTema').onclick = (e) => { e.preventDefault(); alternaTema(); GUARDADAS.clear(); rotaAtual = null; rota(); };
  const vC = document.getElementById('visCurso'), vB = document.getElementById('visBanca');
  if (vC) vC.onchange = () => { entrarVisao(vC.value); location.reload(); };
  if (vB) vB.onchange = () => { entrarVisao(visaoAluno().curso, vB.value); location.reload(); };
  const vS = document.getElementById('visSair'); if (vS) vS.onclick = () => { sairVisao(); location.hash = '#/admin'; location.reload(); };
  const sel = document.getElementById('selEdital');
  if (sel) sel.onchange = async () => { await trocarEdital(sel.value); GUARDADAS.clear(); rotaAtual = null; rota(); };
  const el = document.getElementById('pagina');
  const guardada = GUARDADAS.get(hash);
  if (guardada) { // volta para a página exatamente como o aluno deixou
    GUARDADAS.delete(hash); el.replaceWith(guardada.no);
    requestAnimationFrame(() => window.scrollTo(0, guardada.y)); flutuante(); return;
  }
  try {
    const mod = await PAGINAS[k][2]();
    await mod.render(el, new URLSearchParams(query || ''));
  } catch (e) {
    console.error(e);
    el.innerHTML = `<div class="card"><h3>Algo deu errado</h3><p class="muted">${esc(e.message)}</p></div>`;
  }
  if (rotaAtual !== hash) return; // o aluno já foi para outra página enquanto esta carregava
  // Depois de o celular fechar o app em segundo plano, volta para o ponto da leitura em que o aluno estava
  const y = GUARDAR.test(hash) ? lerRolagem()[hash] : 0;
  if (y) requestAnimationFrame(() => setTimeout(() => window.scrollTo(0, y), 60)); else window.scrollTo(0, 0);
  flutuante();
}
export const recarregar = rota;

// Visitante sem login: a página inicial é a tela de entrada
const ROTA_LOGIN = /^#\/(inicio|guia|entrar|criar|esqueci|recuperar)\b/;
function deslogado() {
  const modo = () => (ROTA_LOGIN.test(location.hash) ? location.hash.slice(2).split(/[?&]/)[0] : 'inicio');
  if (!ROTA_LOGIN.test(location.hash)) history.replaceState(null, '', location.pathname + location.search + '#/inicio');
  telaLogin(modo());
  if (window.__riskDeslog) return; window.__riskDeslog = true;
  window.addEventListener('hashchange', () => { if (S.user) return; if (!ROTA_LOGIN.test(location.hash)) history.replaceState(null, '', location.pathname + location.search + '#/inicio'); telaLogin(modo()); });
}

function cpfOk(d) {
  if (!/^\d{11}$/.test(d) || /^(\d)\1{10}$/.test(d)) return false;
  const dv = (n) => { let s = 0; for (let i = 0; i < n; i++) s += Number(d[i]) * (n + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; };
  return dv(9) === Number(d[9]) && dv(10) === Number(d[10]);
}

let passoGuia = 0;
function telaInicio() {
  root.innerHTML = `<div class="login cinema"><canvas class="fx" aria-hidden="true"></canvas><div class="card vidro" style="text-align:center">
    ${logo3D('vivo')}
    <p class="login-frase">Organizador de estudos</p>
    <h2 style="margin:6px 0 4px">Bem-vindo!</h2>
    <p class="muted" style="margin:0 0 18px">Escolha uma opção para continuar.</p>
    <button class="btn" id="iTem" style="width:100%;padding:14px;font-size:16px">Já tenho conta</button>
    <button class="btn sec" id="iNao" style="width:100%;padding:14px;font-size:16px;margin-top:10px">Não tenho conta</button>
    <p class="muted" style="font-size:13px;margin:16px 0 0">Primeira vez aqui? Toque em “Não tenho conta”: são 4 etapas rápidas, e o pagamento é a última.</p>
  </div></div>`;
  faiscas(root.querySelector('.login .fx')); inclinar(root.querySelector('.login .card.vidro'));
  root.querySelector('#iTem').onclick = () => { location.hash = '#/entrar'; };
  root.querySelector('#iNao').onclick = () => { if (passoGuia < 2) passoGuia = 0; location.hash = '#/guia'; };
}
// Assistente de cadastro: cada etapa só libera a próxima quando está completa
const ETAPAS = ['Dados', 'Conta', 'E-mail', 'Pagamento', 'Acesso'];
function stepper(passo, tudo = false) {
  return ETAPAS.map((nm, i) => {
    const feito = tudo || i < passo, atual = !tudo && i === passo;
    return `<div style="flex:1;text-align:center"><div style="width:30px;height:30px;border-radius:50%;margin:0 auto 4px;display:flex;align-items:center;justify-content:center;font:700 14px Montserrat,sans-serif;background:${feito || atual ? '#d6a83d' : 'transparent'};color:${feito || atual ? '#0e1117' : 'inherit'};border:2px solid ${feito || atual ? '#d6a83d' : 'rgba(128,128,128,.45)'};opacity:${feito || atual ? 1 : .6}">${feito ? '✓' : i + 1}</div><div style="font-size:11px;opacity:${atual ? 1 : .6};font-weight:${atual ? 700 : 400}">${nm}</div></div>`;
  }).join('');
}
const GUIA = { nome: '', cpf: '', tel: '', email: '', senha: '', chave: '', termos: false };
const CHAVE_RE = /^[A-Za-z0-9À-ÿ]{4,6}$/;
const campoChave = (rot) => `<div class="campo"><label>${rot}</label><input name="chave" maxlength="6" autocomplete="off" autocapitalize="none" placeholder="4 a 6 letras ou números" style="width:100%"><small class="muted" style="display:block;margin-top:4px;line-height:1.4"><b>Para que serve:</b> se um dia você esquecer a senha, é com o seu CPF e esta palavra que você recupera a conta, sem depender do e-mail. Guarde com você e não conte a ninguém. Máximo de 6 caracteres para ser fácil de lembrar.</small></div>`;
function guiaSalvar() { try { sessionStorage.setItem('risk-guia', JSON.stringify({ p: passoGuia, nome: GUIA.nome, cpf: GUIA.cpf, tel: GUIA.tel, email: GUIA.email })); } catch {} }
function guiaRestaurar() { try { const o = JSON.parse(sessionStorage.getItem('risk-guia') || 'null'); if (o && !GUIA.nome) { Object.assign(GUIA, { nome: o.nome, cpf: o.cpf, tel: o.tel, email: o.email }); if (o.p >= 2) passoGuia = o.p; } } catch {} }
// Os dados e o aceite dos termos já foram dados no assistente: grava no perfil para não pedir de novo depois do pagamento
async function guiaPerfil() {
  try {
    const id = auth.user?.id; if (!id) return;
    const agora = new Date().toISOString();
    const v = { dados_ok_em: agora, termos_aceitos_em: agora, termos_versao: TERMOS_VERSAO };
    if (GUIA.nome) v.nome = GUIA.nome; if (GUIA.cpf) v.cpf = GUIA.cpf; if (GUIA.tel) v.telefone = GUIA.tel;
    await db.update('profiles', { id: 'eq.' + id }, v);
  } catch {}
  if (GUIA.chave && GUIA.senha) {
    try { await functions.invoke('recuperar-senha', { acao: 'definir', chave: GUIA.chave, senha_atual: GUIA.senha }); GUIA.chave = ''; }
    catch { toast('Não foi possível salvar a palavra-chave agora. Você pode criar no seu Perfil.'); }
  }
}
function telaGuia() {
  guiaRestaurar();
  const bolas = stepper(passoGuia);
  const campo = (rot, nome, extra = '') => `<div class="campo"><label>${rot}</label><input name="${nome}" required style="width:100%" ${extra}></div>`;
  let corpo = '', titulo = '', botao = 'Próximo';
  if (passoGuia === 0) {
    titulo = 'Seus dados';
    corpo = `<p class="muted" style="margin:0 0 12px;font-size:14px">Preencha como está no seu documento.</p>
      ${campo('Nome completo', 'nome', `autocomplete="name" placeholder="Nome e sobrenome" value="${esc(GUIA.nome)}"`)}
      ${campo('CPF', 'cpf', `inputmode="numeric" maxlength="14" placeholder="000.000.000-00" autocomplete="off" value="${esc(GUIA.cpf)}"`)}
      ${campo('WhatsApp', 'tel', `inputmode="tel" placeholder="(31) 90000-0000" autocomplete="tel" value="${esc(GUIA.tel)}"`)}`;
  } else if (passoGuia === 1) {
    titulo = 'E-mail e senha';
    botao = 'Criar minha conta';
    corpo = `<p class="muted" style="margin:0 0 12px;font-size:14px">Use o <b>e-mail que vai usar no pagamento</b>. É por ele que o acesso é liberado.</p>
      ${campo('E-mail', 'email', `type="email" autocomplete="email" value="${esc(GUIA.email)}"`)}
      ${campo('Senha (mínimo 6 caracteres)', 'senha', 'type="password" minlength="6" autocomplete="new-password"')}
      ${campoChave('Palavra-chave de recuperação')}
      ${CHECK_TERMOS}`;
  } else if (passoGuia === 2) {
    titulo = 'Confirme o seu e-mail';
    botao = 'Já confirmei, continuar';
    corpo = `<p style="margin:0 0 10px;line-height:1.55;font-size:15px">Enviamos um e-mail para <b>${esc(GUIA.email)}</b> com um link.</p>
      <p style="margin:0 0 14px;line-height:1.55;font-size:15px">Abra o e-mail, toque no link e <b>volte aqui</b>. Não achou? Olhe também o spam.</p>
      ${GUIA.senha ? '' : campo('Digite a sua senha para continuar', 'senha', 'type="password" autocomplete="current-password"')}
      ${GUIA.chave ? '' : campoChave('Digite a palavra-chave que você escolheu')}
      <div id="gErro" style="color:#e5484d;font-size:13.5px;min-height:18px;margin-bottom:6px"></div>`;
  } else {
    titulo = 'Tudo certo! Falta o pagamento';
    botao = 'Ir para o pagamento';
    corpo = `<p style="margin:0 0 10px;line-height:1.55;font-size:15px">Sua conta está confirmada. Toque no botão para pagar na <b>Hotmart</b> (Pix, cartão ou boleto), usando o e-mail <b>${esc(GUIA.email)}</b>.</p>
      <p class="muted" style="margin:0 0 14px;line-height:1.5;font-size:13.5px">Depois de pagar, é só <b>voltar aqui e entrar</b>. O acesso é liberado sozinho: Pix e cartão em minutos, boleto em até 3 dias úteis.</p>
      <div id="gErro" style="color:#e5484d;font-size:13.5px;min-height:18px;margin-bottom:6px"></div>`;
  }
  root.innerHTML = `<div class="login cinema"><canvas class="fx" aria-hidden="true"></canvas><div class="card vidro">
    <div style="display:flex;gap:4px;margin:2px 0 16px">${bolas}</div>
    <h2 style="margin:0 0 6px;text-align:center">${titulo}</h2>
    <form id="gf">${corpo}
      <button class="btn" id="gP" style="width:100%;padding:14px;font-size:16px" disabled>${botao}</button>
    </form>
    <div class="row" style="margin-top:12px;justify-content:space-between">
      ${passoGuia === 0 ? '<button class="linkbtn" id="gV" type="button">Início</button>' : passoGuia === 1 ? '<button class="linkbtn" id="gV" type="button">Voltar</button>' : passoGuia === 3 ? '<button class="linkbtn" id="gJ" type="button">Já paguei, entrar</button>' : '<span></span>'}
      ${passoGuia < 2 ? '<button class="linkbtn" id="gT" type="button">Já tenho conta</button>' : '<button class="linkbtn" id="gT" type="button">Sair do cadastro</button>'}
    </div></div></div>`;
  faiscas(root.querySelector('.login .fx')); inclinar(root.querySelector('.login .card.vidro'));
  const f = root.querySelector('#gf'), btn = root.querySelector('#gP'), erro = () => root.querySelector('#gErro');
  const val = () => Object.fromEntries(new FormData(f));
  const ok = () => {
    const v = val();
    if (passoGuia === 0) return String(v.nome || '').trim().split(/\s+/).length >= 2 && cpfOk(String(v.cpf || '').replace(/\D/g, '')) && String(v.tel || '').replace(/\D/g, '').length >= 10 && String(v.tel || '').replace(/\D/g, '').length <= 13;
    if (passoGuia === 1) return /^\S+@\S+\.\S+$/.test(String(v.email || '').trim()) && String(v.senha || '').length >= 6 && CHAVE_RE.test(String(v.chave || '').trim()) && !!v.termos;
    if (passoGuia === 2) return !!(GUIA.senha || String(v.senha || '').length >= 6) && !!(GUIA.chave || CHAVE_RE.test(String(v.chave || '').trim()));
    return true;
  };
  const atualizar = () => { btn.disabled = !ok(); };
  f.addEventListener('input', atualizar); f.addEventListener('change', atualizar); atualizar();
  const cp = f.querySelector('[name=cpf]'); if (cp) cp.addEventListener('input', () => { cp.value = cp.value.replace(/\D/g, '').slice(0, 11).replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2'); });
  const v0 = root.querySelector('#gV'); if (v0) v0.onclick = () => { if (passoGuia === 0) { location.hash = '#/inicio'; } else { passoGuia--; telaGuia(); } };
  root.querySelector('#gT').onclick = () => { if (passoGuia >= 2) { try { sessionStorage.removeItem('risk-guia'); } catch {} GUIA.senha = ''; passoGuia = 0; } location.hash = passoGuia >= 2 ? '#/inicio' : '#/entrar'; };
  const gj = root.querySelector('#gJ'); if (gj) gj.onclick = () => location.reload();
  f.onsubmit = async (e) => {
    e.preventDefault(); if (!ok()) return;
    const v = val(); btn.disabled = true; const t0 = btn.textContent;
    try {
      if (passoGuia === 0) { Object.assign(GUIA, { nome: v.nome.trim(), cpf: v.cpf.replace(/\D/g, ''), tel: v.tel.trim() }); passoGuia = 1; guiaSalvar(); telaGuia(); }
      else if (passoGuia === 1) {
        btn.textContent = 'Criando a conta…';
        Object.assign(GUIA, { email: v.email.trim(), senha: v.senha, chave: String(v.chave).trim() });
        const r = await auth.signUp(GUIA.email, GUIA.senha, GUIA.nome, { cpf: GUIA.cpf, telefone: GUIA.tel });
        if (r.access_token) await guiaPerfil(); passoGuia = r.access_token ? 3 : 2; guiaSalvar(); telaGuia();
      } else if (passoGuia === 2) {
        btn.textContent = 'Verificando…';
        if (v.senha) GUIA.senha = v.senha; if (v.chave) GUIA.chave = String(v.chave).trim();
        try { await auth.signIn(GUIA.email, GUIA.senha); }
        catch (err) { const m = String(err.message || ''); erro().textContent = /confirm/i.test(m) ? 'Ainda não confirmado. Abra o link do e-mail e tente de novo.' : /invalid|credenciais|senha/i.test(m) ? 'Senha incorreta. Digite de novo.' : m; if (!/confirm/i.test(m)) GUIA.senha = ''; btn.textContent = t0; btn.disabled = false; if (!GUIA.senha) telaGuia(); return; }
        await guiaPerfil(); passoGuia = 3; guiaSalvar(); telaGuia();
      } else {
        btn.textContent = 'Abrindo o pagamento…';
        const vt = await import('./pages/vitrine.js'); const lista = await vt.carregarVitrine(); const c = lista.find((x) => x.link_compra);
        if (!c) { erro().textContent = 'O pagamento ainda não está disponível. Fale com o administrador.'; btn.textContent = t0; btn.disabled = false; return; }
        location.href = vt.linkCheckout(c.link_compra, GUIA.email || auth.user?.email || '', GUIA.nome);
      }
    } catch (err) { toast(err.message || 'Não foi possível continuar. Tente de novo.', 'erro'); btn.textContent = t0; btn.disabled = false; }
  };
}

// Recuperar a senha pelo CPF + palavra-chave (a função "recuperar-senha" confere tudo; 5 erros bloqueiam por 30 minutos)
const fmtCpf = (v) => v.replace(/\D/g, '').slice(0, 11).replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
function telaRecuperar(ticket = '') {
  const e1 = !ticket;
  root.innerHTML = `<div class="login cinema"><canvas class="fx" aria-hidden="true"></canvas><div class="card vidro">
    ${logo3D('vivo')}
    <h2 style="margin:6px 0 6px;text-align:center">${e1 ? 'Recuperar a senha' : 'Crie a nova senha'}</h2>
    <p class="muted" style="margin:0 0 14px;font-size:14px;text-align:center">${e1 ? 'Digite o seu CPF e a <b>palavra-chave</b> que você criou ao fazer o cadastro.' : 'Identidade confirmada. Escolha a nova senha e repita para confirmar.'}</p>
    <form id="rf">
      ${e1 ? `<div class="campo"><label>CPF</label><input name="cpf" required inputmode="numeric" maxlength="14" placeholder="000.000.000-00" autocomplete="off" style="width:100%"></div>
      <div class="campo"><label>Palavra-chave</label><input name="chave" required maxlength="6" autocomplete="off" autocapitalize="none" placeholder="4 a 6 letras ou números" style="width:100%"></div>`
      : `<div class="campo"><label>Nova senha (mínimo 6 caracteres)</label><input name="s1" type="password" required minlength="6" autocomplete="new-password" style="width:100%"></div>
      <div class="campo"><label>Confirmar a nova senha</label><input name="s2" type="password" required minlength="6" autocomplete="new-password" style="width:100%"></div>`}
      <div id="rErro" style="color:#e5484d;font-size:13.5px;min-height:18px;margin-bottom:6px"></div>
      <button class="btn" id="rB" style="width:100%;padding:14px;font-size:16px">${e1 ? 'Verificar' : 'Salvar nova senha'}</button>
    </form>
    <div class="row" style="margin-top:12px;justify-content:space-between"><button class="linkbtn" data-m="entrar">Voltar ao login</button>${e1 ? '<button class="linkbtn" data-m="esqueci">Receber link por e-mail</button>' : ''}</div></div></div>`;
  faiscas(root.querySelector('.login .fx')); inclinar(root.querySelector('.login .card.vidro'));
  root.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { location.hash = '#/' + b.dataset.m; }));
  const f = root.querySelector('#rf'), erro = (t) => { root.querySelector('#rErro').textContent = t || ''; };
  const cp = f.querySelector('[name=cpf]'); if (cp) cp.addEventListener('input', () => { cp.value = fmtCpf(cp.value); });
  f.onsubmit = async (e) => {
    e.preventDefault(); erro(''); const v = Object.fromEntries(new FormData(f)), btn = root.querySelector('#rB'); const t0 = btn.textContent;
    if (e1 && !cpfOk(String(v.cpf).replace(/\D/g, ''))) return erro('CPF inválido. Confira os 11 números.');
    if (!e1 && v.s1 !== v.s2) return erro('As senhas não são iguais. Digite de novo.');
    btn.disabled = true; btn.textContent = e1 ? 'Verificando…' : 'Salvando…';
    try {
      if (e1) { const r = await functions.invoke('recuperar-senha', { acao: 'verificar', cpf: v.cpf.replace(/\D/g, ''), chave: v.chave }); telaRecuperar(r.ticket); return; }
      await functions.invoke('recuperar-senha', { acao: 'redefinir', ticket, senha: v.s1 });
      toast('Senha trocada! Agora é só entrar com a nova senha.'); location.hash = '#/entrar'; telaLogin('entrar');
    } catch (err) { erro(err.message || 'Não foi possível continuar. Tente de novo.'); btn.disabled = false; btn.textContent = t0; }
  };
}

function telaLogin(modo = 'entrar') {
  if (modo === 'recuperar') return telaRecuperar();
  if (modo === 'inicio') return telaInicio();
  if (modo === 'guia') return telaGuia();
  root.innerHTML = `<div class="login cinema"><canvas class="fx" aria-hidden="true"></canvas><div class="card vidro">
    ${logo3D('vivo')}
    <p class="login-frase">Organizador de estudos</p>
    ${modo === 'entrar' && /[?&]compra=ok/.test(location.search) ? '<div class="aviso-compra"><b>Obrigado pela compra!</b> Entre com o e-mail que usou no pagamento para acessar o app.</div>' : ''}
    ${(() => { try { return localStorage.getItem('risk-comprar'); } catch { return null; } })() ? `<div class="aviso-compra">${modo === 'criar' ? 'Crie a conta com o <b>e-mail que vai usar na compra</b>.' : 'Entre na sua conta.'} Em seguida você vai para o pagamento, e o acesso é liberado sozinho.</div>` : ''}
    ${modo !== 'esqueci' ? `<button class="btn sec btn-google" id="google" type="button"><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 38.2 44 33 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg> ${modo === 'criar' ? 'Cadastrar com Google' : 'Entrar com Google'}</button>
    <div class="ou"><span>ou com e-mail</span></div>` : '<p class="muted" style="text-align:center">Informe seu e-mail para receber o link de troca de senha.</p>'}
    <form id="f">
      ${modo === 'criar' ? `<div class="campo"><label>Nome completo</label><input name="nome" required autocomplete="name" style="width:100%" placeholder="Como está no seu documento"></div>
      <div class="row"><div class="campo" style="flex:1"><label>CPF</label><input name="cpf" inputmode="numeric" maxlength="14" placeholder="000.000.000-00" required autocomplete="off" style="width:100%"></div>
        <div class="campo" style="flex:1"><label>WhatsApp</label><input name="telefone" inputmode="tel" placeholder="(31) 90000-0000" required autocomplete="tel" style="width:100%"></div></div>` : ''}
      <div class="campo"><label>E-mail</label><input name="email" type="email" required autocomplete="email" style="width:100%"></div>
      ${modo !== 'esqueci' ? `<div class="campo"><label>Senha</label><input name="senha" type="password" required minlength="6" autocomplete="${modo === 'criar' ? 'new-password' : 'current-password'}" style="width:100%"></div>` : ''}
      ${modo === 'criar' ? CHECK_TERMOS : ''}
      <button class="btn" style="width:100%">${{ entrar: 'Entrar', criar: 'Criar conta', esqueci: 'Enviar link para trocar a senha' }[modo]}</button>
    </form>
    ${modo === 'criar' ? `<p class="muted" style="font-size:13px;text-align:center;margin:10px 0 0">${(() => { try { return localStorage.getItem('risk-comprar'); } catch { return null; } })() ? 'Comprando com o mesmo e-mail, o acesso é liberado automaticamente.' : 'Quem compra um curso tem o acesso liberado automaticamente. Os demais cadastros passam pela aprovação do administrador.'}</p>` : ''}
    <div class="row" style="margin-top:12px;justify-content:space-between">
      ${modo !== 'entrar' ? '<button class="linkbtn" data-m="entrar">Já tenho conta</button>' : '<button class="linkbtn" data-m="guia">Não tenho conta</button>'}
      ${modo === 'entrar' ? '<button class="linkbtn" data-m="recuperar">Esqueci a senha</button>' : '<button class="linkbtn" data-m="inicio">Início</button>'}
    </div></div></div>`;
  faiscas(root.querySelector('.login .fx')); inclinar(root.querySelector('.login .card.vidro'));
  root.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { location.hash = '#/' + b.dataset.m; }));
  const g = root.querySelector('#google'); if (g) g.onclick = () => auth.signInGoogle();
  const cp = root.querySelector('#f [name=cpf]'); if (cp) cp.oninput = () => { cp.value = cp.value.replace(/\D/g, '').slice(0, 11).replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2'); };
  root.querySelector('#f').onsubmit = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const b = e.target.querySelector('button'); b.disabled = true;
    try {
      if (modo === 'entrar') { await auth.signIn(f.email, f.senha); location.reload(); }
      else if (modo === 'criar') {
        const cpf = String(f.cpf || '').replace(/\D/g, ''), fone = String(f.telefone || '').replace(/\D/g, '');
        if (f.nome.trim().split(/\s+/).length < 2) { toast('Informe o nome completo (nome e sobrenome).', 'erro'); b.disabled = false; return; }
        if (!cpfOk(cpf)) { toast('CPF inválido. Confira os 11 números.', 'erro'); b.disabled = false; return; }
        if (fone.length < 10 || fone.length > 13) { toast('Informe o WhatsApp com DDD.', 'erro'); b.disabled = false; return; }
        const r = await auth.signUp(f.email, f.senha, f.nome.trim(), { cpf, telefone: f.telefone.trim() });
        if (r.access_token) location.reload(); else { toast('Conta criada! Abra o link que enviamos ao seu e-mail para confirmar. Depois é só entrar e tocar em Liberar acesso.'); location.hash = '#/entrar'; }
      } else { await auth.resetPassword(f.email); toast('Se o e-mail existir, enviamos o link.'); telaLogin('entrar'); }
    } catch (err) {
      b.disabled = false;
      if (modo === 'entrar' && err.message === 'E-mail ou senha incorretos.') {
        // O Supabase responde igual para "conta inexistente" e "senha errada": confere se a conta existe para avisar direito
        let sit = null; try { sit = await db.rpc('situacao_email', { p_email: String(f.email || '') }); } catch { /* sem a atualização 32: mensagem genérica */ }
        let box = root.querySelector('#lgErro'); if (!box) { box = document.createElement('div'); box.id = 'lgErro'; box.className = 'login-erro'; box.setAttribute('role', 'alert'); e.target.querySelector('button').before(box); }
        if (sit === 'nenhum') { box.innerHTML = '<b>Conta não encontrada.</b> Não há cadastro nem compra com este e-mail. Confira se digitou certo ou <a href="#/guia">crie sua conta</a>.'; return; }
        if (sit === 'compra') { box.innerHTML = '<b>Encontramos sua compra, mas ainda não há conta.</b> <a href="#/guia">Crie sua conta</a> com este mesmo e-mail e o acesso é liberado automaticamente.'; return; }
        if (sit === 'conta') { box.innerHTML = '<b>Senha incorreta.</b> Tente de novo ou use “Esqueci a senha”.'; return; }
      }
      toast(err.message, 'erro');
    }
  };
}


// Depois de pagar: espera a Hotmart confirmar e libera o acesso final
function telaPagamento(retorno = false) {
  const nome = esc((S.profile.nome || '').split(' ')[0] || '');
  root.innerHTML = `<div class="login cinema"><canvas class="fx" aria-hidden="true"></canvas><div class="card vidro" style="text-align:center">
    <div style="display:flex;gap:4px;margin:2px 0 16px" id="pgSteps">${stepper(3)}</div>
    <div id="pgCorpo"></div></div></div>`;
  faiscas(root.querySelector('.login .fx')); inclinar(root.querySelector('.login .card.vidro'));
  const corpo = root.querySelector('#pgCorpo'); let timer = null;
  const espera = () => {
    corpo.innerHTML = `<h2 style="margin:0 0 6px">${retorno ? 'Obrigado pela compra!' : 'Falta o pagamento'}</h2>
      <p style="margin:0 0 12px;line-height:1.55;font-size:15px">${nome ? nome + ', ' : ''}${retorno ? 'estamos confirmando o seu pagamento. ' : 'assim que o pagamento for confirmado, o seu acesso é liberado. '}Pix e cartão levam poucos minutos; boleto, até 3 dias úteis.</p>
      <p class="muted" style="margin:0 0 14px;font-size:13.5px"><span id="pgPonto" style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#d6a83d;margin-right:6px"></span>Verificando automaticamente… você pode fechar e voltar depois.</p>
      <button class="btn" id="pgV" style="width:100%;padding:14px;font-size:16px">Já paguei, verificar agora</button>
      <button class="btn sec" id="pgI" style="width:100%;margin-top:10px">Ir para o pagamento</button>
      <div class="row" style="margin-top:12px;justify-content:space-between"><button class="linkbtn" id="pgC">Corrigir meus dados</button><button class="linkbtn" id="pgS">Sair</button></div>`;
    corpo.querySelector('#pgV').onclick = () => verificar(true);
    corpo.querySelector('#pgS').onclick = () => { clearInterval(timer); auth.signOut(); location.hash = ''; location.reload(); };
    corpo.querySelector('#pgC').onclick = () => { clearInterval(timer); telaCadastroCurso(); };
    corpo.querySelector('#pgI').onclick = async (e) => {
      const b = e.currentTarget; b.disabled = true; const t0 = b.textContent; b.textContent = 'Abrindo…';
      try { const vt = await import('./pages/vitrine.js'); const c = (await vt.carregarVitrine()).find((x) => x.link_compra); if (c) { location.href = vt.linkCheckout(c.link_compra, S.user?.email || '', S.profile?.nome); return; } toast('O pagamento ainda não está disponível. Fale com o administrador.'); } catch { toast('Não foi possível abrir o pagamento agora.'); }
      b.disabled = false; b.textContent = t0;
    };
  };
  const liberado = () => {
    clearInterval(timer);
    root.querySelector('#pgSteps').innerHTML = stepper(4, true);
    corpo.innerHTML = `<div style="font-size:46px;line-height:1;margin:0 0 8px">✓</div>
      <h2 style="margin:0 0 6px">Acesso liberado!</h2>
      <p style="margin:0 0 16px;line-height:1.55;font-size:15px">${nome ? nome + ', o' : 'O'} seu pagamento foi confirmado. Já pode começar a estudar.</p>
      <button class="btn" id="pgOk" style="width:100%;padding:14px;font-size:16px">Entrar no app</button>`;
    corpo.querySelector('#pgOk').onclick = () => { location.hash = ''; location.reload(); };
    functions.invoke('avisar-liberacao', {}).catch(() => {});
  };
  const verificar = async (manual) => {
    if (!root.querySelector('#pgCorpo')) { clearInterval(timer); return; }
    const b = corpo.querySelector('#pgV'); if (manual && b) { b.disabled = true; b.textContent = 'Verificando…'; }
    try {
      const n = MODO_DEMO ? 0 : Number(await db.rpc('verificar_minha_compra'));
      if (n > 0) return liberado();
      const pr = await db.select('profiles', { id: 'eq.' + S.user.id, select: 'status' }).catch(() => []);
      if (pr && pr[0] && pr[0].status && pr[0].status !== 'pendente') return liberado();
      if (manual) toast('Ainda não recebemos a confirmação. Pix e cartão costumam levar poucos minutos.');
    } catch { if (manual) toast('Não foi possível verificar agora. Tente de novo.'); }
    if (manual && b) { b.disabled = false; b.textContent = 'Já paguei, verificar agora'; }
  };
  espera(); verificar(false); timer = setInterval(() => verificar(false), 10000);
}

function telaAviso(titulo, texto, verificar = false, corrigir = false, cursos = false, liberar = '') {
  root.innerHTML = `<div class="login"><div class="card" style="text-align:center">
    <div class="login-logo"><img src="img/${tema() === 'dark' ? 'risk-logo-h' : 'risk-logo-h-claro'}.webp" alt="PROJETO R.I.S.K."></div>
    <h2>${esc(titulo)}</h2><p class="muted">${texto}</p>
    <div class="row" style="justify-content:center;margin-top:14px">${liberar ? `<button class="btn" id="avL">${esc(liberar)}</button>` : ''}${verificar ? `<button class="btn ${liberar ? 'sec' : ''}" id="avV">Verificar de novo</button>` : ''}${corrigir ? '<button class="btn sec" id="avC">Corrigir meus dados</button>' : ''}<button class="btn sec" id="avS">Sair</button></div></div></div>`;
  root.querySelector('#avS').onclick = () => { auth.signOut(); location.hash = ''; location.reload(); };
  const v = root.querySelector('#avV'); if (v) v.onclick = () => location.reload();
  const l = root.querySelector('#avL'); if (l) l.onclick = async () => {
    l.disabled = true; const t0 = l.textContent; l.textContent = 'Abrindo o pagamento…';
    try {
      const vt = await import('./pages/vitrine.js'); const lista = await vt.carregarVitrine(); const c = lista.find((x) => x.link_compra);
      if (c) { location.href = vt.linkCheckout(c.link_compra, S.user?.email || S.profile?.email || '', S.profile?.nome); return; }
      toast('O pagamento ainda não está disponível. Fale com o administrador.');
    } catch { toast('Não foi possível abrir o pagamento agora. Tente de novo.'); }
    l.disabled = false; l.textContent = t0;
  };
  const c = root.querySelector('#avC'); if (c) c.onclick = () => telaCadastroCurso();
}


// Primeiro acesso: o aluno escolhe o curso do edital dele e informa os dados para o administrador conferir.
function telaCadastroCurso() {
  const p = S.profile;
  root.innerHTML = `<div class="login"><div class="card" style="max-width:560px">
    <div class="login-logo"><img src="img/${tema() === 'dark' ? 'risk-logo-h' : 'risk-logo-h-claro'}.webp" alt="PROJETO R.I.S.K."></div>
    <h2 style="margin-bottom:4px">Complete o seu cadastro</h2>
    <p class="muted" style="margin-top:0">${p.status === 'aprovado' ? 'Falta pouco! Informe seus dados de contato para entrar. É por eles que avisamos sobre renovação e novidades.' : 'Escolha o curso do concurso que você vai fazer. Você só vai ver as matérias do seu edital. O administrador confere os dados e libera o acesso.'}</p>
    <form id="fc">
      ${p.curso && cursoInfo(p.curso) ? `<div class="campo"><label>Curso</label><div class="curso-op curso-fixo"><span><b>${esc(cursoInfo(p.curso).nome)}</b><small>Liberado pela sua compra</small></span></div><input type="hidden" name="curso" value="${esc(p.curso)}"></div>`
        : `<div class="campo"><label>Curso</label><div class="cursos-op">${CURSOS.map((c) => `<label class="curso-op"><input type="radio" name="curso" value="${c.id}" ${p.curso_solicitado === c.id ? 'checked' : ''} required><span><b>${esc(c.nome)}</b><small>${esc(c.edital)}</small></span></label>`).join('')}</div></div>`}
      <div class="campo"><label>E-mail de contato</label><input value="${esc(S.user.email || p.email || '')}" disabled style="width:100%"><small class="muted">É por este e-mail que o administrador avisa sobre renovação e novidades.</small></div>
      <div class="campo"><label>Nome completo</label><input name="nome" required style="width:100%" value="${esc(p.nome || S.user?.user_metadata?.nome || '')}"></div>
      <div class="row"><div class="campo" style="flex:1"><label>CPF</label><input name="cpf" inputmode="numeric" maxlength="14" placeholder="000.000.000-00" required style="width:100%" value="${esc(p.cpf || S.user?.user_metadata?.cpf || '')}"></div>
        <div class="campo" style="flex:1"><label>WhatsApp</label><input name="telefone" inputmode="tel" placeholder="(31) 90000-0000" required style="width:100%" value="${esc(p.telefone || S.user?.user_metadata?.telefone || '')}"></div></div>
      <div class="campo"><label>Cidade / UF</label><input name="cidade" placeholder="Pirapora/MG" required style="width:100%" value="${esc(p.cidade || '')}"></div>
      ${p.termos_aceitos_em ? '' : CHECK_TERMOS}
      <button class="btn" style="width:100%">${p.status === 'aprovado' ? 'Salvar e entrar' : 'Enviar para aprovação'}</button>
    </form>
    <div class="row" style="justify-content:center;margin-top:10px"><button class="btn sec mini" id="fcS">Sair</button></div></div></div>`;
  root.querySelector('#fcS').onclick = () => { auth.signOut(); location.hash = ''; location.reload(); };
  root.querySelector('#fc').onsubmit = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const cpf = String(f.cpf).replace(/\D/g, '');
    if (!cpfOk(cpf)) return toast('CPF inválido. Confira os 11 números.', 'erro');
    const b = e.target.querySelector('button'); b.disabled = true;
    try {
      const v = { nome: f.nome.trim(), cpf, telefone: f.telefone.trim(), cidade: f.cidade.trim(), curso_solicitado: f.curso, dados_ok_em: new Date().toISOString() };
      if (!p.termos_aceitos_em) Object.assign(v, { termos_aceitos_em: new Date().toISOString(), termos_versao: TERMOS_VERSAO });
      await db.update('profiles', { id: 'eq.' + S.user.id }, v);
      Object.assign(S.profile, v);
      toast(S.profile.status === 'aprovado' ? 'Dados salvos! Bons estudos.' : 'Cadastro enviado! Agora é só aguardar a aprovação.');
      location.reload();
    } catch (err) { toast(err.message, 'erro'); b.disabled = false; }
  };
}

const CHECK_TERMOS = `<label class="check" style="font-size:13.5px;margin:4px 0 12px;align-items:flex-start"><input type="checkbox" name="termos" required style="margin-top:3px"> <span>Li e aceito os <a href="termos.html" target="_blank" rel="noopener">Termos de Uso</a> e a <a href="privacidade.html" target="_blank" rel="noopener">Política de Privacidade</a>.</span></label>`;

// Quem já tinha conta antes dos Termos aceita uma única vez
function telaAceite() {
  root.innerHTML = `<div class="login"><div class="card" style="max-width:560px">
    <div class="login-logo"><img src="img/${tema() === 'dark' ? 'risk-logo-h' : 'risk-logo-h-claro'}.webp" alt="PROJETO R.I.S.K."></div>
    <h2 style="margin-bottom:4px">Atualizamos nossos termos</h2>
    <p class="muted" style="margin-top:0">Para continuar usando o PROJETO R.I.S.K., leia e aceite os Termos de Uso e a Política de Privacidade. Neles explicamos quais dados guardamos, para quê, por quanto tempo e como você pode baixar ou excluir os seus dados a qualquer momento (Perfil → Privacidade e dados).</p>
    <form id="fa">${CHECK_TERMOS}<button class="btn" style="width:100%">Aceitar e continuar</button></form>
    <div class="row" style="justify-content:center;margin-top:10px"><button class="btn sec mini" id="faS">Sair</button></div></div></div>`;
  root.querySelector('#faS').onclick = () => { auth.signOut(); location.hash = ''; location.reload(); };
  root.querySelector('#fa').onsubmit = async (e) => {
    e.preventDefault();
    const b = e.target.querySelector('button'); b.disabled = true;
    try { await db.update('profiles', { id: 'eq.' + S.user.id }, { termos_aceitos_em: new Date().toISOString(), termos_versao: TERMOS_VERSAO }); location.reload(); }
    catch (err) { toast(err.message, 'erro'); b.disabled = false; }
  };
}

function telaNovaSenha() {
  root.innerHTML = `<div class="login"><div class="card"><h2>Nova senha</h2><form id="f"><div class="campo"><label>Nova senha</label><input name="s" type="password" minlength="6" required style="width:100%"></div><button class="btn">Salvar</button></form></div></div>`;
  root.querySelector('#f').onsubmit = async (e) => {
    e.preventDefault();
    try { await auth.updatePassword(new FormData(e.target).get('s')); toast('Senha alterada.'); location.reload(); } catch (err) { toast(err.message, 'erro'); }
  };
}

iniciar();
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const tinha = !!navigator.serviceWorker.controller, abriu = Date.now();
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => r.update()).catch(() => {});
  // Saiu versão nova do site: recarrega sozinho uma vez (só logo ao abrir, para não atrapalhar quem já está estudando)
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!tinha || Date.now() - abriu > 20000 || sessionStorage.getItem('risk-sw-rec')) return;
    try { sessionStorage.setItem('risk-sw-rec', '1'); } catch {}
    location.reload();
  });
}
// Com o app já aberto, guarda no aparelho (sem abrir na memória) os textos das matérias do curso do aluno,
// para a leitura e as questões abrirem rápido depois. Não faz isso em conexão lenta ou com economia de dados ligada.
setTimeout(async () => {
  try {
    const cx = navigator.connection; if (cx && (cx.saveData || /(^|-)2g$/.test(cx.effectiveType || ''))) return;
    const sw = navigator.serviceWorker && (await navigator.serviceWorker.ready); if (!sw?.active) return;
    const { PROF_IDS } = await import('./leitura/prof/meta.js');
    const c = meuCurso(); const doCurso = c ? new Set(c.materias.map((m) => m.id)) : null;
    const ids = PROF_IDS.filter((id) => !doCurso || doCurso.has(id));
    sw.active.postMessage({ tipo: 'pre-carregar', urls: ids.map((id) => `js/leitura/prof/${id}.js`) });
  } catch {}
}, 8000);


// Abas do grupo: ficam logo abaixo do título da página (se a página não tiver título, ficam no topo).
let obsAbas = null;
function abasSobTitulo() {
  if (obsAbas) obsAbas.disconnect();
  const nav = document.querySelector('.abas-pg'), pg = document.getElementById('pagina');
  if (!nav || !pg) return;
  const topo = nav.nextSibling;
  const coloca = () => {
    const h1 = pg.querySelector('h1');
    const cab = h1 && (h1.closest('header, .crh-topo, .qb-cab, .sm-topo, .ct-cab, .dp-cab, .cr-cab, .in-topo') || (h1.parentElement === pg ? h1 : null));
    if (!cab || !pg.contains(cab)) { if (nav.parentElement === pg) pg.before(nav); return; }
    let alvo = cab;
    if (cab === h1 && cab.nextElementSibling?.matches('p.muted')) alvo = cab.nextElementSibling;
    if (alvo.nextElementSibling !== nav) alvo.after(nav);
  };
  coloca();
  obsAbas = new MutationObserver(() => { if (!nav.isConnected || nav.parentElement === pg || true) { obsAbas.disconnect(); coloca(); obsAbas.observe(pg, { childList: true, subtree: true }); } });
  obsAbas.observe(pg, { childList: true, subtree: true });
}
