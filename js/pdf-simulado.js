// PDF do Simulado Semanal (padrão R.I.S.K.): capa com a descrição do conteúdo, instruções, questões, folha de respostas,
// gabarito, controle de desempenho por bloco e gabarito comentado. Mesmo motor vetorial dos demais PDFs do app.
import { MOTOR_PDF as P } from './pdf-topico.js';
import { S } from './state.js';
import { descricao, fmtTempo, rotuloGab, LETRAS } from './simulado-sem.js';

const { quebrar, paginar, desenharLinhas, montaPdf, jpeg, limpa, corta, espera, baixar, faixaDe, COR, PW, PH, MX, LARG, TOPO, BASE, Pagina } = P;
const NAVY = '#0e1117', OURO = '#d6a83d', CINZA = '#f1f2f4', LINHA = '#d9dce1', VERDE = '#1f8a3b';
const CX = {
  verde: { bg: '#EAF6E6', barra: '#3E8E2F', titulo: '#2B6A1F' }, azul: { bg: '#EAF2FB', barra: '#2F6FB0', titulo: '#1F4E80' },
  roxo: { bg: '#F2EEFA', barra: '#7B5EA7', titulo: '#5B3F8A' }, lara: { bg: '#FFF4E5', barra: '#E08A1E', titulo: '#9A5A0B' },
  ouro: { bg: '#FFF8E1', barra: '#C8902A', titulo: '#8A6210' }, cinza: { bg: '#F4F4F2', barra: '#8A8F98', titulo: '#4A4F58' },
};
const limp = (s) => String(s ?? '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/<[^>]+>/g, ' ').replace(/[ \t]+/g, ' ').trim();
const paras = (s) => String(s ?? '').split(/¶|\n+/).map(limp).filter((t) => t && !/^!\[.*\]\(.*\)$/.test(t));
const T = (t, o = {}) => ({ t, ...o });
const NEG = (t, cor) => ({ t, neg: true, cor });
const pl = (n, a, b) => (n === 1 ? a : b);

// ---------- peças de layout (fluxo contínuo) ----------
function par(L, ts, { tam = 23, recuo = 0, cx = null, antes = 0, depois = 8, keep = 0 } = {}) {
  const larg = LARG - recuo - (cx ? 56 : 0);
  const ls = quebrar(ts, larg, tam, COR.txt); if (!ls.length) return;
  if (antes) L.push({ h: antes, caixa: cx });
  ls.forEach((ln, i) => L.push({ h: Math.round(tam * 1.5), caixa: cx, recuo: recuo + (cx ? 32 : 0), segs: ln, tam, keep: i === 0 ? keep : 0 }));
  if (depois) L.push({ h: depois, caixa: cx });
}
function quadro(L, cx, rotulo, itens) {
  itens = itens.filter((t) => t && t.length); if (!itens.length) return;
  L.push({ h: 8 }, { h: 10, caixa: cx, keep: 3 });
  L.push({ h: 28, caixa: cx, segs: quebrar([NEG(rotulo.toUpperCase(), cx.titulo)], LARG - 56, 18)[0] || [], tam: 18, recuo: 32, keep: 2 });
  itens.forEach((ts, k) => par(L, ts, { tam: 21, cx, depois: 5, keep: k === 0 ? 1 : 0 }));
  L.push({ h: 8, caixa: cx }, { h: 6 });
}

// ---------- cabeçalho e rodapé (faixa escura com a logo nova) ----------
function moldura(pg, p, total, info, logo) {
  pg.ret(0, 0, PW, 150, NAVY); pg.ret(0, 150, PW, 6, OURO);
  { const nm = limpa(S.profile?.nome || S.user?.email || ''); if (nm) pg.texto(corta('ALUNO: ' + nm.toUpperCase(), LARG - 20, 15, true), PW - MX, 134, 15, { neg: true, cor: '#E9C46A', alinha: 'right' }); }
  const lh = 96, lw = (logo.w / logo.h) * lh; pg.imagem('Lg', MX, 27, lw, lh);
  pg.texto(corta(info.titulo, LARG - lw - 40, 24, true), PW - MX, 70, 24, { neg: true, cor: '#ffffff', alinha: 'right' });
  pg.texto(corta(info.sub, LARG - lw - 40, 19, false), PW - MX, 104, 19, { cor: '#9aa3b2', alinha: 'right' });
  pg.ret(MX, BASE + 40, LARG, 2, LINHA);
  pg.texto(corta(info.rodape, LARG - 260, 18, true), MX, BASE + 76, 18, { neg: true, cor: '#4a4f58' });
  pg.texto(`PÁGINA ${p} DE ${total}`, PW - MX, BASE + 76, 18, { neg: true, cor: '#4a4f58', alinha: 'right' });
}
async function logoEscuro() {
  const im = new Image(); im.src = 'img/risk-logo.png'; await im.decode();
  const cv = document.createElement('canvas'); cv.width = im.naturalWidth * 2; cv.height = im.naturalHeight * 2; const c = cv.getContext('2d');
  c.fillStyle = NAVY; c.fillRect(0, 0, cv.width, cv.height); c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, 0, cv.width, cv.height);
  return { jpg: await jpeg(cv, 0.95), w: cv.width, h: cv.height };
}

