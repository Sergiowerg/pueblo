// El pueblo es una foto (base de datos a una hora) mas la lista de acciones de despues.
// Cada navegador la repite en orden con el mismo motor: una accion que no cumple las reglas no hace nada en ninguno.
import { crearJuego, semilla, madrid, Mal } from "./motor.js"; import { abreBase } from "./base.js";
export const VERSION = 3, PASO = 3e5;   // sube VERSION si cambia el motor; el reloj del pueblo avanza cada 5 minutos
const dados = s => { let a = semilla(s); return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const antes = (a, b) => a.ts - b.ts || (a.k < b.k ? -1 : a.k > b.k ? 1 : 0);

export function crearMundo({ SQL, foto, emitir = () => {} }) {
  let juego, t, azar, mudo = true, reloj, ultimo, dia; const hechos = [], hecho = new Set();
  function monta() {
    juego?.cierra(); t = reloj = foto.ts; azar = dados("inicio" + t); ultimo = { ts: 0, k: "" };
    juego = crearJuego({ db: abreBase(SQL, foto.bytes), ahora: () => t, azar: () => azar(), emitir: o => { if (!mudo) emitir(o); } }); dia = juego.hoy();
  }
  function paso(T) {
    t = T; azar = dados("t" + T); const m = madrid(T);
    juego.tx(() => { juego.abreDia(); juego.tic(); if (m.hora >= 20) { juego.cerrarUrna(); juego.recuento(); } if (m.hora >= 9 && m.hora < 23 && semilla("e" + T) % 13 === 0) juego.evento(); });
    if (dia !== juego.hoy()) { dia = juego.hoy(); if (!mudo) emitir({ nuevodia: true }); }
  }
  function avanza(hasta) { for (let T = (Math.floor(reloj / PASO) + 1) * PASO; T <= hasta; T += PASO) { paso(T); reloj = T; } }
  const JEFE = { evento: d => ({ log: juego.evento(d.clase).log }), lio: () => ({ log: juego.lio()?.log ?? null }), suceso: d => juego.cambiarSuceso(d.clave), regalo: d => juego.regala(d), seguidores: d => juego.fijarSeguidores(d), modera: d => juego.modera(d.nombre) };
  // Las reglas de Firebase garantizan quien la manda (u), la hora (ts) y que solo el Estudio use "jefe"
  function ejecuta({ u, q, d }) {
    if (typeof d === "string") try { d = JSON.parse(d); } catch { throw new Mal("Formato no válido."); } if (!d || typeof d !== "object") throw new Mal("Formato no válido.");
    return juego.tx(() => {
      if (q === "entrar") return { yo: juego.yo(juego.jugador(juego.entrar(d, u))) };
      if (q === "jefe") { if (!Object.hasOwn(JEFE, d.op)) throw new Mal("No existe."); return JEFE[d.op](d); }
      const j = juego.jugador(u); if (!j) throw new Mal("Antes dinos cómo te llamas.", 401); return juego.actuar(j, q, d);
    });
  }
  function corre(h) { avanza(h.ts); t = h.ts; azar = dados(h.k); ultimo = h; reloj = Math.max(reloj, h.ts); try { return { r: ejecuta(h) }; } catch (e) { return { error: e instanceof Mal ? e : new Mal("Algo ha fallado. Prueba otra vez.") }; } }
  // Mete una accion. Si llega tarde y ya se ha calculado algo posterior, se repite todo desde la foto.
  function mete(h) {
    if (hecho.has(h.k) || h.ts <= foto.ts) return null; hecho.add(h.k); let i = hechos.length; while (i && antes(h, hechos[i - 1]) < 0) i--; hechos.splice(i, 0, h);
    if (i === hechos.length - 1 && h.ts > reloj || antes(h, ultimo) > 0 && h.ts === reloj && ultimo.ts === reloj) return corre(h);
    const m = mudo; mudo = true; const hasta = reloj; monta(); let r = null; for (const x of hechos) { const y = corre(x); if (x === h) r = y; } avanza(hasta); mudo = m; if (!mudo) emitir({ nuevodia: true }); return r;
  }
  const mira = (f, hora) => { const m = mudo, a = t, z = azar; mudo = true; t = Math.max(reloj, hora ?? reloj); azar = dados("mira" + t); try { return juego.mira(() => f(juego)); } finally { mudo = m; t = a; azar = z; } };
  monta();
  return { mete, avanza, mira, prueba: (h, hora) => mira(() => ejecuta(h), hora), habla: () => { mudo = false; }, foto: () => ({ ts: reloj, bytes: juego.db.saca() }), cierra: () => juego.cierra() };
}
