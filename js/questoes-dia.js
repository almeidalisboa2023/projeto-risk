// Questões resolvidas no dia, na semana ou no mês: rosca (acertos x erros), totais e desempenho por matéria.
import { S } from './state.js';
import { esc, pct, hoje, iso, addDias, segundaDa, ddmm } from './util.js';
import { nomePadrao } from './leitura/catalogo.js';

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

export function resumo(ini, fim) {
  const tp = new Map((S.topicos || []).map((t) => [t.id, t])), mats = new Map();
  let f = 0, a = 0;
  for (const l of S.logs || []) {
    if (l.data < ini || l.data > fim) continue;
    const fe = l.feitas || 0, ac = Math.min(fe, l.acertos || 0); if (!fe) continue;
    f += fe; a += ac;
    const m = nomePadrao(tp.get(l.topico_id)?.materia || l.materia || 'Sem matéria');
    const x = mats.get(m) || { f: 0, a: 0 }; x.f += fe; x.a += ac; mats.set(m, x);
  }
  return { f, a, e: f - a, p: f ? pct(a, f) : 0, mats: [...mats].map(([m, x]) => ({ m, ...x, e: x.f - x.a, p: pct(x.a, x.f) })).sort((x, y) => y.f - x.f) };
}
export const resumoDia = (d) => resumo(d, d);

function intervalo(per, desl) {
  const h = hoje();
  if (per === 'dia') { const d = addDias(h, desl); return [iso(d), iso(d), desl === 0 ? 'Hoje' : desl === -1 ? 'Ontem' : `${ddmm(d)}/${d.getFullYear()}`]; }
  if (per === 'semana') { const s = addDias(segundaDa(h), 7 * desl), e = addDias(s, 6); return [iso(s), iso(e), desl === 0 ? 'Esta semana' : `${ddmm(s)} a ${ddmm(e)}`]; }
  const d = new Date(h.getFullYear(), h.getMonth() + desl, 1), e = new Date(d.getFullYear(), d.getMonth() + 1, 0);
  return [iso(d), iso(e), desl === 0 ? 'Este mês' : `${MESES[d.getMonth()]} de ${d.getFullYear()}`];
}

function rosca(r) {
  const R = 70, C = 2 * Math.PI * R, ac = r.f ? (r.a / r.f) * C : 0, er = r.f ? C - ac : 0;
  return `<svg viewBox="0 0 180 180" class="qd-rosca" role="img" aria-label="${r.a} acertos e ${r.e} erros"><circle cx="90" cy="90" r="${R}" fill="none" stroke="var(--borda)" stroke-width="18"/>
    ${r.f ? `<circle cx="90" cy="90" r="${R}" fill="none" stroke="var(--verde)" stroke-width="18" stroke-dasharray="${ac.toFixed(2)} ${(C - ac).toFixed(2)}" transform="rotate(-90 90 90)"/>
    ${r.e ? `<circle cx="90" cy="90" r="${R}" fill="none" stroke="var(--vermelho)" stroke-width="18" stroke-dasharray="${er.toFixed(2)} ${(C - er).toFixed(2)}" stroke-dashoffset="${(-ac).toFixed(2)}" transform="rotate(-90 90 90)"/>` : ''}` : ''}</svg>`;
}
const ini2 = (m) => esc(m.replace(/^(Direito|Legisla[çc][ãa]o|L[íi]ngua)\s+(de |da |do |dos |das )?/i, '').trim().slice(0, 2).toUpperCase() || m.slice(0, 2).toUpperCase());

// Monta o cartão dentro de "box". Tem abas Hoje / Semana / Mês e setas para navegar entre períodos.
export function montarQuestoesDia(box, titulo = 'Questões por matéria') {
  let per = 'dia', desl = 0;
  const desenha = () => {
    const [ini, fim, rot] = intervalo(per, desl), r = resumo(ini, fim), meta = S.profile?.meta_questoes || 30;
    const cor = r.p >= 70 ? 'var(--verde)' : r.p >= 50 ? 'var(--ouro2)' : 'var(--vermelho)';
    box.innerHTML = `<div class="dp-card qd-card"><div class="qd-topo"><h2>${esc(titulo)}</h2>
      <div class="qd-ctl"><div class="qd-nav"><button type="button" data-d="-1" aria-label="Período anterior">‹</button><span>${esc(rot)}</span><button type="button" data-d="1" aria-label="Próximo período" ${desl >= 0 ? 'disabled' : ''}>›</button></div>
      <div class="qd-abas">${[['dia', 'Hoje'], ['semana', 'Semana'], ['mes', 'Mês']].map(([k, n]) => `<button type="button" data-p="${k}" class="${per === k ? 'on' : ''}">${n}</button>`).join('')}</div></div></div>
      <div class="qd-corpo">
        <div class="qd-esq"><div class="qd-anel">${rosca(r)}<div class="qd-centro"><b>${r.f.toLocaleString('pt-BR')}</b><small>${per === 'dia' && desl === 0 ? 'de ' + meta : 'feitas'}</small></div></div>
          <ul class="qd-leg"><li><i style="background:var(--txt2)"></i>Feitas<b>${r.f.toLocaleString('pt-BR')}</b></li><li><i style="background:var(--verde)"></i>Acertos<b>${r.a.toLocaleString('pt-BR')}</b></li><li><i style="background:var(--vermelho)"></i>Erros<b>${r.e.toLocaleString('pt-BR')}</b></li><li><i style="background:${r.f ? cor : 'var(--txt2)'}"></i>Aproveitamento<b>${r.f ? r.p + '%' : '—'}</b></li></ul></div>
        <div class="qd-dir">${r.mats.length ? r.mats.map((m) => `<div class="qd-mat"><span class="qd-ic">${ini2(m.m)}</span><div class="qd-mn"><b>${esc(m.m)}</b><div class="dp-tr"><i style="width:${m.p}%"></i></div></div><strong>${m.p}%</strong><span class="qd-pill">${m.a} ${m.a === 1 ? 'certa' : 'certas'}<br>${m.e} ${m.e === 1 ? 'errada' : 'erradas'}</span></div>`).join('') : '<p class="muted" style="margin:0;align-self:center">Nenhuma questão registrada neste período.</p>'}</div>
      </div></div>`;
    box.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => { per = b.dataset.p; desl = 0; desenha(); }));
    box.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => { desl = Math.min(0, desl + Number(b.dataset.d)); desenha(); }));
  };
  desenha();
}
