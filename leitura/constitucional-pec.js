// Direito Constitucional — Emenda Constitucional nº 142, de 3/12/2026 (antiga PEC 18/2025, "EC 142/2026").
// Promulgada pelas Mesas da Câmara e do Senado; em vigor desde a publicação (DOU, edição extra, 3/12/2026).
import { cartoes, passos, COR } from './figuras.js';
import { peg, box, dica, C, E } from './blocos.js';

const STATUS = 'promulgada em 3/12/2026 (antiga PEC 18/2025, aprovada pela Câmara em 4/3/2026 e pelo Senado em 3/11/2026) · em vigor desde a publicação';
const P = (t) => `<h3 class="lt-aula lt-pec">🆕 Emenda Constitucional nº 142/2026 (Segurança Pública)</h3><p class="lt-pec-st"><b>Situação:</b> ${STATUS}. A emenda entrou em vigor na data da publicação (art. 6º) e já integra o texto da Constituição. Era conhecida como “EC 142/2026”; a banca agora cobra pelo número da emenda.</p>${t}`;

export const PEC = {
  'defesa-estado': {
    html: P(`
<h3>O que muda no art. 144</h3>
<p>O novo <i>caput</i> diz que a segurança pública, dever do Estado, direito e responsabilidade de todos, é exercida em <b>regime de cooperação federativa</b>, por meio da atuação <b>integrada e descentralizada</b> dos órgãos da lista.</p>
<table class="tab"><tr><th>Órgão</th><th>Antes</th><th>Com a EC 142/2026</th></tr>
<tr><td>Polícia Ferroviária Federal (III)</td><td>órgão próprio, nunca estruturado</td><td><b>revogada</b>; os profissionais da segurança ferroviária vão para a <b>PRF</b>, com direito de opção</td></tr>
<tr><td><b>PRF</b> (§2º)</td><td>patrulhamento ostensivo das <b>rodovias</b> federais</td><td>policiamento ostensivo das <b>rodovias, ferrovias e hidrovias</b> federais, ressalvadas as competências das Forças Armadas</td></tr>
<tr><td><b>Polícia Federal</b> (§1º, I)</td><td>infrações contra bens, serviços e interesses da União</td><td>inclui expressamente o <b>meio ambiente</b> e as infrações de repercussão interestadual ou internacional, como as de <b>organizações criminosas e milícias privadas</b>, sem prejuízo das polícias estaduais e do MP</td></tr>
<tr><td><b>Polícias penais</b> (§5º-A)</td><td>segurança dos estabelecimentos penais</td><td>órgãos de <b>natureza civil</b>, estruturados em carreira, com <b>custódia, ordem, disciplina e segurança</b> dos estabelecimentos penais</td></tr>
<tr><td><b>Polícias municipais</b> (VII e §8º-A)</td><td>não existiam</td><td>novo órgão do art. 144</td></tr></table>
${box('Novas missões da PRF (§2º-A)', 'O emprego da PRF poderá ser autorizado ou determinado pela União, nos termos da lei, para:<ol><li>policiamento ostensivo na proteção de <b>bens, serviços e instalações federais</b> e de interesse da União (ressalvados os sob administração militar);</li><li><b>auxílio</b> aos órgãos de segurança estaduais ou distritais, quando <b>requerido pelos Governadores</b>;</li><li>atuação em cooperação no SUSP em <b>calamidade pública ou desastre</b>.</li></ol>')}
<h3>Polícias municipais (§8º-A)</h3>
<p>Os Municípios <b>poderão</b> constituir polícias municipais, de <b>natureza civil</b>, organizadas em carreira, para <b>policiamento ostensivo e comunitário</b>.</p>
${passos([['Acreditação', 'periódica, pelo Conselho Estadual de Segurança Pública e Defesa Social, conforme padronização nacional em lei federal'], ['Município elegível', 'capacidade financeira com receita própria; se já tem guarda, cumprir integralmente a lei do §8º; formação nos parâmetros nacionais; pactuação de integração do policiamento'], ['Sem sobreposição', 'é vedado ter, no mesmo Município, dois órgãos municipais de segurança com atribuições sobrepostas'], ['Quadro', 'só por concurso público ou pela transformação dos cargos da guarda que já cumprir o §8º-A (art. 2º da EC 142/2026)']])}
<ul><li>Guardas e polícias municipais ficam sujeitas ao <b>controle externo do Ministério Público</b> (§8º-B).</li><li>Os entes que tiverem guardas ou polícias municipais devem instituir <b>ouvidorias</b> com autonomia (§14).</li></ul>
<h3>Outras novidades do art. 144</h3>
<ul><li><b>§5º-B</b>: aos órgãos do <b>sistema socioeducativo</b> dos Estados e do DF cabem a segurança e a gestão das unidades socioeducativas.</li><li><b>§6º</b>: PMs e bombeiros (forças auxiliares e reserva do Exército) subordinam-se, com as polícias civis, penais e o socioeducativo, aos <b>Governadores</b>.</li><li><b>§11 e §12</b>: a União institui o <b>Fundo Nacional de Segurança Pública</b> e o <b>Fundo Penitenciário Nacional</b> e repassa <b>50%</b> de cada um a Estados e DF, como transferência obrigatória, sem convênio.</li><li><b>§13</b>: a responsabilidade funcional dos profissionais é apurada por <b>corregedorias com autonomia</b>.</li><li><b>§15</b>: competências comuns a todos os órgãos: enviar ao Judiciário, por sistema eletrônico, o registro das <b>infrações de menor potencial ofensivo</b>; conduzir o preso em flagrante ou por mandado à polícia judiciária; conduzir quem descumpre medida cautelar, protetiva, disciplinar ou socioeducativa.</li></ul>
<h3>SUSP e Sistema de Políticas Penais</h3>
${cartoes([['🔗', 'Art. 144-A: SUSP', 'cooperação federativa para prevenção, persecução e execução penal; força-tarefa (com participação do MP), interoperabilidade de sistemas, compartilhamento de informações; atos da força-tarefa valem em todo o território de atuação', COR.azul], ['🔐', 'Art. 144-B: Políticas Penais', 'custódia, ordem, disciplina, correição, reeducação e integração social dos apenados; a polícia penal aloca e transfere presos, exerce polícia administrativa na execução penal, aplica o regime disciplinar e opera tecnologias de segurança', COR.verde]])}
<p>Pelo art. 144-A, §3º, a investidura em cargos de segurança pública e inteligência terá requisitos especiais, como <b>pesquisa social e exame psicológico</b>. E os órgãos dos incisos I a VI devem prevenir e reprimir as infrações de <b>organizações criminosas, milícias privadas e contra o meio ambiente</b> (§5º).</p>
<h3>Dinheiro da segurança: fundos e ADCT</h3>
<ul><li><b>Art. 144, §11</b>: a União institui o <b>Fundo Nacional de Segurança Pública</b> e o <b>Fundo Penitenciário Nacional</b>; os recursos podem ser distribuídos a Estados, DF e <b>Municípios</b>, inclusive para <b>operações de GLO</b>, na forma da lei.</li>
<li><b>§12</b>: repasse obrigatório, sem convênio, de <b>50% do FNSP</b> e <b>50% do Fundo Penitenciário</b> a Estados e DF. No Penitenciário, ficam de fora as despesas de <b>custeio e investimento</b> do órgão executivo da política penitenciária nacional.</li>
<li><b>ADCT, art. 76, §6º</b>: a <b>DRU</b> não alcança as receitas destinadas a esses fundos (nem ao fundo do pré-sal e aos recursos da Lei 12.858/2013).</li>
<li><b>ADCT, art. 139</b>: é <b>vedado</b> limitar (contingenciar) a execução das fontes vinculadas aos fundos e ao <b>Funapol</b> (fundo da Polícia Federal), salvo frustração de arrecadação; vedado também colocá-las em reserva de contingência; e vedado transpor os recursos para o Tesouro (o saldo fica na conta do fundo).</li>
<li><b>ADCT, art. 140</b>: <b>10% do superávit financeiro do Fundo Social</b> vão aos fundos do §11, de forma não reembolsável, também sujeitos ao repasse de 50%. A regra entra <b>gradualmente: 1/3 ao ano a partir de 2027</b>, integral em <b>2029</b>.</li></ul>
<h3>Disposições finais da emenda</h3>
<ul><li><b>Art. 2º</b>: o quadro das polícias municipais é preenchido <b>só por concurso público</b> e pela <b>transformação dos cargos</b> das guardas que já cumprirem o §8º-A.</li>
<li><b>Art. 3º</b>: os profissionais de <b>segurança pública ferroviária</b> da Portaria MJ nº 76/2012 (e quem comprovar vínculo igual até a data da emenda) são <b>transferidos para a PRF</b>, na forma da lei, com <b>direito de opção</b> pelo cargo ou função atual.</li>
<li><b>Art. 5º</b>: revoga o <b>inciso III</b> do <i>caput</i> e o <b>§3º</b> do art. 144 (polícia ferroviária federal). <b>Art. 6º</b>: vigência na data da publicação.</li></ul>
<h3>SUSP: o que a lei vai detalhar (art. 144-A, §2º)</h3>
<p>A lei do §7º do art. 144 organizará o SUSP com, no mínimo: planejamento pactuado e atuação descentralizada; <b>registro simplificado</b> de infrações de menor potencial ofensivo; regras para compra de <b>material de natureza militar</b>; e <b>regime jurídico especial</b> para tratamento e compartilhamento de dados (inclusive sigilosos), tecnologias avançadas e <b>proteção de agentes públicos e colaboradores</b> (e familiares) no enfrentamento de organizações criminosas de alta periculosidade.</p>
<h3>Sistema de Políticas Penais (art. 144-B)</h3>
<p>Conjunto de órgãos e políticas para custódia, ordem e disciplina, correição, reeducação e integração social dos apenados. Cabe ao <b>Poder Executivo de cada ente, por meio da polícia penal</b>: alocar e transferir presos por critérios técnicos e legais; exercer polícia administrativa no sistema de execução penal; executar o <b>regime disciplinar interno</b> e aplicar sanções administrativas; organizar visitas e atendimento jurídico e escolar; operar tecnologias de segurança.</p>
${peg('<b>Ferroviária</b> some do art. 144, mas <b>não some a ferrovia</b>: a PRF assume o policiamento ostensivo das ferrovias federais. E a <b>regulação</b> do transporte ferroviário continua com a ANTT.')}
${dica('PRF com a EC 142/2026: “<b>RO-FE-HI</b>” — ROdovias, FErrovias e HIdrovias federais.')}
${peg('A EC 142/2026 <b>não</b> transforma automaticamente as guardas em polícias. O Município <b>pode</b> criar a polícia municipal se cumprir os requisitos, e a guarda só é transformada se já atender ao §8º-A. Também <b>não</b> reduziu a maioridade penal: o Senado separou essas emendas para outra PEC.')}`),
    quiz: [
      C('Segundo a EC 142/2026, a PRF passa a exercer o policiamento ostensivo das rodovias, ferrovias e hidrovias federais.', 'Novo art. 144, §2º.'),
      E('A EC 142/2026 transforma automaticamente todas as guardas municipais em polícias municipais.', 'É faculdade do Município, com requisitos; a transformação de cargos só ocorre para guarda que já cumpra o §8º-A.'),
      C('Pela EC 142/2026, as guardas e as polícias municipais estão sujeitas ao controle externo do Ministério Público.', 'Novo §8º-B.'),
      E('Pela EC 142/2026, a polícia municipal terá natureza militar.', 'Natureza civil.'),
      C('A EC 142/2026 prevê que a União repasse a Estados e DF 50% dos recursos do Fundo Nacional de Segurança Pública, independentemente de convênio.', 'Novo §12.'),
      E('A EC 142/2026 mantém a Polícia Ferroviária Federal como órgão autônomo do art. 144.', 'O inciso III é revogado; o pessoal vai para a PRF.'),
      C('A EC 142/2026 revogou o inciso III do caput e o §3º do art. 144 da Constituição, extinguindo a polícia ferroviária federal como órgão de segurança pública previsto no texto constitucional.', 'Art. 5º da EC 142/2026.'),
      E('Pela EC 142/2026, os profissionais de segurança pública ferroviária foram demitidos e substituídos por concursados da PRF.', 'São transferidos para quadros da PRF, na forma da lei, com direito de opção pelo cargo ou função atual (art. 3º).'),
      C('Pela EC 142/2026, o emprego da PRF poderá ser autorizado ou determinado pela União, nos termos da lei, para prestar auxílio a órgãos estaduais ou distritais quando requerido por seus Governadores.', 'Art. 144, §2º-A, II.'),
      E('A EC 142/2026 permite que a União determine o emprego da PRF em auxílio a polícia estadual mesmo sem requerimento do Governador.', 'O auxílio depende de requerimento dos Governadores (§2º-A, II).'),
      C('Em estado de calamidade pública ou desastre, a PRF pode atuar em cooperação com os demais órgãos do SUSP, nos termos do art. 144, §2º-A, III.', 'Incluído pela EC 142/2026.'),
      E('A EC 142/2026 autoriza qualquer Município a criar polícia municipal, bastando decisão da Câmara de Vereadores.', 'Exige acreditação, capacidade financeira com receita própria, formação conforme parâmetros nacionais, pactuação prévia e cumprimento da legislação das guardas.'),
      C('Segundo o art. 144, §8º-A, III, é vedada a coexistência, no mesmo Município, de órgão municipal de segurança pública com atribuições sobrepostas.', 'EC 142/2026.'),
      E('O quadro das polícias municipais poderá ser preenchido por contratação temporária e por concurso, à escolha do Município.', 'Só por concurso público e pela transformação dos cargos das guardas que já cumpriram o §8º-A (art. 2º da EC).'),
      C('Os recursos do Fundo Penitenciário Nacional repassados obrigatoriamente a Estados e DF (50%) excluem as despesas de custeio e de investimento do órgão executivo da política penitenciária nacional.', 'Art. 144, §12, II.'),
      E('A EC 142/2026 proíbe o repasse de recursos dos fundos de segurança pública aos Municípios.', 'Podem ser distribuídos aos Municípios, inclusive para operações de GLO (§11).'),
      C('A EC 142/2026 vedou o contingenciamento das fontes vinculadas ao FNSP, ao Fundo Penitenciário e ao Funapol, salvo frustração na arrecadação das receitas.', 'ADCT, art. 139, I.'),
      E('A destinação de 10% do superávit do Fundo Social aos fundos de segurança pública vale integralmente já a partir do exercício de 2027.', 'Entra à proporção de 1/3 ao ano, a partir de 2027, chegando ao total em 2029 (ADCT, art. 140, §2º).'),
      C('As corregedorias dos órgãos de segurança pública apuram a responsabilidade funcional dos profissionais, com autonomia, sem prejuízo do poder disciplinar hierárquico.', 'Art. 144, §13.'),
      E('Compete apenas à Polícia Federal conduzir à autoridade de polícia judiciária a pessoa presa em flagrante.', 'É competência comum de todos os órgãos de segurança pública (§15, II).'),
      C('A investidura em cargos de segurança pública e inteligência observará requisitos especiais, como a pesquisa social e o exame psicológico, nos termos da lei.', 'Art. 144-A, §3º.'),
      E('Segundo o art. 144-B, a polícia penal é a única responsável pelo Sistema de Políticas Penais, sem participação do Poder Executivo do ente.', 'Cabe ao Poder Executivo de cada ente, por meio da respectiva polícia penal.'),
    ],
  },

  'direitos-individuais': {
    html: P(`
<h3>Novos incisos do art. 5º</h3>
<ul><li><b>XLVI-A</b>: a lei definirá as atividades próprias de <b>organizações criminosas de alta periculosidade</b> (comando ou facção, organização paramilitar, milícia privada) e disciplinará <b>sanções mais gravosas e regime legal especial</b> para integrantes e líderes, proporcionais à posição hierárquica, e para autores de crimes de alta lesividade com violência ou grave ameaça, em especial contra a vida e a dignidade sexual de mulheres, crianças e adolescentes. A lei deverá tratar, entre outros pontos, de:<ul><li>prisão em estabelecimento de <b>segurança máxima</b>, se necessário em RDD;</li><li>restrição ou vedação de <b>progressão de regime, liberdade provisória</b> (inclusive na audiência de custódia) e <b>acordo de não persecução penal</b>, em razão de reiteração e perigo da liberdade;</li><li>restrição ou vedação de penas alternativas, sursis, livramento condicional, remição e <b>saída temporária</b>;</li><li>medidas cautelares patrimoniais e <b>expropriação sem indenização</b> de bens ligados às atividades criminosas;</li><li>responsabilização da <b>pessoa jurídica</b> envolvida e proteção ao <b>noticiante</b> (denunciante).</li></ul></li>
<li><b>LXXX</b>: às <b>vítimas</b> de infração penal é assegurada tutela judicial efetiva: proteção, informação, assistência, acesso à justiça e participação no processo penal, especialmente às mulheres.</li>
<li><b>LXXXI</b>: a pena será imposta e executada com o rigor necessário para a justiça à vítima, a reparação do dano e a proteção da sociedade.</li></ul>
${peg('O inciso XLVI-A é norma de eficácia <b>limitada</b>: ele manda a <b>lei</b> definir e disciplinar. Sozinho, não veda progressão nem saída temporária de ninguém.')}`),
    quiz: [
      C('O texto da EC 142/2026 assegura às vítimas de infração penal direitos à proteção, à informação, à assistência, ao acesso à justiça e à participação no processo penal.', 'Novo art. 5º, LXXX.'),
      E('O novo inciso XLVI-A do art. 5º, introduzido pela EC 142/2026, veda diretamente, sem necessidade de lei, a progressão de regime aos integrantes de facções.', 'Remete à lei.'),
      C('O art. 5º, XLVI-A, prevê que a lei trate da expropriação, sem indenização, de bens e valores envolvidos com as atividades criminosas, com destinação a fundo especial.', 'Alínea e.'),
      E('O art. 5º, XLVI-A, prevê que apenas pessoas físicas serão responsabilizadas, ficando a pessoa jurídica imune.', 'Alínea f: responsabilização civil, penal e administrativa da pessoa jurídica, sem prejuízo da dos dirigentes.'),
      C('O art. 5º, LXXXI, dispõe que a pena será imposta e executada com o rigor necessário à justiça à vítima, à reparação do dano e à proteção da sociedade, com vistas à prevenção de novo ilícito.', 'EC 142/2026.'),
    ],
  },

  nacionalidade: {
    html: P(`
<h3>Nova hipótese de suspensão dos direitos políticos (art. 15, III-A)</h3>
<p>A EC 142/2026 acrescenta a <b>prisão provisória, durante o período de recolhimento</b>, às hipóteses de perda ou suspensão dos direitos políticos. Hoje só a <b>condenação criminal transitada em julgado</b> suspende; com a emenda, o preso provisório também fica com os direitos políticos suspensos enquanto estiver recolhido.</p>`),
    quiz: [C('O texto da EC 142/2026 inclui a prisão provisória, durante o recolhimento, entre as hipóteses de suspensão dos direitos políticos.', 'Novo art. 15, III-A.')],
  },

  uniao: {
    html: P(`
<h3>Competências que entram com a EC 142/2026</h3>
<table class="tab"><tr><th>Artigo</th><th>Novidade</th></tr>
<tr><td>22 (privativa da União)</td><td>XXII: competência da <b>polícia federal e da polícia rodoviária federal</b>; XXXI: <b>normas gerais da atividade de inteligência</b></td></tr>
<tr><td>23 (comum)</td><td>XIII: prover os meios para a segurança pública e defesa social; XIV: instituir <b>conselhos de segurança pública</b> (colegiados permanentes e consultivos); XV: estabelecer políticas e planos de segurança, ouvidos os conselhos</td></tr>
<tr><td>24 (concorrente)</td><td>XVII: <b>segurança pública e defesa social</b>; XVIII: forças-tarefa; XIX: organização, competências, formação, garantias, direitos e deveres das <b>polícias e das guardas municipais</b>; XX: órgãos do sistema socioeducativo</td></tr></table>
${peg('Segurança pública passa a ser competência <b>concorrente</b> (art. 24): a União edita normas gerais e os Estados suplementam. Lembre que o art. 24 não inclui os Municípios, mas a competência <b>comum</b> do art. 23 inclui.')}`),
    quiz: [C('Pela EC 142/2026, segurança pública e defesa social passam a figurar entre as matérias de competência legislativa concorrente.', 'Novo art. 24, XVII.')],
  },

  legislativo: {
    html: P(`
<h3>Novas competências exclusivas do Congresso (art. 49)</h3>
<ul><li><b>V-A</b>: sustar atos normativos do <b>CNJ e do CNMP</b> que exorbitem do poder regulamentar em matéria de <b>segurança pública, direito penal, direito processual penal e direito penitenciário</b>.</li><li><b>X-A</b>: fiscalizar e controlar a <b>atividade de inteligência</b>.</li></ul>`),
    quiz: [C('O texto da EC 142/2026 permite ao Congresso sustar atos normativos do CNJ que exorbitem do poder regulamentar em matéria penal.', 'Novo art. 49, V-A.')],
  },

  executivo: {
    html: P(`<p>Nova atribuição privativa do Presidente: <b>fixar a Política Nacional de Inteligência</b> (art. 84, XXIX).</p>`),
    quiz: [],
  },

  judiciario: {
    html: P(`<p>O CNJ continua podendo expedir atos regulamentares, mas o novo art. 103-B, §4º, I, <b>veda a adoção de medidas que atentem contra as competências do Congresso Nacional</b>. A mesma ressalva vale para o <b>CNMP</b> (art. 130-A, §2º, I).</p>`),
    quiz: [],
  },

  'administracao-publica': {
    html: P(`<p>Novo art. 40, §7º: a pensão por morte ou invalidez dos servidores será concedida nos termos da lei do respectivo ente, que poderá tratar de forma <b>mais favorável</b> a morte dos servidores da segurança pública (os do §4º-B) <b>decorrente do exercício da função ou em razão dela</b>.</p>`),
    quiz: [],
  },
};
