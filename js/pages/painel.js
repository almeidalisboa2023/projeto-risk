import { S, topicosValidos } from '../state.js';
import { db } from '../backend.js';
import { esc, hoje, iso, parseISO, addDias, dataExtenso, pct, corPct, FRASES, semanaDe, DIAS, idxDia, segundaDa, ddmm } from '../util.js';
import { flipHTML, barra, toast, modal } from '../ui.js';
import { tema, alternaTema, recarregar } from '../app.js';
import { sugestoes, escolherDia, dataTarefa } from '../revisoes.js';
import { atrasados } from './replanejar.js';
import { fmtMin } from '../crono.js';
import { caixaAvisos, contaNovos } from '../avisos.js';
import { meuCurso } from '../cursos.js';
import { convite } from './convite.js';
// O progresso usa o conteúdo das matérias: carrega depois que o painel já apareceu
let PROG = null;
const chaveFin = () => 'risk-fin-' + (S.user?.id || 'x');

let timer = null;
let PER = 30, NG = 7;
const chaveMeta = () => 'risk-meta-horas-' + (S.user?.id || 'x');
const metaHoras = () => { try { return Number(localStorage.getItem(chaveMeta())) || 0; } catch { return 0; } };

export async function render(el) {
  clearInterval(timer);
  const ed = S.edital;
  const nome = (S.profile.nome || '').split(' ')[0] || 'estudante';
  const validos = topicosValidos();
  let FIN;
  if (PROG) { FIN = PROG.finalizados(validos); try { localStorage.setItem(chaveFin(), JSON.stringify([...FIN])); } catch {} }
  else {
    let ult = []; try { ult = JSON.parse(localStorage.getItem(chaveFin())) || []; } catch {}
    const ids = new Set(validos.map((t) => t.id)); FIN = new Set(ult.filter((x) => ids.has(x)));
    import('../progresso.js').then((m) => { PROG = m; const h = location.hash || '#/painel'; if (document.body.contains(el) && (h === '#/' || h.startsWith('#/painel'))) render(el); }).catch(() => {});
  }
  const fin = FIN.size;
  const comQ = new Set(S.logs.map((l) => l.topico_id));
  const totQ = S.logs.reduce((x, l) => x + (l.feitas || 0), 0), totA = S.logs.reduce((x, l) => x + (l.acertos || 0), 0);
  const br0 = (n) => Number(n || 0).toLocaleString('pt-BR');
  const praticados = validos.filter((t) => comQ.has(t.id)).length;
  const h = hoje(), seg = segundaDa(h);
  const naSemana = (l, ini) => { const d = parseISO(l.data); return d >= ini && d < addDias(ini, 7); };
  const sem = S.logs.filter((l) => naSemana(l, seg)), ant = S.logs.filter((l) => naSemana(l, addDias(seg, -7)));
  const soma = (a) => a.reduce((s, l) => [s[0] + l.feitas, s[1] + l.acertos], [0, 0]);
  const [fs, as] = soma(sem), [fa, aa] = soma(ant);
  const tx = pct(as, fs), txa = pct(aa, fa);
  const prova = parseISO(ed?.data_prova);
  const faltam = prova ? Math.max(0, Math.round((prova - h) / 864e5)) : null;
  // frase do dia: muda sozinha a cada dia (a mesma para o dia inteiro)
  const fi = Math.floor(Date.UTC(h.getFullYear(), h.getMonth(), h.getDate()) / 86400000) % FRASES.length;

  const frDia = '“' + FRASES[fi][0] + '” — ' + FRASES[fi][1];
  const semanaAtual = ed ? semanaDe(ed.data_inicio, h) : null;
  const meta = S.profile.meta_questoes || 30;
  const qHoje = S.logs.filter((l) => l.data === iso(h)).reduce((s, l) => s + l.feitas, 0);
  const ativ = new Set([...S.logs.filter((l) => l.feitas > 0).map((l) => l.data), ...S.tarefas.filter((t) => t.concluido && t.concluido_em).map((t) => String(t.concluido_em).slice(0, 10))]);
  let seq = 0; for (let d = ativ.has(iso(h)) ? h : addDias(h, -1); ativ.has(iso(d)); d = addDias(d, -1)) seq++;
  const minEntre = (a, b) => S.sessoes.filter((s) => s.data >= iso(a) && s.data <= iso(b)).reduce((x, s) => x + s.minutos, 0);
  const minSem = minEntre(seg, addDias(seg, 6));
  const minHoje = minEntre(h, h);
  const ult7 = Array.from({ length: 7 }, (_, i) => addDias(h, i - 6));
  const minTotal = S.sessoes.reduce((x, s) => x + s.minutos, 0);
  const restantes = validos.length - fin;
  const semRest = faltam != null ? Math.max(1, Math.ceil(faltam / 7)) : null;
  const teoria4 = ed ? S.tarefas.filter((t) => t.concluido && t.semana < semanaAtual && t.semana >= semanaAtual - 4 && !/^revis/i.test(t.topico)).length / 4 : 0;
  const precisa = semRest ? Math.ceil(restantes / semRest) : null;
  const ritmo = precisa == null ? `<div class="num">${restantes}</div><div class="muted">tópicos pendentes · defina a data da prova para calcular o ritmo</div>`
    : `<div class="num ${teoria4 >= precisa ? 'ok' : 'bad'}">${precisa}<span class="muted" style="font-size:1rem"> tópicos/semana</span></div><div class="muted">${restantes} pendentes em ${semRest} semanas · seu ritmo recente: ${teoria4.toFixed(1)} blocos de teoria/semana</div>`;
  const sug = ed ? sugestoes(15) : [];
  const tarefasHoje = ed ? S.tarefas.filter((t) => t.semana === semanaAtual && t.dia === DIAS[idxDia(h)]) : [];

  const D = dashDados(h, PER, NG);
  const hh = new Date().getHours();
  const hrTot = fmtH(minTotal);
  const metaH = metaHoras();
  const minMes = minEntre(new Date(h.getFullYear(), h.getMonth(), 1), h);
  const pMeta = metaH ? Math.min(100, Math.round((minMes / 60 / metaH) * 100)) : 0;
  el.innerHTML = `
  <header class="dh">
    <div class="dh-tit"><h1>Olá, <span>${esc(nome)}!</span></h1><p>${esc(frDia)}</p></div>
    <div class="dh-acoes">
      <label class="dh-per">${ICO.cal}<select id="per" aria-label="Período">${[7, 30, 90].map((n) => `<option value="${n}" ${n === PER ? 'selected' : ''}>Últimos ${n} dias</option>`).join('')}</select></label>
      <span class="dh-sep"></span>
      <button class="dh-ic" id="sino" aria-label="Avisos" title="Avisos">${ICO.sino}<i class="dh-n" id="sinoN" hidden></i></button>
      <a class="dh-av" href="#/perfil" title="Meu perfil" aria-label="Meu perfil">${esc((nome[0] || 'E').toUpperCase())}</a>
    </div>
  </header>
  <div id="avisosBox" class="dh-avisos" hidden></div>
  ${meuCurso() && (!ed || !S.tarefas.length) ? convite(meuCurso()) : ''}
  <section class="dk">
    ${kpi('ok', ICO.check, D.tem ? D.acPct + '%' : '—', 'Questões acertadas', D.dAc, D.sAc, '#22C55E')}
    ${kpi('bad', ICO.x, D.tem ? D.erPct + '%' : '—', 'Questões erradas', D.dEr, D.sEr, '#EF4444', true)}
    ${kpi('az', ICO.relogio, fmtH(D.minPer), 'Horas de estudo', D.dHr, D.sHr, '#3B82F6')}
    ${kpi('ouro', ICO.trofeu, hrTot, 'Horas totais', D.dTot, D.sTot, '#D4A83C')}
  </section>
  <section class="dg">
    <div class="dc dc-graf">
      <div class="dc-h"><span class="dc-ic">${ICO.barras}</span><h3>Seu desempenho nos últimos ${NG} dias</h3>
        <div class="dc-abas" id="ngAbas">${[7, 30, 90].map((n) => `<button data-n="${n}" class="${n === NG ? 'on' : ''}">${n} dias</button>`).join('')}</div></div>
      <div class="dc-leg"><span><i class="lg-a"></i>Acertos</span><span><i class="lg-e"></i>Erros</span></div>
      <div id="dGraf">${graficoBarras(h, NG)}</div>
    </div>
    <div class="dc dc-meta">
      <div class="dc-h"><span class="dc-ic">${ICO.alvo}</span><h3>Sua meta de estudos</h3></div>
      <div class="meta-corpo">
        <div class="meta-anel">${anelGrande(pMeta)}<div class="meta-v"><b>${metaH ? pMeta + '%' : '—'}</b><span>${metaH ? 'da meta' : 'sem meta'}</span></div></div>
        <div class="meta-dados">
          <small>Objetivo mensal</small><b>${metaH ? metaH + ' horas' : 'não definido'}</b>
          <small>Realizado no mês</small><b>${fmtH(minMes)}</b>
          <hr><button class="dc-btn" id="metaDet">${metaH ? 'Ver detalhes' : 'Definir meta'} →</button>
        </div>
      </div>
    </div>
  </section>
  <section class="dt">
    <div class="dc"><div class="dc-h"><span class="dc-ic">${ICO.livro}</span><h3>Desempenho por matéria</h3></div>${materiasHTML()}<button class="dc-lk" id="abrirEst">Ver desempenho completo →</button></div>
    <div class="dc"><div class="dc-h"><span class="dc-ic">${ICO.cal}</span><h3>Atividades recentes</h3></div>${atividadesHTML(h)}</div>
    <div class="dc"><div class="dc-h"><span class="dc-ic">${ICO.trofeu}</span><h3>Ranking da turma</h3></div>
      <div class="rk-lin eu"><span class="rk-p">1</span><b>Você</b><em>${hrTot}</em></div>
      <p class="rk-nota">O ranking mostra só você por enquanto. Quando a turma compartilhar o tempo de estudo, as posições aparecem aqui, sem expor os dados dos colegas.</p>
      <a class="dc-lk" href="#/horas">Ver minhas horas →</a></div>
  </section>
  <h2 class="dh-sec">Planejamento e revisões</h2>
  <div class="dh-pill">${ed ? `<span class="pill ouro" id="faltam">${faltam != null ? `Faltam <b>${faltam}</b> dias para a prova` : 'Defina a data da prova'}</span><input type="date" id="dp" value="${esc(ed.data_prova || '')}" min="${iso(h)}" max="2100-12-31" aria-label="Data da prova"><button class="btn sec mini" id="dpOk">Salvar data</button>` : '<span class="pill">Sem edital</span>'}<span class="pill">${esc(ed ? ed.concurso : '')}</span></div>
  <div class="mesa">
  <section class="mesa-bloco"><div id="cronoSem"></div></section>
  </div>
  <div class="mesa" style="margin-top:16px">
  <section class="mesa-bloco mesa-resto">
    <div class="mr-mini">
      <div class="mr-m"><div class="mst-h"><span class="mst-ic">${ICO.alvo}</span><span class="mst-t">Meta de hoje</span></div><div class="mst-num">${qHoje}<small> / ${meta}</small></div><div class="mst-bar"><i style="width:${Math.min(100, pct(qHoje, meta) || 0)}%"></i></div><div class="mst-sub">${qHoje >= meta ? 'Meta batida! ' : `Faltam ${meta - qHoje} questões`}</div></div>
      <div class="mr-m"><div class="mst-h"><span class="mst-ic">${ICO.fogo}</span><span class="mst-t">Sequência</span></div><div class="mst-corpo"><div class="mst-num">${seq}<small> ${seq === 1 ? 'dia' : 'dias'}</small></div>${miniBarras(ult7.map((d) => (ativ.has(iso(d)) ? 1 : 0.15)))}</div><div class="mst-sub">${seq ? 'estudando sem parar' : 'registre algo hoje para começar'}</div></div>
      <div class="mr-m"><div class="mst-h"><span class="mst-ic">${ICO.relogio}</span><span class="mst-t">Tempo de estudo hoje</span></div><div class="mst-corpo"><div class="mst-num">${fmtMin(minHoje)}</div>${linha(ult7.map((d) => minEntre(d, d)))}</div><div class="mst-sub">${fmtMin(minSem)} nesta semana</div></div>
      <div class="mr-m"><div class="mst-h"><span class="mst-ic">${ICO.bussola}</span><span class="mst-t">Ritmo até a prova</span></div><div class="mr-ritmo">${ritmo}</div></div>
    </div>
    <div class="mr-2col">
      <div class="mr-sec"><div class="row"><h3>Revisões sugeridas</h3><span class="sp"></span>${sug.length > 5 ? '<button class="btn sec mini" id="todasSug">Ver todas</button>' : ''}</div>
        <p class="mr-nota">Assuntos com acerto baixo, poucas questões ou muito tempo sem revisar.</p>
        <div id="sug">${sugHTML(sug.slice(0, 5))}</div></div>
      <div class="mr-sec"><div class="row"><h3>Resumo da semana</h3><span class="sp"></span><div class="abas" id="rs"><button class="on" data-s="0">Esta</button><button data-s="-1">Passada</button></div></div><div id="resumo"></div></div>
    </div>
    <div class="mr-2col">
      <div class="mr-sec"><div class="row"><h3>Taxa de acerto</h3><span class="sp"></span>
        <div class="row" id="visoes"><button class="btn mini" data-v="hoje">Hoje</button><button class="btn mini sec" data-v="semana">Semana</button><button class="btn mini sec" data-v="30">30 dias</button></div></div>
        <div id="grafico" style="margin-top:14px"></div>
        <div class="mr-nota">Linha tracejada: meta de 70%. Verde: 70% ou mais. Vermelho: abaixo.</div></div>
      <div class="mr-sec"><h3>Tarefas de hoje</h3>${tarefasHoje.length ? tarefasHoje.map((t) => `<div class="check"><span>${t.concluido ? '✓' : '○'}</span><span><b>${esc(t.materia)}</b> — ${esc(t.topico)}</span></div>`).join('') : '<p class="mr-nota">Sem tarefas para hoje.</p>'}
        <a class="mr-link" href="#/calendario">Abrir o dia →</a></div>
    </div>
  </section>
  </div>
  ${faixaCurso(meuCurso(), ed)}`;
  el.querySelector('#abrirEst')?.addEventListener('click', () => import('../estatisticas.js').then((m) => m.abrirEstatisticas()));

  const ligaSug = (box) => box.querySelectorAll('[data-ag]').forEach((b) => (b.onclick = () => escolherDia(sug.find((x) => x.tp.id === b.dataset.ag).tp, () => render(el))));
  ligaSug(el.querySelector('#sug'));
  const todas = el.querySelector('#todasSug');
  if (todas) todas.onclick = () => { const close = modal(`<h3>Revisões sugeridas</h3>${sugHTML(sug)}`, { largo: true, onMount: (m, fecha) => m.querySelectorAll('[data-ag]').forEach((b) => (b.onclick = () => { fecha(); escolherDia(sug.find((x) => x.tp.id === b.dataset.ag).tp, () => render(el)); })) }); };
  const resumo = (desl) => {
    el.querySelectorAll('#rs button').forEach((b) => b.classList.toggle('on', Number(b.dataset.s) === desl));
    const box = el.querySelector('#resumo');
    if (!ed) { box.innerHTML = '<p class="muted">Sem edital.</p>'; return; }
    const sem = semanaAtual + desl, ini = addDias(seg, 7 * desl);
    const ts = S.tarefas.filter((t) => t.semana === sem), fe = ts.filter((t) => t.concluido).length;
    const lg = S.logs.filter((l) => naSemana(l, ini)); const [f, a] = soma(lg);
    const mats = new Map(); for (const l of lg) { const k = topById.get(l.topico_id)?.materia || l.materia || 'Outros'; const x = mats.get(k) || [0, 0]; x[0] += l.feitas; x[1] += l.acertos; mats.set(k, x); }
    const ord = [...mats].filter(([, x]) => x[0] >= 5).map(([k, x]) => [k, pct(x[1], x[0])]).sort((p, q) => q[1] - p[1]);
    const atr = ts.filter((t) => !t.concluido && iso(dataTarefa(t)) < iso(h)).length;
    const min = minEntre(ini, addDias(ini, 6));
    const dica = !ts.length ? 'Semana sem blocos montados. Use "+ Incluir semana" no Cronograma.'
      : atr ? `Você tem ${atr} bloco(s) atrasado(s) nesta semana. Use "Corrigir atrasos" no Cronograma.`
      : ord.length && ord[ord.length - 1][1] < 70 ? `Reforce ${ord[ord.length - 1][0]} (${ord[ord.length - 1][1]}% de acerto).`
      : fe === ts.length ? 'Semana cumprida. Excelente!' : 'Siga o plano dos próximos dias.';
    box.innerHTML = `<div class="grid" style="grid-template-columns:repeat(2,1fr);gap:10px">
      <div><div class="mono up">Blocos</div><b>${fe}/${ts.length}</b> ${barra(pct(fe, ts.length) || 0)}</div>
      <div><div class="mono up">Questões</div><b>${f}</b> <span class="${corPct(pct(a, f))}">${f ? pct(a, f) + '%' : ''}</span></div>
      <div><div class="mono up">Tempo</div><b>${fmtMin(min)}</b></div>
      <div><div class="mono up">Atrasados</div><b class="${atr ? 'bad' : ''}">${atr}</b></div></div>
      ${ord.length ? `<div style="margin-top:10px;font-size:14px">Melhor: <b class="ok">${esc(ord[0][0])} ${ord[0][1]}%</b>${ord.length > 1 ? ` · Pior: <b class="${corPct(ord[ord.length - 1][1])}">${esc(ord[ord.length - 1][0])} ${ord[ord.length - 1][1]}%</b>` : ''}</div>` : ''}
      <div class="pill ouro" style="margin-top:10px;white-space:normal">${esc(dica)}</div>`;
  };
  el.querySelectorAll('#rs button').forEach((b) => (b.onclick = () => resumo(Number(b.dataset.s))));
  calendarioCrono(el.querySelector('#cronoSem'), 0);
  const relogio = () => { const d = new Date(); const s = [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':'); const r = document.getElementById('relogio'); if (!r) return clearInterval(timer); r.innerHTML = flipHTML(s); };
    el.querySelector('#per').onchange = (e) => { PER = Number(e.target.value); render(el); };
  el.querySelectorAll('#ngAbas button').forEach((b) => (b.onclick = () => { NG = Number(b.dataset.n); render(el); }));
  const abox = el.querySelector('#avisosBox');
  el.querySelector('#sino').onclick = () => { const abre = abox.hidden; abox.hidden = !abre; if (abre) { try { localStorage.removeItem('risk-avisos-fechado'); } catch {} caixaAvisos(abox).catch(() => {}); abox.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } };
  contaNovos().then((n) => { const e = el.querySelector('#sinoN'); if (e && n) { e.textContent = n > 9 ? '9+' : n; e.hidden = false; } });
  el.querySelector('#metaDet').onclick = () => modal(`<h3>Meta mensal de estudo</h3><p class="muted">Quantas horas você quer estudar por mês. O anel do painel usa o tempo registrado no cronômetro e nas horas lançadas.</p>
    <div class="campo"><label>Horas por mês</label><input type="number" id="mh" min="1" max="400" value="${metaH || ''}" style="width:140px"></div>
    <p>Neste mês: <b>${fmtH(minMes)}</b>${metaH ? ` de ${metaH}h (${pMeta}%)` : ''}</p>
    <div class="row"><button class="btn" id="mhOk">Salvar</button><a class="btn sec" href="#/horas">Horas por matéria</a></div>`, { onMount: (m, fecha) => { m.querySelector('#mhOk').onclick = () => { const v = Number(m.querySelector('#mh').value); if (v > 0) { try { localStorage.setItem(chaveMeta(), String(Math.round(v))); } catch {} } fecha(); render(el); }; } });
  const dp = el.querySelector('#dp');
  if (dp) {
    // Só aceita uma data completa e futura (o campo de data dispara eventos enquanto se digita o ano)
    const valida = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && Number(v.slice(0, 4)) >= h.getFullYear() && Number(v.slice(0, 4)) <= 2100 && parseISO(v) >= h;
    const atualiza = () => { const v = dp.value; el.querySelector('#faltam').innerHTML = valida(v) ? `Faltam <b>${Math.round((parseISO(v) - h) / 864e5)}</b> dias para a prova` : v ? 'Data inválida' : 'Defina a data da prova'; };
    dp.oninput = atualiza;
    const salva = async () => {
      const v = dp.value || null;
      if (v && !valida(v)) return toast('Escolha uma data futura completa (dia, mês e ano).', 'erro');
      try { await db.update('editais', { id: 'eq.' + ed.id }, { data_prova: v }); ed.data_prova = v; const e2 = S.editais.find((x) => x.id === ed.id); if (e2) e2.data_prova = v; toast(v ? 'Data da prova salva!' : 'Data removida.'); render(el); } catch (e) { toast(e.message, 'erro'); }
    };
    el.querySelector('#dpOk').onclick = salva;
    dp.onkeydown = (e) => { if (e.key === 'Enter') salva(); };
  }

  const topById = new Map(S.topicos.map((t) => [t.id, t]));
  const grafico = (v) => {
    el.querySelectorAll('#visoes button').forEach((b) => b.classList.toggle('sec', b.dataset.v !== v));
    let cols = [];
    if (v === 'hoje') {
      const m = new Map();
      for (const l of S.logs.filter((l) => l.data === iso(h))) { const k = topById.get(l.topico_id)?.materia || l.materia || 'Outros'; const a = m.get(k) || [0, 0]; a[0] += l.feitas; a[1] += l.acertos; m.set(k, a); }
      cols = [...m].map(([k, [f, a]]) => [k, pct(a, f), `${a}/${f}`]);
    } else {
      const n = v === 'semana' ? 7 : 30;
      for (let i = n - 1; i >= 0; i--) { const d = iso(addDias(h, -i)); const ls = S.logs.filter((l) => l.data === d); const [f, a] = soma(ls); cols.push([d.slice(8) + '/' + d.slice(5, 7), f ? pct(a, f) : null, `${a}/${f}`]); }
    }
    const g = el.querySelector('#grafico');
    if (!cols.some((c) => c[1] != null)) { g.innerHTML = '<p class="muted">Nenhuma questão registrada neste período.</p>'; return; }
    g.innerHTML = `<div class="chart"><div class="meta" style="bottom:70%"></div>${cols.map(([lab, p, det]) => `<div class="col" title="${esc(lab)}: ${det}">${p != null ? `<div class="b ${corPct(p)}" style="height:${Math.max(p, 2)}%"><span class="v ${corPct(p)}">${p}%</span></div>` : ''}</div>`).join('')}</div>
      <div class="chart-labs">${cols.map(([lab]) => `<div class="lab">${esc(lab)}</div>`).join('')}</div>`;
  };
  el.querySelectorAll('#visoes button').forEach((b) => (b.onclick = () => grafico(b.dataset.v)));
  grafico('hoje');
  resumo(0);

}

