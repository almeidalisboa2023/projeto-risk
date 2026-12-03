// Revisões: pontos fracos, revisão espaçada e agendamento no calendário.
import { S, topicosValidos } from './state.js';
import { db } from './backend.js';
import { hoje, iso, addDias, parseISO, semanaDe, idxDia, DIAS, dataDaTarefa, ddmm, esc } from './util.js';
import { modal, toast } from './ui.js';

export const blocosPorDia = () => (Array.isArray(S.profile?.blocos) && S.profile.blocos.length) || 3;
export const dataTarefa = (t) => dataDaTarefa(S.edital.data_inicio, t.semana, t.dia);
export const posicaoDe = (d) => ({ semana: semanaDe(S.edital.data_inicio, d), dia: DIAS[idxDia(d)] });

// ---------- pontos fracos ----------
// Para cada tópico: acerto, volume de questões e dias sem contato. Gera uma nota de prioridade e o motivo.
export function sugestoes(limite = 8) {
  const h = hoje();
  const por = new Map();
  for (const l of S.logs) {
    if (!l.topico_id) continue;
    const a = por.get(l.topico_id) || { f: 0, a: 0, ult: null };
    a.f += l.feitas; a.a += l.acertos; if (!a.ult || l.data > a.ult) a.ult = l.data;
    por.set(l.topico_id, a);
  }
  const ultTarefa = new Map(); const futura = new Set();
  for (const t of S.tarefas) {
    if (!t.topico_id) continue;
    const d = iso(dataTarefa(t));
    if (t.concluido && (!ultTarefa.get(t.topico_id) || d > ultTarefa.get(t.topico_id))) ultTarefa.set(t.topico_id, d);
    if (!t.concluido && d >= iso(h) && /^revis/i.test(t.topico)) futura.add(t.topico_id);
  }
  const out = [];
  for (const tp of topicosValidos()) {
    const st = por.get(tp.id); const ut = ultTarefa.get(tp.id);
    const ultimo = [st?.ult, ut].filter(Boolean).sort().pop();
    if (!st && !tp.concluido && !ut) continue; // ainda não estudado: não é revisão
    const taxa = st && st.f ? Math.round((st.a / st.f) * 100) : null;
    const dias = ultimo ? Math.round((h - parseISO(ultimo)) / 864e5) : 999;
    let pts = 0; const mot = [];
    if (taxa != null && taxa < 70) { pts += (70 - taxa) * 1.5 + 10; mot.push(`${taxa}% de acerto`); }
    if (taxa != null && taxa >= 70 && taxa < 80 && st.f < 40) { pts += 6; mot.push(`${taxa}% em poucas questões`); }
    if (!st || st.f < 15) { pts += 12; mot.push(st ? `só ${st.f} questões feitas` : 'nenhuma questão registrada'); }
    if (dias >= 21) { pts += Math.min(30, dias - 14); mot.push(dias >= 999 ? 'sem data de estudo' : `não revisa há ${dias} dias`); }
    else if (dias >= 10) { pts += 6; mot.push(`${dias} dias sem ver`); }
    if (pts < 12 || futura.has(tp.id)) continue;
    out.push({ tp, taxa, feitas: st?.f || 0, dias, pts, motivo: mot.join(' · ') });
  }
  return out.sort((a, b) => b.pts - a.pts).slice(0, limite);
}

// ---------- agendar ----------
async function inserir(linhas) {
  const novas = await db.insert('tarefas', linhas.map((l) => ({ user_id: S.user.id, edital_id: S.edital.id, checklist: {}, concluido: false, ...l })));
  S.tarefas.push(...novas);
  S.tarefas.sort((a, b) => a.semana - b.semana || (a.ordem ?? 0) - (b.ordem ?? 0));
  return novas;
}
const proxOrdem = (semana, dia) => Math.max(-1, ...S.tarefas.filter((t) => t.semana === semana && t.dia === dia).map((t) => t.ordem ?? 0)) + 1;

export async function agendarRevisao(tp, data, origem = 'revisao') {
  const { semana, dia } = posicaoDe(data);
  if (semana < 1) throw new Error('Data anterior ao início do plano.');
  return inserir([{ semana, dia, ordem: proxOrdem(semana, dia), materia: tp.materia, topico: 'Revisão + questões: ' + tp.topico, topico_id: tp.id, origem }]);
}

export function escolherDia(tp, depois) {
  const h = hoje();
  const opc = Array.from({ length: 14 }, (_, i) => addDias(h, i + 1));
  const ocup = (d) => { const p = posicaoDe(d); return S.tarefas.filter((t) => t.semana === p.semana && t.dia === p.dia).length; };
  modal(`<h3>Agendar revisão</h3><p class="muted" style="font-size:14px">${esc(tp.materia)} — ${esc(tp.topico)}</p>
    <div class="campo"><label>Em qual dia?</label><select id="rd" style="width:100%">${opc.map((d) => `<option value="${iso(d)}">${DIAS[idxDia(d)]} ${ddmm(d)} · ${ocup(d)}/${blocosPorDia()} blocos</option>`).join('')}</select></div>
    <button class="btn" id="rok">Colocar no calendário</button>`, {
    onMount: (m, close) => (m.querySelector('#rok').onclick = async () => {
      try { await agendarRevisao(tp, parseISO(m.querySelector('#rd').value)); toast('Revisão agendada!'); close(); depois && depois(); } catch (e) { toast(e.message, 'erro'); }
    }),
  });
}

