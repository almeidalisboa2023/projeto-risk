// Cronômetro de estudo: um por vez. Ao parar, vira uma sessão na página "Horas de estudo"
// (e, se veio de um bloco do calendário, soma também no tempo do bloco).
import { S } from './state.js';
import { db } from './backend.js';
import { esc, iso, hoje } from './util.js';
import { toast } from './ui.js';

const KEY = 'risk-crono';
let tick = null;
export function atual() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } }
const grava = (v) => { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch {} };
export const fmt = (ms) => { const s = Math.floor(ms / 1000); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, '0')).join(':'); };
export const fmtMin = (m) => { m = Math.round(m || 0); return m >= 60 ? `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}` : `${m} min`; };

// Tempo estudado até agora: soma o acumulado das pausas com o trecho que está correndo
export const decorrido = (c) => (c ? (c.acum || 0) + (c.pausado ? 0 : Date.now() - c.inicio) : 0);

// t = tarefa do calendário  OU  { materia } para cronômetro livre
export async function iniciar(t) {
  const c = atual();
  if (c) await parar();
  grava({ id: t.id || null, tarefa: !!t.id, materia: t.materia || 'Sem matéria', inicio: Date.now(), acum: 0, pausado: false });
  flutuante();
}

// Pausar / continuar: o tempo parado não conta
export function pausar() {
  const c = atual(); if (!c) return;
  if (c.pausado) { c.pausado = false; c.inicio = Date.now(); } else { c.acum = decorrido(c); c.pausado = true; }
  grava(c); flutuante(); window.dispatchEvent(new Event('risk-crono'));
}

// Zerar: volta para 00:00:00 sem salvar nada (continua na mesma matéria, pausado)
export function zerar(jaConfirmado) {
  const c = atual(); if (!c) return;
  if (!jaConfirmado && !confirmaZerar()) return;
  c.acum = 0; c.inicio = Date.now(); c.pausado = true;
  grava(c); flutuante(); window.dispatchEvent(new Event('risk-crono'));
}
const confirmaZerar = () => { const b = document.querySelector('.crono-flut'); if (!b) return true; if (b.dataset.zerar === '1') return true; b.dataset.zerar = '1'; const z = b.querySelector('#cfZ'); if (z) { z.textContent = 'Zerar?'; z.classList.add('alerta'); } setTimeout(() => { if (!b.isConnected) return; b.dataset.zerar = ''; if (z) { z.textContent = '↺'; z.classList.remove('alerta'); } }, 3000); return false; };

export async function parar() {
  const c = atual(); if (!c) return 0;
  grava(null);
  const ms = decorrido(c);
  if (ms < 30000) { toast('Cronômetro encerrado sem salvar (menos de 30 segundos).'); flutuante(); return 0; }
  const min = Math.max(1, Math.round(ms / 60000));
  try {
    const [s] = await db.insert('sessoes_estudo', [{ user_id: S.user.id, edital_id: S.edital?.id || null, tarefa_id: c.tarefa ? c.id : null, materia: c.materia, data: iso(hoje()), minutos: min, origem: 'cronometro' }]);
    if (s) S.sessoes.push(s);
  } catch (e) { toast('Não foi possível salvar a sessão: ' + e.message, 'erro'); }
  if (c.tarefa) {
    try {
      const t = S.tarefas.find((x) => x.id === c.id);
      const base = t ? t.minutos || 0 : 0;
      const [n] = await db.update('tarefas', { id: 'eq.' + c.id }, { minutos: base + min });
      if (t && n) Object.assign(t, n);
    } catch {}
  }
  toast(`${fmtMin(min)} de ${c.materia} registrados em Horas de estudo.`);
  flutuante();
  return min;
}

// Caixinha flutuante enquanto o cronômetro existe (aparece em qualquer página).
// Dá para arrastar para qualquer lugar da tela (dedo ou mouse); a posição fica guardada no aparelho.
const POS = 'risk-crono-pos';
const lePos = () => { try { return JSON.parse(localStorage.getItem(POS) || 'null'); } catch { return null; } };
const prende = (box, x, y) => {
  const r = box.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
  x = Math.max(6, Math.min(W - r.width - 6, x)); y = Math.max(6, Math.min(H - r.height - 6, y));
  Object.assign(box.style, { left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto' });
  return { x, y };
};
export function flutuante() {
  clearInterval(tick);
  document.querySelector('.crono-flut')?.remove();
  const c = atual(); if (!c) return;
  const box = document.createElement('div');
  box.className = 'crono-flut' + (c.pausado ? ' pausado' : '');
  box.innerHTML = `<span class="cf-alca" title="Arraste para mover">⠿</span><a href="#/cronometro" class="cf-mat">${esc(c.materia)}</a><b id="cfT">${fmt(decorrido(c))}</b>
    <button id="cfPa" class="cf-sec" title="${c.pausado ? 'Continuar' : 'Pausar'}">${c.pausado ? '▶' : '❚❚'}</button><button id="cfZ" class="cf-sec" title="Zerar">↺</button><button id="cfP" title="Parar e salvar">Parar</button>`;
  document.body.appendChild(box);
  const p = lePos(); if (p) prende(box, p.x, p.y);
  tick = setInterval(() => { const el = document.getElementById('cfT'); if (!el) return clearInterval(tick); el.textContent = fmt(decorrido(atual())); }, 1000);
  box.querySelector('#cfP').onclick = async () => { await parar(); window.dispatchEvent(new Event('risk-crono')); };
  box.querySelector('#cfPa').onclick = () => pausar();
  box.querySelector('#cfZ').onclick = () => zerar();
  // Arrastar: segura em qualquer parte que não seja botão ou link
  let ini = null;
  box.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button') || (e.target.closest('a') && !e.target.closest('.cf-alca'))) return;
    const r = box.getBoundingClientRect(); ini = { dx: e.clientX - r.left, dy: e.clientY - r.top, id: e.pointerId };
    box.setPointerCapture(e.pointerId); box.classList.add('arrastando'); e.preventDefault();
  });
  box.addEventListener('pointermove', (e) => { if (ini && e.pointerId === ini.id) prende(box, e.clientX - ini.dx, e.clientY - ini.dy); });
  const solta = (e) => { if (!ini || e.pointerId !== ini.id) return; ini = null; box.classList.remove('arrastando'); const r = box.getBoundingClientRect(); try { localStorage.setItem(POS, JSON.stringify({ x: r.left, y: r.top })); } catch {} };
  box.addEventListener('pointerup', solta); box.addEventListener('pointercancel', solta);
}
// Se a tela girar ou mudar de tamanho, a caixinha continua visível
window.addEventListener('resize', () => { const b = document.querySelector('.crono-flut'); const p = lePos(); if (b && p) prende(b, p.x, p.y); });

// ---- Tempo no título da aba (aparece na barra do navegador mesmo minimizado) ----
let baseTitulo = '';
export function atualizaTitulo() {
  const c = atual();
  if (!c) { if (baseTitulo) { document.title = baseTitulo; baseTitulo = ''; } return; }
  if (!baseTitulo || !/^[▶⏸]/.test(document.title)) { if (!/^[▶⏸]/.test(document.title)) baseTitulo = document.title; }
  document.title = `${c.pausado ? '⏸' : '▶'} ${fmt(decorrido(c))} · ${c.materia}`;
}
try {
  const w = new Worker(new URL('./crono-worker.js', import.meta.url));
  w.onmessage = atualizaTitulo;
} catch { setInterval(atualizaTitulo, 1000); }
document.addEventListener('visibilitychange', atualizaTitulo);