// ---------- capa vetorial ----------
function bloco(pg, x, y, w, titulo, itens, tam = 18) {
  pg.ret(x, y, w, 40, CINZA); pg.ret(x, y, 6, 40, OURO);
  pg.texto(titulo.toUpperCase(), x + 22, y + 27, 17, { neg: true, cor: NAVY });
  y += 56;
  for (const ts of itens) {
    const ls = quebrar(ts, w - 40, tam, COR.txt);
    ls.forEach((ln, i) => { if (i === 0) pg.texto('•', x + 8, y + tam, tam, { neg: true, cor: OURO }); for (const s of ln) pg.texto(s.t, x + 28 + s.x, y + tam, tam, { neg: s.neg, ita: s.ita, cor: s.cor }); y += Math.round(tam * 1.5); });
    y += 5;
  }
  return y + 6;
}
function capa(pg, sim, logo) {
  const d = descricao(sim), um = sim.blocos.length === 1 || new Set(sim.itens.map((i) => i.mid)).size === 1;
  const mats = [...new Set(sim.itens.map((i) => i.mnome))];
  pg.ret(0, 0, PW, 330, NAVY); pg.ret(0, 330, PW, 10, OURO);
  const lh = 130, lw = (logo.w / logo.h) * lh; pg.imagem('Lg', MX, 100, lw, lh);
  const xt = MX + lw + 50;
  pg.texto('PROJETO R.I.S.K.', xt, 150, 42, { neg: true, cor: '#ffffff' });
  pg.texto('SIMULADOS PARA CONCURSOS PÚBLICOS', xt, 192, 21, { neg: true, cor: OURO });
  pg.texto('Simulado gerado a partir do Banco de Questões', xt, 232, 18, { cor: '#c9ced8' });
  pg.texto('Material independente de estudo · Não é prova oficial', xt, 262, 17, { cor: '#9aa3b2' });
  pg.texto(`SIMULADO SEMANAL Nº ${sim.semana}/${sim.ano}`, PW - MX, 392, 24, { neg: true, cor: '#5a606b', alinha: 'right' });
  // título
  const grande = um ? mats[0].toUpperCase() : 'SIMULADO SEMANAL';
  let tam = 84; while (tam > 40 && P.largura(limpa(grande), tam, true) > LARG) tam -= 4;
  pg.texto(grande, PW / 2, 470, tam, { neg: true, cor: NAVY, alinha: 'center' });
  const sub = um ? `${sim.n} QUESTÕES · ${sim.blocos.length} ${pl(sim.blocos.length, 'ASSUNTO', 'ASSUNTOS')}` : `${sim.n} QUESTÕES · ${mats.length} MATÉRIAS`;
  pg.texto(sub, PW / 2, 524, 30, { neg: true, cor: '#5a606b', alinha: 'center' });
  pg.ret(PW / 2 - 70, 548, 140, 6, OURO);
  // quadro do candidato
  const y0 = 585;
  pg.borda(MX, y0, LARG, 126, NAVY, 3);
  pg.texto('NOME DO CANDIDATO', MX + 20, y0 + 32, 16, { neg: true }); pg.ret(MX + 20, y0 + 62, 560, 2, '#333');
  pg.texto('DATA', MX + 640, y0 + 32, 16, { neg: true }); pg.ret(MX + 640, y0 + 62, 150, 2, '#333');
  pg.texto('ACERTOS', MX + 830, y0 + 32, 16, { neg: true }); pg.ret(MX + 830, y0 + 62, 180, 2, '#333');
  pg.texto('INÍCIO: ____ h ____ min', MX + 20, y0 + 104, 17, { neg: true }); pg.texto('TÉRMINO: ____ h ____ min', MX + 300, y0 + 104, 17, { neg: true });
  pg.texto(`NOTA (acertos ÷ ${sim.n}): ______ %`, MX + 640, y0 + 104, 17, { neg: true });
  // duas colunas
  const cw = (LARG - 36) / 2, xe = MX, xd = MX + cw + 36; let ye = 745, yd = 745;
  const nq = sim.n, alts = d.f.me && !d.f.ce ? 'As questões têm 5 (cinco) opções (A, B, C, D e E) e somente uma delas está correta.' : d.f.ce && !d.f.me ? 'Cada item deve ser julgado como CERTO (C) ou ERRADO (E).' : 'As questões são de múltipla escolha (A a E, uma só correta) ou de julgamento Certo/Errado, conforme indicado em cada uma.';
  ye = bloco(pg, xe, ye, cw, 'Sua prova', [[T('Este caderno contém '), NEG(`${nq} ${pl(nq, 'questão', 'questões')}`), T(' geradas do Banco de Questões R.I.S.K. Ao final você encontra a '), NEG('folha de respostas'), T(', o gabarito e os comentários.')], [T(alts)]]);
  ye = bloco(pg, xe, ye, cw, 'Tempo e regras', [[T('Tempo sugerido: '), NEG(fmtTempo(sim.tempo)), T(' (cerca de 3,4 min por questão). Anote o início e o término no quadro acima.')], [T('Não consulte livros, leis, anotações ou a internet, e não olhe o gabarito antes de terminar.')]]);
  const ban = d.bancas.slice(0, 4).map(([b, n]) => `${b} (${n})`).join(', ');
  yd = bloco(pg, xd, yd, cw, 'Informações gerais', [
    [T('Simulado '), NEG('gerado automaticamente'), T(' pelo app do Projeto R.I.S.K., sorteando questões do banco de acordo com as matérias escolhidas.')],
    [T('Origem das questões: '), NEG(ban || 'Banco R.I.S.K.'), T('. Material de estudo, sem vínculo com bancas ou órgãos.')],
    [T('Marque a folha de respostas com caneta azul ou preta, ou lance as letras depois no '), NEG('gabarito interativo'), T(' do app: as questões entram na sua meta diária e no total.')],
    [T('Leia os comentários de '), NEG('todas'), T(' as questões, inclusive das que acertou.')],
    [NEG('Boa prova!')],
  ]);
  // conteúdo
  let yc = Math.max(ye, yd) + 10; const alturaMax = PH - 170;
  const itens = [];
  for (const b of sim.blocos) {
    const ass = [...new Set(sim.itens.filter((it) => it.bloco === sim.blocos.indexOf(b)).map((it) => it.atitulo))];
    const lista = ass.slice(0, 5).join(' • ') + (ass.length > 5 ? ` • e mais ${ass.length - 5}` : '');
    itens.push({ t: `${b.nome} – ${b.ate - b.de + 1} ${pl(b.ate - b.de + 1, 'QUESTÃO', 'QUESTÕES')} (${b.de} a ${b.ate})`, d: um ? '' : lista });
  }
  const linhas = [];
  linhas.push(...[NEG('CONTEÚDO DESTE CADERNO')].map((s) => ({ ts: [s], tam: 19, depois: 6 })));
  for (const it of itens.slice(0, 7)) { linhas.push({ ts: [NEG(it.t.toUpperCase(), NAVY)], tam: 17, depois: 2 }); if (it.d && itens.length <= 3) quebrar([T(it.d)], LARG - 60, 17, COR.txt).slice(0, 2).forEach((ln) => linhas.push({ ln, tam: 17, depois: 0 })); }
  if (itens.length > 7) linhas.push({ ts: [T(`… e mais ${itens.length - 7} ${pl(itens.length - 7, 'bloco', 'blocos')}`, { ita: true })], tam: 17, depois: 2 });
  if (d.formatos.length) { linhas.push({ ts: [NEG('FORMATOS DAS QUESTÕES', NAVY)], tam: 17, depois: 2, antes: 8 }); quebrar([T(d.formatos.join(' • '))], LARG - 60, 17, COR.txt).forEach((ln) => linhas.push({ ln, tam: 17 })); }
  let alt = 60; for (const l of linhas) alt += Math.round(l.tam * 1.5) + (l.depois || 0) + (l.antes || 0);
  yc = Math.max(yc + 10, 0); if (yc + alt > PH - 125) yc = PH - 125 - alt;
  pg.ret(MX, yc, LARG, alt, '#f6f7f9'); pg.borda(MX, yc, LARG, alt, LINHA, 2);
  let y = yc + 22;
  for (const l of linhas) {
    y += (l.antes || 0) + Math.round(l.tam * 1.15);
    if (l.ts) l.ts.forEach((s) => pg.texto(s.t, MX + 24, y, l.tam, { neg: s.neg, ita: s.ita, cor: s.cor })); else for (const s of l.ln) pg.texto(s.t, MX + 24 + s.x, y, l.tam, { neg: s.neg, ita: s.ita, cor: s.cor });
    y += Math.round(l.tam * 0.35) + (l.depois || 0);
  }
  // rodapé escuro
  pg.ret(0, PH - 110, PW, 110, NAVY); pg.ret(0, PH - 110, PW, 5, OURO);
  pg.texto('PROJETO R.I.S.K.', PW / 2, PH - 62, 30, { neg: true, cor: '#ffffff', alinha: 'center' });
  pg.texto('Simulado de estudo gerado pelo app. Material independente, sem vínculo com bancas ou órgãos de concurso.', PW / 2, PH - 28, 16, { cor: '#9aa3b2', alinha: 'center' });
}

