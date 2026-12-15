// Convite para montar o cronograma (separado para o painel abrir sem carregar o conteúdo das matérias).
import { esc } from '../util.js';
export function convite(c) {
  return `<div class="card cr-convite"><div class="cr-ci">🧭</div><div style="flex:1;min-width:220px"><h2 style="margin:0 0 4px">Monte o seu cronograma de estudos</h2>
    <p class="muted" style="margin:0">Responda 5 perguntas rápidas (dias, horas, matérias por dia, dificuldades e revisão) e o app gera o cronograma completo do edital ${c ? `de <b>${esc(c.curto)}</b>` : 'do seu curso'}, semana por semana.</p></div>
    <a class="btn" href="#/calendario?montar=1">Montar meu cronograma</a></div>`;
}
