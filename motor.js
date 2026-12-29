// Motor del pueblo. Sin red: solo base de datos (SQLite en memoria) y logica.
// Lo ejecuta cada navegador con la misma lista de acciones, asi que todo tiene que salir igual en todas partes:
// la hora y el azar llegan de fuera (ver mundo.js).
import { ENERGIA, TIPOS, OFICIOS, NIVELES, nivelDe, aspectoValido, aspectoAzar, celda, paisaje, juntoAlAgua, espiral, barrioDe, L, NOMBRE_PAISAJE } from "./reglas.js";
import { SUCESOS, ORDEN, USOS } from "./sucesos.js";

export const PROTA = "Leo";
const INICIALES = 9, TOPE_POR_VEZ = 50, POR_DEFECTO = 10;
const COL = ["#ff4d5e", "#ff8a1f", "#ffc928", "#35b86b", "#1fa9c9", "#3f6fe0", "#8b55d6", "#e64f9c"];
const VETO = /(put[aoi]|mierd|cabron|gilipol|cono$|^cono|polla|maric|nazi|hitler|violad|follar|subnormal|retrasad|negrat|zorra|fuck|nigg|porno)/i;
// Misiones: que hecho las hace avanzar y cuantas veces
const MISIONES = {
  construir2: { texto: "Construye 2 edificios", meta: 2, puntos: 20, vale: h => h.que === "construir" },
  parque: { texto: "Construye un parque", meta: 1, puntos: 15, vale: h => h.que === "construir" && h.tipo === "parque" },
  casa: { texto: "Construye una casa", meta: 1, puntos: 15, vale: h => h.que === "construir" && h.tipo === "casa" },
  tienda: { texto: "Construye una tienda", meta: 1, puntos: 15, vale: h => h.que === "construir" && h.tipo === "tienda" },
  granja: { texto: "Construye una granja", meta: 1, puntos: 15, vale: h => h.que === "construir" && h.tipo === "granja" },
  pegado: { texto: "Construye pegado a otro edificio", meta: 1, puntos: 15, vale: h => h.que === "construir" && h.pegado },
  agua: { texto: "Construye junto al agua", meta: 1, puntos: 25, vale: h => h.que === "construir" && h.agua, si: c => c.agua },
  votar: { texto: "Vota qué pasa hoy", meta: 1, puntos: 10, vale: h => h.que === "votar", si: c => c.urna },
  suceso: { texto: "Haz algo en el evento de hoy", meta: 1, puntos: 20, vale: h => h.que === "suceso", si: c => c.suceso },
  leo: { texto: `Saluda a ${PROTA} en la plaza`, meta: 1, puntos: 10, vale: h => h.que === "saludar" && h.a === 0 },
  vecinos: { texto: "Saluda a 2 vecinos", meta: 2, puntos: 20, vale: h => h.que === "saludar" && h.a > 0, si: c => c.vecinos >= 4 },
};
export class Mal extends Error { constructor(m, c = 400) { super(m); this.code = c; } }
export const semilla = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^ (h >>> 16)) >>> 0; };
const fmt = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Madrid", dateStyle: "short", timeStyle: "medium" });
export const madrid = ms => { const [d, h] = fmt.format(ms).split(" "); return { dia: d, hora: +h.slice(0, 2), min: +h.slice(3, 5) }; };
const masDias = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
const lunes = d => masDias(d, -((new Date(d).getUTCDay() + 6) % 7));

