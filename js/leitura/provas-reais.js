// Provas reais (várias bancas) distribuídas por matéria e assunto. Cada lote novo entra na lista LOTES.
import IBGP from './pr-ibgp.js';
import IDECAN from './pr-idecan.js';
import CEBRASPE from './pr-cebraspe.js';
import FCC1 from './pr-fcc1.js';
import FCC2 from './pr-fcc2.js';
import FCC3 from './pr-fcc3.js';
import FCC4 from './pr-fcc4.js';
import FCC5 from './pr-fcc5.js';
const LOTES = [IBGP, IDECAN, CEBRASPE, FCC1, FCC2, FCC3, FCC4, FCC5];
const A = (id, titulo, arts, chaves, txt) => ({ id, titulo, arts, chaves, html: `<p>${txt}</p><p><b>Como estudar:</b> use o gabarito comentado de cada questão real para ver o que a banca cobra e consulte a norma indicada.</p>`, quiz: [] });
// Matérias criadas para receber questões que não cabem nas existentes
const NOVAS_MAT = {
  'legislacao-defensoria': { id: 'legislacao-defensoria', nome: 'Legislação da Defensoria Pública', cor: '#2F5D8A', ico: '⚖', apelidos: ['defensoria', 'defensoria publica', 'lc 80', 'lei organica da defensoria', 'defensor publico'],
    assuntos: [A('lc-80', 'Lei Orgânica da Defensoria Pública (LC 80/1994)', 'LC 80/1994; CF, arts. 5º, LXXIV, e 134', ['Defensoria', 'defensor público', 'prerrogativas', 'assistência jurídica'], 'Organização, funções institucionais, prerrogativas e garantias da Defensoria Pública, como cobradas em concursos.')] },
  'legislacao-pcdf': { id: 'legislacao-pcdf', nome: 'Legislação da Polícia Civil do DF', cor: '#1F4E79', ico: '🛡', apelidos: ['pcdf', 'policia civil do distrito federal', 'lodf', 'legislacao pcdf', 'escrivao pcdf'],
    assuntos: [A('estrutura-carreira', 'Estrutura, carreira e atribuições da PCDF', 'Lei 9.264/1996; Decreto-lei 2.266/1985; LODF, art. 119', ['PCDF', 'escrivão', 'carreira', 'institutos', 'ouvidoria'], 'Estrutura organizacional, carreira policial, regime disciplinar e atribuições dos órgãos da Polícia Civil do Distrito Federal, como cobrados em concursos.')] },
  municipais: { id: 'municipais', nome: 'Legislação e Conhecimentos Municipais', cor: '#7C3F00', ico: '🏘', apelidos: ['municipais', 'lei organica', 'conhecimentos do municipio', 'legislacao municipal', 'historia e geografia do municipio'],
    assuntos: [A('leg-municipal', 'Lei Orgânica, regimento e estatutos municipais', 'CF, arts. 29 e 30 e leis locais', ['lei orgânica', 'vereador', 'câmara municipal'], 'Questões reais sobre a Lei Orgânica, o regimento interno da Câmara e os estatutos dos servidores de cada município, ligadas às regras da Constituição Federal sobre os municípios.'),
      A('hist-local', 'História, geografia e dados do município', 'Conhecimentos locais', ['história', 'população', 'IBGE'], 'Questões reais sobre a história, a formação e os dados do município, cobradas em concursos municipais.')] },
  arquivologia: { id: 'arquivologia', nome: 'Arquivologia e Documentação', cor: '#5B4B8A', ico: '🗄', apelidos: ['arquivologia', 'arquivo', 'documentacao', 'gestao documental', 'protocolo'],
    assuntos: [A('documentacao', 'Documentação, arquivo e protocolo', 'Lei 8.159/1991', ['documento', 'arquivo', 'protocolo'], 'Conceitos de documentação, tipos de documentos, arquivos e protocolo cobrados em concursos administrativos.')] },
  'conhecimentos-gerais': { id: 'conhecimentos-gerais', nome: 'Atualidades e Conhecimentos Gerais', cor: '#8A5A00', ico: '🌎', apelidos: ['conhecimentos gerais', 'atualidades', 'historia do brasil', 'cultura'],
    assuntos: [A('historia-cultura', 'História, cultura e atualidades', 'Conhecimentos gerais', ['história', 'cultura', 'atualidades'], 'Questões reais de conhecimentos gerais: história do Brasil, cultura e atualidades.')] },
  'saude-publica': { id: 'saude-publica', nome: 'Saúde Pública e Atenção Básica', cor: '#0E7C66', ico: '🩺', apelidos: ['saude publica', 'agente comunitario de saude', 'sus', 'atencao basica', 'acs'],
    assuntos: [A('atencao-basica', 'SUS, atenção básica e programas', 'Lei 8.080/1990', ['SUS', 'atenção básica', 'PSF', 'cadastramento'], 'Organização do SUS, atenção básica, Estratégia Saúde da Família e programas sociais, cobrados nos concursos de agente comunitário de saúde.'),
      A('doencas-vetores', 'Doenças, vetores e vigilância', 'Vigilância epidemiológica', ['vetor', 'leishmaniose', 'dengue', 'epidemiologia'], 'Doenças transmissíveis, vetores e vigilância em saúde.')] },
};
// Assuntos novos dentro de matérias que já existem
const NOVOS_ASSUNTOS = {
  extravagante: [A('seg-privada', 'Estatuto da Segurança Privada (Lei 14.967/2024)', 'Lei 14.967/2024', ['segurança privada', 'vigilante', 'agência bancária', 'DPF'], 'Serviços de segurança privada, requisitos do vigilante, obrigações das instituições financeiras e competências da Polícia Federal.')],
  'direitos-humanos': [A('eca', 'ECA, Convenção sobre os Direitos da Criança e proteção integral', 'Lei 8.069/1990; Decreto 99.710/1990', ['ECA', 'criança', 'adolescente', 'proteção integral'], 'Estatuto da Criança e do Adolescente, Convenção sobre os Direitos da Criança e política de convivência familiar e comunitária.'),
    A('socioeducativo', 'Sistema socioeducativo e regras internacionais', 'Lei 12.594/2012; Regras de Beijing, Mandela e Havana', ['socioeducativo', 'internação', 'Regras de Mandela', 'Regras de Havana'], 'Atendimento socioeducativo, Central de Vagas, código de ética do DEGASE e as regras internacionais sobre adolescentes e presos.')],
  penal: [A('tortura', 'Crime de tortura (Lei 9.455/1997)', 'Lei 9.455/1997', ['tortura', 'agente público', 'perda do cargo'], 'Definição do crime de tortura, penas, causas de aumento e efeitos da condenação.')],
};
export const PROVAS_EXTRA = {};
export const PROVAS_ASSUNTOS = NOVOS_ASSUNTOS;
for (const r of LOTES.flat()) {
  const nova = NOVAS_MAT[r.m];
  const alvo = nova?.assuntos.find((x) => x.id === r.a) || NOVOS_ASSUNTOS[r.m]?.find((x) => x.id === r.a);
  if (alvo) { alvo.quiz.push(r.q); continue; }
  const m = (PROVAS_EXTRA[r.m] ||= {}); (m[r.a] ||= { quiz: [] }).quiz.push(r.q);
}
export const PROVAS_MATERIAS = Object.values(NOVAS_MAT).filter((m) => m.assuntos.some((a) => a.quiz.length));
