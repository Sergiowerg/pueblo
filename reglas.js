// Reglas que comparten el servidor y el navegador: edificios, niveles, aspecto y terreno.

export const ENERGIA = 6;
// coste en energia, nivel minimo, golpes que aguanta
export const TIPOS = {
  casa: { nombre: "Casa", un: "una casa", nota: "Para una familia", coste: 1, nivel: 1, hp: 3 },
  parque: { nombre: "Parque", un: "un parque", nota: "Árboles y estanque", coste: 1, nivel: 1, hp: 2 },
  tienda: { nombre: "Tienda", un: "una tienda", nota: "Con toldo y todo", coste: 1, nivel: 1, hp: 3 },
  granja: { nombre: "Granja", un: "una granja", nota: "Incluye vaca", coste: 1, nivel: 1, hp: 3 },
  // Ideas de los comentarios de TikTok: solo hay una de cada, ocupan 2x2 solares y no se pueden tirar
  vater: { nombre: "Váter gigante", un: "un váter gigante", nota: "", coste: 0, nivel: 99, hp: 1, lado: 2, idea: true, unico: true, fijo: true },
  estatua: { nombre: "Estatua alada", un: "una estatua alada", nota: "", coste: 0, nivel: 99, hp: 1, lado: 2, idea: true, unico: true, fijo: true },
  panaderia: { nombre: "Panadería", un: "una panadería", nota: "Donut en el tejado", coste: 1, nivel: 2, hp: 3 },
  piscina: { nombre: "Piscina", un: "una piscina", nota: "Con trampolín", coste: 1, nivel: 2, hp: 2 },
  escuela: { nombre: "Escuela", un: "una escuela", nota: "Nadie ha visto al profe", coste: 2, nivel: 3, hp: 4 },
  torre: { nombre: "Torre", un: "una torre", nota: "La más alta", coste: 2, nivel: 3, hp: 5 },
  faro: { nombre: "Faro", un: "un faro", nota: "Solo junto al agua", coste: 2, nivel: 4, hp: 4 },
  hospital: { nombre: "Hospital", un: "un hospital", nota: "Por si el meteorito", coste: 2, nivel: 4, hp: 4 },
  noria: { nombre: "Noria", un: "una noria", nota: "Gira de verdad", coste: 3, nivel: 5, hp: 4 },
  castillo: { nombre: "Castillo", un: "un castillo", nota: "Cuatro torres", coste: 3, nivel: 6, hp: 6 },
  cohete: { nombre: "Cohete", un: "un cohete", nota: "Nadie sabe adónde va", coste: 3, nivel: 7, hp: 5 },
  recuerdo: { nombre: "Recuerdo", un: "un recuerdo", nota: "", coste: 0, nivel: 99, hp: 1, oculto: true, fijo: true },
};
export const NIVELES = [0, 50, 130, 250, 420, 650, 950, 1400, 2000, 3000];
export const nivelDe = p => NIVELES.findLastIndex(n => p >= n) + 1;

export const ASPECTO = {
  piel: ["#ffe0c2", "#f2b98c", "#c98d63", "#8d5a3a", "#5c3a26", "#8fd46a"],
  pelo: ["corto", "largo", "moño", "cresta", "rizos", "calvo"],
  tono: ["#1a1a22", "#5a2e14", "#c8742c", "#e2b32a", "#d8d8de", "#e64f9c", "#3f6fe0"],
  ropa: ["#ff4d5e", "#ff8a1f", "#ffc928", "#35b86b", "#1fa9c9", "#3f6fe0", "#8b55d6", "#e64f9c", "#f4f4f7", "#2b2d42"],
  pantalon: ["#2f5bd0", "#333a55", "#4a3b2d", "#6b4a8a", "#8a92a6", "#2f7f56"],
  extra: ["nada", "gorra", "gafas", "corona", "cono", "chistera", "mochila", "donut"],
};
export const aspectoValido = a => { const r = {}; for (const [k, v] of Object.entries(ASPECTO)) { if (!v.includes(a?.[k])) return null; r[k] = a[k]; } return r; };
export const aspectoAzar = (azar = Math.random) => Object.fromEntries(Object.entries(ASPECTO).map(([k, v]) => [k, v[Math.floor(azar() * v.length)]]));