// ---------- regra das revisões: só no dia de revisão (sábado), no máximo 2 por dia, e um simulado ----------
export const MAX_REV_DIA = 2;
export const MIN_SIMULADO = 120;
export const TOPICO_SIMULADO = 'Simulado: questões de todas as matérias, no tempo de prova';
export const diaRevisao = () => { const r = S.edital?.plano?.revDia; return r === 6 ? 6 : 5; }; // sábado (5) por padrão; domingo se o aluno escolheu
export const ehRevisao = (t) => /^revis/i.test(t.topico || '') || /^revis/i.test(t.origem || '');
export const ehSimulado = (t) => /^simulado/i.test(t.topico || '') || t.origem === 'simulado';
const revisoesNoDia = (semana, dia, extra = []) => [...S.tarefas, ...extra].filter((t) => t.semana === semana && t.dia === dia && ehRevisao(t)).length;
// Primeiro dia de revisão, a partir da data, que ainda tem vaga (menos de 2 revisões)
export function diaRevisaoComVaga(desde, extra = []) {
  let d = new Date(desde); const alvo = diaRevisao();
  while (idxDia(d) !== alvo) d = addDias(d, 1);
  for (let k = 0; k < 104; k++, d = addDias(d, 7)) { const p = posicaoDe(d); if (p.semana >= 1 && revisoesNoDia(p.semana, p.dia, extra) < MAX_REV_DIA) return d; }
  return null;
}

// Revisão espaçada: ao finalizar um assunto, agenda revisões em ~1, ~7 e ~30 dias (se ligado no Perfil),
// sempre no dia de revisão (sábado) com vaga: nunca no meio da semana e no máximo 2 por sábado.
export async function revisoesEspacadas(tp) {
  if (S.profile.revisao_auto === false) return 0;
  const h = hoje(); const linhas = []; const usados = new Set();
  for (const n of [1, 7, 30]) {
    const d = diaRevisaoComVaga(addDias(h, n), linhas); if (!d) continue;
    const { semana, dia } = posicaoDe(d); const k = semana + '|' + dia;
    if (usados.has(k) || S.tarefas.some((t) => t.topico_id === tp.id && t.semana === semana && t.dia === dia)) continue;
    usados.add(k);
    linhas.push({ semana, dia, ordem: proxOrdem(semana, dia) + linhas.filter((l) => l.semana === semana && l.dia === dia).length, materia: tp.materia, topico: `Revisão: ${tp.topico}`, topico_id: tp.id, origem: 'revisao_' + n });
  }
  if (linhas.length) { await inserir(linhas); await garantirSimulados([...new Set(linhas.map((l) => l.semana))]); }
  return linhas.length;
}

// Coloca o bloco de simulado no dia de revisão das semanas indicadas (se ainda não houver)
export async function garantirSimulados(semanas) {
  const dia = DIAS[diaRevisao()]; const linhas = [];
  for (const semana of semanas) {
    if (semana < 1 || S.tarefas.some((t) => t.semana === semana && ehSimulado(t))) continue;
    linhas.push({ semana, dia, ordem: proxOrdem(semana, dia), materia: 'Simulado', topico: TOPICO_SIMULADO, topico_id: null, previsto: MIN_SIMULADO, origem: 'simulado' });
  }
  if (linhas.length) await inserir(linhas);
  return linhas.length;
}

