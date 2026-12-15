// Leitura guiada da tabela de infrações: gerada da própria tabela oficial (ctb-infracoes.js) + notas de estudo por artigo.
import { INFRACOES, MED } from './ctb-infracoes.js';

const NOME = { G: 'gravíssima', R: 'grave', M: 'média', L: 'leve' };
const PTS = { G: 7, R: 5, M: 4, L: 3 };
const VAL = { G: 293.47, R: 195.23, M: 130.16, L: 88.38 };
const real = (v) => 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const valor = (nat, pen) => { if (!VAL[nat]) return ''; const m = /multa (\d+)x/.exec(pen || ''); const f = m ? +m[1] : 1; return f > 1 ? ` · multa de ${real(VAL[nat] * f)} (${real(VAL[nat])} × ${f})` : ` · multa de ${real(VAL[nat])}`; };

// Blocos temáticos: dão ao estudante o "mapa" da tabela antes do artigo a artigo
const BLOCOS = [
  ['162', '168', 'Habilitação, álcool, exame toxicológico e cuidados básicos', 'O bloco abre o capítulo com as condutas mais graves ligadas à pessoa que dirige: dirigir sem habilitação, entregar ou permitir a direção a quem não pode, álcool e drogas, recusa ao teste, exame toxicológico dos motoristas profissionais e cinto de segurança. Quase tudo aqui é gravíssimo e muitas condutas têm multa multiplicada.'],
  ['169', '180', 'Direção perigosa, corridas, socorro e sinistro', 'Aqui estão a direção sem atenção (a única leve do grupo), o ataque a pedestres, as corridas, os “rachas” e exibições, e o dever do condutor que se envolve em sinistro. É o bloco com as multas mais altas da tabela: corrida, competição não autorizada e manobra perigosa têm multa multiplicada por 10.'],
  ['181', '183', 'Estacionar e parar', 'Os dois artigos mais longos do capítulo (o 181 com 20 incisos e o 182 com 11). A regra geral é que estacionar e parar irregularmente são infrações médias ou leves; as exceções graves e gravíssimas são as que mais caem: vaga de pessoa com deficiência ou idoso, acostamento em rodovia, faixa de pedestres, ciclovia, viaduto, túnel e pontes.'],
  ['184', '217', 'Circulação, ultrapassagem, preferência e conversões', 'É a parte da tabela que espelha as normas de circulação dos arts. 26 a 67. Ultrapassagem pela contramão em locais proibidos, avanço de sinal vermelho, transposição de bloqueio policial e desrespeito à preferência do pedestre são gravíssimas.'],
  ['218', '220', 'Velocidade', 'A velocidade tem gradação pelo excesso: até 20% acima da máxima é média; de 20% a 50% é grave; acima de 50% é gravíssima, com multa triplicada e suspensão. O art. 220 cuida da falta de redução da velocidade em situações de risco.'],
  ['221', '229', 'Placas, luzes, buzina, som e alarme', 'Infrações de comunicação e sinalização do próprio veículo: placas fora do padrão, iluminação, luz alta, buzina e som. Aqui mora boa parte das infrações leves da tabela (buzina e luz alta).'],
  ['230', '243', 'Documentos, registro, licenciamento e equipamentos', 'O art. 230 é o mais longo de todos (23 incisos): placa adulterada, veículo não registrado ou não licenciado, equipamento obrigatório ausente, alteração de características. Os artigos seguintes cuidam de documentos de porte obrigatório, registro, falsificação, transporte nas partes externas e cadastro.'],
  ['244', '253-A', 'Motocicletas, luzes, uso da via e bloqueios', 'Capacete, transporte de criança na moto, “empinar” a moto, luzes com o veículo em movimento, celular ao volante, bloqueio de via e uso do veículo para interromper a circulação.'],
  ['254', '255', 'Pedestres e ciclistas', 'O CTB também pune o pedestre (art. 254, sempre leve, metade do valor) e o ciclista (art. 255, média, com remoção da bicicleta).'],
];

