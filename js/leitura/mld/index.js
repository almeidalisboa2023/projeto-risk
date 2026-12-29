// R.I.S.K Inéditas · Documentos Médico-Legais: 200 questões (estilo FGV) com bizus
import m1 from './ml1.js'; import m2 from './ml2.js'; import m3 from './ml3.js'; import m4 from './ml4.js';
import m5 from './ml5.js'; import m6 from './ml6.js'; import m7 from './ml7.js'; import m8 from './ml8.js';

const L = 'ABCDE';
// posição da correta: permutação pseudoaleatória por bloco de 5 (cada letra aparece o mesmo número de vezes)
let seed = 20261229;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const perm = () => { const a = [0, 1, 2, 3, 4]; for (let i = 4; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let fila = [];
const proxima = () => { if (!fila.length) fila = perm(); return fila.pop(); };

// [tema, enunciado, gabarito, [4 erradas], [análise do gabarito, 4 análises], bizu, neg?]
const mc = ([e, p, g, er, an, bizu, neg]) => {
  const r = proxima();
  const alts = [...er]; alts.splice(r, 0, g);
  const ans = [...an.slice(1)]; ans.splice(r, 0, an[0]);
  const rotulo = (i) => (neg ? (i === r ? 'Incorreta' : 'Correta') : (i === r ? 'Correta' : 'Incorreta'));
  return {
    p, alts, r, e, o: 'R.I.S.K Inéditas · estilo FGV', nv: 'difícil',
    x: `Vejamos a análise das assertivas:\n\n${ans.map((t, i) => `Alternativa ${L[i]} - ${rotulo(i)}.\n${t}`).join('\n\n')}\n\nPortanto, o gabarito é a alternativa ${L[r]}.\n\nBizu para decorar: ${bizu}`,
  };
};

const A = [...m1, ...m2].map(mc);
const B = [...m3, ...m4].map(mc);
const C = [...m5, ...m6].map(mc);
const D = [...m7, ...m8].map(mc);

export const ML_DOCS = [
  { id: 'ml-ined-corpo-delito', titulo: 'R.I.S.K Inéditas · Corpo de Delito e Exame Pericial', quiz: A },
  { id: 'ml-ined-pericia-peritos', titulo: 'R.I.S.K Inéditas · Perícia, Peritos, Vestígios e Cadeia de Custódia', quiz: B },
  { id: 'ml-ined-atestado-notificacao', titulo: 'R.I.S.K Inéditas · Atestado, Notificação, Prontuário e Declaração de Óbito', quiz: C },
  { id: 'ml-ined-relatorio-parecer', titulo: 'R.I.S.K Inéditas · Relatório (Laudo e Auto), Parecer e Depoimento Oral', quiz: D },
];