// ---------- questões ----------
function questao(L, it, n) {
  const q = it.q, me = !!q.alts;
  L.push({ h: 16 }, { h: 3, regua2: true }, { h: 8 });
  par(L, [NEG(String(n).padStart(2, '0'), NAVY), T('   ' + it.mnome + ' · ' + it.atitulo, { cor: COR.txt2 })], { tam: 19, depois: 6, keep: 3 });
  for (const t of paras(q.tx)) par(L, [T(t, { ita: true, cor: '#3a3f48' })], { tam: 21, depois: 5 });
  const ps = paras(q.p);
  ps.forEach((t, i) => par(L, [T(t, { neg: i === ps.length - 1 && ps.length > 1 ? false : false })], { tam: 23, depois: 5, keep: i === 0 ? 2 : 0 }));
  if (me) q.alts.forEach((t, k) => par(L, [NEG(`(${LETRAS[k]})  `, NAVY), T(limp(t))], { tam: 22, depois: 3, recuo: 0 }));
  else par(L, [NEG('(C)  ', NAVY), T('Certo        '), NEG('(E)  ', NAVY), T('Errado')], { tam: 22, depois: 3 });
}

// ---------- folha de respostas, gabarito e controle ----------
function folha(pg, sim) {
  pg.texto('Folha de respostas', MX, 250, 44, { neg: true, cor: NAVY });
  const ls = quebrar([T('Transcreva aqui as suas respostas, preenchendo completamente o círculo da opção escolhida. Só confira o gabarito depois de terminar.')], LARG, 21, COR.txt);
  ls.forEach((ln, i) => ln.forEach((s) => pg.texto(s.t, MX + s.x, 292 + i * 32, 21, { cor: COR.txt2 })));
  const n = sim.n, cols = n > 40 ? 3 : n > 20 ? 2 : 1, rows = Math.ceil(n / cols), cw = LARG / cols, rh = Math.min(62, Math.floor(1100 / rows));
  for (let i = 0; i < n; i++) {
    const c = Math.floor(i / rows), r = i % rows, x = MX + c * cw, y = 400 + r * rh;
    pg.texto(String(i + 1).padStart(2, '0'), x + 44, y + 11, 24, { neg: true, cor: NAVY, alinha: 'right' });
    const letras = sim.itens[i].q.alts ? LETRAS.split('') : ['C', 'E'];
    letras.forEach((l, k) => { const cx = x + 90 + k * 52; pg.circ(cx, y, 20, '#4a4f58', 2); pg.texto(l, cx, y + 7, 17, { cor: '#4a4f58', alinha: 'center' }); });
  }
}
function tabela(pg, x, y, w, cab, linhas, larguras, { zebra = true, h = 46, destaque = -1, cores = {} } = {}) {
  const tot = larguras.reduce((s, v) => s + v, 0), cw = larguras.map((v) => (v / tot) * w);
  pg.ret(x, y, w, h, NAVY);
  let xx = x; cab.forEach((t, k) => { pg.texto(t, xx + cw[k] / 2, y + h / 2 + 6, 16, { neg: true, cor: '#ffffff', alinha: 'center' }); xx += cw[k]; });
  linhas.forEach((ln, i) => {
    const yy = y + h * (i + 1);
    pg.ret(x, yy, w, h, i === destaque ? '#fdf3d8' : zebra && i % 2 ? '#f1f2f4' : '#ffffff'); pg.borda(x, yy, w, h, LINHA, 1);
    let x2 = x; ln.forEach((t, k) => { const c = cores[k]; pg.texto(String(t), k === 0 && larguras.length === 5 && cab[0] === 'BLOCO' ? x2 + 14 : x2 + cw[k] / 2, yy + h / 2 + 7, 19, { neg: c || i === destaque, cor: c || COR.txt, alinha: k === 0 && cab[0] === 'BLOCO' ? 'left' : 'center' }); x2 += cw[k]; });
  });
  return y + h * (linhas.length + 1);
}
function gabarito(pg, sim) {
  pg.texto('Gabarito', MX, 250, 44, { neg: true, cor: NAVY });
  const n = sim.n, G = 5, rows = Math.ceil(n / G), cw = LARG / G, h = 46;
  let y = 290;
  pg.ret(MX, y, LARG, h, NAVY);
  for (let g = 0; g < G; g++) { pg.texto('Nº', MX + g * cw + cw * 0.25, y + 30, 16, { neg: true, cor: '#fff', alinha: 'center' }); pg.texto('RESP.', MX + g * cw + cw * 0.75, y + 30, 16, { neg: true, cor: '#fff', alinha: 'center' }); }
  for (let r = 0; r < rows; r++) {
    const yy = y + h * (r + 1); pg.ret(MX, yy, LARG, h, r % 2 ? '#f1f2f4' : '#ffffff'); pg.borda(MX, yy, LARG, h, LINHA, 1);
    for (let g = 0; g < G; g++) { const i = g * rows + r; if (i >= n) continue; pg.texto(String(i + 1).padStart(2, '0'), MX + g * cw + cw * 0.25, yy + 31, 20, { alinha: 'center' }); pg.texto(rotuloGab(sim.itens[i]), MX + g * cw + cw * 0.75, yy + 31, 22, { neg: true, cor: VERDE, alinha: 'center' }); }
  }
  y += h * (rows + 1) + 70;
  pg.texto('Controle de desempenho por bloco', MX, y, 32, { neg: true, cor: NAVY }); y += 28;
  const linhas = sim.blocos.map((b) => [corta(b.nome, 520, 19, false), `${b.de} a ${b.ate}`, b.ate - b.de + 1, '', '']);
  linhas.push(['TOTAL', `1 a ${n}`, n, '', '']);
  tabela(pg, MX, y, LARG, ['BLOCO', 'QUESTÕES', 'TOTAL', 'ACERTOS', '%'], linhas, [46, 14, 10, 15, 15], { zebra: false, destaque: linhas.length - 1 });
}

