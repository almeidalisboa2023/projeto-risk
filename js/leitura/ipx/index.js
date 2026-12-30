// R.I.S.K Inéditas · Inquérito Policial por assunto (Certo ou Errado, estilo Cebraspe)
import { CONCEITO, CARACTERISTICAS, INSTAURACAO } from './ipx1.js';
import { DILIGENCIAS, IDENTIFICACAO, INDICIAMENTO } from './ipx2.js';
import { CONCLUSAO, ARQUIVAMENTO, INSTRUMENTOS } from './ipx3.js';

// [tema, assertiva, certo?, explicação, dispositivo]
const ce = ([e, p, c, x, lei]) => ({ p, c, e, o: 'R.I.S.K Inéditas · estilo Cebraspe', nv: 'difícil', x: `Item ${c ? 'CERTO' : 'ERRADO'}. ${x}\n\nVejamos o fundamento:\n\n${lei}` });
const A = (id, titulo, l) => ({ id, titulo: `R.I.S.K Inéditas · ${titulo}`, quiz: l.map(ce) });

export const IP_ASSUNTOS = [
  A('pp-ip-conceito', 'Inquérito: conceito, natureza, finalidade, valor probatório e atribuição', CONCEITO),
  A('pp-ip-caracteristicas', 'Inquérito: características', CARACTERISTICAS),
  A('pp-ip-instauracao', 'Inquérito: formas de instauração e notitia criminis', INSTAURACAO),
  A('pp-ip-diligencias', 'Inquérito: diligências investigatórias', DILIGENCIAS),
  A('pp-ip-identificacao', 'Identificação criminal, incomunicabilidade do preso e RDD', IDENTIFICACAO),
  A('pp-ip-indiciamento', 'Indiciamento', INDICIAMENTO),
  A('pp-ip-conclusao', 'Conclusão do inquérito: prazos, relatório e providências', CONCLUSAO),
  A('pp-ip-arquivamento', 'Arquivamento, desarquivamento e trancamento do inquérito', ARQUIVAMENTO),
  A('pp-ip-instrumentos', 'CPI, termo circunstanciado, investigação pelo MP e controle externo', INSTRUMENTOS),
];
