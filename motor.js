// Motor de Mundo Partido. No sabe nada de pantallas ni de internet: recibe acciones con su hora y cambia el estado.
// Todos los navegadores ejecutan las mismas acciones en el mismo orden, asi que nadie puede inventarse nada.
import { ALTO, LADO, B, BLOQUES, OBJETOS, RECETAS, CAMBIO, BICHOS, GUARDIA, MEJORA, NUCLEO, ALCANCE, VIDA, GUERRA, TEMPORADA, FRASES, FAC_A, FAC_B, FAC_MAX, FAC_COSTE, MISIONES, PIELES, PELOS, NOMBRE, COFRE_MAX, CORREA, CAIDA, MUNDO, MAX_ZONAS, CIUDAD, CIUDADES, rango, CULTIVOS, CRECE, esMineral, ENCANTOS, ENC_COSTE, ENC_LIBROS, tipoEnc, HORNO_MS, HORNO_MAX, CRECE_ARBOL, ARBOLES, esEquipo, madrid, mezcla, esNoche, nivelDe } from "./datos.js";
import { crearTerreno, nombreZona, copa } from "./terreno.js"; import { CLASES, CLASE_COSTE, OLVIDA_COSTE, RADIO, LI_MS, claseDe, mod, puntos, falta, espera, activo, veloz } from "./clases.js";
export class Mal extends Error {}
const no = m => { throw new Mal(m); }, DIA = 864e5, MIN = 6e4, ent = (v, a, b) => { if (!Number.isInteger(v) || v < a || v > b) no("Eso no vale."); return v; };
const VACA = 7 * DIA, OBRA = new Set([B.labrada, B.lana_roja, B.lana_azul, B.farol, B.ladrillo, B.tabla]);
const TERRENOS = new Map(); const terreno = t => { const k = `${t.s}.${t.F}.${t.K}.${t.k0 ?? t.K}`; if (!TERRENOS.has(k)) { TERRENOS.clear(); TERRENOS.set(k, crearTerreno({ semilla: t.s, F: t.F, K: t.K, k0: t.k0 ?? t.K })); } return TERRENOS.get(k); };
const zonasNuevas = (F, K) => Array.from({ length: F * K }, (_, i) => ({ b: i % F < F / 2 ? 0 : 1, lv: 0, ap: {}, pr: 0, pt: 0, g: null, gt: 0, es: 0, mo: {}, to: [], qu: {} }));

export function estadoNuevo(ts, { semilla = 7, F = MUNDO[0], K = MUNDO[1] } = {}) {
  const d = madrid(ts).dia, S = { v: 1, t: Math.floor(ts / MIN) * MIN, n: 1, temp: { n: 1, ini: d, F, K, s: semilla }, dia: d, gu: false, fz: 0, gan: null, hist: [], J: [], U: {}, Z: zonasNuevas(F, K), Fa: [], fid: 1, M: [], mid: 1, C: Object.fromEntries(Object.entries(CAMBIO).map(([k, v]) => [k, v[2]])), cr: {}, ra: [], tr: {}, Ci: [], su: {}, ho: {}, ed: [] };
  S.cr[d] = { ini: S.Z.map(z => z.b), ev: [], j: {} }; return JSON.stringify(S);
}

// paredes de una casa: bloques enteros, cristales, tejados, losas y puertas. Los muebles no cierran
const MURO = Uint8Array.from(BLOQUES, b => +(b.opaco || b.solido && !b.cajas && !b.valla && !b.hoja || /^(losa|escalon)_/.test(b.k))), PLAZA = new Set([B.campana, B.fuente]), SUELO = new Set([B.tierra, B.hierba, B.rojiza, B.nieve]), CAMAS = new Set(BLOQUES.filter(b => b.da === "cama").map(b => b.id)), BROTA = Uint8Array.from(BLOQUES, b => +(!!b.brota || b.k in CULTIVOS));

