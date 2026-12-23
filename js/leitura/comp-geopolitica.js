// Geopolítica: texto de aula e questões (meta: 25 min de leitura e 50 questões por tópico).
import { peg, box } from './blocos.js';

const tab = (cab, linhas) => `<table class="tab"><tr>${cab.map((c) => `<th>${c}</th>`).join('')}</tr>${linhas.map((l) => `<tr>${l.map((c, i) => `<td>${i === 0 ? `<b>${c}</b>` : c}</td>`).join('')}</tr>`).join('')}</table>`;
const lista = (itens) => `<ul>${itens.map((i) => `<li>${i}</li>`).join('')}</ul>`;
const C = (p, x, e) => ({ p, c: true, x, e });
const E = (p, x, e) => ({ p, c: false, x, e });
const M = (p, alts, r, x, e) => ({ p, alts, r, x, e, n: alts.map((_, i) => (i === r ? 'Correta.' : 'Incorreta.')) });

export const GEO = {
  territorio: {
    meta: { min: 25, q: 50 },
    html: `<h3 class="lt-aprof">🌎 Aula completa: o território brasileiro</h3>
<p>O território é o elemento físico do Estado: o espaço sobre o qual o Estado exerce sua soberania. Em provas de Geopolítica, o tema aparece em três camadas: <b>dimensões e limites</b> (quanto, onde e com quem), <b>domínio marítimo e aéreo</b> (o que pertence ao Brasil além da terra) e <b>organização do espaço</b> (como o país se divide e por que se divide assim). Para quem vai atuar em rodovias federais, há uma quarta camada, a <b>faixa de fronteira</b>, onde a presença do Estado tem importância estratégica.</p>

<h3>1. Dimensões e posição do Brasil</h3>
<p>O Brasil tem cerca de <b>8,5 milhões de km²</b>, o <b>quinto maior país do mundo</b> em extensão, atrás de Rússia, Canadá, China e Estados Unidos. É o maior país da América do Sul e ocupa quase metade (aproximadamente 47%) do continente. O território é cortado pela linha do Equador no Norte e pelo Trópico de Capricórnio no Sul, e fica quase todo no hemisfério sul e no hemisfério ocidental.</p>
${tab(['Ponto extremo', 'Localização', 'Estado'], [
  ['Norte', 'Nascente do rio Ailã, no Monte Caburaí', 'Roraima'],
  ['Sul', 'Arroio Chuí', 'Rio Grande do Sul'],
  ['Leste', 'Ponta do Seixas', 'Paraíba'],
  ['Oeste', 'Nascente do rio Moa, na Serra da Contamana', 'Acre'],
])}
<p>Pela posição geográfica, o Brasil tem a <b>maior parte do território na zona intertropical</b> (cerca de 92%), o que explica os climas quentes predominantes. Apenas uma pequena faixa ao Sul fica na zona temperada do Sul. O território é cortado pelo <b>Equador</b> (extremo norte, nos estados do Amapá, Pará, Amazonas e Roraima) e pelo <b>Trópico de Capricórnio</b> (passa por São Paulo, Paraná e Mato Grosso do Sul).</p>
<p>A <b>extensão em latitude e em longitude é parecida</b>: cerca de 4.300 km de Norte a Sul e de 4.300 km de Leste a Oeste, o que é uma característica de país de formato compacto, quase quadrangular. Já a costa é muito extensa: cerca de <b>7.400 km</b> em linha reta, passando de 9.000 km se forem contadas as reentrâncias.</p>

<h3>2. Fusos horários</h3>
<p>Pela extensão em longitude, o território abrange <b>quatro fusos horários</b>: UTC−2 (as ilhas oceânicas, como Fernando de Noronha, Trindade e Martim Vaz), UTC−3 (a hora oficial de Brasília, que vale para a maior parte do país), UTC−4 (Amazonas, em sua maior parte, Roraima, Rondônia, Mato Grosso e Mato Grosso do Sul) e UTC−5 (o Acre e o extremo sudoeste do Amazonas). A distribuição é fixada em lei federal e já mudou mais de uma vez: a Lei 12.876/2013 restabeleceu a hora do Acre.</p>

<h3>3. As fronteiras terrestres</h3>
<p>O Brasil faz fronteira com <b>10 países da América do Sul</b>: todos, exceto <b>Chile e Equador</b>. Também tem fronteira com a <b>Guiana Francesa</b>, departamento ultramarino da França, ao norte do Amapá, no rio Oiapoque. Por isso, em um sentido político, o país é vizinho da França e da União Europeia.</p>
${tab(['País vizinho', 'Principais estados na fronteira', 'Observações de prova'], [
  ['Uruguai', 'Rio Grande do Sul', 'Fronteira seca e fluvial; cidades-gêmeas como Santana do Livramento e Rivera.'],
  ['Argentina', 'Rio Grande do Sul, Santa Catarina, Paraná', 'Os rios Uruguai e Iguaçu delimitam boa parte do trecho; Foz do Iguaçu fica na Tríplice Fronteira.'],
  ['Paraguai', 'Paraná e Mato Grosso do Sul', 'Fronteira com Ponta Porã e Pedro Juan Caballero; rios Paraná e Paraguai; Itaipu, no rio Paraná.'],
  ['Bolívia', 'Mato Grosso do Sul, Mato Grosso, Rondônia, Acre', 'É a <b>maior extensão de fronteira</b> do Brasil, com cerca de 3.400 km.'],
  ['Peru', 'Acre e Amazonas', 'Fronteira amazônica, com forte presença do rio.'],
  ['Colômbia', 'Amazonas', 'Tríplice fronteira com o Peru em Tabatinga; Letícia fica do lado colombiano.'],
  ['Venezuela', 'Amazonas e Roraima', 'Passa pelo Monte Roraima e pela Serra de Pacaraima.'],
  ['Guiana', 'Roraima e Pará', 'Fronteira de pequena extensão, mas com a ponte do rio Takutu em Bonfim.'],
  ['Suriname', 'Pará e Amapá', 'Fronteira de floresta, de difícil acesso.'],
  ['Guiana Francesa (França)', 'Amapá', 'Ponte Binacional sobre o rio Oiapoque, entre Oiapoque e Saint-Georges.'],
])}
<p>As fronteiras terrestres somam cerca de <b>15.700 km</b>, e a fronteira com a Bolívia é a maior. Em parte, os limites seguem rios, divisores de água (as chamadas <b>fronteiras naturais</b>) e, em parte, linhas convencionais ou retas traçadas em mapa (<b>fronteiras artificiais</b>). Em geral, a fronteira com o Uruguai, a Argentina e o Paraguai é mais fluvial, enquanto as amazônicas são mais marcadas pelos divisores de águas.</p>

<h3>4. Como o território foi formado</h3>
<p>A formação territorial é cobrada como história política, e a banca gosta de ligar cada tratado a uma ideia-chave.</p>
${tab(['Marco', 'Data', 'Ideia'], [
  ['Tratado de Tordesilhas', '1494', 'Dividiu as terras entre Portugal e Espanha por uma linha a 370 léguas a oeste de Cabo Verde. A ocupação real, porém, ultrapassou muito essa linha.'],
  ['Tratado de Madri', '1750', 'Consagrou o <b>uti possidetis</b> (quem ocupa de fato, possui de direito), em boa parte pela ação diplomática de Alexandre de Gusmão. Desenhou a base do Brasil atual.'],
  ['Tratados do século XIX', '1800 a 1900', 'Definiram, após a independência, a fronteira sul e as bacias do Prata e da Amazônia.'],
  ['Questão do Acre e Tratado de Petrópolis', '1903', 'O Acre, ocupado por seringueiros brasileiros, estava em território boliviano. O Brasil o incorporou mediante indenização e a promessa de construir a ferrovia Madeira-Mamoré. A negociação teve o <b>Barão do Rio Branco</b> como figura central.'],
  ['Questão de Palmas e do Amapá', 'Final do século XIX', 'Arbitragens internacionais favoráveis ao Brasil nas disputas com a Argentina e com a França.'],
])}
<p>O Barão do Rio Branco, ministro das Relações Exteriores de 1902 a 1912, é lembrado como o grande <b>consolidador das fronteiras</b> por meios diplomáticos: negociação, arbitragem e tratados. A tradição da política externa brasileira de resolver as fronteiras sem guerra e respeitando o direito internacional é um tema de prova.</p>

<h3>5. O mar e o espaço aéreo</h3>
<p>O território do Estado não é só terra. A soberania alcança o <b>mar territorial</b>, o <b>espaço aéreo</b> sobrejacente e o leito e o subsolo desse mar. Além dele, o Estado tem direitos de natureza diferente. O regime vem da <b>Convenção das Nações Unidas sobre o Direito do Mar</b> (Montego Bay, 1982), incorporada pelo Brasil, e da <b>Lei 8.617/1993</b>.</p>
${tab(['Zona', 'Largura (contada das linhas de base)', 'O que o Brasil tem'], [
  ['Mar territorial', '12 milhas marítimas', 'Soberania plena (inclusive sobre o espaço aéreo e o subsolo), com o direito de <b>passagem inocente</b> para navios de outros países.'],
  ['Zona contígua', 'De 12 a 24 milhas', 'Poder de fiscalização para evitar e reprimir infrações aduaneiras, fiscais, de imigração e sanitárias.'],
  ['Zona econômica exclusiva (ZEE)', 'Até 200 milhas', 'Direitos de soberania para explorar e aproveitar os recursos naturais (vivos e não vivos), mas <b>não</b> soberania sobre a área: os outros países têm liberdade de navegação e de sobrevoo.'],
  ['Plataforma continental', 'Até 200 milhas, podendo chegar a 350 milhas', 'Direitos exclusivos sobre o leito e o subsolo marinhos, com os recursos minerais e petrolíferos (como o pré-sal).'],
  ['Alto-mar', 'Além da ZEE', 'Águas internacionais, de uso comum.'],
])}
<p>A área marítima sob jurisdição brasileira é chamada de <b>Amazônia Azul</b>: cerca de <b>3,6 milhões de km²</b> de ZEE, que chegam a aproximadamente <b>5,7 milhões de km²</b> se for somada a plataforma continental estendida que o Brasil pleiteia na ONU. A ideia é a de uma "segunda Amazônia", marítima, com petróleo, pesca e biodiversidade. A comparação com a Amazônia verde ajuda a lembrar a relevância estratégica do tema.</p>
<p>As <b>linhas de base</b> são a linha da baixa-mar ao longo da costa, tal como indicada nas cartas náuticas oficiais. O mar territorial é medido a partir delas.</p>
${box('Passagem inocente', '<p>Um navio de outro país pode atravessar o mar territorial brasileiro de forma contínua e rápida, desde que não ameace a paz e a segurança do Brasil. Submarinos devem navegar em superfície. Pesca, espionagem e exercício militar não são inocentes.</p>')}

<h3>6. Ilhas, bens da União e a Constituição</h3>
<p>A Constituição, no <b>art. 20</b>, lista os bens da União, e a banca costuma cobrar o que está nesse artigo: as terras devolutas indispensáveis à defesa das fronteiras, o mar territorial, os terrenos de marinha, as ilhas oceânicas e as costeiras (com exceções), os recursos naturais da plataforma continental e da ZEE, os potenciais de energia hidráulica, os recursos minerais, as cavidades naturais e os sítios arqueológicos.</p>
${lista([
  '<b>Ilhas oceânicas</b> (como Fernando de Noronha, Trindade e Martim Vaz, o Atol das Rocas e o Arquipélago de São Pedro e São Paulo) pertencem à União. Fernando de Noronha é <b>distrito estadual</b> de Pernambuco.',
  'As ilhas de São Pedro e São Paulo, no meio do Atlântico, garantem ao Brasil uma ZEE grande, mesmo sendo muito pequenas.',
  'A Constituição afirma que <b>Brasília é a capital federal</b> (art. 18, § 1º), e que União, Estados, Distrito Federal e Municípios são autônomos.',
])}

<h3>7. A faixa de fronteira</h3>
<p>A <b>faixa de fronteira</b> é a faixa de até <b>150 km</b> de largura, ao longo das fronteiras terrestres, considerada fundamental para a defesa do território nacional (CF, art. 20, § 2º). Sua ocupação e utilização são reguladas em lei: a <b>Lei 6.634/1979</b>. Alguns atos nessa faixa dependem do assentimento prévio do Conselho de Defesa Nacional, como a venda de terras, a construção de pontes e estradas internacionais, a instalação de indústrias ligadas à segurança nacional e a atividade de mineração.</p>
${lista([
  'A faixa de fronteira abrange parte de <b>11 estados</b> e centenas de municípios; vive nela uma população de milhões de pessoas.',
  '<b>Cidades-gêmeas</b> são municípios cortados pela linha de fronteira ou separados apenas por um rio, uma ponte ou uma rua, com grande integração econômica e cultural (por exemplo, Santana do Livramento e Rivera; Ponta Porã e Pedro Juan Caballero; Foz do Iguaçu e Ciudad del Este).',
  'A faixa tem baixa densidade demográfica em seus trechos amazônicos, o que dificulta a fiscalização e favorece crimes transfronteiriços como o tráfico de drogas e de armas, o contrabando e o descaminho.',
  'O combate ao crime na fronteira envolve o Exército, a Polícia Federal, a PRF, a Receita Federal e as polícias estaduais, em operações integradas.',
])}
<p>Para quem vai ser policial rodoviário federal, essa é uma razão prática para dominar o tema: as rodovias federais que cortam a faixa de fronteira (como a BR-163, a BR-364, a BR-174, a BR-277, a BR-290 e a BR-472) são corredores de escoamento de contrabando e de drogas, e a atuação nelas tem forte componente de integração com os demais órgãos.</p>

<h3>8. A organização político-administrativa</h3>
<p>O Brasil é uma <b>República Federativa</b>, formada pela união indissolúvel de Estados, Municípios e Distrito Federal (art. 1º). Hoje são <b>26 estados, 1 Distrito Federal e mais de 5.500 municípios</b>. Os estados podem se incorporar entre si, subdividir-se ou desmembrar-se, mediante <b>aprovação da população diretamente interessada, por plebiscito</b>, e do Congresso Nacional, por lei complementar (art. 18, § 3º). Os municípios dependem de lei estadual, de estudo de viabilidade e de plebiscito (art. 18, § 4º).</p>
${tab(['Mudança histórica', 'Quando', 'Resultado'], [
  ['Criação do Distrito Federal em Brasília', '1960', 'A capital foi transferida do Rio de Janeiro para o Planalto Central.'],
  ['Fusão do estado da Guanabara com o do Rio de Janeiro', '1975', 'O Rio de Janeiro passou a ser a capital do novo estado.'],
  ['Criação do Mato Grosso do Sul', '1977', 'Desmembrado do Mato Grosso.'],
  ['Transformação de Rondônia em estado', '1981', 'Antes era território federal.'],
  ['Criação do Tocantins', '1988', 'Desmembrado do norte de Goiás pela Constituição.'],
  ['Transformação de Roraima e Amapá em estados', '1988', 'Antes eram territórios federais.'],
])}
<p>Os <b>territórios federais</b> (art. 18, § 2º) são divisões administrativas da União, hoje inexistentes. A Constituição prevê a sua criação por lei complementar.</p>

<h3>9. Regionalização: como dividir o país</h3>
<p>A divisão oficial em <b>cinco regiões</b> (Norte, Nordeste, Centro-Oeste, Sudeste e Sul) é a do <b>IBGE</b>, criada nos anos 1940 e atualizada em 1970 e em 1988 (quando o Tocantins passou a integrar a Região Norte). É uma divisão baseada em critérios físicos e humanos e respeita os limites dos estados, o que a torna prática para estatísticas e políticas públicas.</p>
${tab(['Região', 'Estados', 'Traços que a banca cobra'], [
  ['Norte', 'AC, AP, AM, PA, RO, RR, TO (7)', '<b>Maior em área</b> (cerca de 45% do território), menor densidade demográfica; domínio amazônico; rios como principais vias.'],
  ['Nordeste', 'AL, BA, CE, MA, PB, PE, PI, RN, SE (9)', 'Maior número de estados; segunda população do país; semiárido (o Sertão) e litoral úmido.'],
  ['Centro-Oeste', 'GO, MT, MS e DF (3 estados e o DF)', 'Domínio do Cerrado; fronteira agrícola; a única região com o Distrito Federal.'],
  ['Sudeste', 'ES, MG, RJ, SP (4)', '<b>Mais populosa</b> e mais industrializada; maior PIB; São Paulo é o estado mais populoso.'],
  ['Sul', 'PR, RS, SC (3)', '<b>Menor em área</b>; única que fica quase toda ao sul do Trópico de Capricórnio; clima subtropical.'],
])}
<p>Além da divisão do IBGE, existe a proposta do geógrafo <b>Pedro Pinchas Geiger</b> (1967), que divide o país em <b>três regiões geoeconômicas</b> ou "complexos regionais": a <b>Amazônia</b>, o <b>Nordeste</b> e o <b>Centro-Sul</b>. Esse critério não respeita os limites estaduais, e sim a história da ocupação e as relações econômicas entre as áreas. É o raciocínio que aparece em questões sobre "regionalização por complexos".</p>
${lista([
  '<b>Amazônia Legal</b> é uma área definida por lei para fins de planejamento regional (hoje, a Lei Complementar 124/2007, da SUDAM). Compreende os estados do Acre, Amapá, Amazonas, Mato Grosso, Pará, Rondônia, Roraima e Tocantins e parte do Maranhão (a oeste do meridiano de 44° W). Tem aproximadamente 5 milhões de km², cerca de 59% do território nacional.',
  'A <b>Amazônia Legal não é igual à Região Norte</b>: inclui o Mato Grosso e parte do Maranhão, que são, respectivamente, do Centro-Oeste e do Nordeste.',
  '<b>Polígono das Secas</b> e <b>semiárido</b> são recortes do Nordeste (e do norte de Minas Gerais) para políticas de combate à seca, sob a coordenação da SUDENE.',
])}

<h3>10. Ideias geopolíticas que a banca liga ao território</h3>
${tab(['Autor ou escola', 'Ideia', 'Ligação com o Brasil'], [
  ['Friedrich Ratzel', 'O Estado é um organismo que precisa de <b>espaço vital</b> para crescer.', 'Base da geopolítica clássica alemã.'],
  ['Alfred Mahan', 'Quem domina o mar domina o comércio: <b>poder marítimo</b>.', 'Inspira o interesse pela Amazônia Azul.'],
  ['Halford Mackinder', 'Quem controla a Eurásia (o <i>Heartland</i>) controla o mundo.', 'Mostra o peso do interior continental.'],
  ['Nicholas Spykman', 'O poder está na faixa costeira da Eurásia (<i>Rimland</i>).', 'Referência na Guerra Fria.'],
  ['Mário Travassos', 'Em <i>Projeção Continental do Brasil</i> (1931), defendeu a integração pelos eixos do <b>Prata</b> e da <b>Amazônia</b>, com o planalto boliviano como pivô.', 'Pensador brasileiro clássico da geopolítica.'],
  ['Golbery do Couto e Silva', 'Autor de <i>Geopolítica do Brasil</i> (1967); ligado à Escola Superior de Guerra e à doutrina de segurança nacional; propôs a integração e a ocupação dos "vazios" do território.', 'Inspirou projetos como a Transamazônica e a ocupação da Amazônia nos anos 1960 e 1970.'],
])}
<p>Esse último ponto é importante: a política de <b>integração nacional</b> dos anos 1960 a 1980 abriu rodovias na Amazônia (Transamazônica, BR-364, Cuiabá-Santarém) e criou polos de ocupação. O raciocínio era geopolítico: ocupar para não perder o território. As rodovias federais, hoje sob responsabilidade da PRF, têm essa origem.</p>

<h3>11. Soberania e defesa do território</h3>
${lista([
  '<b>Soberania</b> é o poder supremo e independente do Estado sobre o território e a população. Aparece como fundamento da República (art. 1º, I) e como princípio das relações internacionais (art. 4º, I).',
  'A <b>defesa do território</b> cabe às Forças Armadas (art. 142), com a Marinha no mar e nos rios, o Exército na terra e a Aeronáutica no ar. A atuação em faixa de fronteira, de forma subsidiária, está prevista em lei complementar (LC 97/1999, art. 16-A): o Exército, a Marinha e a Aeronáutica podem agir de forma preventiva e repressiva contra delitos transfronteiriços e ambientais, por meio de ações como patrulhamento, revista de pessoas e veículos e prisões em flagrante.',
  'O <b>Sistema de Vigilância da Amazônia (SIVAM)</b> e o <b>SIPAM</b> monitoram o território por radar e satélite.',
  'A chamada <b>Lei do Abate</b> (Lei 9.614/1998) permite a destruição de aeronaves hostis ou suspeitas de tráfico, após esgotados os meios de interceptação e de acordo com o Decreto 5.144/2004.',
  'As <b>Operações Ágata</b> e outras ações integradas reforçam a presença do Estado nas fronteiras.',
])}
<h3>12. Revisão: o que mais cai</h3>
${lista([
  'O Brasil é o <b>5º maior país</b>, com cerca de 8,5 milhões de km², e faz fronteira com <b>10 países</b> sul-americanos (exceto Chile e Equador), além da Guiana Francesa.',
  'A <b>maior fronteira</b> é a da Bolívia. A faixa de fronteira tem <b>150 km</b>.',
  '<b>Mar territorial:</b> 12 milhas; <b>zona contígua:</b> até 24; <b>ZEE:</b> até 200; <b>plataforma continental:</b> 200 a 350.',
  'A Amazônia Legal tem cerca de 5 milhões de km² e inclui estados do Centro-Oeste e do Nordeste.',
  'A <b>Região Norte</b> é a maior em área; o <b>Sudeste</b>, a mais populosa; o <b>Sul</b>, a menor em área.',
  'O <b>Tratado de Madri (1750)</b> consagrou o <i>uti possidetis</i>; o <b>Tratado de Petrópolis (1903)</b> incorporou o Acre.',
])}
${peg('a ZEE <b>não</b> é território do Estado: sobre ela o Brasil tem <b>direitos de soberania</b> para explorar os recursos, mas os demais países têm liberdade de navegação e de sobrevoo. A soberania plena vale para o mar territorial.')}
${peg('o mar territorial tem <b>12 milhas</b> (cerca de 22 km), e não 200. As 200 milhas são da ZEE.')}`,
    quiz: [
      C('O Brasil ocupa a quinta posição entre os países de maior extensão territorial do mundo.', 'Atrás de Rússia, Canadá, China e Estados Unidos.', 'Dimensões do Brasil.'),
      E('A maior extensão de fronteira terrestre do Brasil é com a Argentina.', 'É com a Bolívia, de cerca de 3.400 km.', 'Fronteiras.'),
      C('O Brasil faz fronteira com a Guiana Francesa, que é um departamento ultramarino da França.', 'A fronteira, no Amapá, é marcada pelo rio Oiapoque.', 'Fronteiras.'),
      E('O Brasil não faz fronteira com Chile, Equador e Peru.', 'Chile e Equador não fazem fronteira, mas o Peru faz (Acre e Amazonas).', 'Fronteiras.'),
      C('A faixa de fronteira tem até 150 km de largura e é considerada fundamental para a defesa do território nacional.', 'CF, art. 20, § 2º.', 'Faixa de fronteira.'),
      E('A faixa de fronteira é regulada pela Lei 8.617/1993.', 'A Lei 8.617/1993 trata do mar territorial, da zona contígua, da ZEE e da plataforma continental. A faixa de fronteira é regulada pela Lei 6.634/1979.', 'Faixa de fronteira.'),
      C('Cidades-gêmeas são municípios de fronteira com grande integração com a cidade vizinha do outro país.', 'Exemplo: Ponta Porã e Pedro Juan Caballero.', 'Cidades-gêmeas.'),
      E('O mar territorial brasileiro tem largura de 200 milhas marítimas.', 'São 12 milhas. As 200 milhas correspondem à ZEE.', 'Lei 8.617/1993.'),
      C('Na zona econômica exclusiva, o Brasil tem direitos de soberania para a exploração dos recursos naturais, mas os demais países mantêm a liberdade de navegação e de sobrevoo.', 'Convenção de Montego Bay, 1982.', 'ZEE.'),
      E('Na zona contígua, o Brasil exerce soberania plena, como no mar territorial.', 'Na zona contígua, o Estado tem poder de fiscalização (aduaneira, fiscal, sanitária e de imigração), e não soberania plena.', 'Zona contígua.'),
      C('A passagem inocente permite que navios estrangeiros atravessem o mar territorial de forma contínua e rápida, sem ameaçar a segurança do Estado costeiro.', 'Regra da Convenção do Mar.', 'Passagem inocente.'),
      E('A Amazônia Azul é o nome dado à área da Floresta Amazônica protegida por lei.', 'É o nome dado à área marítima sob jurisdição brasileira (ZEE e plataforma continental).', 'Amazônia Azul.'),
      C('As ilhas oceânicas pertencem à União, e Fernando de Noronha é distrito estadual de Pernambuco.', 'CF, art. 20, IV; a administração de Noronha é de Pernambuco.', 'Bens da União.'),
      E('O Tratado de Tordesilhas consagrou o princípio do uti possidetis.', 'O uti possidetis foi consagrado no Tratado de Madri (1750). Tordesilhas (1494) fixou uma linha de divisão entre Portugal e Espanha.', 'Formação do território.'),
      C('O Tratado de Petrópolis (1903) incorporou o Acre ao território brasileiro.', 'Houve indenização à Bolívia e a promessa da ferrovia Madeira-Mamoré.', 'Questão do Acre.'),
      E('O Barão do Rio Branco foi o responsável pela construção de Brasília.', 'Rio Branco consolidou as fronteiras por via diplomática. Brasília foi construída no governo de Juscelino Kubitschek.', 'Formação do território.'),
      C('O Brasil tem território em quatro fusos horários, contando as ilhas oceânicas.', 'Do UTC−2 ao UTC−5.', 'Fusos.'),
      E('A linha do Equador corta o Brasil no extremo sul.', 'O Equador corta o norte do país. No sul passa o Trópico de Capricórnio.', 'Posição geográfica.'),
      C('A maior parte do território brasileiro está na zona intertropical.', 'Cerca de 92% do território.', 'Posição geográfica.'),
      E('O Tocantins foi criado por desmembramento do Mato Grosso do Sul.', 'O Tocantins foi desmembrado do norte de Goiás, em 1988.', 'Organização territorial.'),
      C('A criação de um novo estado por desmembramento depende de plebiscito com a população diretamente interessada e de lei complementar federal.', 'CF, art. 18, § 3º.', 'Organização territorial.'),
      E('O Brasil é composto por 27 estados e pelo Distrito Federal.', 'São 26 estados e o Distrito Federal (27 unidades federativas).', 'Organização territorial.'),
      C('A Região Norte é a maior do país em extensão territorial, e a Região Sul, a menor.', 'Divisão do IBGE.', 'Regionalização.'),
      E('A Região Nordeste é a mais populosa do país.', 'A mais populosa é o Sudeste.', 'Regionalização.'),
      C('A divisão em Amazônia, Nordeste e Centro-Sul é a regionalização geoeconômica de Pedro Geiger.', 'Os complexos regionais não respeitam os limites estaduais.', 'Regionalização.'),
      E('A Amazônia Legal coincide exatamente com a Região Norte.', 'A Amazônia Legal inclui o Mato Grosso e parte do Maranhão, que não estão na Região Norte.', 'Amazônia Legal.'),
      C('O Centro-Oeste é a única região brasileira que inclui o Distrito Federal.', 'Brasília está em Goiás, no Planalto Central.', 'Regionalização.'),
      E('Mário Travassos defendeu em sua obra a integração do Brasil pelos eixos do Atlântico Norte e do Pacífico.', 'Em "Projeção Continental do Brasil", Travassos tratou dos eixos do Prata e da Amazônia, com o planalto boliviano como pivô.', 'Geopolítica brasileira.'),
      C('Golbery do Couto e Silva foi um importante teórico da geopolítica brasileira, ligado à Escola Superior de Guerra.', 'Autor de "Geopolítica do Brasil".', 'Geopolítica brasileira.'),
      E('Para Ratzel, o Estado é uma entidade sem relação com o espaço onde se situa.', 'Ratzel concebia o Estado como um organismo que precisa de espaço vital.', 'Geopolítica clássica.'),
      M('O Brasil não tem fronteira terrestre com', ['Peru', 'Colômbia', 'Chile', 'Suriname', 'Venezuela'], 2, 'Chile e Equador são os únicos países sul-americanos sem fronteira com o Brasil.', 'Fronteiras.'),
      M('O mar territorial brasileiro, nos termos da Lei 8.617/1993, tem largura de', ['3 milhas', '12 milhas', '24 milhas', '200 milhas', '350 milhas'], 1, 'São 12 milhas marítimas, medidas a partir das linhas de base.', 'Mar territorial.'),
      M('A zona contígua brasileira se estende de 12 até', ['18 milhas', '24 milhas', '100 milhas', '200 milhas', '350 milhas'], 1, 'Vai até 24 milhas, contadas das linhas de base.', 'Zona contígua.'),
      M('O Tratado de Madri (1750) é lembrado na história territorial brasileira porque', ['criou a capitania de São Vicente', 'fixou a linha a 370 léguas de Cabo Verde', 'reconheceu o uti possidetis e legitimou a ocupação portuguesa a oeste de Tordesilhas', 'extinguiu o tráfico de escravos', 'definiu a fronteira com a Bolívia'], 2, 'Madri consagrou a ocupação efetiva como base do direito, ampliando a posse portuguesa.', 'Formação do território.'),
      M('Entre os estados abaixo, o único que NÃO integra a Amazônia Legal é', ['Mato Grosso', 'Tocantins', 'Maranhão (parte)', 'Goiás', 'Rondônia'], 3, 'Goiás não faz parte. O Maranhão integra em parte (a oeste do meridiano 44° W).', 'Amazônia Legal.'),
      M('Os extremos geográficos Norte, Sul, Leste e Oeste do Brasil ficam, respectivamente, em', ['Amapá, Santa Catarina, Pernambuco e Amazonas', 'Roraima, Rio Grande do Sul, Paraíba e Acre', 'Roraima, Paraná, Rio Grande do Norte e Rondônia', 'Pará, Rio Grande do Sul, Bahia e Acre', 'Amazonas, Rio Grande do Sul, Paraíba e Mato Grosso'], 1, 'Monte Caburaí (RR), Arroio Chuí (RS), Ponta do Seixas (PB) e a nascente do rio Moa (AC).', 'Pontos extremos.'),
      M('Segundo a divisão regional do IBGE, a região com o maior número de estados é', ['Norte', 'Nordeste', 'Sudeste', 'Sul', 'Centro-Oeste'], 1, 'O Nordeste tem 9 estados.', 'Regionalização.'),
      M('A Lei 6.634/1979 trata', ['do mar territorial', 'das terras devolutas da Amazônia', 'da faixa de fronteira', 'da Zona Franca de Manaus', 'das ilhas oceânicas'], 2, 'É a lei da faixa de fronteira.', 'Faixa de fronteira.'),
      M('A Convenção das Nações Unidas sobre o Direito do Mar, assinada em 1982, é conhecida como', ['Convenção de Viena', 'Convenção de Genebra', 'Convenção de Montego Bay', 'Convenção de Estocolmo', 'Convenção de Ramsar'], 2, 'Montego Bay, na Jamaica, onde foi assinada.', 'Direito do Mar.'),
      M('A rodovia que liga o Brasil ao Peru pelo Acre e é parte da integração com o Pacífico é', ['BR-116', 'BR-101', 'BR-364', 'BR-040', 'BR-381'], 2, 'A BR-364 atravessa Rondônia e o Acre e se liga à Interoceânica peruana.', 'Integração.'),
    ],
  },
};

