// Catálogo das matérias: nome correto, nomes que os editais usam, assuntos completos e ordem de estudo.
// Leve de propósito: cronômetro e registro de questões usam este arquivo sem baixar as leituras.
import { norm } from '../util.js';

// ordem: ids na ordem de estudo; item [id, título] cria o assunto quando ele ainda não existe.
// Assuntos que não estão em "ordem" (bancos de questões) ficam no fim, na ordem original.
export const CATALOGO = {
  portugues: { nome: 'Língua Portuguesa', apelidos: ['portugues', 'lingua portuguesa', 'comunicacao e expressao', 'interpretacao de textos', 'gramatica'],
    ordem: ['interpretacao', 'tipologia', ['variacao-linguistica', 'Variação linguística, níveis e funções da linguagem'], 'semantica-discurso', 'coesao', 'fonetica', ['estrutura-palavras', 'Estrutura e formação de palavras'], 'ortografia', 'classes', ['verbos', 'Verbos: flexão, tempos, modos e vozes'], 'sintaxe', 'pontuacao', 'concordancia', 'regencia', 'crase', 'colocacao', 'reescrita', 'generos-oficiais', 'redacao-oficial'] },
  rlm: { nome: 'Raciocínio Lógico-Matemático', apelidos: ['raciocinio logico', 'raciocinio logico matematico', 'raciocinio logico e matematica', 'matematica e raciocinio logico', 'logica', 'rlm'],
    ordem: ['proposicoes', 'equivalencias', ['diagramas-logicos', 'Diagramas lógicos e silogismos'], 'logica-argumentacao', 'conjuntos', 'numeros', 'razao', 'porcentagem', 'juros', ['matematica-financeira', 'Matemática financeira: descontos, anuidades e amortização'], 'equacoes', ['matrizes-determinantes', 'Matrizes, determinantes e sistemas lineares'], 'funcoes', 'sequencias', 'contagem', 'probabilidade', 'casa-pombos', 'estatistica', 'geometria', ['trigonometria', 'Noções de trigonometria'], 'medidas-cartesiano', 'raciocinio-espacial'] },
  constitucional: { nome: 'Direito Constitucional', apelidos: ['direito constitucional', 'nocoes de direito constitucional', 'constitucional', 'constituicao federal'],
    ordem: ['teoria-constituicao', ['hermeneutica', 'Hermenêutica e interpretação constitucional'], 'poder-constituinte', 'teoria-estado', 'principios-fundamentais', 'direitos-individuais', 'garantias', 'remedios', 'sociais', 'nacionalidade', 'organizacao-estado', 'uniao', 'administracao-publica', 'legislativo', 'executivo', 'judiciario', 'funcoes-essenciais', 'controle', 'defesa-estado', 'militares-justica-militar', 'tributario', ['financas-publicas', 'Finanças públicas e orçamento na Constituição'], 'ordem-economica', 'ordem-social', 'ordem-social-2', ['adct', 'Ato das Disposições Constitucionais Transitórias']] },
  administrativo: { nome: 'Direito Administrativo', apelidos: ['direito administrativo', 'nocoes de direito administrativo', 'administrativo'],
    ordem: ['conceito-principios', 'organizacao', 'poderes', 'atos', 'agentes', ['pad-8112', 'Processo administrativo disciplinar (Lei 8.112/1990)'], 'servicos-publicos', 'licitacoes', 'contratos', 'bens-intervencao', 'responsabilidade', 'controle', 'improbidade', 'processo-adm', ['lai-federal', 'Lei de Acesso à Informação (Lei 12.527/2011) e LGPD'], 'mrosc', 'lai-mg'] },
  'processo-penal': { nome: 'Direito Processual Penal', apelidos: ['direito processual penal', 'processo penal', 'nocoes de direito processual penal', 'nocoes de processo penal'],
    ordem: ['principios-pp', 'inquerito', 'diligencias', 'identificacao', 'acao-penal', 'tco', 'sujeitos-pp', 'competencia', 'prova', 'meios-prova', 'busca', 'flagrante', 'preventiva', ['procedimentos', 'Procedimentos: comum, júri e sumaríssimo'], ['sentenca-coisa-julgada', 'Sentença, coisa julgada e execução penal'], 'nulidades-hc', ['recursos-pp', 'Recursos e ações autônomas de impugnação']] },
  penal: { nome: 'Direito Penal', apelidos: ['direito penal', 'nocoes de direito penal', 'penal'],
    ordem: ['principios', 'aplicacao', 'concurso-pessoas', 'tipicidade', 'ilicitude', 'culpabilidade', 'penas-concurso', ['medidas-seguranca', 'Medidas de segurança e ação penal'], 'pessoa-patrimonio', 'imaterial-paz', 'sexual-incolumidade', 'fe-administracao', 'tortura'] },
  transito: { nome: 'Legislação de Trânsito', apelidos: ['legislacao de transito', 'legislacao de transito ctb', 'codigo de transito brasileiro', 'ctb', 'legislacao especial de transito', 'transito'],
    ordem: ['preliminares', 'snt', 'circulacao', 'profissionais', 'pedestres', 'cidadao', 'educacao', 'sinalizacao', 'engenharia', 'veiculos', 'registro', 'licenciamento', 'escolares', 'motofrete', 'habilitacao', 'infracoes', 'tabela-infracoes', 'medidas', 'processo', 'crimes-gerais', 'crimes-especie', 'finais', 'lei5970'] },
  belovale: { nome: 'Legislação Municipal de Belo Vale', apelidos: ['legislacao municipal belo vale', 'lei organica de belo vale', 'belo vale'],
    ordem: ['lom-organizacao', 'lom-bens-servicos', 'lom-administracao', 'lom-legislativo', 'lom-executivo', 'lom-financas', 'lom-ordem-social', 'lom-ordem-economica', 'est-provimento', 'est-vacancia-direitos', 'est-regime-disciplinar', 'est-pad', 'est-transitorias'] },
  civil: { nome: 'Direito Civil', apelidos: ['direito civil', 'nocoes de direito civil', 'civil'],
    ordem: ['lindb', 'pessoas', ['direitos-personalidade', 'Direitos da personalidade'], 'pessoa-juridica', 'bens-negocio', 'prescricao', 'obrigacoes', 'contratos', 'responsabilidade-civil', 'posse-propriedade', 'registros', 'familia', 'sucessoes', 'empresa', ['consumidor', 'Direito do Consumidor (Lei 8.078/1990)']] },
  'processo-civil': { nome: 'Direito Processual Civil', apelidos: ['direito processual civil', 'processo civil', 'nocoes de direito processual civil'],
    ordem: ['normas', ['competencia-pc', 'Jurisdição, ação e competência'], 'sujeitos', 'atos-prazos', 'tutela-provisoria', 'procedimento-comum', ['provas-pc', 'Provas no processo civil'], ['coisa-julgada', 'Sentença e coisa julgada'], 'recursos', 'execucao-fazenda', 'execucao-fiscal', 'acoes-constitucionais', 'juizados'] },
  trabalho: { nome: 'Direito do Trabalho e Processual do Trabalho', apelidos: ['direito do trabalho', 'direito do trabalho e processo do trabalho', 'direito do trabalho e processual do trabalho', 'direito processual do trabalho'],
    ordem: ['relacao-emprego', ['contrato-trabalho', 'Contrato de trabalho: alteração, suspensão e extinção'], 'direitos', ['seguranca-saude-trabalho', 'Segurança e medicina do trabalho'], 'coletivo', ['reforma-trabalhista', 'Reforma trabalhista (Lei 13.467/2017)'], 'administracao-publica', 'processo-trabalho'] },
  previdenciario: { nome: 'Direito Previdenciário', apelidos: ['direito previdenciario', 'legislacao previdenciaria', 'previdenciario', 'seguridade social'],
    ordem: ['seguridade', ['saude-sus', 'Saúde e Sistema Único de Saúde'], ['assistencia-social', 'Assistência social e LOAS'], ['custeio', 'Custeio da seguridade social'], 'rgps', ['beneficios-rgps', 'Benefícios do RGPS: aposentadorias, pensões e auxílios'], ['reforma-previdencia', 'Emenda Constitucional 103/2019 e regras de transição'], 'rpps'] },
  financeiro: { nome: 'Direito Financeiro e Orçamentário', apelidos: ['direito financeiro', 'direito financeiro e orcamentario', 'administracao financeira e orcamentaria', 'afo'],
    ordem: [['normas-gerais-4320', 'Lei 4.320/1964: normas gerais de direito financeiro'], 'orcamento', 'receita-despesa', ['credito-adicional', 'Créditos adicionais e execução orçamentária'], 'lrf', ['controle-orcamentario', 'Controle interno e externo; Tribunais de Contas'], 'precatorios-reparticao'] },
  'ambiental-urbanistico': { nome: 'Direito Ambiental e Urbanístico', apelidos: ['direito ambiental', 'direito ambiental e urbanistico', 'legislacao ambiental'],
    ordem: ['constituicao-ambiental', 'pnma-licenciamento', ['resp-ambiental', 'Responsabilidade ambiental: civil, penal e administrativa'], 'florestas-agua', ['unidades-conservacao', 'Unidades de conservação (SNUC)'], 'urbanismo'] },
  'prf-multimodal': { nome: 'PRF Multimodal: Ferrovias, Hidrovias e Amazônia', apelidos: ['prf multimodal'],
    ordem: ['pec-seguranca-prf', 'legislacao-ferroviaria', 'legislacao-hidroviaria', 'geografia-amazonia', 'ribeirinhas-crimes'] },
  extravagante: { nome: 'Legislação Penal Extravagante', apelidos: ['legislacao penal extravagante', 'legislacao penal especial', 'legislacao extravagante', 'leis penais especiais', 'legislacao especial'],
    ordem: ['jecrim', 'lep', 'hediondos', 'tortura', 'drogas', 'desarmamento', 'maria-penha', 'abuso', 'orcrim', 'interceptacao', 'lavagem', 'anticrime', 'crimes-ctb', 'crimes-tributarios', 'racismo', 'eca', 'ambientais', ['idoso-deficiente', 'Estatuto do Idoso e da Pessoa com Deficiência (crimes)'], ['consumidor-penal', 'Crimes contra as relações de consumo'], ['trafico-pessoas', 'Tráfico de pessoas (Lei 13.344/2016)'], ['torcedor', 'Crimes do Estatuto do Torcedor'], 'seg-privada', 'lei-15358'] },
  redacao: { nome: 'Redação e Prova Discursiva', apelidos: ['redacao', 'redacao e prova discursiva', 'prova discursiva', 'producao textual'],
    ordem: ['estrutura', 'criterios-bancas', 'coesao-redacao', ['revisao-gramatical', 'Revisão gramatical e clareza'], 'temas', 'pecas'] },
  informatica: { nome: 'Informática', apelidos: ['informatica', 'nocoes de informatica', 'tecnologia da informacao', 'conhecimentos de informatica'],
    ordem: [['conceitos-basicos', 'Conceitos básicos: dados, programas e arquivos'], 'hardware-so', 'office', 'apresentacoes', 'redes-internet', 'internet-navegadores', 'email-outlook', 'seguranca', 'certificacao-software-livre', 'nuvem-dados', ['banco-dados', 'Banco de dados e noções de programação'], ['lgpd-info', 'LGPD e proteção de dados pessoais']] },
  'direitos-humanos': { nome: 'Direitos Humanos', apelidos: ['direitos humanos', 'nocoes de direitos humanos', 'direitos humanos e cidadania'],
    ordem: ['teoria', 'cf-dh', ['tratados-incorporacao', 'Incorporação dos tratados e status normativo (EC 45/2004)'], 'sistema-global', 'sistema-interamericano', 'democracia-seguranca', ['uso-forca', 'Uso da força e armas menos letais (Lei 13.060/2014)'], ['tortura-dh', 'Prevenção e combate à tortura'], 'grupos', 'eca', 'socioeducativo', 'pndh-educacao', 'agenda-2030'] },
  'medicina-legal': { nome: 'Medicina Legal', apelidos: ['medicina legal'],
    ordem: ['pericia', 'antropologia', 'tanatologia', 'traumatologia', ['balistica', 'Balística forense'], 'energias-fisicas', 'asfixiologia', 'toxicologia-psiquiatria', 'sexologia', 'obstetricia-forense', 'psicopatologia', ['criminalistica', 'Criminalística: local de crime e cadeia de custódia']] },
  criminologia: { nome: 'Criminologia', apelidos: ['criminologia', 'nocoes de criminologia'],
    ordem: ['conceito', 'escolas', 'teorias-sociologicas', 'labeling-critica', 'vitimologia', ['prevencao-crime', 'Prevenção do delito e controle social'], 'policiamento', 'justica-reconhecimento'] },
  fisica: { nome: 'Física', apelidos: ['fisica'],
    ordem: ['cinematica', 'movimento-circular', 'dinamica', 'trabalho-potencia', 'energia', 'quantidade-movimento', ['estatica-hidrostatica', 'Estática e hidrostática'], ['termologia', 'Termologia e calorimetria'], 'ondas-optica', ['eletricidade', 'Eletricidade básica']] },
  geopolitica: { nome: 'Geopolítica', apelidos: ['geopolitica', 'geografia', 'geografia do brasil'],
    ordem: ['territorio', 'estado-federacao', 'biomas-dominios', ['meio-ambiente-geo', 'Questão ambiental e recursos naturais'], 'populacao-migracoes', 'urbanizacao-metropoles', 'divisao-trabalho', 'agro-industria', 'transportes-economia', 'internacionalizacao', ['blocos-economicos', 'Blocos econômicos e relações internacionais do Brasil']] },
  'lingua-estrangeira': { nome: 'Língua Estrangeira (Inglês e Espanhol)', apelidos: ['lingua estrangeira', 'ingles', 'lingua inglesa', 'espanhol', 'lingua espanhola'],
    ordem: ['leitura', 'gramatica', 'ingles-textos', 'ingles-palavras', 'espanhol-gramatica', 'espanhol-verbos', 'espanhol-textos'] },
  'redacao-interativa': { nome: 'Redação Interativa', apelidos: ['redacao interativa'] },
  'constituicao-supremo': { nome: 'Constituição e o Supremo', apelidos: ['constituicao e o supremo', 'constituicao e supremo'] },
  'resolucoes-ctb': { nome: 'Resoluções do CONTRAN', apelidos: ['resolucoes contran', 'resolucoes do contran', 'resolucoes do ctb'],
    ordem: ['competencia', 'r-habilitacao', 'r-alcool', 'r-tempo-direcao', 'r-suspensao', 'r-multas', 'r-sinalizacao', 'r-velocidade', 'r-videomonitoramento', 'r-equipamentos', 'r-iluminacao', 'r-capacete', 'r-vidros', 'r-modificacoes', 'r-identificacao', 'r-placas', 'r-veiculos-novos', 'r-registro-licenciamento', 'r-tacografo', 'r-pesos', 'r-cargas', 'criancas', 'r-passageiros-carga', 'r-danos', 'r-pnatrans'] },
  'etica-cidadania': { nome: 'Ética e Cidadania', apelidos: ['etica e cidadania', 'etica no servico publico', 'etica'],
    ordem: ['etica-moral', 'etica-funcao-publica', 'codigo-etica', 'sistema-gestao-etica', 'conduta-alta-administracao', 'conflito-interesses', 'nepotismo', 'governanca', 'cidadania-transparencia'] },
  'lei-organica-pcmg': { nome: 'Lei Orgânica da PCMG', apelidos: ['lei organica da pcmg', 'lei organica pcmg', 'lei organica de minas gerais', 'legislacao institucional pcmg'],
    ordem: ['lc129-organizacao', 'lc129-estrutura', 'lc129-carreiras', 'lc129-licencas', 'lc129-ingresso', 'lc129-disciplinar', 'lei5406-processo'] },
  literatura: { nome: 'Literatura', apelidos: ['literatura'],
    ordem: [['escolas-literarias', 'Escolas literárias no Brasil'], ['modernismo', 'Modernismo brasileiro e suas gerações'], 'vidas-secas', 'campo-geral'] },
  pjsc: { nome: 'Legislação do TJSC', apelidos: ['legislacao do tjsc', 'legislacao institucional tjsc', 'legislacao do tribunal de justica de santa catarina'],
    ordem: ['regimento-lc639', 'divisao-organizacao', 'codigo-normas', 'estatuto-6745', ['resolucoes-cnj', 'Resoluções do CNJ aplicáveis ao Judiciário']] },
  administracao: { nome: 'Administração Geral e Pública', apelidos: ['administracao geral', 'administracao geral e publica', 'administracao publica', 'nocoes de administracao', 'administracao'],
    ordem: ['tga-funcoes', ['evolucao-adm-publica', 'Evolução da administração pública: patrimonialismo, burocracia e gerencialismo'], 'planejamento-estrategico', 'processos-projetos-qualidade', 'decisao-comunicacao', 'gestao-pessoas', 'gestao-materiais', ['adm-financeira', 'Administração financeira e orçamentária'], 'politicas-publicas', ['governanca-riscos', 'Governança e gestão de riscos']] },
  mpes: { nome: 'Legislação Institucional do MPES', apelidos: ['legislacao institucional do mpes', 'legislacao do mpes', 'mpes'],
    ordem: [['lei-organica-mp', 'Lei Orgânica Nacional do Ministério Público (Lei 8.625/1993)'], ['estrutura-mpes', 'Estrutura e organização do Ministério Público do Espírito Santo'], 'carreira-servidores', 'planejamento-estrategico', 'fundos-orcamento'] },
  'legislacao-pcdf': { nome: 'Legislação da Polícia Civil do DF', apelidos: ['legislacao da policia civil do df', 'legislacao pcdf', 'pcdf', 'legislacao institucional pcdf'],
    ordem: [['lei-organica-pcdf', 'Lei 14.735/2023: Lei Orgânica Nacional das Polícias Civis'], ['regime-juridico-pcdf', 'Regime jurídico dos policiais civis da União e do DF (Lei 4.878/1965)'], 'estrutura-carreira', ['disciplinar-pcdf', 'Regime disciplinar e processo administrativo'], ['lodf-pcdf', 'Lei Orgânica do DF: Polícia Civil']] },
  municipais: { nome: 'Legislação e Conhecimentos Municipais', apelidos: ['legislacao municipal', 'conhecimentos municipais', 'legislacao e conhecimentos municipais', 'conhecimentos sobre o municipio'],
    ordem: ['hist-local', 'leg-municipal', ['regimento-camara', 'Regimento Interno da Câmara Municipal'], ['estatuto-servidores-mun', 'Estatuto dos servidores municipais'], ['plano-diretor', 'Plano diretor e uso do solo']] },
  arquivologia: { nome: 'Arquivologia e Documentação', apelidos: ['arquivologia', 'arquivologia e documentacao', 'gestao documental'],
    ordem: [['conceitos-arquivologia', 'Conceitos, princípios e finalidades da Arquivologia'], ['lei-8159', 'Lei 8.159/1991: Política Nacional de Arquivos'], ['ciclo-vital', 'Gestão documental: ciclo vital e teoria das três idades'], 'documentacao', ['arquivos-correntes', 'Protocolo, arquivamento e métodos de ordenação'], ['classificacao-avaliacao', 'Classificação, avaliação e tabela de temporalidade'], ['preservacao', 'Conservação e preservação de documentos'], ['gestao-eletronica', 'Documentos digitais e gestão eletrônica']] },
  'conhecimentos-gerais': { nome: 'Atualidades e Conhecimentos Gerais', apelidos: ['atualidades', 'conhecimentos gerais', 'atualidades e conhecimentos gerais'],
    ordem: [['historia-geral', 'História geral'], ['historia-brasil', 'História do Brasil'], 'historia-cultura', ['geografia-geral', 'Geografia do Brasil e do mundo'], ['atualidades-brasil', 'Atualidades: política e economia do Brasil'], ['atualidades-mundo', 'Atualidades internacionais'], ['meio-ambiente-sust', 'Meio ambiente e sustentabilidade'], ['tecnologia-sociedade', 'Ciência, tecnologia e sociedade']] },
  'saude-publica': { nome: 'Saúde Pública e Atenção Básica', apelidos: ['saude publica', 'saude publica e atencao basica', 'sus', 'conhecimentos de saude'],
    ordem: [['sus-principios', 'SUS: princípios, diretrizes e Lei 8.080/1990'], ['participacao-social', 'Participação social e Lei 8.142/1990'], 'atencao-basica', ['politicas-saude', 'Políticas de saúde: PNAB, ESF e redes de atenção'], ['vigilancia-epidemiologica', 'Vigilância epidemiológica, sanitária e ambiental'], 'doencas-vetores', ['imunizacao', 'Imunização e calendário vacinal'], ['promocao-saude', 'Promoção da saúde e educação em saúde'], ['saude-trabalhador', 'Saúde do trabalhador']] },
};

