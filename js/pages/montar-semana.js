// Montagem do calendário: adicionar/editar blocos e gerar uma semana automaticamente.
import { S, topicosValidos } from '../state.js';
import { db } from '../backend.js';
import { esc, DIAS, DIAS_CURTO, addDias, ddmm, norm, tipoBloco, inicioSemana } from '../util.js';
import { modal, toast } from '../ui.js';
import { MAX_REV_DIA, MIN_SIMULADO, TOPICO_SIMULADO, ehRevisao, ehSimulado } from '../revisoes.js';

const TIPOS = { Teoria: '', 'Revisão': 'Revisão: ', 'Questões': 'Revisão + questões: ' };
const semPrefixo = (t) => String(t || '').replace(/^(revis[aã]o \+ quest[oõ]es|revis[aã]o e quest[oõ]es|revis[aã]o)\s*:\s*/i, '');
const blocosPorDia = () => (Array.isArray(S.profile.blocos) && S.profile.blocos.length) || 3;
const materias = () => [...new Set(topicosValidos().map((t) => t.materia))];

async function salvar(linhas) {
  const novas = await db.insert('tarefas', linhas.map((l) => ({ user_id: S.user.id, edital_id: S.edital.id, checklist: {}, concluido: false, ...l })));
  S.tarefas.push(...novas);
  S.tarefas.sort((a, b) => a.semana - b.semana || (a.ordem ?? 0) - (b.ordem ?? 0));
  return novas;
}
const proxOrdem = (semana, dia) => Math.max(-1, ...S.tarefas.filter((t) => t.semana === semana && t.dia === dia).map((t) => t.ordem ?? 0)) + 1;

// ---------- formulário de um bloco (novo ou edição) ----------
function formBloco({ titulo, semana, dia, t }, onSalvar, extra = '') {
  const mats = materias();
  const tpAtual = t && S.topicos.find((x) => x.id === t.topico_id);
  const matIni = tpAtual?.materia || t?.materia || mats[0] || '';
  const tipoIni = t ? tipoBloco(t.topico) : 'Teoria';
  modal(`<h3>${esc(titulo)}</h3>
    <div class="row"><div class="campo"><label>Semana nº</label><input type="number" id="fsem" min="1" max="200" value="${semana}" style="width:100px"></div>
      <div class="campo" style="flex:1"><label>Dia</label><select id="fdia" style="width:100%">${DIAS.map((d) => `<option ${d === dia ? 'selected' : ''}>${d}</option>`).join('')}</select></div></div>
    <div class="muted" id="fdata" style="font-size:13px;margin:-6px 0 10px"></div>
    <div class="campo"><label>Matéria</label><select id="fmat" style="width:100%">${mats.map((m) => `<option ${m === matIni ? 'selected' : ''}>${esc(m)}</option>`).join('')}<option value="__livre">Outra (escrever)</option></select></div>
    <div class="campo" id="clivre" style="display:none"><label>Nome da matéria</label><input id="fmatl" style="width:100%" value="${esc(mats.includes(matIni) ? '' : matIni)}"></div>
    <div class="campo"><label>Assunto</label><select id="ftop" style="width:100%;max-width:100%"></select></div>
    <div class="campo" id="clivret" style="display:none"><label>Assunto (texto livre)</label><input id="ftopl" style="width:100%" value="${esc(tpAtual ? '' : semPrefixo(t?.topico))}"></div>
    <div class="campo"><label>Tipo do bloco</label><select id="ftipo">${Object.keys(TIPOS).map((k) => `<option ${k === tipoIni ? 'selected' : ''}>${k}</option>`).join('')}</select></div>
    <div class="row" style="margin-top:12px"><button class="btn" id="fok">Salvar</button>${extra}</div>`, {
    onMount: (m, close) => {
      const $ = (s) => m.querySelector(s);
      let primeira = true;
      const mostraData = () => { const s = Math.max(1, Number($('#fsem').value) || 1); const d = addDias(inicioSemana(S.edital.data_inicio, s), DIAS.indexOf($('#fdia').value)); $('#fdata').textContent = `Data: ${ddmm(d)}/${d.getFullYear()}`; };
      $('#fsem').oninput = mostraData; $('#fdia').onchange = mostraData; mostraData();
      const preencheTopicos = () => {
        const mat = $('#fmat').value; const livre = mat === '__livre';
        $('#clivre').style.display = livre ? '' : 'none';
        const ts = livre ? [] : topicosValidos().filter((x) => x.materia === mat);
        const agendados = new Set(S.tarefas.filter((x) => x.topico_id).map((x) => x.topico_id));
        $('#ftop').innerHTML = ts.map((x) => `<option value="${x.id}" ${tpAtual?.id === x.id ? 'selected' : ''}>${x.concluido ? '✓ ' : agendados.has(x.id) ? '· ' : ''}${esc(x.topico.slice(0, 110))}</option>`).join('') + '<option value="__livre">Outro assunto (escrever)</option>';
        if (!tpAtual || tpAtual.materia !== mat) { const prim = ts.find((x) => !x.concluido && !agendados.has(x.id)) || ts.find((x) => !x.concluido); if (prim) $('#ftop').value = prim.id; else $('#ftop').value = '__livre'; }
        if (primeira && t && !tpAtual && !livre) $('#ftop').value = '__livre';
        primeira = false;
        $('#clivret').style.display = $('#ftop').value === '__livre' ? '' : 'none';
      };
      $('#fmat').onchange = preencheTopicos; $('#ftop').onchange = () => ($('#clivret').style.display = $('#ftop').value === '__livre' ? '' : 'none');
      if (!mats.includes(matIni) && matIni) $('#fmat').value = '__livre';
      preencheTopicos();
      $('#fok').onclick = async () => {
        const livreM = $('#fmat').value === '__livre', livreT = $('#ftop').value === '__livre';
        const materia = livreM ? $('#fmatl').value.trim() : $('#fmat').value;
        const tp = livreT ? null : S.topicos.find((x) => x.id === $('#ftop').value);
        const assunto = tp ? tp.topico : $('#ftopl').value.trim();
        if (!materia || !assunto) return toast('Preencha matéria e assunto.', 'erro');
        const novoDia = $('#fdia').value;
        const novaSem = Math.max(1, Number($('#fsem').value) || semana);
        try { await onSalvar({ semana: novaSem, dia: novoDia, materia, topico: TIPOS[$('#ftipo').value] + semPrefixo(assunto), topico_id: tp?.id || null }); close(); }
        catch (e) { toast(e.message, 'erro'); }
      };
      m.querySelector('#fdel')?.addEventListener('click', async () => {
        if (!confirm('Excluir este bloco do calendário?')) return;
        try { await db.remove('tarefas', { id: 'eq.' + t.id }); S.tarefas = S.tarefas.filter((x) => x.id !== t.id); close(); onSalvar(null, true); } catch (e) { toast(e.message, 'erro'); }
      });
    },
  });
}

