// Trânsito — 60 questões geradas a partir da tabela oficial de infrações (natureza conferida com o Planalto em nov/2026).
import { INFRACOES, MED } from './ctb-infracoes.js';
import { C, E, M } from './blocos.js';

const NOME = { G: 'gravíssima', R: 'grave', M: 'média', L: 'leve' };
const ORDEM = ['L', 'M', 'R', 'G'];
const lista = [];
for (const [art, cab, itens] of INFRACOES) for (const [inc, cond, nat, pen, med] of itens) lista.push({ art, inc, txt: `${cab} ${cond}`.replace(/\s+/g, ' ').trim(), nat, pen, med });
// Gabarito comentado gerado da própria tabela: pontos, valor da multa, penalidade e medida administrativa
const PONTOS = { G: 7, R: 5, M: 4, L: 3 };
const VALOR = { G: 'R$ 293,47', R: 'R$ 195,23', M: 'R$ 130,16', L: 'R$ 88,38' };
const penal = (p) => String(p || 'multa').replace(/(\d+)x/, 'multiplicada por $1');
const medida = (m) => (m ? MED[m] || m : '');
const explica = (x) => {
  const nat = x.nat in NOME ? NOME[x.nat] : x.nat;
  const pts = PONTOS[x.nat] ? ` Ela soma ${PONTOS[x.nat]} pontos no prontuário e a multa-base é de ${VALOR[x.nat]}.` : '';
  const med = medida(x.med) ? ` Medida administrativa: ${medida(x.med)}.` : ' Não há medida administrativa específica.';
  return `Pelo ${ref(x).replace('Art.', 'art.')}, essa conduta é infração ${nat}.${pts} Penalidade: ${penal(x.pen)}.${med}`;
};
const DICA = 'Pontos por natureza (art. 259): gravíssima 7, grave 5, média 4 e leve 3.';
// escolha determinística e espalhada pela tabela
const pega = (n, des) => Array.from({ length: n }, (_, k) => lista[(k * 37 + des) % lista.length]);
const ref = (x) => `Art. ${x.art}${x.inc && x.inc !== '-' ? ', ' + x.inc : ''}`;
const frase = (t) => t.charAt(0).toUpperCase() + t.slice(1);

const qs = [];
pega(20, 3).forEach((x) => qs.push({ ...C(`${frase(x.txt)} é infração ${NOME[x.nat]}.`, `${ref(x)}: ${NOME[x.nat]}.`), x: explica(x), pg: DICA }));
pega(20, 11).forEach((x, k) => {
  const outra = ORDEM[(ORDEM.indexOf(x.nat) + 1 + (k % 3)) % 4];
  qs.push({ ...E(`${frase(x.txt)} é infração ${NOME[outra]}.`, `${ref(x)}: é ${NOME[x.nat]}.`), x: `A natureza não é ${NOME[outra]}. ${explica(x)}`, pg: DICA });
});
pega(20, 23).forEach((x) => {
  const r = ORDEM.indexOf(x.nat);
  const n = ORDEM.map((k, i) => (i === r ? `Correta: ${NOME[k]} (${PONTOS[k]} pontos).` : `Não: ${NOME[k]} somaria ${PONTOS[k]} pontos, e a natureza é ${NOME[x.nat]}.`)).concat(['Errado: a conduta está tipificada como infração no CTB.']);
  qs.push({ ...M(`Qual a natureza da infração: “${frase(x.txt)}”?`, ['leve', 'média', 'grave', 'gravíssima', 'não é infração de trânsito'], r, `${ref(x)}.`), x: explica(x), pg: DICA, n });
});
// Lote 59: mais 48 questões — suspensão, valor da multa com multiplicador e medida administrativa
const ok = lista.filter((x) => NOME[x.nat]);
const pega2 = (arr, n, des) => Array.from({ length: Math.min(n, arr.length) }, (_, k) => arr[(k * 7 + des) % arr.length]);
const real = (v) => 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const BASE = { G: 293.47, R: 195.23, M: 130.16, L: 88.38 };
const fator = (x) => +((/multa (\d+)x/.exec(x.pen) || [0, 1])[1]);
const comSusp = ok.filter((x) => /suspens/.test(x.pen) && !/reincid/.test(x.pen));
const semSusp = ok.filter((x) => x.nat === 'G' && !/suspens/.test(x.pen));
pega2(comSusp, 10, 1).forEach((x) => qs.push({ ...C(`Além da multa, a conduta “${x.txt}” sujeita o infrator à suspensão do direito de dirigir.`, `${ref(x)}: ${penal(x.pen)}.`), x: explica(x), pg: 'A suspensão direta só existe quando o próprio artigo a prevê (art. 261, II).' }));
pega2(semSusp, 10, 2).forEach((x) => qs.push({ ...E(`Por ser gravíssima, a conduta “${x.txt}” acarreta, por si só, a suspensão do direito de dirigir.`, `${ref(x)}: apenas ${penal(x.pen)}, sem suspensão direta.`), x: `Nem toda gravíssima suspende. ${explica(x)}`, pg: 'Gravíssima não é sinônimo de suspensão: confira se o artigo prevê a suspensão.' }));
const comFator = ok.filter((x) => fator(x) > 1);
pega2(comFator, 14, 0).concat(pega2(ok.filter((x) => fator(x) === 1), 6, 4)).forEach((x) => {
  const certo = BASE[x.nat] * fator(x);
  const ops = [...new Set([certo, BASE[x.nat], BASE.G, BASE.G * 3, BASE.G * 5, BASE.G * 10, BASE.R, BASE.M, BASE.L].map((v) => +v.toFixed(2)))].filter((v) => v !== +certo.toFixed(2)).slice(0, 4);
  const alts = [+certo.toFixed(2), ...ops].sort((a, b) => a - b);
  const r = alts.indexOf(+certo.toFixed(2));
  qs.push({ ...M(`Qual o valor da multa prevista para a conduta “${frase(x.txt)}”?`, alts.map(real), r, `${ref(x)}: ${NOME[x.nat]}${fator(x) > 1 ? `, multa multiplicada por ${fator(x)}` : ''}.`), x: `${explica(x)} Conta: ${real(BASE[x.nat])}${fator(x) > 1 ? ` × ${fator(x)} = ${real(certo)}` : ''}.`, pg: 'Valores do art. 258: gravíssima R$ 293,47; grave R$ 195,23; média R$ 130,16; leve R$ 88,38. O multiplicador incide sobre o valor da gravíssima.' });
});
const comRem = ok.filter((x) => x.med === 'rm');
const comRet = ok.filter((x) => x.med && x.med !== 'rm' && MED[x.med]);
pega2(comRem, 7, 3).forEach((x) => qs.push({ ...C(`Para a conduta “${x.txt}”, o CTB prevê como medida administrativa a remoção do veículo.`, `${ref(x)}: remoção do veículo.`), x: explica(x), pg: 'Medida administrativa (art. 269) não é penalidade (art. 256): a remoção é medida; a multa e a suspensão são penalidades.' }));
pega2(comRet, 7, 5).forEach((x) => qs.push({ ...E(`Para a conduta “${x.txt}”, o CTB prevê como medida administrativa a remoção do veículo.`, `${ref(x)}: a medida é ${medida(x.med)}.`), x: explica(x), pg: 'Medida administrativa (art. 269) não é penalidade (art. 256): confira qual medida o artigo prevê.' }));
export const QTABELA = qs.filter((q, i) => qs.findIndex((y) => y.p === q.p) === i);