// Nome correto da matéria a partir de como o edital ou o aluno escreveu
const MIUDAS = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'em', 'a', 'o', 'para', 'com', 'ao', 'no', 'na', 'nos', 'nas', 'por']);
const SIGLAS = new Set(['ctb', 'cf', 'pcmg', 'tjsc', 'mpes', 'prf', 'inss', 'lrf', 'sus', 'eca', 'lgpd', 'ti', 'df', 'mg', 'pcdf', 'contran', 'cpp', 'cpc', 'clt', 'stf', 'stj', 'rlm', 'lom', 'loas', 'pm', 'pc', 'gcm', 'pf']);
const IDX = (() => { const m = new Map(); for (const [id, c] of Object.entries(CATALOGO)) for (const n of [c.nome, ...(c.apelidos || [])]) if (!m.has(norm(n))) m.set(norm(n), id); return m; })();
export const idCatalogo = (nome) => IDX.get(norm(nome)) || null;
export function tituloCorreto(s) {
  return String(s || '').trim().replace(/\s+/g, ' ').toLowerCase().split(' ').map((w, i) => {
    if (SIGLAS.has(w.replace(/[^a-zà-ú]/g, ''))) return w.toUpperCase();
    if (i > 0 && MIUDAS.has(w)) return w;
    return w.replace(/(^|[(\-\/·])([a-zà-ú])/g, (_, p, c) => p + c.toUpperCase());
  }).join(' ');
}
export const nomePadrao = (nome) => { const id = idCatalogo(nome); return id ? CATALOGO[id].nome : tituloCorreto(nome); };

// Aplica ao objeto da matéria: cria os assuntos que faltam e coloca tudo em ordem de estudo

// Assuntos além do que os editais pedem: [id, título, depois de qual assunto]. Entram na ordem de estudo e aparecem em todas as telas.
const EXTRAS = {
  portugues: [
    ['x-pt-niveis-leitura', 'Níveis de leitura: ideia central, inferência, pressuposto e subentendido', 'interpretacao'],
    ['x-pt-generos-visuais', 'Textos verbais e não verbais: charge, tirinha, infográfico e propaganda', 'tipologia'],
    ['x-pt-funcoes-linguagem', 'Funções da linguagem, denotação e conotação', 'variacao-linguistica'],
    ['x-pt-sinonimia', 'Significação das palavras: sinônimos, antônimos, homônimos e parônimos', 'estrutura-palavras'],
    ['x-pt-porques', 'Dúvidas frequentes: porquês, mal/mau, a/há, onde/aonde, senão/se não', 'ortografia'],
    ['x-pt-pronomes', 'Pronomes: pessoais, relativos, demonstrativos, possessivos e indefinidos', 'classes'],
    ['x-pt-vozes', 'Vozes verbais, verbos irregulares e verbos defectivos', 'verbos'],
    ['x-pt-periodo-composto', 'Período composto: orações subordinadas substantivas, adjetivas e adverbiais', 'sintaxe'],
    ['x-pt-reduzidas', 'Orações reduzidas e emprego do “que”, do “se” e do “como”', 'x-pt-periodo-composto'],
    ['x-pt-paralelismo', 'Paralelismo, ordem das palavras e figuras de sintaxe', 'x-pt-reduzidas'],
    ['x-pt-oficial-estrutura', 'Manual de Redação da Presidência: estrutura e fechos das comunicações', 'redacao-oficial'],
  ],
  rlm: [
    ['x-rlm-sequencias-logicas', 'Sequências lógicas, padrões e séries de números, letras e figuras', 'logica-argumentacao'],
    ['x-rlm-calendarios', 'Problemas com datas, calendários, relógios e tempo', 'x-rlm-sequencias-logicas'],
    ['x-rlm-operacoes', 'Operações fundamentais, critérios de divisibilidade e números primos', 'numeros'],
    ['x-rlm-grandezas', 'Grandezas proporcionais, regra de três composta e escalas', 'razao'],
    ['x-rlm-misturas', 'Problemas de média, mistura, velocidade, trabalho e torneiras', 'x-rlm-grandezas'],
    ['x-rlm-inequacoes', 'Inequações, módulo e problemas de idades', 'equacoes'],
    ['x-rlm-binomio', 'Binômio de Newton e probabilidade condicional', 'probabilidade'],
    ['x-rlm-medidas-dispersao', 'Medidas de posição e dispersão: moda, mediana, variância e desvio-padrão', 'estatistica'],
    ['x-rlm-geo-analitica', 'Geometria plana, analítica e espacial: perímetros, áreas, volumes e Pitágoras', 'geometria'],
    ['x-rlm-conjuntos-venn', 'Problemas com conjuntos e diagramas de Venn', 'conjuntos'],
  ],
  constitucional: [
    ['x-cf-eficacia', 'Eficácia e aplicabilidade das normas constitucionais (Silva)', 'teoria-constituicao'],
    ['x-cf-preambulo', 'Preâmbulo, estrutura da Constituição e vigência', 'x-cf-eficacia'],
    ['x-cf-direitos-coletivos', 'Direitos coletivos, difusos e individuais homogêneos; direitos de 1ª a 4ª dimensão', 'direitos-individuais'],
    ['x-cf-partidos', 'Partidos políticos e sistema eleitoral', 'nacionalidade'],
    ['x-cf-processo-legislativo', 'Espécies normativas: emenda, lei complementar, medida provisória e lei delegada', 'legislativo'],
    ['x-cf-cpi', 'CPI, imunidades parlamentares e Tribunal de Contas', 'x-cf-processo-legislativo'],
    ['x-cf-crime-responsabilidade', 'Crime de responsabilidade e responsabilidade do Presidente da República', 'executivo'],
    ['x-cf-conselhos', 'CNJ, CNMP e súmula vinculante', 'judiciario'],
    ['x-cf-adi-adc-adpf', 'ADI, ADC, ADO e ADPF: legitimidade, procedimento e efeitos', 'controle'],
    ['x-cf-estado-defesa', 'Estado de defesa, estado de sítio e segurança pública (art. 144)', 'defesa-estado'],
    ['x-cf-cultura', 'Ciência e tecnologia, comunicação social, cultura, desporto e educação', 'ordem-social-2'],
  ],
  administrativo: [
    ['x-adm-hierarquia', 'Descentralização, desconcentração, hierarquia e controle (tutela)', 'organizacao'],
    ['x-adm-discricionariedade', 'Discricionariedade, vinculação, mérito administrativo e controle judicial', 'poderes'],
    ['x-adm-convalidacao', 'Teoria dos motivos determinantes, convalidação e anulação dos atos', 'atos'],
    ['x-adm-estatuto', 'Cargos, empregos e funções públicas; regimes jurídicos; acumulação', 'agentes'],
    ['x-adm-pregao', 'Pregão, registro de preços, dispensa e inexigibilidade', 'licitacoes'],
    ['x-adm-contratos-lei', 'Cláusulas exorbitantes, equilíbrio econômico-financeiro e sanções contratuais', 'contratos'],
    ['x-adm-desapropriacao', 'Desapropriação, servidão, requisição, tombamento e ocupação temporária', 'bens-intervencao'],
    ['x-adm-lindb', 'LINDB aplicada ao Direito Administrativo (Lei 13.655/2018)', 'controle'],
    ['x-adm-pad-mg', 'Estatuto dos servidores de Minas Gerais (Lei 869/1952) e normas estaduais', 'pad-8112'],
  ],
  'processo-penal': [
    ['pp-ineditas-inquerito-ce', 'R.I.S.K Inéditas · Inquérito Policial (Certo ou Errado)', 'inquerito'],
    ['pp-ineditas-inquerito-mc', 'R.I.S.K Inéditas · Inquérito Policial (Múltipla escolha)', 'pp-ineditas-inquerito-ce'],
    ['pp-ip-conceito', 'R.I.S.K Inéditas · Inquérito: conceito, natureza, finalidade, valor probatório e atribuição', 'pp-ineditas-inquerito-mc'],
    ['pp-ip-caracteristicas', 'R.I.S.K Inéditas · Inquérito: características', 'pp-ip-conceito'],
    ['pp-ip-instauracao', 'R.I.S.K Inéditas · Inquérito: formas de instauração e notitia criminis', 'pp-ip-caracteristicas'],
    ['pp-ip-diligencias', 'R.I.S.K Inéditas · Inquérito: diligências investigatórias', 'diligencias'],
    ['pp-ip-identificacao', 'R.I.S.K Inéditas · Identificação criminal, incomunicabilidade do preso e RDD', 'identificacao'],
    ['pp-ip-indiciamento', 'R.I.S.K Inéditas · Indiciamento', 'pp-ip-identificacao'],
    ['pp-ip-conclusao', 'R.I.S.K Inéditas · Conclusão do inquérito: prazos, relatório e providências', 'pp-ip-indiciamento'],
    ['pp-ip-arquivamento', 'R.I.S.K Inéditas · Arquivamento, desarquivamento e trancamento do inquérito', 'pp-ip-conclusao'],
    ['pp-ip-instrumentos', 'R.I.S.K Inéditas · CPI, termo circunstanciado, investigação pelo MP e controle externo', 'pp-ip-arquivamento'],
    ['x-pp-lei-processual', 'Fontes, interpretação e aplicação da lei processual penal', 'principios-pp'],
    ['x-pp-questoes-prejudiciais', 'Questões e processos incidentes, exceções e incidente de insanidade', 'competencia'],
    ['x-pp-prisoes', 'Prisão domiciliar, liberdade provisória e fiança', 'preventiva'],
    ['x-pp-juri', 'Tribunal do Júri: fases, quesitos e plenário', 'procedimentos'],
    ['x-pp-acordos', 'Acordo de não persecução penal, transação e suspensão condicional do processo', 'tco'],
    ['x-pp-revisao', 'Revisão criminal, habeas corpus e mandado de segurança criminal', 'recursos-pp'],
    ['x-pp-cooperacao', 'Cooperação jurídica internacional, extradição e juiz das garantias', 'x-pp-revisao'],
  ],
  penal: [
    ['x-pen-teorias', 'Teorias do crime, da conduta e do resultado; relação de causalidade', 'concurso-pessoas'],
    ['x-pen-iter', 'Iter criminis, desistência voluntária, arrependimento e crime impossível', 'tipicidade'],
    ['x-pen-concurso-crimes', 'Concurso de crimes, crime continuado e erro na execução', 'penas-concurso'],
    ['x-pen-vida', 'Crimes contra a vida: homicídio, induzimento, infanticídio e aborto', 'pessoa-patrimonio'],
    ['x-pen-lesoes', 'Lesões corporais, periclitação da vida e rixa; crimes contra a honra', 'x-pen-vida'],
    ['x-pen-liberdade', 'Crimes contra a liberdade pessoal e a inviolabilidade de domicílio', 'x-pen-lesoes'],
    ['x-pen-patrimonio', 'Furto, roubo, extorsão, estelionato, receptação e demais crimes patrimoniais', 'x-pen-liberdade'],
    ['x-pen-familia', 'Crimes contra a família, o sentimento religioso e o respeito aos mortos', 'imaterial-paz'],
    ['x-pen-adm-publica', 'Crimes praticados por funcionário público e contra a Administração em geral', 'fe-administracao'],
    ['x-pen-justica', 'Crimes contra a administração da justiça e contra o Estado Democrático de Direito', 'x-pen-adm-publica'],
    ['x-pen-extincao', 'Extinção da punibilidade: prescrição, decadência, perdão e perempção', 'medidas-seguranca'],
  ],
  transito: [
    ['x-trn-comp', 'Competências dos órgãos e entidades de trânsito (CONTRAN, DENATRAN, DETRAN, PRF, municípios)', 'snt'],
    ['x-trn-cnh', 'CNH: exames, cursos, categorias, ACC, PPD e renovação', 'habilitacao'],
    ['x-trn-recursos', 'Recursos administrativos: JARI, CETRAN e CONTRAN', 'processo'],
    ['x-trn-alcool', 'Embriaguez ao volante e fiscalização (Lei Seca)', 'crimes-gerais'],
  ],
  civil: [
    ['x-civ-fatos', 'Fatos, atos e negócios jurídicos; prova e representação', 'bens-negocio'],
    ['x-civ-inadimplemento', 'Mora, perdas e danos, cláusula penal e arras', 'obrigacoes'],
    ['x-civ-vicios', 'Vícios redibitórios, evicção e contratos em espécie', 'contratos'],
    ['x-civ-direitos-reais', 'Direitos reais de garantia, superfície e direito de vizinhança', 'posse-propriedade'],
    ['x-civ-casamento', 'União estável, divórcio, guarda, tutela e curatela', 'familia'],
    ['x-civ-ca-idoso', 'Estatuto da Criança e do Adolescente, do Idoso e da Pessoa com Deficiência (aspectos civis)', 'x-civ-casamento'],
  ],
  'processo-civil': [
    ['x-pc-principios', 'Princípios do processo civil e direito intertemporal', 'normas'],
    ['x-pc-ata', 'Petição inicial, indeferimento e improcedência liminar', 'procedimento-comum'],
    ['x-pc-contestacao', 'Resposta do réu: contestação, reconvenção e revelia', 'x-pc-ata'],
    ['x-pc-procedimentos-especiais', 'Procedimentos especiais: possessórias, monitória, inventário e consignação', 'acoes-constitucionais'],
    ['x-pc-ordem-processos', 'Ordem dos processos no tribunal: IRDR, IAC e reclamação', 'recursos'],
    ['x-pc-cautelar', 'Honorários, custas, gratuidade da justiça e litigância de má-fé', 'atos-prazos'],
  ],
  trabalho: [
    ['x-trb-principios', 'Princípios do Direito do Trabalho, fontes e prescrição', 'relacao-emprego'],
    ['x-trb-remuneracao', 'Remuneração, salário e equiparação; FGTS e aviso prévio', 'direitos'],
    ['x-trb-acidente', 'Acidente do trabalho, doença ocupacional e adicional de insalubridade e periculosidade', 'seguranca-saude-trabalho'],
    ['x-trb-trabalho-especial', 'Trabalho da mulher, do menor, do doméstico e do temporário', 'contrato-trabalho'],
    ['x-trb-provas', 'Competência, provas, recursos e execução trabalhista', 'processo-trabalho'],
  ],
  previdenciario: [
    ['x-prev-segurados', 'Filiação, inscrição, qualidade de segurado e carência', 'rgps'],
    ['x-prev-salario', 'Salário de contribuição, salário de benefício e fator previdenciário', 'beneficios-rgps'],
    ['x-prev-processo', 'Processo administrativo previdenciário, prescrição e decadência', 'x-prev-salario'],
    ['x-prev-crimes', 'Crimes previdenciários (arts. 168-A e 337-A do Código Penal)', 'rpps'],
  ],
  financeiro: [
    ['x-fin-sistema-tributario', 'Princípios e limitações do poder de tributar', 'normas-gerais-4320'],
    ['x-fin-tributos', 'Espécies tributárias, competência tributária e impostos', 'x-fin-sistema-tributario'],
    ['x-fin-credito', 'Obrigação e crédito tributário, lançamento, suspensão e extinção', 'x-fin-tributos'],
    ['x-fin-divida', 'Dívida pública, operações de crédito e regra de ouro', 'lrf'],
    ['x-fin-arcabouco', 'Arcabouço fiscal (LC 200/2023) e metas fiscais', 'x-fin-divida'],
  ],
  'ambiental-urbanistico': [
    ['x-amb-principios', 'Princípios do Direito Ambiental e competências ambientais', 'constituicao-ambiental'],
    ['x-amb-residuos', 'Política Nacional de Resíduos Sólidos e saneamento básico', 'florestas-agua'],
    ['x-amb-fauna', 'Fauna, agrotóxicos, mineração e patrimônio cultural', 'unidades-conservacao'],
    ['x-amb-direito-urbanistico', 'Plano diretor, zoneamento, usucapião urbana e regularização fundiária', 'urbanismo'],
  ],
  extravagante: [
    ['x-ext-estatuto-pcd', 'Crimes de responsabilidade (Decreto-Lei 201/1967 e Lei 1.079/1950)', 'abuso'],
    ['x-ext-violencia', 'Crimes contra a criança: Lei Menino Bernardo, Lei Henry Borel e Marco Legal da Primeira Infância', 'eca'],
    ['x-ext-estatuto-cidade', 'Cibercrimes: Lei Carolina Dieckmann, Marco Civil e crimes cibernéticos', 'interceptacao'],
    ['x-ext-jogos', 'Contravenções penais (Decreto-Lei 3.688/1941)', 'racismo'],
    ['x-ext-estatuto-pol', 'Estatuto Geral das Guardas Municipais (Lei 13.022/2014)', 'seg-privada'],
    ['x-ext-fugas', 'Lei de Segurança Nacional revogada e crimes contra o Estado Democrático de Direito', 'lei-15358'],
  ],
  redacao: [
    ['x-red-argumentos', 'Tipos de argumento, tese e contra-argumento', 'estrutura'],
    ['x-red-proposta', 'Proposta de intervenção e o que bancas exigem', 'criterios-bancas'],
    ['x-red-oficial', 'Redação oficial na prática: ofício, memorando, requerimento e parecer', 'revisao-gramatical'],
    ['x-red-discursiva-tecnica', 'Questões discursivas técnicas: como estruturar a resposta e economizar linhas', 'pecas'],
  ],
  informatica: [
    ['x-inf-windows', 'Windows 10/11: área de trabalho, Explorador de Arquivos, atalhos e configurações', 'hardware-so'],
    ['x-inf-linux', 'Linux: distribuições, kernel, sistema de arquivos, permissões e comandos básicos', 'x-inf-windows'],
    ['x-inf-linux-comandos', 'Linux na prática: ls, cd, cp, mv, rm, chmod, grep, ps, kill e redirecionamentos', 'x-inf-linux'],
    ['x-inf-word', 'Editor de texto: Word e Writer (formatação, estilos, tabelas e atalhos)', 'office'],
    ['x-inf-excel', 'Planilhas: Excel e Calc (fórmulas, funções, referências e gráficos)', 'x-inf-word'],
    ['x-inf-excel-funcoes', 'Funções do Excel mais cobradas: SE, PROCV, SOMASE, CONT.SE, MÉDIA e ARRED', 'x-inf-excel'],
    ['x-inf-osi', 'Redes: modelo OSI, TCP/IP, endereçamento IP e portas', 'redes-internet'],
    ['x-inf-protocolos', 'Protocolos e serviços: HTTP, HTTPS, FTP, SMTP, POP3, IMAP, DNS e DHCP', 'x-inf-osi'],
    ['x-inf-equip-redes', 'Topologias, equipamentos de rede, Wi-Fi e tipos de rede (LAN, MAN, WAN)', 'x-inf-protocolos'],
    ['x-inf-malwares', 'Malwares e ataques: vírus, worm, trojan, ransomware, phishing e engenharia social', 'seguranca'],
    ['x-inf-defesa', 'Defesa: firewall, antivírus, IDS/IPS, VPN, senhas e backup', 'x-inf-malwares'],
    ['x-inf-colab', 'Ferramentas colaborativas: Google Workspace, Microsoft 365, Teams e videoconferência', 'nuvem-dados'],
    ['x-inf-ia', 'Inteligência artificial, aprendizado de máquina, big data e IoT', 'x-inf-colab'],
    ['x-inf-programacao', 'Lógica de programação, algoritmos e fluxogramas', 'banco-dados'],
    ['x-inf-sistemas', 'Sistemas de informação, governo digital e SEI (processo eletrônico)', 'lgpd-info'],
  ],
  'direitos-humanos': [
    ['x-dh-historia', 'História dos direitos humanos: Iluminismo, revoluções e pós-guerra', 'teoria'],
    ['x-dh-tpi', 'Tribunal Penal Internacional e Direito Internacional Humanitário', 'sistema-global'],
    ['x-dh-mulher', 'Proteção à mulher, igualdade racial, LGBT, pessoa idosa e pessoa com deficiência', 'grupos'],
    ['x-dh-refugiados', 'Refugiados, migrantes, trabalho escravo e tráfico de pessoas', 'x-dh-mulher'],
    ['x-dh-sistema-prisional', 'Direitos dos presos: Regras de Mandela, Bangkok e Tóquio', 'tortura-dh'],
  ],
  'medicina-legal': [
    ['ml-ined-identificacao', 'R.I.S.K Inéditas · Identificação Humana e Lei 12.037', 'pericia'],
    ['ml-ined-papiloscopia', 'R.I.S.K Inéditas · Papiloscopia e Datiloscopia', 'ml-ined-identificacao'],
    ['ml-ined-antropologia', 'R.I.S.K Inéditas · Antropologia Forense e Perfil Biológico', 'ml-ined-papiloscopia'],
    ['ml-ined-dna-custodia', 'R.I.S.K Inéditas · DNA, Cadeia de Custódia e Divisão da Medicina Legal', 'ml-ined-antropologia'],
    ['ml-ined-corpo-delito', 'R.I.S.K Inéditas · Corpo de Delito e Exame Pericial', 'ml-ined-dna-custodia'],
    ['ml-ined-pericia-peritos', 'R.I.S.K Inéditas · Perícia, Peritos, Vestígios e Cadeia de Custódia', 'ml-ined-corpo-delito'],
    ['ml-ined-atestado-notificacao', 'R.I.S.K Inéditas · Atestado, Notificação, Prontuário e Declaração de Óbito', 'ml-ined-pericia-peritos'],
    ['ml-ined-relatorio-parecer', 'R.I.S.K Inéditas · Relatório (Laudo e Auto), Parecer e Depoimento Oral', 'ml-ined-atestado-notificacao'],
    ['x-ml-documentos', 'Documentos médico-legais: atestado, relatório, parecer e laudo', 'pericia'],
    ['x-ml-identificacao', 'Identificação: papiloscopia, odontologia legal, DNA e genética forense', 'antropologia'],
    ['x-ml-psiquiatria', 'Transtornos mentais, dependência química e responsabilidade penal', 'psicopatologia'],
    ['x-ml-etica', 'Deontologia médica, responsabilidade profissional e erro médico', 'criminalistica'],
  ],
  criminologia: [
    ['cri-fgv-conceito', 'R.I.S.K Inéditas · Criminologia: conceito, objeto, método e funções (estilo FGV)', 'conceito'],
    ['cri-ce-conceito', 'R.I.S.K Inéditas · Criminologia: conceito, objeto, método e funções (Certo ou Errado, estilo Cebraspe)', 'cri-fgv-conceito'],
    ['cri-fgv-escolas', 'R.I.S.K Inéditas · Escolas criminológicas: clássica, positivista e outras (estilo FGV)', 'escolas'],
    ['cri-ce-escolas', 'R.I.S.K Inéditas · Escolas criminológicas: clássica, positivista e outras (Certo ou Errado, estilo Cebraspe)', 'cri-fgv-escolas'],
    ['cri-fgv-teorias', 'R.I.S.K Inéditas · Teorias sociológicas: consenso e conflito (estilo FGV)', 'teorias-sociologicas'],
    ['cri-ce-teorias', 'R.I.S.K Inéditas · Teorias sociológicas: consenso e conflito (Certo ou Errado, estilo Cebraspe)', 'cri-fgv-teorias'],
    ['cri-fgv-labelling', 'R.I.S.K Inéditas · Do labelling approach à criminologia crítica; sistema penal, cárcere e marginalidade social (estilo FGV)', 'labeling-critica'],
    ['cri-ce-labelling', 'R.I.S.K Inéditas · Do labelling approach à criminologia crítica; sistema penal, cárcere e marginalidade social (Certo ou Errado, estilo Cebraspe)', 'cri-fgv-labelling'],
    ['cri-fgv-vitimologia', 'R.I.S.K Inéditas · Vitimologia, vitimização e prevenção do delito (estilo FGV)', 'vitimologia'],
    ['cri-ce-vitimologia', 'R.I.S.K Inéditas · Vitimologia, vitimização e prevenção do delito (Certo ou Errado, estilo Cebraspe)', 'cri-fgv-vitimologia'],
    ['cri-fgv-policiamento', 'R.I.S.K Inéditas · Criminologia, policiamento e segurança pública no século XXI (estilo FGV)', 'policiamento'],
    ['cri-ce-policiamento', 'R.I.S.K Inéditas · Criminologia, policiamento e segurança pública no século XXI (Certo ou Errado, estilo Cebraspe)', 'cri-fgv-policiamento'],
    ['cri-fgv-consensual', 'R.I.S.K Inéditas · Modelo consensual de Justiça Criminal, justiça restaurativa e criminologia do reconhecimento (estilo FGV)', 'justica-reconhecimento'],
    ['cri-ce-consensual', 'R.I.S.K Inéditas · Modelo consensual de Justiça Criminal, justiça restaurativa e criminologia do reconhecimento (Certo ou Errado, estilo Cebraspe)', 'cri-fgv-consensual'],
    ['x-cri-historia', 'História da criminologia e biotipologia (Lombroso, Ferri e Garofalo)', 'escolas'],
    ['x-cri-ecologia', 'Escola de Chicago, teoria da anomia e subculturas delinquentes', 'teorias-sociologicas'],
    ['x-cri-vitima', 'Vitimodogmática, síndrome da mulher agredida e criminalidade organizada', 'vitimologia'],
    ['x-cri-politica', 'Política criminal, movimentos Lei e Ordem e Direito Penal do inimigo', 'justica-reconhecimento'],
    ['x-cri-crimes-modernos', 'Criminalidade moderna: crimes de colarinho branco, cibernéticos e facções', 'x-cri-politica'],
  ],
  fisica: [
    ['x-fis-vetores', 'Grandezas físicas, vetores e sistema de unidades', 'cinematica'],
    ['x-fis-gravitacao', 'Gravitação universal e leis de Kepler', 'dinamica'],
    ['x-fis-termodinamica', 'Termodinâmica: leis, gases e máquinas térmicas', 'termologia'],
    ['x-fis-eletromag', 'Eletrostática, circuitos elétricos, magnetismo e indução', 'eletricidade'],
    ['x-fis-modernas', 'Física moderna e noções de radiação', 'x-fis-eletromag'],
  ],
  geopolitica: [
    ['x-geo-historia-territorial', 'Formação territorial do Brasil e história das fronteiras', 'territorio'],
    ['x-geo-clima-relevo', 'Clima, relevo, hidrografia e vegetação do Brasil', 'biomas-dominios'],
    ['x-geo-energia', 'Matriz energética, mineração e recursos hídricos', 'transportes-economia'],
    ['x-geo-mundo', 'Geopolítica mundial: ONU, OTAN, BRICS e conflitos atuais', 'blocos-economicos'],
    ['x-geo-fronteiras', 'Faixa de fronteira, segurança de fronteiras e crimes transnacionais', 'x-geo-mundo'],
  ],
  'lingua-estrangeira': [
    ['x-le-ingles-verbos', 'Inglês: tempos verbais, modais e voz passiva', 'gramatica'],
    ['x-le-ingles-pronomes', 'Inglês: pronomes, preposições, artigos e phrasal verbs', 'x-le-ingles-verbos'],
    ['x-le-falsos-cognatos', 'Falsos cognatos e cognatos (inglês e espanhol)', 'espanhol-textos'],
  ],
  'etica-cidadania': [
    ['x-eti-cidadania', 'Cidadania, direitos civis, políticos e sociais', 'cidadania-transparencia'],
    ['x-eti-corrupcao', 'Corrupção, controle social e transparência', 'x-eti-cidadania'],
  ],
  literatura: [
    ['x-lit-trovadorismo', 'Trovadorismo, Humanismo, Classicismo e Quinhentismo', 'escolas-literarias'],
    ['x-lit-barroco', 'Barroco, Arcadismo e Romantismo', 'x-lit-trovadorismo'],
    ['x-lit-realismo', 'Realismo, Naturalismo, Parnasianismo e Simbolismo', 'x-lit-barroco'],
    ['x-lit-pre-modernismo', 'Pré-Modernismo e Vanguardas europeias', 'x-lit-realismo'],
    ['x-lit-contemporanea', 'Literatura contemporânea e literatura mineira', 'modernismo'],
    ['x-lit-poesia', 'Poesia moderna: Drummond, Cecília Meireles, João Cabral e Manuel Bandeira (análise)', 'x-lit-contemporanea'],
  ],
  administracao: [
    ['x-ad-escolas', 'Escolas da administração: clássica, humanística, estruturalista e contingencial', 'tga-funcoes'],
    ['x-ad-lideranca', 'Liderança, motivação, cultura e clima organizacional', 'gestao-pessoas'],
    ['x-ad-orcamento-publico', 'Orçamento público e ciclo orçamentário na gestão', 'adm-financeira'],
    ['x-ad-qualidade', 'Gestão da qualidade, 5S, PDCA, BSC e gestão por processos', 'x-ad-lideranca'],
    ['x-ad-projetos', 'Gestão de projetos: PMBOK, escopo, prazo e custos', 'x-ad-qualidade'],
  ],
  arquivologia: [
    ['x-arq-terminologia', 'Terminologia arquivística e tipos de arquivo (correntes, intermediários e permanentes)', null],
    ['x-arq-conarq', 'CONARQ, SINAR e legislação arquivística', null],
    ['x-arq-descricao', 'Descrição arquivística e instrumentos de pesquisa', null],
  ],
  'conhecimentos-gerais': [
    ['x-cg-politica', 'Organização política do Brasil atual e eleições', null],
    ['x-cg-economia', 'Economia brasileira: inflação, juros, PIB e política fiscal', null],
    ['x-cg-direitos', 'Questões sociais: segurança pública, saúde, educação e desigualdade', null],
  ],
  'saude-publica': [
    ['x-sp-epidemiologia', 'Epidemiologia: indicadores, medidas de frequência e estudos', null],
    ['x-sp-financiamento', 'Financiamento do SUS, regionalização e controle social', null],
    ['x-sp-ciclos', 'Saúde da criança, da mulher, do idoso e saúde mental', null],
  ],
  'prf-multimodal': [
    ['x-prf-transporte', 'Matriz de transporte brasileira e logística de cargas', 'geografia-amazonia'],
  ],
};

export function catalogar(m) {
  const c = CATALOGO[m.id]; if (!c) return m;
  const ordem = [...(c.ordem || [])];
  const idDe = (x) => (Array.isArray(x) ? x[0] : x);
  for (const [id, titulo, depois] of EXTRAS[m.id] || []) {
    if (ordem.some((x) => idDe(x) === id)) continue;
    const k = depois ? ordem.findIndex((x) => idDe(x) === depois) : -1;
    if (k < 0) ordem.push([id, titulo]); else ordem.splice(k + 1, 0, [id, titulo]);
  }
  const tem = new Set(m.assuntos.map((a) => a.id));
  const novos = ordem.filter((x) => Array.isArray(x) && !tem.has(x[0])).map(([id, titulo]) => ({
    id, titulo, arts: '', chaves: [], quiz: [], _novo: true,
    html: '<p>Este assunto faz parte do conteúdo programático da matéria. O material de estudo está em preparação; você já pode registrar as questões que fizer sobre ele.</p>',
  }));
  const pos = new Map(ordem.map((x, i) => [idDe(x), i]));
  const todos = [...m.assuntos, ...novos].map((a, i) => ({ a, i })).sort((x, y) => (pos.get(x.a.id) ?? 1000 + x.i) - (pos.get(y.a.id) ?? 1000 + y.i)).map((x) => x.a);
  return { ...m, nome: c.nome, assuntos: todos };
}

// Lista de matérias para escolher (cronômetro, horas, registro): nomes corretos, sem repetir, em ordem alfabética
export function listaMaterias(nomes) {
  const m = new Map();
  for (const n of nomes) { if (!n || !String(n).trim()) continue; const c = nomePadrao(n); if (!m.has(norm(c))) m.set(norm(c), c); }
  return [...m.values()].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}
