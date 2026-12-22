// Cronograma (v140): uma tela só com as abas Cronograma · Revisões · Histórico · Calendário · Edital.
// Usa os mesmos dados de sempre (S.tarefas, S.sessoes, S.logs); o dia detalhado e o assistente continuam em calendario.js.
import { S, atualizarTarefa, topicosValidos } from '../state.js';
import { esc, hoje, iso, addDias, parseISO, ddmm, DIAS, DIAS_CURTO, idxDia, segundaDa, pct, tipoBloco } from '../util.js';
import { toast } from '../ui.js';
import { dataTarefa, sugestoes, ehRevisao, ehSimulado } from '../revisoes.js';
import { acharLeitura } from '../leitura/index.js';
import { fmtMin } from '../crono.js';
import * as crono from '../crono.js';
import { cursoDoCronograma, convite } from './cronograma.js';
import * as calendario from './calendario.js';
import { materiasDoPlano, salvarPlano, gerarPlano } from './cronograma.js';
import { modal } from '../ui.js';
import * as edital from './edital.js';
import { provaHTML, ligarProva } from './prova-data.js';

const ABAS = [['semana', 'Semana'], ['cronograma', 'Hoje'], ['revisoes', 'Revisões'], ['historico', 'Histórico'], ['calendario', 'Calendário'], ['edital', 'Edital']];
let aba = 'semana', semOff = 0, mesSel = null, diaCal = null, per = '7', fonte = '', disc = '', tipo = '';

const dtar = (t) => iso(dataTarefa(t));
const tituloBloco = (t) => { const p = (t.topico.match(/\(parte [^)]+\)/) || [''])[0]; const n = t.topico.replace(/^[\d.\/\-]+\s+/, ''); return n + (p && !n.includes(p) ? ' ' + p : ''); };
const tipoDe = (t) => (ehSimulado(t) ? 'Simulado' : ehRevisao(t) ? 'Revisão' : 'Estudo');

export async function render(el, q) {
  // assistente, reinício e o dia detalhado continuam na tela de antes
  if (q?.get('montar') || q?.get('reiniciar') || q?.get('vista') === 'dia') return calendario.render(el, q);
  const curso = cursoDoCronograma();
  if (!S.edital || (curso && !S.tarefas.length)) return calendario.render(el, q);
  const pedida = q?.get('aba'); if (pedida && ABAS.some(([k]) => k === pedida)) aba = pedida;
  desenhar(el);
}

function desenhar(el) {
  const ed = S.edital, h = hoje();
  const blocos = S.tarefas, feitos = blocos.filter((t) => t.concluido).length;
  const validos = topicosValidos(), conc = validos.filter((t) => t.concluido).length;
  const ultimo = blocos.reduce((m, t) => (dtar(t) > m ? dtar(t) : m), '');
  const pend = blocos.length - feitos;
  const rec = blocos.filter((t) => t.concluido && t.concluido_em && String(t.concluido_em).slice(0, 10) >= iso(addDias(h, -14))).length / 14;
  const prev = ultimo ? parseISO(ultimo) : null;
  const pctB = pct(feitos, blocos.length) || 0;
  el.innerHTML = `<div class="crh">
    <div class="crh-topo"><div><div class="mono up">${esc(ed.concurso || 'Cronograma')}</div><h1 style="margin:2px 0 0">Cronograma de estudos</h1></div>
      <div class="row"><a class="btn mini" href="#/horas">+ Registrar estudo</a><a class="btn sec mini" href="#/calendario?vista=dia">Dia detalhado</a><a class="btn sec mini" href="#/calendario?montar=1">Montar / refazer</a></div></div>
    <div class="card crh-prog"><div class="row"><b>Conteúdos concluídos</b><span class="sp"></span><b>${pct(conc, validos.length) || 0}%</b></div>
      <div class="bar"><div class="bar-in" style="width:${pct(conc, validos.length) || 0}%"></div></div>
      <div class="muted crh-peq">${conc} de ${validos.length} conteúdos · ${feitos} de ${blocos.length} blocos concluídos (${pctB}%)${prev ? ` · <b>Conclusão prevista: ${prev.toLocaleDateString('pt-BR')}</b>${pend && rec ? ` · no seu ritmo recente (${rec.toFixed(1).replace('.', ',')} bloco/dia): ${addDias(h, Math.ceil(pend / rec)).toLocaleDateString('pt-BR')}` : ''}` : ''}</div></div>
    ${provaHTML()}
    <div class="crh-abas" role="tablist">${ABAS.map(([k, n]) => `<button role="tab" class="${k === aba ? 'on' : ''}" data-aba="${k}">${n}${k === 'revisoes' ? contaRev() : ''}</button>`).join('')}</div>
    <div id="crhCorpo"></div></div>`;
  ligarProva(el);
  el.querySelectorAll('[data-aba]').forEach((b) => (b.onclick = () => { aba = b.dataset.aba; desenhar(el); }));
  const c = el.querySelector('#crhCorpo');
  if (aba === 'semana') abaSemana(c, () => desenhar(el));
  else if (aba === 'cronograma') abaCrono(c, () => desenhar(el));
  else if (aba === 'revisoes') abaRev(c, () => desenhar(el));
  else if (aba === 'historico') abaHist(c, () => desenhar(el));
  else if (aba === 'calendario') abaCal(c, () => desenhar(el));
  else edital.render(c);
}
function contaRev() { const n = S.tarefas.filter((t) => !t.concluido && ehRevisao(t) && dtar(t) <= iso(hoje())).length; return n ? ` <span class="crh-n">${n}</span>` : ''; }

