// PDF do Caderno de erros de UMA matéria (a que o aluno filtrou): capa, "como usar", mapa dos erros,
// cada questão com gabarito comentado, exemplo e "como não errar mais", e um checklist final.
// Usa o mesmo motor vetorial dos PDFs de tópico e apostila (sem bibliotecas externas).
import { MOTOR_PDF as P } from './pdf-topico.js';
import { MATERIAS_TODAS } from './leitura/index.js';

const { quebrar, paginar, desenharLinhas, moldura, montaPdf, logoPdf, jpeg, faixaDe, escurecer, limpa, corta, espera, baixar, RES, COR, PW, PH, MX, LARG, TOPO, BASE } = P;
const L5 = 'ABCDE';
const VERDE = { bg: '#EAF6E6', barra: '#3E8E2F', titulo: '#2B6A1F' };
const VERM = { bg: '#FDEDEC', barra: '#C0392B', titulo: '#962D22' };
const AZUL = { bg: '#EAF2FB', barra: '#2F6FB0', titulo: '#1F4E80' };
const ROXO = { bg: '#F2EEFA', barra: '#7B5EA7', titulo: '#5B3F8A' };
const LARA = { bg: '#FFF4E5', barra: '#E08A1E', titulo: '#9A5A0B' };
const OURO = { bg: '#FFF8E1', barra: '#C8902A', titulo: '#8A6210' };
const CINZA = { bg: '#F4F4F2', barra: '#8A8F98', titulo: '#4A4F58' };

