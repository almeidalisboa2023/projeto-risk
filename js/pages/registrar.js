// Registrar questões: lança questões feitas fora do site (por matéria / assunto) e mostra o histórico.
import { S, topicosValidos, isAdmin } from '../state.js';
import { db } from '../backend.js';
import { esc, hoje, iso, parseISO, ddmm, pct, corPct } from '../util.js';
import { toast, modal } from '../ui.js';
import { fmtMin } from '../crono.js';
import { listaMaterias, nomePadrao, idCatalogo } from '../leitura/catalogo.js';

export async function render(el) {
  const ed = S.edital;
  if (!ed) { el.innerHTML = `<div class="card"><h2>Registrar questões</h2><p class="muted">Cadastre um edital primeiro (menu Edital).</p></div>`; return; }
  const val = topicosValidos();
  const topById = new Map(S.topicos.map((t) => [t.id, t]));
  const logs = S.logs.filter((l) => !l.edital_id || l.edital_id === ed.id).slice().sort((a, b) => String(b.data).localeCompare(String(a.data)));
  // Matérias do edital + (administrador) todas as disciplinas do app + as que você mesmo criou em "Nova matéria" (ficam salvas nos registros)
  const doEdital = [...new Set(val.map((t) => t.materia).filter(Boolean))];
  const chave = (m) => String(m).trim().toLowerCase();
  const vistas = new Set(doEdital.map(chave));
  if (isAdmin()) {
    try {
      const { visiveis } = await import('../leitura/index.js');
      for (const m of visiveis()) { const n = String(m.nome || '').trim(); if (n && !vistas.has(chave(n))) { vistas.add(chave(n)); doEdital.push(n); } }
    } catch { /* sem a lista completa: segue só com as matérias do edital */ }
  }
  const proprias = [];
  for (const l of logs) { const m = l.topico_id ? null : (l.materia || '').trim(); if (m && !vistas.has(chave(m))) { vistas.add(chave(m)); proprias.push(m); } }
  const materias = listaMaterias([...doEdital, ...proprias]);
  const feitas = logs.reduce((x, l) => x + (l.feitas || 0), 0), acertos = logs.reduce((x, l) => x + (l.acertos || 0), 0);
  const pTot = pct(acertos, feitas);
  const h = iso(hoje());
  const hojeL = logs.filter((l) => l.data === h);
  const fHoje = hojeL.reduce((x, l) => x + (l.feitas || 0), 0), aHoje = hojeL.reduce((x, l) => x + (l.acertos || 0), 0);
  const minTot = logs.reduce((x, l) => x + (l.minutos || 0), 0);
  const nomeMat = (l) => topById.get(l.topico_id)?.materia || l.materia || 'Outros';

  el.innerHTML = `
  <header class="pv-cab"><h1 class="pg-tit">Registrar questões</h1></header>
  <div class="g4">
    <div class="card"><div class="mono up">Questões hoje</div><div class="num">${fHoje}</div><div class="muted">${aHoje} acertos${fHoje ? ` · ${pct(aHoje, fHoje)}%` : ''}</div></div>
    <div class="card"><div class="mono up">Total de questões</div><div class="num">${feitas}</div><div class="muted">${acertos} acertos</div></div>
    <div class="card"><div class="mono up">Tempo nas questões</div><div class="num">${minTot ? fmtMin(minTot) : '—'}</div><div class="muted">${minTot && feitas ? `média de ${(minTot / feitas).toFixed(1).replace('.', ',')} min por questão` : 'informe o tempo ao registrar'}</div></div>
    <div class="card"><div class="mono up">Taxa de acerto</div><div class="num ${corPct(pTot)}">${pTot == null ? '—' : pTot + '%'}</div><div class="muted">no edital atual</div></div>
  </div>
  <div class="card" style="margin-top:16px">
    <h3 style="margin-top:0">Novo registro</h3>
    <div class="g2">
      <label>Matéria<select id="rqM"><option value="">Escolha a matéria…</option>${materias.map((m) => `<option>${esc(m)}</option>`).join('')}<option value="__nova__">＋ Nova matéria…</option></select>
        <input id="rqN" type="text" maxlength="60" placeholder="Digite o nome da nova matéria" list="rqNL" autocomplete="off" style="display:none;margin-top:6px"><datalist id="rqNL">${materias.map((m) => `<option value="${esc(m)}">`).join('')}</datalist></label>
      <label>Assunto (opcional)<select id="rqT"><option value="">— matéria inteira —</option></select></label>
    </div>
    <div class="g4" style="margin-top:8px;align-items:end">
      <label>Questões feitas<input id="rqF" type="number" min="1" inputmode="numeric"></label>
      <label>Acertos<input id="rqA" type="number" min="0" inputmode="numeric"></label>
      <label>Data<input id="rqD" type="date" value="${h}"></label>
      <label>Tempo gasto (opcional)<span class="rq-tempo"><input id="rqH" type="number" min="0" max="23" inputmode="numeric" placeholder="0"> h <input id="rqMin" type="number" min="0" max="59" inputmode="numeric" placeholder="0"> min</span></label>
      <div><div class="mono up">Aproveitamento</div><div class="num" id="rqP">—</div></div>
    </div>
    <div class="row" style="margin-top:10px"><button class="btn" id="rqS">Registrar</button></div>
  </div>
  <div class="card" style="margin-top:16px">
    <h3 style="margin-top:0">Histórico</h3>
    ${logs.length ? `<div style="overflow-x:auto"><table class="tab"><thead><tr><th>Data</th><th>Matéria / assunto</th><th>Questões</th><th>Acertos</th><th>%</th><th>Tempo</th><th></th></tr></thead><tbody>
      ${logs.slice(0, 200).map((l) => { const p = pct(l.acertos, l.feitas); const t = topById.get(l.topico_id); const d = parseISO(l.data); return `<tr><td>${d ? ddmm(d) + '/' + d.getFullYear() : ''}</td><td>${esc(nomeMat(l))}${t?.topico || l.assunto ? `<div class="muted">${esc(t?.topico || l.assunto)}</div>` : ''}</td><td>${l.feitas || 0}</td><td>${l.acertos || 0}</td><td class="${corPct(p)}">${p == null ? '—' : p + '%'}</td><td class="rq-t">${l.minutos ? fmtMin(l.minutos) : '<span class="muted">—</span>'}<button class="btn sec mini" data-tempo="${esc(l.id)}" title="Editar o tempo deste registro">Editar tempo</button></td><td><button class="btn sec mini" data-del="${esc(l.id)}" title="Excluir">✕</button></td></tr>`; }).join('')}
    </tbody></table></div>` : '<p class="muted">Nenhuma questão registrada ainda.</p>'}
  </div>`;

  const $ = (id) => el.querySelector('#' + id);
  // Assuntos: primeiro os do seu edital; depois TODOS os assuntos da matéria, em ordem de estudo
  const assuntosCatalogo = async (nome) => {
    const id = idCatalogo(nome); if (!id) return [];
    try { const { MATERIAS_TODAS } = await import('../leitura/index.js'); const m = MATERIAS_TODAS.find((x) => x.id === id);
      return (m?.assuntos || []).filter((a) => !/^(op2-|adm-ineditas)/.test(a.id) && !/simulado/i.test(a.titulo || '')).map((a) => a.titulo).filter(Boolean);
    } catch { return []; }
  };
  const preencheAssuntos = async (ts, nome) => {
    const sel = $('rqT'); sel.innerHTML = `<option value="">— matéria inteira —</option>` + ts.map((t) => `<option value="${esc(t.id)}">${esc(t.topico)}</option>`).join('');
    const cat = nome ? await assuntosCatalogo(nome) : [];
    if ($('rqM').value !== nome && nome) return; // trocou de matéria enquanto carregava
    const jaTem = new Set(ts.map((t) => chave(t.topico)));
    const extras = cat.filter((c) => !jaTem.has(chave(c)));
    if (extras.length) sel.innerHTML += `<optgroup label="Todos os assuntos da matéria (ordem de estudo)">${extras.map((c) => `<option value="c:${esc(c)}">${esc(c)}</option>`).join('')}</optgroup>`;
  };
  $('rqM').onchange = () => {
    const nova = $('rqM').value === '__nova__';
    $('rqN').style.display = nova ? '' : 'none';
    if (nova) $('rqN').focus();
    preencheAssuntos(nova ? [] : val.filter((t) => nomePadrao(t.materia) === $('rqM').value), nova ? '' : $('rqM').value);
  };
  // Nova matéria com o nome de uma que já existe: puxa os assuntos do edital
  $('rqN').oninput = () => {
    const ex = materias.find((m) => chave(m) === chave($('rqN').value.replace(/\s+/g, ' ')));
    preencheAssuntos(ex ? val.filter((t) => t.materia === ex) : []);
  };
  const atualizaP = () => {
    const f = Number($('rqF').value), a = Number($('rqA').value);
    const p = f > 0 && $('rqA').value !== '' ? pct(Math.min(a, f), f) : null;
    $('rqP').textContent = p == null ? '—' : p + '%';
    $('rqP').className = 'num ' + corPct(p);
  };
  $('rqF').oninput = atualizaP; $('rqA').oninput = atualizaP;
  $('rqS').onclick = async () => {
    let materia = $('rqM').value;
    if (materia === '__nova__') {
      materia = $('rqN').value.trim().replace(/\s+/g, ' ');
      if (!materia) return toast('Digite o nome da nova matéria.', 'erro');
      materia = materias.find((m) => chave(m) === chave(materia)) || materia; // reaproveita se já existir
    }
    const f = Number($('rqF').value), a = Number($('rqA').value), data = $('rqD').value || h;
    const minutos = (Number($('rqH').value) || 0) * 60 + (Number($('rqMin').value) || 0);
    if (minutos < 0 || minutos > 24 * 60) return toast('O tempo deve ficar entre 0 e 24 horas.', 'erro');
    if (!materia) return toast('Escolha a matéria.', 'erro');
    if (!(f > 0)) return toast('Informe quantas questões fez.', 'erro');
    if ($('rqA').value === '' || a < 0 || a > f) return toast('Acertos devem estar entre 0 e o total de questões.', 'erro');
    $('rqS').disabled = true;
    try {
      const [log] = await db.insert('question_logs', [{ user_id: S.user.id, edital_id: ed.id, topico_id: ($('rqT').value && !$('rqT').value.startsWith('c:')) ? $('rqT').value : null, ...($('rqT').value.startsWith('c:') ? { assunto: $('rqT').value.slice(2) } : {}), materia, data, feitas: f, acertos: a, origem: 'externa', ...(minutos ? { minutos } : {}) }]).catch((e) => { if (/assunto/.test(e.message)) throw new Error('Para salvar o assunto, rode a atualização 29 no Supabase (SQL Editor).'); if (minutos && /minutos/.test(e.message)) throw new Error('Para salvar o tempo, rode a atualização 25 no Supabase (SQL Editor).'); throw e; });
      S.logs.push(log);
      toast(`Registrado: ${a}/${f} (${pct(a, f)}%)`);
      render(el);
    } catch (e) { toast(e.message, 'erro'); $('rqS').disabled = false; }
  };
  // Editar o tempo de um registro já feito
  el.querySelectorAll('[data-tempo]').forEach((b) => (b.onclick = () => {
    const l = S.logs.find((x) => x.id === b.dataset.tempo); if (!l) return;
    const m0 = l.minutos || 0;
    modal(`<h3 style="margin-top:0">Editar o tempo do registro</h3>
      <p class="muted" style="margin-top:0">${esc(nomeMat(l))} · ${l.feitas || 0} questões · ${esc(ddmm(parseISO(l.data)) || '')}</p>
      <label>Tempo gasto<span class="rq-tempo"><input id="etH" type="number" min="0" max="23" inputmode="numeric" value="${Math.floor(m0 / 60)}"> h <input id="etM" type="number" min="0" max="59" inputmode="numeric" value="${m0 % 60}"> min</span></label>
      <p class="muted" id="etMed" style="font-size:13px"></p>
      <div class="row" style="margin-top:12px"><button class="btn" id="etS">Salvar tempo</button><button class="btn sec" id="etZ">Remover tempo</button></div>`, { onMount: (m, fecha) => {
      const tot = () => (Number(m.querySelector('#etH').value) || 0) * 60 + (Number(m.querySelector('#etM').value) || 0);
      const med = () => { const t = tot(); m.querySelector('#etMed').textContent = t && l.feitas ? `Média: ${(t / l.feitas).toFixed(1).replace('.', ',')} min por questão.` : ''; };
      m.querySelectorAll('input').forEach((i) => (i.oninput = med)); med();
      const salva = async (v) => {
        if (v < 0 || v > 24 * 60 || (Number(m.querySelector('#etM').value) || 0) > 59) return toast('Informe horas (0 a 23) e minutos (0 a 59).', 'erro');
        try {
          await db.update('question_logs', { id: 'eq.' + l.id }, { minutos: v || null });
          l.minutos = v || null; fecha(); toast(v ? `Tempo salvo: ${fmtMin(v)}.` : 'Tempo removido.'); render(el);
        } catch (e) { toast(/minutos/.test(e.message) ? 'Para salvar o tempo, rode a atualização 25 no Supabase (SQL Editor).' : e.message, 'erro'); }
      };
      m.querySelector('#etS').onclick = () => salva(tot());
      m.querySelector('#etZ').onclick = () => salva(0);
    } });
  }));
  el.querySelectorAll('[data-del]').forEach((b) => (b.onclick = async () => {
    if (!confirm('Excluir este registro?')) return;
    try { await db.remove('question_logs', { id: 'eq.' + b.dataset.del }); S.logs = S.logs.filter((l) => l.id !== b.dataset.del); render(el); } catch (e) { toast(e.message, 'erro'); }
  }));
}