export function adicionarBloco(semana, dia, depois) {
  formBloco({ titulo: 'Adicionar matéria ao calendário', semana, dia }, async (v) => {
    await salvar([{ ...v, ordem: proxOrdem(v.semana, v.dia) }]);
    toast(`Adicionado na semana ${v.semana} (${v.dia}).`); depois(v.semana, v.dia);
  });
}

export function editarBloco(t, depois) {
  formBloco({ titulo: 'Editar bloco', semana: t.semana, dia: t.dia, t }, async (v, apagou) => {
    if (apagou) { toast('Bloco excluído.'); return depois(); }
    const mudou = { ...v }; if (v.dia !== t.dia || v.semana !== t.semana) mudou.ordem = proxOrdem(v.semana, v.dia);
    const [n] = await db.update('tarefas', { id: 'eq.' + t.id }, mudou);
    const i = S.tarefas.findIndex((x) => x.id === t.id); if (i >= 0) S.tarefas[i] = n;
    toast('Bloco atualizado.'); depois();
  }, '<span class="sp"></span><button class="btn sec" id="fdel">Excluir bloco</button>');
}

// ---------- gerador automático ----------
const FREQ = { auto: 'Automático (rodízio)', todos: 'Todo dia', '3x': '3x (Seg, Qua, Sex)', '2x': '2x (Ter, Qui)', '1x': '1x (Qui)', nao: 'Não incluir' };
const DIAS_FREQ = { todos: [0, 1, 2, 3, 4, 5, 6], '3x': [0, 2, 4], '2x': [1, 3], '1x': [3] };
const CHAVE = () => 'risk-gerador-' + S.edital.id;
const lerCfg = () => { try { return JSON.parse(localStorage.getItem(CHAVE()) || 'null'); } catch { return null; } };
const gravarCfg = (c) => { try { localStorage.setItem(CHAVE(), JSON.stringify(c)); } catch {} };

// Frequência que cada matéria teve na última semana montada (para repetir o padrão de antes)
function padraoAnterior(semana) {
  const ant = [...new Set(S.tarefas.filter((t) => t.semana < semana).map((t) => t.semana))].sort((a, b) => b - a)[0];
  if (ant == null) return {};
  const dias = {};
  for (const t of S.tarefas.filter((x) => x.semana === ant && tipoBloco(x.topico) === 'Teoria')) {
    const m = S.topicos.find((x) => x.id === t.topico_id)?.materia || t.materia;
    (dias[m] = dias[m] || new Set()).add(t.dia);
  }
  const out = {};
  for (const [m, ds] of Object.entries(dias)) out[m] = ds.size >= 5 ? 'todos' : ds.size === 3 ? '3x' : 'auto';
  return out;
}