export function crearJuego({ db, ahora = Date.now, azar = Math.random, emitir = () => {} }) {
  db.exec(`PRAGMA foreign_keys=ON;
  CREATE TABLE IF NOT EXISTS ajustes(k TEXT PRIMARY KEY, v INTEGER);
  CREATE TABLE IF NOT EXISTS barrios(bx INTEGER, bz INTEGER, dia TEXT, PRIMARY KEY(bx,bz));
  CREATE TABLE IF NOT EXISTS familias(id INTEGER PRIMARY KEY, nombre TEXT UNIQUE COLLATE NOCASE, color TEXT, puntos INTEGER DEFAULT 0, creado INTEGER);
  CREATE TABLE IF NOT EXISTS jugadores(id INTEGER PRIMARY KEY, token TEXT UNIQUE, nombre TEXT UNIQUE COLLATE NOCASE, tiktok TEXT, dia TEXT, energia INTEGER, familia INTEGER REFERENCES familias(id), aspecto TEXT, puntos INTEGER DEFAULT 0);
  CREATE INDEX IF NOT EXISTS jf ON jugadores(familia);
  CREATE TABLE IF NOT EXISTS edificios(id INTEGER PRIMARY KEY, x INTEGER, z INTEGER, tipo TEXT, hp INTEGER, dueno INTEGER REFERENCES jugadores(id), familia INTEGER REFERENCES familias(id), creado INTEGER, UNIQUE(x,z));
  CREATE INDEX IF NOT EXISTS ef ON edificios(familia);
  CREATE TABLE IF NOT EXISTS golpes(dia TEXT, jugador INTEGER, edificio INTEGER, PRIMARY KEY(dia,jugador,edificio));
  CREATE TABLE IF NOT EXISTS saludos(dia TEXT, de INTEGER, a INTEGER, PRIMARY KEY(dia,de,a));
  CREATE TABLE IF NOT EXISTS candidatos(jugador INTEGER PRIMARY KEY, oficio TEXT, ts INTEGER);
  CREATE TABLE IF NOT EXISTS apoyos(votante INTEGER, oficio TEXT, a INTEGER, PRIMARY KEY(votante,oficio));
  CREATE TABLE IF NOT EXISTS cargos(jugador INTEGER PRIMARY KEY, oficio TEXT, desde TEXT);
  CREATE TABLE IF NOT EXISTS trabajos(dia TEXT, jugador INTEGER, PRIMARY KEY(dia,jugador));
  CREATE TABLE IF NOT EXISTS mojados(dia TEXT, jugador INTEGER, por TEXT, PRIMARY KEY(dia,jugador));
  CREATE TABLE IF NOT EXISTS cisternas(dia TEXT, jugador INTEGER, PRIMARY KEY(dia,jugador));
  CREATE TABLE IF NOT EXISTS misiones(dia TEXT, jugador INTEGER, clave TEXT, van INTEGER DEFAULT 0, PRIMARY KEY(dia,jugador,clave));
  CREATE TABLE IF NOT EXISTS aportes(semana TEXT, familia INTEGER, puntos INTEGER, PRIMARY KEY(semana,familia));
  CREATE TABLE IF NOT EXISTS retos(dia TEXT PRIMARY KEY, meta INTEGER, van INTEGER DEFAULT 0);
  CREATE TABLE IF NOT EXISTS cronica(id INTEGER PRIMARY KEY, ts INTEGER, dia TEXT, clase TEXT, quien TEXT, texto TEXT, peso INTEGER);
  CREATE INDEX IF NOT EXISTS cd ON cronica(dia);
  CREATE INDEX IF NOT EXISTS cq ON cronica(quien);
  CREATE TABLE IF NOT EXISTS urnas(dia TEXT PRIMARY KEY, opciones TEXT, ganadora TEXT);
  CREATE TABLE IF NOT EXISTS votos(dia TEXT, jugador INTEGER, opcion TEXT, PRIMARY KEY(dia,jugador));
  CREATE TABLE IF NOT EXISTS sucesos(dia TEXT PRIMARY KEY, n INTEGER, clave TEXT, meta INTEGER, van INTEGER DEFAULT 0, fin TEXT, tragados TEXT DEFAULT '[]', prox INTEGER, lios INTEGER DEFAULT 0);
  CREATE TABLE IF NOT EXISTS participa(dia TEXT, jugador INTEGER, veces INTEGER, PRIMARY KEY(dia,jugador));`);
  // columnas que no existian en la primera version
  const cols = db.prepare("PRAGMA table_info(edificios)").all().map(c => c.name); for (const [c, t] of [["escala", "INTEGER DEFAULT 0"], ["oro", "INTEGER DEFAULT 0"], ["estilo", "TEXT"], ["flores", "INTEGER DEFAULT 0"], ["guarda", "TEXT"]]) if (!cols.includes(c)) db.exec(`ALTER TABLE edificios ADD COLUMN ${c} ${t}`);
  if (!db.prepare("PRAGMA table_info(jugadores)").all().some(c => c.name === "desde")) db.exec("ALTER TABLE jugadores ADD COLUMN desde TEXT");
  db.exec("UPDATE edificios SET tipo='parque',hp=2 WHERE dueno IS NOT NULL AND tipo IN ('vater','estatua')");   // un rato se pudieron construir; ahora son unicos
  for (const u of db.prepare("SELECT dia,opciones FROM urnas WHERE ganadora IS NULL").all()) if (!JSON.parse(u.opciones).every(o => Object.hasOwn(SUCESOS, o))) { db.prepare("DELETE FROM votos WHERE dia=?").run(u.dia); db.prepare("DELETE FROM urnas WHERE dia=?").run(u.dia); }
  const q = {}; const Q = s => q[s] ??= db.prepare(s);
  const uno = (s, ...a) => Q(s).get(...a), todos = (s, ...a) => Q(s).all(...a), run = (s, ...a) => Q(s).run(...a);
  const tx = f => { db.exec("SAVEPOINT s"); try { const r = f(); db.exec("RELEASE s"); return r; } catch (e) { db.exec("ROLLBACK TO s; RELEASE s"); throw e; } };
  // mirar sin tocar: lo que se cree por el camino se deshace
  const mira = f => { db.exec("SAVEPOINT m"); try { return f(); } finally { db.exec("ROLLBACK TO m; RELEASE m"); } };
  const elige = a => a[Math.floor(azar() * a.length)], hoy = () => madrid(ahora()).dia;
  const ajuste = (k, d) => uno("SELECT v FROM ajustes WHERE k=?", k)?.v ?? d, ajusta = (k, v) => run("INSERT INTO ajustes VALUES(?,?) ON CONFLICT DO UPDATE SET v=excluded.v", k, v);
  let efecto = null;

  const lista = f => "('" + Object.keys(TIPOS).filter(k => f(TIPOS[k])).join("','") + "')", FIJOS = lista(t => t.fijo), QUIETOS = lista(t => t.fijo || t === TIPOS.faro), GRANDES = lista(t => t.lado === 2);
  const hay = (x, z) => !!uno(`SELECT 1 FROM edificios WHERE (x=? AND z=?) OR (tipo IN ${GRANDES} AND x IN (?,?) AND z IN (?,?)) LIMIT 1`, x, z, x, x - 1, z, z - 1);
  const ED = `SELECT e.id,e.x,e.z,e.tipo,e.hp,e.familia,e.escala,e.oro,e.estilo,e.flores,e.guarda,j.nombre dueno FROM edificios e LEFT JOIN jugadores j ON j.id=e.dueno`;
  const FA = `SELECT f.id,f.nombre,f.color,f.puntos,(SELECT count(*) FROM jugadores j WHERE j.familia=f.id) miembros,(SELECT count(*) FROM edificios e WHERE e.familia=f.id) casas,coalesce((SELECT puntos FROM aportes a WHERE a.familia=f.id AND a.semana=?),0) semana FROM familias f`;
  const edificio = id => uno(ED + " WHERE e.id=?", id), familia = id => uno(FA + " WHERE f.id=?", lunes(hoy()), id);
  // a quien tiran por el vater no puede hacer nada hasta el dia siguiente
  const mojado = id => uno("SELECT por FROM mojados WHERE dia=? AND jugador=?", hoy(), id)?.por ?? null;
  const vecino = j => ({ id: j.id, nombre: j.nombre, familia: j.familia, nivel: nivelDe(j.puntos), oficio: uno("SELECT oficio FROM cargos WHERE jugador=?", j.id)?.oficio ?? null, aspecto: typeof j.aspecto === "string" ? JSON.parse(j.aspecto) : j.aspecto, mojado: mojado(j.id) });
  function anota(clase, quien, texto, peso = 1) {
    const ts = ahora(), r = run("INSERT INTO cronica(ts,dia,clase,quien,texto,peso) VALUES(?,?,?,?,?,?)", ts, hoy(), clase, quien, texto, peso);
    return { id: Number(r.lastInsertRowid), ts, clase, quien, texto };
  }

  // --- barrios y nubes
  const abierto = (x, z) => !!uno("SELECT 1 FROM barrios WHERE bx=? AND bz=?", barrioDe(x), barrioDe(z));
  function libres() {
    const o = new Set(todos("SELECT x,z,tipo FROM edificios").flatMap(e => TIPOS[e.tipo].lado === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => (e.x + a) + "," + (e.z + b)) : [e.x + "," + e.z])), l = [];
    for (const { bx, bz } of todos("SELECT bx,bz FROM barrios")) for (let a = 1; a < L; a++) for (let b = 1; b < L; b++) { const x = bx * L + a, z = bz * L + b; if (celda(x, z) === "solar" && !o.has(x + "," + z)) l.push([x, z]); }
    return l;
  }
  const siguienteBarrio = () => { for (const [x, z] of espiral()) if (!uno("SELECT 1 FROM barrios WHERE bx=? AND bz=?", x, z)) return [x, z]; };
  function expansion() {
    const seguidores = ajuste("seguidores", 0), por = ajuste("por", POR_DEFECTO), n = uno("SELECT count(*) n FROM barrios").n - INICIALES, meta = (n + 1) * por;
    return { seguidores, por, meta, faltan: Math.max(0, meta - seguidores), siguiente: siguienteBarrio(), barrios: n + INICIALES };
  }
  function fijarSeguidores({ seguidores, por }) {
    const ok = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;
    if (!ok(seguidores, 0, 1e9)) throw new Mal("Pon un número de seguidores válido.");
    if (por != null && !ok(por, 1, 1e6)) throw new Mal("Pon cada cuántos seguidores crece el pueblo.");
    const r = tx(() => {
      ajusta("seguidores", seguidores); if (por != null) ajusta("por", por);
      const objetivo = Math.min(INICIALES + Math.floor(seguidores / ajuste("por", POR_DEFECTO)), uno("SELECT count(*) n FROM barrios").n + TOPE_POR_VEZ), nuevos = [];
      while (uno("SELECT count(*) n FROM barrios").n < objetivo) { const [x, z] = siguienteBarrio(); run("INSERT INTO barrios VALUES(?,?,?)", x, z, hoy()); nuevos.push([x, z]); }
      const r = { expansion: expansion() };
      if (nuevos.length) { r.barrios = nuevos; r.log = anota("nubes", null, nuevos.length === 1 ? `Ya somos ${seguidores.toLocaleString("es-ES", { useGrouping: "always" })}. Las nubes se han apartado y detrás había ${NOMBRE_PAISAJE[paisaje(...nuevos[0])]}.` : `Ya somos ${seguidores.toLocaleString("es-ES", { useGrouping: "always" })}. Las nubes se han apartado y han aparecido ${nuevos.length} barrios.`, 5); }
      return r;
    });
    emitir(r); return r;
  }

  const pon = (x, z, tipo, dueno, fam) => Number(run("INSERT INTO edificios(x,z,tipo,hp,dueno,familia,creado) VALUES(?,?,?,?,?,?,?)", x, z, tipo, TIPOS[tipo].hp, dueno, fam, ahora()).lastInsertRowid);
  const nuevaFam = nombre => Number(run("INSERT INTO familias(nombre,color,creado) VALUES(?,?,?)", nombre, COL[uno("SELECT count(*) n FROM familias").n % COL.length], ahora()).lastInsertRowid);

  if (!uno("SELECT 1 FROM barrios LIMIT 1")) tx(() => {
    const g = espiral(); for (let i = 0; i < INICIALES; i++) run("INSERT INTO barrios VALUES(?,?,?)", ...g.next().value, hoy());
    const f = ["García", "Bloques", "Luna"].map(nuevaFam);
    [[9, 12, "casa", 0], [9, 9, "casa", 1], [16, 12, "casa", 2], [12, 9, "tienda"], [13, 16, "parque"], [16, 9, "torre"], [8, 14, "granja"], [11, 16, "casa", 0], [17, 14, "casa", 1], [14, 8, "casa"], [7, 11, "panaderia"], [18, 11, "parque"]]
      .forEach(([x, z, t, i]) => pon(x, z, t, null, i == null ? null : f[i]));
    anota("inicio", null, `${PROTA} ha llegado al pueblo. Todo parece normal... de momento.`, 1);
  });

  // --- jugadores
  const limpia = (s, min, max, que) => {
    s = String(s ?? "").normalize("NFC").trim().replace(/\s+/g, " ");
    if (s.length < min || s.length > max || !/^[\p{L}\p{N} _.-]+$/u.test(s)) throw new Mal(`${que}: de ${min} a ${max} letras o números.`);
    if (VETO.test(s.normalize("NFD").replace(/[\u0300-\u036f\s_.-]/g, ""))) throw new Mal(`${que}: elige otro, ese no vale.`);
    return s;
  };
  function entrar({ nombre }, uid) {
    nombre = limpia(nombre, 2, 16, "Nombre"); if (uno("SELECT 1 FROM jugadores WHERE token=?", uid)) throw new Mal("Ya tienes un habitante.");
    if (uno("SELECT 1 FROM jugadores WHERE nombre=?", nombre) || nombre.toLowerCase() === PROTA.toLowerCase()) throw new Mal("Ese nombre ya está cogido.", 409);
    run("INSERT INTO jugadores(token,nombre,dia,energia,aspecto,desde) VALUES(?,?,?,?,?,?)", uid, nombre, hoy(), ENERGIA, JSON.stringify(aspectoAzar(azar)), hoy());
    emitir({ vecinos: [vecino(jugador(uid))], log: anota("llega", nombre, `${nombre} se ha mudado al pueblo.`, 2) }); return uid;
  }
  function jugador(token) {
    if (!token) return null;
    const j = uno("SELECT * FROM jugadores WHERE token=?", token); if (!j) return null;
    if (j.dia !== hoy()) { run("UPDATE jugadores SET dia=?,energia=? WHERE id=?", hoy(), ENERGIA, j.id); j.dia = hoy(); j.energia = ENERGIA; }
    return j;
  }
  function misiones(j) {
    const d = hoy(); let l = todos("SELECT clave,van FROM misiones WHERE dia=? AND jugador=? ORDER BY rowid", d, j.id);
    if (!l.length) {
      const c = { agua: libres().some(p => juntoAlAgua(...p)), urna: !urna().ganadora, vecinos: uno("SELECT count(*) n FROM jugadores").n, suceso: !suceso().fin };
      const k = Object.keys(MISIONES).filter(k => !MISIONES[k].si || MISIONES[k].si(c)), h = [0, 1, 2].map(i => semilla(`${d}/${j.id}/${i}`));
      for (let i = 0; i < 3; i++) run("INSERT INTO misiones(dia,jugador,clave) VALUES(?,?,?)", d, j.id, k.splice(h[i] % k.length, 1)[0]);
      l = todos("SELECT clave,van FROM misiones WHERE dia=? AND jugador=? ORDER BY rowid", d, j.id);
    }
    return l.map(m => ({ texto: MISIONES[m.clave].texto, van: m.van, meta: MISIONES[m.clave].meta, puntos: MISIONES[m.clave].puntos }));
  }
  const yo = j => { if (!j) return null; const n = nivelDe(j.puntos); return { ...vecino(j), energia: j.energia, max: ENERGIA, puntos: j.puntos, desde: NIVELES[n - 1], hasta: NIVELES[n] ?? null, voto: uno("SELECT opcion FROM votos WHERE dia=? AND jugador=?", hoy(), j.id)?.opcion ?? null, usos: usos(j), trabajado: !!uno("SELECT 1 FROM trabajos WHERE dia=? AND jugador=?", hoy(), j.id), candidatura: uno("SELECT oficio FROM candidatos WHERE jugador=?", j.id)?.oficio ?? null, apoyos: Object.fromEntries(todos("SELECT oficio,a FROM apoyos WHERE votante=?", j.id).map(r => [r.oficio, r.a])), misiones: misiones(j) }; };
  const gasta = (j, n = 1) => { if (!run("UPDATE jugadores SET energia=energia-? WHERE id=? AND energia>=?", n, j.id, n).changes) throw new Mal(j.energia ? `Necesitas ${n} de energía y te queda ${j.energia}.` : "Te has quedado sin energía. Mañana tendrás más."); j.energia -= n; };
  const casaDe = id => { const e = Number.isInteger(id) && uno("SELECT * FROM edificios WHERE id=?", id); if (!e) throw new Mal("Ese edificio ya no existe.", 404); return e; };

  // Suma puntos a la persona y a su familia, y hace avanzar misiones y reto comun
  function suma(j, n) { run("UPDATE jugadores SET puntos=puntos+? WHERE id=?", n, j.id); j.puntos += n; if (j.familia) { run("UPDATE familias SET puntos=puntos+? WHERE id=?", n, j.familia); run("INSERT INTO aportes VALUES(?,?,?) ON CONFLICT DO UPDATE SET puntos=puntos+excluded.puntos", lunes(hoy()), j.familia, n); } }
  function premia(j, pts, hecho, r) {
    const antes = nivelDe(j.puntos), hechas = []; misiones(j); if (pts) suma(j, pts);
    for (const m of todos("SELECT clave,van FROM misiones WHERE dia=? AND jugador=?", hoy(), j.id)) { const M = MISIONES[m.clave]; if (m.van < M.meta && M.vale(hecho)) { run("UPDATE misiones SET van=van+1 WHERE dia=? AND jugador=? AND clave=?", hoy(), j.id, m.clave); if (m.van + 1 === M.meta) { suma(j, M.puntos); hechas.push(`${M.texto}: +${M.puntos} puntos`); } } }
    if (hecho.que === "construir") {
      const a = reto(); run("UPDATE retos SET van=van+1 WHERE dia=?", hoy()); r.reto = reto();
      if (a.van + 1 === a.meta) { run("UPDATE jugadores SET energia=min(energia+2,?) WHERE dia=?", ENERGIA + 2, hoy()); j.energia = Math.min(j.energia + 2, ENERGIA + 2); r.log2 = anota("reto", null, `Reto del día conseguido: ${a.meta} edificios entre todos. 2 de energía extra para cada uno.`, 4); r.recarga = true; }
    }
    const n = nivelDe(j.puntos); if (n > antes) r.vecinos = [vecino(j)]; if (j.familia) r.familias = [...(r.familias ?? []).filter(f => f.id !== j.familia), familia(j.familia)];
    r.priv = { hechas, subida: n > antes ? n : null }; return r;
  }
  function reto(d = hoy()) {
    let r = uno("SELECT meta,van FROM retos WHERE dia=?", d);
    if (!r) { const ayer = uno("SELECT count(DISTINCT quien) n FROM cronica WHERE dia=? AND quien IS NOT NULL", masDias(d, -1)).n; run("INSERT INTO retos(dia,meta) VALUES(?,?)", d, Math.max(10, ayer * 3)); r = uno("SELECT meta,van FROM retos WHERE dia=?", d); }
    return r;
  }

  const acciones = {
    construir(j, { x, z, tipo }) {
      if (!Object.hasOwn(TIPOS, tipo)) throw new Mal("No sé construir eso."); const T = TIPOS[tipo];
      if (T.oculto) throw new Mal("No sé construir eso."); if (T.unico) throw new Mal("Ese es único: solo hay uno en el pueblo.");
      if (nivelDe(j.puntos) < T.nivel) throw new Mal(`Para eso necesitas ser nivel ${T.nivel}.`, 403);
      if (![x, z].every(n => Number.isInteger(n) && Math.abs(n) < 1e5) || celda(x, z) !== "solar") throw new Mal("Ahí no se puede construir.");
      if (!abierto(x, z)) throw new Mal("Ese barrio sigue bajo las nubes.", 403);
      const agua = juntoAlAgua(x, z); if (tipo === "faro" && !agua) throw new Mal("El faro va junto al agua.");
      if (hay(x, z)) throw new Mal("Ese solar ya está ocupado.", 409);
      const pegado = !!uno("SELECT 1 FROM edificios WHERE (x=? AND z IN (?,?)) OR (z=? AND x IN (?,?)) LIMIT 1", x, z - 1, z + 1, z, x - 1, x + 1);
      gasta(j, T.coste); const id = pon(x, z, tipo, j.id, tipo === "casa" ? j.familia : null);
      return premia(j, 10 * T.coste, { que: "construir", tipo, agua, pegado }, { edificios: [edificio(id)], log: anota("construir", j.nombre, `${j.nombre} ha construido ${T.un}.`, T.nivel >= 5 ? 3 : 1) });
    },
    destruir(j, { id }) {
      const e = casaDe(id), d = hoy(), mio = e.dueno === j.id, un = TIPOS[e.tipo].un; if (TIPOS[e.tipo].unico) throw new Mal("Es único en el pueblo. No se puede tirar."); if (e.tipo === "recuerdo") throw new Mal("Es un recuerdo del pueblo. No se puede tirar.");
      if (!mio && e.guarda === d) throw new Mal("La policía lo vigila hoy. Prueba mañana.");
      if (!mio && uno("SELECT 1 FROM golpes WHERE dia=? AND jugador=? AND edificio=?", d, j.id, id)) throw new Mal("Hoy ya le has dado. Hace falta más gente para tirarlo.");
      gasta(j); run("INSERT OR IGNORE INTO golpes VALUES(?,?,?)", d, j.id, id);
      const hp = mio ? 0 : e.hp - 1;
      if (hp > 0) { run("UPDATE edificios SET hp=? WHERE id=?", hp, id); return { edificios: [edificio(id)], log: anota("golpe", j.nombre, `${j.nombre} le ha pegado a ${un}. Aguanta ${hp} ${hp > 1 ? "golpes" : "golpe"} más.`) }; }
      run("DELETE FROM edificios WHERE id=?", id); const f = e.familia && familia(e.familia);
      return { borrados: [id], familias: f ? [f] : [], log: anota("derribo", j.nombre, `${j.nombre} ha derribado ${un}${f ? ` de la familia ${f.nombre}` : ""}.`, 4) };
    },
    reparar(j, { id }) {
      const e = casaDe(id); if (e.hp >= TIPOS[e.tipo].hp) throw new Mal("Está como nuevo, no hace falta.");
      gasta(j); run("UPDATE edificios SET hp=hp+1 WHERE id=?", id);
      return premia(j, 10, { que: "reparar" }, { edificios: [edificio(id)], log: anota("reparar", j.nombre, `${j.nombre} ha reparado ${TIPOS[e.tipo].un}.`) });
    },
    fundar(j, { nombre, id }) {
      nombre = limpia(nombre, 2, 18, "Apellido");
      const e = id ? casaDe(id) : uno("SELECT * FROM edificios WHERE tipo='casa' AND familia IS NULL AND dueno=? LIMIT 1", j.id);
      if (!e) throw new Mal("Primero construye una casa para la familia.");
      if (e.tipo !== "casa" || e.familia) throw new Mal("Ahí ya vive alguien.");
      if (e.dueno && e.dueno !== j.id) throw new Mal("Esa casa es de otra persona.");
      if (uno("SELECT 1 FROM familias WHERE nombre=?", nombre)) throw new Mal("Ya hay una familia con ese apellido.", 409);
      gasta(j); const antes = j.familia, f = nuevaFam(nombre);
      run("UPDATE edificios SET familia=? WHERE id=?", f, e.id); run("UPDATE jugadores SET familia=? WHERE id=?", f, j.id); j.familia = f;
      return premia(j, 20, { que: "fundar" }, { edificios: [edificio(e.id)], vecinos: [vecino(j)], familias: antes ? [familia(antes)] : [], log: anota("familia", j.nombre, `La familia ${nombre} se ha mudado al pueblo.`, 3) });
    },
    unirse(j, { familia: id }) {
      const f = Number.isInteger(id) && familia(id); if (!f) throw new Mal("Esa familia ya no existe.", 404);
      if (j.familia === id) throw new Mal("Ya eres de esa familia.");
      const antes = j.familia; run("UPDATE jugadores SET familia=? WHERE id=?", id, j.id); j.familia = id;
      return { vecinos: [vecino(j)], familias: [familia(id), antes && familia(antes)].filter(Boolean), log: anota("unirse", j.nombre, `${j.nombre} se ha unido a la familia ${f.nombre}.`, 2) };
    },
    votar(j, { opcion }) {
      const u = urna(); if (u.ganadora) throw new Mal("La votación de hoy ya está cerrada.");
      if (!u.opciones.some(o => o.id === opcion)) throw new Mal("Esa opción no está en la votación.");
      const nuevo = !uno("SELECT 1 FROM votos WHERE dia=? AND jugador=?", hoy(), j.id);
      run("INSERT INTO votos VALUES(?,?,?) ON CONFLICT DO UPDATE SET opcion=excluded.opcion", hoy(), j.id, opcion);
      return nuevo ? premia(j, 5, { que: "votar" }, { urna: urna() }) : { urna: urna() };
    },
    saludar(j, { a }) {
      if (a === j.id) throw new Mal("Saludarte a ti no cuenta."); const v = a === 0 ? { nombre: PROTA } : Number.isInteger(a) && uno("SELECT nombre FROM jugadores WHERE id=?", a);
      if (!v) throw new Mal("Ese vecino ya no está.", 404);
      if (!run("INSERT OR IGNORE INTO saludos VALUES(?,?,?)", hoy(), j.id, a).changes) throw new Mal(`Hoy ya has saludado a ${v.nombre}.`);
      const n = uno("SELECT count(*) n FROM saludos WHERE dia=? AND de=?", hoy(), j.id).n;
      return premia(j, n <= 5 ? 2 : 0, { que: "saludar", a }, { saludo: { de: j.nombre, idDe: j.id, a, nombre: v.nombre } });
    },
    // una vez al dia, Leo o cualquier vecino se va por el vater
    cisterna(j, { id, a }) {
      if (casaDe(id).tipo !== "vater") throw new Mal("Eso no tiene cisterna.");
      if (!run("INSERT OR IGNORE INTO cisternas VALUES(?,?)", hoy(), j.id).changes) throw new Mal("Hoy ya has tirado de la cadena. Mañana, otra vez.");
      if (a) {
        if (a === j.id) throw new Mal("No te tires a ti."); const v = Number.isInteger(a) && uno("SELECT * FROM jugadores WHERE id=?", a); if (!v) throw new Mal("Ese vecino ya no está.", 404);
        if (!run("INSERT OR IGNORE INTO mojados VALUES(?,?,?)", hoy(), a, j.nombre).changes) throw new Mal(`Hoy ya han tirado a ${v.nombre}.`);
        return premia(j, 2, { que: "cisterna" }, { cisterna: id, tirado: a, vecinos: [vecino(v)], log: anota("cisterna", j.nombre, `${j.nombre} ha tirado a ${v.nombre} por el váter gigante. Hoy ya no puede hacer nada.`, 3) });
      }
      return premia(j, 2, { que: "cisterna" }, { cisterna: id, log: anota("cisterna", j.nombre, `${j.nombre} ha tirado a ${PROTA} por el váter gigante.`, 2) });
    },
    // pegar al monstruo o arreglar lo que ha cambiado en el pueblo
    ayudar(j) {
      const s = suceso(), S = SUCESOS[s.clave]; if (S.clase === "poder") throw new Mal("Hoy toca usar el poder con un edificio.");
      if (s.fin) throw new Mal("El evento de hoy ya ha terminado. Mañana hay otro.");
      gasta(j); return avanza(j, 10, `${j.nombre} ${S.hizo}.`, {});
    },
    poder(j, { id, x, z }) {
      const s = suceso(), S = SUCESOS[s.clave]; if (S.clase !== "poder") throw new Mal("Hoy no hay poderes.");
      if (!usos(j)) throw new Mal("Ya has gastado el poder de hoy.");
      const e = casaDe(id), un = TIPOS[e.tipo].un; if (TIPOS[e.tipo].fijo) throw new Mal("Con los recuerdos y los edificios únicos no funciona.");
      if (s.clave === "crecer") { if (e.escala >= 3) throw new Mal("Ese ya no puede crecer más."); run("UPDATE edificios SET escala=escala+1 WHERE id=?", id); return avanza(j, 5, `${j.nombre} ha hecho crecer ${un}.`, { edificios: [id] }); }
      if (s.clave === "oro") { if (e.oro) throw new Mal("Ese ya es de oro."); run("UPDATE edificios SET oro=1 WHERE id=?", id); return avanza(j, 5, `${j.nombre} ha convertido ${un} en oro.`, { edificios: [id] }); }
      if (![x, z].every(n => Number.isInteger(n) && Math.abs(n) < 1e5) || celda(x, z) !== "solar") throw new Mal("Ahí no cabe.");
      if (!abierto(x, z)) throw new Mal("Ese barrio sigue bajo las nubes.", 403); if (e.tipo === "faro" && !juntoAlAgua(x, z)) throw new Mal("El faro va junto al agua.");
      if (hay(x, z)) throw new Mal("Ese solar ya está ocupado.", 409);
      if (s.clave === "fuerza") { run("UPDATE edificios SET x=?,z=? WHERE id=?", x, z, id); return avanza(j, 5, `${j.nombre} ha levantado ${un} y lo ha puesto en otro sitio.`.replace(/(una .+?) y lo/, "$1 y la"), { edificios: [id] }); }
      const n = pon(x, z, e.tipo, j.id, null); run("UPDATE edificios SET escala=?,oro=? WHERE id=?", e.escala, e.oro, n); return avanza(j, 5, `${j.nombre} ha clonado ${un}.`, { edificios: [n] });
    },
    // --- oficios
    presentarse(j, { oficio }) {
      if (oficio == null) { if (!run("DELETE FROM candidatos WHERE jugador=?", j.id).changes) throw new Mal("No te habías presentado a nada."); run("DELETE FROM apoyos WHERE a=?", j.id); run("DELETE FROM cargos WHERE jugador=?", j.id); return { vecinos: [vecino(j)], elecciones: elecciones() }; }
      if (!Object.hasOwn(OFICIOS, oficio)) throw new Mal("Ese oficio no existe."); if (!j.puntos) throw new Mal("Haz algo por el pueblo antes de presentarte: construye, saluda o ayuda.");
      if (uno("SELECT oficio FROM candidatos WHERE jugador=?", j.id)?.oficio === oficio) throw new Mal("Ya te has presentado.");
      run("DELETE FROM apoyos WHERE a=?", j.id); run("DELETE FROM cargos WHERE jugador=?", j.id); run("INSERT INTO candidatos VALUES(?,?,?) ON CONFLICT DO UPDATE SET oficio=excluded.oficio,ts=excluded.ts", j.id, oficio, ahora());
      return { vecinos: [vecino(j)], elecciones: elecciones(), log: anota("candidato", j.nombre, `${j.nombre} se presenta a ${OFICIOS[oficio].nombre.toLowerCase()}.`, 2) };
    },
    elegir(j, { oficio, a }) {
      if (!j.puntos) throw new Mal("Haz algo por el pueblo antes de votar: construye, saluda o ayuda."); if (a === j.id) throw new Mal("No vale votarte a ti.");
      if (!Number.isInteger(a) || uno("SELECT oficio FROM candidatos WHERE jugador=?", a)?.oficio !== oficio) throw new Mal("Esa persona no se presenta a ese oficio.");
      run("INSERT INTO apoyos VALUES(?,?,?) ON CONFLICT DO UPDATE SET a=excluded.a", j.id, oficio, a); return { elecciones: elecciones() };
    },
    trabajar(j, { id }) {
      const o = uno("SELECT oficio FROM cargos WHERE jugador=?", j.id)?.oficio; if (!o) throw new Mal("Todavía no tienes oficio. Preséntate y que te voten.");
      if (!run("INSERT OR IGNORE INTO trabajos VALUES(?,?)", hoy(), j.id).changes) throw new Mal("Hoy ya has trabajado. Mañana más.");
      const e = OFICIOS[o].en && casaDe(id), un = e && TIPOS[e.tipo].un, dice = t => anota("trabajo", j.nombre, `${j.nombre} ${t}`, 3), hecho = { que: "trabajar" };
      if (o === "consejo") { const s = suceso(), S = SUCESOS[s.clave]; if (s.fin || S.clase === "poder") throw new Mal("Hoy no hace falta ayuda en el evento."); return avanza(j, 10, `${j.nombre}, del consejo, ${S.hizo}.`, {}); }
      if (o === "alcaldia") { efecto = { clase: "fiesta", en: null, hasta: ahora() + 45000 }; return premia(j, 10, hecho, { efecto, log: dice("ha convocado una fiesta en la plaza.") }); }
      if (o === "panaderia") { run("UPDATE jugadores SET energia=min(energia+1,?) WHERE dia=?", ENERGIA + 2, hoy()); j.energia = Math.min(j.energia + 1, ENERGIA + 2); return premia(j, 10, hecho, { recarga: true, pan: true, log: dice("ha repartido pan. 1 de energía extra para quien haya entrado hoy.") }); }
      if (o === "bomberos") { if (e.hp >= TIPOS[e.tipo].hp) throw new Mal("Ese está como nuevo. Busca uno dañado."); run("UPDATE edificios SET hp=? WHERE id=?", TIPOS[e.tipo].hp, id); }
      if (o === "policia") { if (TIPOS[e.tipo].fijo) throw new Mal("Ese no lo puede tirar nadie."); if (e.guarda === hoy()) throw new Mal("Ese ya está vigilado."); run("UPDATE edificios SET guarda=? WHERE id=?", hoy(), id); }
      if (o === "jardineria") { if (e.flores) throw new Mal("Ese ya tiene flores."); run("UPDATE edificios SET flores=1 WHERE id=?", id); }
      return premia(j, 10, hecho, { edificios: [edificio(id)], log: dice({ bomberos: `ha dejado como nuevo ${un}.`, policia: `vigila hoy ${un}.`, jardineria: `ha llenado de flores ${un}.` }[o]) });
    },
    aspecto(j, d) {
      const a = aspectoValido(d); if (!a) throw new Mal("Ese aspecto no es válido.");
      j.aspecto = JSON.stringify(a); run("UPDATE jugadores SET aspecto=? WHERE id=?", j.aspecto, j.id); return { vecinos: [vecino(j)] };
    },
  };
  function actuar(j, que, datos) {
    if (!Object.hasOwn(acciones, que)) throw new Mal("Acción desconocida.", 404);
    const por = mojado(j.id); if (por) throw new Mal(`${por} te ha tirado por el váter. Hoy no puedes hacer nada. Vuelve mañana.`);
    const antes = { ...j }; let r; try { r = tx(() => acciones[que](j, datos ?? {})); } catch (e) { Object.assign(j, antes); throw e; }
    const { priv, ...pub } = r; emitir(pub); return { yo: yo(j), ...pub, ...priv };
  }

  // --- el evento del dia
  const activos = d => uno("SELECT count(DISTINCT quien) n FROM cronica WHERE dia=? AND quien IS NOT NULL", d).n;
  const cerca = l => l.sort((a, b) => Math.hypot(a[0] - 12.5, a[1] - 12.5) - Math.hypot(b[0] - 12.5, b[1] - 12.5))[0];
  const recuerdo = estilo => { const l = cerca(libres()); if (!l) return []; const id = pon(...l, "recuerdo", null, null); run("UPDATE edificios SET estilo=? WHERE id=?", estilo, id); return [edificio(id)]; };
  // --- elecciones: los votos se quedan puestos y se cuentan una vez al dia, a partir de las 20:00
  const aspirantes = () => todos("SELECT c.jugador id,c.oficio,j.nombre,(SELECT count(*) FROM apoyos a WHERE a.a=c.jugador AND a.oficio=c.oficio) votos,(SELECT 1 FROM cargos g WHERE g.jugador=c.jugador AND g.oficio=c.oficio) cargo FROM candidatos c JOIN jugadores j ON j.id=c.jugador WHERE j.dia>=? ORDER BY votos DESC,c.ts,c.jugador", masDias(hoy(), -7));
  function elecciones() { const r = Object.fromEntries(Object.keys(OFICIOS).map(k => [k, []])); for (const { oficio, ...c } of aspirantes()) r[oficio]?.push({ ...c, cargo: !!c.cargo }); return r; }
  function recuento() {
    const n = Date.parse(hoy()) / 864e5; if (ajuste("recuento", 0) === n) return; ajusta("recuento", n);
    const antes = new Map(todos("SELECT jugador,oficio FROM cargos").map(c => [c.jugador, c.oficio])), todosC = elecciones(), nuevos = [], ahoraC = new Map();
    for (const [k, O] of Object.entries(OFICIOS)) for (const c of todosC[k].filter(c => c.votos).slice(0, O.plazas)) { ahoraC.set(c.id, k); if (antes.get(c.id) !== k) nuevos.push(`${c.nombre} (${O.nombre.toLowerCase()})`); }
    const cambia = [...new Set([...antes.keys(), ...ahoraC.keys()])].filter(i => antes.get(i) !== ahoraC.get(i)); if (!cambia.length) return;
    for (const i of cambia) { run("DELETE FROM cargos WHERE jugador=?", i); if (ahoraC.has(i)) run("INSERT INTO cargos VALUES(?,?,?)", i, ahoraC.get(i), hoy()); }
    emitir({ vecinos: cambia.map(i => vecino(uno("SELECT * FROM jugadores WHERE id=?", i))), elecciones: elecciones(), cargos: true, log: nuevos.length ? anota("cargos", null, `Se han contado los votos. Estrenan oficio: ${nuevos.join(", ")}.`, 5) : null });
  }
  // --- quien ha llegado y que ha hecho
  function ranking() {
    const d1 = uno("SELECT min(dia) d FROM cronica").d, h = {}; for (const r of todos("SELECT quien,clase,count(*) n FROM cronica WHERE quien IS NOT NULL GROUP BY quien,clase")) (h[r.quien.toLowerCase()] ??= {})[r.clase] = r.n;
    const s = Object.fromEntries(todos("SELECT de,count(*) n FROM saludos GROUP BY de").map(r => [r.de, r.n])), v = Object.fromEntries(todos("SELECT jugador,count(*) n FROM votos GROUP BY jugador").map(r => [r.jugador, r.n]));
    return todos("SELECT * FROM jugadores ORDER BY puntos DESC,id LIMIT 500").map(j => ({ ...vecino(j), puntos: j.puntos, desde: 1 + Math.round((Date.parse(j.desde ?? d1) - Date.parse(d1)) / 864e5), hechos: { ...h[j.nombre.toLowerCase()], saludar: s[j.id] ?? 0, votar: v[j.id] ?? 0 } }));
  }
  // Pone en el pueblo un edificio pedido en los comentarios
  function regala({ tipo }) {
    if (!Object.hasOwn(TIPOS, tipo) || !TIPOS[tipo].idea) throw new Mal("Eso no es una idea de los comentarios."); if (uno("SELECT 1 FROM edificios WHERE tipo=?", tipo)) throw new Mal("Ese ya está en el pueblo, y solo hay uno.");
    const s = new Set(libres().map(String)), l = cerca(libres().filter(([x, z]) => [[1, 0], [0, 1], [1, 1]].every(([a, b]) => s.has((x + a) + "," + (z + b))))); if (!l) throw new Mal("No hay sitio: hacen falta cuatro solares libres juntos.");
    const r = tx(() => ({ edificios: [edificio(pon(...l, tipo, null, null))], idea: l, log: anota("idea", null, `Lo pedisteis en los comentarios y aquí está: ${TIPOS[tipo].un}.`, 5) })); emitir(r); return r;
  }
  const usos = j => SUCESOS[suceso().clave].clase === "poder" ? USOS - (uno("SELECT veces FROM participa WHERE dia=? AND jugador=?", hoy(), j.id)?.veces ?? 0) : 0;
  const visto = s => ({ dia: s.dia, n: s.n, clave: s.clave, meta: s.meta, van: s.van, fin: s.fin, tragados: JSON.parse(s.tragados).length });
  const despues = k => ORDEN[(ORDEN.indexOf(k) + 1) % ORDEN.length];
  function suceso(d = hoy()) {
    let s = uno("SELECT * FROM sucesos WHERE dia=?", d); if (s) return s;
    for (const v of todos("SELECT * FROM sucesos WHERE fin IS NULL AND dia<?", d)) {
      run("UPDATE sucesos SET fin='pierde' WHERE dia=?", v.dia); anota("fin", null, SUCESOS[v.clave].pierde, 4); if (SUCESOS[v.clave].clase !== "poder") recuerdo("huella");
    }
    const u = uno("SELECT clave FROM sucesos ORDER BY dia DESC LIMIT 1")?.clave, g = uno("SELECT ganadora g FROM urnas WHERE dia=?", masDias(d, -1))?.g;
    return abreSuceso(d, g && Object.hasOwn(SUCESOS, g) ? g : u ? despues(u) : ORDEN[0]);
  }
  function abreSuceso(d, clave) {
    const n = uno("SELECT count(*) n FROM sucesos").n + 1, a = activos(masDias(d, -1)), meta = SUCESOS[clave].clase === "poder" ? Math.max(1, a) : Math.max(4, a * 2);
    run("INSERT INTO sucesos(dia,n,clave,meta,prox) VALUES(?,?,?,?,?)", d, n, clave, meta, ahora() + 36e5); anota("suceso", null, SUCESOS[clave].llega, 7); return uno("SELECT * FROM sucesos WHERE dia=?", d);
  }
  // Cada persona que participa sube un poco la meta: con mas gente cuesta mas, pero siempre se puede
  function avanza(j, pts, texto, { edificios = [] }) {
    const d = hoy(), poder = SUCESOS[suceso().clave].clase === "poder";
    if (run("INSERT OR IGNORE INTO participa VALUES(?,?,0)", d, j.id).changes && !suceso().fin) run("UPDATE sucesos SET meta=meta+? WHERE dia=?", poder ? 2 : 3 - (suceso().meta === 4 ? 1 : 0), d);
    run("UPDATE participa SET veces=veces+1 WHERE dia=? AND jugador=?", d, j.id); run("UPDATE sucesos SET van=min(van+1,meta) WHERE dia=?", d);
    const s = suceso(), S = SUCESOS[s.clave], r = { edificios: edificios.map(edificio), borrados: [], log: anota("ayuda", j.nombre, texto), golpe: true };
    if (!s.fin && s.van >= s.meta) {
      run("UPDATE sucesos SET fin='gana',tragados='[]' WHERE dia=?", d);
      for (const e of JSON.parse(s.tragados)) { const l = hay(e.x, e.z) ? cerca(libres()) : [e.x, e.z]; if (!l) continue; const id = pon(...l, e.tipo, e.dueno, e.familia); run("UPDATE edificios SET escala=?,oro=? WHERE id=?", e.escala, e.oro, id); r.edificios.push(edificio(id)); }
      r.edificios.push(...recuerdo(s.clave)); r.log2 = anota("fin", null, S.gana, 7);
    }
    r.suceso = visto(suceso()); return premia(j, pts, { que: "suceso" }, r);
  }
  // Lo que hace el evento por su cuenta cada hora
  const LIOS = {
    tragon(r) { const l = todos(`SELECT * FROM edificios WHERE tipo NOT IN ${FIJOS}`); if (l.length <= 6) return; const e = elige(l), s = suceso(); run("DELETE FROM edificios WHERE id=?", e.id); run("UPDATE sucesos SET tragados=? WHERE dia=?", JSON.stringify([...JSON.parse(s.tragados), e]), s.dia); r.borrados.push(e.id); if (e.familia) r.familias.push(familia(e.familia)); r.en = [e.x, e.z]; return `El Tragón se ha comido ${TIPOS[e.tipo].un}.`; },
    gusano(r) { const e = elige(todos(`SELECT * FROM edificios WHERE tipo NOT IN ${QUIETOS}`)), l = elige(libres()); if (!e || !l) return; run("UPDATE edificios SET x=?,z=? WHERE id=?", ...l, e.id); r.en = l; r.edificios.push(edificio(e.id)); return `El Gusano ha arrastrado ${TIPOS[e.tipo].un} por debajo del suelo.`; },
    dragon(r) { const e = elige(todos(`SELECT * FROM edificios WHERE hp>1 AND tipo NOT IN ${FIJOS}`)); if (!e) return; r.en = [e.x, e.z]; dana(e, 1, r); return `El Dragón ha chamuscado ${TIPOS[e.tipo].un}.`; },
    robot(r) { const l = elige(libres()); if (!l) return; r.en = l; r.edificios.push(edificio(pon(...l, "torre", null, null))); return "El Robot ha construido otra torre sin puerta."; },
    lava(r) { const e = elige(todos(`SELECT * FROM edificios WHERE hp>1 AND tipo NOT IN ${FIJOS}`)); if (!e) return; r.en = [e.x, e.z]; dana(e, 1, r); return `La lava ha quemado ${TIPOS[e.tipo].un}.`; },
    portal(r) { const l = elige(libres()); if (!l) return; const t = elige(["casa", "tienda", "noria", "castillo", "piscina"]); r.en = l; r.edificios.push(edificio(pon(...l, t, null, null))); return `Del portal ha caído ${TIPOS[t].un}.`; },
  };
  function lio() {
    const s = suceso(), r = { edificios: [], borrados: [], familias: [] }; if (s.fin || !LIOS[s.clave]) return null;
    tx(() => { const t = LIOS[s.clave](r); if (t) { r.log = anota("lio", null, t, 3); run("UPDATE sucesos SET lios=lios+1 WHERE dia=?", s.dia); } });
    if (!r.log) return null; r.suceso = visto(suceso()); r.salto = r.en; delete r.en; emitir(r); return r;
  }
  // Se llama cada poco: abre el evento del dia y, de 9 a 23, deja que haga de las suyas (5 veces como mucho)
  function tic() { const s = suceso(), h = madrid(ahora()).hora; if (s.fin || ahora() < s.prox) return null; run("UPDATE sucesos SET prox=? WHERE dia=?", ahora() + 36e5, s.dia); return h >= 9 && h < 23 && s.lios < 5 ? lio() : null; }
  function cambiarSuceso(clave) {
    if (!Object.hasOwn(SUCESOS, clave)) throw new Mal("No existe ese evento."); const d = hoy(); suceso();
    tx(() => { const s = uno("SELECT * FROM sucesos WHERE dia=?", d); for (const e of JSON.parse(s.tragados)) if (!hay(e.x, e.z)) pon(e.x, e.z, e.tipo, e.dueno, e.familia); run("DELETE FROM sucesos WHERE dia=?", d); run("DELETE FROM participa WHERE dia=?", d); run("DELETE FROM cronica WHERE dia=? AND clase='suceso'", d); abreSuceso(d, clave); });
    emitir({ nuevodia: true }); return visto(suceso());
  }

  // --- votacion diaria: decide el evento de manana
  function urna(d = hoy()) {
    let u = uno("SELECT * FROM urnas WHERE dia=?", d);
    if (!u) {
      const ya = [suceso().clave, ...todos("SELECT clave FROM sucesos ORDER BY dia DESC LIMIT 7").map(s => s.clave)], o = [despues(ya[0])], k = ORDEN.filter(c => !ya.includes(c) && c !== o[0]);
      while (o.length < 3) o.push(k.splice(Math.floor(azar() * k.length), 1)[0]); run("INSERT INTO urnas VALUES(?,?,NULL)", d, JSON.stringify(o)); u = uno("SELECT * FROM urnas WHERE dia=?", d);
    }
    const v = Object.fromEntries(todos("SELECT opcion,sum(CASE c.oficio WHEN 'alcaldia' THEN 3 WHEN 'consejo' THEN 2 ELSE 1 END) n FROM votos v LEFT JOIN cargos c ON c.jugador=v.jugador WHERE dia=? GROUP BY opcion", d).map(r => [r.opcion, r.n]));
    return { dia: d, cierra: 20, ganadora: u.ganadora, opciones: JSON.parse(u.opciones).map(id => ({ id, texto: SUCESOS[id].nombre, votos: v[id] ?? 0 })) };
  }
  function cerrarUrna() {
    const u = urna(); if (u.ganadora) return;
    const max = Math.max(...u.opciones.map(o => o.votos)), g = max ? elige(u.opciones.filter(o => o.votos === max)) : u.opciones[0];
    run("UPDATE urnas SET ganadora=? WHERE dia=?", g.id, u.dia);
    emitir({ urna: urna(), log: anota("voto", null, max ? `El pueblo ha votado. Mañana llega: ${g.texto} (${max} ${max > 1 ? "votos" : "voto"}).` : `Nadie ha votado. Mañana llega: ${g.texto}.`, 3) });
  }

  // --- sorpresas pequenas, entre medias
  const dana = (e, n, r) => { const hp = e.hp - n; if (hp > 0) { run("UPDATE edificios SET hp=? WHERE id=?", hp, e.id); r.edificios.push(edificio(e.id)); return false; } run("DELETE FROM edificios WHERE id=?", e.id); r.borrados.push(e.id); if (e.familia) r.familias.push(familia(e.familia)); return true; };
  const EV = {
    meteorito(r) { const e = elige(todos(`SELECT * FROM edificios WHERE tipo NOT IN ${FIJOS}`)); if (!e) return EV.fiesta(r); r.en = [e.x, e.z]; return dana(e, 2, r) ? `Ha caído un meteorito y ha borrado del mapa ${TIPOS[e.tipo].un}.` : `Ha caído un meteorito encima de ${TIPOS[e.tipo].un}. Sigue en pie de milagro.`; },
    ovni(r) { const e = elige(todos(`SELECT * FROM edificios WHERE tipo NOT IN ${QUIETOS}`)), l = elige(libres()); if (!e || !l) return EV.fiesta(r); run("UPDATE edificios SET x=?,z=? WHERE id=?", ...l, e.id); r.en = l; r.edificios.push(edificio(e.id)); return `Un ovni ha levantado ${TIPOS[e.tipo].un} por los aires. Ahora está en otra parte del pueblo.`; },
    donuts(r) { run("UPDATE jugadores SET energia=min(energia+2,?) WHERE dia=?", ENERGIA + 2, hoy()); r.recarga = true; return "Han llovido donuts. Todo el mundo tiene 2 de energía extra."; },
    fiesta() { return "Hay fiesta en la plaza y nadie sabe quién la ha organizado."; },
    apagon() { return "Se han apagado todas las luces del pueblo a la vez."; },
    familia(r) { const l = elige(libres()), a = ["Medianoche", "Sinrostro", "Nadie", "Niebla", "Silencio", "Cuervo"].filter(n => !uno("SELECT 1 FROM familias WHERE nombre=?", n)); if (!l || !a.length) return EV.fiesta(r); const n = elige(a), f = nuevaFam(n); r.en = l; r.edificios.push(edificio(pon(...l, "casa", null, f))); r.familias.push(familia(f)); return `Ha llegado la familia ${n}. Nadie los ha visto parpadear.`; },
    torre(r) { const l = elige(libres()); if (!l) return EV.fiesta(r); r.en = l; r.edificios.push(edificio(pon(...l, "torre", null, null))); return "Ha aparecido una torre que ayer no estaba. No tiene puerta."; },
  };
  function evento(clase = elige(Object.keys(EV))) {
    if (!Object.hasOwn(EV, clase)) throw new Mal("No existe ese evento.");
    const r = { edificios: [], borrados: [], familias: [] }; tx(() => { r.log = anota(clase, null, EV[clase](r), 6); });
    r.efecto = efecto = { clase, en: r.en ?? null, hasta: ahora() + 45000 }; delete r.en; emitir(r); return r;
  }

  // --- diario del protagonista y guiones
  function datos(d) {
    const l = todos("SELECT * FROM cronica WHERE dia=? ORDER BY id", d), c = k => l.filter(e => e.clase === k).length;
    return { l, n: { construir: c("construir"), derribo: c("derribo"), familia: c("familia"), unirse: c("unirse"), reparar: c("reparar") }, top: l.filter(e => e.peso >= 3).sort((a, b) => b.peso - a.peso || b.id - a.id) };
  }
  const pl = (n, s, p) => n === 1 ? s : p.replace("#", n);
  function diario(d = hoy()) {
    const { l, n, top } = datos(d); if (!l.length) return ["Hoy no ha pasado nada. Y eso, en este pueblo, da más miedo."];
    const p = [];
    if (n.construir) p.push(pl(n.construir, "Hoy ha aparecido un edificio nuevo.", "Hoy han aparecido # edificios nuevos."));
    if (n.derribo) p.push(pl(n.derribo, "Y uno ha caído. A golpes.", "Y # han caído. A golpes."));
    if (n.familia) p.push(`${pl(n.familia, "Se ha mudado una familia nueva", "Se han mudado # familias nuevas")}. Me miran raro.`);
    if (n.unirse) p.push(`${pl(n.unirse, "Un vecino ha", "# vecinos han")} cambiado de apellido, como si nada.`);
    top.slice(0, 3).forEach(e => p.push(e.texto)); if (!p.length) p.push(l.at(-1).texto);
    p.push(n.derribo > n.construir ? "Si seguimos así, mañana no queda pueblo." : "Mañana os cuento más. Si sigo aquí."); return p;
  }
  const CIERRE = {
    meteorito: ["Todos corrieron. Menos la señora del banco.", `Cuando ${PROTA} le preguntó por qué, ella miró el reloj.`, "«Porque el de ayer cayó en el mismo sitio.»"],
    ovni: [`${PROTA} fue a ver si había alguien dentro.`, "La mesa estaba puesta. La comida, caliente.", "Y había un plato de más. Con su nombre."],
    donuts: [`Todo el pueblo salió a comer. ${PROTA} también.`, "Hasta que se fijó en que a todos les faltaba un mordisco.", "El mismo mordisco."],
    fiesta: ["Bailaron todos hasta que se hizo de noche.", "Cuando se fue la gente, la música seguía sonando.", "No había ningún altavoz."],
    apagon: [`${PROTA} encendió una linterna y miró a la plaza.`, "Estaban todos los vecinos. De pie. En fila.", "Mirando su ventana."],
    familia: [`${PROTA} les llevó una tarta de bienvenida.`, "Abrió la puerta un niño y dijo: «Gracias, ya la probamos mañana».", `${PROTA} aún no ha dormido.`],
    torre: [`${PROTA} pegó la oreja a la pared.`, "Dentro, alguien estaba contando hacia atrás.", "Iba por el tres."],
    nubes: [`${PROTA} fue el primero en cruzar.`, "Allí no vivía nadie. Pero había huellas.", "Todas venían hacia el pueblo."],
  };
  function guiones(d = hoy()) {
    const { l, n, top } = datos(d), f = top.find(e => CIERRE[e.clase]), x = expansion(), s = uno("SELECT * FROM sucesos WHERE dia=?", d), S = s && SUCESOS[s.clave];
    const tot = uno("SELECT (SELECT count(*) FROM edificios) e,(SELECT count(*) FROM familias) f,(SELECT count(*) FROM jugadores) j");
    const quienes = [...new Set(l.filter(e => e.quien).map(e => e.quien))].slice(0, 3);
    return {
      dia: d, expansion: x, cifras: { ...n, ...tot },
      resumen: [`Soy ${PROTA} y esto es lo que ha pasado hoy en este pueblo.`, ...diario(d), quienes.length ? `Hoy la han liado: ${quienes.join(", ")}.` : "", `Ya somos ${tot.e} edificios y ${tot.f} familias.`, `${x.faltan === 1 ? "Falta 1 seguidor" : `Faltan ${x.faltan} seguidores`} para que se aparten las nubes. ¿Qué hay detrás? Entra y decide tú.`].filter(Boolean),
      historia: S ? [`Evento ${s.n}: ${S.nombre}.`, S.llega, ...l.filter(e => e.clase === "lio").slice(0, 3).map(e => e.texto), ...(s.fin ? [S[s.fin]] : ["Y todavía sigue ahí."]), ...S.cierre.map(t => t.replaceAll("#LEO", PROTA))] : f ? ["En este pueblo, nunca sabes qué va a pasar.", f.texto, ...CIERRE[f.clase]] : ["En este pueblo, hoy no ha pasado nada.", `Ni un ruido. Ni un vecino. ${PROTA} salió a mirar.`, "En todas las puertas había la misma nota.", "«Mañana sí.»"],
    };
  }
  const estado = () => (suceso(), {
    prota: PROTA, dia: hoy(), numero: 1 + Math.round((Date.parse(hoy()) - Date.parse(uno("SELECT min(dia) d FROM cronica").d)) / 864e5),
    barrios: todos("SELECT bx,bz FROM barrios").map(b => [b.bx, b.bz]), expansion: expansion(), edificios: todos(ED), familias: todos(FA, lunes(hoy())),
    campeona: uno("SELECT familia FROM aportes WHERE semana=? ORDER BY puntos DESC LIMIT 1", masDias(lunes(hoy()), -7))?.familia ?? null,
    vecinos: todos("SELECT id,nombre,familia,puntos,aspecto FROM jugadores ORDER BY id IN (SELECT jugador FROM cargos) DESC,dia DESC,puntos DESC LIMIT 100").map(vecino),
    suceso: visto(suceso()), album: todos("SELECT dia,n,clave,fin FROM sucesos ORDER BY dia DESC LIMIT 60"), urna: urna(), elecciones: elecciones(), reto: reto(), diario: diario(), efecto: efecto?.hasta > ahora() ? efecto : null, log: todos("SELECT id,ts,clase,quien,texto FROM cronica ORDER BY id DESC LIMIT 40"),
  });
  // Deja hecho lo de cada dia a una hora fija, para que nadie lo vea distinto
  function abreDia() { suceso(); urna(); reto(); for (const j of todos("SELECT * FROM jugadores WHERE dia>=?", masDias(hoy(), -7))) misiones(j); }
  // Quita un nombre ofensivo de una persona o familia, tambien del diario
  function modera(nombre) {
    nombre = String(nombre ?? "").trim(); const j = uno("SELECT id,nombre FROM jugadores WHERE nombre=?", nombre), f = uno("SELECT id,nombre FROM familias WHERE nombre=?", nombre); if (!j && !f) throw new Mal("No hay nadie con ese nombre.");
    if (j) { run("UPDATE jugadores SET nombre=? WHERE id=?", "Vecino " + j.id, j.id); run("UPDATE cronica SET quien=? WHERE quien=?", "Vecino " + j.id, j.nombre); }
    if (f) run("UPDATE familias SET nombre=? WHERE id=?", "Familia " + f.id, f.id);
    run("UPDATE cronica SET texto=replace(texto,?,?)", (j ?? f).nombre, j ? "Vecino " + j.id : "Familia " + f.id); run("DELETE FROM candidatos WHERE jugador=?", j?.id ?? 0); run("DELETE FROM apoyos WHERE a=?", j?.id ?? 0); run("DELETE FROM cargos WHERE jugador=?", j?.id ?? 0); emitir({ nuevodia: true }); return { hecho: true };
  }
  abreDia();
  return { db, tx, mira, abreDia, modera, tic, lio, cambiarSuceso, suceso: () => visto(suceso()), entrar, jugador, yo, actuar, evento, urna, cerrarUrna, diario, guiones, estado, libres, hoy, expansion, fijarSeguidores, regala, elecciones, recuento, ranking, cierra: () => db.close() };
}
