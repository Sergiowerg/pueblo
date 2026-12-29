// Une la web con Firebase: lee la foto del pueblo y las acciones, y manda las tuyas.
import { initializeApp, initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, signInAnonymously, connectAuthEmulator, getDatabase, connectDatabaseEmulator, forceWebSockets, goOffline, goOnline, ref, query, orderByChild, startAt, onChildAdded, onChildChanged, onValue, get, set, push, update, serverTimestamp } from "./vendor/firebase.js";
import initSqlJs from "./vendor/sql.js"; import { FIREBASE } from "./config.js"; import { crearMundo, VERSION } from "./mundo.js"; import { Mal } from "./motor.js";
// Solo para pruebas en local: http://localhost:3330/?emulador
const EMU = ["localhost", "127.0.0.1"].includes(location.hostname) && (new URLSearchParams(location.search).has("emulador") || sessionStorage.emulador) ? (sessionStorage.emulador = "1") : "";
const app = initializeApp(FIREBASE), auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] }); if (!EMU) forceWebSockets(); const db = getDatabase(app);
if (EMU) { connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true }); connectDatabaseEmulator(db, "127.0.0.1", 9000); }
const URLF = EMU ? "http://127.0.0.1:9000/foto.json?ns=en-este-pueblo-default-rtdb" : FIREBASE.databaseURL + "/foto.json";

