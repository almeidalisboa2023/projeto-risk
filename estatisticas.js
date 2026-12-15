// Painel de estatísticas de estudo: gráfico de pizza das horas por matéria (dia, semana, mês, ano ou tudo).
import { S } from './state.js';
import { esc, hoje, iso, addDias, segundaDa, ddmm } from './util.js';

const CORES = ['#F5C518', '#22C55E', '#8B5CF6', '#EC4899', '#3B82F6', '#F97316', '#14B8A6', '#EF4444', '#A3E635', '#06B6D4', '#D946EF', '#EAB308', '#6366F1', '#10B981', '#FB7185', '#84CC16', '#0EA5E9', '#F59E0B', '#A855F7', '#64748B'];
const PER = [['dia', 'Dia'], ['semana', 'Semana'], ['mes', 'Mês'], ['ano', 'Ano'], ['tudo', 'Tudo']];
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const hm = (m) => { m = Math.round(m || 0); const h = Math.floor(m / 60), r = m % 60; return h ? `${h}h ${String(r).padStart(2, '0')}min` : `${r}min`; };

// Intervalo [ini, fim] do período, deslocado "desl" períodos para trás/frente
function intervalo(per, desl) {
  const h = hoje();
  if (per === 'dia') { const d = addDias(h, desl); return [d, d, d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })]; }
  if (per === 'semana') { const s = addDias(segundaDa(h), 7 * desl); return [s, addDias(s, 6), `${ddmm(s)} a ${ddmm(addDias(s, 6))}`]; }
  if (per === 'mes') { const d = new Date(h.getFullYear(), h.getMonth() + desl, 1); return [d, new Date(d.getFullYear(), d.getMonth() + 1, 0), `${MES[d.getMonth()]} de ${d.getFullYear()}`]; }
  if (per === 'ano') { const y = h.getFullYear() + desl; return [new Date(y, 0, 1), new Date(y, 11, 31), String(y)]; }
  return [null, null, 'desde o início'];
}

function pizza(fatias) {
  const tot = fatias.reduce((s, f) => s + f.min, 0);
  if (!tot) return '<div class="est-vazio">Nenhuma hora registrada neste período.</div>';
  if (fatias.length === 1) return `<svg viewBox="0 0 200 200" class="est-pizza"><circle cx="100" cy="100" r="96" fill="${fatias[0].cor}"/><circle cx="100" cy="100" r="44" fill="#0f0d0b"/><text x="100" y="96" text-anchor="middle" class="est-pz-n">${Math.floor(tot / 60)}h</text><text x="100" y="114" text-anchor="middle" class="est-pz-t">no período</text></svg>`;
  let a = -Math.PI / 2; const R = 96, C = 100;
  const ps = fatias.map((f) => {
    const ang = (f.min / tot) * Math.PI * 2, b = a + ang;
    const x1 = C + R * Math.cos(a), y1 = C + R * Math.sin(a), x2 = C + R * Math.cos(b), y2 = C + R * Math.sin(b);
    const d = `M${C},${C} L${x1.toFixed(2)},${y1.toFixed(2)} A${R},${R} 0 ${ang > Math.PI ? 1 : 0} 1 ${x2.toFixed(2)},${y2.toFixed(2)} Z`;
    a = b; return `<path d="${d}" fill="${f.cor}" stroke="#0b0a09" stroke-width="1.2"><title>${esc(f.nome)}: ${hm(f.min)}</title></path>`;
  });
  return `<svg viewBox="0 0 200 200" class="est-pizza" role="img" aria-label="Gráfico de pizza das horas por matéria">${ps.join('')}<circle cx="100" cy="100" r="44" fill="#0f0d0b"/><text x="100" y="96" text-anchor="middle" class="est-pz-n">${Math.floor(tot / 60)}h</text><text x="100" y="114" text-anchor="middle" class="est-pz-t">no período</text></svg>`;
}