// ---------- cronômetro do bloco ----------
let relogio = null;
function cronoBotoes(t) {
  const c = crono.atual(), meu = c && c.id === t.id;
  if (!meu) return `<button class="btn sec mini" data-cr="ini" data-id="${t.id}" title="Cronometrar este bloco">▶ Cronômetro</button>`;
  return `<span class="crh-tm" data-tm="${t.id}">${crono.fmt(crono.decorrido(c))}</span><button class="btn sec mini" data-cr="pausa">${c.pausado ? '▶ Continuar' : '⏸ Pausar'}</button><button class="btn sec mini" data-cr="para">■ Parar</button>`;
}
function ligarCrono(c, redesenhar) {
  clearInterval(relogio);
  c.querySelectorAll('[data-cr]').forEach((b) => (b.onclick = async () => {
    try {
      if (b.dataset.cr === 'ini') { const t = S.tarefas.find((x) => x.id === b.dataset.id); await crono.iniciar(t); }
      else if (b.dataset.cr === 'pausa') crono.pausar();
      else await crono.parar();
      redesenhar();
    } catch (e) { toast(e.message, 'erro'); }
  }));
  if (c.querySelector('[data-tm]')) relogio = setInterval(() => {
    const x = c.querySelector('[data-tm]'), cur = crono.atual();
    if (!x || !document.body.contains(x) || !cur) return clearInterval(relogio);
    x.textContent = crono.fmt(crono.decorrido(cur));
  }, 1000);
}

// ---------- um bloco ----------
function linhaBloco(t, hojeISO) {
  const tp = S.topicos.find((x) => x.id === t.topico_id);
  const tipoB = tipoDe(t), atras = !t.concluido && dtar(t) < hojeISO;
  const lt = tipoB === 'Simulado' ? null : acharLeitura(tp?.materia || t.materia, (tp?.topico || '') + ' ' + (t.topico || ''));
  const chips = tipoB === 'Simulado' ? '<a class="crh-chip" href="#/simulados">Simulados</a><a class="crh-chip" href="#/questoes">Questões</a>'
    : `${lt ? `<a class="crh-chip" href="${lt.link}">Leitura</a>` : ''}<a class="crh-chip" href="#/questoes">Questões</a><a class="crh-chip" href="#/caderno">Caderno de erros</a>`;
  return `<div class="crh-bl ${t.concluido ? 'feito' : ''} ${atras ? 'atraso' : ''}" data-id="${t.id}" style="--c:${lt?.mat?.cor || '#8a8f98'}">
    <div class="crh-bl-c"><div class="crh-bl-m"><span class="crh-tag ${tipoB !== 'Estudo' ? 'rev' : ''}">${tipoB}</span> ${esc(t.materia)}${atras ? ` <span class="crh-atr">atrasado · ${ddmm(parseISO(dtar(t)))}</span>` : ''}</div>
      <div class="crh-bl-t">${esc(tituloBloco(t))}</div><div class="crh-chips">${chips}${t.previsto ? `<span class="crh-prev">${fmtMin(t.previsto)}</span>` : ''}</div></div>
    <div class="crh-bl-a">${t.concluido ? '' : cronoBotoes(t)}<button class="btn mini ${t.concluido ? 'sec' : ''}" data-reg="${t.id}">${t.concluido ? '✓ Feito' : 'REGISTRAR'}</button></div></div>`;
}
function ligarBlocos(c, redesenhar) {
  ligarCrono(c, redesenhar);
  c.querySelectorAll('[data-reg]').forEach((b) => (b.onclick = async () => {
    const t = S.tarefas.find((x) => x.id === b.dataset.reg); if (!t) return;
    try {
      if (!t.concluido && crono.atual()?.id === t.id) await crono.parar();
      await atualizarTarefa(t.id, { concluido: !t.concluido, concluido_em: t.concluido ? null : iso(hoje()) });
      toast(t.concluido ? 'Bloco concluído!' : 'Bloco reaberto.'); redesenhar();
    } catch (e) { toast(e.message, 'erro'); }
  }));
}