export function gerarSemana(semana, depois) {
  const mats = materias();
  const salvo = lerCfg();
  const ant = padraoAnterior(semana);
  const cfg = { blocos: salvo?.blocos || blocosPorDia(), dias: salvo?.dias || [0, 1, 2, 3, 4], revisao: salvo?.revisao ?? true, freq: { ...Object.fromEntries(mats.map((m) => [m, 'auto'])), ...ant, ...(salvo?.freq || {}) } };
  const ini = inicioSemana(S.edital.data_inicio, semana);
  modal(`<h3>Montar a semana ${semana} automaticamente</h3>
    <p class="muted" style="font-size:14px">O app escolhe os próximos assuntos ainda não estudados de cada matéria, na ordem do edital. Você confere antes de salvar e pode editar ou excluir qualquer bloco depois.</p>
    <div class="row"><div class="campo"><label>Blocos por dia</label><input type="number" id="gb" min="1" max="8" value="${cfg.blocos}" style="width:90px"></div>
      <div class="campo"><label>Dias de estudo</label><div class="row">${DIAS_CURTO.map((d, i) => `<label class="check" style="margin:0"><input type="checkbox" class="gd" value="${i}" ${cfg.dias.includes(i) ? 'checked' : ''}> ${d} ${ddmm(addDias(ini, i))}</label>`).join('')}</div></div></div>
    <label class="check"><input type="checkbox" id="gr" ${cfg.revisao ? 'checked' : ''}> Sábado com revisão + questões dos assuntos da semana passada e de 4 semanas atrás</label>
    <div class="mono up" style="margin-top:12px">Frequência de cada matéria</div>
    <div style="max-height:260px;overflow:auto">${mats.map((m, i) => `<div class="row" style="margin:4px 0"><span style="flex:1">${esc(m)}</span><select class="gf" data-i="${i}">${Object.entries(FREQ).map(([k, v]) => `<option value="${k}" ${cfg.freq[m] === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>`).join('')}</div>
    <div class="row" style="margin-top:12px"><button class="btn" id="gprev">Ver prévia</button></div><div id="gout"></div>`, {
    largo: true,
    onMount: (m, close) => {
      const $ = (s) => m.querySelector(s);
      let plano = [];
      $('#gprev').onclick = () => {
        cfg.blocos = Math.max(1, Math.min(8, Number($('#gb').value) || 3));
        cfg.dias = [...m.querySelectorAll('.gd:checked')].map((c) => Number(c.value));
        cfg.revisao = $('#gr').checked;
        m.querySelectorAll('.gf').forEach((s) => (cfg.freq[mats[s.dataset.i]] = s.value));
        gravarCfg(cfg);
        plano = montarPlano(semana, cfg);
        desenha();
      };
      const desenha = () => {
        const out = $('#gout');
        if (!plano.length) { out.innerHTML = '<p class="muted">Nada a adicionar: os dias escolhidos já estão cheios ou não há assuntos pendentes.</p>'; return; }
        out.innerHTML = `<div class="mono up" style="margin-top:14px">Prévia · ${plano.length} blocos novos</div>${DIAS.map((d, i) => { const ps = plano.map((p, k) => [p, k]).filter(([p]) => p.dia === d); if (!ps.length) return '';
          return `<div style="margin:10px 0"><b>${d} ${ddmm(addDias(ini, i))}</b>${ps.map(([p, k]) => `<div class="check"><button class="linkbtn" data-x="${k}" title="Tirar">✕</button><span><b>${esc(p.materia)}</b> — ${esc(p.topico)}</span></div>`).join('')}</div>`; }).join('')}
          <button class="btn" id="gsalva">Salvar semana ${semana}</button>`;
        out.querySelectorAll('[data-x]').forEach((b) => (b.onclick = () => { plano.splice(Number(b.dataset.x), 1); desenha(); }));
        out.querySelector('#gsalva').onclick = async (ev) => {
          ev.target.disabled = true;
          try { await salvar(plano.map((p) => ({ ...p, semana }))); toast(`Semana ${semana} montada com ${plano.length} blocos.`); close(); depois(semana); }
          catch (e) { toast(e.message, 'erro'); ev.target.disabled = false; }
        };
      };
    },
  });
}

export function montarPlano(semana, cfg) {
  const validos = topicosValidos();
  const jaTeoria = new Set(S.tarefas.filter((t) => t.topico_id && tipoBloco(t.topico) === 'Teoria').map((t) => t.topico_id));
  const fila = {};
  for (const m of materias()) fila[m] = validos.filter((t) => t.materia === m && !t.concluido && !jaTeoria.has(t.id)).sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0));
  // quando a matéria não tem assunto novo: revisão + questões dos assuntos com menor acerto
  const tx = {}; for (const l of S.logs) { const a = tx[l.topico_id] || [0, 0]; a[0] += l.feitas; a[1] += l.acertos; tx[l.topico_id] = a; }
  const taxa = (id) => (tx[id] ? tx[id][1] / tx[id][0] : 0);
  const rev = {};
  for (const m of materias()) rev[m] = validos.filter((t) => t.materia === m && !fila[m].includes(t)).sort((a, b) => taxa(a.id) - taxa(b.id));
  const tem = (m) => fila[m]?.length; // sem assunto novo, a matéria não entra: revisão fica só no sábado
  const ultimoUso = {}; // rodízio: matéria usada há mais tempo vai primeiro
  for (const t of S.tarefas) { const m = S.topicos.find((x) => x.id === t.topico_id)?.materia || t.materia; ultimoUso[m] = Math.max(ultimoUso[m] ?? -1, t.semana * 10 + DIAS.indexOf(t.dia)); }
  const plano = [];
  const usar = (m, dia, semanaN, diaIdx) => { const nova = fila[m].shift(); const tp = nova; if (!tp) return false; plano.push({ dia, materia: m, topico: (nova ? '' : 'Revisão + questões: ') + tp.topico, topico_id: tp.id, ordem: 0 }); ultimoUso[m] = semanaN * 10 + diaIdx; return true; };

  for (const di of cfg.dias.filter((d) => d < 5 || !cfg.revisao || d !== 5).sort()) {
    const dia = DIAS[di];
    let vagas = cfg.blocos - S.tarefas.filter((t) => t.semana === semana && t.dia === dia).length;
    const hojeM = new Set();
    // fixas do dia
    for (const [m, f] of Object.entries(cfg.freq)) if (vagas > 0 && DIAS_FREQ[f]?.includes(di) && tem(m) && usar(m, dia, semana, di)) { vagas--; hojeM.add(m); }
    // rodízio
    while (vagas > 0) {
      const cand = Object.keys(fila).filter((m) => cfg.freq[m] === 'auto' && tem(m) && !hojeM.has(m)).sort((a, b) => (fila[b].length > 0) - (fila[a].length > 0) || (ultimoUso[a] ?? -1) - (ultimoUso[b] ?? -1) || fila[b].length - fila[a].length);
      if (!cand.length) break;
      usar(cand[0], dia, semana, di); hojeM.add(cand[0]); vagas--;
    }
  }
  if (cfg.revisao) {
    let vagas = MAX_REV_DIA - S.tarefas.filter((t) => t.semana === semana && t.dia === 'Sábado' && ehRevisao(t)).length;
    const vistos = new Set();
    for (const s of [semana - 1, semana - 4]) for (const t of S.tarefas.filter((x) => x.semana === s && x.topico_id && tipoBloco(x.topico) === 'Teoria')) {
      if (vagas <= 0 || vistos.has(t.topico_id)) continue;
      const tp = S.topicos.find((x) => x.id === t.topico_id); if (!tp) continue;
      vistos.add(tp.id); vagas--;
      plano.push({ dia: 'Sábado', materia: tp.materia, topico: 'Revisão + questões: ' + tp.topico, topico_id: tp.id, ordem: 0 });
    }
    // revisões com menor acerto completam as 2 vagas, se a semana anterior teve pouca teoria
    for (const m of Object.keys(rev)) for (const tp of rev[m]) { if (vagas <= 0) break; if (vistos.has(tp.id) || !taxa(tp.id) && !tx[tp.id]) continue; vistos.add(tp.id); vagas--; plano.push({ dia: 'Sábado', materia: tp.materia, topico: 'Revisão + questões: ' + tp.topico, topico_id: tp.id, ordem: 0 }); }
    if (!S.tarefas.some((t) => t.semana === semana && ehSimulado(t))) plano.push({ dia: 'Sábado', materia: 'Simulado', topico: TOPICO_SIMULADO, topico_id: null, previsto: MIN_SIMULADO, origem: 'simulado', ordem: 0 });
  }
  const cont = {};
  for (const p of plano) { const k = p.dia; cont[k] = cont[k] ?? proxOrdem(semana, k); p.ordem = cont[k]++; }
  return plano;
}

// ---------- INCLUIR SEMANA: escolhe a semana e o jeito (manual ou automático) ----------
export function incluirSemana(sugerida, depois, usarSugerida = false) {
  const semanas = [...new Set(S.tarefas.map((t) => t.semana))];
  const prox = usarSugerida || !semanas.length ? sugerida : Math.max(...semanas) + 1;
  const datas = (n) => { const i = inicioSemana(S.edital.data_inicio, n); return `${ddmm(i)} a ${ddmm(addDias(i, 6))}`; };
  modal(`<h3>Incluir semana no plano de estudos</h3>
    <div class="campo"><label>Qual semana?</label><div class="row"><input type="number" id="isem" min="1" max="200" value="${prox}" style="width:110px"><span class="muted" id="idatas"></span></div></div>
    <div id="iaviso" class="muted" style="font-size:13px;margin:6px 0"></div>
    <div class="grid g2" style="margin-top:12px">
      <button class="card" id="iman" style="text-align:left;cursor:pointer"><h3>✍ Manual</h3><div class="muted">Eu escolho a matéria e o assunto de cada bloco, dia por dia.</div></button>
      <button class="card" id="iaut" style="text-align:left;cursor:pointer"><h3>⚡ Automático</h3><div class="muted">O app olha o edital e distribui as matérias e os assuntos que ainda faltam. Eu confiro antes de salvar.</div></button>
    </div>
    <button class="card" id="icol" style="text-align:left;cursor:pointer;width:100%;margin-top:12px;border-color:var(--ouro2)"><h3>📋 Colar cronograma</h3><div class="muted">Cole o texto do cronograma da semana (Segunda, Terça...) e o app distribui cada matéria no dia certo.</div></button>`, {
    onMount: (m, close) => {
      const $ = (s) => m.querySelector(s);
      const atual = () => { const n = Math.max(1, Number($('#isem').value) || 1); $('#idatas').textContent = datas(n);
        const ja = S.tarefas.filter((t) => t.semana === n).length;
        $('#iaviso').textContent = ja ? `A semana ${n} já tem ${ja} blocos. O que você montar agora será somado a eles.` : `A semana ${n} está vazia.`; return n; };
      $('#isem').oninput = atual; atual();
      $('#iman').onclick = () => { const n = atual(); close(); planoManual(n, depois); };
      $('#iaut').onclick = () => { const n = atual(); close(); gerarSemana(n, depois); };
      $('#icol').onclick = () => { const n = atual(); close(); colarCronograma(n, depois); };
    },
  });
}

function planoManual(semana, depois) {
  const mats = materias();
  const ini = inicioSemana(S.edital.data_inicio, semana);
  const agendados = new Set(S.tarefas.filter((x) => x.topico_id).map((x) => x.topico_id));
  const linha = () => `<div class="row lin" style="margin:6px 0;flex-wrap:nowrap;gap:6px">
      <select class="lm" style="width:30%;min-width:0"><option value="">— matéria —</option>${mats.map((x) => `<option>${esc(x)}</option>`).join('')}</select>
      <select class="lt" style="flex:1;min-width:0" disabled><option value="">— assunto —</option></select>
      <select class="lk" style="width:110px">${Object.keys(TIPOS).map((k) => `<option>${k}</option>`).join('')}</select>
      <button class="linkbtn lx" title="Tirar bloco">✕</button></div>`;
  const n = blocosPorDia();
  modal(`<h3>Semana ${semana} · plano manual</h3>
    <p class="muted" style="font-size:13px">Escolha a matéria e o assunto de cada bloco. Linhas sem matéria são ignoradas. ✓ = assunto já finalizado · • = já está em outra semana.</p>
    ${DIAS.map((d, i) => `<div class="dia-plano" data-dia="${d}" style="margin:14px 0"><div class="row"><b>${d} ${ddmm(addDias(ini, i))}</b><span class="sp"></span><button class="btn sec mini mais">+ bloco</button></div>
      <div class="linhas">${i < 5 ? linha().repeat(n) : ''}</div></div>`).join('')}
    <div class="row" style="position:sticky;bottom:0;background:var(--card,#fff);padding:10px 0"><button class="btn" id="psalva">Salvar semana ${semana}</button><span class="muted" id="pconta"></span></div>`, {
    largo: true,
    onMount: (m, close) => {
      const liga = (lin) => {
        const lm = lin.querySelector('.lm'), lt = lin.querySelector('.lt');
        lm.onchange = () => {
          const ts = topicosValidos().filter((x) => x.materia === lm.value);
          lt.disabled = !lm.value;
          const prim = ts.find((x) => !x.concluido && !agendados.has(x.id)) || ts.find((x) => !x.concluido) || ts[0];
          lt.innerHTML = '<option value="">— assunto —</option>' + ts.map((x) => `<option value="${x.id}" ${prim && prim.id === x.id ? 'selected' : ''}>${x.concluido ? '✓ ' : agendados.has(x.id) ? '• ' : ''}${esc(x.topico.slice(0, 120))}</option>`).join('');
          conta();
        };
        lt.onchange = conta;
        lin.querySelector('.lx').onclick = () => { lin.remove(); conta(); };
      };
      const conta = () => { const k = [...m.querySelectorAll('.lin')].filter((l) => l.querySelector('.lm').value && l.querySelector('.lt').value).length; m.querySelector('#pconta').textContent = `${k} blocos preenchidos`; };
      m.querySelectorAll('.lin').forEach(liga);
      m.querySelectorAll('.mais').forEach((b) => (b.onclick = () => { const box = b.closest('.dia-plano').querySelector('.linhas'); box.insertAdjacentHTML('beforeend', linha()); liga(box.lastElementChild); }));
      conta();
      m.querySelector('#psalva').onclick = async (ev) => {
        const linhas = [];
        for (const dp of m.querySelectorAll('.dia-plano')) {
          let o = proxOrdem(semana, dp.dataset.dia);
          for (const l of dp.querySelectorAll('.lin')) {
            const tp = S.topicos.find((x) => x.id === l.querySelector('.lt').value);
            if (!tp) continue;
            linhas.push({ semana, dia: dp.dataset.dia, ordem: o++, materia: tp.materia, topico: TIPOS[l.querySelector('.lk').value] + tp.topico, topico_id: tp.id });
          }
        }
        if (!linhas.length) return toast('Escolha a matéria e o assunto de pelo menos um bloco.', 'erro');
        ev.target.disabled = true;
        try { await salvar(linhas); toast(`Semana ${semana} salva com ${linhas.length} blocos.`); close(); depois(semana); }
        catch (e) { toast(e.message, 'erro'); ev.target.disabled = false; }
      };
    },
  });
}

// ---------- COLAR CRONOGRAMA (texto livre) ----------
const DIA_RE = /^\s*(segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado|domingo|seg|ter|qua|qui|sex|s[aá]b|dom)(?:[\s-]*feira)?\b\.?\s*(?:\(?\s*\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\s*\)?)?\s*[:\-–—]?\s*/i;
const DIA_IDX = { seg: 0, segunda: 0, ter: 1, terca: 1, qua: 2, quarta: 2, qui: 3, quinta: 3, sex: 4, sexta: 4, sab: 5, sabado: 5, dom: 6, domingo: 6 };
const APELIDOS = [
  [/^portugues|^lingua portuguesa|^lp$/, 'lingua portuguesa'], [/transito|^ctb/, 'legislacao de transito'], [/^const|^dir(eito)?\.? const/, 'direito constitucional'],
  [/^adm|^dir(eito)?\.? adm/, 'direito administrativo'], [/process(o|ual)? penal|^dpp|^cpp/, 'direito processual penal'], [/^penal|^dir(eito)?\.? penal|^dp$/, 'direito penal'],
  [/^rlm|raciocinio|^logica/, 'raciocinio logico'], [/^info/, 'informatica'], [/^dh$|direitos humanos/, 'direitos humanos'], [/^espanhol|^ingles|lingua estrangeira/, 'lingua estrangeira'],
  [/^leg(islacao)?\.? (penal )?especial|extravagante/, 'legislacao especial'], [/^etica/, 'etica'], [/^geo/, 'geopolitica'], [/^fisica/, 'fisica'],
];
const bigr = (s) => { const t = norm(s).replace(/[^a-z0-9 ]/g, ''); const a = []; for (let i = 0; i < t.length - 1; i++) a.push(t.slice(i, i + 2)); return a; };
const dice = (a, b) => { const A = bigr(a), B = bigr(b); if (!A.length || !B.length) return 0; const m = new Map(); A.forEach((x) => m.set(x, (m.get(x) || 0) + 1)); let k = 0; B.forEach((x) => { if (m.get(x)) { k++; m.set(x, m.get(x) - 1); } }); return (2 * k) / (A.length + B.length); };

function achaMateria(txt) {
  const mats = materias(); const x = norm(txt).replace(/[^a-z0-9 .]/g, '').trim();
  if (!x) return null;
  for (const [re, alvo] of APELIDOS) if (re.test(x)) { const m = mats.find((mm) => norm(mm).startsWith(alvo) || norm(mm).includes(alvo)); if (m) return m; }
  let best = null, bs = 0;
  for (const m of mats) { const nm = norm(m); const s = nm === x ? 1 : (nm.includes(x) || x.includes(nm)) && x.length > 3 ? 0.85 : dice(nm, x); if (s > bs) { best = m; bs = s; } }
  return bs >= 0.55 ? best : null;
}
function achaTopico(materia, txt) {
  if (!materia || !txt) return null;
  let best = null, bs = 0;
  const x = norm(txt).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const pal = x.split(' ').filter((w) => w.length > 3);
  for (const t of topicosValidos().filter((t) => t.materia === materia)) {
    const nt = norm(t.topico).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ');
    let s = dice(String(t.topico).replace(/^[\d./\-\s]+/, ''), txt);
    if (x.length >= 6 && nt.includes(x)) s = Math.max(s, 0.9);
    if (pal.length) s = Math.max(s, (pal.filter((w) => nt.includes(w)).length / pal.length) * 0.8);
    if (s > bs) { best = t; bs = s; }
  }
  return bs >= 0.45 ? best : null;
}
// "08h - Português – Crase" -> {materia, assunto}
function parseItem(linha) {
  let s = linha.replace(/^\s*(?:[-•*·▪►✓✔☐☑]+|\d+\s*[.)º°-]|bloco\s*\d+\s*[:\-–—]?)\s*/i, '').replace(/^\s*\d{1,2}\s*[h:]\s*\d{0,2}\s*(?:min)?\s*(?:às?\s*\d{1,2}\s*[h:]\s*\d{0,2})?\s*[-–—:]?\s*/i, '').trim();
  if (!s) return null;
  let prefixo = '';
  const pr = s.match(/^(revis[aã]o\s*(?:\+|e)\s*quest[oõ]es|revis[aã]o|quest[oõ]es|exerc[ií]cios)\s*[:\-–—]\s*/i);
  if (pr) { prefixo = /quest|exerc/i.test(pr[1]) ? 'Revisão + questões: ' : 'Revisão: '; s = s.slice(pr[0].length).trim(); }
  const sep = s.match(/\s[-–—|]\s|:\s|\s\/\s/);
  let mat = s, ass = '';
  if (sep) { mat = s.slice(0, sep.index).trim(); ass = s.slice(sep.index + sep[0].length).trim(); }
  let materia = achaMateria(mat);
  if (!materia && !sep) { // "Português crase" sem separador: tenta o começo da linha
    for (const m of materias()) if (norm(s).startsWith(norm(m))) { materia = m; ass = s.slice(m.length).replace(/^[\s:,-]+/, ''); break; }
  }
  if (!materia && sep) { const m2 = achaMateria(ass); if (m2) { materia = m2; ass = mat; } }
  const tp = achaTopico(materia, ass || mat);
  if (!ass && materia && norm(s) !== norm(materia)) ass = s; // ex.: "Simulado de Trânsito (30 questões)"
  const base = tp ? tp.topico : ass;
  return { materia: materia || mat, assunto: base ? prefixo + base : prefixo.replace(/: $/, ''), topico_id: tp?.id || null, ligado: !!materia, original: linha.trim() };
}
// "Português, Constitucional e Administrativo" numa linha: vira um bloco por matéria
// (só divide quando TODOS os pedaços são matérias reconhecidas; "Português - crase, regência" fica inteiro)
function itensDe(p) {
  const um = parseItem(p);
  const pedacos = String(p).split(/\s*,\s*|\s+e\s+(?=\S)/).map((x) => x.trim()).filter(Boolean);
  if (pedacos.length >= 2) {
    const its = pedacos.map(parseItem);
    if (its.every((x) => x && x.ligado) && new Set(its.map((x) => x.materia)).size === its.length)
      return its.map((x, k) => (!x.topico_id && norm(x.assunto) === norm(pedacos[k]) ? { ...x, assunto: '' } : x));
  }
  return um ? [um] : [];
}
export function interpretarCronograma(texto, blocos) {
  const dias = Array.from({ length: 7 }, () => []); let atual = null; const soltos = [];
  for (const bruta of String(texto || '').split(/\r?\n/)) {
    const l = bruta.trim(); if (!l) continue;
    const m = l.match(DIA_RE);
    if (m) {
      atual = DIA_IDX[norm(m[1]).replace(/[^a-z]/g, '')];
      const resto = l.slice(m[0].length).trim();
      if (resto) resto.split(/\s*[;|]\s*|\s+\+\s+/).forEach((p) => dias[atual].push(...itensDe(p)));
      continue;
    }
    if (/^semana\b|^cronograma|^plano/i.test(l)) continue;
    for (const it of itensDe(l)) { if (atual == null) soltos.push(it); else dias[atual].push(it); }
  }
  // texto sem dias marcados: distribui de segunda a sexta
  if (soltos.length) { let d = 0; for (const it of soltos) { while (dias[d].length >= blocos && d < 4) d++; dias[d].push(it); } }
  return dias;
}

// Exemplo montado com as matérias e os assuntos do próprio edital do aluno
function exemploCola() {
  const ms = materias().slice(0, 5);
  if (!ms.length) return 'Segunda\nPortuguês - Crase\nDireito Constitucional - Remédios constitucionais\n\nTerça\nRevisão: Português - Crase';
  const ass = (m, k = 0) => {
    const ts = topicosValidos().filter((x) => x.materia === m), t = ts[k] || ts[0];
    if (!t) return 'assunto';
    let a = String(t.topico).replace(/^[\d./\-\s]+/, '').trim();
    const p = a.split(/;|: /)[0].trim(); if (p.length >= 8) a = p;
    return a.length > 55 ? a.slice(0, 55).replace(/\s+\S*$/, '') : a.replace(/[.,]$/, '');
  };
  const l = (m, k) => `${m} - ${ass(m, k)}`;
  const linhas = ['Segunda', l(ms[0]), ms[1] ? l(ms[1]) : '', ms[2] ? l(ms[2]) : '', '', 'Terça', ms[3] ? l(ms[3]) : l(ms[0], 1), `Revisão: ${l(ms[0])}`];
  if (ms[4] && ms[1]) linhas.push('', `Quarta: ${l(ms[4])}; ${l(ms[1], 1)}`);
  return linhas.filter((x, i, a) => x !== '' || a[i - 1] !== '').join('\n');
}

function colarCronograma(semana, depois) {
  const ini = inicioSemana(S.edital.data_inicio, semana);
  modal(`<h3>Colar cronograma · Semana ${semana} (${ddmm(ini)} a ${ddmm(addDias(ini, 6))})</h3>
    <details class="cguia" open><summary><b>📌 Como colar o texto (leia antes)</b></summary>
      <ol class="cpassos">
        <li><b>Escreva o dia sozinho na linha</b> (ou seguido de dois-pontos): <code>Segunda</code>, <code>Terça:</code>, <code>Qua</code>, <code>Sábado 08/11</code>.</li>
        <li><b>Uma matéria por linha</b>, no formato <code>Matéria - Assunto</code>. Pode separar com hífen, dois-pontos ou barra.</li>
        <li><b>Use o nome da matéria como está no seu edital.</b> Toque num nome abaixo para inserir na caixa:<div class="cmats">${materias().map((x) => `<button type="button" class="pill cmat">${esc(x)}</button>`).join('') || '<span class="muted">Cadastre o edital para ver as matérias.</span>'}</div></li>
        <li><b>Revisão ou questões?</b> Comece a linha com <code>Revisão:</code> ou <code>Questões:</code>.</li>
        <li>Horários e numeração (<code>08h -</code>, <code>1.</code>, <code>•</code>) podem ficar: o app ignora.</li>
      </ol>
      <div class="grid g2" style="gap:10px">
        <div><div class="mono up" style="font-size:11px">✅ Assim funciona</div><pre class="code cex" id="cex1" style="white-space:pre-wrap">${esc(exemploCola())}</pre>
          <button type="button" class="btn sec mini" id="cusar">Usar este exemplo</button></div>
        <div><div class="mono up" style="font-size:11px">❌ Evite</div><pre class="code cex" style="white-space:pre-wrap">Seg Trânsito infrações Port crase
(tudo numa linha, sem separar)

Português
Crase
(matéria e assunto em linhas separadas)

Estudar CTB e fazer questões
(sem dizer qual matéria vem primeiro)</pre></div>
      </div>
    </details>
    <textarea id="ctxt" style="min-height:200px;margin-top:10px" placeholder="Cole aqui o cronograma da semana, começando pelo dia (ex.: Segunda)"></textarea>
    <div class="muted" id="cvivo" style="font-size:13px;margin-top:4px"></div>
    <div class="row" style="margin-top:10px"><button class="btn" id="cler">Destrinchar no calendário</button><span class="muted" style="font-size:13px">Nada é salvo antes da conferência.</span></div>
    <div id="cprev" style="margin-top:14px"></div>`, {
    largo: true,
    onMount: (m, close) => {
      let dias = [];
      const desenha = () => {
        const total = dias.reduce((s, d) => s + d.length, 0);
        const out = m.querySelector('#cprev');
        if (!total) { out.innerHTML = '<p class="bad">Não encontrei matérias no texto. Siga o passo a passo acima: o dia numa linha e, abaixo, uma matéria por linha no formato Matéria - Assunto.</p>'; return; }
        out.innerHTML = `<div class="mono up">Conferência · ${total} bloco(s)</div>
          ${DIAS.map((d, i) => dias[i].length ? `<div style="margin:10px 0"><b>${d} ${ddmm(addDias(ini, i))}</b>${dias[i].map((it, k) => `<div class="check" style="align-items:flex-start"><button class="linkbtn" data-x="${i}-${k}" title="Tirar">✕</button><span><b>${esc(it.materia)}</b>${it.assunto ? ' — ' + esc(it.assunto) : ''} ${it.topico_id ? '<span class="pill verde" style="font-size:11px">ligado ao edital</span>' : it.ligado ? '<span class="pill" style="font-size:11px">matéria do edital · assunto livre</span>' : '<span class="pill" style="font-size:11px">texto livre</span>'}</span></div>`).join('')}</div>` : '').join('')}
          <button class="btn" id="csal" style="margin-top:8px">Salvar no calendário da semana ${semana}</button>`;
        out.querySelectorAll('[data-x]').forEach((b) => (b.onclick = () => { const [i, k] = b.dataset.x.split('-').map(Number); dias[i].splice(k, 1); desenha(); }));
        out.querySelector('#csal').onclick = async (ev) => {
          ev.target.disabled = true;
          const linhas = [];
          dias.forEach((its, i) => { let o = proxOrdem(semana, DIAS[i]); for (const it of its) linhas.push({ semana, dia: DIAS[i], ordem: o++, materia: it.materia, topico: it.assunto || it.materia, topico_id: it.topico_id }); });
          try { await salvar(linhas); toast(`Semana ${semana} montada com ${linhas.length} blocos.`); close(); depois(semana); }
          catch (e) { toast(e.message, 'erro'); ev.target.disabled = false; }
        };
      };
      const tx = m.querySelector('#ctxt');
      const vivo = () => {
        const v = tx.value.trim(), out = m.querySelector('#cvivo');
        if (!v) { out.textContent = ''; return; }
        const d = interpretarCronograma(v, blocosPorDia()), tot = d.reduce((a, x) => a + x.length, 0), nd = d.filter((x) => x.length).length;
        const livres = d.flat().filter((x) => !x.ligado).length;
        const temDia = v.split(/\r?\n/).some((l) => DIA_RE.test(l.trim()));
        out.innerHTML = `Encontrei <b>${tot}</b> bloco(s) em <b>${nd}</b> dia(s).` + (!temDia ? ' <span class="bad">Não achei o nome dos dias: os blocos serão espalhados de segunda a sexta.</span>' : '') + (livres ? ` <span class="bad">${livres} linha(s) com matéria não reconhecida: confira se o nome está igual ao do edital.</span>` : '');
      };
      let tmo; tx.oninput = () => { clearTimeout(tmo); tmo = setTimeout(vivo, 300); };
      m.querySelector('#cusar').onclick = () => { tx.value = m.querySelector('#cex1').textContent; vivo(); tx.focus(); };
      m.querySelectorAll('.cmat').forEach((b) => (b.onclick = () => {
        const p = tx.selectionStart ?? tx.value.length, ant = tx.value.slice(0, p), ins = (ant && !ant.endsWith('\n') ? '\n' : '') + b.textContent + ' - ';
        tx.value = ant + ins + tx.value.slice(p); tx.focus(); tx.selectionStart = tx.selectionEnd = p + ins.length; vivo();
      }));
      m.querySelector('#cler').onclick = () => { dias = interpretarCronograma(tx.value, blocosPorDia()); desenha(); m.querySelector('.cguia').open = false; };
    },
  });
}
