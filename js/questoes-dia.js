// Questões feitas num dia: total, acertos, erros, aproveitamento e matérias resolvidas (usa o registro de questões do aluno).
import { S } from './state.js';
import { esc, pct } from './util.js';
import { nomePadrao } from './leitura/catalogo.js';

export function resumoDia(data) {
  const tp = new Map((S.topicos || []).map((t) => [t.id, t]));
  const mats = new Map();
  let f = 0, a = 0;
  for (const l of S.logs || []) {
    if (l.data !== data) continue;
    const fe = l.feitas || 0, ac = Math.min(fe, l.acertos || 0); if (!fe) continue;
    f += fe; a += ac;
    const m = nomePadrao(tp.get(l.topico_id)?.materia || l.materia || 'Sem matéria');
    const x = mats.get(m) || { f: 0, a: 0 }; x.f += fe; x.a += ac; mats.set(m, x);
  }
  return { f, a, e: f - a, p: f ? pct(a, f) : 0, mats: [...mats].map(([m, x]) => ({ m, ...x, e: x.f - x.a, p: pct(x.a, x.f) })).sort((x, y) => y.f - x.f) };
}

// titulo: texto do cabeçalho; nav: HTML opcional (botões de dia anterior/próximo)
export function cardDia(data, titulo = 'Questões de hoje', nav = '') {
  const r = resumoDia(data);
  const cor = r.p >= 70 ? 'var(--verde)' : r.p >= 50 ? 'var(--ouro2)' : 'var(--vermelho)';
  return `<div class="dp-card qd-card"><div class="row" style="margin-bottom:4px"><h2 style="margin:0">${esc(titulo)}</h2><span class="sp"></span>${nav}</div>
    <div class="qd-num"><div><span>Feitas</span><b>${r.f.toLocaleString('pt-BR')}</b></div><div><span>Acertos</span><b style="color:var(--verde)">${r.a.toLocaleString('pt-BR')}</b></div><div><span>Erros</span><b style="color:var(--vermelho)">${r.e.toLocaleString('pt-BR')}</b></div><div><span>Aproveitamento</span><b style="color:${r.f ? cor : 'inherit'}">${r.f ? r.p + '%' : '—'}</b></div></div>
    ${r.mats.length ? `<div class="qd-mats">${r.mats.map((m) => `<div class="dp-lin"><span>${esc(m.m)}</span><div class="dp-tr"><i style="width:${m.p}%"></i></div><b>${m.p}%</b><em>${m.a} certas · ${m.e} erradas</em></div>`).join('')}</div>` : '<p class="muted" style="margin:10px 0 0">Nenhuma questão registrada neste dia.</p>'}</div>`;
}