// ---------- aba Cronograma ----------
function abaCrono(c, redesenhar) {
  const h = hoje(), hI = iso(h);
  const deHoje = S.tarefas.filter((t) => dtar(t) === hI).sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0));
  const atrasados = S.tarefas.filter((t) => !t.concluido && dtar(t) < hI).sort((a, b) => dtar(a).localeCompare(dtar(b)));
  const ok = deHoje.filter((t) => t.concluido).length, pendH = deHoje.length - ok;
  const rev = S.tarefas.filter((t) => !t.concluido && ehRevisao(t) && dtar(t) <= hI);
  const seg = addDias(segundaDa(h), 7 * semOff), fimSem = addDias(seg, 6);
  const dias = Array.from({ length: 7 }, (_, i) => addDias(seg, i));
  c.innerHTML = `<div class="crh-2">
    <section class="card"><div class="row"><h3 style="margin:0">Estudos</h3><span class="sp"></span><b>${ok}/${deHoje.length}</b></div>
      <p class="muted crh-peq">${deHoje.length ? (pendH ? `Você tem <b>${pendH}</b> ${pendH === 1 ? 'item pendente' : 'itens pendentes'} de ${deHoje.length} programados para hoje.` : 'Tudo de hoje concluído. Bom trabalho!') : 'Nada programado para hoje.'}</p>
      <div class="bar"><div class="bar-in" style="width:${pct(ok, deHoje.length) || 0}%"></div></div>
      <div class="crh-lista">${deHoje.map((t) => linhaBloco(t, hI)).join('') || '<div class="cal-livre">Dia livre.</div>'}</div>
      ${atrasados.length ? `<details class="crh-atrd"><summary>${atrasados.length} bloco${atrasados.length > 1 ? 's' : ''} atrasado${atrasados.length > 1 ? 's' : ''}</summary><div class="crh-lista">${atrasados.slice(0, 15).map((t) => linhaBloco(t, hI)).join('')}</div><button class="btn sec mini" id="reorg">Reorganizar atrasados</button></details>` : ''}
      <div class="row crh-links"><button class="linkbtn" id="adiantar">Adiantar blocos</button><button class="linkbtn" id="avulso">Adicionar bloco avulso</button></div></section>
    <section class="card"><h3 style="margin:0 0 6px">Revisões</h3>${rev.length ? `<p class="muted crh-peq">${rev.length} revisão(ões) para hoje ou atrasada(s).</p><div class="crh-lista">${rev.slice(0, 4).map((t) => linhaBloco(t, hI)).join('')}</div>` : '<p class="muted">Nenhuma revisão para hoje.</p>'}
      <button class="linkbtn" data-ir="revisoes">Visualizar revisões →</button></section></div>
    <section class="card" style="margin-top:14px"><div class="row"><h3 style="margin:0">Agenda de estudos da semana</h3><span class="sp"></span>
      <button class="cal-nav" id="sa" aria-label="Semana anterior">‹</button><span class="muted crh-peq">${ddmm(seg)} – ${ddmm(fimSem)}</span><button class="cal-nav" id="sp" aria-label="Próxima semana">›</button>
      <button class="linkbtn" data-ir="calendario">Ver calendário</button></div>
      <div class="crh-leg"><i class="f"></i>Concluído <i></i>Programado</div>
      <div class="crh-sem">${dias.map((d, i) => { const ts = S.tarefas.filter((t) => dtar(t) === iso(d)).sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0)); const f = ts.filter((t) => t.concluido).length;
        return `<div class="crh-d ${iso(d) === hI ? 'hoje' : ''}" data-abrir="${iso(d)}" role="button" tabindex="0"><div class="crh-d-h"><b>${DIAS_CURTO[i].toUpperCase()}</b> ${ddmm(d)}${iso(d) === hI ? ' <em>HOJE</em>' : ''}<span class="sp"></span><small>${f}/${ts.length}</small></div>
          ${ts.map((t) => `<div class="crh-d-b ${t.concluido ? 'f' : ''}" title="${esc(t.topico)}"><i></i><span><b>${esc(t.materia)}</b>${esc(tituloBloco(t))}</span></div>`).join('') || '<small class="muted">—</small>'}</div>`; }).join('')}</div></section>`;
  ligarBlocos(c, redesenhar);
  c.querySelectorAll('[data-ir]').forEach((b) => (b.onclick = () => { aba = b.dataset.ir; redesenhar(); }));
  c.querySelectorAll('[data-abrir]').forEach((b) => (b.onclick = () => irDia(b.dataset.abrir)));
  c.querySelector('#sa').onclick = () => { semOff--; redesenhar(); };
  c.querySelector('#sp').onclick = () => { semOff++; redesenhar(); };
  const go = (fn) => async () => { const m = await import('./montar-semana.js'); fn(m); };
  c.querySelector('#avulso').onclick = go((m) => { const d = DIAS[idxDia(h)]; m.adicionarBloco(S.edital ? Math.max(1, semanaHoje()) : 1, d, redesenhar); });
  c.querySelector('#adiantar').onclick = go((m) => m.incluirSemana(semanaHoje() + 1, redesenhar, true));
  const rg = c.querySelector('#reorg'); if (rg) rg.onclick = async () => { const r = await import('./replanejar.js'); r.corrigirAtrasos(redesenhar); };
}
const semanaHoje = () => { const t = S.tarefas.find((x) => dtar(x) === iso(hoje())); if (t) return t.semana; const n = S.tarefas.filter((x) => dtar(x) <= iso(hoje())); return n.length ? Math.max(...n.map((x) => x.semana)) : 1; };