// ---------- gabarito comentado ----------
const lista = (v) => (Array.isArray(v) ? v : String(v || '').split('||')).map(limp).filter(Boolean);
function comentario(L, it, n) {
  const q = it.q, me = !!q.alts, g = me ? `(${LETRAS[q.r]}) ${limp(q.alts[q.r])}` : q.c ? 'CERTO' : 'ERRADO';
  L.push({ h: 14 }, { h: 4, regua: true }, { h: 6 });
  par(L, [NEG(`QUESTÃO ${n}`, NAVY), T('   ' + it.atitulo, { cor: COR.txt2 }), NEG(`      GABARITO: ${rotuloGab(it)}`, VERDE)], { tam: 21, depois: 6, keep: 3 });
  quadro(L, CX.verde, `Resposta: ${rotuloGab(it)}`, [[T(g)]]);
  const prof = /^letra [A-E]\.?$/i.test(String(q.prof || '').trim()) ? '' : q.prof;
  const x = paras(prof).concat(paras(q.x || (!prof ? q.e : '') || ''));
  quadro(L, CX.azul, 'Entenda a questão', x.slice(0, 4).map((t) => [T(t)]));
  quadro(L, CX.cinza, 'Passo a passo', lista(q.v).map((t) => [T('• ' + t)]));
  if (me && Array.isArray(q.n) && q.n.some((t) => limp(t))) quadro(L, CX.cinza, 'Análise das alternativas', q.alts.map((_, k) => (limp(q.n[k]) ? [NEG(`${LETRAS[k]}) `, k === q.r ? CX.verde.titulo : COR.txt), T(limp(q.n[k]))] : null)));
  quadro(L, CX.roxo, 'A pegadinha', paras(q.pg).map((t) => [T(t)]));
  quadro(L, CX.lara, 'Exemplo prático', paras(String(q.ex || '').replace(/^caso\s*:\s*/i, '')).map((t) => [T(t)]));
  quadro(L, CX.ouro, 'Para não errar mais', lista(q.b).map((t) => [T('• ' + t)]));
  if (!x.length && !lista(q.v).length && !q.pg && !lista(q.b).length) quadro(L, CX.cinza, 'Sem comentário detalhado', [[T('Esta questão ainda não tem explicação completa. Releia o tópico indicado e escreva a regra com as suas palavras.')]]);
  const rod = [q.f ? `Fonte: ${limp(q.f)}` : '', `Reler: ${it.mnome} · ${it.atitulo}`].filter(Boolean).join('   ·   ');
  par(L, [T(rod, { ita: true, cor: COR.txt2 })], { tam: 18, depois: 6 });
}

