// Administrador · Matérias dos cursos: incluir ou excluir matérias de cada curso (vale para todos os alunos do curso).
import { S } from '../state.js';
import { db } from '../backend.js';
import { esc } from '../util.js';
import { toast } from '../ui.js';
import { CURSOS, CURSOS_APAGADOS, BANCAS, cursoInfo, materiasDoCurso } from '../cursos.js';
import { MATERIAS_TODAS, comConteudos } from '../leitura/index.js';
import { storage } from '../backend.js';
import { GALERIA, prepararFoto } from '../fundos.js';

export function materiasCursos(box) {
  let curso = CURSOS[0].id, rascunho = null;
  const ajusteDe = (id) => (S.cursosAjustes || []).find((x) => x.curso === id) || { curso: id, incluidas: [], excluidas: [] };
  const comecar = () => { const a = ajusteDe(curso); rascunho = { incluidas: [...(a.incluidas || [])], excluidas: [...(a.excluidas || [])] }; };
  const desenha = () => {
    const fundoAtual = ajusteDe(curso).fundo || '';
    const c = cursoInfo(curso), todas = comConteudos(MATERIAS_TODAS);
    const nomeDe = (id) => todas.find((m) => m.id === id)?.nome || id;
    const topicos = (id, it) => { const m = todas.find((x) => x.id === id); return m ? (it?.assuntos ? it.assuntos.length : m.assuntos.length) : 0; };
    const atual = materiasDoCurso(c, [{ curso, ...rascunho }]);
    const original = new Set(c.materias.map((it) => it.id));
    const excluidasDoEdital = c.materias.filter((it) => rascunho.excluidas.includes(it.id));
    const fora = todas.filter((m) => !atual.some((it) => it.id === m.id) && !excluidasDoEdital.some((it) => it.id === m.id));
    const salvo = JSON.stringify(rascunho) === JSON.stringify({ incluidas: ajusteDe(curso).incluidas || [], excluidas: ajusteDe(curso).excluidas || [] });
    box.innerHTML = `<div class="row"><h3 style="margin:0">Matérias dos cursos</h3><span class="sp"></span>
        <select id="mcCurso">${CURSOS.map((x) => `<option value="${x.id}" ${x.id === curso ? 'selected' : ''}>${esc(x.nome)}</option>`).join('')}</select></div>
      <p class="muted" style="font-size:13px">Inclua ou exclua matérias do curso. Vale para <b>todos os alunos</b> desse curso. Para tirar uma matéria de um aluno só, use “Conferir” na lista de alunos.</p>
      <div class="campo"><label>No curso (${atual.length})</label>
        ${atual.map((it) => `<div class="row mat-lin" style="border-top:1px solid var(--borda);padding:6px 0">
          <span style="flex:1"><b>${esc(nomeDe(it.id))}</b> <span class="muted" style="font-size:12px">${topicos(it.id, it)} tópicos${it.obs ? ' · ' + esc(it.obs) : ''}${original.has(it.id) ? '' : ' · <span class="pill">incluída por você</span>'}</span></span>
          <button type="button" class="btn mini sec" data-tira="${it.id}">Excluir</button></div>`).join('') || '<p class="muted">Nenhuma matéria.</p>'}</div>
      ${excluidasDoEdital.length ? `<div class="campo"><label>Excluídas do curso (${excluidasDoEdital.length})</label>
        ${excluidasDoEdital.map((it) => `<div class="row mat-lin off" style="border-top:1px solid var(--borda);padding:6px 0">
          <span style="flex:1"><b>${esc(nomeDe(it.id))}</b> <span class="pill" style="background:var(--vermelho);color:#fff">excluída</span></span>
          <button type="button" class="btn mini" data-volta="${it.id}">Incluir de volta</button></div>`).join('')}</div>` : ''}
      <div class="row" style="align-items:flex-end"><div class="campo" style="flex:1;min-width:220px;margin:0"><label>Incluir outra matéria do app</label>
        <select id="mcNova" style="width:100%"><option value="">— escolha —</option>${fora.map((m) => `<option value="${esc(m.id)}">${esc(m.nome)} (${m.assuntos.length} tópicos)</option>`).join('')}</select></div>
        <button class="btn sec" id="mcInc">Incluir</button></div>
      <div class="row" style="margin-top:12px"><span class="muted" style="font-size:13px">${salvo ? '' : 'Alterações ainda não confirmadas.'}</span><span class="sp"></span>
        <button class="btn sec" id="mcDesf" ${salvo ? 'disabled' : ''}>Desfazer</button><button class="btn verde" id="mcOk" ${salvo ? 'disabled' : ''}>Confirmar</button></div>
      <div class="fd-box"><div class="row"><h3 style="margin:0">Foto de fundo do curso</h3><span class="sp"></span><span class="muted" style="font-size:12.5px">Aparece no painel dos alunos de <b>${esc(c.curto)}</b>, no modo claro e no escuro.</span></div>
        <div class="fd-grade">
          <button type="button" class="fd-op ${!fundoAtual ? 'on' : ''}" data-fd=""><span class="fd-mini fd-auto">Automático</span><small>Foto padrão do tema</small></button>
          ${GALERIA.map((g) => `<button type="button" class="fd-op ${fundoAtual === 'galeria:' + g.id ? 'on' : ''}" data-fd="galeria:${g.id}"><span class="fd-mini" style="background-image:url('${g.arq}')"></span><small>${esc(g.nome)}</small></button>`).join('')}
          ${/^https:|^data:|^blob:/.test(fundoAtual) ? `<button type="button" class="fd-op on" data-fd="${esc(fundoAtual)}"><span class="fd-mini" style="background-image:url('${esc(fundoAtual)}')"></span><small>Foto enviada</small></button>` : ''}
        </div>
        <div class="row" style="margin-top:10px"><label class="btn sec" style="cursor:pointer">Enviar foto do computador<input type="file" id="fdArq" accept="image/jpeg,image/png,image/webp" hidden></label>
          <span class="muted" style="font-size:12.5px" id="fdInfo">Use foto <b>horizontal</b> com pelo menos <b>1920 px</b> de largura (de preferência de banco de imagens ou sua). Fotos pequenas ficam sem nitidez.</span></div>
      </div>`;
    const $ = (q) => box.querySelector(q);
    $('#mcCurso').onchange = (e) => { if (!salvo && !confirm('Há alterações não confirmadas neste curso. Trocar mesmo assim?')) { e.target.value = curso; return; } curso = e.target.value; comecar(); desenha(); };
    box.querySelectorAll('[data-tira]').forEach((b) => (b.onclick = () => {
      const id = b.dataset.tira;
      if (rascunho.incluidas.includes(id)) rascunho.incluidas = rascunho.incluidas.filter((x) => x !== id);
      else rascunho.excluidas.push(id);
      desenha();
    }));
    box.querySelectorAll('[data-volta]').forEach((b) => (b.onclick = () => { rascunho.excluidas = rascunho.excluidas.filter((x) => x !== b.dataset.volta); desenha(); }));
    $('#mcInc').onclick = () => { const id = $('#mcNova').value; if (!id) return toast('Escolha a matéria.', 'erro'); rascunho.excluidas = rascunho.excluidas.filter((x) => x !== id); if (!original.has(id)) rascunho.incluidas.push(id); desenha(); };
    $('#mcDesf').onclick = () => { comecar(); desenha(); };
    $('#mcOk').onclick = async (ev) => {
      ev.target.disabled = true;
      const reg = { curso, incluidas: rascunho.incluidas, excluidas: rascunho.excluidas, atualizado_em: new Date().toISOString() };
      try {
        await db.insert('cursos_ajustes', [reg], { upsert: true, onConflict: 'curso' });
        S.cursosAjustes = [...(S.cursosAjustes || []).filter((x) => x.curso !== curso), { ...ajusteDe(curso), ...reg }];
        toast(`Matérias de ${cursoInfo(curso).curto} atualizadas.`); desenha();
      } catch (e) { toast(e.message, 'erro'); ev.target.disabled = false; }
    };
    const salvaFundo = async (valor) => {
      try {
        await db.insert('cursos_ajustes', [{ curso, fundo: valor || null, atualizado_em: new Date().toISOString() }], { upsert: true, onConflict: 'curso' });
        const a = ajusteDe(curso);
        S.cursosAjustes = [...(S.cursosAjustes || []).filter((x) => x.curso !== curso), { ...a, curso, fundo: valor || null }];
        toast(`Foto de fundo de ${cursoInfo(curso).curto} salva.`); desenha();
      } catch (e) { toast(e.message, 'erro'); }
    };
    box.querySelectorAll('[data-fd]').forEach((b) => (b.onclick = () => salvaFundo(b.dataset.fd)));
    $('#fdArq').onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      const info = $('#fdInfo');
      try {
        info.textContent = 'Preparando a foto…';
        const { blob, largura } = await prepararFoto(f);
        if (largura < 1600 && !confirm(`A foto tem só ${largura} px de largura e pode ficar sem nitidez no fundo. Usar mesmo assim?`)) { info.textContent = 'Envio cancelado.'; return; }
        info.textContent = 'Enviando…';
        const url = await storage.upload('cursos', `fundo-${curso}-${Date.now()}.webp`, new File([blob], 'fundo.webp', { type: 'image/webp' }));
        await salvaFundo(url);
      } catch (err) { info.textContent = ''; toast(err.message, 'erro'); }
    };
  };
  comecar(); desenha();
}

