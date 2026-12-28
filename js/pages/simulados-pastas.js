// Simulados em pastas: o administrador cria pastas com capa e envia PDFs (sem limite); o aluno só abre ou baixa.
import { S, isAdmin } from '../state.js';
import { db, storage } from '../backend.js';
import { esc } from '../util.js';
import { toast, loading } from '../ui.js';
import { carregaPdfJs } from '../pdf-questoes.js';
import { CURSOS } from '../cursos.js';
const cursoInfo = (id) => CUR.find((c) => c.id === id) || null;

const B = 'simulados';
const tam = (b) => (b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');
const seguro = (n) => String(n).replace(/[^\w.-]/g, '_');
let CUR = [], CAR = []; // cursos (fixos + criados) e cargos carregados
const urls = new Map(); // capas já baixadas (caminho -> blob URL)

// Reduz a imagem de capa (máx. 900 px) antes de enviar
async function reduzir(file) {
  const img = await new Promise((ok, er) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => er(new Error('Imagem inválida.')); i.src = URL.createObjectURL(file); });
  const k = Math.min(1, 900 / Math.max(img.width, img.height));
  const cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
  cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
  return new Promise((ok) => cv.toBlob((b) => ok(new File([b], 'capa.jpg', { type: 'image/jpeg' })), 'image/jpeg', 0.85));
}
async function capaUrl(c) {
  if (!c) return '';
  if (urls.has(c)) return urls.get(c);
  try { const u = URL.createObjectURL(new Blob([await storage.download(B, c)], { type: 'image/jpeg' })); urls.set(c, u); return u; } catch { return ''; }
}

export async function render(el, q) {
  el.innerHTML = loading();
  let pastas = [], arqs = [];
  try {
    [pastas, arqs] = await Promise.all([db.select('sim_pastas', { order: 'ordem.asc,created_at.asc' }), db.select('sim_arquivos', { order: 'ordem.asc,created_at.asc' })]);
    const extra = await Promise.all([db.select('sim_cursos', { order: 'ordem.asc,created_at.asc' }).catch(() => []), db.select('sim_cargos', { order: 'ordem.asc,created_at.asc' }).catch(() => [])]);
    CUR = [...CURSOS.map((c) => ({ id: c.id, nome: c.nome, curto: c.curto })), ...extra[0].map((c) => ({ id: 'x:' + c.id, nome: c.nome, curto: c.nome }))]; CAR = extra[1];
  } catch (e) { el.innerHTML = `<div class="card"><p><b>Simulados ainda não foi ativado no banco de dados.</b></p><p class="muted">${isAdmin() ? 'Rode o arquivo supabase/atualizacao-26.sql no Supabase (SQL Editor > New query > Run) e recarregue a página.' : 'Avise o administrador.'}</p><p class="muted" style="font-size:12px">${esc(e.message)}</p></div>`; return; }
  const pid = q?.get('p'), aid = q?.get('ver');
  const pasta = pastas.find((x) => x.id === pid);
  if (aid) { const a = arqs.find((x) => x.id === aid); if (a) return leitor(el, a, pastas.find((x) => x.id === a.pasta_id)); }
  if (pasta) return dentro(el, pasta, arqs.filter((x) => x.pasta_id === pasta.id), CAR.filter((c) => c.pasta_id === pasta.id), q.get('c') || '');
  return lista(el, pastas, arqs);
}

