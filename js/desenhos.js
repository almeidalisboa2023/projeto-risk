// Desenhos explicativos (SVG) usados no texto e no gabarito comentado das questões.
// Cada desenho: { t: título curto, svg: string }. As questões apontam para o desenho pelo campo "d".
const C = { vid: '#9CC9E8', vidE: '#3E6F94', ok: '#2E9E5B', ruim: '#D64545', ama: '#E0A100', cin: '#8A8F98', esc: '#2B2F36', txt: 'currentColor' };
const svg = (vb, corpo) => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" font-family="inherit" font-size="13">${corpo}</svg>`;
const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" fill="${o.c || C.txt}" font-size="${o.s || 13}" ${o.b ? 'font-weight="700"' : ''} text-anchor="${o.a || 'middle'}">${t}</text>`;
const TB = (x, y, t, s = 12) => `<text x="${x}" y="${y}" fill="#fff" stroke="#000" stroke-width="2.5" paint-order="stroke" font-size="${s}" font-weight="700" text-anchor="middle">${t}</text>`;
const seta = (x1, y1, x2, y2, c = C.txt) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="1.6" marker-end="url(#sa)"/>`;
const defs = `<defs><marker id="sa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="currentColor"/></marker><pattern id="hach" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="${C.ruim}" stroke-width="3" opacity=".55"/></pattern></defs>`;

