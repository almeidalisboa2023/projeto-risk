// Simulados e redação (visão do aluno): iniciar simulado, treino de redação e histórico.
import { S, isAdmin } from '../state.js';
import { esc } from '../util.js';
import { historico } from './simulados.js';

const tem = () => { try { return !!JSON.parse(localStorage.getItem('risk-simulado') || 'null'); } catch { return false; } };

export async function render(el) {
  const andamento = tem();
  el.innerHTML = `<header class="pv-cab"><h1 class="pg-tit">Simulados e redação</h1><p class="muted">Treine no formato da prova</p></header>
  <div class="pv-grade">
    <section class="pv-card"><h2>Simulado</h2>
      <p class="muted">${andamento ? 'Você tem um simulado em andamento. Continue de onde parou.' : 'Escolha as matérias, o número de questões e o tempo. Ao final, você vê a nota e o que errou.'}</p>
      <div class="pv-bt"><a class="btn" href="#/simulado-treino">${andamento ? 'Continuar simulado' : 'Iniciar simulado'}</a><a class="btn sec" href="#/simulados-pdf">Simulados em PDF</a></div></section>
    <section class="pv-card"><h2>Treino de redação</h2>
      <p class="muted">Escreva sobre o tema, receba a análise na hora e guarde o texto para revisar.</p>
      <div class="pv-bt"><a class="btn sec" href="#/redacao">Escrever redação</a></div></section>
  </div>
  <section class="pv-card pv-hist"><h2>Histórico</h2><div id="pvHist"></div></section>`;
  historico(el.querySelector('#pvHist'));
}
