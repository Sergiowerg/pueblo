// El mundo es una foto (estado a una hora) mas la lista de acciones de despues, repetidas en orden.
import { crearMotor, estadoNuevo } from "./motor.js";
export const VERSION = 1;   // subela si cambia el motor: quien este dentro recarga solo
const antes = (a, b) => a.ts - b.ts || (a.k < b.k ? -1 : a.k > b.k ? 1 : 0);
export function crearMundo({ foto, emitir = () => {} }) {
  let m, mudo = true, reloj, ultimo; let hechos = []; const visto = new Set(), sale = o => { if (!mudo) emitir(o); };
  const monta = () => { m = crearMotor(foto.d, sale); reloj = foto.ts; ultimo = { ts: 0, k: "" }; };
  const corre = h => { m.avanza(h.ts); reloj = Math.max(reloj, h.ts); ultimo = h; return m.corre(h); }, avanza = t => { if (t > reloj) { m.avanza(t); reloj = t; } };
  // Si una accion llega tarde y ya se ha calculado algo posterior, se repite todo desde la foto
  function mete(h) {
    if (visto.has(h.k) || h.ts <= foto.ts) return null; visto.add(h.k); let i = hechos.length; while (i && antes(h, hechos[i - 1]) < 0) i--; hechos.splice(i, 0, h);
    if (i === hechos.length - 1 && (h.ts > reloj || antes(h, ultimo) > 0 && h.ts === reloj && ultimo.ts === reloj)) return corre(h);
    const q = mudo, hasta = reloj; mudo = true; monta(); let r = null; for (const x of hechos) { const y = corre(x); if (x === h) r = y; } avanza(hasta); mudo = q; sale({ todo: true }); return r;
  }
  monta(); return { mete, avanza, get motor() { return m; }, habla: () => { mudo = false; }, foto: () => ({ ts: reloj, d: m.guarda() }) };
}
export { estadoNuevo };
