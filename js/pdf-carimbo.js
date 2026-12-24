// Carimba o nome completo do aluno no cabeçalho de cada página de um PDF (simulados baixados ou impressos).
// As páginas são desenhadas com pdf.js, ganham uma faixa no topo com o nome e voltam a ser montadas em um novo PDF.
import { carregaPdfJs } from './pdf-questoes.js';

const ESC = 2;      // 2 px por ponto (144 dpi): boa leitura na impressão
const FAIXA = 26;   // altura da faixa do cabeçalho, em pontos

export async function carimbarPdf(dados, nome, progresso = () => {}) {
  const lib = await carregaPdfJs();
  const doc = await lib.getDocument({ data: new Uint8Array(dados) }).promise;
  const total = doc.numPages, paginas = [];
  const aluno = String(nome || '').replace(/\s+/g, ' ').trim().toUpperCase();
  for (let n = 1; n <= total; n++) {
    progresso(n, total);
    const pg = await doc.getPage(n), b = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: ESC });
    const cv = document.createElement('canvas'); cv.width = Math.round(vp.width); cv.height = Math.round(vp.height + FAIXA * ESC);
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cv.width, cv.height);
    await pg.render({ canvasContext: ctx, viewport: vp, transform: [1, 0, 0, 1, 0, FAIXA * ESC] }).promise;
    const fh = FAIXA * ESC;
    ctx.fillStyle = '#f1f2f4'; ctx.fillRect(0, 0, cv.width, fh);
    ctx.fillStyle = '#d6a83d'; ctx.fillRect(0, fh - 3, cv.width, 3);
    ctx.fillStyle = '#12151f'; ctx.textBaseline = 'middle';
    let tam = 12 * ESC; const fam = 'Montserrat, Arial, sans-serif';
    const dir = 'PROJETO R.I.S.K. · USO PESSOAL';
    ctx.font = `600 ${9 * ESC}px ${fam}`; const wDir = ctx.measureText(dir).width;
    const livre = cv.width - 28 * ESC - wDir - 16 * ESC;
    ctx.font = `800 ${tam}px ${fam}`;
    while (ctx.measureText(aluno).width > livre && tam > 7 * ESC) { tam -= 1; ctx.font = `800 ${tam}px ${fam}`; }
    ctx.textAlign = 'left'; ctx.fillText(aluno, 14 * ESC, (fh - 3) / 2);
    ctx.fillStyle = '#6b7280'; ctx.font = `600 ${9 * ESC}px ${fam}`; ctx.textAlign = 'right'; ctx.fillText(dir, cv.width - 14 * ESC, (fh - 3) / 2);
    const blob = await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.82));
    paginas.push({ w: cv.width, h: cv.height, pw: b.width, ph: b.height + FAIXA, jpg: new Uint8Array(await blob.arrayBuffer()) });
    cv.width = 1; cv.height = 1;
  }
  return montar(paginas);
}

function montar(paginas) {
  const enc = new TextEncoder(), partes = [], offs = []; let tam = 0;
  const put = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; partes.push(b); tam += b.length; };
  const obj = (i, corpo, stream) => { offs[i] = tam; put(`${i} 0 obj\n${corpo}\n`); if (stream) { put('stream\n'); put(stream); put('\nendstream\n'); } put('endobj\n'); };
  put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const id = (k) => ({ img: 4 + k * 3, cont: 5 + k * 3, pag: 6 + k * 3 });
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, `<< /Type /Pages /Kids [${paginas.map((_, k) => `${id(k).pag} 0 R`).join(' ')}] /Count ${paginas.length} >>`);
  obj(3, '<< /Producer (PROJETO R.I.S.K.) /Creator (PROJETO R.I.S.K.) >>');
  paginas.forEach((p, k) => {
    const { img, cont, pag } = id(k), w = p.pw.toFixed(2), h = p.ph.toFixed(2);
    obj(img, `<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpg.length} >>`, p.jpg);
    const c = `q ${w} 0 0 ${h} 0 0 cm /Im Do Q`;
    obj(cont, `<< /Length ${c.length} >>`, c);
    obj(pag, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im ${img} 0 R >> >> /Contents ${cont} 0 R >>`);
  });
  const N = 4 + paginas.length * 3, xr = tam;
  put(`xref\n0 ${N}\n0000000000 65535 f \n` + Array.from({ length: N - 1 }, (_, i) => String(offs[i + 1]).padStart(10, '0') + ' 00000 n \n').join(''));
  put(`trailer\n<< /Size ${N} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xr}\n%%EOF`);
  return new Blob(partes, { type: 'application/pdf' });
}