// ---------- Pastas ----------
async function lista(el, pastas0, arqs, filtro = '') {
  const adm = isAdmin();
  const comPastas = CUR.filter((c) => pastas0.some((p) => p.curso === c.id)); // o filtro só lista cursos que têm pasta
  const pastas = pastas0.filter((p) => !filtro || p.curso === filtro); // todos os alunos veem todas as pastas; o curso só organiza
  el.innerHTML = `<div class="row"><h1 style="margin:0">Simulados</h1><span class="sp"></span>${adm ? '<button class="btn mini" id="spNova">+ Nova pasta</button>' : ''}</div>
    ${comPastas.length > 1 ? `<div class="row" style="margin-top:10px"><select id="spFil"><option value="">Todos os cursos</option>${comPastas.map((c) => `<option value="${c.id}" ${c.id === filtro ? 'selected' : ''}>${esc(c.curto)}</option>`).join('')}</select></div>` : ''}
    <div id="spForm"></div>
    ${pastas.length ? `<div class="sp-grade">${pastas.map((p) => `<div class="sp-pasta"><a class="sp-capa" href="#/simulados?p=${p.id}" data-capa="${esc(p.capa || '')}"><span class="sp-ini">${esc(p.nome.slice(0, 2).toUpperCase())}</span></a>
      <div class="sp-info"><a href="#/simulados?p=${p.id}"><b>${esc(p.nome)}</b></a><small>${p.curso ? esc(cursoInfo(p.curso)?.curto || p.curso) + ' · ' : ''}${arqs.filter((x) => x.pasta_id === p.id).length} simulado(s)${CAR.filter((c) => c.pasta_id === p.id).length ? ' · ' + CAR.filter((c) => c.pasta_id === p.id).length + ' cargo(s)' : ''}</small>
      ${adm ? `<div class="row" style="gap:6px;margin-top:8px"><button class="btn sec mini" data-ed="${p.id}">Editar</button><button class="btn sec mini" data-rm="${p.id}">Excluir</button></div>` : ''}</div></div>`).join('')}</div>`
      : `<div class="card"><p class="muted" style="margin:0">${adm ? 'Nenhuma pasta ainda. Clique em “Nova pasta” para criar a primeira.' : 'Os simulados aparecem aqui assim que forem disponibilizados.'}</p></div>`}`;
  el.querySelectorAll('[data-capa]').forEach(async (a) => { const u = await capaUrl(a.dataset.capa); if (u) { a.style.backgroundImage = `url(${u})`; a.classList.add('tem'); } });
  const fl = el.querySelector('#spFil'); if (fl) fl.onchange = (e) => lista(el, pastas0, arqs, e.target.value);
  if (!adm) return;
  el.querySelector('#spNova').onclick = () => { formPasta(el, null, () => render(el), filtro); el.querySelector('#spForm').scrollIntoView({ behavior: 'smooth' }); };
  el.querySelectorAll('[data-ed]').forEach((b) => (b.onclick = () => { formPasta(el, pastas.find((x) => x.id === b.dataset.ed), () => render(el)); el.querySelector('#spForm').scrollIntoView({ behavior: 'smooth' }); }));
  el.querySelectorAll('[data-rm]').forEach((b) => (b.onclick = async () => {
    const p = pastas.find((x) => x.id === b.dataset.rm), fs = arqs.filter((x) => x.pasta_id === p.id);
    if (!confirm(`Excluir a pasta “${p.nome}” e ${fs.length} simulado(s) dentro dela? Não dá para desfazer.`)) return;
    try { await db.remove('sim_pastas', { id: 'eq.' + p.id }); [p.capa, ...fs.map((f) => f.arquivo)].filter(Boolean).forEach((c) => storage.remove(B, c).catch(() => {})); toast('Pasta excluída.'); render(el); } catch (e) { toast(e.message, 'erro'); }
  }));
}

