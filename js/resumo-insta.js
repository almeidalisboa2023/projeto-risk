// Resumo de estudos em imagem 1080x1920 (formato Stories do Instagram): horas, gráfico por matéria e questões.
import { S } from './state.js';
import { esc, hoje, iso, addDias } from './util.js';
import { modal, toast } from './ui.js';

const W = 1080, H = 1920;
const COR = { bg: '#0e1117', card: '#151a23', borda: '#252c38', txt: '#eef0f3', sec: '#9aa3b2', ouro: '#d6a83d' };
const fmtH = (min) => `${Math.floor(min / 60)}h${String(Math.round(min % 60)).padStart(2, '0')}`;
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const ddm = (d) => `${String(d.getDate()).padStart(2, '0')} ${MESES[d.getMonth()]}`;

export function dados(dias) {
  const fim = hoje(), ini = dias ? addDias(fim, -dias + 1) : null;
  const dentro = (d) => (!ini || d >= iso(ini)) && d <= iso(fim);
  const sess = S.sessoes.filter((s) => dentro(s.data)), logs = S.logs.filter((l) => dentro(l.data));
  const por = new Map(); for (const s of sess) por.set(s.materia || 'Outros', (por.get(s.materia || 'Outros') || 0) + (s.minutos || 0));
  const mats = [...por].sort((a, b) => b[1] - a[1]);
  const primeiro = sess.map((s) => s.data).sort()[0];
  return {
    min: sess.reduce((x, s) => x + (s.minutos || 0), 0), mats,
    feitas: logs.reduce((n, l) => n + (l.feitas || 0), 0), acertos: logs.reduce((n, l) => n + (l.acertos || 0), 0),
    de: ini || (primeiro ? new Date(primeiro + 'T12:00:00') : fim), ate: fim, dias,
  };
}

async function logo() { const im = new Image(); im.src = 'img/risk-logo.png'; await im.decode(); return im; }
function corta(c, t, max) { if (c.measureText(t).width <= max) return t; while (t.length > 1 && c.measureText(t + '…').width > max) t = t.slice(0, -1); return t + '…'; }
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }

export async function desenhar(cv, d) {
  cv.width = W; cv.height = H; const c = cv.getContext('2d');
  c.fillStyle = COR.bg; c.fillRect(0, 0, W, H);
  c.textBaseline = 'alphabetic';
  const T = (txt, x, y, tam, { peso = 600, cor = COR.txt, al = 'left', fam = 'Montserrat' } = {}) => { c.font = `${peso} ${tam}px ${fam}, 'IBM Plex Sans', sans-serif`; c.fillStyle = cor; c.textAlign = al; c.fillText(txt, x, y); };
  try { await document.fonts.load('700 40px Montserrat'); await document.fonts.load('400 30px "IBM Plex Sans"'); } catch { /* segue com a fonte padrão */ }
  // topo
  const lg = await logo(), lh = 120, lw = (lg.width / lg.height) * lh; c.save(); rr(c, 80, 130, lw, lh, 18); c.clip(); c.fillStyle = '#000'; c.fillRect(80, 130, lw, lh); c.drawImage(lg, 80, 130, lw, lh); c.restore();
  T('MEU RESUMO DE ESTUDOS', W - 80, 205, 30, { peso: 600, cor: COR.ouro, al: 'right' });
  c.fillStyle = COR.borda; c.fillRect(80, 290, W - 160, 2);
  // horas
  T(d.dias ? `HORAS ESTUDADAS · ${d.dias} DIAS` : 'HORAS DE ESTUDO · TOTAL', 80, 390, 30, { peso: 600, cor: COR.sec });
  T(fmtH(d.min), 80, 590, 220, { peso: 800, cor: COR.ouro });
  c.fillStyle = COR.ouro; c.fillRect(80, 630, 120, 6);
  // gráfico por matéria
  const topo = 720; T('TEMPO POR MATÉRIA', 80, topo, 30, { peso: 600, cor: COR.sec });
  const maxN = 7, lista = d.mats.slice(0, maxN), resto = d.mats.slice(maxN).reduce((x, m) => x + m[1], 0);
  if (resto) lista.push(['Outras', resto]);
  const mx = Math.max(1, ...lista.map((m) => m[1])), ay = topo + 40, linh = 78, altC = Math.max(1, lista.length) * linh + 20;
  rr(c, 80, ay, W - 160, altC, 24); c.fillStyle = COR.card; c.fill(); c.strokeStyle = COR.borda; c.lineWidth = 2; c.stroke();
  if (!lista.length) T('Nenhuma sessão de estudo registrada no período.', W / 2, ay + 70, 28, { peso: 400, cor: COR.sec, al: 'center', fam: "'IBM Plex Sans'" });
  lista.forEach(([nome, min], i) => {
    const y = ay + 20 + i * linh; c.font = "500 26px 'IBM Plex Sans', sans-serif";
    T(corta(c, nome, 560), 116, y + 30, 26, { peso: 500, fam: "'IBM Plex Sans'" });
    T(fmtH(min), W - 116, y + 30, 26, { peso: 700, cor: COR.ouro, al: 'right' });
    const bw = W - 232; rr(c, 116, y + 42, bw, 12, 6); c.fillStyle = COR.bg; c.fill();
    rr(c, 116, y + 42, Math.max(12, (min / mx) * bw), 12, 6); c.fillStyle = i === 0 ? COR.ouro : '#7b8496'; c.fill();
  });
  // questões
  const qy = ay + altC + 70; T('QUESTÕES RESOLVIDAS', 80, qy, 30, { peso: 600, cor: COR.sec });
  rr(c, 80, qy + 30, W - 160, 230, 24); c.fillStyle = COR.card; c.fill(); c.strokeStyle = COR.borda; c.stroke();
  T(d.feitas.toLocaleString('pt-BR'), 130, qy + 190, 150, { peso: 800, cor: COR.txt });
  const pc = d.feitas ? Math.round((d.acertos / d.feitas) * 100) : 0;
  T(`${pc}%`, W - 130, qy + 160, 90, { peso: 800, cor: COR.ouro, al: 'right' });
  T('de acerto', W - 130, qy + 215, 26, { peso: 400, cor: COR.sec, al: 'right', fam: "'IBM Plex Sans'" });
  // rodapé
  c.fillStyle = COR.borda; c.fillRect(80, H - 190, W - 160, 2);
  T('PROJETO R.I.S.K.', W / 2, H - 120, 34, { peso: 700, al: 'center' });
  T('Constância todo dia. Aprovação no fim.', W / 2, H - 76, 24, { peso: 400, cor: COR.sec, al: 'center', fam: "'IBM Plex Sans'" });
}