// ---------- documento ----------
export async function gerarPdfSimulado(sim, aviso = () => {}) {
  const logo = await logoEscuro(), titulo = `PROJETO R.I.S.K. – ${sim.titulo.toUpperCase()}`;
  const mats = [...new Set(sim.itens.map((i) => i.mnome))];
  const sub = mats.length === 1 ? mats[0] : `${mats.length} matérias · ${sim.n} questões`;
  // questões
  aviso('Montando as questões…');
  const Lq = [];
  let blocoAtual = -1;
  sim.itens.forEach((it, i) => {
    if (it.bloco !== blocoAtual) {
      blocoAtual = it.bloco; const b = sim.blocos[blocoAtual];
      Lq.push({ h: 14 }, faixaDe(b.nome, null, NAVY), { h: 6 });
    }
    questao(Lq, it, i + 1);
  });
  par(Lq, [NEG('FIM DA PROVA', NAVY)], { tam: 26, antes: 24, depois: 4 });
  par(Lq, [T('Transcreva suas respostas para a folha de respostas antes de conferir o gabarito.', { ita: true, cor: COR.txt2 })], { tam: 21 });
  const pagsQ = paginar(Lq, TOPO);
  aviso('Montando o gabarito comentado…'); await espera();
  const Lc = [];
  sim.blocos.forEach((b, bi) => {
    Lc.push({ quebra: true, h: 0 }, faixaDe(b.nome, null, NAVY), { h: 6 });
    sim.itens.forEach((it, i) => { if (it.bloco === bi) comentario(Lc, it, i + 1); });
  });
  const pagsC = paginar(Lc, TOPO);
  const total = 1 + pagsQ.length + 2 + pagsC.length;
  const paginas = []; let np = 1;
  const pgCapa = new Pagina(); capa(pgCapa, sim, logo); paginas.push(pgCapa);
  const inf = (rod) => ({ titulo, sub, rodape: rod });
  for (let i = 0; i < pagsQ.length; i++) {
    if (i % 4 === 0) { aviso(`Montando página ${i + 2} de ${total}…`); await espera(); }
    const pg = new Pagina(); desenharLinhas(pg, pagsQ[i]); moldura(pg, ++np, total, inf(`${sim.n} QUESTÕES · CADERNO DE PROVA`), logo); paginas.push(pg);
  }
  const pf = new Pagina(); folha(pf, sim); moldura(pf, ++np, total, inf('FOLHA DE RESPOSTAS'), logo); paginas.push(pf);
  const pgb = new Pagina(); gabarito(pgb, sim); moldura(pgb, ++np, total, inf('GABARITO'), logo); paginas.push(pgb);
  for (let i = 0; i < pagsC.length; i++) {
    if (i % 4 === 0) { aviso(`Montando página ${np + 1} de ${total}…`); await espera(); }
    const pg = new Pagina(); desenharLinhas(pg, pagsC[i]); moldura(pg, ++np, total, inf('GABARITO COMENTADO'), logo); paginas.push(pg);
  }
  aviso('Salvando…');
  const nome = `${sim.titulo.replace('/', '-')} - ${mats.length === 1 ? mats[0] : 'Multidisciplinar'}`.replace(/[\\/:*?"<>|]+/g, '').slice(0, 120) + '.pdf';
  return { blob: await montaPdf(null, logo, paginas), nome, paginas: total };
}
export async function baixarPdfSimulado(sim, aviso) { baixar(await gerarPdfSimulado(sim, aviso)); }