const limp = (s) => String(s ?? '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/\s+/g, ' ').trim();
const frases = (t) => String(t || '').split('\n').map(limp).filter(Boolean);
const pl = (n, a, b) => (n === 1 ? a : b);
const unico = (arr) => { const v = new Set(), o = []; for (const x of arr) { const k = x.toLowerCase().replace(/[^a-z0-9à-ú]/gi, ''); if (k && !v.has(k)) { v.add(k); o.push(x); } } return o; };

// ---------- peças de layout ----------
function par(L, ts, { tam = 24, recuo = 0, cx = null, antes = 0, depois = 8, marcador = '', keep = 0 } = {}) {
  const larg = LARG - recuo - (cx ? 56 : 0) - (marcador ? 34 : 0);
  const ls = quebrar(ts, larg, tam, COR.txt); if (!ls.length) return;
  if (antes) L.push({ h: antes, caixa: cx });
  ls.forEach((ln, i) => L.push({ h: Math.round(tam * 1.55), caixa: cx, recuo: recuo + (cx ? 32 : 0) + (marcador ? 34 : 0), segs: ln, tam, marcador: i === 0 ? marcador : '', keep: i === 0 ? keep : 0 }));
  if (depois) L.push({ h: depois, caixa: cx });
}
// quadro colorido com rótulo; itens: [{ts, marcador}]
function quadro(L, cx, rotulo, itens) {
  itens = itens.filter((i) => i && i.ts && i.ts.length); if (!itens.length) return;
  L.push({ h: 10 }, { h: 12, caixa: cx, keep: 3 });
  quebrar([{ t: rotulo.toUpperCase(), neg: true, cor: cx.titulo }], LARG - 56, 18).forEach((ln, k) => L.push({ h: 30, caixa: cx, segs: ln, tam: 18, recuo: 32, keep: k === 0 ? 2 : 0 }));
  itens.forEach((it, k) => par(L, it.ts, { tam: 22, cx, depois: 6, marcador: it.m || '', keep: k === 0 ? 1 : 0 }));
  L.push({ h: 10, caixa: cx }, { h: 8 });
}
const T = (t, o = {}) => ({ t, ...o });
const NEG = (t, cor) => ({ t, neg: true, cor });

// ---------- uma questão ----------
function questao(L, r, n, cor) {
  const q = r.q || {}, me = Array.isArray(q.alts);
  L.push({ h: 14 }, { h: 4, regua: true }, { h: 6 });
  par(L, [NEG(`Questão ${n}`, cor), T(`   ·   errada ${r.erros || 1}x`, { cor: COR.txt2 }), ...(r.ultAcerto ? [T('   ·   você acertou depois', { cor: '#2B6A1F' })] : [])], { tam: 21, depois: 6, keep: 2 });
  if (q.tx) par(L, [T(limp(q.tx), { ita: true, cor: COR.txt2 })], { tam: 21, depois: 6 });
  par(L, [T(limp(q.p), { neg: true })], { tam: 24, depois: 10, keep: 3 });
  if (me) {
    q.alts.forEach((t, k) => {
      const certa = k === q.r, minha = k === r.marcada && !certa;
      const cx = certa ? VERDE : minha ? VERM : null;
      const ts = [NEG(`${L5[k]})  `, certa ? VERDE.titulo : minha ? VERM.titulo : COR.txt), T(limp(t)), ...(certa ? [NEG('   GABARITO', VERDE.titulo)] : []), ...(minha ? [NEG('   SUA RESPOSTA', VERM.titulo)] : [])];
      if (cx) L.push({ h: 5, caixa: cx });
      par(L, ts, { tam: 22, cx, depois: 0 });
      if (cx) L.push({ h: 5, caixa: cx });
      L.push({ h: 4 });
    });
  } else {
    const g = q.c ? 'CERTO' : 'ERRADO', mc = r.marcadaCE;
    par(L, [...(mc === null || mc === undefined ? [] : [T('Você marcou '), NEG(mc ? 'CERTO' : 'ERRADO', VERM.titulo), T('   ·   ')]), T('Gabarito: '), NEG(g, VERDE.titulo)], { tam: 23, depois: 8, antes: 4 });
  }
  const resp = me ? `Letra ${L5[q.r]}` : q.c ? 'CERTO' : 'ERRADO';
  quadro(L, VERDE, `Gabarito: ${resp}`, [{ ts: [T(me ? 'A alternativa correta é a ' + L5[q.r] + '.' : q.c ? 'O item está certo: ele reproduz corretamente a regra.' : 'O item está errado: ele altera algum ponto da regra. Veja onde abaixo.')] }]);
  const n_ = r.n || [];
  const marcadaNota = me && r.marcada != null && r.marcada !== q.r ? limp(n_[r.marcada]) : '';
  if (marcadaNota) quadro(L, VERM, 'Por que a sua resposta estava errada', [{ ts: [T(marcadaNota)] }]);
  const x = frases(r.x);
  if (x.length) quadro(L, AZUL, 'Entenda a questão', x.map((t) => ({ ts: [T(t)] })));
  const v = (r.v || []).map(limp).filter(Boolean);
  if (v.length) quadro(L, CINZA, 'Passo a passo', v.map((t) => ({ ts: [T(t)], m: '•' })));
  const certaNota = me && n_[q.r] && limp(n_[q.r]) !== limp(r.x) ? limp(n_[q.r]) : '';
  if (certaNota) quadro(L, VERDE, 'Por que o gabarito está certo', [{ ts: [T(certaNota)] }]);
  if (r.pgq) quadro(L, ROXO, 'A pegadinha desta questão', frases(r.pgq).map((t) => ({ ts: [T(t)] })));
  if (r.ex) quadro(L, LARA, 'Exemplo prático para fixar', frases(r.ex).map((t) => ({ ts: [T(t)] })));
  const b = (r.b || []).map(limp).filter(Boolean);
  if (b.length) quadro(L, OURO, 'Para não errar mais', b.map((t) => ({ ts: [T(t)], m: '•' })));
  if (!x.length && !v.length && !r.pgq && !b.length && !certaNota && !marcadaNota) quadro(L, CINZA, 'Sem comentário detalhado', [{ ts: [T('Esta questão ainda não tem explicação completa no app. Releia o tópico indicado abaixo, escreva a regra com suas palavras e refaça a questão em 24 horas.')] }]);
  const rodape = [r.f ? `Fonte: ${limp(r.f)}` : '', r.assunto ? `Reler: ${limp(r.assunto)}` : ''].filter(Boolean).join('   ·   ');
  if (rodape) par(L, [T(rodape, { ita: true, cor: COR.txt2 })], { tam: 19, depois: 6 });
}

// ---------- capa (imagem em alta resolução) ----------
async function capaJpg(mat, info, logo) {
  const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH; const c = cv.getContext('2d');
  const FAM = "'IBM Plex Sans','Segoe UI',Arial,sans-serif", cor = mat.cor || COR.ouro;
  c.fillStyle = '#12151f'; c.fillRect(0, 0, PW, PH);
  const g = c.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, 'rgba(255,255,255,0.05)'); g.addColorStop(1, 'rgba(0,0,0,0.25)'); c.fillStyle = g; c.fillRect(0, 0, PW, PH);
  c.fillStyle = '#C0392B'; c.fillRect(0, 0, 36, PH);
  c.fillStyle = cor; c.fillRect(36, 0, 12, PH);
  // logo em caixa clara
  const lw = 200, lh = lw * logo.h / logo.w; c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(120, 110, lw + 40, lh + 40, 18); c.fill();
  const im = new Image(); im.src = 'img/logo-claro.webp'; try { await im.decode(); c.drawImage(im, 140, 130, lw, lh); } catch { /* sem logo */ }
  c.fillStyle = '#E9C46A'; c.font = `700 26px ${FAM}`; c.textBaseline = 'alphabetic'; c.fillText('PROJETO R.I.S.K.', 120 + lw + 80, 160);
  c.fillStyle = '#C9CED8'; c.font = `400 24px ${FAM}`; c.fillText('Revisão estratégica de questões', 120 + lw + 80, 198);
  // título
  c.fillStyle = '#ffffff'; c.font = `800 128px ${FAM}`; c.fillText('CADERNO', 120, 760); c.fillText('DE ERROS', 120, 900);
  c.fillStyle = '#C0392B'; c.fillRect(120, 940, 220, 10);
  // matéria
  c.fillStyle = cor === '#6B6458' ? '#E9C46A' : cor; c.font = `800 72px ${FAM}`;
  const nome = mat.nome.toUpperCase(); const palavras = nome.split(' '); const linhas = []; let at = '';
  for (const p of palavras) { const t = at ? at + ' ' + p : p; if (c.measureText(t).width > PW - 240 && at) { linhas.push(at); at = p; } else at = t; }
  if (at) linhas.push(at);
  linhas.slice(0, 3).forEach((t, k) => c.fillText(t, 120, 1040 + k * 86));
  // números
  const y0 = 1040 + Math.min(3, linhas.length) * 86 + 40;
  c.fillStyle = '#E6E8EE'; c.font = `500 30px ${FAM}`;
  [`${info.nq} ${info.nq === 1 ? 'questão' : 'questões'} para revisar`, `${info.na} ${info.na === 1 ? 'assunto' : 'assuntos'}`, info.data].forEach((t, k) => c.fillText(t, 120, y0 + k * 46));
  // rodapé
  c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(120, PH - 220, PW - 240, 2);
  c.fillStyle = '#E9C46A'; c.font = `700 30px ${FAM}`; c.fillText('Estude o erro, não só a resposta.', 120, PH - 160);
  c.fillStyle = '#C9CED8'; c.font = `400 24px ${FAM}`; c.fillText('Gabarito comentado · exemplos · como não errar mais', 120, PH - 116);
  return { jpg: await jpeg(cv, 0.92), w: PW, h: PH };
}