// Notas de estudo dos artigos mais cobrados (conteúdo do CTB e das leis que o alteraram)
const NOTA = {
  '162': 'É a infração de quem dirige sem a habilitação exigida. Repare na gradação da multa: sem CNH, PPD ou ACC, ou com o documento cassado ou suspenso, multa multiplicada por 3; com categoria diferente da do veículo, multa por 2. Dirigir com CNH vencida há mais de 30 dias é gravíssima, mas sem multiplicador. Dirigir sem portar a CNH (tendo-a) não é o art. 162: é o art. 232, leve.',
  '163': 'Entregar a direção a quem está numa das situações do art. 162 recebe as mesmas penalidades e medidas do art. 162, conforme o inciso. A banca costuma dizer que é “infração autônoma de natureza média”: errado, o artigo remete ao 162.',
  '164': 'Permitir que a pessoa nas condições do art. 162 tome posse do veículo e passe a conduzi-lo na via também segue as penalidades do art. 162. A diferença para o 163 é que aqui o dono não entrega a direção: apenas permite que o outro pegue o veículo.',
  '165': 'Dirigir sob influência de álcool ou substância psicoativa: gravíssima, multa multiplicada por 10 e suspensão do direito de dirigir por 12 meses, com recolhimento do documento e retenção do veículo. Na reincidência no período de até 12 meses, a multa é aplicada em dobro. Não há tolerância para a infração administrativa (a margem dos aparelhos é técnica, prevista em resolução do Contran). Não confundir com o crime do art. 306, que exige concentração igual ou superior a 6 decigramas por litro de sangue ou 0,3 mg/L de ar alveolar, ou sinais de alteração da capacidade psicomotora.',
  '165-A': 'Incluído pela Lei 13.281/2016: a recusa ao teste, exame clínico ou perícia tem exatamente as mesmas penalidades do art. 165. A recusa, por si só, é infração administrativa, mas não é crime e não presume a embriaguez para fins penais.',
  '165-B': 'Exame toxicológico (art. 148-A): exigido dos condutores das categorias C, D e E. Dirigir sem tê-lo realizado é gravíssima com multa multiplicada por 5; na reincidência em 12 meses, multa por 10 e suspensão.',
  '165-C': 'Dirigir com resultado positivo no exame toxicológico tem a mesma resposta do art. 165-B: gravíssima, multa multiplicada por 5 e, na reincidência em 12 meses, multa por 10 e suspensão. A banca costuma trocar o multiplicador com o do art. 165 (que é 10 já na primeira vez).',
  '165-D': 'É a infração de quem deixa de fazer o exame periódico no prazo: não exige que a pessoa esteja dirigindo. Note o prazo de 30 dias após o vencimento.',
  '166': 'Confiar o veículo a pessoa habilitada, mas que, por seu estado físico ou psíquico, não está em condições de dirigir com segurança (ex.: o amigo visivelmente embriagado): gravíssima.',
  '167': 'Cinto de segurança: grave, para condutor ou passageiro, com retenção do veículo até colocação do cinto. O auto é lavrado contra o condutor, que responde pelo uso do cinto por todos os ocupantes.',
  '168': 'Transporte de criança sem as normas especiais de segurança (dispositivo de retenção, banco traseiro): gravíssima, com retenção até a regularização. As regras de idade estão no art. 64 e na Resolução Contran própria: menores de 10 anos que não tenham 1,45 m de altura no banco traseiro, com dispositivo adequado.',
  '169': 'Dirigir sem atenção ou sem os cuidados indispensáveis é a infração “genérica” da tabela, leve. Serve quando a conduta não se encaixa em outro tipo específico.',
  '170': 'Dirigir ameaçando pedestres ou demais veículos: gravíssima, com suspensão, recolhimento do documento e retenção. É a infração de quem usa o carro para intimidar.',
  '171': 'Arremessar água ou detritos sobre pedestres ou veículos (passar na poça de propósito): média.',
  '172': 'Atirar ou abandonar objetos ou substâncias na via (a bituca ou a lata pela janela): média.',
  '173': 'Disputar corrida: gravíssima, multa multiplicada por 10, suspensão, recolhimento do documento e remoção do veículo. Reincidência em 12 meses: multa em dobro. Se gerar risco à incolumidade, é também o crime do art. 308.',
  '174': 'Promover ou participar, como condutor, de competição, exibição ou demonstração de perícia não autorizada: gravíssima, multa por 10, suspensão. Quem promove (o organizador) também responde, mesmo sem dirigir.',
  '175': 'Exibir manobra perigosa (arrancada brusca, derrapagem, frenagem com deslizamento ou arrastamento de pneus, o famoso “cavalo de pau”): gravíssima, multa por 10, suspensão.',
  '176': 'Condutor envolvido em sinistro com vítima que deixa de prestar socorro, de adotar providências para evitar perigo, de preservar o local, de remover o veículo quando determinado ou de identificar-se: gravíssima, multa por 5 e suspensão. Não confunda com o art. 177, que é do condutor NÃO envolvido.',
  '177': 'Condutor não envolvido no sinistro que deixa de prestar socorro quando solicitado pela autoridade ou agentes: grave. O 176 (envolvido) é gravíssimo; o 177 (não envolvido, solicitado) é grave.',
  '178': 'Sinistro sem vítima: o condutor envolvido deve remover o veículo do local quando necessário para a fluidez; deixar de fazê-lo é média.',
  '179': 'Reparo na via pública: no leito viário de rodovias e vias de trânsito rápido é grave; nas demais vias é leve. Exceção: imobilização por avaria, com sinalização.',
  '180': 'Pane seca (veículo imobilizado por falta de combustível): média, com remoção.',
  '181': 'O art. 181 tem 20 incisos. Os mais cobrados: estacionar na vaga de pessoa com deficiência ou de idoso sem credencial (gravíssima); na pista de rolamento de estradas, rodovias e vias de trânsito rápido (gravíssima); no acostamento, salvo motivo de força maior (leve); no passeio, na faixa de pedestres, na ciclovia ou ciclofaixa, em fila dupla, em viadutos, pontes e túneis (grave); afastado da guia mais de 1 m (grave) ou entre 50 cm e 1 m (leve). Em quase todos a medida é a remoção.',
  '182': 'Parar o veículo irregularmente: a maioria é média ou leve. A banca troca “parar” e “estacionar”: parar é a imobilização pelo tempo de embarque e desembarque; estacionar é a imobilização por tempo superior.',
  '183': 'Parar sobre a faixa de pedestres na mudança do sinal luminoso: média.',
  '184': 'Transitar na faixa ou pista da direita regulamentada para circulação exclusiva de determinado veículo (leve); na faixa da esquerda exclusiva (grave); e na faixa ou via exclusiva de transporte público coletivo (gravíssima).',
  '185': 'Com o veículo em movimento, deixar de conservá-lo na faixa a ele destinada pela sinalização, ou nas faixas da direita, quando for o caso: média.',
  '186': 'Contramão: em vias com duplo sentido de circulação, exceto para ultrapassar ou quando a sinalização permitir (grave); em vias com sinalização de regulamentação de sentido único (gravíssima).',
  '189': 'Não dar passagem a veículos de batedores, socorro de incêndio e salvamento, polícia, fiscalização e ambulância em serviço de urgência, com dispositivos ligados: gravíssima.',
  '190': 'Seguir o veículo em serviço de urgência aproveitando a passagem aberta por ele: grave.',
  '191': 'Forçar passagem entre veículos que, em sentidos opostos, estão na iminência de passar um pelo outro ao realizar ultrapassagem: gravíssima, multa por 10 e suspensão. Reincidência em 12 meses: multa em dobro.',
  '192': 'Não guardar distância de segurança lateral e frontal: grave.',
  '193': 'Transitar em calçadas, passeios, passarelas, ciclovias, ciclofaixas, ilhas, refúgios, ajardinamentos, canteiros centrais, divisores de pista, acostamentos, marcas de canalização, gramados e jardins públicos: gravíssima, multa por 3.',
  '195': 'Desobedecer às ordens da autoridade de trânsito ou de seus agentes: grave.',
  '199': 'Ultrapassar pela direita (salvo quando o da frente sinalizou conversão à esquerda): média.',
  '200': 'Ultrapassar pela direita veículo de transporte coletivo ou de escolares parado para embarque ou desembarque, salvo se houver refúgio de segurança para o pedestre: gravíssima.',
  '201': 'Deixar de guardar a distância lateral de 1,50 m ao passar ou ultrapassar bicicleta: média.',
  '202': 'Ultrapassar pelo acostamento ou em interseções e passagens de nível: gravíssima, multa por 5.',
  '203': 'Ultrapassar pela contramão nas curvas, aclives e declives sem visibilidade, nas faixas de pedestre, nas pontes, viadutos ou túneis, parado em fila junto a sinais luminosos, porteiras, cancelas, cruzamentos ou qualquer outro impedimento, e onde houver marcação de faixa contínua amarela: gravíssima, multa por 5. Reincidência em 12 meses: multa em dobro.',
  '206': 'Retorno proibido (em locais sinalizados, nas curvas, aclives, declives, pontes, viadutos e túneis, passando por cima de calçada ou canteiro, em interseções ou com prejuízo à livre circulação): gravíssima.',
  '208': 'Avançar o sinal vermelho ou o de parada obrigatória: gravíssima. Exceção: onde houver sinalização que permita a livre conversão à direita.',
  '209': 'Transpor bloqueio viário sem autorização ou deixar de entrar nas áreas destinadas à pesagem, à fiscalização ou para evadir-se do pedágio: grave.',
  '210': 'Transpor, sem autorização, bloqueio viário policial: gravíssima, com suspensão do direito de dirigir. Compare com o 209 (bloqueio comum, grave).',
  '212': 'Não parar antes de transpor linha férrea: gravíssima.',
  '214': 'Preferência do pedestre e do veículo não motorizado: deixar de dar preferência a quem está na faixa, a quem não concluiu a travessia mesmo com sinal verde para o veículo, ou a pessoas com deficiência física, crianças, idosos e gestantes é gravíssima; a quem iniciou a travessia mesmo sem sinalização, ou a quem atravessa a via transversal para onde o veículo se dirige, é grave.',
  '218': 'Excesso de velocidade, medido por instrumento ou equipamento hábil: até 20% acima da máxima, média; mais de 20% até 50%, grave; mais de 50%, gravíssima, com multa multiplicada por 3 e suspensão imediata do direito de dirigir. Em prova, calcule: numa via de 80 km/h, 96 km/h é o limite dos 20% e 120 km/h o limite dos 50%.',
  '219': 'Velocidade inferior à metade da máxima da via, retardando ou obstruindo o trânsito (salvo condições adversas ou faixa da direita): média.',
  '220': 'Deixar de reduzir a velocidade de forma compatível com a segurança do trânsito (quando se aproximar de passeatas, aglomerações, escolas, hospitais, vias molhadas, áreas de animais, à noite etc.). Dos 14 incisos, 11 são graves; são gravíssimos apenas três: ao se aproximar de passeatas, aglomerações, cortejos e desfiles (I), ao ultrapassar ciclista (XIII) e perto de escolas, hospitais, estações de embarque ou onde haja intensa movimentação de pedestres (XIV).',
  '224': 'Usar luz alta em vias com iluminação pública: leve.',
  '227': 'Usar buzina: em situação que não seja de simples toque breve como advertência, prolongada e sucessivamente, entre 22h e 6h, em locais e horários proibidos e em desacordo com os padrões do Contran. Todos os incisos são leves.',
  '228': 'Som em volume ou frequência não autorizados pelo Contran: grave, com retenção para regularização.',
  '230': 'O art. 230 é o maior da tabela (23 incisos). Gravíssimas (incisos I a VI): lacre, chassi, selo ou placa violados ou falsificados; passageiros no compartimento de carga; dispositivo antirradar; sem qualquer das placas; veículo não registrado e licenciado; placa ilegível. Todas com remoção. Também é gravíssima, com multa por 5, conduzir escolar sem a autorização (XX). Equipamentos obrigatórios ineficientes ou ausentes, descarga livre ou silenciador defeituoso e características alteradas costumam ser graves.',
  '231': 'Transitar derramando carga, produzindo fumaça, com excesso de peso ou de dimensões. O excesso de peso tem gradação própria: a natureza varia de média a gravíssima conforme o excesso, com multa adicional por faixa de 200 kg (art. 231, V).',
  '232': 'Conduzir sem os documentos de porte obrigatório: leve, com retenção até a apresentação. Lembre que o CRLV e a CNH digitais valem como documento.',
  '233': 'Deixar de efetuar o registro do veículo no prazo de 30 dias (transferência de propriedade, mudança de município, alteração de característica): média.',
  '234': 'Falsificar ou adulterar documento de habilitação e de identificação do veículo: gravíssima, com remoção. Também configura crime previsto no Código Penal.',
  '235': 'Conduzir pessoas, animais ou carga nas partes externas do veículo, salvo nos casos autorizados: grave, com retenção para transbordo.',
  '238': 'Recusar-se a entregar à autoridade ou a seus agentes, mediante recibo, os documentos de habilitação, registro e licenciamento: gravíssima.',
  '239': 'Retirar do local veículo legalmente retido sem permissão da autoridade: gravíssima, com remoção.',
  '242': 'Falsa declaração de domicílio para registro, licenciamento ou habilitação: gravíssima.',
  '244': 'Motocicleta, motoneta e ciclomotor: sem capacete ou vestuário exigido, transportando passageiro sem capacete ou fora do assento, fazendo malabarismo ou equilibrando-se em uma roda, e transportando criança menor de 10 anos ou sem condições de cuidar da própria segurança: gravíssimas, com suspensão. Capacete sem viseira ou óculos de proteção: média. Rebocar outro veículo ou transportar carga incompatível: grave.',
  '250': 'Com o veículo em movimento: deixar de manter acesa a luz baixa à noite, de dia nos túneis e sob chuva, neblina ou cerração, e nos demais casos do inciso I, é média; deixar a placa traseira sem iluminação à noite, média; e o transporte coletivo ou de escolares rodar com a porta aberta é gravíssima.',
  '252': 'Todos os incisos do art. 252 são médios: braço para fora, pessoas ou volume à esquerda, calçado inadequado, uma das mãos só, fones ligados a som ou celular, cobrar tarifa com o veículo em movimento. Mas o parágrafo único torna gravíssima a conduta de dirigir segurando ou manuseando telefone celular (Lei 13.281/2016). Em prova: fone de ouvido = média; celular na mão = gravíssima.',
  '253': 'Bloquear a via com veículo: gravíssima, com remoção.',
  '253-A': 'Usar o veículo para interromper, restringir ou perturbar deliberadamente a circulação sem autorização (protestos com caminhões e tratores): gravíssima, multa multiplicada por 20, suspensão por 12 meses e remoção. Quem organiza responde com multa multiplicada por 60. Reincidência em 12 meses: multa em dobro.',
  '254': 'O pedestre também comete infração: permanecer ou andar nas pistas de rolamento (exceto para cruzar), cruzar pistas em viadutos, pontes ou túneis, atravessar a via dentro das áreas de cruzamento (salvo quando houver sinalização), utilizar-se da via em agrupamentos sem autorização, andar fora da faixa própria ou desobedecer à sinalização: leve, com multa de 50% do valor da infração leve.',
  '255': 'Conduzir bicicleta em passeios onde não seja permitido ou de forma agressiva: média, com remoção da bicicleta.',
};

