// R.I.S.K Inéditas · Criminologia (estilo FGV e estilo Cebraspe) por assunto
import m1 from './m1.js'; import m2 from './m2.js'; import m3 from './m3.js'; import m4 from './m4.js';
import c1 from './c1.js'; import c2 from './c2.js'; import c3 from './c3.js'; import c4 from './c4.js';
import m5 from './m5.js'; import m6 from './m6.js'; import m7 from './m7.js'; import m8 from './m8.js';
import m9 from './m9.js'; import m10 from './m10.js'; import c9 from './c9.js'; import c10 from './c10.js';
import m11 from './m11.js'; import m12 from './m12.js'; import c11 from './c11.js'; import c12 from './c12.js';
import m13 from './m13.js'; import m14 from './m14.js'; import c13 from './c13.js'; import c14 from './c14.js';
import c5 from './c5.js'; import c6 from './c6.js'; import c7 from './c7.js'; import c8 from './c8.js';

const L = 'ABCDE';
let seed = 20261231;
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

// [tema, assertiva, certo?, explicação, fundamento]
const ce = ([e, p, c, x, lei]) => ({ p, c, e, o: 'R.I.S.K Inéditas · estilo Cebraspe', nv: 'difícil', x: `Item ${c ? 'CERTO' : 'ERRADO'}. ${x}\n\nVejamos o fundamento:\n\n${lei}` });

const A = (id, titulo, tipo, lista) => ({ id, titulo: `R.I.S.K Inéditas · ${titulo} (${tipo === 'mc' ? 'estilo FGV' : 'Certo ou Errado, estilo Cebraspe'})`, quiz: lista.map(tipo === 'mc' ? mc : ce) });

export const CRI_ASSUNTOS = [
  A('cri-fgv-conceito', 'Criminologia: conceito, objeto, método e funções', 'mc', [...m1, ...m2]),
  A('cri-ce-conceito', 'Criminologia: conceito, objeto, método e funções', 'ce', [...c1, ...c2]),
  A('cri-fgv-escolas', 'Escolas criminológicas: clássica, positivista e outras', 'mc', [...m3, ...m4]),
  A('cri-ce-escolas', 'Escolas criminológicas: clássica, positivista e outras', 'ce', [...c3, ...c4]),
  A('cri-fgv-teorias', 'Teorias sociológicas: consenso e conflito', 'mc', [...m5, ...m6]),
  A('cri-ce-teorias', 'Teorias sociológicas: consenso e conflito', 'ce', [...c5, ...c6]),
  A('cri-fgv-labelling', 'Do labelling approach à criminologia crítica; sistema penal, cárcere e marginalidade social', 'mc', [...m7, ...m8]),
  A('cri-ce-labelling', 'Do labelling approach à criminologia crítica; sistema penal, cárcere e marginalidade social', 'ce', [...c7, ...c8]),
  A('cri-fgv-vitimologia', 'Vitimologia, vitimização e prevenção do delito', 'mc', [...m9, ...m10]),
  A('cri-ce-vitimologia', 'Vitimologia, vitimização e prevenção do delito', 'ce', [...c9, ...c10]),
  A('cri-fgv-policiamento', 'Criminologia, policiamento e segurança pública no século XXI', 'mc', [...m11, ...m12]),
  A('cri-ce-policiamento', 'Criminologia, policiamento e segurança pública no século XXI', 'ce', [...c11, ...c12]),
  A('cri-fgv-consensual', 'Modelo consensual de Justiça Criminal, justiça restaurativa e criminologia do reconhecimento', 'mc', [...m13, ...m14]),
  A('cri-ce-consensual', 'Modelo consensual de Justiça Criminal, justiça restaurativa e criminologia do reconhecimento', 'ce', [...c13, ...c14]),
];
