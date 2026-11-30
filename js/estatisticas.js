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
      <div class="est-rodape"><a href="#/horas" class="est-link">⏱ Abrir horas de estudo</a></div>`;
    box.querySelector('.est-x').onclick = fecha;
    box.querySelector('.est-link').onclick = fecha;
    box.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => { per = b.dataset.p; desl = 0; desenha(); }));
    box.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => { desl = Math.min(0, desl + Number(b.dataset.d)); desenha(); }));
  };
  desenha();
}