function formPasta(el, p, volta, cursoIni = '') {
  const box = el.querySelector('#spForm');
  box.innerHTML = `<div class="card" style="margin-top:12px"><h3 style="margin-top:0">${p ? 'Editar pasta' : 'Nova pasta'}</h3>
    <div class="campo"><label>Curso</label><select id="spCur" style="width:100%"><option value="">Escolha o curso…</option>${CUR.map((c) => `<option value="${c.id}" ${(p?.curso || cursoIni) === c.id ? 'selected' : ''}>${esc(c.nome)}</option>`).join('')}<option value="__novo">+ Novo curso…</option></select>
      <div id="spNC" style="display:none;margin-top:8px"><input id="spNCn" style="width:100%" placeholder="Nome do novo curso. Ex.: PM MG · Soldado"><div class="row" style="margin-top:8px"><span class="sp"></span><button class="btn sec mini" id="spNCx" type="button">Cancelar</button><button class="btn mini" id="spNCok" type="button">Adicionar curso</button></div></div></div>
    <div class="campo"><label>Nome da pasta</label><input id="spN" style="width:100%" value="${esc(p?.nome || '')}" placeholder="Ex.: Polícia Civil MG"></div>
    <div class="campo"><label>Imagem de capa ${p?.capa ? '(deixe em branco para manter a atual)' : ''}</label><input type="file" id="spC" accept="image/*"></div>
    <div class="row"><span class="sp"></span><button class="btn sec" id="spX">Cancelar</button><button class="btn verde" id="spOk">${p ? 'Salvar' : 'Criar pasta'}</button></div></div>`;
  box.querySelector('#spX').onclick = () => (box.innerHTML = '');
  const sel = box.querySelector('#spCur'), nc = box.querySelector('#spNC'); let ant = sel.value;
  sel.onchange = () => { if (sel.value === '__novo') { nc.style.display = ''; box.querySelector('#spNCn').focus(); } else { nc.style.display = 'none'; ant = sel.value; } };
  box.querySelector('#spNCx').onclick = () => { nc.style.display = 'none'; sel.value = ant; };
  box.querySelector('#spNCok').onclick = async (ev) => {
    const n = box.querySelector('#spNCn').value.trim();
    if (!n) return toast('Escreva o nome do curso.', 'erro');
    const ja = CUR.find((c) => c.nome.toLowerCase() === n.toLowerCase());
    if (ja) { sel.value = ja.id; ant = ja.id; nc.style.display = 'none'; return toast('Esse curso já está na lista.'); }
    ev.target.disabled = true;
    try {
      const id = crypto.randomUUID();
      await db.insert('sim_cursos', [{ id, nome: n, ordem: Date.now() }]);
      const c = { id: 'x:' + id, nome: n, curto: n }; CUR.push(c);
      const o = new Option(n, c.id); sel.insertBefore(o, sel.querySelector('[value="__novo"]')); sel.value = c.id; ant = c.id;
      nc.style.display = 'none'; box.querySelector('#spNCn').value = ''; toast('Curso adicionado à lista.');
    } catch (e) { toast(/sim_cursos|schema cache|does not exist/i.test(e.message) ? 'Rode antes o arquivo supabase/atualizacao-30.sql no Supabase.' : e.message, 'erro'); }
    ev.target.disabled = false;
  };
  box.querySelector('#spOk').onclick = async (ev) => {
    const nome = box.querySelector('#spN').value.trim(), f = box.querySelector('#spC').files[0];
    const curso = box.querySelector('#spCur').value;
    if (!curso || curso === '__novo') return toast('Escolha o curso da pasta (ou adicione um novo curso).', 'erro');
    if (!nome) return toast('Escreva o nome da pasta.', 'erro');
    ev.target.disabled = true; ev.target.textContent = 'Salvando…';
    try {
      let capa = p?.capa || null;
      if (f) { const novo = `capas/${Date.now()}.jpg`; await storage.upload(B, novo, await reduzir(f)); if (capa) storage.remove(B, capa).catch(() => {}); capa = novo; }
      if (p) await db.update('sim_pastas', { id: 'eq.' + p.id }, { nome, capa, curso }); else await db.insert('sim_pastas', [{ nome, capa, curso, ordem: Date.now() }]);
      toast('Salvo.'); volta();
    } catch (e) { toast(e.message, 'erro'); ev.target.disabled = false; ev.target.textContent = p ? 'Salvar' : 'Criar pasta'; }
  };
}