export function abrir(diasInicial = 7) {
  modal(`<h2 style="margin:0 0 10px">Resumo para o Instagram</h2>
    <div class="ri-per">${[[7, '7 dias'], [30, '30 dias'], [0, 'Total']].map(([n, t]) => `<button type="button" class="btn sec mini ${n === diasInicial ? 'on' : ''}" data-n="${n}">${t}</button>`).join('')}</div>
    <div class="ri-prev"><canvas id="riCv"></canvas></div>
    <div class="ri-bt"><button class="btn" id="riBx" type="button">Baixar imagem</button><button class="btn sec" id="riCp" type="button" hidden>Compartilhar</button></div>
    <p class="muted" style="font-size:12px;margin:8px 0 0">Imagem 1080 × 1920 px, no formato dos Stories.</p>`, {
    onMount: (m) => {
      const cv = m.querySelector('#riCv'); let dias = diasInicial;
      const ajusta = () => { const h = Math.max(300, Math.min(window.innerHeight * 0.58, 640)), w = Math.min(h * 1080 / 1920, m.clientWidth - 60); cv.style.setProperty('width', Math.round(w) + 'px', 'important'); cv.style.setProperty('height', Math.round(w * 1920 / 1080) + 'px', 'important'); cv.style.setProperty('max-width', 'none', 'important'); };
      ajusta(); window.addEventListener('resize', ajusta);
      const desenha = () => desenhar(cv, dados(dias)).catch((e) => toast('Não foi possível gerar a imagem: ' + (e.message || e), 'erro'));
      m.querySelectorAll('.ri-per button').forEach((b) => (b.onclick = () => { dias = Number(b.dataset.n); m.querySelectorAll('.ri-per button').forEach((x) => x.classList.toggle('on', x === b)); desenha(); }));
      const blob = () => new Promise((ok) => cv.toBlob(ok, 'image/png'));
      const nome = () => `resumo-risk-${iso(hoje())}.png`;
      m.querySelector('#riBx').onclick = async () => { const b = await blob(), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nome(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
      const cp = m.querySelector('#riCp');
      if (navigator.canShare && navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] })) {
        cp.hidden = false;
        cp.onclick = async () => { try { await navigator.share({ files: [new File([await blob()], nome(), { type: 'image/png' })] }); } catch { /* cancelado */ } };
      }
      desenha();
    },
  });
}
