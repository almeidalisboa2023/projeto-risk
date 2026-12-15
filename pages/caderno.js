// Caderno de erros: o aluno registra o que errou (ou achou importante) de forma curta e direcionada à revisão.
// Cada registro tem tipo (erro recorrente, pegadinha, jurisprudência), matéria, assunto e os cargos a que vale.
// Os registros ficam neste aparelho (por usuário) e podem ser exportados/importados em arquivo.
import { S } from '../state.js';
import { esc, norm } from '../util.js';
import { toast, modal } from '../ui.js';
import { CURSOS, cursoInfo, meuCurso, materiasDoCurso } from '../cursos.js';
import { MATERIAS_TODAS } from '../leitura/index.js';
import { ler, gravar as gravarLS, novoId } from '../caderno-store.js';

const TIPOS = {
  erro: { nome: 'Erro recorrente', ico: '❌', desc: 'Conteúdo que errei e preciso reforçar' },
  pegadinha: { nome: 'Pegadinha', ico: '🪤', desc: 'Trocas de conceitos, exceções, prazos e detalhes que induzem ao erro' },
  juris: { nome: 'Jurisprudência', ico: '⚖️', desc: 'Teses e entendimentos importantes para memorizar' },
};
const CAMPOS = [
  ['saber', 'O que preciso saber', 'Síntese do conhecimento essencial (curta e objetiva)'],
  ['caso', 'Caso concreto ou fictício', 'Conte uma cena curta: quem fez o quê e qual a consequência (ótimo para decorar Direito)'],
  ['peg', 'Atenção à pegadinha', 'O que costuma ser trocado nas alternativas: prazos, requisitos, exceções…'],
  ['juris', 'Jurisprudência', 'Entendimento do STF/STJ (só se você tiver certeza da fonte)'],
  ['banca', 'Como a banca pode cobrar', 'Forma provável de abordagem em prova'],
];

const gravar = (l) => { const ok = gravarLS(l); if (!ok) toast('Não foi possível salvar neste aparelho (armazenamento cheio).', 'err'); return ok; };
const nomeMat = (id) => MATERIAS_TODAS.find((m) => m.id === id)?.nome || id || 'Sem matéria';
const icoMat = (id) => MATERIAS_TODAS.find((m) => m.id === id)?.ico || '📘';

// Texto simples vira HTML seguro: **negrito**, quebras de linha e listas com "- "
function fmt(t) {
  const linhas = String(t || '').split('\n').map((l) => l.trim()).filter(Boolean);
  let h = '', lista = false;
  for (const l of linhas) {
    const item = /^[-•]\s+/.test(l);
    const x = esc(l.replace(/^[-•]\s+/, '')).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    if (item && !lista) { h += '<ul>'; lista = true; }
    if (!item && lista) { h += '</ul>'; lista = false; }
    h += item ? `<li>${x}</li>` : `<p>${x}</p>`;
  }
  return h + (lista ? '</ul>' : '');
}