function sugHTML(lista) {
  if (!lista.length) return '<p class="muted">Nenhuma revisão urgente agora. Continue registrando suas questões para o site analisar seus pontos fracos.</p>';
  return lista.map((s) => `<div class="sug"><div><b>${esc(s.tp.materia)}</b> — ${esc(s.tp.topico.length > 90 ? s.tp.topico.slice(0, 90) + '…' : s.tp.topico)}<div class="mot">${esc(s.motivo)}</div></div>
    <div class="row" style="gap:6px"><button class="btn mini" data-ag="${s.tp.id}">Agendar revisão</button></div></div>`).join('');
}

// Calendário do cronômetro: horas estudadas em cada dia da semana
let semCrono = 0;
function calendarioCrono(box, desl) {
  if (desl != null) semCrono = desl;
  const h = hoje(), seg = addDias(segundaDa(h), 7 * semCrono);
  const por = new Map(); for (const s of S.sessoes) por.set(s.data, (por.get(s.data) || 0) + s.minutos);
  const dias = Array.from({ length: 7 }, (_, i) => { const d = addDias(seg, i); return [d, por.get(iso(d)) || 0]; });
  const tot = dias.reduce((x, [, m]) => x + m, 0), max = Math.max(60, ...dias.map(([, m]) => m));
  const melhor = dias.reduce((a, b) => (b[1] > a[1] ? b : a));
  const fmtH = (m) => `${Math.floor(m / 60)}h${String(Math.round(m % 60)).padStart(2, '0')}`;
  box.innerHTML = `<div class="row"><h3 style="margin:0">Calendário do cronômetro</h3><span class="sp"></span>
      <span class="cs-nav"><button class="cs-seta" data-cs="-1" aria-label="Semana anterior">‹</button><button class="cs-esta" data-cs="0">Esta semana</button><button class="cs-seta" data-cs="1" aria-label="Próxima semana">›</button></span></div>
    <div class="muted" style="font-size:13px;margin:4px 0 12px">${ddmm(seg)} a ${ddmm(addDias(seg, 6))} · total <b>${fmtH(tot)}</b> · média <b>${fmtH(tot / 7)}</b> por dia${melhor[1] ? ` · melhor dia: ${DIAS_C[idxDia(melhor[0])]} (${fmtH(melhor[1])})` : ''}</div>
    <div class="crono-sem">${dias.map(([d, m]) => `<div class="cs-dia ${iso(d) === iso(h) ? 'hoje' : ''} ${iso(d) > iso(h) ? 'futuro' : ''} ${m && d === melhor[0] ? 'melhor' : ''}">${m && d === melhor[0] ? '<i class="cs-ok">✓</i>' : ''}
        <div class="cs-barra"><div style="height:${m ? Math.max(6, Math.round((m / max) * 100)) : 0}%"></div></div>
        <b>${m ? fmtH(m) : '—'}</b><span>${DIAS_C[idxDia(d)]} <small>${ddmm(d)}</small></span></div>`).join('')}</div>
    <div class="row" style="margin-top:10px"><a class="btn sec mini cs-abrir" href="#/horas">Abrir horas de estudo</a><span class="muted" style="font-size:12.5px">Use o cronômetro dos blocos ou lance horas manualmente.</span></div>`;
  box.querySelectorAll('[data-cs]').forEach((b) => (b.onclick = () => calendarioCrono(box, b.dataset.cs === '0' ? 0 : semCrono + Number(b.dataset.cs))));
}
const DIAS_C = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

