// R.I.S.K Inéditas · Inquérito Policial: 100 questões Certo ou Errado (estilo Cebraspe) e 100 de múltipla escolha (estilo FGV)
import ce1 from './ce1.js'; import ce2 from './ce2.js'; import ce3 from './ce3.js'; import ce4 from './ce4.js'; import ce5 from './ce5.js';
import mc1 from './mc1.js'; import mc2 from './mc2.js'; import mc3 from './mc3.js'; import mc4 from './mc4.js'; import mc5 from './mc5.js';

const L = 'ABCDE';
// Certo ou Errado: [tema, assertiva, certo?, explicação, dispositivo legal]
const ce = ([e, p, c, x, lei]) => ({ p, c, e, o: 'R.I.S.K Inéditas · estilo Cebraspe', nv: 'difícil', x: `Item ${c ? 'CERTO' : 'ERRADO'}. ${x}\n\nVejamos o fundamento:\n\n${lei}` });
// Múltipla escolha: [tema, enunciado, alternativas[5], índice da correta, análises[5]]
const mc = ([e, p, alts, r, an]) => ({
  p, alts, r, e, o: 'R.I.S.K Inéditas · estilo FGV', nv: 'difícil',
  x: `Vejamos a análise das assertivas:\n\n${an.map((t, i) => `Alternativa ${L[i]} - ${i === r ? 'Correta' : 'Incorreta'}.\n${t}`).join('\n\n')}\n\nPortanto, o gabarito é a alternativa ${L[r]}.`,
});

export const IP_INEDITAS = [
  { id: 'pp-ineditas-inquerito-ce', titulo: 'R.I.S.K Inéditas · Inquérito Policial (Certo ou Errado)', quiz: [...ce1, ...ce2, ...ce3, ...ce4, ...ce5].map(ce) },
  { id: 'pp-ineditas-inquerito-mc', titulo: 'R.I.S.K Inéditas · Inquérito Policial (Múltipla escolha)', quiz: [...mc1, ...mc2, ...mc3, ...mc4, ...mc5].map(mc) },
];