export const DESENHOS = {
  // ---------- Res. 960/2022: vidros ----------
  'vidro-areas': { t: 'Onde a película pode escurecer (Res. 960/2022, art. 4º)', svg: svg('0 0 420 300', `${defs}
    <rect x="110" y="20" width="200" height="260" rx="60" fill="${C.cin}" opacity=".25" stroke="${C.cin}"/>
    <path d="M140 70 Q210 45 280 70 L268 105 Q210 92 152 105 Z" fill="${C.ok}" opacity=".85"/>
    <rect x="118" y="112" width="18" height="60" rx="4" fill="${C.ok}" opacity=".85"/><rect x="284" y="112" width="18" height="60" rx="4" fill="${C.ok}" opacity=".85"/>
    <rect x="118" y="180" width="18" height="52" rx="4" fill="${C.vidE}"/><rect x="284" y="180" width="18" height="52" rx="4" fill="${C.vidE}"/>
    <path d="M152 245 Q210 258 268 245 L276 262 Q210 276 144 262 Z" fill="${C.vidE}"/>
    <rect x="175" y="135" width="70" height="60" rx="8" fill="none" stroke="${C.cin}" stroke-dasharray="4 3"/>${T(210, 170, 'teto: livre', { s: 11 })}
    <rect x="96" y="104" width="14" height="10" fill="${C.esc}"/><rect x="310" y="104" width="14" height="10" fill="${C.esc}"/>
    ${T(210, 14, 'FRENTE', { b: 1, s: 12 })}
    <rect x="10" y="60" width="92" height="56" rx="6" fill="${C.ok}" opacity=".15" stroke="${C.ok}"/>${T(56, 80, 'para-brisa e', { s: 11 })}${T(56, 94, 'laterais dianteiras', { s: 11 })}${T(56, 109, 'mín. 70%', { b: 1, c: C.ok })}
    <rect x="318" y="190" width="96" height="70" rx="6" fill="${C.vidE}" opacity=".15" stroke="${C.vidE}"/>${T(366, 208, 'laterais traseiras', { s: 11 })}${T(366, 222, 'e vigia: abaixo', { s: 11 })}${T(366, 236, 'de 70% só com', { s: 11 })}${T(366, 250, '2 retrovisores', { b: 1, s: 11 })}
    ${T(60, 140, 'retrovisores', { s: 11 })}${T(60, 153, 'externos', { s: 11 })}${seta(92, 140, 108, 112)}`) },
  'parabrisa-leve': { t: 'Para-brisa de carro: área crítica e limites de dano (arts. 14 e 16)', svg: svg('0 0 420 260', `${defs}
    <path d="M40 200 L70 40 Q210 10 350 40 L380 200 Q210 215 40 200 Z" fill="${C.vid}" opacity=".55" stroke="${C.vidE}" stroke-width="2"/>
    <path d="M40 200 L70 40 Q210 10 350 40 L380 200 Q210 215 40 200 Z" fill="none" stroke="url(#hach)" stroke-width="14"/>
    <path d="M90 196 A120 120 0 0 1 210 76 L210 200 Q150 202 90 196 Z" fill="${C.ruim}" opacity=".35"/>
    <path d="M90 196 A120 120 0 0 1 330 196" fill="none" stroke="${C.esc}" stroke-dasharray="5 4"/>
    <line x1="90" y1="196" x2="170" y2="110" stroke="${C.esc}" stroke-width="3"/><line x1="330" y1="196" x2="250" y2="110" stroke="${C.esc}" stroke-width="3"/>
    ${TB(150, 160, 'ÁREA CRÍTICA')}${TB(150, 176, '½ esquerda da varredura', 10)}
    ${TB(290, 160, 'fora da área crítica:', 11)}${TB(290, 176, 'até 2 danos', 12)}
    <line x1="268" y1="95" x2="318" y2="95" stroke="${C.ama}" stroke-width="3"/>${TB(293, 88, 'trinca ≤ 10 cm', 11)}
    <circle cx="300" cy="125" r="8" fill="none" stroke="${C.ama}" stroke-width="3"/>${TB(340, 129, '⌀ ≤ 4 cm', 11)}
    ${T(210, 232, 'Faixa de 2,5 cm nas bordas (hachurada) e área crítica:', { s: 11 })}${T(210, 248, 'nenhuma trinca nem fratura circular, sem reparo', { s: 11, b: 1 })}`) },
  'parabrisa-pesado': { t: 'Ônibus, micro-ônibus e caminhão: área crítica 50 × 40 cm (art. 15)', svg: svg('0 0 420 290', `${defs}
    <rect x="30" y="30" width="360" height="190" rx="14" fill="${C.vid}" opacity=".55" stroke="${C.vidE}" stroke-width="2"/>
    <rect x="30" y="30" width="360" height="190" rx="14" fill="none" stroke="url(#hach)" stroke-width="14"/>
    <rect x="37" y="196" width="346" height="22" fill="${C.cin}" opacity=".55"/>${TB(255, 212, 'faixa inferior de 20 cm', 11)}
    <rect x="70" y="70" width="80" height="100" fill="${C.ruim}" opacity=".45" stroke="${C.ruim}" stroke-width="2"/>
    ${TB(110, 62, '40 cm', 11)}${TB(50, 124, '50', 11)}${TB(50, 138, 'cm', 11)}
    <line x1="110" y1="60" x2="110" y2="236" stroke="${C.esc}" stroke-dasharray="4 3"/>
    <circle cx="110" cy="202" r="32" fill="none" stroke="${C.esc}" stroke-width="4" stroke-dasharray="6 3"/>
    ${TB(110, 116, 'ÁREA', 11)}${TB(110, 130, 'CRÍTICA', 11)}
    ${TB(285, 82, 'eixo = centro do volante', 11)}${TB(285, 98, 'base = topo do volante', 11)}
    ${TB(285, 128, 'fora dela: até 3 danos', 12)}
    <line x1="230" y1="150" x2="320" y2="150" stroke="${C.ama}" stroke-width="3"/>${TB(275, 170, 'trinca ≤ 20 cm', 11)}
    <circle cx="350" cy="150" r="8" fill="none" stroke="${C.ama}" stroke-width="3"/>${TB(350, 182, '⌀ ≤ 4 cm', 11)}
    ${T(210, 252, 'Faixa de 20 cm: só carga com PBT > 3.500 kg, micro-ônibus e ônibus;', { s: 10 })}${T(210, 266, 'fica fora da regra dos 70%. Volante tracejado: referência da área crítica.', { s: 10 })}`) },
  'mtl-vc': { t: 'Medidor de transmitância: VC = MR + 7% (art. 19)', svg: svg('0 0 420 170', `
    <rect x="20" y="70" width="380" height="22" rx="11" fill="${C.cin}" opacity=".25"/>
    <rect x="20" y="70" width="${380 * 0.70}" height="22" rx="11" fill="${C.ruim}" opacity=".35"/>
    <line x1="${20 + 380 * 0.70}" y1="55" x2="${20 + 380 * 0.70}" y2="105" stroke="${C.esc}" stroke-width="2"/>${T(20 + 380 * 0.70, 50, 'limite 70%', { b: 1, s: 12 })}
    <circle cx="${20 + 380 * 0.64}" cy="81" r="7" fill="${C.ama}"/>${T(20 + 380 * 0.64 - 6, 125, 'MR 64%', { s: 12, a: 'end' })}
    <circle cx="${20 + 380 * 0.71}" cy="81" r="7" fill="${C.ok}"/>${T(20 + 380 * 0.71 + 6, 125, 'VC 71%', { s: 12, b: 1, c: C.ok, a: 'start' })}
    ${T(210, 152, 'Mediu 64%: soma 7 pontos → 71% ≥ 70%. Não há infração.', { s: 12 })}
    ${T(20, 30, 'escuro', { a: 'start', s: 11 })}${T(400, 30, 'claro', { a: 'end', s: 11 })}${T(210, 30, 'transmitância luminosa (%)', { s: 11 })}`) },
  'chancela': { t: 'Chancela na película: marca do instalador + índice (art. 8º)', svg: svg('0 0 420 170', `
    <rect x="20" y="20" width="380" height="130" rx="12" fill="${C.vid}" opacity=".6" stroke="${C.vidE}" stroke-width="2"/>
    <rect x="260" y="105" width="120" height="34" rx="4" fill="#fff" stroke="${C.esc}"/>
    <text x="320" y="119" fill="#222" font-size="11" text-anchor="middle" font-weight="700">INSTALADORA XYZ</text><text x="320" y="133" fill="#222" font-size="11" text-anchor="middle">TL 75%</text>
    ${T(140, 70, 'gravada de forma indelével,', { s: 12 })}${T(140, 88, 'legível pelo lado EXTERNO', { s: 12, b: 1 })}
    ${T(140, 115, 'falta de chancela ou dado ilegível:', { s: 11 })}${T(140, 130, 'art. 230, XVI (grave)', { s: 11, b: 1 })}`) },

  // ---------- Res. 969/2022: placas (PIV) ----------
  'placa-mercosul': { t: 'Placa padrão Mercosul (PIV) de automóvel: o que tem nela (Res. 969/2022)', svg: svg('0 0 420 230', `${defs}
    <rect x="20" y="40" width="380" height="124" rx="10" fill="#fff" stroke="#222" stroke-width="3"/>
    <rect x="23" y="43" width="374" height="28" rx="7" fill="#1E4FA0"/>
    <text x="210" y="63" fill="#fff" font-size="16" font-weight="700" text-anchor="middle">BRASIL</text>
    <rect x="30" y="47" width="30" height="20" rx="2" fill="#bbb"/><rect x="362" y="47" width="28" height="20" rx="2" fill="#2E9E5B"/>
    <rect x="32" y="82" width="34" height="34" fill="none" stroke="#222"/><path d="M36 86h8v8h-8zM54 86h8v8h-8zM36 104h8v8h-8zM48 98h6v6h-6zM56 106h6v6h-6z" fill="#222"/>
    <text x="226" y="148" fill="#111" font-size="62" font-weight="800" text-anchor="middle" font-family="monospace" letter-spacing="2">ABC1D23</text>
    ${T(20, 30, 'símbolo do Mercosul', { s: 10, a: 'start' })}${seta(45, 33, 45, 46)}
    ${T(376, 30, 'bandeira', { s: 10 })}${seta(376, 33, 376, 46)}
    ${T(20, 190, 'QR Code = lacre', { s: 11, b: 1, a: 'start' })}${T(20, 204, 'eletrônico (art. 3º)', { s: 11, a: 'start' })}${seta(49, 178, 49, 118)}
    ${T(250, 190, '7 caracteres: 3 letras, 1 número,', { s: 11 })}${T(250, 204, '1 letra e 2 números (LLLNLNN)', { s: 11, b: 1 })}
    ${T(210, 224, 'Cor dos caracteres conforme a categoria do veículo (Anexo I)', { s: 10 })}`) },
  'placa-conversao': { t: 'Da placa antiga (PNU) para a Mercosul: troca do 2º número (Anexo II)', svg: svg('0 0 420 220', `${defs}
    <rect x="20" y="20" width="160" height="50" rx="6" fill="#ddd" stroke="#222" stroke-width="2"/><text x="100" y="55" fill="#111" font-size="26" font-weight="800" text-anchor="middle" font-family="monospace">ABC-1<tspan fill="${C.ruim}">2</tspan>34</text>
    ${seta(190, 45, 230, 45)}
    <rect x="240" y="20" width="160" height="50" rx="6" fill="#fff" stroke="#222" stroke-width="2"/><rect x="242" y="22" width="156" height="10" fill="#1E4FA0"/><text x="320" y="62" fill="#111" font-size="26" font-weight="800" text-anchor="middle" font-family="monospace">ABC1<tspan fill="${C.ok}">C</tspan>34</text>
    ${T(100, 90, 'Placa Nacional Única (PNU)', { s: 11 })}${T(320, 90, 'PIV Mercosul', { s: 11 })}
    ${[0,1,2,3,4,5,6,7,8,9].map((n, i) => `<rect x="${22 + i * 38}" y="110" width="34" height="56" rx="5" fill="${C.cin}" opacity=".18" stroke="${C.cin}"/>${T(39 + i * 38, 133, String(n), { s: 16, b: 1 })}${T(39 + i * 38, 158, 'ABCDEFGHIJ'[n], { s: 16, b: 1, c: C.ok })}`).join('')}
    ${T(210, 192, 'O 2º número da parte numérica vira letra: 0=A, 1=B, 2=C ... 9=J.', { s: 11 })}${T(210, 208, 'Os demais caracteres não mudam; a placa anterior fica no CRLV-e.', { s: 11 })}`) },
  'placa-cores': { t: 'Cores dos caracteres por categoria (Anexo I)', svg: svg('0 0 420 250', `
    ${[['Particular', '#111'], ['Aluguel e aprendizagem', '#C62828'], ['Oficial', '#1E4FA0'], ['Fabricante e experiência', '#2E7D32'], ['Diplomática', '#B8860B'], ['Coleção', '#8A8F98']].map(([n, c], i) => `<g transform="translate(${20 + (i % 2) * 200},${12 + Math.floor(i / 2) * 78})"><rect width="180" height="48" rx="5" fill="#fff" stroke="#222" stroke-width="2"/><rect x="2" y="2" width="176" height="10" fill="#1E4FA0"/><text x="90" y="42" fill="${c}" font-size="24" font-weight="800" text-anchor="middle" font-family="monospace">ABC1D23</text><text x="90" y="64" fill="currentColor" font-size="11" text-anchor="middle">${n}</text></g>`).join('')}`) },
  'placa-segunda': { t: 'Segunda placa traseira: engate, bicicleta ou carga cobrindo a placa (art. 4º)', svg: svg('0 0 420 210', `${defs}
    <rect x="60" y="40" width="250" height="110" rx="20" fill="${C.cin}" opacity=".35" stroke="${C.cin}"/>
    <rect x="150" y="118" width="70" height="22" rx="3" fill="#fff" stroke="#222"/><text x="185" y="134" fill="#111" font-size="12" font-weight="800" text-anchor="middle" font-family="monospace">ABC1D23</text>
    <circle cx="335" cy="100" r="22" fill="none" stroke="${C.esc}" stroke-width="4"/><circle cx="385" cy="100" r="22" fill="none" stroke="${C.esc}" stroke-width="4"/><path d="M335 100 L360 78 L385 100 M360 78 L350 70" stroke="${C.esc}" stroke-width="3" fill="none"/>
    <rect x="310" y="128" width="64" height="18" rx="3" fill="#fff" stroke="${C.ok}" stroke-width="2"/><text x="342" y="141" fill="#111" font-size="10" font-weight="800" text-anchor="middle" font-family="monospace">ABC1D23</text>
    <line x1="310" y1="110" x2="236" y2="124" stroke="${C.ruim}" stroke-width="2" stroke-dasharray="4 3"/>${T(250, 108, 'cobre a placa', { s: 10, c: C.ruim })}
    ${T(342, 168, '2ª placa no suporte', { s: 11, b: 1, c: C.ok })}${T(185, 30, 'TRASEIRA', { b: 1, s: 12 })}
    ${T(210, 196, 'Sem a 2ª placa: art. 230, IV, do CTB (gravíssima, remoção).', { s: 11 })}`) },

  // ---------- Res. 938/2022: cronotacógrafo ----------
  'tacografo-disco': { t: 'Disco diagrama de 24 horas: o que ele registra (Res. 938/2022, art. 3º)', svg: svg('0 0 420 300', `${defs}
    <circle cx="150" cy="150" r="130" fill="#fff" stroke="#222" stroke-width="2"/>
    <circle cx="150" cy="150" r="100" fill="none" stroke="#bbb"/><circle cx="150" cy="150" r="70" fill="none" stroke="#bbb"/><circle cx="150" cy="150" r="45" fill="none" stroke="#bbb"/>
    ${Array.from({ length: 24 }, (_, h) => { const a = (h / 24) * 2 * Math.PI - Math.PI / 2; return `<line x1="${150 + 125 * Math.cos(a)}" y1="${150 + 125 * Math.sin(a)}" x2="${150 + 130 * Math.cos(a)}" y2="${150 + 130 * Math.sin(a)}" stroke="#222"/>` + (h % 6 === 0 ? `<text x="${150 + 116 * Math.cos(a)}" y="${154 + 116 * Math.sin(a)}" fill="#222" font-size="10" text-anchor="middle">${h}h</text>` : ''); }).join('')}
    <path d="${Array.from({ length: 97 }, (_, i) => { const t = i / 96, a = t * 2 * Math.PI - Math.PI / 2; const mov = (t > 0.25 && t < 0.45) || (t > 0.52 && t < 0.72); const r = 72 + (mov ? 18 + 8 * Math.sin(i * 1.7) : 0); return (i ? 'L' : 'M') + (150 + r * Math.cos(a)).toFixed(1) + ' ' + (150 + r * Math.sin(a)).toFixed(1); }).join(' ')}" fill="none" stroke="${C.ruim}" stroke-width="2"/>
    <path d="${Array.from({ length: 97 }, (_, i) => { const t = i / 96, a = t * 2 * Math.PI - Math.PI / 2; const mov = (t > 0.25 && t < 0.45) || (t > 0.52 && t < 0.72); const r = mov ? 58 : 52; return (i ? 'L' : 'M') + (150 + r * Math.cos(a)).toFixed(1) + ' ' + (150 + r * Math.sin(a)).toFixed(1); }).join(' ')}" fill="none" stroke="${C.vidE}" stroke-width="5"/>
    <circle cx="150" cy="150" r="30" fill="#eee" stroke="#222"/><text x="150" y="146" fill="#222" font-size="9" text-anchor="middle">condutor,</text><text x="150" y="157" fill="#222" font-size="9" text-anchor="middle">placa, data</text>
    ${T(292, 60, 'Faixa externa:', { a: 'start', s: 11, b: 1 })}${T(292, 74, 'velocidade (km/h)', { a: 'start', s: 11, c: C.ruim })}
    ${T(292, 110, 'Faixa do meio:', { a: 'start', s: 11, b: 1 })}${T(292, 124, 'tempo em movimento', { a: 'start', s: 11, c: C.vidE })}${T(292, 138, 'e paradas', { a: 'start', s: 11, c: C.vidE })}
    ${T(292, 174, 'Centro:', { a: 'start', s: 11, b: 1 })}${T(292, 188, 'condutor e veículo', { a: 'start', s: 11 })}
    ${T(292, 224, 'Guarda: 90 dias', { a: 'start', s: 11, b: 1 })}${T(292, 238, '1 ano se houver', { a: 'start', s: 11 })}${T(292, 252, 'acidente', { a: 'start', s: 11 })}
    ${T(210, 296, 'O agente assina o VERSO, com local, data e hora', { s: 11 })}`) },
  'tacografo-quem': { t: 'Quem precisa de cronotacógrafo (CTB, arts. 105, II, e 136, IV)', svg: svg('0 0 420 170', `
    ${[['🚸', 'Transporte e condução', 'de escolares'], ['🚌', 'Passageiros com mais', 'de 10 lugares'], ['🚛', 'Carga com PBT superior', 'a 4.536 kg']].map(([ic, a, b], i) => `<g transform="translate(${15 + i * 135},20)"><rect width="125" height="110" rx="12" fill="${C.ok}" opacity=".14" stroke="${C.ok}"/><text x="62" y="45" font-size="30" text-anchor="middle">${ic}</text><text x="62" y="78" fill="currentColor" font-size="11" text-anchor="middle" font-weight="700">${a}</text><text x="62" y="94" fill="currentColor" font-size="11" text-anchor="middle" font-weight="700">${b}</text></g>`).join('')}
    ${T(210, 158, 'Sem o aparelho, ou com ele viciado ou defeituoso: art. 230, IX, X ou XIV (grave).', { s: 11 })}`) },
};

// Figura pronta para inserir no texto ou no gabarito
export function figura(id, legenda = '') {
  const d = DESENHOS[id]; if (!d) return '';
  return `<figure class="lt-fig">${d.svg}<figcaption>🖍 ${legenda || d.t}</figcaption></figure>`;
}