// ---------- Dentro de uma pasta ----------
// Pasta com cargos: o aluno vê a divisão por cargo e entra no cargo dele. Pasta sem cargos: lista direta.
function dentro(el, pasta, arqs, cargos, cid) {
  const adm = isAdmin();
  const cargo = cid === 'geral' ? { id: 'geral', nome: 'Geral (todos os cargos)' } : cargos.find((c) => c.id === cid) || null;
  const geral = arqs.filter((a) => !a.cargo_id);
  const doCargo = (id) => arqs.filter((a) => a.cargo_id === id);
  const volta = () => render(el, new URLSearchParams('p=' + pasta.id + (cargo ? '&c=' + cargo.id : '')));
  const vis = cargo ? (cargo.id === 'geral' ? geral : doCargo(cargo.id)) : cargos.length ? [] : arqs;
  const grade = !cargo && cargos.length;
  const cardCargo = (c, n) => `<div class="sp-pasta"><a class="sp-capa" href="#/simulados?p=${pasta.id}&c=${c.id}"><span class="sp-ini">${esc(c.nome.slice(0, 2).toUpperCase())}</span></a>
    <div class="sp-info"><a href="#/simulados?p=${pasta.id}&c=${c.id}"><b>${esc(c.nome)}</b></a><small>${n} simulado(s)</small>
    ${adm && c.id !== 'geral' ? `<div class="row" style="gap:6px;margin-top:8px"><button class="btn sec mini" data-ce="${c.id}">Renomear</button><button class="btn sec mini" data-cr="${c.id}">Excluir</button></div>` : ''}</div></div>`;
  el.innerHTML = `<div class="row"><a class="btn sec mini" href="${cargo ? '#/simulados?p=' + pasta.id : '#/simulados'}">‹ ${cargo ? esc(pasta.nome) : 'Pastas'}</a></div>
    <h1 style="margin:10px 0 4px">${esc(cargo ? cargo.nome : pasta.nome)}</h1>
    <p class="muted" style="margin:0 0 12px">${cargo ? esc(pasta.nome) + ' · ' : ''}${grade ? cargos.length + ' cargo(s)' : vis.length + ' simulado(s)'}</p>
    ${adm && !cargo ? `<div class="row" style="margin-bottom:10px"><button class="btn sec mini" id="spCg">${cargos.length ? '+ Novo cargo' : '+ Dividir por cargos'}</button><span class="muted" style="font-size:12px">${cargos.length ? '' : 'Use quando o curso tiver material para mais de um cargo.'}</span></div>` : ''}
    ${adm ? `<div class="card"><h3 style="margin-top:0">Adicionar simulados (PDF)</h3>
      ${cargos.length ? `<div class="campo"><label>Cargo</label><select id="spCgS" style="width:100%"><option value="geral" ${cargo?.id === 'geral' || !cargo ? 'selected' : ''}>Geral (todos os cargos)</option>${cargos.map((c) => `<option value="${c.id}" ${cargo?.id === c.id ? 'selected' : ''}>${esc(c.nome)}</option>`).join('')}</select></div>` : ''}
      <label class="btn sec" style="margin:0">Escolher PDFs<input type="file" id="spF" accept="application/pdf,.pdf" multiple hidden></label> <span class="muted" id="spQ" style="font-size:13px"></span>
      <div id="spNomes"></div><div class="row" style="margin-top:8px"><span class="sp"></span><button class="btn verde" id="spEnv" style="display:none">Enviar</button></div></div>` : ''}
    ${grade ? `<div class="sp-grade" style="margin-top:0">${cargos.map((c) => cardCargo(c, doCargo(c.id).length)).join('')}${geral.length ? cardCargo({ id: 'geral', nome: 'Geral (todos os cargos)' }, geral.length) : ''}</div>` : `<div id="spL">${vis.map((a) => `<div class="sp-arq card" data-id="${a.id}"><div class="sp-an"><b>${esc(a.nome)}</b>${adm && a.tamanho ? `<small class="muted">${tam(a.tamanho)}</small>` : ''}</div>
      <div class="row" style="gap:6px;flex-wrap:wrap"><a class="btn mini" href="#/simulados?ver=${a.id}">Abrir</a><button class="btn sec mini" data-bx="${a.id}">Baixar</button>
      ${adm ? `<button class="btn sec mini" data-ed="${a.id}">Editar</button><button class="btn sec mini" data-rm="${a.id}">Excluir</button>` : ''}</div></div>`).join('') || `<p class="muted">${adm ? 'Nenhum simulado aqui ainda.' : 'Ainda não há simulados aqui.'}</p>`}</div>`}`;
  el.querySelectorAll('[data-bx]').forEach((b) => (b.onclick = () => baixar(b, arqs.find((x) => x.id === b.dataset.bx))));
  if (!adm) return;
  const erroSql = (e) => toast(/sim_cargos|cargo_id|schema cache|does not exist/i.test(e.message) ? 'Rode antes o arquivo supabase/atualizacao-30.sql no Supabase.' : e.message, 'erro');
  const bc = el.querySelector('#spCg');
  if (bc) bc.onclick = async () => {
    const n = (prompt(cargos.length ? 'Nome do novo cargo:' : 'Nome do primeiro cargo (ex.: Investigador). Depois você adiciona os outros:') || '').trim(); if (!n) return;
    try { await db.insert('sim_cargos', [{ pasta_id: pasta.id, nome: n, ordem: Date.now() }]); if (!cargos.length && arqs.length) toast('Os simulados que já estavam na pasta ficaram em “Geral”.'); else toast('Cargo criado.'); volta(); } catch (e) { erroSql(e); }
  };
  el.querySelectorAll('[data-ce]').forEach((b) => (b.onclick = async () => {
    const c = cargos.find((x) => x.id === b.dataset.ce), n = (prompt('Novo nome do cargo:', c.nome) || '').trim(); if (!n) return;
    try { await db.update('sim_cargos', { id: 'eq.' + c.id }, { nome: n }); toast('Salvo.'); volta(); } catch (e) { erroSql(e); }
  }));
  el.querySelectorAll('[data-cr]').forEach((b) => (b.onclick = async () => {
    const c = cargos.find((x) => x.id === b.dataset.cr), n = doCargo(c.id).length;
    if (!confirm(`Excluir o cargo “${c.nome}”?${n ? ` Os ${n} simulado(s) dele não serão apagados: vão para “Geral”.` : ''}`)) return;
    try { await db.remove('sim_cargos', { id: 'eq.' + c.id }); toast('Cargo excluído.'); volta(); } catch (e) { erroSql(e); }
  }));
  let escolhidos = [];
  const f = el.querySelector('#spF'), nomes = el.querySelector('#spNomes'), env = el.querySelector('#spEnv');
  f.onchange = () => {
    escolhidos = [...f.files].filter((x) => { if (x.size > 50 * 1024 * 1024) { toast(`“${x.name}” passa de 50 MB e foi ignorado.`, 'erro'); return false; } return true; });
    el.querySelector('#spQ').textContent = escolhidos.length ? `${escolhidos.length} arquivo(s)` : '';
    nomes.innerHTML = escolhidos.map((x, i) => `<div class="campo" style="margin-top:8px"><label>Nome do simulado ${escolhidos.length > 1 ? i + 1 : ''}</label><input class="spNm" data-i="${i}" style="width:100%" value="${esc(x.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' '))}"></div>`).join('');
    env.style.display = escolhidos.length ? '' : 'none';
  };
  env.onclick = async () => {
    const nm = [...el.querySelectorAll('.spNm')].map((i) => i.value.trim());
    if (nm.some((x) => !x)) return toast('Dê um nome a cada simulado.', 'erro');
    const cs = el.querySelector('#spCgS'), cg = cs && cs.value !== 'geral' ? cs.value : null;
    env.disabled = true;
    try {
      for (let i = 0; i < escolhidos.length; i++) {
        env.textContent = `Enviando ${i + 1} de ${escolhidos.length}…`;
        const caminho = `pdf/${Date.now()}-${i}-${seguro(escolhidos[i].name)}`;
        await storage.upload(B, caminho, escolhidos[i]);
        await db.insert('sim_arquivos', [{ pasta_id: pasta.id, nome: nm[i], arquivo: caminho, tamanho: escolhidos[i].size, ordem: Date.now() + i, ...(cs ? { cargo_id: cg } : {}) }]);
      }
      toast('Enviado!'); render(el, new URLSearchParams('p=' + pasta.id + (cs && cg ? '&c=' + cg : cs ? '&c=geral' : '')));
    } catch (e) { toast(e.message, 'erro'); env.disabled = false; env.textContent = 'Enviar'; }
  };
  el.querySelectorAll('[data-ed]').forEach((b) => (b.onclick = async () => {
    const a = arqs.find((x) => x.id === b.dataset.ed), n = prompt('Novo nome do simulado:', a.nome);
    if (n === null || !n.trim()) return;
    try { await db.update('sim_arquivos', { id: 'eq.' + a.id }, { nome: n.trim() }); toast('Salvo.'); volta(); } catch (e) { toast(e.message, 'erro'); }
  }));
  el.querySelectorAll('[data-rm]').forEach((b) => (b.onclick = async () => {
    const a = arqs.find((x) => x.id === b.dataset.rm);
    if (!confirm(`Excluir “${a.nome}”? O PDF também é apagado.`)) return;
    try { await db.remove('sim_arquivos', { id: 'eq.' + a.id }); storage.remove(B, a.arquivo).catch(() => {}); toast('Excluído.'); volta(); } catch (e) { toast(e.message, 'erro'); }
  }));
}