// ---------- documento ----------
export async function gerarPdfCaderno(matId, regs, aviso = () => {}) {
  const mat = MATERIAS_TODAS.find((m) => m.id === matId) || { id: matId, nome: matId || 'Sem matéria', cor: COR.ouro, ico: '📘' };
  const cor = mat.cor || COR.ouro;
  const autos = regs.filter((r) => r.auto && r.q), manuais = regs.filter((r) => !r.auto);
  aviso('Organizando as questões…');
  const porAss = new Map();
  for (const r of autos) { const k = (r.assunto || 'Sem assunto').trim(); if (!porAss.has(k)) porAss.set(k, []); porAss.get(k).push(r); }
  const assuntos = [...porAss.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], 'pt-BR'));
  const data = new Date().toLocaleDateString('pt-BR');
  const totErros = autos.reduce((s, r) => s + (r.erros || 1), 0);
  const L = [];

  // 1) como usar + mapa dos erros
  L.push(faixaDe('Como usar este caderno', null, '#2b2f3a'), { h: 12 });
  par(L, [T('Este caderno reúne as questões de '), NEG(mat.nome, cor), T(' que você errou. Cada questão traz o gabarito, a explicação, a pegadinha e o que fazer para não errar de novo. Estude em quatro passos:')], { tam: 24, depois: 10 });
  [['1. Tente de novo, sem olhar.', 'Leia o enunciado e responda de cabeça antes de ver o gabarito.'], ['2. Entenda o motivo.', 'Leia "Entenda a questão" e "Por que a sua resposta estava errada". Errar por não saber é diferente de errar por pegadinha.'], ['3. Anote a regra com suas palavras.', 'Se você não consegue explicar a regra em uma frase, ainda não aprendeu.'], ['4. Refaça depois.', 'Volte à questão em 24 horas, em 7 dias e em 30 dias. Marque no app como "Revisado" quando dominar.']].forEach(([a, b]) => par(L, [NEG(a + ' ', cor), T(b)], { tam: 23, recuo: 0, depois: 8 }));
  quadro(L, AZUL, 'Como ler as cores', [
    { ts: [NEG('Verde: ', VERDE.titulo), T('gabarito e o que está certo.')] }, { ts: [NEG('Vermelho: ', VERM.titulo), T('a sua resposta errada.')] }, { ts: [NEG('Azul: ', AZUL.titulo), T('a explicação da questão.')] },
    { ts: [NEG('Roxo: ', ROXO.titulo), T('a pegadinha que derrubou você.')] }, { ts: [NEG('Laranja: ', LARA.titulo), T('exemplo prático para fixar.')] }, { ts: [NEG('Dourado: ', OURO.titulo), T('o que fazer para não errar mais.')] },
  ]);
  L.push({ h: 8 }, faixaDe('Mapa dos seus erros', null, cor), { h: 10 });
  par(L, [T(`${autos.length} ${pl(autos.length, 'questão', 'questões')} em ${assuntos.length} ${pl(assuntos.length, 'assunto', 'assuntos')}, com ${totErros} ${pl(totErros, 'erro', 'erros')} no total. Comece pelos assuntos do topo da lista: é onde você mais errou.`)], { tam: 23, depois: 10 });
  assuntos.forEach(([a, rs], i) => {
    const e = rs.reduce((s, r) => s + (r.erros || 1), 0);
    par(L, [NEG(`${String(i + 1).padStart(2, '0')}  `, cor), T(a), T(`   ${rs.length} questão${rs.length === 1 ? '' : 'ões'} · ${e} erro${e === 1 ? '' : 's'}`, { cor: COR.txt2 })], { tam: 22, depois: 4 });
    L.push({ h: 2, regua2: true });
  });

  // 2) questões por assunto
  const gab = [];
  let n = 0;
  for (let i = 0; i < assuntos.length; i++) {
    const [a, rs] = assuntos[i];
    if (i % 2 === 0) { aviso(`Montando o assunto ${i + 1} de ${assuntos.length}…`); await espera(); }
    L.push({ quebra: true, h: 0 }, { ...faixaDe(a, i + 1, cor), marca: i });
    rs.sort((x, y) => (y.erros || 1) - (x.erros || 1));
    for (const r of rs) {
      n++; questao(L, r, n, cor);
      const q = r.q; gab.push([n, Array.isArray(q.alts) ? L5[q.r] : q.c ? 'C' : 'E']);
    }
    const bz = unico(rs.flatMap((r) => (r.b || []).map(limp)).filter(Boolean)).slice(0, 8);
    if (bz.length && rs.length > 1) quadro(L, OURO, `Resumo do assunto: ${a}`, bz.map((t) => ({ ts: [T(t)], m: '•' })));
  }

  // 3) anotações próprias (registros manuais) da matéria
  if (manuais.length) {
    L.push({ quebra: true, h: 0 }, faixaDe('Suas anotações', null, '#2E6B22'), { h: 10 });
    for (const r of manuais) {
      par(L, [NEG(limp(r.assunto || 'Sem título'), cor)], { tam: 24, depois: 4, keep: 2 });
      [['saber', 'O que preciso saber', AZUL], ['caso', 'Caso concreto', LARA], ['peg', 'Pegadinha', ROXO], ['juris', 'Jurisprudência', ROXO], ['banca', 'Como a banca cobra', OURO]].forEach(([k, t, cx]) => { if (r[k]) quadro(L, cx, t, frases(r[k]).map((s) => ({ ts: [T(s)] }))); });
    }
  }

  // 4) checklist final
  L.push({ quebra: true, h: 0 }, faixaDe('Checklist para não errar mais', null, '#2b2f3a'), { h: 12 });
  const todosB = unico(autos.flatMap((r) => (r.b || []).map(limp)).filter(Boolean)).slice(0, 30);
  if (todosB.length) { par(L, [T('Os pontos que mais apareceram nas suas questões. Marque cada um quando conseguir explicá-lo sem olhar:')], { tam: 22, depois: 8 }); todosB.forEach((t) => par(L, [T(t)], { tam: 22, marcador: '[ ]', depois: 4 })); L.push({ h: 8 }); }
  quadro(L, OURO, 'Regras de ouro para as próximas provas', [
    { ts: [T('Leia a pergunta duas vezes: muita gente erra porque responde ao que não foi perguntado.')], m: '•' },
    { ts: [T('Desconfie de "sempre", "nunca", "somente" e "todos": são as palavras favoritas das pegadinhas.')], m: '•' },
    { ts: [T('Conferiu um número (prazo, idade, percentual)? Releia: a banca troca um número por outro parecido.')], m: '•' },
    { ts: [T('Em Certo ou Errado, procure a palavra que muda o sentido da regra, e não o assunto geral.')], m: '•' },
    { ts: [T('Quando errar, não pare no gabarito: escreva a regra e o motivo do seu erro.')], m: '•' },
  ]);
  par(L, [NEG('Gabarito rápido', cor)], { tam: 24, antes: 10, depois: 6, keep: 3 });
  for (let i = 0; i < gab.length; i += 8) par(L, gab.slice(i, i + 8).flatMap(([k, g]) => [T(`${k}-`, { cor: COR.txt2 }), NEG(`${g}      `, VERDE.titulo)]), { tam: 22, depois: 4 });

  // páginas
  aviso('Montando as páginas…');
  const logo = await logoPdf(), pags = paginar(L, TOPO), total = pags.length, paginas = [];
  const rotuloAss = assuntos.map(([a]) => a);
  let atual = 'Como usar este caderno';
  for (let i = 0; i < pags.length; i++) {
    if (i % 5 === 0) { aviso(`Montando página ${i + 1} de ${total}…`); await espera(); }
    for (const ln of pags[i]) if (ln.marca != null) atual = rotuloAss[ln.marca];
    const pg = new P.Pagina(); desenharLinhas(pg, pags[i]);
    moldura(pg, i + 1, total, { materia: `Caderno de erros · ${mat.nome}`, secao: 'PROJETO R.I.S.K.', rodape: atual }, logo);
    paginas.push(pg);
  }
  const capa = await capaJpg(mat, { nq: autos.length + manuais.length, na: assuntos.length, data }, logo);
  aviso('Salvando…');
  const nome = `CADERNO DE ERROS - ${mat.nome}`.replace(/[\\/:*?"<>|]+/g, '').slice(0, 120) + '.pdf';
  return { blob: await montaPdf(capa, logo, paginas), nome, paginas: total + 1 };
}
export async function baixarPdfCaderno(matId, regs, aviso) { baixar(await gerarPdfCaderno(matId, regs, aviso)); }