const ordem = INFRACOES.map((a) => a[0]);
const idx = (a) => ordem.indexOf(a);
const itemHtml = ([inc, cond, nat, pen, med]) => {
  const n = NOME[nat] ? `<b>${NOME[nat]}</b> (${PTS[nat]} pontos)` : nat === '=162' ? '<b>mesmas penalidades e medidas do art. 162</b>, conforme o inciso' : `<b>${esc(nat)}</b>`;
  const md = med ? MED[med] || med : '';
  return `<li>${inc ? `<b>${esc(inc)}</b> · ` : ''}${cond ? esc(cond) + ': ' : ''}${n}${NOME[nat] ? valor(nat, pen) : ''}${pen && NOME[nat] ? ` · penalidade: ${esc(pen.replace(/(\d+)x/, 'multiplicada por $1'))}` : ''}${md ? ` · medida administrativa: ${esc(md)}` : ''}.</li>`;
};
const artHtml = ([art, cab, itens]) => {
  const c = { G: 0, R: 0, M: 0, L: 0 }; itens.forEach((x) => { if (c[x[2]] !== undefined) c[x[2]]++; });
  const resumo = itens.length > 1 ? `<p class="muted">${itens.length} condutas: ${Object.entries(c).filter(([, v]) => v).map(([k, v]) => `${v} ${NOME[k]}${v > 1 ? 's' : ''}`).join(', ')}.</p>` : '';
  return `<h4>Art. ${esc(art)} — ${esc(cab)}</h4>${resumo}<ul>${itens.map(itemHtml).join('')}</ul>${NOTA[art] ? `<div class="lt-box"><b class="lt-tit">🎯 Como cai</b><p>${esc(NOTA[art])}</p></div>` : ''}`;
};

