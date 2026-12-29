// El mundo sale de una formula: mismos numeros, mismo mundo en todos los ordenadores. Solo sumas y productos (nada de senos).
import { ALTO, LADO, MAR, B, mezcla } from "./datos.js";
const suave = t => t * t * (3 - 2 * t);
function ruido2(s, x, z) {
  const X = Math.floor(x), Z = Math.floor(z), u = suave(x - X), v = suave(z - Z), h = (a, b) => mezcla(s, a, b) / 4294967296;
  const a = h(X, Z), b = h(X + 1, Z), c = h(X, Z + 1), d = h(X + 1, Z + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// Ruido en tres dimensiones para las cuevas. Se calcula cada cuatro bloques y se rellena entre medias: sale suave y rapido
const az3 = (s, x, y, z) => { let h = Math.imul(s ^ 2166136261, 16777619); h = Math.imul(h ^ x, 1540483477); h ^= h >>> 13; h = Math.imul(h ^ y, 1597334677); h ^= h >>> 15; h = Math.imul(h ^ z, 1103515245); h ^= h >>> 13; h = Math.imul(h, 1540483477); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
function ruido3(s, x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = suave(x - X), v = suave(y - Y), w = suave(z - Z), l = (a, b) => a + (b - a) * u, m = (b, c) => l(az3(s, X, b, c), az3(s, X + 1, b, c)), p = m(Y, Z), q = m(Y, Z + 1); return (p + (m(Y + 1, Z) - p) * v) * (1 - w) + (q + (m(Y + 1, Z + 1) - q) * v) * w;
}
const PASO = 4;
function cuevas(s, W, D, H) {
  const A = W / PASO + 1, C = D / PASO + 1, N = Math.floor(H / PASO) + 2, red = [0, 1, 2].map(() => new Float32Array(A * C * N)); let i = 0;
  for (let y = 0; y < N; y++) for (let z = 0; z < C; z++) for (let x = 0; x < A; x++, i++) { const X = x * PASO, Y = y * PASO, Z = z * PASO; red[0][i] = ruido3(s + 21, X / 25, Y / 15, Z / 25) - .5; red[1][i] = ruido3(s + 22, X / 25, Y / 15, Z / 25) - .5; red[2][i] = ruido3(s + 23, X / 31, Y / 13, Z / 31) * .72 + ruido3(s + 24, X / 12, Y / 8, Z / 12) * .28; }
  // tuneles: donde se cruzan dos laminas de ruido. Salas: donde el tercero es alto, mas grandes cuanto mas hondo
  return (x, y, z, estrecho) => {
    const a = x >> 2, b = y >> 2, c = z >> 2, u = (x & 3) / 4, v = (y & 3) / 4, w = (z & 3) / 4, o = a + c * A + b * A * C, S = A * C, k = R => { const e = R[o] + (R[o + 1] - R[o]) * u, f = R[o + A] + (R[o + A + 1] - R[o + A]) * u, g = R[o + S] + (R[o + S + 1] - R[o + S]) * u, h = R[o + S + A] + (R[o + S + A + 1] - R[o + S + A]) * u, p = e + (f - e) * w, q = g + (h - g) * w; return p + (q - p) * v; };
    const p = k(red[0]), q = k(red[1]); if (p * p + q * q < (estrecho ? .0046 : .0052)) return true; return !estrecho && k(red[2]) > .665 + y * .0016;
  };
}
// F columnas x K filas de zonas
export function crearTerreno({ semilla: s, F, K, k0 = K }) {
  const W = F * LADO, D = K * LADO, C = new Uint8Array(W * D * ALTO), I = (x, y, z) => x + z * W + y * W * D, medio = W / 2, alt = new Uint8Array(W * D), cap = [zonaCapital(0, F, k0), zonaCapital(1, F, k0)], nucleos = [];
  const base = (x, z) => {
    const n = ruido2(s, x / 58, z / 58) * .6 + ruido2(s + 1, x / 22, z / 22) * .28 + ruido2(s + 2, x / 8, z / 8) * .12, m = ruido2(s + 3, x / 84, z / 84);
    let h = MAR - 5.5 + n * 19 + (m > .56 ? (m - .56) * 58 * n : 0); const r = Math.abs(x + .5 - medio + (ruido2(s + 4, 5, z / 26) - .5) * 26); if (r < 11) h = Math.min(h, r < 4 ? MAR - 5 : MAR - 5 + (r - 4) * 1.3); return Math.min(ALTO - 18, h);
  };
  for (let z = 0; z < K; z++) for (let x = 0; x < F; x++) { const cx = x * LADO + LADO / 2, cz = z * LADO + LADO / 2; nucleos.push({ x: cx, z: cz, y: Math.max(MAR + 2, Math.floor(base(cx, cz))) }); }
  const hueca = cuevas(s, W, D, ALTO);
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
    const N = nucleos[Math.floor(x / LADO) + Math.floor(z / LADO) * F], d = Math.max(Math.abs(x - N.x), Math.abs(z - N.z)); let h = base(x, z); if (d < 16) { const t = d < 8 ? 1 : suave((16 - d) / 8); h = h * (1 - t) + N.y * t; } h = Math.floor(h); alt[x + z * W] = h;
    const lejos = (x - medio) / medio + (ruido2(s + 5, x / 14, z / 14) - .5) * .22, bio = lejos < -.3 ? 0 : lejos > .3 ? 2 : 1, playa = h <= MAR;   // 0 brasa, 1 frontera, 2 escarcha
    const cima = playa ? B.arena : bio === 0 ? (ruido2(s + 6, x / 26, z / 26) > .62 ? B.arena : B.rojiza) : bio === 2 ? B.nieve : B.hierba, bajo = cima === B.arena ? B.arena : B.tierra, fr = Math.abs(x - medio) < LADO ? 2 : 1;
    // las cuevas se quedan bajo tierra salvo en las bocas, y nunca debajo del agua ni del estandarte
    const boca = h > MAR + 3 && d > 15 && ruido2(s + 8, x / 30, z / 30) > .5, techo = h <= MAR + 3 ? Math.min(h, MAR) - 6 : boca ? h : h - 5, musgo = ruido2(s + 9, x / 34, z / 34) > .62;
    for (let y = 0; y <= Math.max(h, MAR); y++) {
      let c;
      if (y === 0) c = B.fondo; else if (y > h) c = y === MAR && bio === 2 ? B.hielo : B.agua; else if (y === h) c = playa && y < MAR - 1 && mezcla(s, x >> 2, z >> 2, 9) % 5 === 0 ? B.arcilla : cima; else if (y > h - 4) c = bajo;
      else {
        c = B.piedra; const g = az3(s, x >> 1, y >> 1, z >> 1) * 1000, q = az3(s + 1, x, y, z);
        if (q < .62) { if (g < 24) c = B.carbon; else if (g < 43 && y < 40) c = B.hierro; else if (g < 43 + 8 * fr && y < 24) c = B.oro; else if (g >= 100 && g < 100 + 5 * fr && y < 12) c = B.diamante; }
        if (c === B.piedra && musgo && q > .8 && y < MAR + 4) c = B.musgosa;
      }
      if (y > 1 && y <= techo && hueca(x, y, z, y > h - 5)) c = y < 6 ? B.agua : 0;
      C[I(x, y, z)] = c;
    }
    while (h > 0 && C[I(x, h, z)] === 0) h--; alt[x + z * W] = h;   // en la boca de una cueva el suelo queda mas abajo
  }
  const pon = (x, y, z, c, tapa) => { if (x < 0 || z < 0 || x >= W || z >= D || y < 0 || y >= ALTO) return; const i = I(x, y, z); if (tapa || C[i] === 0) C[i] = c; };
  // plantas y arboles
  for (let z = 2; z < D - 2; z++) for (let x = 2; x < W - 2; x++) {
    const h = alt[x + z * W], c = C[I(x, h, z)]; if (h <= MAR || ![B.hierba, B.rojiza, B.nieve, B.arena].includes(c)) continue; const N = nucleos[Math.floor(x / LADO) + Math.floor(z / LADO) * F]; if (Math.max(Math.abs(x - N.x), Math.abs(z - N.z)) < 9) continue;
    const q = mezcla(s, x, z, 77) % 1000, bosque = ruido2(s + 7, x / 24, z / 24) > .55 ? 26 : 5;
    if (c === B.arena) { if (q < 16) for (let k = 1; k < 3 + q % 2; k++) pon(x, h + k, z, B.cactus); continue; }
    if (q < bosque && mezcla(s, x >> 2, z >> 2, 5) % 16 === (x & 3) + (z & 3) * 4 || q < 3) {
      const t = 4 + q % 3; if (c === B.nieve) { for (let k = 2; k <= t + 3; k++) { const r = k > t + 1 ? 0 : (t + 3 - k) % 2 ? 2 : 1; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (r < 2 || Math.abs(a) + Math.abs(b) < 4) pon(x + a, h + k, z + b, B.hojas_pino); } }
      else if (c === B.rojiza) { for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { if (Math.abs(a) + Math.abs(b) < 5) pon(x + a, h + t + 1, z + b, B.hojas_secas); if (Math.abs(a) + Math.abs(b) < 3) pon(x + a, h + t + 2, z + b, B.hojas_secas); } }
      else for (let k = t - 1; k <= t + 2; k++) { const r = k > t ? 1 : 2; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.abs(a) + Math.abs(b) < r * 2 || mezcla(s, x + a, k, z + b) % 2) pon(x + a, h + k, z + b, B.hojas); }
      for (let k = 1; k <= t; k++) pon(x, h + k, z, B.tronco, true); pon(x, h, z, B.tierra, true);
    } else if (q > 890 && c !== B.nieve) pon(x, h + 1, z, q > 985 ? B.flor : q === 984 ? B.fresa : q === 983 ? B.zanahoria : B.mata);
  }
  // hongos de luz en el suelo de las cuevas
  for (let z = 1; z < D - 1; z++) for (let x = 1; x < W - 1; x++) for (let y = 3; y < alt[x + z * W] - 5; y++) if (C[I(x, y, z)] === 0 && [B.piedra, B.musgosa].includes(C[I(x, y - 1, z)])) { const g = y < 22 && mezcla(s, x >> 3, z >> 3, 22) % 5 < 2; if (mezcla(s, x, y, z, 21) % 100 < (g ? 14 : 4)) C[I(x, y, z)] = g ? B.amatista : B.hongo; }
  // El mundo empieza sin nada construido: en cada zona solo hay un pedestal con su estandarte
  nucleos.forEach(N => { for (let a = -NUC; a <= NUC; a++) for (let b = -NUC; b <= NUC; b++) for (let y = 1; y < 12; y++) pon(N.x + a, N.y + y, N.z + b, 0, true); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { pon(N.x + a, N.y, N.z + b, B.labrada, true); pon(N.x + a, N.y + 1, N.z + b, B.labrada, true); } });
  return { W, D, H: ALTO, F, K, C, I, nucleos, cap, zona: (x, z) => x < 0 || z < 0 || x >= W || z >= D ? -1 : Math.floor(x / LADO) + Math.floor(z / LADO) * F };
}
// la forma de un arbol que crece de un brote: llama a f(dx, dy, dz) por cada hoja. t es lo que mide el tronco
export function copa(tipo, t, f) {
  if (tipo === "pino") for (let k = 2; k <= t + 3; k++) { const r = k > t + 1 ? 0 : (t + 3 - k) % 2 ? 2 : 1; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (r < 2 || Math.abs(a) + Math.abs(b) < 4) f(a, k, b); }
  else if (tipo === "acacia") for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { if (Math.abs(a) + Math.abs(b) < 5) f(a, t + 1, b); if (Math.abs(a) + Math.abs(b) < 3) f(a, t + 2, b); }
  else for (let k = t - 1; k <= t + 2; k++) { const r = k > t ? 1 : 2; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.abs(a) + Math.abs(b) < r * 2) f(a, k, b); }
}
const NUC = 5;
export const zonaCapital = (b, F, K) => (b ? F - 1 : 0) + Math.floor((K - 1) / 2) * F;
const RAIZ = [["Roca", "Duna", "Ceniza", "Chispa", "Ocre", "Fragua", "Sol", "Cobre", "Yesca", "Lava"], ["Hielo", "Pino", "Nieve", "Lobo", "Bruma", "Ventisca", "Cuervo", "Cristal", "Norte", "Luna"]], CABO = ["Fuerte", "Valle", "Cerro", "Puerto"];
export const nombreZona = (n, F, K, s) => { const b = n % F < F / 2 ? 0 : 1; if (n === zonaCapital(b, F, K)) return b ? "Escarcha" : "Brasa"; const i = (b ? n % F - F / 2 : n % F) + Math.floor(n / F) * F / 2 + s % 7; return CABO[(i + Math.floor(i / 20)) % 4] + " " + RAIZ[b][i % 10]; };
