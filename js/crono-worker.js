// Relógio em segundo plano: o navegador desacelera os temporizadores de abas minimizadas,
// mas mensagens de um worker continuam chegando a cada segundo.
setInterval(() => postMessage(1), 1000);
