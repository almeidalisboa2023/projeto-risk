// Efeitos da tela de entrada. A versão anterior desenhava faíscas em canvas e inclinava o cartão com o mouse;
// saíram para o site ficar mais sóbrio e mais leve (o fundo agora é feito só com CSS). As funções ficam para não quebrar quem as chama.
export function faiscas() {}
export function inclinar() {}

// Logo oficial (ícone R + PROJETO R.I.S.K. + CONCURSOS) usada na entrada
export const logo3D = (extra = '') => `<div class="logo3d ${extra}" aria-label="PROJETO R.I.S.K. Concursos"><div class="l3-palco">
  <img class="l3-marca" src="img/risk-marca.webp" alt="PROJETO R.I.S.K. Concursos" width="283" height="310" decoding="async"></div></div>`;
