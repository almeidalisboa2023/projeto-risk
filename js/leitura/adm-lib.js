// Montagem das questões R.I.S.K Inéditas de Direito Administrativo (padrão: cenário, 5 alternativas, gabarito comentado)
const L = 'ABCDE';
// Distribui o gabarito entre as letras (A a E) de forma equilibrada: troca a correta de lugar com a alternativa da posição-alvo.
export const mk = ([e, p, alts0, r0, an0, lei], i = 0) => {
  const alts = [...alts0], an = [...an0], t = (i * 3 + 1) % 5; // passo 3 percorre as 5 letras sem repetir em sequência
  [alts[r0], alts[t]] = [alts[t], alts[r0]]; [an[r0], an[t]] = [an[t], an[r0]];
  const corpo = an.map((x, k) => `Alternativa ${L[k]} - ${k === t ? 'Correta' : 'Incorreta'}.\n${x}`).join('\n\n');
  return { p, alts, r: t, e, nv: 'difícil', x: `Vamos avaliar as alternativas, caveiras.\n\n${corpo}\n\n${lei}\n\nPelo exposto, o gabarito é a letra ${L[t]}.` };
};