export function crearMotor(guardado, emitir = () => {}) {
  const S = JSON.parse(guardado), ed = new Map(), camas = new Set(), plazas = new Set(); S.Ci ??= []; S.su ??= {}; S.ho ??= {}; let T, celdas;
  function carga(lista) { T = terreno(S.temp); celdas = T.C.slice(); ed.clear(); camas.clear(); plazas.clear(); for (let i = 0; i < lista.length; i += 2) { const c = lista[i + 1] & 255; if (CAMAS.has(c)) camas.add(lista[i]); else if (PLAZA.has(c)) plazas.add(lista[i]); ed.set(lista[i], lista[i + 1]); celdas[lista[i]] = lista[i + 1] & 255; } }
  carga(S.ed); S.ed = [];
  const guarda = () => { const l = []; for (const [i, v] of ed) l.push(i, v); return JSON.stringify({ ...S, ed: l }); };

  // ---------- utiles ----------
  const esCofre = c => BLOQUES[c].da === "cofre", esCama = c => BLOQUES[c].da === "cama";
  const azar = (...x) => mezcla(S.temp.s, S.n++, ...x) / 4294967296, guerra = ts => { if (ts < S.fz) return true; const h = madrid(ts).hora; return h >= GUERRA[0] && h < GUERRA[1]; };
  const xyz = i => { const y = Math.floor(i / (T.W * T.D)), r = i - y * T.W * T.D, z = Math.floor(r / T.W); return [r - z * T.W, y, z]; };
  const zonaDe = (x, z) => T.zona(Math.floor(x), Math.floor(z)), nombre = z => nombreZona(z, S.temp.F, S.temp.k0 ?? S.temp.K, S.temp.s);
  const vecinas = z => { const F = S.temp.F, l = []; if (z % F) l.push(z - 1); if (z % F < F - 1) l.push(z + 1); if (z >= F) l.push(z - F); if (z + F < S.Z.length) l.push(z + F); return l; };
  const atacable = (z, b, ts) => z >= 0 && !S.gan && S.Z[z].b !== b && S.Z[z].es <= ts && vecinas(z).some(v => S.Z[v].b === b), enFrente = (z, ts) => z >= 0 && guerra(ts) && atacable(z, 1 - S.Z[z].b, ts);
  const esCapital = z => T.cap.includes(z), nGuardias = z => 2 + S.Z[z].lv + (esCapital(z) ? 2 : 0), frontera = z => { const c = z % S.temp.F, m = S.temp.F / 2; return c === m || c === m - 1; };
  const tiene = (j, k) => k === "moneda" ? j.mo : typeof k === "string" && Object.hasOwn(j.inv, k) ? j.inv[k] : 0, da = (j, k, n) => { if (k === "moneda") j.mo += n; else { const v = (j.inv[k] ?? 0) + n; if (v > 0) j.inv[k] = Math.min(9999, v); else { delete j.inv[k]; delete j.us[k]; } } };
  // nivel de un encantamiento en un objeto, y lo que suma
  const enc = (j, item, k) => { const n = j.en?.[item]?.[k]; return n ? n * ENCANTOS.find(e => e.k === k).por : 0; }, atado = (j, k, n) => { if (j.en?.[k] && tiene(j, k) - n < (j.ar === k ? 0 : 1)) no("Está encantado: ya es solo tuyo."); };
  const hoy = () => S.cr[S.dia], suceso = (ts, e) => { const l = hoy().ev; if (l.length < 400) l.push([ts, e]); emitir({ suceso: e, ts }); }, delDia = j => hoy().j[j.i] ??= { c: 0, k: 0, b: 0, g: 0 };
  const xp = (j, n) => { const a = nivelDe(j.xp); j.xp += n; if (nivelDe(j.xp) > a) emitir({ nivel: j.i, n: nivelDe(j.xp) }); const f = S.Fa.find(x => x.id === j.f); if (f) f.xp += n; };
  const mision = (j, k, n = 1) => { for (const m of j.mis.l) if (m.k === k) m.h = Math.min(m.n, m.h + n); };
  const vida = (j, ts) => j.mu ? 0 : Math.min(tope(j), Math.floor(j.hp + Math.max(0, ts - j.th - 6000) * .0025 * (1 + mod(j, "regen")))), tope = j => VIDA + mod(j, "vida");
  const suerte = (j, e) => { const v = mod(j, e); return v > 0 && azar(j.i, 77) < v; }, cura = (j, n, ts) => { const h = vida(j, ts); j.hp = Math.min(tope(j), h + Math.round(n)); j.th = Math.max(j.th, ts - 6000); return j.hp; }, potencia = (j, k, s, ts) => { (j.bf ??= {})[k] = Math.max(j.bf[k] ?? 0, Math.round(ts + s * 1000)); };
  const gente = (j, ts, r = RADIO) => S.J.filter(q => q.b === j.b && (q === j || ts - q.tp < 6e4 && cerca(j, q.p[0], q.p[2], r) && Math.abs(q.p[1] - j.p[1]) < 12));
  // cuanto pega alguien con lo que lleva; d es la distancia
  const fuerza = (j, item, ts, d = 0) => { const o = OBJETOS[item]; return Math.round((o?.dano ?? 4) * (1 + (o?.lejos ? mod(j, "arco") + (d > 12 ? mod(j, "certero") : 0) : mod(j, "melee")) + enc(j, item, "filo") + enc(j, item, "potencia") + (activo(j, "furia", ts) ? .4 : 0))); }, ritmo = (j, item) => { const o = OBJETOS[item]; return Math.round((o?.cada ?? 550) * (o?.lejos ? 1 - mod(j, "ritmo") : 1)); }, gratis = (j, ts) => !!j.li && j.li[0] > 0 && ts < j.li[1];
  const nucleo = i => { const [x, , z] = xyz(i), n = T.zona(x, z), N = T.nucleos[n]; return Math.abs(x - N.x) <= NUCLEO && Math.abs(z - N.z) <= NUCLEO; };
  const cerca = (j, x, z, r) => { const a = j.p[0] - x, b = j.p[2] - z; return a * a + b * b <= r * r; };
  function pon(i, c, quien) { const v = c + (quien ?? 0) * 256; if (c === T.C[i] && !quien) ed.delete(i); else ed.set(i, v); const antes = celdas[i]; celdas[i] = c; if (BROTA[antes]) delete S.tr[i]; if (CAMAS.has(antes)) camas.delete(i); if (CAMAS.has(c)) camas.add(i); if (PLAZA.has(antes)) { plazas.delete(i); S.su[i] = 1; } if (PLAZA.has(c)) { plazas.add(i); S.su[i] = 1; } if (esCofre(antes) && S.co) delete S.co[i]; if (antes === B.horno && c !== antes) delete S.ho[i]; const [x, y, z] = xyz(i), Z = S.Z[T.zona(x, z)]; if (MURO[antes] !== MURO[c] || CAMAS.has(c) || CAMAS.has(antes) || c === B.puerta || antes === B.puerta) for (const q of plazas) { const [a, b, e] = xyz(q); if (Math.abs(a - x) <= CIUDAD.radio + 9 && Math.abs(e - z) <= CIUDAD.radio + 9 && Math.abs(b - y) < 40) S.su[q] = 1; } if (antes === B.ballesta) Z.to = Z.to.filter(q => q !== i); if (c === B.ballesta) Z.to.push(i); emitir({ bloque: i, c }); }
  const quita = i => { pon(i, 0); const a = i + T.W * T.D, c = celdas[a]; if (BLOQUES[c].planta) pon(a, 0); };

  // ---------- ciudades ----------
  // una casa es una habitacion cerrada con cama y puerta. Se recorre el aire desde la cama: si se escapa, no esta cerrada
  function casaEn(i) {
    const A = T.W * T.D, ya = new Set([i]), l = [i]; let puerta = false, menor = i;
    for (let n = 0; n < l.length; n++) { const q = l[n], [x, y, z] = xyz(q); if (x < 1 || z < 1 || x >= T.W - 1 || z >= T.D - 1 || y < 1 || y >= ALTO - 1) return -1; for (const d of [1, -1, T.W, -T.W, A, -A]) { const v = q + d, c = celdas[v]; if (c === B.puerta) puerta = true; if (MURO[c] || ya.has(v)) continue; if (ya.size >= CIUDAD.cuarto) return -1; ya.add(v); l.push(v); if (v < menor) menor = v; } }
    return puerta ? menor : -2;
  }
  function casas(i) { const [x, y, z] = xyz(i), l = new Set(); let abiertas = 0, sin = 0; for (const c of camas) { const [a, b, e] = xyz(c); if ((a - x) ** 2 + (e - z) ** 2 > CIUDAD.radio ** 2 || Math.abs(b - y) > 24) continue; const q = casaEn(c); if (q >= 0) l.add(q); else if (q === -1) abiertas++; else sin++; } return { n: l.size, abiertas, sin }; }
  const ciudadEn = (x, z) => S.Ci.find(c => { const [a, , b] = xyz(c.i); return (a + .5 - x) ** 2 + (b + .5 - z) ** 2 <= CIUDAD.radio ** 2; });
  function revisa(i, ts) {
    delete S.su[i]; const c = S.Ci.find(q => q.i === i), hay = PLAZA.has(celdas[i]), r = hay ? casas(i) : { n: 0, abiertas: 0, sin: 0 }, [x, , z] = xyz(i), zo = T.zona(x, z);
    if (c) { if (r.n < CIUDAD.casas) { S.Ci.splice(S.Ci.indexOf(c), 1); suceso(ts, { q: "pierde", n: c.n, z: zo, b: S.Z[zo].b }); emitir({ ciudad: zo }); } else { if (rango(r.n) !== rango(c.c) && r.n > c.c) suceso(ts, { q: "agranda", n: c.n, r: rango(r.n), z: zo, b: S.Z[zo].b }); if (r.n !== c.c) emitir({ ciudad: zo }); c.c = r.n; } }
    else if (hay && r.n >= CIUDAD.casas) {
      if (S.Ci.some(q => { const [a, , b] = xyz(q.i); return (a - x) ** 2 + (b - z) ** 2 < CIUDAD.aparte ** 2; })) return { ...r, junto: true }; const h = mezcla(S.temp.s, i) % CIUDADES.length; let n = null; for (let k = 0; !n; k++) { const m = CIUDADES[(h + k) % CIUDADES.length] + (k >= CIUDADES.length ? " " + (Math.floor(k / CIUDADES.length) + 1) : ""); if (!S.Ci.some(q => q.n === m)) n = m; }
      const l = Math.floor((ed.get(i) ?? 0) / 256) - 1, j = S.J[l]; S.Ci.push({ i, n, c: r.n, l, ts }); if (j) { j.mo += 40; xp(j, 80); j.st.f = (j.st.f ?? 0) + 1; } suceso(ts, { q: "funda", n, a: l, z: zo, b: S.Z[zo].b }); emitir({ ciudad: zo, nueva: n });
    }
    return { ...r, ciudad: S.Ci.find(q => q.i === i)?.n };
  }
  // un brote se hace arbol si tiene sitio encima; si no, espera
  function arbol(i, ts) {
    const c = celdas[i], [tr, ho, tipo] = ARBOLES[BLOQUES[c].k], [x, y, z] = xyz(i), t = 4 + mezcla(S.temp.s, i) % 3, o = Math.floor((ed.get(i) ?? 0) / 256), A = T.W * T.D; let cabe = y + t + 4 < ALTO; for (let k = 1; k <= t && cabe; k++) cabe = !celdas[i + k * A]; if (!cabe) { S.tr[i] = ts - CRECE_ARBOL + 12e4; return; }
    for (let k = 0; k < t; k++) pon(i + k * A, B[tr], o); copa(tipo, t - 1, (a, k, b) => { const X = x + a, Y = y + k, Z = z + b; if (X < 0 || Z < 0 || X >= T.W || Z >= T.D || Y >= ALTO) return; const q = T.I(X, Y, Z); if (!celdas[q] && !nucleo(q)) pon(q, B[ho], o); });
  }

  // ---------- vida y muerte ----------
  function hiere(j, d, ts, por) {
    if (j.mu) return 0; const real = Math.max(1, Math.round(d * Math.max(.2, (1 - (OBJETOS[j.ar]?.arm ?? 0)) * (1 - mod(j, "arm")) * (1 - enc(j, j.ar, "coraza")) * (1 - (S.Z[zonaDe(j.p[0], j.p[2])]?.b === j.b ? mod(j, "hogar") : 0)) * (activo(j, "escudo", ts) ? .65 : 1) * (activo(j, "furia", ts) ? .7 : 1)))), h = vida(j, ts) - real; j.hp = h; j.th = ts; emitir({ dano: j.i, d: real, por: por?.i });
    if (h > 0) return real; j.mu = ts + 10000; j.st.m = (j.st.m ?? 0) + 1; const botin = {};
    for (const [k, n] of Object.entries(j.inv)) if (!esEquipo(k)) { const q = Math.floor(n / 3 * (1 - mod(j, "bolsa"))); if (q) { da(j, k, -q); if (por) { da(por, k, q); botin[k] = q; } } }
    if (por) { por.st.k = (por.st.k ?? 0) + 1; delDia(por).k++; xp(por, 15); sacia(por, ts); por.mo += 3; suceso(ts, { q: "cae", a: por.i, b: j.i, z: zonaDe(j.p[0], j.p[2]) }); } emitir({ muerte: j.i, por: por?.i, botin }); return real;
  }
  const sacia = (j, ts) => { const v = mod(j, "sed"); if (v && !j.mu) cura(j, v, ts); };
  const sitioDe = z => { const N = T.nucleos[z]; return [N.x + 5, N.y + 1, N.z + 5]; };
  function casa(j, ts) { if (j.ca !== undefined && esCama(celdas[j.ca] ?? 0)) { const [x, y, z] = xyz(j.ca), q = zonaDe(x, z); if (S.Z[q].b === j.b && !S.Z[q].pr && !enFrente(q, ts)) return [x + .5, y + 1, z + .5]; } let m = T.cap[j.b], d = 1e12; S.Z.forEach((Z, z) => { if (Z.b !== j.b || Z.pr > 0) return; const N = T.nucleos[z], a = N.x - j.p[0], b = N.z - j.p[2], q = a * a + b * b; if (q < d) { d = q; m = z; } }); return sitioDe(m); }

  // ---------- guerra ----------
  function guardias(z, ts) { const Z = S.Z[z], n = nGuardias(z); if (!Z.g || ts - Z.gt > 3e5) { Z.g = Array(n).fill(GUARDIA.vida); Z.gt = ts; } return Z.g; }
  function pisa(j, ts, antes) {   // cada vez que alguien dice donde esta durante la guerra
    const z = zonaDe(j.p[0], j.p[2]); if (z < 0 || !guerra(ts)) return; const Z = S.Z[z], N = T.nucleos[z], dt = Math.min(2500, Math.max(0, ts - antes)), ataca = Z.b !== j.b && atacable(z, j.b, ts), junto = cerca(j, N.x + .5, N.z + .5, NUCLEO + .5) && Math.abs(j.p[1] - N.y) < 7;
    if (ataca && dt) {
      let d = 0; for (const i of Z.to.slice(0, 4)) { const [x, y, q] = xyz(i); if (cerca(j, x, q, 14) && Math.abs(y - j.p[1]) < 14) d += 4 * dt / 1000; }
      if (junto) d += guardias(z, ts).filter(h => h > 0).length * GUARDIA.dano * dt / 1000;
      const px = Math.floor(j.p[0]), pz = Math.floor(j.p[2]); for (let y = -1; y <= 1; y++) if (celdas[T.I(px, Math.max(0, Math.floor(j.p[1]) + y), pz)] === B.pinchos) { d += 9 * dt / 1000; break; }
      d *= 1 - mod(j, "muro"); if (d >= 1) { hiere(j, d, ts); if (j.mu) return; }
    }
    if (!junto || !dt) return;
    for (const k of Object.keys(Z.qu)) if (ts - Z.qu[k] > 3000) delete Z.qu[k];
    if (Z.pr > 0 && ts - Z.pt > 5000) Z.pr = Math.max(0, Z.pr - (ts - Z.pt - 5000) / 1000 * .4);
    const seg = 60 + Z.lv * 20 + (esCapital(z) ? 60 : 0), paso = 100 / seg * dt / 1000, defienden = Object.keys(Z.qu).some(k => S.J[k].b === Z.b && !S.J[k].mu);
    if (Z.b === j.b) { Z.qu[j.i] = ts; if (Z.pr > 0) { Z.pr = Math.max(0, Z.pr - paso); Z.pt = ts; delDia(j).c += dt / 1000; } return; }
    if (!ataca || guardias(z, ts).some(h => h > 0)) return; Z.qu[j.i] = ts; if (defienden) { emitir({ bloqueo: z }); return; }
    const n = Object.keys(Z.qu).filter(k => S.J[k].b === j.b).length, mias = S.Z.filter(q => q.b === j.b).length, debil = mias < S.Z.length / 2 ? 1.25 : 1;
    if (Z.pr === 0) { suceso(ts, { q: "asedio", b: j.b, z, a: j.i }); } Z.pr = Math.min(100, Z.pr + paso * debil * (n > 4 ? 4 / n : 1)); Z.pt = ts; delDia(j).c += dt / 1000;
    if (Z.pr < 100) return;
    const gente = Object.keys(Z.qu).map(k => S.J[k]).filter(q => q.b === j.b); Object.assign(Z, { b: j.b, lv: Math.max(0, Z.lv - 1), ap: {}, pr: 0, es: ts + 6e5, g: null, qu: {} }); for (const q of gente) { q.mo += 40; q.st.c = (q.st.c ?? 0) + 1; xp(q, 60); delDia(q).g++; const f = S.Fa.find(x => x.id === q.f); if (f) f.caps++; }
    suceso(ts, { q: "toma", b: j.b, z, l: gente.map(q => q.i) }); if (S.Z.every(q => q.b === j.b)) { S.gan = j.b + 1; suceso(ts, { q: "gana", b: j.b }); }
  }
  function mueve(j, p, ts) {
    if (!Array.isArray(p) || p.length !== 3 || !p.every(Number.isFinite)) no("Posición no válida."); if (j.mu) return; const dt = Math.max(0, ts - j.tp), dx = p[0] - j.p[0], dz = p[2] - j.p[2], max = Math.max(9 * veloz(j, ts), tiene(j, "ala") ? 27 : 0) * dt / 1000 + (activo(j, "impulso", ts) ? 20 : 10);
    if (p[0] < 0 || p[2] < 0 || p[0] >= T.W || p[2] >= T.D || p[1] < 0 || p[1] > ALTO + 6 || dx * dx + dz * dz > max * max) { emitir({ vuelve: j.i }); no("Vuelve a tu sitio."); } const a = j.tp; j.p = p.map(v => Math.round(v * 10) / 10); j.tp = ts; pisa(j, ts, a);
  }
  function golpe(j, item, ts, dist = 0) { const o = item ? OBJETOS[item] : null; if (item && !tiene(j, item)) no("No tienes eso."); if (o?.lejos && gratis(j, ts)) return () => { j.li[0]--; if (o.usos) gasta(j, item); return fuerza(j, item, ts, dist); }; const cada = ritmo(j, item), t = Math.max(j.tg, ts - 1300); if (t + cada > ts + 250) no("Espera un momento."); return () => { j.tg = t + cada; if (o?.lejos && !suerte(j, "flecha") && !toca(j, item, "carcaj")) da(j, "flecha", -1); const f = fuerza(j, item, ts, dist), v = enc(j, item, "sed"); if (v) cura(j, v, ts); if (o?.usos) gasta(j, item); return f; }; }
  const toca = (j, item, k) => { const v = enc(j, item, k); return v > 0 && azar(j.i, 78) < v; };
  function gasta(j, k) { if (suerte(j, "dura") || toca(j, k, "dureza")) return; const u = (j.us[k] ?? 0) + 1; if (u >= OBJETOS[k].usos) { da(j, k, -1); delete j.us[k]; if (j.en) delete j.en[k]; emitir({ roto: j.i, k }); } else j.us[k] = u; }
  const lejania = (j, x, z) => Math.hypot(j.p[0] - x, j.p[2] - z), llega = (j, item, x, z, ts, extra = 0) => { const l = OBJETOS[item]?.lejos; if (l && !tiene(j, "flecha") && !gratis(j, ts)) no("No te quedan flechas."); if (!cerca(j, x, z, (l ?? ALCANCE) + 2.5 + extra)) no("Está muy lejos."); };

  // ---------- monstruos ----------
  const TIPO = [0, 0, 1, 1, 2, 3, 4, 4], bicho = (z, q, ts) => { if (q === 5 && !frontera(z) || q > 5 && !esNoche(ts, .015)) return null; const m = S.Z[z].mo[q] ?? [BICHOS[TIPO[q]].vida, 0, 0], h = k => mezcla(S.temp.s, z, q, m[2], k) % 1000 / 1000, c = z % S.temp.F * LADO, f = Math.floor(z / S.temp.F) * LADO; let x = c + 3 + h(1) * (LADO - 6), y = f + 3 + h(2) * (LADO - 6); const N = T.nucleos[z]; if (Math.abs(x - N.x) < 9 && Math.abs(y - N.z) < 9) x = N.x + (x < N.x ? -14 : 14); if (S.Ci.length && ciudadEn(x, y)) return null; return { t: TIPO[q], h: m[0], en: m[1], g: m[2], x, z: y }; };

  // ---------- permisos de obra ----------
  function permiso(j, i, ts) {
    ent(i, 0, celdas.length - 1); const [x, y, z] = xyz(i), Zi = T.zona(x, z), Z = S.Z[Zi]; if (!cerca(j, x + .5, z + .5, 13)) no("Está muy lejos."); if (nucleo(i)) no("Junto al estandarte no se puede tocar nada.");
    if (Z.b !== j.b && !(guerra(ts) && atacable(Zi, j.b, ts))) no(guerra(ts) ? "Esa zona no está pegada a la tuya." : "Esta zona es del otro bando. Se ataca de 20:00 a 22:00."); return { x, y, z, Zi, Z };
  }
  const mio = (j, i, ts) => { const o = Math.floor((ed.get(i) ?? 0) / 256); if (!o) return !(OBRA.has(celdas[i]) && !ed.has(i)); if (o === j.i + 1) return true; const q = S.J[o - 1]; return q.b !== j.b || (q.f && q.f === j.f) || ts - q.ult > VACA; };
  const tiempo = (c, item, j, ts) => { const x = BLOQUES[c], o = OBJETOS[item]; return x.ms * (esMineral(c) && o?.her === "pico" && o.nivel < x.min ? 2 : 1) / (o?.her && o.her === x.her ? o.vel * (j ? 1 + enc(j, item, "rapidez") : 1) : 1) / (j ? 1 + mod(j, "pico") + (activo(j, "olfato", ts) ? .5 : 0) : 1); };
  function puedeRomper(j, i, ts) { const p = permiso(j, i, ts), c = celdas[i], x = BLOQUES[c]; if (!c || x.agua || x.fijo) no("Eso no se puede romper."); if (p.Z.b === j.b && !mio(j, i, ts)) no("Esto es de otra persona de tu bando."); return p; }
  function puedePoner(j, i, k, ts) {
    const o = OBJETOS[k]; if (!o?.pone) no("Eso no se puede colocar."); if (!tiene(j, k)) no("No te queda."); const p = permiso(j, i, ts), c = celdas[i]; if (c && c !== B.agua && c !== B.mata) no("Ese hueco está ocupado."); if (p.y < 1 || p.y > ALTO - 3) no("No se puede construir más alto.");
    const A = T.W * T.D, v = [i - A, i + A]; if (p.x) v.push(i - 1); if (p.x < T.W - 1) v.push(i + 1); if (p.z) v.push(i - T.W); if (p.z < T.D - 1) v.push(i + T.W); if (!v.some(q => celdas[q] && celdas[q] !== B.agua)) no("Tiene que tocar otro bloque.");
    if (BROTA[B[o.pone]] && !SUELO.has(celdas[i - A])) no("Eso se planta sobre tierra o hierba."); if (o.pone === "ballesta" && (p.Z.to.length >= 4 || p.Z.b !== j.b)) no("Máximo 4 ballestas por zona, y en zona tuya."); return p;
  }
  const prisa = (j, ms, ts) => { const t = Math.max(j.tm, ts - Math.max(5000, ms)); if (t + ms > ts + 600) no("Vas muy rápido."); j.tm = t + ms; };
  const junto = (j, c) => { const [x, y, z] = j.p.map(Math.floor); for (let b = Math.max(0, y - 3); b <= Math.min(ALTO - 1, y + 4); b++) for (let d = -5; d <= 5; d++) for (let a = -5; a <= 5; a++) { const X = x + a, Z = z + d; if (X >= 0 && Z >= 0 && X < T.W && Z < T.D && celdas[T.I(X, b, Z)] === c) return true; } return false; };

  const fac = j => S.Fa.find(f => f.id === j.f), manda = (j, f) => f && (f.l === j.i || f.of.includes(j.i));
  function precio(k) { const [, base, ref] = CAMBIO[k], f = Math.min(3, Math.max(.35, 2 * ref / (S.C[k] + ref))); return { compra: Math.max(2, Math.ceil(base * f * 1.25)), vende: Math.max(1, Math.floor(base * f)) }; }
  const cosa = (k, n) => { if (k !== "moneda" && (typeof k !== "string" || !Object.hasOwn(OBJETOS, k))) no("Eso no existe."); return ent(n, 1, 9999); };

  // ---------- golpes ya medidos: los usan las armas y las habilidades ----------
  const daGente = (j, id, ts) => { const q = S.J[ent(id, 0, S.J.length - 1)]; if (q.b === j.b) no("Es de tu bando."); if (!enFrente(zonaDe(q.p[0], q.p[2]), ts)) no("Aquí no se puede luchar."); if (q.mu || ts - q.tp > 1e4) no("No está."); return q; };
  const daGuardia = (j, z, n, ts) => { ent(z, 0, S.Z.length - 1); if (!guerra(ts) || !atacable(z, j.b, ts)) no("Esta zona no se puede atacar ahora."); const g = guardias(z, ts); if (!(g[ent(n, 0, g.length - 1)] > 0)) no("Ese guardia ya ha caído."); return g; };
  const daBicho = (z, q, ts) => { ent(z, 0, S.Z.length - 1); ent(q, 0, 7); const m = bicho(z, q, ts); if (!m || m.en > ts) no("Ya no está."); return m; };
  function hazGuardia(j, z, n, g, d, ts) { g[n] = Math.max(0, g[n] - d); S.Z[z].gt = ts; if (!g[n]) { xp(j, 12); j.mo += 2; delDia(j).k++; sacia(j, ts); } emitir({ guardia: z, n, h: g[n] }); return { d, h: g[n] }; }
  function hazBicho(j, z, q, m, d, ts) {
    const t = BICHOS[m.t], h = m.h - d, saca = {}; if (h > 0) S.Z[z].mo[q] = [h, 0, m.g]; else { S.Z[z].mo[q] = [t.vida, ts + (m.t === 3 ? 18e5 : 9e4), m.g + 1]; const x = suerte(j, "botin") ? 2 : 1; for (const [k, a, b] of t.da) { const n = (a + Math.floor(azar(z, q) * (b - a + 1))) * x; da(j, k, n); saca[k] = n; } xp(j, t.xp); if (t.dano) { mision(j, "bicho"); sacia(j, ts); } if (m.t === 3) suceso(ts, { q: "coloso", a: j.i, z }); } emitir({ bicho: z, n: q, h: Math.max(0, h) }); return { d, saca, fin: h <= 0 };
  }
  // una habilidad que da a varios: la lista la manda quien la usa y aqui se comprueba uno a uno
  function area(j, ts, l, d, r, max, en = j) {
    if (!Array.isArray(l)) no("Eso no vale."); const ya = new Set(); return l.slice(0, max).map(q => { try { if (!Array.isArray(q) || ya.has(String(q))) no("Repetido."); ya.add(String(q)); const lejos = (x, z, e) => { if (!cerca(en, x, z, r + e)) no("Está muy lejos."); };
      if (q[0] === "j") { const o = daGente(j, q[1], ts); lejos(o.p[0], o.p[2], 2.5); return { d: hiere(o, d, ts, j) }; } if (q[0] === "g") { const g = daGuardia(j, q[1], q[2], ts), N = T.nucleos[q[1]]; lejos(N.x, N.z, 5.5); return hazGuardia(j, q[1], q[2], g, d, ts); } const m = daBicho(q[1], q[2], ts); lejos(m.x, m.z, CORREA + 2); return hazBicho(j, q[1], q[2], m, d, ts); } catch (e) { if (e instanceof Mal) return { error: e.message }; throw e; } });
  }
  const mete = (j, saca, k, n) => { da(j, k, n); saca[k] = (saca[k] ?? 0) + n; };
  // horno: guarda la receta, lo que queda por hacer (n), lo ya hecho (l) y desde cuando cuenta (ts)
  function alDia(i, ts) { const h = S.ho[i]; if (!h) return null; const q = Math.min(h.n, Math.max(0, Math.floor((ts - h.ts) / HORNO_MS))); h.l += q; h.n -= q; h.ts += q * HORNO_MS; return h; }
  function vacia(i, ts) { const h = alDia(i, ts); if (!h) return null; const R = RECETAS[h.r], l = {}; if (h.l) l[R.da] = h.l * R.n; if (h.n) for (const [k, q] of Object.entries(R.pide)) l[k] = (l[k] ?? 0) + q * h.n; return l; }
  const fogon = (j, i) => { ent(i, 0, celdas.length - 1); const [x, , z] = xyz(i); if (celdas[i] !== B.horno) no("Ahí no hay un horno."); if (!cerca(j, x + .5, z + .5, 8)) no("Está muy lejos."); };
  function sirve(q, h) { const R = RECETAS[h.r], t = h.l * R.n, e = t * mod(q, "fundir"), n = t + Math.floor(e) + (azar(h.r) < e % 1 ? 1 : 0); da(q, R.da, n); mision(q, "fabrica", h.l); xp(q, h.l); h.l = 0; return { da: R.da, n }; }
  const libros = i => { const [x, y, z] = xyz(i); let n = 0; for (let b = Math.max(0, y - 1); b <= Math.min(ALTO - 1, y + 3); b++) for (let c = Math.max(0, z - 4); c <= Math.min(T.D - 1, z + 4); c++) for (let a = Math.max(0, x - 4); a <= Math.min(T.W - 1, x + 4); a++) if (celdas[T.I(a, b, c)] === B.estanteria) n++; return n; };
  // rompe un bloque ya comprobado y da lo que suelta
  function rompe(j, ts, i, niv, saca, item) {
    const c = celdas[i], x = BLOQUES[c], dentro = esCofre(c) ? S.co?.[i] : c === B.horno ? vacia(i, ts) : null, cul = CULTIVOS[x.k], maduro = !!cul && ts - (S.tr[i] ?? 0) > CRECE; quita(i); delDia(j).b++; for (const [k, n] of Object.entries(dentro ?? {})) mete(j, saca, k, n); const campo = c === B.tronco || x.hoja || maduro ? suerte(j, "campo") ? 2 : 1 : 1, mineral = esMineral(c), sale = niv >= x.min || mineral && niv > 0;
    if (cul) { mete(j, saca, cul[0], maduro ? 1 + Math.floor(azar(1) * 2) : 1); if (maduro) mete(j, saca, cul[1], (cul[2] + Math.floor(azar(2) * (cul[3] - cul[2] + 1))) * campo); } else if (x.hoja) { const q = azar(3); if (q < .08) mete(j, saca, "manzana", campo); else if (q < .45) mete(j, saca, "hojas", campo); else if (q > .9) mete(j, saca, c === B.hojas_pino ? "brote_pino" : c === B.hojas_secas ? "brote_seco" : "brote", 1); } else if (c === B.mata) { const q = azar(4); if (q < .34) mete(j, saca, q < .16 ? "semilla" : q < .25 ? "semilla_zanahoria" : "semilla_fresa", 1); } else if (x.da && sale) mete(j, saca, x.da, mineral && (suerte(j, "doble") || toca(j, item, "fortuna")) ? 2 : campo);
    if (sale) { if (c === B.piedra) mision(j, "pica"); if (c === B.tronco) mision(j, "tala"); if (mineral) { mision(j, "mineral"); xp(j, c === B.amatista ? 2 : 1 + c - B.carbon); } }
  }
  function coloca(j, ts, i, k, g) { const br = BROTA[B[OBJETOS[k].pone]]; if (!suerte(j, "ahorro")) da(j, k, -1); pon(i, B[OBJETOS[k].pone] + (OBJETOS[k].gira ? g : 0), j.i + 1); if (br) S.tr[i] = ts; mision(j, "pon"); delDia(j).b++; j.st.b = (j.st.b ?? 0) + 1; if (j.st.b % 10 === 0) xp(j, 1); }

  // ---------- habilidades ---------- f: 1 mas lo que suma la rama de poder
  const HAB = {
    torbellino: (j, ts, f, l, item) => { if (item && !tiene(j, item) || OBJETOS[item]?.lejos) no("Coge un arma de mano."); const r = area(j, ts, l, Math.round(fuerza(j, item, ts) * f), 5, 8); if (item && OBJETOS[item]?.usos) gasta(j, item); return { l: r }; },
    furia: (j, ts, f) => potencia(j, "furia", 10 * f, ts),
    triple: (j, ts) => { if (!tiene(j, "arco")) no("Necesitas un arco."); j.li = [3, ts + LI_MS]; },
    lluvia: (j, ts, f, l) => { if (!tiene(j, "arco")) no("Necesitas un arco."); return { l: area(j, ts, l, Math.round(34 * (f + mod(j, "arco"))), 28, 8) }; },
    taladro: (j, ts, f, i, eje, s, item) => {
      const o = OBJETOS[item]; if (o?.her !== "pico" || !tiene(j, item)) no("Coge un pico."); ent(eje, 0, 2); if (s !== 1 && s !== -1) no("Eso no vale."); ent(i, 0, celdas.length - 1); const c = xyz(i), saca = {}; let n = 0, mal = "Ahí no hay nada que romper."; const hondo = 1 + Math.round((f - 1) / .15);
      for (let h = 0; h < hondo; h++) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const p = c.slice(); p[eje] += h * s; p[(eje + 1) % 3] += a; p[(eje + 2) % 3] += b; if (p[0] < 0 || p[2] < 0 || p[0] >= T.W || p[2] >= T.D || p[1] < 1 || p[1] >= ALTO) continue; const q = T.I(...p), x = BLOQUES[celdas[q]]; if (!x.id || x.agua || esCofre(x.id) || esCama(x.id) || x.id === B.ballesta) continue; try { puedeRomper(j, q, ts); } catch (e) { if (!(e instanceof Mal)) throw e; mal = e.message; continue; } rompe(j, ts, q, x.her === "pico" || !x.her ? o.nivel : 0, saca); n++; }
      if (!n) no(mal); for (let q = 0; q < 3 && tiene(j, item); q++) gasta(j, item); return { n, saca };
    },
    olfato: (j, ts, f) => potencia(j, "olfato", 15 * f, ts),
    muralla: (j, ts, f, i, eje, k) => {
      const o = OBJETOS[k]; if (!o?.pone || !BLOQUES[B[o.pone]].solido || !BLOQUES[B[o.pone]].opaco || k === "ballesta") no("Coge un bloque macizo para levantar el muro."); if (!tiene(j, k)) no("No te queda."); ent(eje, 0, 1); ent(i, 0, celdas.length - 1); const [x, y, z] = xyz(i), alto = 3 + Math.round((f - 1) / .15), junta = S.J.filter(q => !q.mu && ts - q.tp < 6e4 && cerca(q, x, z, 6)); let n = 0, mal = "Aquí no cabe un muro.";
      for (const a of [0, -1, 1, -2, 2]) for (let h = 0; h < alto; h++) { const X = x + (eje ? 0 : a), Z = z + (eje ? a : 0), Y = y + h; if (X < 0 || Z < 0 || X >= T.W || Z >= T.D || Y >= ALTO || !tiene(j, k)) continue; if (junta.some(q => Math.abs(q.p[0] - X - .5) < .85 && Math.abs(q.p[2] - Z - .5) < .85 && Y + 1 > q.p[1] && Y < q.p[1] + 1.9)) continue; const q = T.I(X, Y, Z); try { puedePoner(j, q, k, ts); } catch (e) { if (!(e instanceof Mal)) throw e; mal = e.message; continue; } coloca(j, ts, q, k, 0); n++; }
      if (!n) no(mal); return { n };
    },
    bastion: (j, ts, f) => { const l = gente(j, ts); for (const q of l) potencia(q, "escudo", 15 * f, ts); return { n: l.length }; },
    impulso: (j, ts) => potencia(j, "impulso", 4, ts),
    viento: (j, ts, f) => { const l = gente(j, ts); for (const q of l) potencia(q, "viento", 15 * f, ts); return { n: l.length }; },
    alivio: (j, ts, f) => sana(j, ts, 30 * f),
    aliento: (j, ts, f) => { let n = 0; for (const q of gente(j, ts)) if (q.mu && ts - q.mu < 3e4) { q.mu = 0; q.hp = 1; q.th = ts; q.tp = ts; n++; emitir({ alza: q.i, de: j.i }); } return { ...sana(j, ts, 50 * f), alza: n }; },
  };
  function sana(j, ts, n) { const l = gente(j, ts).filter(q => !q.mu); for (const q of l) { cura(q, n, ts); if (mod(j, "manto")) potencia(q, "escudo", 6, ts); if (q !== j) emitir({ cura: q.i, de: j.i, n: Math.round(n) }); } return { n: l.length, vida: j.hp }; }

  // ---------- acciones ----------
  const OPS = {
    r(j, ts, i, item) {
      puedeRomper(j, i, ts); if (item && !tiene(j, item)) no("No tienes esa herramienta."); const c = celdas[i], x = BLOQUES[c], o = OBJETOS[item], niv = o?.her === x.her ? o.nivel : 0; if (esMineral(c) && !niv) no("Para sacar minerales necesitas un pico."); prisa(j, tiempo(c, item, j, ts) * .8, ts); if (o?.usos && x.ms > 200) gasta(j, item); const saca = {}; rompe(j, ts, i, niv, saca, item); return { saca };
    },
    c(j, ts, i, k, g = 0) { const p = puedePoner(j, i, k, ts); ent(g, 0, 3); prisa(j, 90, ts); coloca(j, ts, i, k, g); return { z: p.Zi }; },
    // bomba: x, y, z es donde estalla y l a quien alcanza. En tu zona solo rompe lo natural y lo tuyo; en la guerra, lo del otro bando
    bo(j, ts, x, y, z, l = []) {
      if (!tiene(j, "bomba")) no("No te quedan bombas."); const tq = Math.max(j.tq ?? 0, ts - 2600) + 850; if (tq > ts) no("Espera un momento."); ent(x, 0, T.W - 1); ent(y, 0, ALTO - 1); ent(z, 0, T.D - 1); if (!cerca(j, x + .5, z + .5, OBJETOS.bomba.tira + 14)) no("Está muy lejos."); j.tq = tq; da(j, "bomba", -1);
      const r = area(j, ts, l, OBJETOS.bomba.dano, 4.5, 8, { p: [x + .5, y, z + .5] }), saca = {}; let n = 0;
      for (let a = -3; a <= 3; a++) for (let b = 3; b >= -3; b--) for (let c = -3; c <= 3; c++) { if (a * a + b * b + c * c > 7.5) continue; const X = x + a, Y = y + b, Z = z + c; if (X < 0 || Z < 0 || X >= T.W || Z >= T.D || Y < 1 || Y >= ALTO) continue; const q = T.I(X, Y, Z), C = celdas[q], Zi = T.zona(X, Z); if (!C || C === B.agua || C === B.fondo || nucleo(q)) continue;
        if (S.Z[Zi].b !== j.b) { if (guerra(ts) && atacable(Zi, j.b, ts)) { quita(q); n++; } } else if (!esCofre(C) && !esCama(C) && [0, j.i + 1].includes(Math.floor((ed.get(q) ?? 0) / 256)) && mio(j, q, ts)) { rompe(j, ts, q, 2, saca); n++; } }
      emitir({ boom: [x + .5, y, z + .5], de: j.i, ts }); return { n, l: r, saca };
    },
    fa(j, ts, id, n = 1) {
      const R = RECETAS[ent(id, 0, RECETAS.length - 1)]; ent(n, 1, 64); if (R.sitio === "horno") no("Eso se hace dentro de un horno."); for (const [k, q] of Object.entries(R.pide)) if (tiene(j, k) < q * n) no(`Te falta: ${NOMBRE(k)}.`); if (R.sitio && !junto(j, B[R.sitio])) no("Acércate a una mesa de trabajo.");
      for (const [k, q] of Object.entries(R.pide)) da(j, k, -q * n); let t = R.n * n; const m = ["Ciudad", "Tejados", "Colores", "Muebles y luz"].includes(R.grupo) ? "taller" : null, v = m ? mod(j, m) : 0; if (v) { const e = t * v; t += Math.floor(e) + (azar(id) < e % 1 ? 1 : 0); } da(j, R.da, t); mision(j, "fabrica", n); xp(j, n); return { da: R.da, n: t };
    },
    // horno: meter algo a hacer y recoger lo hecho
    ho(j, ts, i, id, n) {
      fogon(j, i); const R = RECETAS[ent(id, 0, RECETAS.length - 1)]; ent(n, 1, HORNO_MAX); if (R.sitio !== "horno") no("Eso no va en el horno."); let h = alDia(i, ts); if (h && h.j !== j.i) { if (h.n) no(`Lo está usando ${S.J[h.j].n}.`); sirve(S.J[h.j], h); h = null; } if (h && h.r !== id) { if (h.n) no("Espera a que acabe lo que hay dentro."); sirve(j, h); h = null; }
      if ((h ? h.n + h.l : 0) + n > HORNO_MAX) no("No cabe más."); for (const [k, q] of Object.entries(R.pide)) if (tiene(j, k) < q * n) no(`Te falta: ${NOMBRE(k)}.`); for (const [k, q] of Object.entries(R.pide)) da(j, k, -q * n); if (h) { if (!h.n) h.ts = ts; h.n += n; } else S.ho[i] = { j: j.i, r: id, n, l: 0, ts }; return {};
    },
    hs(j, ts, i) { fogon(j, i); const h = alDia(i, ts); if (!h || h.j !== j.i || !h.l) no("Aún no hay nada hecho."); const r = sirve(j, h); if (!h.n) delete S.ho[i]; return r; },
    // mesa de encantamientos: sube un nivel un encantamiento de algo que llevas
    eh(j, ts, i, item, k) {
      ent(i, 0, celdas.length - 1); const [x, y, z] = xyz(i); if (celdas[i] !== B.encantamiento) no("Ahí no hay una mesa de encantamientos."); if (!cerca(j, x + .5, z + .5, 8)) no("Está muy lejos."); const e = ENCANTOS.find(q => q.k === k); if (typeof item !== "string" || !e || !e.a.includes(tipoEnc(item))) no("Eso no se puede encantar así."); if (!tiene(j, item) && j.ar !== item) no("No tienes eso.");
      const n = j.en?.[item]?.[k] ?? 0; if (n >= 3) no("Ya está al máximo."); if (libros(i) < ENC_LIBROS[n]) no(`Hacen falta ${ENC_LIBROS[n]} estanterías cerca de la mesa.`); for (const [q, c] of Object.entries(ENC_COSTE[n])) if (tiene(j, q) < c) no(`Te falta: ${NOMBRE(q)}.`); for (const [q, c] of Object.entries(ENC_COSTE[n])) da(j, q, -c);
      ((j.en ??= {})[item] ??= {})[k] = n + 1; xp(j, 15 * (n + 1)); emitir({ encanta: [x + .5, y + 1, z + .5], de: j.i, ts }); return { n: n + 1 };
    },
    eq(j, ts, k) { if (k === null) { if (j.ar) da(j, j.ar, 1); j.ar = null; return; } if (!OBJETOS[k]?.arm || !tiene(j, k)) no("No tienes esa armadura."); if (j.ar) da(j, j.ar, 1); da(j, k, -1); j.ar = k; },
    co(j, ts, k) { const o = OBJETOS[k]; if (!o?.cura || !tiene(j, k)) no("Eso no se come."); const h = vida(j, ts); if (j.mu) no("Espera a volver."); if (h >= tope(j)) no("Tienes la vida llena."); if (ts - j.tc < 1500) no("Mastica."); j.tc = ts; da(j, k, -1); const n = o.cura * (1 + mod(j, "comer")), fe = mod(j, "festin"); cura(j, n, ts); if (fe) for (const q of gente(j, ts)) if (q !== j && !q.mu) { cura(q, n * fe, ts); emitir({ cura: q.i, de: j.i, n: Math.round(n * fe) }); } return { vida: j.hp }; },
    gj(j, ts, id, item) { const q = daGente(j, id, ts); llega(j, item, q.p[0], q.p[2], ts); const d = golpe(j, item, ts, lejania(j, q.p[0], q.p[2]))(); return { d: hiere(q, d, ts, j) }; },
    gg(j, ts, z, n, item) { const g = daGuardia(j, z, n, ts), N = T.nucleos[z]; llega(j, item, N.x, N.z, ts, 3); return hazGuardia(j, z, n, g, golpe(j, item, ts, lejania(j, N.x, N.z))(), ts); },
    gm(j, ts, z, q, item) {
      const m = daBicho(z, q, ts); llega(j, item, m.x, m.z, ts, 6); const d = golpe(j, item, ts, lejania(j, m.x, m.z))(), t = BICHOS[m.t]; if (t.dano && !OBJETOS[item]?.lejos && ts - j.tb > 5000) { j.tb = ts; hiere(j, t.dano, ts); }
      return hazBicho(j, z, q, m, d, ts);
    },
    // una criatura alcanza a quien juega: lo avisa su propio navegador. Si no lo avisa, se cobra en gm
    mu(j, ts, z, q) { ent(z, 0, S.Z.length - 1); ent(q, 0, 7); const m = bicho(z, q, ts), t = m && BICHOS[m.t]; if (!m || m.en > ts || !t.dano) no("Ya no está."); if (!cerca(j, m.x, m.z, CORREA + t.alcance + 6)) no("Está muy lejos."); if (ts - j.tb < 700) no("Espera un momento."); j.tb = ts; return { d: hiere(j, t.dano, ts) }; },
    // una caida: la mide y la avisa el navegador de quien cae. Cuatro bloques no duelen; con mas de veinte no se sale andando
    ch(j, ts, alto) { ent(alto, CAIDA + 1, 60); if (j.mu) no("Has caído."); if (ts - (j.tf ?? 0) < 700) no("Espera un momento."); j.tf = ts; if (activo(j, "impulso", ts)) { j.bf.impulso = 0; return { d: 0 }; } const d = Math.round((alto - CAIDA) * 6 * (1 - Math.min(1, mod(j, "caida") + enc(j, j.ar, "pluma")))); return { d: d ? hiere(j, d, ts) : 0 }; },
    // una flecha que no da a nadie y se pierde
    fl(j, ts, item) { if (!OBJETOS[item]?.lejos || !tiene(j, item)) no("No tienes eso."); if (!tiene(j, "flecha")) no("No te quedan flechas."); if (!suerte(j, "flecha")) da(j, "flecha", -1); gasta(j, item); return {}; },
    cf(j, ts, i, k, n) { ent(i, 0, celdas.length - 1); const [x, , z] = xyz(i); if (!esCofre(celdas[i])) no("Ahí no hay un cofre."); if (!cerca(j, x + .5, z + .5, 8)) no("Está muy lejos."); const o = S.J[Math.floor((ed.get(i) ?? 0) / 256) - 1]; if (o !== j && !(o?.f && o.f === j.f)) no("Este cofre es de otra persona."); const c = (S.co ??= {})[i] ??= {}; if (n === undefined) return {}; cosa(k, Math.abs(ent(n, -9999, 9999))); if (k === "moneda") no("Las monedas no caben."); if (n > 0) atado(j, k, n);
      if (n > 0) { if (tiene(j, k) < n) no(`Te falta: ${NOMBRE(k)}.`); if (esEquipo(k) && j.us[k]) no("Las herramientas usadas no se pueden guardar."); if (!Object.hasOwn(c, k) && Object.keys(c).length >= COFRE_MAX) no("El cofre está lleno."); da(j, k, -n); c[k] = (Object.hasOwn(c, k) ? c[k] : 0) + n; } else { if (!Object.hasOwn(c, k) || c[k] < -n) no("No hay tanto."); if (!(c[k] += n)) delete c[k]; da(j, k, -n); } emitir({ cofre: i }); return {}; },
    ca(j, ts, i) { ent(i, 0, celdas.length - 1); const [x, , z] = xyz(i); if (!esCama(celdas[i])) no("Ahí no hay una cama."); if (!cerca(j, x + .5, z + .5, 8)) no("Está muy lejos."); if (S.Z[zonaDe(x, z)].b !== j.b) no("Esta cama es del otro bando."); j.ca = i; return {}; },
    pf(j, ts) { if (!tiene(j, "cohete")) no("No tienes cohetes."); da(j, "cohete", -1); emitir({ cohete: j.p.slice(), n: S.n++, ts }); return {}; },
    re(j, ts) { if (!j.mu) no("Ya estás en pie."); if (ts < j.mu) no("Todavía no."); j.p = casa(j, ts); j.tp = ts; j.mu = 0; j.hp = tope(j); j.th = ts; return { p: j.p }; },
    // ---------- clase, arbol y habilidades ----------
    cl(j, ts, k) { ent(k, 0, CLASES.length - 1); if (j.k === k) no("Ya eres de esa clase."); if (j.k !== undefined) { if (guerra(ts)) no("Durante la guerra no se cambia de clase."); if (j.mo < CLASE_COSTE) no(`Cambiar de clase cuesta ${CLASE_COSTE} monedas.`); j.mo -= CLASE_COSTE; } const h = vida(j, ts), v = j.e ? ts : 0; j.k = k; j.sk = Array(9).fill(0); j.e = [v, v]; j.bf = {}; delete j.li; j.hp = Math.min(tope(j), h); j.th = Math.max(j.th, ts - 6000); emitir({ clase: j.i }); return {}; },
    pt(j, ts, i) { const c = claseDe(j); if (!c) no("Elige antes una clase."); const n = c.nodos[ent(i, 0, 8)]; if (j.sk[i] >= n.max) no("Esa mejora ya está al máximo."); if (falta(j, i)) no(`Antes sube ${c.nodos[i - 1].n}.`); if (puntos(j) < 1) no("No te quedan puntos. Ganas uno por nivel."); j.sk[i]++; return {}; },
    ol(j, ts) { if (!claseDe(j) || !j.sk.some(Boolean)) no("Aún no has gastado puntos."); if (guerra(ts)) no("Durante la guerra no se puede."); if (j.mo < OLVIDA_COSTE) no(`Cuesta ${OLVIDA_COSTE} monedas.`); const h = vida(j, ts); j.mo -= OLVIDA_COSTE; j.sk = Array(9).fill(0); j.hp = Math.min(tope(j), h); j.th = Math.max(j.th, ts - 6000); return {}; },
    hb(j, ts, n, ...a) { const c = claseDe(j); if (!c) no("Elige antes una clase."); ent(n, 0, 1); if (n && !mod(j, "esp")) no("Desbloquea tu especial en el árbol."); if (espera(j, n, ts) > 400) no("Todavía no está lista."); const H = c.hab[n].k, r = HAB[H](j, ts, 1 + mod(j, "poder"), ...a) ?? {}; j.e[n] = ts; emitir({ hab: H, de: j.i, p: j.p.slice(), ts }); return r; },
    // tocar la campana o la fuente: cuenta las casas de alrededor y funda la ciudad si ya toca
    to(j, ts, i) { ent(i, 0, celdas.length - 1); const [x, , z] = xyz(i); if (!PLAZA.has(celdas[i])) no("Ahí no hay campana ni fuente."); if (!cerca(j, x + .5, z + .5, 9)) no("Está muy lejos."); if (ts - (j.tt ?? 0) < 800) no("Espera un momento."); j.tt = ts; const r = revisa(i, ts); emitir({ toca: [x, xyz(i)[1], z], c: celdas[i], de: j.i, ts }); return r; },
    vc(j, ts, i) {
      const c = S.Ci.find(q => q.i === i); if (!c) no("Esa ciudad ya no está."); const [x, y, z] = xyz(i); if (S.Z[T.zona(x, z)].b !== j.b) no("Esa ciudad es del otro bando."); if (guerra(ts)) no("Durante la guerra solo puedes volver a la capital."); if (ts - j.th < 8000) no("Te acaban de herir. Espera un poco."); if (ts - j.tv < (mod(j, "rutas") ? 5e3 : 2e4)) no("Acabas de viajar. Espera un poco.");
      for (let r = 1; r < 6; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (const h of [0, 1, -1, 2, -2]) { const X = x + a, Y = y + h, Z = z + b; if (Math.max(Math.abs(a), Math.abs(b)) !== r || X < 1 || Z < 1 || X >= T.W - 1 || Z >= T.D - 1 || Y < 1 || Y >= ALTO - 2) continue; const q = T.I(X, Y, Z), A = T.W * T.D; if (!BLOQUES[celdas[q - A]].solido || BLOQUES[celdas[q]].solido || BLOQUES[celdas[q + A]].solido || celdas[q] === B.agua) continue; j.tv = ts; j.p = [X + .5, Y, Z + .5]; j.tp = ts; return { p: j.p }; }
      no("La plaza está tapada."); },
    vi(j, ts, z) { ent(z, 0, S.Z.length - 1); if (j.mu) no("Has caído."); if (S.Z[z].b !== j.b) no("Solo puedes viajar a zonas de tu bando."); if (guerra(ts) && z !== T.cap[j.b]) no("Durante la guerra solo puedes volver a la capital."); if (ts - j.th < 8000) no("Te acaban de herir. Espera un poco."); if (ts - j.tv < (mod(j, "rutas") ? 5e3 : 2e4)) no("Acabas de viajar. Espera un poco."); j.tv = ts; j.p = sitioDe(z); j.tp = ts; return { p: j.p }; },
    ve(j, ts, k, n) { if (!Object.hasOwn(CAMBIO, k)) no("Eso no se cambia aquí."); ent(n, 1, 20); const l = CAMBIO[k][0]; if (tiene(j, k) < l * n) no(`Te falta: ${NOMBRE(k)}.`); let t = 0; for (let a = 0; a < n; a++) { t += precio(k).vende; S.C[k]++; } da(j, k, -l * n); j.mo += t; mision(j, "vende", n); return { mo: t }; },
    cm(j, ts, k, n) { if (!Object.hasOwn(CAMBIO, k)) no("Eso no se cambia aquí."); ent(n, 1, 20); if (S.C[k] < n) no("No queda en la casa de cambio."); let t = 0; const c = S.C[k]; for (let a = 0; a < n; a++) { t += precio(k).compra; S.C[k]--; } if (j.mo < t) { S.C[k] = c; no("No tienes monedas suficientes."); } j.mo -= t; da(j, k, CAMBIO[k][0] * n); return { mo: -t }; },
    of(j, ts, a, n, b, m) { cosa(a, n); cosa(b, m); if (a === b) no("Pide otra cosa."); if (S.M.filter(o => o.j === j.i).length >= 5) no("Máximo 5 ofertas a la vez."); if (tiene(j, a) < n) no(`Te falta: ${NOMBRE(a)}.`); atado(j, a, n); da(j, a, -n); S.M.push({ id: S.mid++, j: j.i, a, n, b, m, ts }); },
    ac(j, ts, id) { const o = S.M.find(q => q.id === id); if (!o) no("Esa oferta ya no está."); const q = S.J[o.j]; if (q === j) no("Es tu oferta."); if (q.b !== j.b && guerra(ts)) no("Durante la guerra no se comercia con el otro bando."); if (tiene(j, o.b) < o.m) no(`Te falta: ${NOMBRE(o.b)}.`); atado(j, o.b, o.m); da(j, o.b, -o.m); da(q, o.b, o.m); da(j, o.a, o.n); S.M.splice(S.M.indexOf(o), 1); xp(j, 5); xp(q, 5); emitir({ trato: q.i, con: j.i, o }); },
    qu(j, ts, id) { const o = S.M.find(q => q.id === id && q.j === j.i); if (!o) no("Esa oferta ya no está."); da(j, o.a, o.n); S.M.splice(S.M.indexOf(o), 1); },
    gi(j, ts, id, k, n) { cosa(k, n); const q = S.J[ent(id, 0, S.J.length - 1)]; if (q === j || q.b !== j.b) no("Solo a gente de tu bando."); if (!cerca(j, q.p[0], q.p[2], 12) || ts - q.tp > 6e4) no("Tiene que estar a tu lado."); if (tiene(j, k) < n) no(`Te falta: ${NOMBRE(k)}.`); atado(j, k, n); da(j, k, -n); da(q, k, n); emitir({ regalo: q.i, de: j.i, k, n }); },
    ap(j, ts, k, n) { const z = zonaDe(j.p[0], j.p[2]), Z = S.Z[z]; if (Z.b !== j.b) no("Esta zona no es de tu bando."); const M = MEJORA[Z.lv]; if (!M) no("Esta zona ya está al máximo."); if (!Object.hasOwn(M, k)) no("Eso no hace falta aquí."); const x = 1 + mod(j, "aporte"), fal = M[k] - (Z.ap[k] ?? 0); n = Math.min(ent(n, 1, 9999), Math.ceil(fal / x), tiene(j, k)); if (n < 1) no("No hace falta más, o no tienes."); da(j, k, -n); Z.ap[k] = (Z.ap[k] ?? 0) + Math.min(fal, Math.max(n, Math.floor(n * x))); mision(j, "aporta", n); xp(j, Math.ceil(n / 5)); if (Object.entries(M).every(([q, m]) => (Z.ap[q] ?? 0) >= m)) { Z.lv++; Z.ap = {}; Z.g = null; suceso(ts, { q: "sube", z, lv: Z.lv, b: Z.b }); } return { n }; },
    fn(j, ts, a, b, ab) { if (j.f) no("Ya estás en una facción."); ent(a, 0, FAC_A.length - 1); ent(b, 0, FAC_B.length - 1); const n = `${FAC_A[a]} ${FAC_B[b]}`; if (S.Fa.some(f => f.n === n)) no("Ese nombre ya está cogido."); if (j.mo < FAC_COSTE) no(`Cuesta ${FAC_COSTE} monedas.`); j.mo -= FAC_COSTE; const f = { id: S.fid++, n, b: j.b, l: j.i, of: [], m: [j.i], ab: !!ab, pe: [], co: {}, mo: 0, caps: 0, xp: 0 }; S.Fa.push(f); j.f = f.id; suceso(ts, { q: "faccion", a: j.i, n }); },
    fu(j, ts, id) { if (j.f) no("Ya estás en una facción."); const f = S.Fa.find(q => q.id === id); if (!f || f.b !== j.b) no("No puedes entrar ahí."); if (f.m.length >= FAC_MAX) no("Está llena."); if (f.ab) { f.m.push(j.i); j.f = f.id; f.pe = f.pe.filter(q => q !== j.i); } else if (!f.pe.includes(j.i)) f.pe.push(j.i); return { dentro: f.ab }; },
    fs(j) { const f = fac(j); if (!f) no("No tienes facción."); f.m = f.m.filter(q => q !== j.i); f.of = f.of.filter(q => q !== j.i); j.f = 0; if (!f.m.length) S.Fa.splice(S.Fa.indexOf(f), 1); else if (f.l === j.i) { f.l = f.of[0] ?? f.m[0]; f.of = f.of.filter(q => q !== f.l); } },
    fp(j, ts, id, si) { const f = fac(j), q = S.J[ent(id, 0, S.J.length - 1)]; if (!manda(j, f) || !f.pe.includes(id)) no("No puedes hacer eso."); f.pe = f.pe.filter(x => x !== id); if (si) { if (q.f) no("Ya está en otra facción."); if (f.m.length >= FAC_MAX) no("Está llena."); f.m.push(id); q.f = f.id; } },
    fe(j, ts, id) { const f = fac(j), q = S.J[ent(id, 0, S.J.length - 1)]; if (!manda(j, f) || !f.m.includes(id) || id === f.l || id === j.i || (f.of.includes(id) && f.l !== j.i)) no("No puedes hacer eso."); f.m = f.m.filter(x => x !== id); f.of = f.of.filter(x => x !== id); q.f = 0; },
    fo(j, ts, id) { const f = fac(j); if (!f || f.l !== j.i || !f.m.includes(id) || id === j.i) no("Solo quien lidera."); f.of = f.of.includes(id) ? f.of.filter(x => x !== id) : [...f.of, id]; },
    fv(j) { const f = fac(j); if (!f || f.l !== j.i) no("Solo quien lidera."); f.ab = !f.ab; },
    fd(j, ts, k, n) { cosa(k, n); const f = fac(j); if (!f) no("No tienes facción."); if (tiene(j, k) < n) no(`Te falta: ${NOMBRE(k)}.`); atado(j, k, n); da(j, k, -n); if (k === "moneda") f.mo += n; else f.co[k] = (f.co[k] ?? 0) + n; },
    fr(j, ts, k, n) { cosa(k, n); const f = fac(j); if (!manda(j, f)) no("Solo quien lidera y sus oficiales."); if ((k === "moneda" ? f.mo : f.co[k] ?? 0) < n) no("No hay tanto en el cofre."); if (k === "moneda") f.mo -= n; else if (!(f.co[k] -= n)) delete f.co[k]; da(j, k, n); },
    ra(j, ts, n) { ent(n, 0, FRASES.length - 1); if (ts - j.tr < 3000) no("Espera un momento."); j.tr = ts; const r = { j: j.i, b: j.b, n, z: zonaDe(j.p[0], j.p[2]), ts }; S.ra.push(r); if (S.ra.length > 40) S.ra.shift(); emitir({ radio: r }); },
    mi(j, ts, n) { const m = j.mis.l[ent(n, 0, 2)]; if (!m || m.c || m.h < m.n) no("Esa misión no está acabada."); m.c = 1; j.mo += m.p; xp(j, 20); return { mo: m.p }; },
    as(j, ts, a) { j.a = aspecto(a); },
  };
  const aspecto = a => [ent(a?.[0], 0, PIELES.length - 1), ent(a?.[1], 0, PELOS.length - 1), ent(a?.[2], 0, 3)];
  const clave = n => n.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
  function entrar(u, ts, n, b, a) {
    if (Object.hasOwn(S.U, u)) return { id: S.U[u] }; n = String(n ?? "").trim(); if (!/^[\p{L}\p{N}_.]{3,14}$/u.test(n)) no("El apodo lleva de 3 a 14 letras o números, sin espacios."); if (S.J.some(j => clave(j.n) === clave(n))) no("Ese apodo ya está cogido."); ent(b, 0, 1); a = aspecto(a);
    if (cupo(ts)[b] - cupo(ts)[1 - b] >= 3) no("Ese bando tiene mucha más gente ahora. Entra en el otro."); if (S.J.length >= 5000) no("El mundo está lleno."); const i = S.J.length; S.U[u] = i;
    const j = { i, n, b, a, p: sitioDe(T.cap[b]), tp: ts, hp: VIDA, th: ts - 1e5, inv: { pan: 3, antorcha: 5 }, us: {}, ar: null, mo: 20, xp: 0, f: 0, tm: 0, tg: 0, tb: 0, tc: 0, tr: 0, tv: 0, mu: 0, ult: ts, al: ts, dd: 0, mis: { d: 0, l: [] }, st: {}, v: 0 }; S.J.push(j); suceso(ts, { q: "llega", a: i, b }); return { id: i };
  }
  const cupo = ts => { const n = [0, 0]; for (const j of S.J) if (ts - j.ult < 3 * DIA) n[j.b]++; return n; };
  function diario(j, ts) {
    j.ult = ts; if (j.dd === S.dia) return; j.dd = S.dia; const m = S.Z.filter(z => z.b === j.b), t = 10 + m.length * 2 + m.reduce((a, z) => a + z.lv, 0) + S.Ci.reduce((a, c) => { const [x, , z] = xyz(c.i); return a + (S.Z[T.zona(x, z)].b === j.b ? Math.min(10, c.c) : 0); }, 0); j.mo += t; emitir({ tributo: j.i, n: t });
    const l = [], q = [...MISIONES]; for (let k = 0; k < 3; k++) { const [x] = q.splice(mezcla(S.dia, j.i, k) % q.length, 1); l.push({ k: x.k, n: x.t[mezcla(S.dia, j.i, k, 5) % 2], h: 0, c: 0, p: x.p }); } j.mis = { d: S.dia, l };
  }
  const JEFE = {
    crece: (d, ts) => { if (!crece(ts)) no("Ya es lo más grande posible."); },
    guerra: (d, ts) => { S.fz = d.min ? ts + ent(d.min, 1, 240) * MIN : 0; tic(ts, true); }, nombre: d => { const j = S.J.find(q => clave(q.n) === clave(String(d.de))); if (!j) no("No está."); j.n = d.a ? String(d.a).slice(0, 14) : "Vecino" + j.i; }, fuera: d => { const j = S.J.find(q => clave(q.n) === clave(String(d.de))); if (!j) no("No está."); j.ban = d.si !== false; },
    xp: d => { const j = S.J.find(q => clave(q.n) === clave(String(d.a))); if (!j) no("No está."); xp(j, ent(d.n, 1, 1e5)); },
    da: d => { const j = S.J.find(q => clave(q.n) === clave(String(d.a))); if (!j) no("No está."); cosa(d.k, d.n); da(j, d.k, d.n); },
  };

  // ---------- reloj: una vez por minuto ----------
  function tic(ts, ahora) {
    const d = madrid(ts).dia, g = guerra(ts); if (!ahora) S.t = ts;
    for (const i of Object.keys(S.su)) revisa(+i, ts); for (const i of Object.keys(S.tr)) if (ts - S.tr[i] > CRECE_ARBOL && BLOQUES[celdas[i]].brota) arbol(+i, ts);
    if (S.gu && !g) { S.gu = false; for (const Z of S.Z) { Z.pr = 0; Z.qu = {}; Z.g = null; } suceso(ts, { q: "fin", r: S.Z.filter(z => z.b === 0).length }); }
    if (d !== S.dia) { S.dia = d; if (S.gan || d - S.temp.ini >= TEMPORADA) temporada(ts, d); S.cr[d] = { ini: S.Z.map(z => z.b), ev: [], j: {} }; if (S.temp.ini !== d && activos(ts) > S.Z.length) crece(ts); for (const k of Object.keys(S.cr)) if (+k < d - 20) delete S.cr[k]; for (const k in S.C) S.C[k] += Math.round((CAMBIO[k][2] - S.C[k]) * .4); S.M = S.M.filter(o => { if (ts - o.ts < 5 * DIA) return true; da(S.J[o.j], o.a, o.n); return false; }); emitir({ dia: d }); }
    if (!S.gu && g) { S.gu = true; for (const Z of S.Z) { Z.pr = 0; Z.qu = {}; Z.g = null; Z.es = 0; } suceso(ts, { q: "guerra" }); }
  }
  const activos = ts => { const n = cupo(ts); return n[0] + n[1]; };
  // El mundo se alarga por el sur con una fila entera de zonas, mitad para cada bando. Lo construido no se mueve
  function crece(ts) {
    const { F, K } = S.temp; if (S.Z.length + F > MAX_ZONAS) return false; const W = T.W, A = T.W * T.D, B2 = W * (T.D + LADO), nuevo = i => { const y = Math.floor(i / A); return i - y * A + y * B2; }, l = []; for (const [i, v] of ed) l.push(nuevo(i), v); const mapa = o => Object.fromEntries(Object.entries(o ?? {}).map(([i, v]) => [nuevo(+i), v]));
    S.tr = mapa(S.tr); S.co = mapa(S.co); S.su = mapa(S.su); S.ho = mapa(S.ho); for (const c of S.Ci) c.i = nuevo(c.i); for (const Z of S.Z) Z.to = Z.to.map(nuevo); for (const j of S.J) if (j.ca !== undefined) j.ca = nuevo(j.ca); S.temp = { ...S.temp, k0: S.temp.k0 ?? K, K: K + 1 }; S.Z.push(...zonasNuevas(F, 1)); carga(l); suceso(ts, { q: "crece", n: S.Z.length }); emitir({ crece: S.Z.length }); return true;
  }
  function temporada(ts, d) {
    const r = S.Z.filter(z => z.b === 0).length, a = S.Z.length - r, g = S.gan ? S.gan - 1 : r === a ? -1 : r > a ? 0 : 1; S.hist.push({ n: S.temp.n, g, r, a }); const n = cupo(ts), t = n[0] + n[1], [F, K] = t > 100 ? [8, 8] : t > 40 ? [8, 6] : MUNDO;
    S.temp = { n: S.temp.n + 1, ini: d, F, K, s: mezcla(S.temp.s, S.temp.n) % 1e6 }; S.gan = null; S.Z = zonasNuevas(F, K); S.M = []; S.tr = {}; S.co = {}; S.Ci = []; S.su = {}; S.ho = {}; for (const j of S.J) delete j.en; for (const j of S.J) delete j.ca; S.C = Object.fromEntries(Object.entries(CAMBIO).map(([k, v]) => [k, v[2]])); carga([]);
    for (const f of S.Fa) { f.co = {}; f.mo = 0; } for (const j of S.J) { if (j.b === g) j.v++; Object.assign(j, { inv: { pan: 3, antorcha: 5 }, us: {}, ar: null, mo: 20, p: sitioDe(T.cap[j.b]), tp: ts, mu: 0, hp: tope(j), th: ts, bf: {} }); } emitir({ temporada: S.temp.n, gana: g }); 
  }
  const avanza = hasta => { while (S.t + MIN <= hasta) tic(S.t + MIN); };

  // ---------- entrada ----------  h = { u, d: '{"p":[x,y,z],"o":[["r",123],...]}', ts }
  function corre(h) {
    let d = h.d; if (typeof d === "string") try { d = JSON.parse(d); } catch { return { error: "Formato no válido." }; } if (!d || typeof d !== "object") return { error: "Formato no válido." };
    const prueba = f => { try { return { r: f() ?? {} }; } catch (e) { if (!(e instanceof Mal) && globalThis.VER_FALLOS) console.error(e); return { error: e instanceof Mal ? e.message : "Eso no vale." }; } };
    if (h.q === "j") return prueba(() => { if (!Object.hasOwn(JEFE, d.jefe)) no("No existe."); return JEFE[d.jefe](d, h.ts); });
    if (d.en) return prueba(() => entrar(h.u, h.ts, ...(Array.isArray(d.en) ? d.en : []))); const j = Object.hasOwn(S.U, h.u) ? S.J[S.U[h.u]] : null; if (!j) return { error: "Antes tienes que registrarte." }; if (j.ban) return { error: "Tu cuenta está suspendida." };
    diario(j, h.ts); const pos = d.p ? prueba(() => mueve(j, d.p, h.ts)) : null, l = Array.isArray(d.o) ? d.o.slice(0, 60) : [];
    return { pos: pos?.error, l: l.map(o => prueba(() => { if (!Array.isArray(o) || !Object.hasOwn(OPS, o[0])) no("No existe."); if (j.mu && o[0] !== "re" && !"ra fd fr fp fe fo fv fs mi of qu".split(" ").includes(o[0])) no("Has caído."); return OPS[o[0]](j, h.ts, ...o.slice(1, 7)); })) };
  }
  return { S, corre, avanza, guarda, guerra, vida, tope, fuerza, ritmo, gente, precio, activos, atacable, enFrente, vecinas, bicho, guardias: (z, ts) => { const Z = S.Z[z]; return !Z.g || ts - Z.gt > 3e5 ? Array(nGuardias(z)).fill(GUARDIA.vida) : Z.g; }, esCapital, zonaDe, nombre, xyz, puedeRomper, puedePoner, tiempo, junto, fac, manda, cupo, mio, casas, ciudadEn, libros, hornoDe: (i, ts) => { const h = S.ho[i]; if (!h) return null; const q = Math.min(h.n, Math.max(0, Math.floor((ts - h.ts) / HORNO_MS))), n = h.n - q; return { j: h.j, r: h.r, n, l: h.l + q, va: n ? Math.max(0, (ts - h.ts - q * HORNO_MS) / HORNO_MS) : 0 }; }, jugador: u => Object.hasOwn(S.U, u) ? S.J[S.U[u]] : null, tiene, nucleo, get T() { return T; }, get celdas() { return celdas; }, dueno: i => Math.floor((ed.get(i) ?? 0) / 256) - 1, get cambios() { return ed.size; } };
}
