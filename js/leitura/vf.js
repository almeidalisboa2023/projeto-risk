// Enunciados de V ou F e de relacionar colunas: cada item "( )" vai para uma linha própria, abaixo do texto.
// Só troca espaços por quebras de linha (a chave da questão ignora espaços, então o histórico do aluno continua valendo).
const MARC = /\(\s*\)/g;
const INSTR = /([.!?;:])\s+((?:Assinale|Marque|A sequência|A sequencia|A ordem|Indique|Aponte|Qual|Quais|Está correta|Estão corretas|Considerando|A alternativa|Escolha|Identifique|Determine|A combinação|De cima|Preencha|Julgue)\b[\s\S]*)$/;
const numerada = (txt) => {
  const re = /(^|\s)(\d{1,2})\.\s+(?=\S)/g; const ach = []; let m;
  while ((m = re.exec(txt))) ach.push({ n: +m[2], i: m.index + m[1].length });
  const run = []; let esp = 1;
  for (const a of ach) if (a.n === esp) { run.push(a); esp++; }
  if (run.length < 2) return txt;
  let out = txt.slice(0, run[0].i).trimEnd();
  run.forEach((a, k) => { const fim = k + 1 < run.length ? run[k + 1].i : txt.length; out += (k ? '\n' : '\n\n') + txt.slice(a.i, fim).trim(); });
  return out;
};
// Já tem um item por linha: só separa o bloco dos itens e a instrução final.
function completa(p) {
  let q = p.replace(/([^\n])\n(?=\(\s*\))/, (m0, a, off) => (/COLUNA\s+I{1,3}$/i.test(p.slice(0, off + 1)) ? m0 : `${a}\n\n`));
  const ls = q.split('\n'); let k = ls.length - 1;
  while (k >= 0 && !/^\(\s*\)/.test(ls[k])) k--;
  if (k >= 0) { const ult = ls[k].match(INSTR); if (ult) { ls[k] = ls[k].slice(0, ult.index + 1); ls.splice(k + 1, 0, '', ult[2].trim()); q = ls.join('\n'); } }
  if (k >= 0 && ls[k + 1] !== undefined && ls[k + 1].trim() !== '') { ls.splice(k + 1, 0, ''); q = ls.join('\n'); }
  return q;
}
export function ajustaLista(p) {
  if (typeof p !== 'string' || (p.match(MARC) || []).length < 2) return p;
  if (/\n\s*\(\s*\)/.test(p)) return completa(p);
  const i0 = p.search(MARC);
  let lead = p.slice(0, i0).trimEnd();
  const partes = p.slice(i0).split(/\s*(?=\(\s*\))/).map((t) => t.replace(/^\(\s*\)\s*/, '( ) ').trim()).filter(Boolean);
  let instr = '';
  const ult = partes[partes.length - 1].match(INSTR);
  if (ult) { partes[partes.length - 1] = partes[partes.length - 1].slice(0, ult.index + 1).trim(); instr = ult[2].trim(); }
  let cab = '';
  const mc = lead.match(/(COLUNA\s+I{1,3})\s*$/i);
  if (mc) { cab = mc[1]; lead = lead.slice(0, mc.index).trimEnd(); }
  lead = lead.replace(/\s+(COLUNA\s+I{1,3})(?=\s+\d{1,2}\.)/gi, '\n\n$1');
  lead = numerada(lead).replace(/(COLUNA\s+I{1,3}) (\d)/gi, '$1\n$2');
  return `${lead}\n\n${cab ? cab + '\n' : ''}${partes.join('\n')}${instr ? '\n\n' + instr : ''}`;
}
const _tf = (q) => (typeof q.tx === 'string' && /Dispon[ií]vel em|Acesso em/i.test(q.tx) ? { ...q, tx: tiraFonte(q.tx) } : q);
export const ajustaListas = (m) => (Array.isArray(m.assuntos) ? { ...m, assuntos: m.assuntos.map((a) => (Array.isArray(a.quiz) ? { ...a, quiz: a.quiz.map((q0) => { const q = _tf(q0); const p = ajustaLista(q.p); return p === q.p ? q : { ...q, p }; }) } : a)) } : m);

// Remove as referências de fonte copiadas da internet: "(Disponível em: ... Acesso em: ...)" e linhas "Disponível em: ...".
export const tiraFonte = (s) => (typeof s !== 'string' ? s : s
  .replace(/[ \t]*\(\s*(?:Dispon[ií]vel|Acesso)[^()]*\)/gi, '')
  .replace(/(?:^|(?:\s*[¶\n]+))[ \t]*(?:Dispon[ií]vel em|Acesso em)\s*:[^¶\n]*/gi, '')
  .replace(/[ \t]+$/gm, '').replace(/(?:\s*¶)+\s*$/, '').trimEnd());
