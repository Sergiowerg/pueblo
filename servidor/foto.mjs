// Guarda una foto nueva del mundo para que entrar sea rapido y la lista de acciones no crezca sin fin.
// Lo ejecuta GitHub cada poco. Usa una clave propia (CLAVE_MOTOR) que solo sirve para esto.
import { gzipSync, gunzipSync } from "node:zlib"; import { crearMundo, estadoNuevo, VERSION } from "../mundo.js";
const EMU = process.env.EMULADOR, clave = process.env.CLAVE_MOTOR; if (!clave) throw new Error("Falta CLAVE_MOTOR"); const FIREBASE = EMU ? { apiKey: "x" } : (await import("../config.js")).FIREBASE;
const ID = EMU ? "http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:" : "https://identitytoolkit.googleapis.com/v1/accounts:", BASE = EMU ? "http://127.0.0.1:9000/" : FIREBASE.databaseURL + "/", NS = EMU ? "&ns=en-este-pueblo-default-rtdb" : "";
const pide = async (u, o) => { const r = await fetch(u, { ...o, signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(`${o?.method ?? "GET"} ${u.split("?")[0]}: ${r.status}`); return r.json(); }, cuenta = (que, d) => pide(ID + que + "?key=" + FIREBASE.apiKey, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(d) });
const { idToken, localId } = await cuenta("signUp", { returnSecureToken: true }), db = (p, d, m = "PUT", q = "") => pide(`${BASE}${p}.json?auth=${idToken}${NS}${q}`, d === undefined ? undefined : { method: m, body: JSON.stringify(d) });
try {
  await db("motores/" + localId, clave); const vieja = await db("bandos/foto"), ts = Date.now() - 60000; let n = 0, f;
  if (vieja) { const w = crearMundo({ foto: { ts: vieja.ts, d: gunzipSync(Buffer.from(vieja.d, "base64")).toString() } }), l = await db("bandos/acciones", undefined, "GET", `&orderBy="ts"&startAt=${vieja.ts + 1}&endAt=${ts}`); for (const [k, h] of Object.entries(l ?? {}).sort((a, b) => a[1].ts - b[1].ts || (a[0] < b[0] ? -1 : 1))) { w.mete({ k, ...h }); n++; } w.avanza(ts); f = w.foto(); } else f = { ts, d: estadoNuevo(ts) };
  const d = gzipSync(f.d, { level: 9 }).toString("base64"); await db("bandos/foto", { ts: f.ts, v: VERSION, d }); console.log(`Foto guardada: ${n} acciones nuevas, ${Math.round(d.length / 1024)} KB`);
  const usadas = await db("bandos/acciones", undefined, "GET", `&orderBy="ts"&endAt=${f.ts - 1728e5}&limitToFirst=5000`), ks = Object.keys(usadas ?? {}); if (ks.length) { await db("bandos/acciones", Object.fromEntries(ks.map(k => [k, null])), "PATCH"); console.log(`${ks.length} acciones antiguas borradas`); }
} finally { await db("motores/" + localId, null).catch(() => {}); await cuenta("delete", { idToken }).catch(() => {}); }