async function baixar(btn, a) {
  const t = btn.textContent; btn.disabled = true; btn.textContent = 'Baixando…';
  try {
    const dados = await storage.download(B, a.arquivo);
    // O PDF sai com o nome completo do aluno no cabeçalho de todas as páginas
    // O administrador baixa o PDF original, sem nome nem qualquer identificação
    let blob;
    if (isAdmin()) blob = new Blob([dados], { type: 'application/pdf' });
    else {
      const { carimbarPdf } = await import('../pdf-carimbo.js');
      const nome = S.profile?.nome || S.user?.email || '';
      blob = await carimbarPdf(dados, nome, (n, tot) => { btn.textContent = `Preparando ${n}/${tot}`; });
    }
    const url = URL.createObjectURL(blob), lk = document.createElement('a');
    lk.href = url; lk.download = a.nome.replace(/[\\/:*?"<>|]+/g, ' ').trim() + '.pdf';
    document.body.appendChild(lk); lk.click(); lk.remove(); setTimeout(() => URL.revokeObjectURL(url), 8000);
  } catch (e) { toast(e.message, 'erro'); }
  btn.disabled = false; btn.textContent = t;
}

// ---------- Leitor (páginas desenhadas dentro do app) ----------
async function leitor(el, a, pasta) {
  el.innerHTML = `<div class="row"><a class="btn sec mini" href="#/simulados?p=${a.pasta_id}${a.cargo_id ? '&c=' + a.cargo_id : CAR.some((c) => c.pasta_id === a.pasta_id) ? '&c=geral' : ''}">‹ ${esc(pasta?.nome || 'Simulados')}</a><span class="sp"></span>
    <button class="btn sec mini" id="lzMenos">−</button><span class="muted" id="lzZoom" style="font-size:13px;min-width:44px;text-align:center"></span><button class="btn sec mini" id="lzMais">+</button></div>
    ${isAdmin() ? '' : `<div class="sp-nome-print">${esc(S.profile?.nome || S.user?.email || '')}</div>`}
    <h1 style="margin:10px 0 4px">${esc(a.nome)}</h1>
    <div class="row" style="gap:6px;margin:4px 0"><button class="btn sec mini" id="lzBx">Baixar PDF</button></div>
    <p class="muted" style="margin:0 0 10px;font-size:13px" id="lzPag">Carregando…</p><div class="ap-leitor" id="lz"></div>`;
  el.querySelector('#lzBx').onclick = (e) => baixar(e.currentTarget, a);
  const caixa = el.querySelector('#lz'); let doc;
  try { const [L, dados] = await Promise.all([carregaPdfJs(), storage.download(B, a.arquivo)]); doc = await L.getDocument({ data: new Uint8Array(dados) }).promise; }
  catch (e) { caixa.innerHTML = `<div class="card"><p>Não foi possível abrir o simulado. ${esc(e.message)}</p></div>`; el.querySelector('#lzPag').textContent = ''; return; }
  let zoom = 1; const marca = isAdmin() ? '' : S.user?.email || '';
  const pags = Array.from({ length: doc.numPages }, (_, i) => { const d = document.createElement('div'); d.className = 'ap-pag'; d.dataset.n = i + 1; d.innerHTML = `<span class="muted">Página ${i + 1}</span>`; caixa.appendChild(d); return d; });
  const feitas = new Map();
  const desenha = async (d) => {
    const n = Number(d.dataset.n); if (feitas.get(n) === zoom) return; feitas.set(n, zoom);
    const pg = await doc.getPage(n), base = pg.getViewport({ scale: 1 }), dpr = Math.min(2, window.devicePixelRatio || 1);
    const larg = Math.min(Math.max(280, (caixa.clientWidth || 800) - 26), 1000) * zoom, vp = pg.getViewport({ scale: (larg / base.width) * dpr });
    const cv = document.createElement('canvas'); cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
    cv.style.width = Math.round(vp.width / dpr) + 'px'; cv.style.height = Math.round(vp.height / dpr) + 'px';
    const ctx = cv.getContext('2d'); await pg.render({ canvasContext: ctx, viewport: vp }).promise;
    if (marca) { ctx.save(); ctx.globalAlpha = 0.08; ctx.font = `${Math.round(18 * dpr)}px sans-serif`; ctx.translate(cv.width / 2, cv.height / 2); ctx.rotate(-Math.PI / 6); ctx.textAlign = 'center'; ctx.fillText(marca, 0, 0); ctx.restore(); }
    d.replaceChildren(cv);
  };
  const obs = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) desenha(e.target); }), { rootMargin: '600px 0px' });
  pags.forEach((d) => obs.observe(d));
  const z = () => { el.querySelector('#lzZoom').textContent = Math.round(zoom * 100) + '%'; pags.forEach((d) => { const r = d.getBoundingClientRect(); if (r.bottom > -600 && r.top < innerHeight + 600) desenha(d); }); };
  el.querySelector('#lzMenos').onclick = () => { zoom = Math.max(0.6, +(zoom - 0.2).toFixed(1)); z(); };
  el.querySelector('#lzMais').onclick = () => { zoom = Math.min(2.4, +(zoom + 0.2).toFixed(1)); z(); };
  z();
  const pa = () => { let n = 1; for (const d of pags) if (d.getBoundingClientRect().top < innerHeight / 2) n = Number(d.dataset.n); el.querySelector('#lzPag').textContent = `Página ${n} de ${doc.numPages}`; };
  pa(); window.addEventListener('scroll', pa, { passive: true });
  window.addEventListener('hashchange', () => { obs.disconnect(); window.removeEventListener('scroll', pa); doc.destroy?.(); }, { once: true });
}
