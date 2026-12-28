// Comentários dos alunos nas questões: qualquer aluno aprovado comenta, responde a qualquer comentário e curte.
import { S, isAdmin } from './state.js';
import { db } from './backend.js';
import { esc } from './util.js';
import { toast } from './ui.js';

const nomeCurto = () => {
  const p = String(S.profile?.nome || S.user?.email?.split('@')[0] || 'Aluno').trim().split(/\s+/);
  return p.length > 1 ? `${p[0]} ${p[p.length - 1][0].toUpperCase()}.` : p[0];
};
const quando = (iso) => {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'agora';
  if (s < 3600) return Math.floor(s / 60) + ' min';
  if (s < 86400) return Math.floor(s / 3600) + ' h';
  if (s < 2592000) return Math.floor(s / 86400) + ' d';
  return new Date(iso).toLocaleDateString('pt-BR');
};
const txt = (t) => esc(t).replace(/\n/g, '<br>');
const semSql = (e) => /questao_comentarios|questao_curtidas|schema cache|does not exist/i.test(e?.message || '');

export async function abrirComentarios(pn, codigo) {
  pn.innerHTML = '<p class="muted" style="margin:0">Carregando comentários…</p>';
  let cs = [], cur = [];
  try {
    cs = await db.select('questao_comentarios', { codigo: 'eq.' + codigo, order: 'created_at.asc' });
    if (cs.length) cur = await db.select('questao_curtidas', { comentario_id: 'in.(' + cs.map((c) => c.id).join(',') + ')' });
  } catch (e) {
    pn.innerHTML = `<p class="muted" style="margin:0">${semSql(e) ? 'Comentários ainda não foram ativados. Avise o administrador.' : esc(e.message)}</p>`; return;
  }
  const meu = S.user?.id, adm = isAdmin();
  const likes = new Map(); cur.forEach((l) => { const a = likes.get(l.comentario_id) || { n: 0, eu: false }; a.n++; if (l.user_id === meu) a.eu = true; likes.set(l.comentario_id, a); });
  const L = (id) => likes.get(id) || { n: 0, eu: false };
  const raiz = cs.filter((c) => !c.pai_id).sort((a, b) => L(b.id).n - L(a.id).n || new Date(b.created_at) - new Date(a.created_at));
  const raizDe = (c) => { let x = c; while (x.pai_id) { const p = cs.find((y) => y.id === x.pai_id); if (!p) break; x = p; } return x; };
  const resp = (r) => cs.filter((c) => c.pai_id && raizDe(c).id === r.id);
  const item = (c, filho) => { const l = L(c.id); return `<div class="cm ${filho ? 'cm-f' : ''}" data-id="${c.id}">
    <div class="cm-h"><b>${esc(c.autor || 'Aluno')}</b><small class="muted">${quando(c.created_at)}</small></div>
    <div class="cm-t">${txt(c.texto)}</div>
    <div class="cm-a"><button type="button" class="cm-b ${l.eu ? 'on' : ''}" data-curtir="${c.id}">${l.eu ? '♥' : '♡'} ${l.n || ''} Curtir</button><button type="button" class="cm-b" data-resp="${c.id}">Responder</button>${c.user_id === meu || adm ? `<button type="button" class="cm-b" data-del="${c.id}">Excluir</button>` : ''}</div>
    <div class="cm-r"></div></div>`; };
  pn.innerHTML = `<div class="cm-novo"><textarea class="cm-ta" rows="2" maxlength="1500" placeholder="Escreva um comentário para ajudar os colegas…"></textarea><div class="row" style="margin-top:6px"><small class="muted">Seja respeitoso. Todos os alunos veem seu nome e sobrenome abreviado.</small><span class="sp"></span><button type="button" class="btn mini" id="cmPub">Publicar</button></div></div>
    <div class="cm-lista">${raiz.length ? raiz.map((r) => item(r) + resp(r).map((f) => item(f, true)).join('')).join('') : '<p class="muted" style="margin:10px 0 0">Ainda não há comentários. Seja o primeiro!</p>'}</div>`;
  const recarrega = () => abrirComentarios(pn, codigo);
  const publicar = async (texto, pai, btn) => {
    texto = texto.trim(); if (!texto) return toast('Escreva o comentário.', 'erro');
    btn.disabled = true;
    try { await db.insert('questao_comentarios', [{ codigo, user_id: meu, autor: nomeCurto(), pai_id: pai || null, texto }]); recarrega(); }
    catch (e) { toast(semSql(e) ? 'Comentários ainda não foram ativados. Avise o administrador.' : e.message, 'erro'); btn.disabled = false; }
  };
  pn.querySelector('#cmPub').onclick = (e) => publicar(pn.querySelector('.cm-ta').value, null, e.currentTarget);
  pn.querySelectorAll('[data-curtir]').forEach((b) => (b.onclick = async () => {
    const id = b.dataset.curtir, l = L(id); b.disabled = true;
    try { if (l.eu) await db.remove('questao_curtidas', { comentario_id: 'eq.' + id, user_id: 'eq.' + meu }); else await db.insert('questao_curtidas', [{ comentario_id: id, user_id: meu }]); recarrega(); }
    catch (e) { toast(e.message, 'erro'); b.disabled = false; }
  }));
  pn.querySelectorAll('[data-resp]').forEach((b) => (b.onclick = () => {
    const c = cs.find((x) => x.id === b.dataset.resp), box = b.closest('.cm').querySelector('.cm-r');
    if (box.innerHTML) { box.innerHTML = ''; return; }
    box.innerHTML = `<textarea class="cm-ta" rows="2" maxlength="1500" placeholder="Responder a ${esc(c.autor || 'Aluno')}…"></textarea><div class="row" style="margin-top:6px"><span class="sp"></span><button type="button" class="btn sec mini" data-x>Cancelar</button><button type="button" class="btn mini" data-ok>Responder</button></div>`;
    box.querySelector('textarea').focus();
    box.querySelector('[data-x]').onclick = () => (box.innerHTML = '');
    box.querySelector('[data-ok]').onclick = (e) => publicar(box.querySelector('textarea').value, c.id, e.currentTarget);
  }));
  pn.querySelectorAll('[data-del]').forEach((b) => (b.onclick = async () => {
    const c = cs.find((x) => x.id === b.dataset.del), n = cs.filter((x) => x.pai_id === c.id).length;
    if (!confirm(`Excluir este comentário?${n ? ' As respostas a ele também serão apagadas.' : ''}`)) return;
    try { await db.remove('questao_comentarios', { id: 'eq.' + c.id }); recarrega(); } catch (e) { toast(e.message, 'erro'); }
  }));
}