GEO.territorio.html += `
<h3>13. Rodovias, pontes e portas de entrada na fronteira</h3>
<p>Entender o território brasileiro é entender também <b>por onde se circula</b>. As rodovias federais ligam as regiões e os países vizinhos, e as pontes internacionais são pontos de passagem de pessoas, cargas e também de ilícitos. A banca costuma perguntar qual rodovia liga qual região, ou onde fica a ponte que une dois países.</p>
${tab(['Eixo', 'Ligação', 'Importância'], [
  ['BR-101', 'Litoral, do Rio Grande do Norte ao Rio Grande do Sul', 'Maior rodovia litorânea; concentra a população e a indústria do litoral.'],
  ['BR-116', 'De Fortaleza (CE) a Jaguarão (RS)', 'Principal eixo Norte-Sul do país, cruza os estados do Nordeste, Sudeste e Sul e chega à fronteira com o Uruguai.'],
  ['BR-277', 'De Paranaguá (PR) a Foz do Iguaçu (PR)', 'Corredor de exportação ligado ao porto de Paranaguá e à Tríplice Fronteira.'],
  ['BR-290', 'De Osório (RS) a Uruguaiana (RS)', 'Liga o litoral gaúcho à fronteira com a Argentina (ponte Uruguaiana-Paso de los Libres).'],
  ['BR-163', 'Do Rio Grande do Sul ao Pará, passando por Cuiabá e Santarém', 'Corredor da soja do Centro-Oeste rumo aos portos do Norte.'],
  ['BR-364', 'De São Paulo ao Acre, por Goiás, Mato Grosso e Rondônia', 'Eixo de ocupação do Centro-Oeste e da Amazônia; ligação com o Peru.'],
  ['BR-174', 'De Manaus (AM) a Pacaraima (RR)', 'Única ligação rodoviária entre o Brasil e a Venezuela; chega à fronteira com a Venezuela.'],
  ['BR-319', 'De Manaus a Porto Velho', 'Liga o isolado estado do Amazonas ao restante da malha rodoviária do país.'],
  ['BR-230 (Transamazônica)', 'Da Paraíba ao Amazonas', 'Rodovia de integração aberta nos anos 1970.'],
  ['BR-010 (Belém-Brasília)', 'De Brasília a Belém', 'Abriu a ligação do Centro-Oeste com a Amazônia nos anos 1950 e 1960.'],
])}
<h4>Pontes internacionais</h4>
${lista([
  '<b>Ponte da Amizade</b> (Foz do Iguaçu-Ciudad del Este): liga o Brasil ao Paraguai, sobre o rio Paraná.',
  '<b>Ponte Internacional Tancredo Neves</b> (Foz do Iguaçu-Puerto Iguazú): liga o Brasil à Argentina, sobre o rio Iguaçu.',
  '<b>Ponte Internacional Uruguaiana-Paso de los Libres</b>: Brasil e Argentina, sobre o rio Uruguai.',
  '<b>Ponte Binacional sobre o rio Oiapoque</b>: liga o Amapá à Guiana Francesa.',
  '<b>Ponte da Integração</b> (Epitaciolândia-Cobija): liga o Acre à Bolívia.',
  '<b>Ponte sobre o rio Takutu</b> (Bonfim-Lethem): liga Roraima à Guiana.',
])}
<h3>14. Fronteira e crime: o que explica os fluxos</h3>
<p>As fronteiras brasileiras, pela extensão e pela baixa densidade em muitos trechos, são pontos de entrada de drogas, armas, munições e produtos contrabandeados. A lógica geográfica é útil para entender as rotas e as operações policiais.</p>
${lista([
  '<b>Fronteira com Paraguai e Bolívia:</b> entrada de maconha e cocaína e de armas e munições pelo Centro-Oeste e pelo Sul. O Paraguai é grande produtor de maconha; a Bolívia, de coca. Mato Grosso do Sul e Paraná são pontos sensíveis, e as rodovias que saem da fronteira, como a BR-163 e a BR-277, são vigiadas.',
  '<b>Fronteira amazônica (Peru, Colômbia, Bolívia):</b> o rio é a principal via de entrada de cocaína. A droga segue pelo rio Solimões até Manaus e, de lá, para os portos do Norte e para o Nordeste.',
  '<b>Tríplice Fronteira (Brasil, Argentina e Paraguai):</b> Foz do Iguaçu concentra contrabando e descaminho de eletrônicos, cigarros e outros produtos, além do fluxo turístico e comercial.',
  '<b>Fronteira Sul (Uruguai e Argentina):</b> contrabando e passagem de veículos roubados.',
  '<b>Crimes ambientais:</b> garimpo ilegal em terras indígenas e áreas protegidas, extração ilegal de madeira e tráfico de animais silvestres na Amazônia.',
])}
<p>A resposta do Estado combina <b>presença permanente</b> (unidades do Exército e da Polícia Federal, postos da Receita Federal e da PRF) e <b>operações temporárias integradas</b>. A PRF atua nas rodovias federais, onde o fluxo que atravessa a fronteira é interceptado: nos postos e barreiras em rodovias, nas abordagens e nas operações com outros órgãos.</p>
<h3>15. Questões comentadas</h3>
<h4>Exemplo 1: o raciocínio da ZEE</h4>
<p><i>"Na zona econômica exclusiva, o Brasil exerce soberania plena, razão pela qual pode proibir a passagem de navios estrangeiros."</i></p>
<p>Está <b>errada</b>. Na ZEE, o Brasil tem direitos de soberania apenas para exploração e aproveitamento dos recursos naturais, mas os outros Estados gozam da liberdade de navegação e de sobrevoo. Quem pode restringir a passagem é o Estado costeiro no mar territorial, e mesmo ali há o direito de passagem inocente.</p>
<h4>Exemplo 2: a faixa de fronteira</h4>
<p><i>"A faixa de fronteira, de até 150 km, é uma faixa em que se exige o assentimento prévio do Conselho de Defesa Nacional para atos como a alienação de terras públicas."</i></p>
<p>Está <b>correta</b>. A Constituição e a Lei 6.634/1979 impõem restrições à ocupação nessa faixa por razões de defesa do território.</p>
<h4>Exemplo 3: a regionalização</h4>
<p><i>"A Região Centro-Oeste é a única que não tem saída para o mar."</i></p>
<p>Está <b>errada na essência</b>: o Centro-Oeste é a única região do Brasil <b>sem litoral</b>. Portanto, a afirmação, tal como escrita, está correta. A pegadinha mais comum vai em sentido oposto: dizer que Minas Gerais, do Sudeste, também não tem litoral. Minas Gerais não tem, mas o Sudeste como região tem litoral por causa do Espírito Santo, do Rio de Janeiro e de São Paulo.</p>
<h4>Exemplo 4: a Amazônia Legal</h4>
<p><i>"A Amazônia Legal é formada exclusivamente pelos estados da Região Norte."</i></p>
<p>Está <b>errada</b>: inclui o Mato Grosso (Centro-Oeste) e parte do Maranhão (Nordeste).</p>
<h3>16. Glossário rápido</h3>
${tab(['Termo', 'Significado'], [
  ['Soberania', 'Poder supremo do Estado sobre o território e a população, sem subordinação a outro poder.'],
  ['Uti possidetis', 'Princípio pelo qual o direito de posse pertence a quem ocupa de fato o território.'],
  ['Linha de base', 'Linha da baixa-mar de onde se medem o mar territorial e as demais zonas marítimas.'],
  ['Faixa de fronteira', 'Faixa de até 150 km ao longo das fronteiras terrestres, com restrições por razões de defesa.'],
  ['Cidades-gêmeas', 'Municípios de fronteira com forte integração com a cidade vizinha do outro país.'],
  ['Terras devolutas', 'Terras públicas que nunca tiveram destino público nem foram privatizadas; as indispensáveis à defesa das fronteiras pertencem à União.'],
  ['Terrenos de marinha', 'Faixa de 33 metros a partir da linha do preamar médio de 1831, que pertence à União.'],
  ['Região geoeconômica', 'Divisão que reúne áreas por sua história de ocupação e suas relações econômicas, e não pelos limites dos estados.'],
])}`;

