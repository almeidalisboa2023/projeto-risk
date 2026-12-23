// Simulados e redação (visão do aluno): iniciar simulado, treino de redação e histórico.
import { esc } from '../util.js';
import { atual, historico } from '../simulado-sem.js';

export async function render(el) {
  const sim = atual(), andamento = !!sim && !sim.feito, pronto = !!sim && !!sim.feito;
  el.innerHTML = `<header class="pv-cab"><h1 class="pg-tit">Simulados e redação</h1><p class="muted">Treine no formato da prova</p></header>
  <div class="pv-grade">
    <section class="pv-card"><h2>Simulado semanal</h2>
      <p class="muted">${andamento ? `${sim.titulo}: ${sim.n} questões geradas. Responda no app ou baixe o PDF.` : pronto ? `${sim.titulo} concluído: ${sim.feito.acertos} acertos em ${sim.feito.feitas} questões.` : 'Gerado do banco de questões. Responda no app ou baixe o PDF e lance depois no gabarito interativo.'}</p>
      <div class="pv-bt"><a class="btn" href="#/simulado-sem">${andamento ? 'Abrir simulado' : pronto ? 'Ver resultado' : 'Gerar simulado'}</a><a class="btn sec" href="#/simulados-pdf">Simulados em PDF</a></div></section>
    <section class="pv-card"><h2>Treino de redação</h2>
      <p class="muted">Escreva sobre o tema, receba a análise na hora e guarde o texto para revisar.</p>
      <div class="pv-bt"><a class="btn sec" href="#/redacao">Escrever redação</a></div></section>
  </div>
  <section class="pv-card pv-hist"><h2>Histórico</h2><div id="pvHist"></div></section>`;
  const h = historico();
  el.querySelector('#pvHist').innerHTML = h.length ? h.slice().reverse().slice(0, 12).map((x) => `<div class="pv-lin"><b>${esc(x.titulo)}</b><span>${String(x.data).split('-').reverse().join('/')}</span><em>${x.acertos}/${x.feitas} · ${x.feitas ? Math.round((x.acertos / x.feitas) * 100) : 0}%</em></div>`).join('') : '<p class="muted">Seus simulados concluídos aparecerão aqui.</p>';
}