export async function render(el) {
  let lista = ler();
  const f = { cargo: '', mat: '', tipo: '', st: '', q: '' };
  const meu = meuCurso();

  const cargosOpts = () => CURSOS.map((c) => `<option value="${c.id}">${esc(c.curto || c.nome)}</option>`).join('');
  const materiasDoCargo = (cargo) => {
    if (!cargo) return MATERIAS_TODAS;
    const ids = new Set(materiasDoCurso(cursoInfo(cargo)).map((x) => x.id));
    return MATERIAS_TODAS.filter((m) => ids.has(m.id));
  };

  el.innerHTML = `<div class="cd-wrap">
    <div class="card cd-topo">
      <div><div class="mono up">Revisão estratégica</div><h2 style="margin:4px 0 4px">📕 Caderno de erros</h2>
        <p class="muted" style="margin:0">As questões que você erra entram aqui sozinhas, com a explicação e os pontos de atenção. Você também pode registrar o que quiser, marcar o que já revisou e filtrar por cargo, matéria e tipo.</p></div>
      <div class="cd-acoes"><button class="btn" id="cdNovo">+ Novo registro</button>
        <button class="btn sec mini" id="cdPdf" title="Baixar o PDF da matéria que está no filtro">📄 PDF da matéria</button>
        <button class="btn sec mini" id="cdExp" title="Baixar um arquivo de backup">Exportar</button>
        <button class="btn sec mini" id="cdImp" title="Restaurar ou juntar registros de um arquivo">Importar</button>
        <input type="file" id="cdArq" accept="application/json,.json" hidden></div>
    </div>
    <div class="cd-stats" id="cdStats"></div>
    <div class="card cd-filtros">
      <input type="search" id="cdQ" placeholder="Buscar palavra ou assunto…" aria-label="Buscar">
      <select id="cdCargo" aria-label="Cargo"><option value="">Todos os cargos</option>${cargosOpts()}</select>
      <select id="cdMat" aria-label="Matéria"></select>
      <select id="cdTipo" aria-label="Tipo"><option value="">Todos os tipos</option>${Object.entries(TIPOS).map(([k, t]) => `<option value="${k}">${t.ico} ${t.nome}</option>`).join('')}</select>
      <select id="cdSt" aria-label="Situação"><option value="">Revisados e a revisar</option><option value="a">A revisar</option><option value="r">Revisados</option></select>
    </div>
    <div id="cdLista"></div>
    <p class="muted cd-nota">Os registros ficam guardados neste aparelho. Use <b>Exportar</b> de vez em quando para ter um backup e para levar o caderno a outro aparelho.</p>
  </div>`;

  const q$ = (s) => el.querySelector(s);

  function montaMaterias() {
    const usadas = new Set(lista.map((r) => r.mat));
    const base = materiasDoCargo(f.cargo);
    const contagem = (id) => lista.filter((r) => r.mat === id && (!f.cargo || !r.cargos?.length || r.cargos.includes(f.cargo))).length;
    const ids = new Set(base.map((m) => m.id));
    const extras = [...usadas].filter((id) => id && !ids.has(id) && (!f.cargo || lista.some((r) => r.mat === id && (!r.cargos?.length || r.cargos.includes(f.cargo)))));
    const opt = (id, nome, ico) => `<option value="${esc(id)}">${ico} ${esc(nome)}${contagem(id) ? ` (${contagem(id)})` : ''}</option>`;
    q$('#cdMat').innerHTML = `<option value="">Todas as matérias</option>` + base.map((m) => opt(m.id, m.nome, m.ico)).join('') + extras.map((id) => opt(id, nomeMat(id), icoMat(id))).join('');
    if (![...q$('#cdMat').options].some((o) => o.value === f.mat)) f.mat = '';
    q$('#cdMat').value = f.mat;
  }

  const passa = (r) => {
    if (f.cargo && r.cargos?.length && !r.cargos.includes(f.cargo)) return false;
    if (f.mat && r.mat !== f.mat) return false;
    if (f.tipo && r.tipo !== f.tipo) return false;
    if (f.st === 'a' && r.rev) return false;
    if (f.st === 'r' && !r.rev) return false;
    if (f.q) { const alvo = norm([r.assunto, r.saber, r.caso, r.peg, r.juris, r.banca, r.fonte, r.q?.p, r.x, r.pgq, nomeMat(r.mat)].join(' ')); if (!f.q.split(' ').every((p) => alvo.includes(p))) return false; }
    return true;
  };

  const L5 = 'ABCDE';
  function cartaoAuto(r) {
    const q = r.q || {}, me = Array.isArray(q.alts);
    const link = r.assuntoId ? `#/leitura?a=${encodeURIComponent(r.mat)}/${encodeURIComponent(r.assuntoId)}` : '';
    const cargos = (r.cargos || []).map((id) => `<span class="cd-cg">${esc(cursoInfo(id)?.curto || id)}</span>`).join('');
    let resp = '';
    if (me) {
      resp = `<ul class="cd-alts">${q.alts.map((t, k) => `<li class="${k === q.r ? 'ok' : ''} ${k === r.marcada && k !== q.r ? 'no' : ''}"><b>${L5[k]}</b> ${esc(t)}${k === q.r ? ' <em>gabarito</em>' : ''}${k === r.marcada && k !== q.r ? ' <em>sua resposta</em>' : ''}</li>`).join('')}</ul>`;
    } else {
      const g = q.c ? 'CERTO' : 'ERRADO';
      resp = `<p class="cd-vs">${r.marcadaCE === null || r.marcadaCE === undefined ? '' : `Você marcou <b class="no">${r.marcadaCE ? 'CERTO' : 'ERRADO'}</b> · `}Gabarito: <b class="ok">${g}</b></p>`;
    }
    const notaMarcada = me && r.marcada !== null && r.marcada !== undefined && r.marcada !== q.r && r.n?.[r.marcada] ? `<div class="cd-bl cd-peg"><div class="cd-bt">Por que a sua resposta estava errada</div>${fmt(r.n[r.marcada])}</div>` : '';
    const notaCerta = me && r.n?.[q.r] && r.n[q.r] !== r.x ? `<div class="cd-bl"><div class="cd-bt">Por que o gabarito está certo</div>${fmt(r.n[q.r])}</div>` : '';
    const temExp = r.x || r.v?.length || r.pgq || r.b?.length;
    return `<article class="cd-reg auto t-erro ${r.rev ? 'rev' : ''}" data-id="${esc(r.id)}">
      <header><span class="cd-tipo t-erro">❌ Questão errada</span><span class="cd-cg">errou ${r.erros || 1}×</span>${r.ultAcerto ? '<span class="cd-cg cd-acertou">✔ acertou depois</span>' : ''}${cargos}<span class="cd-sp"></span>
        <label class="cd-ck"><input type="checkbox" data-a="rev" ${r.rev ? 'checked' : ''}> Revisado${r.revN ? ` · ${r.revN}×` : ''}</label></header>
      <h4>${esc(r.assunto || 'Questão')}</h4>
      <div class="cd-enun">${q.tx ? `<p class="cd-tx">${esc(q.tx)}</p>` : ''}<p>${esc(q.p)}</p></div>
      ${resp}
      ${temExp ? '' : '<div class="cd-bl"><div class="cd-bt">Sem comentário detalhado</div><p>Esta questão ainda não tem explicação completa. Releia o tópico e anote o ponto que você não dominava.</p></div>'}
      ${r.x ? `<div class="cd-bl cd-explica"><div class="cd-bt">Entenda a questão</div>${fmt(r.x)}</div>` : ''}
      ${r.v?.length ? `<div class="cd-bl"><div class="cd-bt">Vamos entender</div><ul>${r.v.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
      ${r.pgq ? `<div class="cd-bl cd-peg"><div class="cd-bt">Atenção à pegadinha</div>${fmt(r.pgq)}</div>` : ''}
      ${notaMarcada}${notaCerta}
      ${r.ex ? `<div class="cd-bl cd-caso"><div class="cd-bt">🧩 Aplicação prática</div>${fmt(r.ex)}</div>` : ''}
      ${r.b?.length ? `<div class="cd-bl cd-bizu"><div class="cd-bt">Para não errar mais</div><ul>${r.b.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
      ${r.f ? `<div class="cd-fonte">Fonte: ${esc(r.f)}</div>` : ''}
      <footer>${link ? `<a class="btn sec mini" href="${link}">Reler o tópico</a>` : ''}<button class="btn sec mini" data-a="del">Excluir</button></footer>
    </article>`;
  }

  function cartao(r) {
    if (r.auto) return cartaoAuto(r);
    const t = TIPOS[r.tipo] || TIPOS.erro;
    const blocos = CAMPOS.map(([k, tit]) => r[k] ? `<div class="cd-bl cd-${k}"><div class="cd-bt">${esc(tit)}</div>${fmt(r[k])}</div>` : '').join('');
    const cargos = (r.cargos || []).map((id) => `<span class="cd-cg">${esc(cursoInfo(id)?.curto || id)}</span>`).join('');
    return `<article class="cd-reg t-${r.tipo} ${r.rev ? 'rev' : ''}" data-id="${r.id}">
      <header><span class="cd-tipo t-${r.tipo}">${t.ico} ${t.nome}</span>${cargos}<span class="cd-sp"></span>
        <label class="cd-ck"><input type="checkbox" data-a="rev" ${r.rev ? 'checked' : ''}> Revisado${r.revN ? ` · ${r.revN}×` : ''}</label></header>
      <h4>${esc(r.assunto || 'Sem título')}</h4>
      ${blocos}
      ${r.fonte ? `<div class="cd-fonte">Origem: ${esc(r.fonte)}</div>` : ''}
      <footer><button class="btn sec mini" data-a="ed">Editar</button><button class="btn sec mini" data-a="del">Excluir</button></footer>
    </article>`;
  }

  function desenha() {
    // contadores
    const doCargo = lista.filter((r) => !f.cargo || !r.cargos?.length || r.cargos.includes(f.cargo));
    const pend = doCargo.filter((r) => !r.rev).length;
    q$('#cdStats').innerHTML = `<div class="card"><b>${doCargo.length}</b><span>registros</span></div>
      <div class="card"><b>${pend}</b><span>a revisar</span></div>
      ${Object.entries(TIPOS).map(([k, t]) => `<div class="card"><b>${doCargo.filter((r) => r.tipo === k).length}</b><span>${t.ico} ${t.nome}</span></div>`).join('')}`;
    montaMaterias();
    const ver = lista.filter(passa);
    const area = q$('#cdLista');
    if (!lista.length) {
      area.innerHTML = `<div class="card cd-vazio"><h3 style="margin:0 0 6px">Seu caderno está vazio</h3><p class="muted" style="margin:0 0 12px">As questões que você errar nas aulas, no banco de questões e nos treinos aparecem aqui automaticamente, com a explicação. Você também pode registrar o seu próprio resumo.</p><button class="btn" id="cdNovo2">+ Primeiro registro</button></div>`;
      q$('#cdNovo2').onclick = () => editar(); return;
    }
    if (!ver.length) { area.innerHTML = `<div class="card muted">Nenhum registro com esses filtros.</div>`; return; }
    // agrupa por matéria e assunto
    const porMat = new Map();
    for (const r of ver) { const k = r.mat || ''; if (!porMat.has(k)) porMat.set(k, []); porMat.get(k).push(r); }
    area.innerHTML = [...porMat.entries()].sort((a, b) => nomeMat(a[0]).localeCompare(nomeMat(b[0]), 'pt-BR')).map(([mid, regs]) => {
      const porAss = new Map();
      for (const r of regs) { const k = (r.assunto || 'Sem assunto').trim(); if (!porAss.has(k)) porAss.set(k, []); porAss.get(k).push(r); }
      const falta = regs.filter((r) => !r.rev).length;
      return `<section class="cd-mat"><h3>${icoMat(mid)} ${esc(nomeMat(mid))} <small>${regs.length} registro${regs.length > 1 ? 's' : ''}${falta ? ` · ${falta} a revisar` : ' · tudo revisado'}</small></h3>
        <div class="cd-grid">${[...porAss.values()].flat().sort((a, b) => (a.rev - b.rev) || String(a.assunto).localeCompare(String(b.assunto), 'pt-BR')).map(cartao).join('')}</div></section>`;
    }).join('');
  }

  function editar(r) {
    const novo = !r;
    const reg = r || { tipo: 'erro', cargos: meu ? [meu.id] : [], mat: f.mat || '', assunto: '', saber: '', caso: '', peg: '', juris: '', banca: '', fonte: '' };
    const cargosSel = new Set(reg.cargos || []);
    const matsOpt = MATERIAS_TODAS.map((m) => `<option value="${m.id}">${m.ico} ${esc(m.nome)}</option>`).join('');
    const ehOutra = reg.mat && !MATERIAS_TODAS.some((m) => m.id === reg.mat);
    modal(`<h3 style="margin:0 0 12px">${novo ? 'Novo registro' : 'Editar registro'}</h3>
      <div class="cd-form">
        <div class="cd-tipos">${Object.entries(TIPOS).map(([k, t]) => `<label class="cd-tp t-${k}"><input type="radio" name="tp" value="${k}" ${reg.tipo === k ? 'checked' : ''}><span><b>${t.ico} ${t.nome}</b><small>${t.desc}</small></span></label>`).join('')}</div>
        <label>Matéria<select id="fM">${matsOpt}<option value="__outra">Outra matéria…</option></select></label>
        <input id="fMo" placeholder="Nome da matéria" value="${ehOutra ? esc(reg.mat) : ''}" ${ehOutra ? '' : 'hidden'}>
        <label>Assunto / tema<input id="fA" maxlength="140" placeholder="Ex.: Prazo da prisão temporária" value="${esc(reg.assunto)}"></label>
        <div><div class="cd-lb">Vale para quais cargos? <small>(nenhum marcado = todos)</small></div><div class="cd-chips" id="fC">${CURSOS.map((c) => `<button type="button" class="cd-chip ${cargosSel.has(c.id) ? 'on' : ''}" data-c="${c.id}">${esc(c.curto || c.nome)}</button>`).join('')}</div></div>
        ${CAMPOS.map(([k, tit, ph]) => `<label>${tit}<textarea id="f_${k}" rows="${k === 'saber' ? 4 : 3}" placeholder="${esc(ph)}">${esc(reg[k] || '')}</textarea></label>`).join('')}
        <label>Origem <small>(opcional: banca, ano, número da questão)</small><input id="fF" maxlength="120" value="${esc(reg.fonte || '')}"></label>
        <p class="muted" style="margin:0;font-size:12px">Dica: use <b>**negrito**</b> nas palavras-chave e comece a linha com “- ” para fazer lista.</p>
        <div class="cd-bt-row"><button class="btn sec" id="fX">Cancelar</button><button class="btn" id="fS">Salvar</button></div>
      </div>`, {
      largo: true,
      onMount: (m, fechar) => {
        const sel = m.querySelector('#fM'), outra = m.querySelector('#fMo');
        sel.value = ehOutra ? '__outra' : (MATERIAS_TODAS.some((x) => x.id === reg.mat) ? reg.mat : (materiasDoCargo(f.cargo)[0]?.id || MATERIAS_TODAS[0]?.id));
        sel.onchange = () => { outra.hidden = sel.value !== '__outra'; if (!outra.hidden) outra.focus(); };
        m.querySelectorAll('.cd-chip').forEach((b) => { b.onclick = () => { const id = b.dataset.c; cargosSel.has(id) ? cargosSel.delete(id) : cargosSel.add(id); b.classList.toggle('on'); }; });
        m.querySelector('#fX').onclick = fechar;
        m.querySelector('#fS').onclick = () => {
          const v = (id) => m.querySelector(id).value.trim();
          const mat = sel.value === '__outra' ? v('#fMo') : sel.value;
          const dados = {
            tipo: m.querySelector('input[name=tp]:checked')?.value || 'erro', mat, assunto: v('#fA'),
            cargos: [...cargosSel], saber: v('#f_saber'), caso: v('#f_caso'), peg: v('#f_peg'), juris: v('#f_juris'), banca: v('#f_banca'), fonte: v('#fF'),
          };
          if (!mat) return toast('Informe a matéria.', 'err');
          if (!dados.assunto) return toast('Informe o assunto.', 'err');
          if (!dados.saber && !dados.caso && !dados.peg && !dados.juris && !dados.banca) return toast('Preencha pelo menos um dos campos de conteúdo.', 'err');
          if (novo) lista.unshift({ id: novoId(), criado: Date.now(), rev: false, revN: 0, ...dados });
          else Object.assign(lista.find((x) => x.id === reg.id), dados);
          if (!gravar(lista)) return;
          fechar(); desenha(); toast(novo ? 'Registro salvo.' : 'Registro atualizado.');
        };
      },
    });
  }

  // eventos
  q$('#cdNovo').onclick = () => editar();
  q$('#cdQ').oninput = (e) => { f.q = norm(e.target.value); desenha(); };
  q$('#cdCargo').onchange = (e) => { f.cargo = e.target.value; desenha(); };
  q$('#cdMat').onchange = (e) => { f.mat = e.target.value; desenha(); };
  q$('#cdTipo').onchange = (e) => { f.tipo = e.target.value; desenha(); };
  q$('#cdSt').onchange = (e) => { f.st = e.target.value; desenha(); };
  q$('#cdLista').addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const id = b.closest('.cd-reg')?.dataset.id; const r = lista.find((x) => x.id === id); if (!r) return;
    if (b.dataset.a === 'ed') editar(r);
    else if (b.dataset.a === 'del') {
      modal(`<h3 style="margin:0 0 8px">Excluir registro?</h3><p class="muted">“${esc(r.assunto)}” será removido do caderno. Isso não pode ser desfeito.</p><div class="cd-bt-row"><button class="btn sec" id="nX">Cancelar</button><button class="btn vermelho" id="nOk">Excluir</button></div>`, {
        onMount: (m, fechar) => { m.querySelector('#nX').onclick = fechar; m.querySelector('#nOk').onclick = () => { lista = lista.filter((x) => x.id !== id); gravar(lista); fechar(); desenha(); }; },
      });
    }
  });
  q$('#cdLista').addEventListener('change', (e) => {
    if (e.target.dataset.a === 'meu') {
      const id = e.target.closest('.cd-reg')?.dataset.id; const r = lista.find((x) => x.id === id); if (r) { r.meu = e.target.value.slice(0, 2000); gravar(lista); toast('Anotação salva.'); }
      return;
    }
    if (e.target.dataset.a !== 'rev') return;
    const id = e.target.closest('.cd-reg')?.dataset.id; const r = lista.find((x) => x.id === id); if (!r) return;
    r.rev = e.target.checked; if (r.rev) { r.revN = (r.revN || 0) + 1; r.revEm = Date.now(); }
    gravar(lista); desenha();
  });
  q$('#cdExp').onclick = () => {
    if (!lista.length) return toast('O caderno está vazio.');
    const blob = new Blob([JSON.stringify({ app: 'risk-caderno', versao: 1, registros: lista }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `Caderno de erros ${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  q$('#cdPdf').onclick = async () => {
    if (!f.mat) return toast('Escolha uma matéria no filtro para baixar o PDF dela.');
    const regs = lista.filter(passa);
    if (!regs.length) return toast('Não há registros dessa matéria com os filtros atuais.');
    const b = q$('#cdPdf'), txt = b.textContent; b.disabled = true;
    try {
      const { baixarPdfCaderno } = await import('../pdf-caderno.js');
      await baixarPdfCaderno(f.mat, regs, (m) => { b.textContent = '⏳ ' + m; });
      toast('PDF do caderno baixado.');
    } catch (e) { console.error(e); toast('Não consegui gerar o PDF agora. Tente de novo.', 'err'); }
    b.disabled = false; b.textContent = txt;
  };
  q$('#cdImp').onclick = () => q$('#cdArq').click();
  q$('#cdArq').onchange = async (e) => {
    const arq = e.target.files[0]; e.target.value = ''; if (!arq) return;
    try {
      const j = JSON.parse(await arq.text());
      const regs = (Array.isArray(j) ? j : j.registros) || [];
      const ok = regs.filter((r) => r && typeof r === 'object' && (r.assunto || r.saber || r.peg || r.juris || (r.auto && r.q)));
      if (!ok.length) return toast('Arquivo sem registros válidos.', 'err');
      const ids = new Set(lista.map((r) => r.id)); let n = 0;
      for (const r of ok) {
        if (r.id && ids.has(r.id)) continue;
        if (r.auto && typeof r.id === 'string' && r.q && typeof r.q.p === 'string') { lista.push({ ...r, id: r.id, mat: String(r.mat || ''), assunto: String(r.assunto || ''), cargos: Array.isArray(r.cargos) ? r.cargos.map(String) : [], rev: !!r.rev }); n++; continue; }
        lista.push({ id: r.id || novoId(), criado: r.criado || Date.now(), rev: !!r.rev, revN: r.revN || 0, tipo: TIPOS[r.tipo] ? r.tipo : 'erro', mat: String(r.mat || ''), assunto: String(r.assunto || ''), cargos: Array.isArray(r.cargos) ? r.cargos.map(String) : [], saber: String(r.saber || ''), caso: String(r.caso || ''), peg: String(r.peg || ''), juris: String(r.juris || ''), banca: String(r.banca || ''), fonte: String(r.fonte || '') });
        n++;
      }
      gravar(lista); desenha(); toast(n ? `${n} registro${n > 1 ? 's' : ''} importado${n > 1 ? 's' : ''}.` : 'Esses registros já estavam no caderno.');
    } catch { toast('Não consegui ler esse arquivo.', 'err'); }
  };

  // começa filtrando pelo cargo do aluno, se tiver
  if (meu) { f.cargo = meu.id; q$('#cdCargo').value = meu.id; }
  desenha();
}