const tot = { G: 0, R: 0, M: 0, L: 0 }; let susp = 0, mult = 0;
for (const [, , it] of INFRACOES) for (const x of it) { if (tot[x[2]] !== undefined) tot[x[2]]++; if (/suspens/.test(x[3])) susp++; if (/\d+x/.test(x[3])) mult++; }

export const GUIA = `
<h3>Leitura guiada: o mapa da tabela</h3>
<p>Antes de decorar artigo por artigo, vale enxergar o capítulo XV do CTB inteiro. Ele vai do <b>art. 161</b> (que define infração como a inobservância de qualquer preceito do Código, da legislação complementar ou das resoluções do Contran) ao <b>art. 255</b>. Entre os arts. 162 e 255 estão as condutas que você vê na tabela acima, cada uma com quatro informações: a <b>natureza</b> (leve, média, grave ou gravíssima), a <b>penalidade</b> (sempre multa, às vezes com suspensão do direito de dirigir), o <b>multiplicador</b> da multa, quando houver, e a <b>medida administrativa</b> (retenção, remoção, recolhimento do documento de habilitação etc.).</p>
<p>Na contagem desta tabela, são <b>${tot.G} condutas gravíssimas, ${tot.R} graves, ${tot.M} médias e ${tot.L} leves</b>. Em <b>${susp}</b> delas a penalidade inclui a suspensão do direito de dirigir, e em <b>${mult}</b> a multa é multiplicada. Isso já diz muito sobre como estudar: a maior parte das questões cobra as gravíssimas com suspensão e as multas multiplicadas, porque é onde estão as condutas mais perigosas.</p>
<h3>As quatro regras que resolvem metade das questões</h3>
<ul><li><b>Valores e pontos (arts. 258 e 259):</b> gravíssima ${real(VAL.G)} e 7 pontos; grave ${real(VAL.R)} e 5 pontos; média ${real(VAL.M)} e 4 pontos; leve ${real(VAL.L)} e 3 pontos.</li>
<li><b>Multiplicadores:</b> quando o artigo diz “multa (três vezes)”, “(cinco vezes)”, “(dez vezes)”, multiplica-se o valor da gravíssima. O maior da tabela é o do art. 253-A (20 vezes para o condutor e 60 vezes para o organizador).</li>
<li><b>Suspensão por pontos (art. 261, I, com a Lei 14.071/2020):</b> 20 pontos em 12 meses se houver duas ou mais gravíssimas; 30 pontos se houver uma gravíssima; 40 pontos se não houver gravíssima. Para quem exerce atividade remunerada ao veículo (com “EAR” na CNH), o limite é de 40 pontos, independentemente da natureza.</li>
<li><b>Suspensão direta (art. 261, II):</b> algumas infrações suspendem por si sós, sem contar pontos (álcool, recusa, corrida, manobra perigosa, excesso acima de 50% etc.). Nesses casos o prazo vai de 2 a 8 meses, salvo quando o próprio artigo fixa outro (como os 12 meses do art. 165); na reincidência em 12 meses, de 8 a 20 meses.</li></ul>
<div class="lt-peg"><b class="lt-tit">⚠ Pegadinha</b> A banca adora dizer que “toda infração gravíssima gera suspensão do direito de dirigir”. Errado: a suspensão direta só vem quando o próprio artigo a prevê. A maior parte das gravíssimas gera apenas multa e 7 pontos.</div>
<h3>Os blocos temáticos</h3>
${BLOCOS.map(([a, b, t, txt]) => `<h4>Arts. ${a} a ${b}: ${t}</h4><p>${txt} São ${INFRACOES.filter((x) => idx(x[0]) >= idx(a) && idx(x[0]) <= idx(b)).reduce((s, x) => s + x[2].length, 0)} condutas neste bloco.</p>`).join('')}
<h3>Artigo por artigo, com o que mais cai</h3>
<p>Abaixo, todo o capítulo na ordem da lei. Cada conduta traz natureza, pontos, valor da multa já calculado com o multiplicador, penalidade e medida administrativa, e os artigos mais cobrados trazem o quadro “Como cai”, com as pegadinhas mais comuns.</p>
${INFRACOES.map(artHtml).join('\n')}
<h3>Revisão final: como memorizar a tabela sem decorar tudo</h3>
<ul><li><b>Quem põe vidas em risco direto é gravíssimo:</b> álcool, corrida, manobra perigosa, ameaçar pedestre, ultrapassar pela contramão em local proibido, avançar sinal vermelho, não dar passagem à ambulância, transitar em calçada e ciclovia, não respeitar o pedestre na faixa.</li>
<li><b>O que atrapalha a fluidez é médio ou grave:</b> estacionar e parar irregularmente, velocidade abaixo da metade, conversões proibidas, distância de segurança.</li>
<li><b>Barulho e luz alta são leves:</b> buzina (todos os incisos do art. 227), luz alta em via iluminada, dirigir sem atenção, documento de porte obrigatório, pedestre.</li>
<li><b>Os multiplicadores contam uma história:</b> ×2 categoria diferente; ×3 sem habilitação, calçada e ciclovia, excesso acima de 50%; ×5 socorro (176), ultrapassagens proibidas (202 e 203), exame toxicológico; ×10 álcool, recusa, corrida, competição, manobra perigosa, forçar passagem (191); ×20 e ×60 bloqueio deliberado da via (253-A).</li></ul>
`;
