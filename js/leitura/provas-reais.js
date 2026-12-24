// Provas reais (várias bancas) distribuídas por matéria e assunto. Cada lote novo entra na lista LOTES.
import IBGP from './pr-ibgp.js';
const LOTES = [IBGP];
// Matérias criadas para receber questões que não cabem nas existentes
const NOVAS_MAT = {
  municipais: { id: 'municipais', nome: 'Legislação e Conhecimentos Municipais', cor: '#7C3F00', ico: '🏘', apelidos: ['municipais', 'lei organica', 'conhecimentos do municipio', 'legislacao municipal', 'historia e geografia do municipio'],
    assuntos: [
      { id: 'leg-municipal', titulo: 'Lei Orgânica, regimento e estatutos municipais', arts: 'CF, arts. 29 e 30 e leis locais', chaves: ['lei orgânica', 'vereador', 'câmara municipal', 'competência do município'], html: '<p>Questões reais sobre a Lei Orgânica, o regimento interno da Câmara e os estatutos dos servidores de cada município, ligadas às regras da Constituição Federal sobre os municípios (arts. 29 e 30).</p><p><b>Como estudar:</b> use o gabarito comentado de cada questão para ver o que a banca cobra e consulte a norma local indicada.</p>', quiz: [] },
      { id: 'hist-local', titulo: 'História, geografia e dados do município', arts: 'Conhecimentos locais', chaves: ['história', 'população', 'emancipação', 'IBGE'], html: '<p>Questões reais sobre a história, a formação e os dados do município, cobradas nas provas de concursos municipais.</p>', quiz: [] },
    ] },
  arquivologia: { id: 'arquivologia', nome: 'Arquivologia e Documentação', cor: '#5B4B8A', ico: '🗄', apelidos: ['arquivologia', 'arquivo', 'documentacao', 'gestao documental', 'protocolo'],
    assuntos: [{ id: 'documentacao', titulo: 'Documentação, arquivo e protocolo', arts: 'Lei 8.159/1991', chaves: ['documento', 'arquivo', 'protocolo', 'classificação'], html: '<p>Conceitos de documentação, tipos de documentos, arquivos e protocolo cobrados em concursos administrativos.</p>', quiz: [] }] },
};
export const PROVAS_EXTRA = {};
for (const r of LOTES.flat()) {
  const nova = NOVAS_MAT[r.m];
  if (nova) { const a = nova.assuntos.find((x) => x.id === r.a); a.quiz.push(r.q); continue; }
  const m = (PROVAS_EXTRA[r.m] ||= {}); (m[r.a] ||= { quiz: [] }).quiz.push(r.q);
}
export const PROVAS_MATERIAS = Object.values(NOVAS_MAT).filter((m) => m.assuntos.some((a) => a.quiz.length));
