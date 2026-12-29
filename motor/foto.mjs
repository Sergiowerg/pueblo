// Guarda una foto nueva del pueblo para que entrar sea rapido y la lista de acciones no crezca sin fin.
// Lo ejecuta GitHub cada poco. Usa una clave propia (CLAVE_MOTOR) que solo sirve para esto.
import "./nodo.mjs"; import { readFileSync } from "node:fs"; import { gzipSync, gunzipSync } from "node:zlib";
import initSqlJs from "../vendor/sql.js"; import { abreBase } from "../base.js"; import { crearJuego } from "../motor.js"; import { crearMundo, VERSION } from "../mundo.js"; import { FIREBASE } from "../config.js"; import { seguidoresAhora } from "./tiktok.mjs";
const EMU = process.env.EMULADOR, clave = process.env.CLAVE_MOTOR; if (!clave) throw new Error("Falta CLAVE_MOTOR");
const ID = EMU ? "http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:" : "https://identitytoolkit.googleapis.com/v1/accounts:", B = EMU ? "http://127.0.0.1:9000/" : FIREBASE.databaseURL + "/", NS = EMU ? "&ns=en-este-pueblo-default-rtdb" : "";
const pide = async (u, o) => { const r = await fetch(u, { ...o, signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(`${o?.method ?? "GET"} ${u.split("?")[0]}: ${r.status}`); return r.json(); };
const cuenta = (que, d) => pide(ID + que + "?key=" + FIREBASE.apiKey, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(d) });
const { idToken, localId } = await cuenta("signUp", { returnSecureToken: true });
const db = (p, d, m = "PUT", q = "") => pide(`${B}${p}.json?auth=${idToken}${NS}${q}`, d === undefined ? undefined : { method: m, body: JSON.stringify(d) });
try {
  await db("motores/" + localId, clave); const vieja = await db("foto"), SQL = await initSqlJs({ wasmBinary: readFileSync(new URL("../vendor/sql-wasm.wasm", import.meta.url)) }), ts = Date.now() - 60000; let bytes, n = 0, hora = ts, antes = null;
  if (vieja) {
    const m = crearMundo({ SQL, foto: { ts: vieja.ts, bytes: gunzipSync(Buffer.from(vieja.d, "base64")) } }), l = await db("acciones", undefined, "GET", `&orderBy="ts"&startAt=${vieja.ts + 1}&endAt=${ts}`);
    for (const [k, h] of Object.entries(l ?? {}).sort((a, b) => a[1].ts - b[1].ts || (a[0] < b[0] ? -1 : 1))) { m.mete({ k, ...h }); n++; } m.avanza(ts); ({ bytes, ts: hora } = m.foto()); antes = m.mira(j => j.expansion().seguidores);
  } else { const b = abreBase(SQL); crearJuego({ db: b, ahora: () => ts }); bytes = b.saca(); }
  const d = gzipSync(bytes, { level: 9 }).toString("base64"); await db("foto", { ts: hora, v: VERSION, d }); console.log(`Foto guardada: ${n} acciones nuevas, ${Math.round(d.length / 1024)} KB`);
  const usadas = await db("acciones", undefined, "GET", `&orderBy="ts"&endAt=${hora - 2 * 864e5}&limitToFirst=2000`), ks = Object.keys(usadas ?? {}); if (ks.length) { await db("acciones", Object.fromEntries(ks.map(k => [k, null])), "PATCH"); console.log(`${ks.length} acciones antiguas borradas`); }
  // Si TikTok falla, el pueblo sigue igual y se vuelve a intentar en la siguiente
  try {
    const s = await seguidoresAhora(db, { clave: process.env.TIKTOK_CLAVE, secreto: process.env.TIKTOK_SECRETO });
    if (s != null && antes != null && s !== antes) {
      const k = "tk" + Date.now().toString(36), sv = { ".sv": "timestamp" };
      await db("", { ["acciones/" + k]: { u: localId, q: "jefe", d: JSON.stringify({ op: "seguidores", seguidores: s }), ts: sv }, ["cupo/" + localId]: { dia: Math.floor(Date.now() / 864e5) * 864e5, n: 1, k, ts: sv } }, "PATCH"); await db("cupo/" + localId, null).catch(() => {});
      console.log(`Seguidores: de ${antes} a ${s}`);
    } else if (s != null) console.log(`Seguidores: siguen en ${s}`);
  } catch (e) { console.log("::warning::" + e.message); }
} finally { await db("motores/" + localId, null).catch(() => {}); await cuenta("delete", { idToken }).catch(() => {}); }