// Mini gráficos dos cartões
function anel(p) {
  const v = Math.max(0, Math.min(100, p || 0)), r = 22, c = 2 * Math.PI * r;
  return `<svg class="anel" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".15" stroke-width="6"/><circle cx="28" cy="28" r="${r}" fill="none" stroke="var(--ouro2)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(c * v) / 100} ${c}" transform="rotate(-90 28 28)"/></svg>`;
}
function miniBarras(vals) {
  return `<svg class="mini" viewBox="0 0 70 40" aria-hidden="true">${vals.map((v, i) => `<rect x="${i * 10 + 1}" y="${40 - Math.max(3, v * 38)}" width="7" height="${Math.max(3, v * 38)}" rx="2" fill="var(--ouro2)" fill-opacity="${v >= 1 ? 1 : 0.35}"/>`).join('')}</svg>`;
}
function linha(vals) {
  const mx = Math.max(1, ...vals), pts = vals.map((v, i) => `${i * 11 + 2},${36 - (v / mx) * 32}`).join(' ');
  return `<svg class="mini" viewBox="0 0 70 40" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="var(--ouro2)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
// Faixa do curso no fim do painel
function faixaCurso(c, ed) {
  const nome = c ? c.nome : ed?.concurso;
  if (!nome) return '';
  return `<a class="faixa-curso" href="#/leitura"><div><div class="mono up">Curso preparatório</div><b>${esc(nome)}</b>
    <div class="fc-chips"><span>Conteúdo completo</span><span>Questões comentadas</span><span>Estratégias da banca</span></div></div><span class="btn">Acessar conteúdo →</span></a>`;
}

// ---------- Painel "mesa de estudos" (visual escuro com dourado) ----------
const SVG = (d, vb = '0 0 24 24') => `<svg viewBox="${vb}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICO = {
  cal: SVG('<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M7.5 14h1M11.5 14h1M15.5 14h1M7.5 17.5h1M11.5 17.5h1" stroke-width="2.4"/>'),
  barras: SVG('<path d="M5 20V12M10 20V6M15 20v-9M20 20V9" stroke-width="3"/>'),
  grafico: SVG('<path d="M3 20h18"/><path d="M5 16l5-5 4 3 6-7"/><path d="M15 7h5v5"/>'),
  ampulheta: SVG('<path d="M6 3h12M6 21h12M7 3c0 5 10 6 10 9s-10 4-10 9M17 3c0 5-10 6-10 9s10 4 10 9"/>'),
  alvo: SVG('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/><path d="M12 12l7-7M16 5h3v3"/>'),
  check: SVG('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16.5 9.5"/>'),
  lista: SVG('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.8h6V4M8.5 9.5l1.2 1.2 2.3-2.4M8.5 14.5l1.2 1.2 2.3-2.4M14 10h2.5M14 15h2.5"/>'),
  relogio: SVG('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  fogo: SVG('<path d="M12 21c-3.9 0-7-2.8-7-6.6 0-3.1 2.1-5 3.6-6.8.4 1.8 1.4 3 2.7 3.6C11 7.6 12.4 5 15 3c-.3 3 1.3 4.8 2.6 6.6A7.3 7.3 0 0 1 19 14.4C19 18.2 15.9 21 12 21z"/>'),
  sino: SVG('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 21a2 2 0 0 0 4 0"/>'),
  x: SVG('<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>'),
  trofeu: SVG('<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5v2a3 3 0 0 0 3 3M16 6h3v2a3 3 0 0 1-3 3M12 13v4M8.5 20h7M10 17h4"/>'),
  livro: SVG('<path d="M3 5.5C5.5 4.5 9 4.5 12 6c3-1.5 6.5-1.5 9-.5V19c-2.5-1-6-1-9 .5-3-1.5-6.5-1.5-9-.5z"/><path d="M12 6v13.5"/>'),
  bussola: SVG('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'),
};
function mstat(ic, tit, num, sub, marca, extra = '') {
  return `<div class="mstat"><div class="mst-h"><span class="mst-ic">${ic}</span><span class="mst-t">${tit}</span></div>
    <div class="mst-corpo"><div class="mst-num">${num}</div>${extra}</div><div class="mst-sub">${sub}</div>${marca ? `<span class="mst-marca">${marca}</span>` : ''}</div>`;
}
function dataMesa(d) {
  const [sem, resto] = dataExtenso(d).split(', '); const i = resto.lastIndexOf(' de ');
  return `${esc(sem.toUpperCase())}, <b>${esc(resto.slice(0, i).toUpperCase())}</b>${esc(resto.slice(i).toUpperCase())}`;
}

// ---------- Novo painel: dados e componentes ----------
const fmtH = (m) => `${Math.floor((m || 0) / 60)}h${String(Math.round((m || 0) % 60)).padStart(2, '0')}`;
const DS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const mapTop = () => new Map(S.topicos.map((t) => [t.id, t]));
// agrega logs e minutos entre duas datas (inclusive)
function agrega(ini, fim) {
  const a = iso(ini), b = iso(fim);
  let f = 0, ac = 0, min = 0;
  for (const l of S.logs) if (l.data >= a && l.data <= b) { f += l.feitas || 0; ac += l.acertos || 0; }
  for (const x of S.sessoes) if (x.data >= a && x.data <= b) min += x.minutos || 0;
  return { f, ac, min };
}
// série para o minigráfico: até 14 pontos dentro do período
function serie(h, n, fn) {
  const k = Math.min(n, 14), t = n / k, out = [];
  for (let i = 0; i < k; i++) {
    const ini = addDias(h, -n + 1 + Math.round(i * t)), fim = addDias(h, -n + Math.round((i + 1) * t));
    out.push(fn(agrega(ini, fim)));
  }
  return out;
}
function dashDados(h, n) {
  const atual = agrega(addDias(h, -n + 1), h), prev = agrega(addDias(h, -2 * n + 1), addDias(h, -n));
  const tem = atual.f > 0;
  const acPct = tem ? Math.round((atual.ac / atual.f) * 1000) / 10 : 0, erPct = tem ? Math.round((100 - acPct) * 10) / 10 : 0;
  const pAc = prev.f ? (prev.ac / prev.f) * 100 : null;
  const dAc = tem && pAc != null ? Math.round((acPct - pAc) * 10) / 10 : null;
  const dEr = dAc != null ? -dAc : null;
  const dHr = prev.min ? Math.round(((atual.min - prev.min) / prev.min) * 100) : null;
  const total = S.sessoes.reduce((x, s) => x + (s.minutos || 0), 0);
  const antes = total - atual.min;
  const dTot = antes > 0 ? Math.round((atual.min / antes) * 100) : null;
  const sAc = serie(h, n, (g) => (g.f ? (g.ac / g.f) * 100 : null));
  const sEr = sAc.map((v) => (v == null ? null : 100 - v));
  const sHr = serie(h, n, (g) => g.min);
  let acum = 0; const sTot = serie(h, n, (g) => (acum += g.min));
  return { tem, acPct, erPct, dAc, dEr, dHr, dTot, sAc, sEr, sHr, sTot, minPer: atual.min };
}
function spark(vals, cor) {
  const v = vals.map((x) => (x == null ? null : x));
  const pts = v.map((x, i) => [i, x]).filter(([, x]) => x != null);
  if (pts.length < 2) return '<svg class="kp-sp" viewBox="0 0 120 44" aria-hidden="true"></svg>';
  const mn = Math.min(...pts.map(([, x]) => x)), mx = Math.max(...pts.map(([, x]) => x)), r = mx - mn || 1;
  const X = (i) => 4 + (i / (v.length - 1)) * 112, Y = (x) => 38 - ((x - mn) / r) * 30;
  const d = pts.map(([i, x], k) => `${k ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(x).toFixed(1)}`).join(' ');
  const id = 'sg' + cor.slice(1);
  return `<svg class="kp-sp" viewBox="0 0 120 44" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cor}" stop-opacity=".35"/><stop offset="1" stop-color="${cor}" stop-opacity="0"/></linearGradient></defs>
    <path d="${d} L${X(pts[pts.length - 1][0]).toFixed(1)} 44 L${X(pts[0][0]).toFixed(1)} 44Z" fill="url(#${id})"/><path d="${d}" fill="none" stroke="${cor}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}
function kpi(cls, ic, num, rot, delta, ser, cor, inverso) {
  let ev = '<span class="kp-d neutro">sem período anterior</span>';
  if (delta != null) {
    const bom = inverso ? delta <= 0 : delta >= 0;
    const un = cls === 'ok' || cls === 'bad' ? ' pp' : '%';
    ev = `<span class="kp-d ${bom ? 'ok' : 'bad'}"><i>${delta >= 0 ? '↑' : '↓'}</i>${delta > 0 ? '+' : ''}${String(delta).replace('.', ',')}${un}</span>`;
  }
  return `<div class="kp ${cls}"><div class="kp-ic">${ic}</div><div class="kp-t"><b>${num}</b><span>${rot}</span>${ev}</div>${spark(ser, cor)}</div>`;
}
function anelGrande(p) {
  const r = 62, c = 2 * Math.PI * r, v = Math.max(0, Math.min(100, p));
  return `<svg viewBox="0 0 150 150" aria-hidden="true"><circle cx="75" cy="75" r="${r}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="12"/>${v > 0 ? `<circle cx="75" cy="75" r="${r}" fill="none" stroke="#D4A83C" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(c * v) / 100} ${c}" transform="rotate(-90 75 75)"/>` : ''}</svg>`;
}
function graficoBarras(h, n) {
  // até 14 colunas: 7 dias = dia a dia; 30 = a cada 2-3 dias; 90 = semanas
  const k = n <= 7 ? 7 : n <= 30 ? 15 : 13, t = n / k, cols = [];
  for (let i = 0; i < k; i++) {
    const ini = addDias(h, -n + 1 + Math.round(i * t)), fim = addDias(h, -n + Math.round((i + 1) * t));
    const g = agrega(ini, fim);
    cols.push({ ini, fim, f: g.f, p: g.f ? Math.round((g.ac / g.f) * 100) : null });
  }
  if (!cols.some((c) => c.p != null)) return '<p class="dc-vazio">Nenhuma questão registrada neste período. Registre questões para ver a evolução aqui.</p>';
  const W = 720, H = 270, L = 44, R = 12, T = 22, B = 44, iw = W - L - R, ih = H - T - B, cw = iw / cols.length;
  const Y = (p) => T + ih - (p / 100) * ih;
  let g = [0, 25, 50, 75, 100].map((p) => `<line x1="${L}" x2="${W - R}" y1="${Y(p)}" y2="${Y(p)}" class="gr"/><text x="${L - 8}" y="${Y(p) + 4}" text-anchor="end" class="ey">${p}%</text>`).join('');
  const bw = Math.min(26, cw * 0.32), pts = [];
  cols.forEach((c, i) => {
    const cx = L + cw * i + cw / 2;
    if (c.p != null) {
      g += `<rect x="${cx - bw - 1}" y="${Y(c.p)}" width="${bw}" height="${T + ih - Y(c.p)}" rx="3" class="ba"/><rect x="${cx + 1}" y="${Y(100 - c.p)}" width="${bw}" height="${T + ih - Y(100 - c.p)}" rx="3" class="be"/>`;
      pts.push([cx - bw / 2 - 1, Y(c.p)]);
      if (k <= 15) g += `<text x="${cx - bw / 2 - 1}" y="${Y(c.p) - 8}" text-anchor="middle" class="ev">${c.p}%</text>`;
    }
    const rot = n <= 7 ? `<text x="${cx}" y="${H - 22}" text-anchor="middle" class="ex1">${DS[c.ini.getDay()]}</text><text x="${cx}" y="${H - 8}" text-anchor="middle" class="ex2">${ddmm(c.ini)}</text>`
      : (i % 2 === 0 || k < 14 ? `<text x="${cx}" y="${H - 14}" text-anchor="middle" class="ex2">${ddmm(c.ini)}</text>` : '');
    g += rot;
  });
  if (pts.length > 1) g += `<polyline points="${pts.map((q) => q.join(',')).join(' ')}" class="ln"/>` + pts.map((q) => `<circle cx="${q[0]}" cy="${q[1]}" r="3.5" class="pt"/>`).join('');
  return `<svg class="gb" viewBox="0 0 ${W} ${H}" role="img" aria-label="Acertos e erros por período">${g}</svg>`;
}
function materiasHTML() {
  const tp = mapTop(), m = new Map();
  for (const l of S.logs) { const k = tp.get(l.topico_id)?.materia || l.materia || 'Outros'; const a = m.get(k) || [0, 0]; a[0] += l.feitas || 0; a[1] += l.acertos || 0; m.set(k, a); }
  const L = [...m].filter(([, [f]]) => f > 0).sort((a, b) => b[1][0] - a[1][0]).slice(0, 5);
  if (!L.length) return '<p class="dc-vazio">Sem questões ainda. Registre questões para ver o desempenho por matéria.</p>';
  return `<div class="pm">${L.map(([k, [f, a]]) => { const p = pct(a, f); return `<div class="pm-l"><span class="pm-n">${esc(k)}</span><div class="pm-b"><i style="width:${p}%"></i></div><b>${p}%</b><em>(${f.toLocaleString('pt-BR')} q.)</em></div>`; }).join('')}</div>`;
}
function atividadesHTML(h) {
  const tp = mapTop(), it = [];
  const rel = (d) => { const x = iso(h), y = iso(addDias(h, -1)); return d === x ? 'Hoje' : d === y ? 'Ontem' : ddmm(parseISO(d)); };
  const dia = (l) => String(l.created_at || '').slice(11, 16);
  for (const l of S.logs.slice(-40)) if (l.feitas > 0) it.push({ d: l.data, o: String(l.created_at || l.data), t: `Questões - ${tp.get(l.topico_id)?.materia || l.materia || 'Outros'}`, h: dia(l), b: pct(l.acertos, l.feitas) + '%', c: pct(l.acertos, l.feitas) >= 70 ? 'ok' : 'bad' });
  for (const x of S.sessoes.slice(-40)) it.push({ d: x.data, o: String(x.created_at || x.data), t: `Estudo - ${x.materia || 'Geral'}`, h: dia(x), b: x.minutos >= 60 ? fmtH(x.minutos) : x.minutos + 'min', c: 'neutro' });
  for (const t of S.tarefas) if (t.concluido && t.concluido_em && /^revis/i.test(t.topico)) it.push({ d: String(t.concluido_em).slice(0, 10), o: String(t.concluido_em), t: `Revisão - ${t.materia}`, h: String(t.concluido_em).slice(11, 16), b: 'Concluído', c: 'neutro' });
  it.sort((a, b) => b.d.localeCompare(a.d) || b.o.localeCompare(a.o));
  if (!it.length) return '<p class="dc-vazio">Suas atividades aparecem aqui quando você registrar questões, estudar ou concluir revisões.</p>';
  return `<ul class="at">${it.slice(0, 4).map((x) => `<li><i></i><div><small>${rel(x.d)}${x.h ? ' • ' + x.h : ''}</small><span>${esc(x.t)}</span></div><b class="${x.c}">${esc(x.b)}</b></li>`).join('')}</ul>`;
}