// Administrador · Cursos: criar um curso novo e apagar (ou restaurar) cursos existentes.
const TEMAS = [['padrao', 'Neutro R.I.S.K.'], ['rodoviario', 'PRF (rodovia)'], ['federal', 'Polícia Federal'], ['civil', 'Polícia Civil'], ['pm', 'Polícia Militar'], ['bombeiro', 'Bombeiro Militar'], ['juridico', 'Tribunal / Jurídico']];
const slug = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
export function gerenciarCursos(box) {
  const desenha = () => {
    box.innerHTML = `<h3 style="margin-top:0">Cursos (${CURSOS.length})</h3>
      <div id="gcL">${CURSOS.map((c) => `<div class="row" style="border-top:1px solid var(--borda);padding:8px 0"><span style="flex:1"><b>${esc(c.nome)}</b><br><span class="muted" style="font-size:12.5px">${c.banca ? esc(BANCAS[c.banca]?.nome || c.banca) : 'banca a definir'}${c.extra ? ' · criado por você' : ''}</span></span><button class="btn sec mini" data-ap="${esc(c.id)}">Apagar</button></div>`).join('') || '<p class="muted">Nenhum curso.</p>'}</div>
      <div class="card" style="margin-top:14px"><h3 style="margin-top:0">Novo curso</h3>
        <div class="campo"><label>Nome completo</label><input id="gcN" style="width:100%" placeholder="Ex.: Banco do Brasil · Escriturário 2027"></div>
        <div class="row"><div class="campo" style="flex:1;min-width:160px"><label>Nome curto</label><input id="gcC" style="width:100%" placeholder="Ex.: BB 2027"></div>
          <div class="campo" style="flex:1;min-width:160px"><label>Banca</label><select id="gcB" style="width:100%"><option value="">A definir</option>${Object.entries(BANCAS).map(([k, v]) => `<option value="${k}">${esc(v.nome)}</option>`).join('')}</select></div>
          <div class="campo" style="flex:1;min-width:160px"><label>Visual</label><select id="gcT" style="width:100%">${TEMAS.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></div></div>
        <div class="campo"><label>Descrição (opcional)</label><input id="gcD" style="width:100%"></div>
        <div class="row"><span class="sp"></span><button class="btn verde" id="gcOk">Criar curso</button></div></div>
      ${CURSOS_APAGADOS.length ? `<h3>Cursos apagados</h3>${CURSOS_APAGADOS.map((c) => `<div class="row" style="border-top:1px solid var(--borda);padding:8px 0"><span style="flex:1">${esc(c.nome)}</span><button class="btn sec mini" data-rs="${esc(c.id)}">Restaurar</button></div>`).join('')}` : ''}`;
    box.querySelectorAll('[data-ap]').forEach((b) => (b.onclick = async () => {
      const c = cursoInfo(b.dataset.ap);
      if (!confirm(`Apagar o curso “${c.nome}”?\n\nAlunos desse curso ficam sem curso definido até você escolher outro para eles. As pastas de simulado do curso continuam salvas.`)) return;
      try {
        if (c.extra) await db.remove('cursos_extra', { id: 'eq.' + c.id });
        else { await db.insert('cursos_ajustes', [{ curso: c.id, removido: true, atualizado_em: new Date().toISOString() }], { upsert: true, onConflict: 'curso' }); S.cursosAjustes = [...(S.cursosAjustes || []).filter((x) => x.curso !== c.id), { ...((S.cursosAjustes || []).find((x) => x.curso === c.id) || { curso: c.id }), removido: true }]; CURSOS_APAGADOS.push(c); }
        CURSOS.splice(CURSOS.indexOf(c), 1); toast('Curso apagado.'); desenha();
      } catch (e) { toast(e.message, 'erro'); }
    }));
    box.querySelectorAll('[data-rs]').forEach((b) => (b.onclick = async () => {
      const i = CURSOS_APAGADOS.findIndex((x) => x.id === b.dataset.rs), c = CURSOS_APAGADOS[i];
      try {
        await db.update('cursos_ajustes', { curso: 'eq.' + c.id }, { removido: false });
        S.cursosAjustes = (S.cursosAjustes || []).map((x) => (x.curso === c.id ? { ...x, removido: false } : x));
        CURSOS_APAGADOS.splice(i, 1); CURSOS.push(c); toast('Curso restaurado.'); desenha();
      } catch (e) { toast(e.message, 'erro'); }
    }));
    box.querySelector('#gcOk').onclick = async (ev) => {
      const nome = box.querySelector('#gcN').value.trim(), curto = box.querySelector('#gcC').value.trim() || nome, id = slug(nome);
      if (!nome || !id) return toast('Escreva o nome do curso.', 'erro');
      if (CURSOS.some((c) => c.id === id)) return toast('Já existe um curso com esse nome.', 'erro');
      ev.target.disabled = true;
      const reg = { id, nome, curto, banca: box.querySelector('#gcB').value, tema: box.querySelector('#gcT').value, edital: box.querySelector('#gcD').value.trim() };
      try { await db.insert('cursos_extra', [reg]); CURSOS.push({ ...reg, materias: [], extra: true }); toast('Curso criado.'); desenha(); } catch (e) { toast(e.message, 'erro'); ev.target.disabled = false; }
    };
  };
  desenha();
}
