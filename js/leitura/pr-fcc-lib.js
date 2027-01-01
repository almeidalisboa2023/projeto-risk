// Monta questões reais da FCC com gabarito comentado no padrão R.I.S.K.
// Tupla: [matéria, assunto, origem, enunciado, [5 alternativas], índice do gabarito, [5 análises], bizu, neg?]
const L = 'ABCDE';
export const R = ([m, a, o, p, alts, r, an, bizu, neg]) => ({
  m, a,
  q: {
    p, alts, r, o: `FCC · ${o}`,
    x: `Vejamos a análise das assertivas:\n\n${an.map((t, i) => `Alternativa ${L[i]} - ${neg ? (i === r ? 'Incorreta' : 'Correta') : (i === r ? 'Correta' : 'Incorreta')}.\n${t}`).join('\n\n')}\n\nPortanto, o gabarito é a alternativa ${L[r]}.\n\nBizu para decorar: ${bizu}`,
  },
});
