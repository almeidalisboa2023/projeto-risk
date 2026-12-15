// Chave de cada questão pelo enunciado (hash FNV-1a). Separada para não carregar o conteúdo das matérias.
import { norm } from '../util.js';
export const chaveQ = (p) => { let h = 2166136261; for (const c of norm(p)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); };