// ---------- organizar as revisões que já estão no calendário ----------
// Revisões futuras fora do sábado vão para o sábado da mesma semana; cada sábado fica com no máximo 2
// (prioridade: revisão de 30 dias, de 7 dias, depois as de menor acerto); as que sobram são retiradas.
// Toda semana do plano, de agora em diante, ganha um bloco de simulado no sábado.
const PRIO = (t) => (/_30$/.test(t.origem || '') ? 0 : /_7$/.test(t.origem || '') ? 1 : /^revis/i.test(t.origem || '') && !/_1$/.test(t.origem || '') ? 2 : 3);
export function planoRevisoes() {
  const h = iso(hoje()); const alvo = DIAS[diaRevisao()];
  const tx = {}; for (const l of S.logs || []) { const a = tx[l.topico_id] || [0, 0]; a[0] += l.feitas; a[1] += l.acertos; tx[l.topico_id] = a; }
  const taxa = (t) => (tx[t.topico_id] && tx[t.topico_id][0] ? tx[t.topico_id][1] / tx[t.topico_id][0] : 0);
  // revisões não feitas (inclusive as atrasadas): as atrasadas vão para o próximo dia de revisão a partir de hoje
  const futuras = S.tarefas.filter((t) => !t.concluido && ehRevisao(t));
  let prox = hoje(); while (idxDia(prox) !== diaRevisao()) prox = addDias(prox, 1); const semProx = posicaoDe(prox).semana;
  const semanas = [...new Set(S.tarefas.filter((t) => iso(dataTarefa(t)) >= h || t.semana >= posicaoDe(hoje()).semana).map((t) => t.semana))].filter((s) => s >= 1).sort((a, b) => a - b);
  const semAlvo = (t) => Math.max(semProx, DIAS.indexOf(t.dia) > diaRevisao() ? t.semana + 1 : t.semana); // domingo vai para o sábado seguinte; atrasada vai para o próximo sábado
  for (const t of futuras) if (!semanas.includes(semAlvo(t))) semanas.push(semAlvo(t));
  semanas.sort((a, b) => a - b);
  const mover = [], tirar = [];
  for (const semana of semanas) {
    const cand = futuras.filter((t) => semAlvo(t) === semana);
    const feitasSab = S.tarefas.filter((t) => t.semana === semana && t.dia === alvo && t.concluido && ehRevisao(t)).length;
    const vagas = Math.max(0, MAX_REV_DIA - feitasSab);
    const vistos = new Set(); const fica = [];
    for (const t of cand.sort((a, b) => PRIO(a) - PRIO(b) || taxa(a) - taxa(b) || (a.dia === alvo ? -1 : 1))) {
      const k = t.topico_id || t.topico;
      if (fica.length < vagas && !vistos.has(k)) { vistos.add(k); fica.push(t); } else tirar.push(t);
    }
    for (const t of fica) if (t.dia !== alvo || t.semana !== semana) mover.push({ ...t, semanaNova: semana });
  }
  const simulados = semanas.filter((s) => !S.tarefas.some((t) => t.semana === s && ehSimulado(t)));
  return { mover, tirar, simulados, alvo };
}
export const revisoesForaDoLugar = () => { const p = planoRevisoes(); return p.mover.length + p.tirar.length; };

export function organizarRevisoes(depois) {
  const p = planoRevisoes();
  const lista = (xs) => xs.slice(0, 40).map((t) => `<div>${esc(t.dia)} · sem. ${t.semana} · ${esc(t.materia)} — ${esc((t.topico || '').slice(0, 70))}</div>`).join('') + (xs.length > 40 ? `<div class="muted">… e mais ${xs.length - 40}</div>` : '');
  modal(`<h3>Revisões só no ${p.alvo.toLowerCase()} + simulado</h3>
    <p class="muted" style="font-size:14px">Regra: nenhuma revisão no meio da semana, no máximo <b>${MAX_REV_DIA} revisões</b> por ${p.alvo.toLowerCase()} e um <b>simulado de ${MIN_SIMULADO / 60} horas</b> no ${p.alvo.toLowerCase()} de cada semana. Ficam as revisões de 30 e 7 dias e as dos assuntos com menor acerto. Blocos já concluídos não mudam. Os dias da semana ficam mais leves.</p>
    <div class="cr-nums"><div><b>${p.mover.length}</b><small>vão para o ${p.alvo.toLowerCase()}</small></div><div><b>${p.tirar.length}</b><small>saem do calendário</small></div><div><b>${p.simulados.length}</b><small>simulados novos</small></div></div>
    ${p.mover.length ? `<details style="margin-top:10px"><summary>Ver as que mudam de dia</summary><div class="lista-mov">${lista(p.mover)}</div></details>` : ''}
    ${p.tirar.length ? `<details style="margin-top:6px"><summary>Ver as que saem</summary><div class="lista-mov">${lista(p.tirar)}</div></details>` : ''}
    <button class="btn" id="orgOk" style="margin-top:12px" ${p.mover.length + p.tirar.length + p.simulados.length ? '' : 'disabled'}>Aplicar no calendário</button>`, {
    largo: true,
    onMount: (m, close) => (m.querySelector('#orgOk').onclick = async (ev) => {
      const b = ev.target; b.disabled = true;
      try {
        let k = 0; const tot = p.mover.length + p.tirar.length;
        for (const t of p.tirar) { await db.remove('tarefas', { id: 'eq.' + t.id }); S.tarefas = S.tarefas.filter((x) => x.id !== t.id); b.textContent = `Salvando ${++k}/${tot}…`; }
        for (const t of p.mover) {
          const ordem = proxOrdem(t.semanaNova, p.alvo);
          const [n] = await db.update('tarefas', { id: 'eq.' + t.id }, { semana: t.semanaNova, dia: p.alvo, ordem });
          const i = S.tarefas.findIndex((y) => y.id === t.id); if (i >= 0) S.tarefas[i] = n || { ...S.tarefas[i], semana: t.semanaNova, dia: p.alvo, ordem };
          b.textContent = `Salvando ${++k}/${tot}…`;
        }
        await garantirSimulados(p.simulados);
        S.tarefas.sort((a, c) => a.semana - c.semana || (a.ordem ?? 0) - (c.ordem ?? 0));
        toast('Pronto: revisões só no ' + p.alvo.toLowerCase() + ' e simulado na semana.'); close(); depois && depois();
      } catch (e) { toast(e.message, 'erro'); b.disabled = false; b.textContent = 'Aplicar no calendário'; }
    }),
  });
}
