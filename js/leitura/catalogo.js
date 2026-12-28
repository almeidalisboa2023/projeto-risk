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
export function catalogar(m) {
  const c = CATALOGO[m.id]; if (!c) return m;
  const ordem = c.ordem || [];
  const tem = new Set(m.assuntos.map((a) => a.id));
  const novos = ordem.filter((x) => Array.isArray(x) && !tem.has(x[0])).map(([id, titulo]) => ({
    id, titulo, arts: '', chaves: [], quiz: [], _novo: true,
    html: '<p>Este assunto faz parte do conteúdo programático da matéria. O material de estudo está em preparação; você já pode registrar as questões que fizer sobre ele.</p>',
  }));
  const pos = new Map(ordem.map((x, i) => [Array.isArray(x) ? x[0] : x, i]));
  const todos = [...m.assuntos, ...novos].map((a, i) => ({ a, i })).sort((x, y) => (pos.get(x.a.id) ?? 1000 + x.i) - (pos.get(y.a.id) ?? 1000 + y.i)).map((x) => x.a);
  return { ...m, nome: c.nome, assuntos: todos };
}

// Lista de matérias para escolher (cronômetro, horas, registro): nomes corretos, sem repetir, em ordem alfabética
export function listaMaterias(nomes) {
  const m = new Map();
  for (const n of nomes) { if (!n || !String(n).trim()) continue; const c = nomePadrao(n); if (!m.has(norm(c))) m.set(norm(c), c); }
  return [...m.values()].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}