// ---------- aba Revisões ----------
function abaRev(c, redesenhar) {
  const hI = iso(hoje());
  const agend = S.tarefas.filter((t) => !t.concluido && ehRevisao(t)).sort((a, b) => dtar(a).localeCompare(dtar(b)));
  const hojeAtr = agend.filter((t) => dtar(t) <= hI), prox = agend.filter((t) => dtar(t) > hI).slice(0, 20);
  const sug = sugestoes(8);
  c.innerHTML = `<div class="crh-2"><section class="card"><h3 style="margin:0 0 6px">Para hoje</h3>
      <div class="crh-lista">${hojeAtr.map((t) => linhaBloco(t, hI)).join('') || '<p class="muted">Nenhuma revisão para hoje.</p>'}</div>
      <h3 style="margin:16px 0 6px">Próximas revisões agendadas</h3><div class="crh-lista">${prox.map((t) => linhaBloco(t, hI)).join('') || '<p class="muted">Nenhuma revisão agendada.</p>'}</div></section>
    <section class="card"><h3 style="margin:0 0 6px">Sugeridas pelo app</h3><p class="muted crh-peq">Assuntos com acerto baixo, poucas questões ou muito tempo sem ver.</p>
      ${sug.map((s) => `<div class="crh-sug"><b>${esc(s.tp.materia)}</b><span>${esc(s.tp.topico.replace(/^[\d.\/\-]+\s+/, ''))}</span><small class="muted">${esc(s.motivo)}</small></div>`).join('') || '<p class="muted">Nada para revisar agora.</p>'}
      <a class="btn sec mini" href="#/painel" style="margin-top:8px">Agendar pelo Painel</a></section></div>`;
  ligarBlocos(c, redesenhar);
}

