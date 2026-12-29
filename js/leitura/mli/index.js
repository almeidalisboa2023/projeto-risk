// R.I.S.K Inéditas · Identificação Humana, Antropologia e afins: 100 questões (estilo FGV) com bizus
import m1 from './mi1.js'; import m2 from './mi2.js'; import m3 from './mi3.js'; import m4 from './mi4.js';

const L = 'ABCDE';
let seed = 20261230;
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

export const ML_IDENT = [
  { id: 'ml-ined-identificacao', titulo: 'R.I.S.K Inéditas · Identificação Humana e Lei 12.037', quiz: m1.map(mc) },
  { id: 'ml-ined-papiloscopia', titulo: 'R.I.S.K Inéditas · Papiloscopia e Datiloscopia', quiz: m2.map(mc) },
  { id: 'ml-ined-antropologia', titulo: 'R.I.S.K Inéditas · Antropologia Forense e Perfil Biológico', quiz: m3.map(mc) },
  { id: 'ml-ined-dna-custodia', titulo: 'R.I.S.K Inéditas · DNA, Cadeia de Custódia e Divisão da Medicina Legal', quiz: m4.map(mc) },
];
