// Início: o que fazer hoje, em uma tela limpa.
import { S } from '../state.js';
import { esc, hoje, iso, parseISO, addDias, pct, semanaDe, DIAS, idxDia, segundaDa, dataExtenso } from '../util.js';
import { sugestoes } from '../revisoes.js';
import { atrasados } from './replanejar.js';
import { caixaAvisos } from '../avisos.js';
import { meuCurso } from '../cursos.js';
import { convite } from './convite.js';
import { acharLeitura } from '../leitura/index.js';

const fmtH = (m) => `${Math.floor((m || 0) / 60)}h${String(Math.round((m || 0) % 60)).padStart(2, '0')}`;
const virg = (n) => String(n).replace('.', ',');

export async function render(el) {
  const ed = S.edital, h = hoje(), hojeISO = iso(h);
  const nome = (S.profile.nome || '').split(' ')[0] || 'estudante';
  const semanaAtual = ed ? semanaDe(ed.data_inicio, h) : null;
  const tarefasHoje = ed ? S.tarefas.filter((t) => t.semana === semanaAtual && t.dia === DIAS[idxDia(h)]) : [];
  const abertas = tarefasHoje.filter((t) => !t.concluido);

  // Números do dia
  const meta = S.profile.meta_questoes || 30;
  const qHoje = S.logs.filter((l) => l.data === hojeISO).reduce((s, l) => s + (l.feitas || 0), 0);
  const min = (a, b) => S.sessoes.filter((s) => s.data >= iso(a) && s.data <= iso(b)).reduce((x, s) => x + (s.minutos || 0), 0);
  const minHoje = min(h, h), minSem = min(segundaDa(h), h);
  const soma = (a, b) => { const l = S.logs.filter((x) => x.data >= iso(a) && x.data <= iso(b)); return [l.reduce((s, x) => s + (x.feitas || 0), 0), l.reduce((s, x) => s + (x.acertos || 0), 0)]; };
  const [f7, a7] = soma(addDias(h, -6), h), [fp, ap] = soma(addDias(h, -13), addDias(h, -7));
  const ac7 = f7 ? Math.round((a7 / f7) * 1000) / 10 : null, acP = fp ? (ap / fp) * 100 : null;
  const dAc = ac7 != null && acP != null ? Math.round((ac7 - acP) * 10) / 10 : null;
  const ativ = new Set([...S.logs.filter((l) => l.feitas > 0).map((l) => l.data), ...S.tarefas.filter((t) => t.concluido && t.concluido_em).map((t) => String(t.concluido_em).slice(0, 10)), ...S.sessoes.filter((s) => s.minutos > 0).map((s) => s.data)]);
  let seq = 0; for (let d = ativ.has(hojeISO) ? h : addDias(h, -1); ativ.has(iso(d)); d = addDias(d, -1)) seq++;
  const totF = S.logs.reduce((n, l) => n + (l.feitas || 0), 0), totA = S.logs.reduce((n, l) => n + (l.acertos || 0), 0);
  const atr = ed ? atrasados().length : 0;
  const sug = ed ? sugestoes(3) : [];

  const linkEstudar = (t) => { const r = acharLeitura(t.materia, t.topico); return r?.a ? `#/leitura?a=${r.mat.id}/${r.a.id}` : '#/calendario'; };
  const dx = dataExtenso(h).replace(/-feira/, '').replace(/ de \d{4}$/, ''); const dia = dx.charAt(0).toUpperCase() + dx.slice(1);
  const blocos = tarefasHoje.length ? `${abertas.length} ${abertas.length === 1 ? 'bloco' : 'blocos'} para hoje` : 'sem blocos para hoje';

  el.innerHTML = `
  <header class="in-topo">
    <div><h1>Olá, ${esc(nome)}</h1><p>${esc(dia)} · ${blocos}</p></div>
    <a class="btn in-go" href="#/calendario">Começar a estudar</a>
  </header>
  ${meuCurso() && (!ed || !S.tarefas.length) ? convite(meuCurso()) : ''}
  <section class="in-num">
    <div class="in-tot"><span>Questões feitas</span><b>${totF.toLocaleString('pt-BR')}</b><em>${totF ? `${totA.toLocaleString('pt-BR')} acertos · ${pct(totA, totF)}%` : 'registre a primeira questão'}</em></div>
    <div><span>Questões hoje</span><b>${qHoje} <small>de ${meta}</small></b><i class="in-bar"><u style="width:${Math.min(100, pct(qHoje, meta) || 0)}%"></u></i></div>
    <div><span>Estudo hoje</span><b>${fmtH(minHoje)}</b><em>${fmtH(minSem)} na semana</em></div>
    <div><span>Acerto em 7 dias</span><b>${ac7 != null ? virg(ac7) + '%' : '—'}</b>${dAc != null ? `<em class="${dAc >= 0 ? 'ok' : 'bad'}">${dAc >= 0 ? '+' : '−'}${virg(Math.abs(dAc))} ${Math.abs(dAc) === 1 ? 'ponto' : 'pontos'}</em>` : '<em>sem semana anterior</em>'}</div>
    <div><span>Sequência</span><b>${seq} ${seq === 1 ? 'dia' : 'dias'}</b><em>${seq ? 'estudando sem parar' : 'estude hoje para começar'}</em></div>
  </section>
  <div class="in-col">
    <section class="in-cx"><h2>Tarefas de hoje</h2>
      ${tarefasHoje.length ? tarefasHoje.map((t) => `<div class="in-it ${t.concluido ? 'feito' : ''}"><div><b>${esc(t.materia)}</b><span>${esc(t.topico)}</span></div>${t.concluido ? '<em class="in-ok">Concluído</em>' : `<a class="btn sec in-b ouro" href="${linkEstudar(t)}">Estudar</a>`}</div>`).join('') : '<p class="in-vazio">Nenhuma tarefa para hoje. Veja o Cronograma para montar sua semana.</p>'}
    </section>
    <section class="in-cx"><h2>Revisar agora</h2>
      ${sug.length ? sug.map((s) => `<div class="in-it"><div><b>${esc(s.tp.materia)} · ${esc(s.tp.topico.length > 60 ? s.tp.topico.slice(0, 60) + '…' : s.tp.topico)}</b><span>${esc(s.motivo)}</span></div><a class="btn sec in-b" href="#/questoes?t=${s.tp.id}">Revisar</a></div>`).join('') : '<p class="in-vazio">Nenhuma revisão urgente. Continue registrando suas questões para o site apontar os pontos fracos.</p>'}
    </section>
  </div>
  ${atr ? `<div class="in-aviso"><span>Você tem <b>${atr} ${atr === 1 ? 'bloco atrasado' : 'blocos atrasados'}</b> no seu cronograma.</span><a href="#/calendario">Reorganizar no cronograma</a></div>` : ''}
  <div id="avisosBox" class="in-avisos"></div>`;
  const ab = el.querySelector('#avisosBox'); if (ab) caixaAvisos(ab).catch(() => {});
}