export function abrirEstatisticas() {
  document.querySelector('.est-fundo')?.remove();
  // cor fixa por matéria (a mesma em todos os períodos)
  const todas = new Map(); for (const s of S.sessoes) todas.set(s.materia || 'Sem matéria', (todas.get(s.materia || 'Sem matéria') || 0) + s.minutos);
  const corDe = new Map([...todas].sort((x, y) => y[1] - x[1]).map(([n], i) => [n, CORES[i % CORES.length]]));
  let per = 'semana', desl = 0;
  const fundo = document.createElement('div'); fundo.className = 'est-fundo';
  fundo.innerHTML = '<div class="est-painel mesa" role="dialog" aria-modal="true" aria-label="Estatísticas de estudo"></div>';
  document.body.appendChild(fundo);
  const box = fundo.querySelector('.est-painel');
  const fecha = () => { fundo.remove(); document.removeEventListener('keydown', esc_); };
  const esc_ = (e) => { if (e.key === 'Escape') fecha(); };
  document.addEventListener('keydown', esc_);
  fundo.addEventListener('click', (e) => { if (e.target === fundo) fecha(); });
  const desenha = () => {
    const [ini, fim, rot] = intervalo(per, desl);
    const ss = S.sessoes.filter((s) => !ini || (s.data >= iso(ini) && s.data <= iso(fim)));
    const por = new Map(); for (const s of ss) por.set(s.materia || 'Sem matéria', (por.get(s.materia || 'Sem matéria') || 0) + s.minutos);
    const fatias = [...por].map(([nome, min]) => ({ nome, min, cor: corDe.get(nome) || '#999' })).sort((x, y) => y.min - x.min);
    const tot = fatias.reduce((s, f) => s + f.min, 0);
    const dias = new Set(ss.filter((s) => s.minutos > 0).map((s) => s.data)).size;
    const fimEf = fim && fim > hoje() ? hoje() : fim;
    const nDias = ini ? Math.max(1, Math.round((fimEf - ini) / 864e5) + 1) : (S.sessoes.length ? Math.round((hoje() - new Date(S.sessoes[0].data + 'T00:00')) / 864e5) + 1 : 1);
    box.innerHTML = `<div class="est-topo"><h2>📊 Estatísticas de estudo</h2><button class="est-x" aria-label="Fechar">✕</button></div>
      <div class="est-abas">${PER.map(([k, n]) => `<button data-p="${k}" class="${k === per ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="est-nav">${per !== 'tudo' ? '<button data-d="-1" aria-label="Anterior">‹</button>' : ''}<span>${esc(rot)}</span>${per !== 'tudo' ? `<button data-d="1" aria-label="Próximo" ${desl >= 0 ? 'disabled' : ''}>›</button>` : ''}</div>
      <div class="est-corpo">
        <div class="est-graf">${pizza(fatias)}<div class="est-total">${hm(tot)}</div>
          <div class="est-kpis"><div><b>${dias}</b><span>dias com estudo</span></div><div><b>${hm(tot / Math.max(1, nDias))}</b><span>média por dia</span></div><div><b>${fatias.length}</b><span>matérias</span></div></div></div>
        <div class="est-leg">${fatias.length ? fatias.map((f) => `<div class="est-li"><i style="background:${f.cor}"></i><span class="est-nome">${esc(f.nome)}</span><b>${hm(f.min)}</b><em>${Math.round((f.min / tot) * 100)}%</em><div class="est-barra"><u style="width:${(f.min / fatias[0].min) * 100}%;background:${f.cor}"></u></div></div>`).join('') : '<p class="est-vazio">Use o cronômetro ou lance horas em "Horas de estudo" para ver suas estatísticas.</p>'}</div>
      </div>
      <div class="est-rodape"><button type="button" class="est-link est-baixar" ${tot ? '' : 'disabled'}>📲 Baixar imagem para o Instagram</button><a href="#/horas" class="est-link">⏱ Abrir horas de estudo</a></div>`;
    box.querySelector('.est-x').onclick = fecha;
    box.querySelector('a.est-link').onclick = fecha;
    box.querySelector('.est-baixar').onclick = async (ev) => {
      const b = ev.currentTarget; b.disabled = true; const t0 = b.textContent; b.textContent = 'Gerando imagem…';
      try { await baixarStory({ fatias, tot, rot, per, dias, media: tot / Math.max(1, nDias) }); } catch (e) { alert('Não foi possível gerar a imagem: ' + e.message); }
      b.disabled = false; b.textContent = t0;
    };
    box.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => { per = b.dataset.p; desl = 0; desenha(); }));
    box.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => { desl = Math.min(0, desl + Number(b.dataset.d)); desenha(); }));
  };
  desenha();
}

// ---------- Imagem 1080 x 1920 (formato do story do Instagram) ----------
const carrega = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
const ROT_PER = { dia: 'Hoje', semana: 'Esta semana', mes: 'Este mês', ano: 'Este ano', tudo: 'Desde o início' };
function hmLongo(m) { m = Math.round(m || 0); const h = Math.floor(m / 60), r = m % 60; return h ? `${h}h ${String(r).padStart(2, '0')}min` : `${r}min`; }

async function baixarStory({ fatias, tot, rot, per, dias, media }) {
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  try { await document.fonts?.ready; } catch {}
  const F = (peso, px) => `${peso} ${px}px "IBM Plex Sans", system-ui, sans-serif`;
  // fundo escuro com brilho de luminária
  g.fillStyle = '#0b0908'; g.fillRect(0, 0, W, H);
  const [esq, dir, logo] = await Promise.all([carrega('img/painel/esq.webp'), carrega('img/painel/dir.webp'), carrega('img/logo-3d.webp')]);
  const lateral = (img, x, y, w, inverte) => { if (!img) return; const h = (img.height / img.width) * w; g.save(); g.globalAlpha = 0.5; g.drawImage(img, x, y, w, h);
    const f = g.createLinearGradient(inverte ? x + w : x, 0, inverte ? x : x + w, 0); f.addColorStop(0, 'rgba(11,9,8,0)'); f.addColorStop(1, 'rgba(11,9,8,1)'); g.globalAlpha = 1; g.fillStyle = f; g.fillRect(x, y, w, h);
    const fv = g.createLinearGradient(0, y, 0, y + h); fv.addColorStop(0, 'rgba(11,9,8,.2)'); fv.addColorStop(1, 'rgba(11,9,8,1)'); g.fillStyle = fv; g.fillRect(x, y, w, h); g.restore(); };
  lateral(esq, -40, 0, 380, false); lateral(dir, W - 320, 0, 320, true);
  let gr = g.createRadialGradient(W * 0.2, 120, 10, W * 0.2, 120, 900); gr.addColorStop(0, 'rgba(255,176,72,.35)'); gr.addColorStop(1, 'rgba(255,176,72,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  gr = g.createRadialGradient(W * 0.85, H, 10, W * 0.85, H, 900); gr.addColorStop(0, 'rgba(255,150,50,.22)'); gr.addColorStop(1, 'rgba(255,150,50,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // cabeçalho
  g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = F('italic 800', 86); g.fillText('Minha evolução', W / 2, 190);
  g.fillStyle = '#F5C518'; g.font = F('italic 800', 86); g.fillText('nos estudos', W / 2, 285);
  g.strokeStyle = '#F5C518'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(W / 2 - 230, 318); g.quadraticCurveTo(W / 2, 302, W / 2 + 230, 318); g.stroke();
  g.fillStyle = 'rgba(244,241,234,.85)'; g.font = F(600, 34); g.fillText(`${ROT_PER[per] || ''}${per !== 'tudo' ? ' · ' + rot : ''}`.toUpperCase().slice(0, 52), W / 2, 380);
  // pizza
  const cx = W / 2, cy = 700, R = 270;
  g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fillStyle = '#000'; g.fill(); g.restore();
  let a = -Math.PI / 2;
  for (const f of fatias) { const b = a + (f.min / tot) * Math.PI * 2; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, a, b); g.closePath(); g.fillStyle = f.cor; g.fill(); if (fatias.length > 1) { g.strokeStyle = '#0b0908'; g.lineWidth = 3; g.stroke(); } a = b; }
  g.beginPath(); g.arc(cx, cy, 128, 0, Math.PI * 2); g.fillStyle = '#0f0d0b'; g.fill();
  g.fillStyle = '#fff'; g.font = F(800, 64); g.fillText(`${Math.floor(tot / 60)}h`, cx, cy + 8); g.fillStyle = 'rgba(255,255,255,.65)'; g.font = F(600, 26); g.fillText('estudadas', cx, cy + 48);
  // total e indicadores
  g.fillStyle = '#fff'; g.font = F(800, 92); g.fillText(hmLongo(tot), W / 2, 1075);
  const kp = [[String(dias), 'dias com estudo'], [hmLongo(media), 'média por dia'], [String(fatias.length), fatias.length === 1 ? 'matéria' : 'matérias']];
  kp.forEach(([v, t], i) => { const x = 90 + i * 310, y = 1115, w = 280, h = 120; g.fillStyle = 'rgba(255,255,255,.06)'; g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 2; rr(g, x, y, w, h, 22); g.fill(); g.stroke();
    g.fillStyle = '#F5C518'; g.font = F(800, 44); g.fillText(v, x + w / 2, y + 58); g.fillStyle = 'rgba(244,241,234,.75)'; g.font = F(500, 24); g.fillText(t, x + w / 2, y + 96); });
  // legenda (até 6 matérias; o resto vira "Outras")
  let lista = fatias.slice(0, 6); const resto = fatias.slice(6).reduce((x, f) => x + f.min, 0);
  if (resto) lista = [...lista, { nome: `Outras (${fatias.length - 6})`, min: resto, cor: '#64748B' }];
  g.textAlign = 'left'; let y = 1300;
  for (const f of lista) {
    g.fillStyle = f.cor; rr(g, 90, y - 26, 30, 30, 7); g.fill();
    g.fillStyle = '#fff'; g.font = F(600, 34); let nome = f.nome; while (g.measureText(nome).width > 560 && nome.length > 4) nome = nome.slice(0, -2); if (nome !== f.nome) nome += '…'; g.fillText(nome, 140, y);
    g.textAlign = 'right'; g.font = F(800, 34); g.fillText(hmLongo(f.min), 860, y); g.fillStyle = 'rgba(244,241,234,.7)'; g.font = F(600, 30); g.fillText(`${Math.round((f.min / tot) * 100)}%`, 990, y); g.textAlign = 'left';
    g.fillStyle = 'rgba(255,255,255,.08)'; rr(g, 140, y + 14, 850, 8, 4); g.fill(); g.fillStyle = f.cor; rr(g, 140, y + 14, Math.max(8, 850 * (f.min / lista[0].min)), 8, 4); g.fill();
    y += 66;
  }
  // rodapé com a marca
  g.textAlign = 'center';
  g.fillStyle = 'rgba(244,241,234,.9)'; g.font = F('italic 600', 36); g.fillText('“Disciplina hoje, aprovação amanhã!”', W / 2, 1790);
  if (logo) { const lh = 64, lw = (logo.width / logo.height) * lh; g.drawImage(logo, W / 2 - lw - 140, 1820, lw, lh); }
  g.fillStyle = '#F5C518'; g.font = F(800, 34); g.fillText('PROJETO R.I.S.K.', W / 2 + (logo ? 30 : 0), 1866);
  const blob = await new Promise((ok) => cv.toBlob(ok, 'image/png'));
  const nomeArq = `minha-evolucao-${iso(hoje())}.png`;
  const arq = new File([blob], nomeArq, { type: 'image/png' });
  // No celular, abre o menu de compartilhar (Instagram, WhatsApp, salvar na galeria); no computador, baixa o arquivo
  if (navigator.canShare && navigator.canShare({ files: [arq] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
    try { await navigator.share({ files: [arq], title: 'Minha evolução nos estudos' }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const url = URL.createObjectURL(blob); const lk = document.createElement('a'); lk.href = url; lk.download = nomeArq; document.body.appendChild(lk); lk.click(); lk.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