// ---------- aba Histórico ----------
const PERIODOS = [['1', 'HOJE'], ['7', '7 DIAS'], ['15', '15 DIAS'], ['30', 'UM MÊS'], ['90', 'TRÊS MESES'], ['180', 'SEIS MESES'], ['365', '1 ANO'], ['p', 'PERSONALIZADO']];
let pDe = '', pAte = '';
function abaHist(c, redesenhar) {
  const h = hoje();
  let de = addDias(h, -(Number(per) - 1)), ate = h;
  if (per === 'p') { de = parseISO(pDe) || addDias(h, -6); ate = parseISO(pAte) || h; }
  const dI = iso(de), aI = iso(ate), nDias = Math.max(1, Math.round((ate - de) / 864e5) + 1);
  const tarPorId = new Map(S.tarefas.map((t) => [t.id, t]));
  const tipoSess = (s) => (s.tarefa_id && tarPorId.get(s.tarefa_id) ? tipoDe(tarPorId.get(s.tarefa_id)) : 'Estudo');
  const fontes = [...new Set(S.sessoes.map((s) => s.origem || 'manual'))];
  const rotFonte = (f) => ({ cronometro: 'Cronômetro', manual: 'Manual' }[f] || f);
  const ses = S.sessoes.filter((s) => s.data >= dI && s.data <= aI && (!fonte || (s.origem || 'manual') === fonte) && (!disc || s.materia === disc) && (!tipo || (tipo === 'Revisão' ? tipoSess(s) !== 'Estudo' : tipoSess(s) === 'Estudo')));
  const tot = ses.reduce((x, s) => x + s.minutos, 0), revm = ses.filter((s) => tipoSess(s) !== 'Estudo').reduce((x, s) => x + s.minutos, 0);
  const diasCom = new Set(ses.map((s) => s.data)).size;
  const porDia = Array.from({ length: Math.min(nDias, 31) }, (_, i) => addDias(ate, i - Math.min(nDias, 31) + 1)).map((d) => { const x = ses.filter((s) => s.data === iso(d)); const r = x.filter((s) => tipoSess(s) !== 'Estudo').reduce((a, s) => a + s.minutos, 0); return { d, e: x.reduce((a, s) => a + s.minutos, 0) - r, r }; });
  const maxD = Math.max(1, ...porDia.map((x) => x.e + x.r));
  const agr = (f) => { const m = new Map(); for (const s of ses) m.set(f(s), (m.get(f(s)) || 0) + s.minutos); return [...m].sort((a, b) => b[1] - a[1]); };
  const porMat = agr((s) => s.materia || 'Sem matéria'), porTipo = agr((s) => tipoSess(s));
  const barras = (l) => { const mx = Math.max(1, ...l.map((x) => x[1])); return l.map(([n, m]) => `<div class="crh-hb"><span>${esc(n)}</span><div><i style="width:${Math.round((m / mx) * 100)}%"></i></div><b>${fmtMin(m)}</b></div>`).join('') || '<p class="muted crh-peq">Sem registros no período.</p>'; };
  // marcha: dias seguidos com estudo (sessão, bloco concluído ou questões)
  const atv = new Set([...S.sessoes.map((s) => s.data), ...S.logs.filter((l) => l.feitas > 0).map((l) => l.data), ...S.tarefas.filter((t) => t.concluido && t.concluido_em).map((t) => String(t.concluido_em).slice(0, 10))]);
  let marcha = 0; for (let d = atv.has(iso(h)) ? h : addDias(h, -1); atv.has(iso(d)); d = addDias(d, -1)) marcha++;
  let rec = 0, cur = 0; const ord = [...atv].sort(); let ant = null;
  for (const k of ord) { cur = ant && Math.round((parseISO(k) - parseISO(ant)) / 864e5) === 1 ? cur + 1 : 1; rec = Math.max(rec, cur); ant = k; }
  const seg = segundaDa(h), domIni = addDias(seg, -1);
  const semana = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'].map((n, i) => { const d = addDias(domIni, i); return `<span class="crh-mc ${atv.has(iso(d)) ? 'on' : ''} ${iso(d) === iso(h) ? 'hj' : ''}">${n}</span>`; }).join('');
  // mapa de calor: 53 semanas
  const minDia = new Map(); for (const s of S.sessoes) minDia.set(s.data, (minDia.get(s.data) || 0) + s.minutos);
  for (const l of S.logs) if (l.feitas > 0 && !minDia.has(l.data)) minDia.set(l.data, 1);
  const iniHeat = addDias(segundaDa(h), -52 * 7);
  const nivel = (m) => (!m ? 0 : m < 30 ? 1 : m < 90 ? 2 : m < 180 ? 3 : 4);
  let heat = ''; for (let w = 0; w < 53; w++) { heat += '<div class="crh-hc">'; for (let i = 0; i < 7; i++) { const d = addDias(iniHeat, w * 7 + i); heat += d > h ? '<i class="x"></i>' : `<i class="n${nivel(minDia.get(iso(d)))}" title="${ddmm(d)}/${d.getFullYear()}: ${minDia.get(iso(d)) ? fmtMin(minDia.get(iso(d))) : 'sem estudo'}"></i>`; } heat += '</div>'; }
  const mats = [...new Set(S.sessoes.map((s) => s.materia).filter(Boolean))].sort();
  const regs = ses.slice().sort((a, b) => (b.data + (b.created_at || '')).localeCompare(a.data + (a.created_at || ''))).slice(0, 40);
  c.innerHTML = `<div class="crh-per">${PERIODOS.map(([k, n]) => `<button class="${per === k ? 'on' : ''}" data-p="${k}">${n}</button>`).join('')}</div>
    ${per === 'p' ? `<div class="row" style="margin:8px 0"><input type="date" id="pde" value="${esc(pDe || iso(de))}"> até <input type="date" id="pate" value="${esc(pAte || iso(ate))}"></div>` : ''}
    <div class="row crh-filtros"><label>Fonte <select id="fF"><option value="">Todas</option>${fontes.map((f) => `<option value="${esc(f)}" ${f === fonte ? 'selected' : ''}>${esc(rotFonte(f))}</option>`).join('')}</select></label>
      <label>Disciplina <select id="fD"><option value="">Todas</option>${mats.map((m) => `<option ${m === disc ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select></label>
      <label>Tipo de estudo <select id="fT"><option value="">Todos</option><option ${tipo === 'Estudo' ? 'selected' : ''}>Estudo</option><option ${tipo === 'Revisão' ? 'selected' : ''}>Revisão</option></select></label></div>
    <div class="mono up" style="margin:14px 0 6px">No período</div>
    <div class="crh-cards"><div class="card"><small>Tempo estudado</small><b class="crh-g">${fmtMin(tot)}</b><span class="muted crh-peq">Estudo ${fmtMin(tot - revm)} · Revisão ${fmtMin(revm)}</span></div>
      <div class="card"><small>Dias com estudo</small><b class="crh-g">${diasCom} <span class="muted">de ${nDias}</span></b></div>
      <div class="card"><small>Média por dia</small><b class="crh-g">${fmtMin(tot / nDias)}</b></div></div>
    <section class="card" style="margin-top:12px"><h3 style="margin:0 0 8px">Tempo por dia</h3><div class="crh-bar">${porDia.map((x) => `<div title="${ddmm(x.d)}: ${fmtMin(x.e + x.r)}"><span class="r" style="height:${(x.r / maxD) * 100}%"></span><span class="e" style="height:${(x.e / maxD) * 100}%"></span><small>${porDia.length <= 15 ? ddmm(x.d) : x.d.getDate()}</small></div>`).join('')}</div>
      <div class="crh-leg"><i class="f"></i>Estudo <i class="r"></i>Revisão</div></section>
    <div class="crh-2" style="margin-top:12px"><section class="card"><h3 style="margin:0 0 8px">Tempo por disciplina</h3>${barras(porMat)}</section><section class="card"><h3 style="margin:0 0 8px">Tempo por tipo de estudo</h3>${barras(porTipo)}</section></div>
    <section class="card" style="margin-top:12px"><div class="mono up">Marcha operacional</div>
      <div class="crh-cards" style="margin-top:8px"><div><small>Marcha atual</small><b class="crh-g">${marcha} ${marcha === 1 ? 'dia' : 'dias'}</b></div><div><small>Recorde</small><b class="crh-g">${rec} ${rec === 1 ? 'dia' : 'dias'}</b></div></div>
      <div class="crh-mw"><small class="muted">Esta semana</small><div>${semana}</div></div></section>
    <section class="card" style="margin-top:12px"><h3 style="margin:0 0 8px">Atividade nos últimos 12 meses</h3><div class="crh-heat">${heat}</div>
      <div class="crh-leg"><small>Menos</small><i class="n0"></i><i class="n1"></i><i class="n2"></i><i class="n3"></i><i class="n4"></i><small>Mais</small></div></section>
    <section class="card" style="margin-top:12px"><div class="row"><h3 style="margin:0">Registros</h3><span class="sp"></span><a class="btn mini" href="#/horas">Registrar estudo</a></div>
      ${regs.length ? `<table class="crh-tab"><tr><th>Data</th><th>Disciplina</th><th>Tipo</th><th>Fonte</th><th>Tempo</th></tr>${regs.map((s) => `<tr><td>${ddmm(parseISO(s.data))}/${s.data.slice(0, 4)}</td><td>${esc(s.materia || '—')}</td><td>${tipoSess(s)}</td><td>${esc(rotFonte(s.origem || 'manual'))}</td><td>${fmtMin(s.minutos)}</td></tr>`).join('')}</table>` : '<p class="muted">Nenhum registro no período.</p>'}</section>`;
  c.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => { per = b.dataset.p; redesenhar(); }));
  const f = (id, set) => { const x = c.querySelector(id); if (x) x.onchange = () => { set(x.value); redesenhar(); }; };
  f('#fF', (v) => (fonte = v)); f('#fD', (v) => (disc = v)); f('#fT', (v) => (tipo = v)); f('#pde', (v) => (pDe = v)); f('#pate', (v) => (pAte = v));
}

// ---------- aba Calendário ----------
function abaCal(c, redesenhar) {
  const h = hoje(), hI = iso(h);
  if (!mesSel) mesSel = new Date(h.getFullYear(), h.getMonth(), 1);
  if (!diaCal) diaCal = hI;
  const prim = new Date(mesSel), ult = new Date(prim.getFullYear(), prim.getMonth() + 1, 0);
  const ini = addDias(prim, -idxDia(prim)), fim = addDias(ult, 6 - idxDia(ult));
  const por = new Map(); for (const t of S.tarefas) { const k = dtar(t); (por.get(k) || por.set(k, []).get(k)).push(t); }
  const nome = prim.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  let cel = '';
  for (let d = new Date(ini); d <= fim; d = addDias(d, 1)) {
    const k = iso(d), ts = por.get(k) || [], f = ts.filter((t) => t.concluido).length;
    const cls = !ts.length ? '' : f === ts.length ? 'ok' : f ? 'parcial' : k < hI ? 'atraso' : 'prog';
    cel += `<button class="crh-cel ${d.getMonth() !== prim.getMonth() ? 'fora' : ''} ${k === hI ? 'hoje' : ''} ${k === diaCal ? 'sel' : ''} ${cls}" data-k="${k}"><span class="n">${d.getDate()}${k === hI ? ' <em>HOJE</em>' : ''}</span>${ts.slice(0, 3).map((t) => `<span class="crh-cb ${t.concluido ? 'f' : ''}">${t.concluido ? '✓ ' : ''}${esc(t.materia)}</span>`).join('')}${ts.length > 3 ? `<small>+${ts.length - 3}</small>` : ''}</button>`;
  }
  const doMes = [...por].filter(([k]) => k.slice(0, 7) === iso(prim).slice(0, 7)).flatMap(([, v]) => v), fm = doMes.filter((t) => t.concluido).length;
    c.innerHTML = `<section class="card"><div class="row"><h3 style="margin:0;text-transform:capitalize">${esc(nome)}</h3><span class="sp"></span><button class="btn sec mini" id="ma">‹ Mês anterior</button><button class="btn sec mini" id="mh">Hoje</button><button class="btn sec mini" id="mp">Próximo mês ›</button></div>
    <div class="crh-leg"><i class="f"></i>Concluído <i class="pa"></i>Parcial <i></i>Programado</div>
    <div class="crh-mes">${DIAS_CURTO.map((d) => `<div class="cab">${d}</div>`).join('')}${cel}</div></section>
    <section class="card" style="margin-top:12px"><h3 style="margin:0 0 6px">Resumo do mês</h3><div class="crh-rm"><span>Itens de estudo</span><b>${doMes.length}</b><span>Concluídos</span><b>${fm}</b><span>Pendentes</span><b>${doMes.length - fm}</b></div>
        <div class="bar"><div class="bar-in" style="width:${pct(fm, doMes.length) || 0}%"></div></div>
        <div class="row" style="margin-top:12px"><button class="btn mini" id="plan3">Fazer com os conteúdos que ainda não estudou</button><span class="muted crh-peq">Clique em um dia do calendário para abri-lo.</span></div></section>`;
  c.querySelector('#ma').onclick = () => { mesSel = new Date(prim.getFullYear(), prim.getMonth() - 1, 1); redesenhar(); };
  c.querySelector('#mp').onclick = () => { mesSel = new Date(prim.getFullYear(), prim.getMonth() + 1, 1); redesenhar(); };
  c.querySelector('#mh').onclick = () => { mesSel = null; diaCal = null; redesenhar(); };
  c.querySelectorAll('.crh-cel').forEach((b) => (b.onclick = () => irDia(b.dataset.k)));
  c.querySelector('#plan3').onclick = () => reorganizar3(redesenhar);
  ligarBlocos(c, redesenhar);
}

function irDia(k) { calendario.abrirDia(parseISO(k)); location.hash = '#/calendario?vista=dia&d=' + k; }

// ---------- reorganizar: 3 matérias por dia, segunda a sexta, incluindo as que faltam ----------
function reorganizar3(redesenhar) {
  const ed = S.edital, c = cursoDoCronograma();
  if (!c || !ed) return toast('Seu curso ainda não foi definido.', 'erro');
  const todas = materiasDoPlano(c);
  const comBloco = new Set(S.tarefas.map((t) => (t.materia || '').toLowerCase()));
  const faltam = todas.filter((m) => !comBloco.has(m.nome.toLowerCase()));
  const pl = ed.plano || {};
  const cfg = { inicio: iso(hoje()), prova: ed.data_prova || pl.prova || '', dias: [0, 1, 2, 3, 4], horas: pl.horas || 3, porDia: 3, revDia: -1, retaFinal: pl.retaFinal !== false,
    nivel: Object.fromEntries(todas.map((m) => [m.id, pl.nivel?.[m.id] || 'normal'])), prio: pl.prio || [] };
  const pend = S.tarefas.filter((t) => !t.concluido && dtar(t) >= iso(hoje())).length;
  modal(`<h3>Fazer com os conteúdos que ainda não estudou</h3>
    <p>De hoje em diante: <b>só 3 conteúdos por dia, de segunda a sexta</b>. Ficam de fora tudo o que você já estudou (assunto marcado, lido no Conteúdo programático ou com os blocos concluídos), então não começa do zero. Os ${pend} blocos futuros ainda não feitos serão refeitos.</p>
    <p>${faltam.length ? `Matérias que estavam faltando e entram agora (${faltam.length}):<br><b>${faltam.map((m) => esc(m.nome)).join(' · ')}</b>` : 'Todas as matérias do curso já tinham blocos; todas continuam no plano.'}</p>
    <p class="muted crh-peq">As ${todas.length} matérias do curso entram no rodízio. As revisões agendadas para sábado deixam de existir neste plano.</p>
    <div class="row"><button class="btn" id="ok3">Reorganizar agora</button><button class="btn sec" id="no3">Cancelar</button></div><div id="st3" class="muted crh-peq"></div>`, {
    onMount: (m, close) => {
      m.querySelector('#no3').onclick = close;
      m.querySelector('#ok3').onclick = async () => {
        const b = m.querySelector('#ok3'); b.disabled = true;
        try { await salvarPlano(c, cfg, todas, ed, (t) => { m.querySelector('#st3').textContent = t; }, { modo: 'refazer', conhecidas: todas.map((x) => x.id), excluidas: [], foraDoCurso: pl.foraDoCurso || '', pularFinalizados: true });
          close(); toast('Pronto: 3 conteúdos por dia, de segunda a sexta, só com o que falta estudar.'); location.hash = '#/calendario?aba=calendario'; redesenhar();
        } catch (e) { console.error(e); b.disabled = false; toast(e.message, 'erro'); }
      };
    },
  });
}


// ---------- Semana: 7 colunas com os blocos de cada dia ----------
const DIA_C = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
function abaSemana(c, redesenhar) {
  const h = hoje(), seg = addDias(segundaDa(h), 7 * semOff), fim = addDias(seg, 6);
  const dias = Array.from({ length: 7 }, (_, i) => addDias(seg, i));
  const min = (d) => S.sessoes.filter((x) => x.data === iso(d)).reduce((n, x) => n + (x.minutos || 0), 0);
  const fmt = (m) => `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`;
  const totSem = dias.reduce((n, d) => n + min(d), 0);
  const atr = S.tarefas.filter((t) => !t.concluido && dtar(t) < iso(h)).length;
  const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const rotulo = seg.getMonth() === fim.getMonth() ? `${seg.getDate()} a ${fim.getDate()} de ${MES[fim.getMonth()]}` : `${seg.getDate()} de ${MES[seg.getMonth()]} a ${fim.getDate()} de ${MES[fim.getMonth()]}`;
  c.innerHTML = `<div class="sm-topo"><p class="muted">Semana de ${rotulo} · ${totSem ? fmt(totSem) + ' estudadas' : 'sem estudo registrado'}</p>
      <div class="sm-bt"><button class="btn sec" id="smA">Semana anterior</button>${semOff ? '<button class="btn sec" id="smH">Esta semana</button>' : ''}<button class="btn sec" id="smP">Próxima</button><a class="btn" href="#/calendario?vista=dia">Adicionar bloco</a></div></div>
    ${atr ? `<div class="in-aviso" style="margin-bottom:20px"><span><b>${atr} ${atr === 1 ? 'bloco atrasado' : 'blocos atrasados'}.</b> Distribua nos próximos dias com um clique.</span><button class="btn sec" id="smC">Corrigir atrasos</button></div>` : ''}
    <div class="sm-grade">${dias.map((d) => {
      const bl = S.tarefas.filter((t) => dtar(t) === iso(d)), m = min(d), ehHoje = iso(d) === iso(h);
      return `<div class="sm-dia ${ehHoje ? 'hoje' : ''}"><b>${DIA_C[d.getDay()]} ${d.getDate()}</b><small>${m ? fmt(m) + ' estudado' : 'sem registro'}</small>
        ${bl.length ? bl.map((t) => { const r = acharLeitura(t.materia, t.topico); return `<a class="sm-bl ${t.concluido ? 'feito' : dtar(t) < iso(h) ? 'atras' : ''}" href="${r?.a ? `#/leitura?a=${r.mat.id}/${r.a.id}` : '#/calendario?vista=dia'}"><b>${esc(t.materia)}</b><span>${esc(tituloBloco(t))}</span></a>`; }).join('') : '<div class="sm-vz">Sem blocos</div>'}</div>`;
    }).join('')}</div>`;
  c.querySelector('#smA').onclick = () => { semOff--; redesenhar(); };
  c.querySelector('#smP').onclick = () => { semOff++; redesenhar(); };
  const hh = c.querySelector('#smH'); if (hh) hh.onclick = () => { semOff = 0; redesenhar(); };
  const cc = c.querySelector('#smC'); if (cc) cc.onclick = async () => { const r = await import('./replanejar.js'); r.corrigirAtrasos(redesenhar); };
}