// ---------- TERRENO INFINITO ----------
// El mapa son celdas. Cada 5 celdas hay calle; entre calles queda un barrio de 4x4 solares.
// Todo sale de una formula, asi que no hay que guardar el terreno: servidor y navegador calculan lo mismo.
export const L = 5, PLAZA = 2, mod = (a, n) => ((a % n) + n) % n, barrioDe = x => Math.floor(x / L);
const ruido = (a, b, s = 0) => { let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(s + 1, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// Rios: bajan de norte a sur cambiando de barrio. Uno cada 10 barrios; ninguno toca el centro.
const cauce = (k, bz) => 6 + 10 * k + Math.round(2 * Math.sin(bz * .8 + k * 2.1));
function esRio(bx, bz, lx, lz) {
  for (let k = Math.floor((bx - 9) / 10); k <= Math.ceil((bx - 3) / 10); k++) {
    const a = cauce(k, bz), b = cauce(k, bz + 1), x = bx * L + lx, i = Math.min(a, b) * L + 2, f = Math.max(a, b) * L + 3;
    if (bx === a && (lx === 2 || lx === 3) && lz <= 3) return true;
    if (bx === b && (lx === 2 || lx === 3) && lz >= 2) return true;
    if ((lz === 2 || lz === 3) && x >= i && x <= f) return true;
  }
  return false;
}
const tieneRio = (bx, bz) => { for (let z = 0; z < L; z++) for (let x = 0; x < L; x++) if (esRio(bx, bz, x, z)) return true; return false; };
const memo = new Map();
export function paisaje(bx, bz) {
  if (Math.max(Math.abs(bx - PLAZA), Math.abs(bz - PLAZA)) <= 1) return bx === PLAZA && bz === PLAZA ? "plaza" : "llano";
  const k = bx + "," + bz; let v = memo.get(k);
  if (!v) { const r = ruido(bx, bz); v = tieneRio(bx, bz) ? "rio" : r < .1 ? "lago" : r < .17 ? "monte" : r < .45 ? "bosque" : "llano"; if (memo.size > 20000) memo.clear(); memo.set(k, v); }
  return v;
}
export function celda(x, z) {
  const bx = barrioDe(x), bz = barrioDe(z), lx = mod(x, L), lz = mod(z, L), calle = !lx || !lz;
  if (esRio(bx, bz, lx, lz)) return calle ? "puente" : "agua";
  if (calle) return "calle";
  const p = paisaje(bx, bz);
  if (p === "plaza") return "plaza"; if (p === "monte") return "monte"; if (p === "lago" && (lx === 2 || lx === 3) && (lz === 2 || lz === 3)) return "agua";
  return "solar";
}
export const juntoAlAgua = (x, z) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => celda(x + a, z + b) === "agua");
export const arbolEn = (x, z) => paisaje(barrioDe(x), barrioDe(z)) === "bosque" && ruido(x, z, 7) < .75;
// Orden en que se despejan las nubes: anillos alrededor de la plaza, empezando cada anillo por el este.
export function* espiral() {
  yield [PLAZA, PLAZA];
  for (let r = 1; ; r++) { const l = []; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.max(Math.abs(a), Math.abs(b)) === r) l.push([a, b]); l.sort((p, q) => mod(Math.atan2(p[1], p[0]), 2 * Math.PI) - mod(Math.atan2(q[1], q[0]), 2 * Math.PI)); for (const [a, b] of l) yield [PLAZA + a, PLAZA + b]; }
}

// ---------- OFICIOS ----------
// Se eligen votando. Cada persona con oficio puede trabajar una vez al dia sin gastar energia.
export const OFICIOS = {
  alcaldia: { nombre: "Alcaldía", plazas: 1, hace: "Convoca una fiesta para todo el pueblo. Su voto al evento de mañana vale por 3.", verbo: "Convocar una fiesta" },
  consejo: { nombre: "Consejo", plazas: 3, hace: "Ayuda en el evento del día sin gastar energía. Su voto al evento de mañana vale por 2.", verbo: "Ayudar en el evento" },
  policia: { nombre: "Policía", plazas: 2, hace: "Vigila un edificio: ese día nadie más puede pegarle.", verbo: "Vigilar", en: true },
  bomberos: { nombre: "Bomberos", plazas: 2, hace: "Deja un edificio dañado como nuevo.", verbo: "Dejarlo como nuevo", en: true },
  panaderia: { nombre: "Panadería", plazas: 2, hace: "Reparte pan: 1 de energía extra para quien haya entrado hoy.", verbo: "Repartir pan" },
  jardineria: { nombre: "Jardinería", plazas: 2, hace: "Llena de flores el edificio que quiera.", verbo: "Plantar flores", en: true },
};
// ---------- RUTINAS ----------
// Cada persona tiene la suya desde que llega: sale de su numero, asi que no cambia nunca. El oficio manda en el horario de trabajo.
const MANANA = [["panaderia", "Desayuna en la panadería"], ["plaza", "Le da los buenos días a Leo"], ["granja", "Da de comer a la vaca"], ["parque", "Sale a correr por el parque"]];
const TRABAJO = [["tienda", "Atiende en la tienda"], ["granja", "Trabaja en la granja"], ["torre", "Trabaja en la torre"], ["casa", "Trabaja desde casa"]];
const TARDE = [["parque", "Pasea por el parque"], ["vater", "Hace cola en el váter gigante"], ["estatua", "Se hace fotos con la estatua"], ["plaza", "Cotillea en la plaza"]];
const OFICIO = { alcaldia: ["plaza", "Atiende a la gente en la plaza"], consejo: ["plaza", "Se reúne con la alcaldía"], policia: ["torre", "Patrulla las calles"], bomberos: ["plaza", "Revisa las mangueras"], panaderia: ["panaderia", "Hornea pan"], jardineria: ["parque", "Cuida las plantas"] };
export function rutinaDe(id, oficio) {
  const r = i => ruido(id, 31 + i, 5), de = (l, i) => l[Math.floor(r(i) * l.length)], h = 6 + Math.floor(r(0) * 4), t = 16 + Math.floor(r(1) * 3), n = 21 + Math.floor(r(2) * 3);
  return [[h, ...de(MANANA, 3)], [h + 2, ...(OFICIO[oficio] ?? de(TRABAJO, 4))], [t, ...de(TARDE, 5)], [n, "casa", "Descansa en casa"]];
}
export const tramoDe = (rutina, hora) => { const i = rutina.findLastIndex(([h]) => hora >= h); return i < 0 ? rutina.length - 1 : i; };
export const NOMBRE_PAISAJE = { rio: "un barrio con río", lago: "un barrio con lago", monte: "una montaña", bosque: "un bosque", llano: "un prado", plaza: "la plaza" };
