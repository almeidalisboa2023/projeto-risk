// Caderno de erros: como estudar cada tipo de matéria.
// Direito: decorar por caso concreto (cena + regra + detalhe que muda a resposta).
// Demais matérias: um método de estudo próprio de cada uma, para o aluno saber o que fazer com o erro.
const DIREITO = new Set(['constitucional', 'administrativo', 'processo-penal', 'penal', 'transito', 'belovale', 'civil', 'processo-civil', 'trabalho', 'previdenciario', 'financeiro', 'ambiental-urbanistico', 'extravagante', 'direitos-humanos', 'constituicao-supremo', 'resolucoes-ctb', 'lei-organica-pcmg', 'etica-cidadania', 'pjsc', 'mpes', 'prf-multimodal', 'medicina-legal', 'criminologia']);
export const ehDireito = (mid) => DIREITO.has(mid);

const CASO = {
  titulo: 'Técnica do caso: decore pela cena',
  passos: [
    'Transforme a regra em uma cena com personagens (ex.: o servidor João, a Prefeitura de Alfa, o motorista Pedro).',
    'Diga o fato, a regra aplicada e a consequência, em voz alta e em uma frase.',
    'Mude um detalhe da cena (o prazo, a autoridade, o valor) e veja a conclusão virar errada: essa mudança é a pegadinha da prova.',
    'Marque a palavra-gatilho que a banca trocou (sempre, somente, exclusivamente, prévia, posterior).',
    'Cubra a explicação, conte o caso de memória e revise em 1, 7 e 30 dias.',
  ],
};
const E = {
  portugues: { titulo: 'Estratégia de Português: regra, teste e frase própria', passos: ['Escreva a regra em uma linha (ex.: crase = preposição a + artigo a).', 'Aplique o teste de substituição: troque a palavra por um termo masculino (ao/o) ou por outro verbo para conferir.', 'Escreva duas frases suas, uma certa e uma errada, e diga por que a errada falha.', 'Anote a exceção mais cobrada dessa regra e releia no dia seguinte.'] },
  rlm: { titulo: 'Estratégia de Raciocínio Lógico: esquema antes da conta', passos: ['Identifique o tipo do problema (proposição, conjuntos, sequência, contagem, probabilidade).', 'Monte um esquema: tabela-verdade, diagrama, árvore ou quadro, e só depois faça a conta.', 'Teste a resposta com um caso extremo ou com números simples.', 'Anote o erro: foi leitura, esquema ou cálculo? Treine o ponto fraco com 3 questões do mesmo tipo.'] },
  informatica: { titulo: 'Estratégia de Informática: faça no computador', passos: ['Reproduza a ação no programa ou no sistema; o que você faz com a mão você lembra.', 'Monte um par termo → função (ex.: firewall → filtra tráfego) em uma linha.', 'Diferencie conceitos parecidos em uma tabela de duas colunas (ex.: vírus x worm, POP3 x IMAP).', 'Anote o atalho ou o comando e use-o hoje.'] },
  fisica: { titulo: 'Estratégia de Física: desenho, fórmula e unidade', passos: ['Faça um desenho com os dados e as setas das grandezas.', 'Escreva a fórmula e converta as unidades antes de substituir.', 'Estime a ordem de grandeza do resultado para ver se faz sentido.', 'Anote o erro típico (unidade, sinal, vetor) e releia antes da prova.'] },
  geopolitica: { titulo: 'Estratégia de Geopolítica: causa, efeito e exemplo', passos: ['Monte uma linha do tempo curta ou um mapa mental do tema.', 'Escreva a cadeia causa → efeito → exemplo atual em uma frase.', 'Associe o assunto a um lugar no mapa.', 'Revise relacionando com uma notícia recente.'] },
  'lingua-estrangeira': { titulo: 'Estratégia de Língua Estrangeira: conectivos e falsos cognatos', passos: ['Leia o texto marcando os conectivos (but, however, although) para achar a ideia principal.', 'Liste os falsos cognatos que apareceram.', 'Traduza o trecho da questão por conta própria antes de ver as alternativas.', 'Anote 3 palavras novas por erro.'] },
  redacao: { titulo: 'Estratégia de Redação: checklist e reescrita', passos: ['Confira o texto com o checklist: tema, estrutura, coesão, norma culta e proposta de intervenção.', 'Reescreva o trecho com problema, em uma versão corrigida.', 'Guarde a frase corrigida como modelo reutilizável.'] },
  'redacao-interativa': { titulo: 'Estratégia de Redação: checklist e reescrita', passos: ['Confira o texto com o checklist: tema, estrutura, coesão, norma culta e proposta de intervenção.', 'Reescreva o trecho com problema, em uma versão corrigida.', 'Guarde a frase corrigida como modelo reutilizável.'] },
  literatura: { titulo: 'Estratégia de Literatura: ficha de três linhas', passos: ['Faça uma ficha: autor, escola literária e uma característica marcante.', 'Associe a característica a uma obra ou trecho conhecido.', 'Compare com a escola vizinha (ex.: Romantismo x Realismo) em duas colunas.'] },
  administracao: { titulo: 'Estratégia de Administração: teoria, autor e exemplo', passos: ['Escreva a teoria, o autor e a ideia central em uma linha.', 'Dê um exemplo de empresa ou de órgão público que aplica a ideia.', 'Compare com a teoria anterior para ver o que mudou.'] },
};
const GERAL = { titulo: 'Estratégia para este erro', passos: ['Diga o conceito com suas palavras, sem olhar.', 'Dê um exemplo concreto da vida real.', 'Anote o detalhe que você trocou e revise em 1, 7 e 30 dias.'] };

export function estrategia(mid) { return ehDireito(mid) ? CASO : (E[mid] || GERAL); }