let mundo, desfase = 0, oyente = () => {}, alCortar = () => {}, tiktok = null; const mias = new Map(), ahora = () => Date.now() + desfase;
const sinBase64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0)), abreZip = async b => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
async function monta() {
  const [r] = await Promise.all([fetch(URLF, { cache: "no-store" }), auth.authStateReady()]); const f = r.ok && await r.json(); if (!f) throw new Error("El pueblo está cerrado un momento. Vuelve a intentarlo.");
  if (f.v > VERSION) return nueva(f.v);
  const SQL = await initSqlJs({ locateFile: () => new URL("./vendor/sql-wasm.wasm", import.meta.url).href });
  const m = crearMundo({ SQL, foto: { ts: f.ts, bytes: await abreZip(sinBase64(f.d)) }, emitir: o => oyente(o) });
  onValue(ref(db, ".info/serverTimeOffset"), s => { desfase = s.val() ?? 0; }); let ya = false, tope; onValue(ref(db, ".info/connected"), s => { clearTimeout(tope); if (s.val()) { ya = true; alCortar(true); } else if (ya && !document.hidden) tope = setTimeout(() => alCortar(false), 4000); });
  onValue(ref(db, "foto/v"), s => { if (s.val() > VERSION) nueva(s.val()); });
  const q = query(ref(db, "acciones"), orderByChild("ts"), startAt(f.ts + 1));
  onChildAdded(q, s => llega(m, s)); onChildChanged(q, s => llega(m, s));
  // Sin conexion en vivo (el plan gratuito admite 100 a la vez) se ve el pueblo de la ultima foto
  await Promise.race([get(q), new Promise(s => setTimeout(s, 9000))]).catch(() => {}); m.avanza(ahora() - 4000); m.habla(); mundo = m; setInterval(() => m.avanza(ahora() - 4000), 5000);
  if (auth.currentUser) get(ref(db, "privado/tiktok/" + auth.currentUser.uid)).then(s => { tiktok = s.val(); }).catch(() => {});
}
// Hay una version nueva de la web: se recarga una vez
function nueva(v) { if (sessionStorage.version !== String(v)) { sessionStorage.version = v; location.reload(); } throw new Error("Hay una versión nueva. Recarga la página."); }
// Lo mio llega primero con la hora de mi reloj; se espera a la del servidor
function llega(m, s) { const v = s.val(), mia = mias.get(s.key), h = { k: s.key, ...v }; if (mia && !mia.ok) { mia.h = h; return; } const r = m.mete(h); if (mia && r) mia.fin(r); }
let turno = 0, listo; const espera = () => listo ??= monta().catch(e => { listo = null; throw e; });
const conYo = y => y && { ...y, tiktok };
async function manda(q, d) {
  await espera(); const u = auth.currentUser?.uid; if (!u) throw new Mal("Antes dinos cómo te llamas.", 401);
  d = JSON.stringify(d ?? {}); mundo.prueba({ u, q, d }, ahora());   // si no vale, avisa sin gastar nada
  const falta = turno - Date.now(); turno = Math.max(turno, Date.now()) + 400; if (falta > 0) await new Promise(r => setTimeout(r, falta));   // las reglas piden un respiro entre acciones
  const k = push(ref(db, "acciones")).key, dia = Math.floor(ahora() / 864e5) * 864e5, c = (await get(ref(db, "cupo/" + u))).val(), ts = serverTimestamp(); let fin; const p = new Promise(r => { fin = r; }); const mia = { fin }; mias.set(k, mia);
  try { await Promise.race([update(ref(db), { ["acciones/" + k]: { u, q, d, ts }, ["cupo/" + u]: { dia, n: c?.dia === dia ? c.n + 1 : 1, k, ts } }), new Promise((_, no) => setTimeout(() => no(new Mal("El pueblo está lleno o no hay conexión. Prueba en un rato.")), 12000))]); }
  catch (e) { mias.delete(k); if (e instanceof Mal) throw e; throw new Mal(c?.dia === dia && c.n >= 80 ? "Por hoy ya has hecho muchas cosas. Vuelve mañana." : "Vas muy rápido. Espera un momento."); }
  mia.ok = true; if (mia.h) { const r = mundo.mete(mia.h); if (r) fin(r); } const { r, error } = await p; mias.delete(k); if (error) throw error; return r;
}
const elYo = () => { const u = auth.currentUser?.uid; return u ? conYo(mundo.mira(j => j.yo(j.jugador(u)), ahora())) : null; };
export async function api(p, d) {
  await espera();
  if (p === "estado") return { ...mundo.mira(j => j.estado(), ahora()), yo: elYo() };
  if (p === "yo") return { yo: elYo() }; if (p === "ranking") return { ranking: mundo.mira(j => j.ranking(), ahora()) }; if (p === "diario") return { diario: mundo.mira(j => j.diario(), ahora()) };
  if (p === "entrar") {
    const tk = String(d.tiktok ?? "").trim().replace(/^@/, ""); if (tk && !/^[\w.]{2,24}$/.test(tk)) throw new Mal("Ese usuario de TikTok no parece válido.");
    mundo.prueba({ u: "nadie", q: "entrar", d: { nombre: d.nombre } }, ahora()); if (!auth.currentUser) await signInAnonymously(auth);
    const r = await manda("entrar", { nombre: d.nombre }); if (tk) await set(ref(db, "privado/tiktok/" + auth.currentUser.uid), tk).then(() => { tiktok = tk; }, () => {}); return { yo: conYo(r.yo) };
  }
  if (p.startsWith("accion/")) { const r = await manda(p.slice(7), d); return { ...r, yo: conYo(r.yo) }; }
  throw new Mal("No existe.", 404);
}
let clave = null;
export async function estudio(c, op, d = {}) {
  await espera(); if (!auth.currentUser) await signInAnonymously(auth);
  if (clave !== c) { try { await set(ref(db, "admins/" + auth.currentUser.uid), c); clave = c; } catch { throw new Mal("Clave incorrecta.", 403); } }
  if (op === "ver") return mundo.mira(j => j.guiones(/^\d{4}-\d\d-\d\d$/.test(d.dia ?? "") ? d.dia : undefined), ahora());
  return manda("jefe", { ...d, op });
}
export function vivo(f, corte) { oyente = f; alCortar = corte; }
// Con la pestana escondida un rato se suelta la conexion para dejar sitio a otra persona
let dormir; document.addEventListener("visibilitychange", () => { clearTimeout(dormir); if (document.hidden) dormir = setTimeout(() => goOffline(db), 45000); else goOnline(db); });
