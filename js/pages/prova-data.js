// Data da prova (fica no Cronograma). Salva no edital do aluno.
import { S } from '../state.js';
import { db } from '../backend.js';
import { esc, hoje, iso, parseISO } from '../util.js';
import { toast } from '../ui.js';

export function provaHTML() {
  const ed = S.edital; if (!ed) return '';
  const h = hoje(), prova = parseISO(ed.data_prova), faltam = prova ? Math.max(0, Math.round((prova - h) / 864e5)) : null;
  return `<div class="prova-lin"><span id="faltam">${faltam != null ? `Faltam <b>${faltam}</b> dias para a prova` : 'Defina a data da prova'}</span>
    <input type="date" id="dp" value="${esc(ed.data_prova || '')}" min="${iso(h)}" max="2100-12-31" aria-label="Data da prova"><button class="btn sec mini" id="dpOk" type="button">Salvar data</button></div>`;
}

export function ligarProva(el) {
  const ed = S.edital, dp = el.querySelector('#dp'); if (!ed || !dp) return;
  const h = hoje();
  // Só aceita uma data completa e futura (o campo de data dispara eventos enquanto se digita o ano)
  const valida = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && Number(v.slice(0, 4)) >= h.getFullYear() && Number(v.slice(0, 4)) <= 2100 && parseISO(v) >= h;
  dp.oninput = () => { const v = dp.value; el.querySelector('#faltam').innerHTML = valida(v) ? `Faltam <b>${Math.round((parseISO(v) - h) / 864e5)}</b> dias para a prova` : v ? 'Data inválida' : 'Defina a data da prova'; };
  const salva = async () => {
    const v = dp.value || null;
    if (v && !valida(v)) return toast('Escolha uma data futura completa (dia, mês e ano).', 'erro');
    try { await db.update('editais', { id: 'eq.' + ed.id }, { data_prova: v }); ed.data_prova = v; const e2 = S.editais.find((x) => x.id === ed.id); if (e2) e2.data_prova = v; toast(v ? 'Data da prova salva!' : 'Data removida.'); }
    catch (e) { toast(e.message, 'erro'); }
  };
  el.querySelector('#dpOk').onclick = salva;
  dp.onkeydown = (e) => { if (e.key === 'Enter') salva(); };
}