GEO.territorio.html += `
<h3>17. Pontos de atenção e pegadinhas de prova</h3>
<p>As bancas repetem alguns erros de forma previsível. Conhecê-los vale pontos.</p>
${lista([
  '<b>"O Brasil faz fronteira com todos os países da América do Sul."</b> Falso: Chile e Equador ficam de fora.',
  '<b>"A maior fronteira é com a Argentina."</b> Falso: a maior é com a Bolívia. Em seguida vêm Peru, Colômbia e Paraguai, em extensão semelhante, conforme o critério.',
  '<b>"O mar territorial tem 200 milhas."</b> Falso: são 12. A pegadinha troca o mar territorial pela ZEE.',
  '<b>"A ZEE é território brasileiro."</b> Falso: o Brasil tem direitos de soberania sobre os recursos, mas não soberania plena sobre a área.',
  '<b>"A faixa de fronteira tem 100 km."</b> Falso: são 150 km. A pegadinha usa a largura de outros regimes.',
  '<b>"O Tratado de Tordesilhas foi o que consolidou o Brasil atual."</b> Falso: Tordesilhas é de 1494 e foi superado na prática. A base do desenho atual é o Tratado de Madri (1750).',
  '<b>"O Acre foi comprado da Argentina."</b> Falso: foi incorporado por acordo com a Bolívia, em 1903.',
  '<b>"A Amazônia Legal é igual à Região Norte."</b> Falso: inclui Mato Grosso e parte do Maranhão.',
  '<b>"O Sul é a região mais populosa."</b> Falso: é o Sudeste.',
  '<b>"O Brasil tem dois fusos horários."</b> Falso: tem quatro, contando as ilhas oceânicas.',
])}
<h3>18. Território, Estado e segurança pública</h3>
<p>Do ponto de vista jurídico, o território é um dos elementos do Estado, ao lado do povo e do governo soberano. A <b>Constituição</b> distribui as competências sobre ele: à <b>União</b>, a defesa do território, a política de fronteiras e o controle de entrada de estrangeiros; aos <b>estados</b>, a segurança pública no seu espaço, por meio das polícias; e aos <b>municípios</b>, o ordenamento do solo urbano.</p>
${lista([
  'A <b>Polícia Federal</b> exerce as funções de polícia marítima, aeroportuária e de fronteiras (CF, art. 144, § 1º, III).',
  'A <b>Polícia Rodoviária Federal</b> faz o patrulhamento ostensivo das rodovias federais (art. 144, § 2º), e é por elas que circulam a maioria das cargas ilícitas que cruzam as fronteiras.',
  'As <b>Forças Armadas</b> garantem a soberania e a integridade territorial (art. 142), e, por lei complementar, podem apoiar ações de repressão a delitos transfronteiriços.',
  'A <b>Receita Federal</b> controla a entrada e a saída de mercadorias nas alfândegas e nos postos de fronteira.',
])}
<p>A articulação desses órgãos se dá em programas federais como o <b>Plano Estratégico de Fronteiras</b> (2011) e o <b>Programa de Proteção Integrada de Fronteiras</b> (PPIF, 2016), voltados à integração das ações de segurança, defesa e fiscalização, e à cooperação com os países vizinhos. A cooperação internacional inclui acordos de <b>controle integrado em fronteiras</b>, em que os agentes dos dois países atuam lado a lado em postos de passagem.</p>
<h3>19. Resumo de memorização</h3>
${lista([
  '<b>8,5 milhões de km²</b>, 5º maior país, <b>10 vizinhos</b> mais a Guiana Francesa.',
  '<b>12 / 24 / 200 / 350</b>: mar territorial, zona contígua, ZEE e limite máximo da plataforma continental.',
  '<b>150 km</b>: faixa de fronteira. <b>Lei 6.634/1979</b>.',
  '<b>1494</b> Tordesilhas, <b>1750</b> Madri, <b>1903</b> Petrópolis.',
  '<b>5 regiões</b> do IBGE e <b>3 complexos</b> de Geiger.',
  '<b>26 estados + DF</b>; novo estado exige plebiscito e lei complementar.',
])}`;
