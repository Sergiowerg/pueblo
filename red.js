// Une el juego con Firebase: registro, foto del mundo, acciones y posiciones de la gente.
import { initializeApp, initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, connectAuthEmulator, getDatabase, connectDatabaseEmulator, forceWebSockets, goOffline, goOnline, ref, query, orderByChild, startAt, onChildAdded, onChildChanged, onChildRemoved, onValue, onDisconnect, off, get, set, remove, push, update, serverTimestamp } from "./vendor/firebase-juego.js";
import { FIREBASE } from "./config.js"; import { crearMundo, VERSION } from "./mundo.js";
const EMU = ["localhost", "127.0.0.1"].includes(location.hostname) && (new URLSearchParams(location.search).has("emulador") || sessionStorage.emulador) ? (sessionStorage.emulador = "1") : "";
const app = initializeApp(FIREBASE, "mundo-partido"), auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] }); if (!EMU) forceWebSockets(); const db = getDatabase(app);
if (EMU) { connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true }); connectDatabaseEmulator(db, "127.0.0.1", 9000); }
const RAIZ = "bandos/", URLF = EMU ? "http://127.0.0.1:9000/bandos/foto.json?ns=en-este-pueblo-default-rtdb" : FIREBASE.databaseURL + "/bandos/foto.json", MAX = 20000;
let desfase = 0, mundo; export const ahora = () => Date.now() + desfase, uid = () => auth.currentUser?.uid ?? null;
const abre = async t => new Response(new Blob([Uint8Array.from(atob(t), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
const nueva = v => { if (sessionStorage.vbandos !== String(v)) { sessionStorage.vbandos = v; location.reload(); } throw new Error("Hay una versión nueva. Recarga la página."); };
export async function monta({ emitir, corte }) {
  const [r] = await Promise.all([fetch(URLF, { cache: "no-store" }), auth.authStateReady()]), f = r.ok && await r.json(); if (!f) throw new Error("El mundo está cerrado un momento. Vuelve a intentarlo."); if (f.v > VERSION) nueva(f.v);
  const m = crearMundo({ foto: { ts: f.ts, d: await abre(f.d) }, emitir }); onValue(ref(db, ".info/serverTimeOffset"), s => { desfase = s.val() ?? 0; });
  let ya = false, tope; onValue(ref(db, ".info/connected"), s => { clearTimeout(tope); if (s.val()) { ya = true; corte(true); } else if (ya && !document.hidden) tope = setTimeout(() => corte(false), 4000); }); onValue(ref(db, RAIZ + "foto/v"), s => { if (s.val() > VERSION) nueva(s.val()); });
  const q = query(ref(db, RAIZ + "acciones"), orderByChild("ts"), startAt(f.ts + 1)), llega = s => { const h = { k: s.key, ...s.val() }, mia = mias.get(s.key); if (mia && !mia.ok) { mia.h = h; return; } const r = m.mete(h); if (mia && r) mia.fin(r); };
  onChildAdded(q, llega); onChildChanged(q, llega); await Promise.race([get(q), new Promise(s => setTimeout(s, 9000))]).catch(() => {}); m.avanza(ahora() - 3000); m.habla(); mundo = m; setInterval(() => m.avanza(ahora() - 3000), 2000); return m;
}
// ---------- mandar acciones ----------
const mias = new Map(); let ultima = 0, cuenta = null, manda = Promise.resolve();
async function envia(d, q = "o") {
  const u = uid(); if (!u) throw new Error("Antes tienes que registrarte."); d = JSON.stringify(d); const falta = ultima + 420 - Date.now(); if (falta > 0) await new Promise(r => setTimeout(r, falta)); ultima = Date.now();
  if (cuenta?.u !== u) cuenta = { u, ...((await get(ref(db, RAIZ + "cupo/" + u))).val() ?? { dia: 0, n: 0 }) }; const dia = Math.floor(ahora() / 864e5) * 864e5, n = cuenta.dia === dia ? cuenta.n + 1 : 1; if (n > MAX) throw new Error("Por hoy ya está bien. Vuelve mañana.");
  const k = push(ref(db, RAIZ + "acciones")).key, ts = serverTimestamp(), mia = {}; const p = new Promise(r => { mia.fin = r; }); mias.set(k, mia);
  try { await Promise.race([update(ref(db, RAIZ), { ["acciones/" + k]: { u, q, d, ts }, ["cupo/" + u]: { dia, n, k, ts } }), new Promise((_, no) => setTimeout(() => no(new Error("lento")), 12000))]); } catch (e) { mias.delete(k); cuenta = null; throw new Error(e.message === "lento" ? "No hay conexión o el mundo está lleno." : "No se ha podido enviar. Espera un momento."); }
  Object.assign(cuenta, { dia, n }); mia.ok = true; if (mia.h) { const r = mundo.mete(mia.h); if (r) mia.fin(r); } const r = await p; mias.delete(k); return r;
}
export const lote = (d, q) => { const p = manda.then(() => envia(d, q)); manda = p.catch(() => {}); return p; };
// ---------- buzon ---------- cada quien lee lo suyo; todo junto solo lo lee quien lleva el juego
const buzon = () => ref(db, RAIZ + "buzon/" + uid());
export async function misSugerencias() { if (!uid()) return []; const v = (await get(buzon())).val(); return Object.values(v?.m ?? {}).sort((a, b) => b.ts - a.ts); }
export async function sugiere(c, t) {
  if (!uid()) throw new Error("Entra en tu cuenta para escribir."); const r = buzon(), v = (await get(r)).val() ?? { n: 0 }, q = v.ult ? v.ult + 3e5 - ahora() : 0; if (q > 0) throw new Error(`Puedes mandar otra en ${Math.ceil(q / 6e4)} min.`); if (v.n >= 40) throw new Error("Ya has mandado 40. Gracias por tantas ideas.");
  const k = push(r).key, ts = serverTimestamp(); try { await update(r, { ult: ts, k, n: v.n + 1, ["m/" + k]: { c, t, ts } }); } catch { throw new Error("No se ha podido enviar. Prueba otra vez."); }
}
// ---------- registro ---------- sin correo: el apodo se convierte en una direccion que no existe
const correo = async n => { const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("partido:" + n.trim().toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "")))); return [...h.slice(0, 14)].map(b => b.toString(16).padStart(2, "0")).join("") + "@jugador.invalid"; };
const DICE = { "auth/invalid-credential": "Ese apodo y esa contraseña no coinciden.", "auth/wrong-password": "Ese apodo y esa contraseña no coinciden.", "auth/user-not-found": "Ese apodo no existe.", "auth/email-already-in-use": "Ese apodo ya está cogido.", "auth/weak-password": "La contraseña necesita al menos 6 letras o números.", "auth/too-many-requests": "Demasiados intentos. Espera un rato.", "auth/network-request-failed": "No hay conexión.", "auth/operation-not-allowed": "El registro está cerrado ahora mismo." };
const dilo = e => { throw new Error(DICE[e.code] ?? "No se ha podido entrar. Prueba otra vez."); };
export async function registra(n, c, b, a) {
  if (!/^[\p{L}\p{N}_.]{3,14}$/u.test(n)) throw new Error("El apodo lleva de 3 a 14 letras o números, sin espacios."); const m = await correo(n);
  if (!uid() || mundo.motor.jugador(uid())) try { await createUserWithEmailAndPassword(auth, m, c); } catch (e) { if (e.code !== "auth/email-already-in-use") dilo(e); await signInWithEmailAndPassword(auth, m, c).catch(() => dilo(e)); if (mundo.motor.jugador(uid())) return; }
  const r = await lote({ en: [n, b, a] }); if (r.error) throw new Error(r.error);
}
export async function entra(n, c) { await signInWithEmailAndPassword(auth, await correo(n), c).catch(dilo); }
export async function sal() { quitaPos(); await signOut(auth); }
export async function admin(clave) { await set(ref(db, "admins/" + uid()), clave); }
// ---------- posiciones ---------- por zonas, para no recibir a todo el mundo
export const gente = new Map(); let oigo = new Map(), miz = -1;
export function escucha(zonas) {
  for (const [z, q] of oigo) if (!zonas.includes(z)) { off(q); oigo.delete(z); for (const [u, g] of gente) if (g.zona === z) gente.delete(u); }
  for (const z of zonas) if (!oigo.has(z)) { const q = ref(db, `${RAIZ}pos/${z}`), f = s => { const u = s.key, v = String(s.val()).split(","); if (u === uid()) return; const [x, y, w, r, golpe] = v.map(Number); if ([x, y, w, r].every(Number.isFinite)) gente.set(u, { x, y, z: w, r, golpe, item: v[5] ?? "", zona: z, ts: Date.now() }); }; onChildAdded(q, f); onChildChanged(q, f); onChildRemoved(q, s => { if (gente.get(s.key)?.zona === z) gente.delete(s.key); }); oigo.set(z, q); }
}
export function ponPos(z, t) { const u = uid(); if (!u) return; const r = ref(db, `${RAIZ}pos/${z}/${u}`); if (miz !== z) { quitaPos(); miz = z; onDisconnect(r).remove(); } set(r, t).catch(() => {}); }
export function quitaPos() { const u = uid(); if (miz >= 0 && u) { const r = ref(db, `${RAIZ}pos/${miz}/${u}`); onDisconnect(r).cancel(); remove(r).catch(() => {}); } miz = -1; }
let dormir; document.addEventListener("visibilitychange", () => { clearTimeout(dormir); if (document.hidden) dormir = setTimeout(() => { miz = -1; goOffline(db); }, 60000); else goOnline(db); });
