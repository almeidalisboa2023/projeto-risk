// Armazenamento do Caderno de erros (neste aparelho, por usuário) e registro automático das questões erradas.
import { S } from './state.js';
import { meuCurso } from './cursos.js';

export const chave = () => `risk-caderno-${S.user?.id || 'local'}`;
export const ler = () => { try { const v = JSON.parse(localStorage.getItem(chave()) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
export const gravar = (l) => { try { localStorage.setItem(chave(), JSON.stringify(l)); return true; } catch { return false; } };
export const novoId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

const tira = (t) => String(t ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const lista = (v) => (Array.isArray(v) ? v : String(v || '').split('||')).map((t) => tira(t)).filter(Boolean);

// Chamado a cada resposta. Errou: cria (ou atualiza) o registro com a questão e a explicação. Acertou uma questão que já estava no caderno: anota o acerto.
export function registrarAuto(ctx, q, ok, marcada, k) {
  try {
    if (!S.user || !ctx?.mat || !q || !k) return;
    const id = 'auto:' + k, l = ler(), ant = l.find((r) => r.id === id);
    if (ok) { if (ant) { ant.acertos = (ant.acertos || 0) + 1; ant.ultAcerto = true; ant.atual = Date.now(); gravar(l); } return; }
    const me = Array.isArray(q.alts) && q.alts.length;
    const m = marcada === null || marcada === undefined || marcada === '' ? null : Number(marcada);
    if (ant) { ant.erros = (ant.erros || 1) + 1; ant.ultAcerto = false; ant.rev = false; ant.atual = Date.now(); ant.marcada = m; if (!me) ant.marcadaCE = m === 1; gravar(l); return; }
    const c = meuCurso();
    const reg = {
      id, auto: true, criado: Date.now(), atual: Date.now(), rev: false, revN: 0, tipo: 'erro', erros: 1, acertos: 0,
      mat: ctx.mat.id, assunto: ctx.a?.titulo || '', assuntoId: ctx.a?.id || '', cargos: c ? [c.id] : [],
      q: { p: tira(q.p), tx: tira(q.tx).slice(0, 1500), alts: me ? q.alts.map(tira) : null, r: me ? q.r : null, c: me ? null : !!q.c },
      marcada: m, marcadaCE: me ? null : m === 1,
      x: tira(q.x || q.e || q.prof || ''), ex: tira(q.ex || ''), meu: '', pgq: tira(q.pg || ''), v: lista(q.v), b: lista(q.b), f: tira(q.f || ''),
      n: Array.isArray(q.n) ? q.n.map(tira) : null, origem: tira(q.o || ''),
    };
    l.unshift(reg); gravar(l.slice(0, 1500));
  } catch { /* o caderno nunca pode atrapalhar a resposta */ }
}
