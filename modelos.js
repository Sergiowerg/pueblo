// Modelos 3D hechos con cajas. Cada edificio es una sola malla con color por vertice.
import * as THREE from "three";
const C = new THREE.Color();
// ---------- texturas de pixeles ----------
// No hay imagenes: el dibujo sale de la posicion, a 8 pixeles por bloque. Cada color lleva su material.
export const TX = { lana: 0, tablas: 1, ladrillo: 2, piedra: 3, hierba: 4, hojas: 5, cristal: 6, tronco: 7, agua: 8, tierra: 9 };
const DE = { "#7a4a2b": 7, "#6b4a2c": 7, "#5a3a22": 1, "#8a5a34": 1, "#a9764a": 1, "#b9783f": 1, "#d9a066": 1, "#b8945f": 1, "#d8c48c": 1, "#7d5a36": 1, "#c9753a": 1, "#a5543c": 2, "#a35442": 2, "#8d8f94": 3, "#cfd3da": 3, "#d6d9df": 3, "#5b6070": 9, "#7d8794": 3, "#8f99a6": 3, "#aab0bf": 3, "#c9ced9": 3, "#c4c8d4": 3, "#d9c7ae": 3, "#8a8f9c": 3, "#a3a8b5": 3, "#cbbd9f": 3, "#e9dcc3": 3, "#efe4cd": 3, "#7cbd4b": 4, "#74b545": 4, "#5c9c3e": 4, "#55933a": 4, "#7f9a62": 4, "#3f8f2f": 5, "#4aa338": 5, "#8a5e3b": 9, "#a8763f": 9, "#7fd3f7": 6, "#2f9fe0": 8, "#35b9ee": 8, "#4bb9ee": 8 };
export const relojPx = { value: 0 };
export function pixela(m, { escala = false, dano = 0 } = {}) {   // escala: cajas de 1x1x1 estiradas (gente)
  const antes = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { antes?.call(m, s, r); s.uniforms.uPx = relojPx; s.uniforms.uDano = { value: dano };
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nvarying vec3 vPx, vNp; varying float vTx;${escala ? "" : " attribute float tex;"}`).replace("#include <begin_vertex>", `#include <begin_vertex>\nvNp = normal; ${escala ? `mat4 mm = modelMatrix;\n#ifdef USE_INSTANCING\nmm = mm * instanceMatrix;\n#endif\nvPx = (position + .5) * vec3(length(mm[0].xyz), length(mm[1].xyz), length(mm[2].xyz)); vTx = 0.;` : "vPx = position; vTx = tex;"}`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vPx, vNp; varying float vTx; uniform float uPx, uDano;
float hp(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }`).replace("#include <emissivemap_fragment>", `{ vec3 an = abs(vNp); bool arr = an.y > .5; vec2 u = (arr ? vPx.xz : an.x > .5 ? vPx.zy : vPx.xy) + 200.; vec2 t = u * ${escala ? "10." : "8."}; float w = max(fwidth(t.x), fwidth(t.y)), k = 1. - smoothstep(.45, 1.5, w), kk = 1. - smoothstep(1.5, 5., w); vec2 c = floor(t); float n = hp(c), q = floor(n * 4.) / 3., b = hp(floor(u) + 7.), m = 1. + (q - .5) * .16 * k + (b - .5) * .07; int T = int(vTx + .5);
  if (T == 1) { float f = floor(u.y * 2.), x = u.x + hp(vec2(f, 3.)) * 4.; m = 1. + (hp(vec2(floor(t.x / 3.), c.y)) - .5) * .2 * k + (hp(vec2(f, floor(x / 2.))) - .5) * .16 * kk; if (mod(c.y, 4.) < 1. || mod(floor(x * 8.), 16.) < 1.) m -= .27 * kk; }
  if (T == 2) { float f = floor(u.y * 2.), x = c.x + mod(f, 2.) * 4.; bool j = mod(c.y, 4.) < 1. || mod(x, 8.) < 1.; m = 1. + (q - .5) * .14 * k + (hp(vec2(floor(x / 8.), f)) - .5) * .24 * kk; if (j) { m = 1.; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.55, .5, .46), .55 * kk); } }
  if (T == 3) { float f = floor(u.y), x = c.x + mod(f, 2.) * 4.; m = 1. + (q - .5) * .15 * k + (hp(vec2(floor(x / 8.), f)) - .5) * .13 * kk; if (mod(c.y, 8.) < 1. || mod(x, 8.) < 1.) m -= .17 * kk; }
  if (T == 4) { m = 1. + (q - .5) * .34 * k + (b - .5) * .13; if (n > .93) m += .16 * k; }
  if (T == 5) { m = 1. + (q - .5) * .42 * k + (hp(floor(u * 3.)) - .5) * .22 * kk; if (n < .16) m = mix(m, .45, k); }
  if (T == 6) { float d = mod(c.x + c.y, 7.); m = 1. + (d < 1. ? .5 : d < 2. ? .22 : 0.) * k; }
  if (T == 7) { m = 1. + (arr ? (mod(floor(length(fract(u) - .5) * 8.), 2.) - .5) * .3 : (hp(vec2(c.x, floor(t.y / 5.))) - .5) * .5) * k; }
  if (T == 8) { float a = hp(floor(t * vec2(.25, .5) + vec2(floor(uPx * .8), 0.))); m = 1. + (a - .5) * .2 * kk; if (hp(floor(vec2(t.x * .17 + floor(uPx) * .5, t.y))) > .94) m += .4 * k; }
  if (T == 9) { m = 1. + (q - .5) * .3 * k + (hp(floor(t * .5)) - .5) * .2 * kk; }
  if (uDano > 0. && hp(floor(t * vec2(.5, 1.)) + floor(t.yx * .25)) < uDano * .55) m *= mix(1. - .5 * uDano, .35, k);
  diffuseColor.rgb *= m; }
#include <emissivemap_fragment>`); };
  m.customProgramCacheKey = () => m.type + escala + String(antes ?? "").length; return m;
}
export class Bloques {
  p = []; c = []; k = [];
  tri(col, ...v) { C.set(col); const t = DE[col] ?? this.tx ?? 0; for (const a of v) { this.p.push(...a); this.c.push(C.r, C.g, C.b); this.k.push(t); } }
  // lo que venga en f se hace de ese material
  de(tx, f) { const a = this.tx; this.tx = TX[tx]; f(this); this.tx = a; return this; }
  caja(w, h, d, x, y, z, col) { w /= 2; d /= 2; const X = x - w, U = x + w, Y = y, V = y + h, Z = z - d, W = z + d, q = (a, b, c, e) => this.tri(col, a, b, c, a, c, e);
    q([X, Y, W], [U, Y, W], [U, V, W], [X, V, W]); q([U, Y, Z], [X, Y, Z], [X, V, Z], [U, V, Z]); q([U, Y, W], [U, Y, Z], [U, V, Z], [U, V, W]); q([X, Y, Z], [X, Y, W], [X, V, W], [X, V, Z]); q([X, V, W], [U, V, W], [U, V, Z], [X, V, Z]); return this; }
  // tejado en escalones
  tejado(w, h, d, x, y, z, col) { const n = Math.max(3, Math.round(h / .26)), a = this.tx; this.tx ??= TX.tablas; for (let i = 0; i < n; i++) this.caja(w * (1 - i / n), h / n, d, x, y + i * h / n, z, col); this.tx = a; return this; }
  // cilindro o cono de bloques: capas con las esquinas recortadas
  tubo(r1, r2, h, x, y, z, col) { const n = r1 === r2 ? 1 : Math.max(2, Math.round(h / (Math.max(r1, r2) > 3 ? .85 : .4))), H = h / n; for (let i = 0; i < n; i++) { const r = r1 + (r2 - r1) * (i + (r2 ? .5 : .25)) / n; this.caja(2 * r, H, r * .84, x, y + i * H, z, col).caja(r * .84, H, 2 * r, x, y + i * H, z, col).caja(1.52 * r, H, 1.52 * r, x, y + i * H, z, col); } return this; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute("tex", new THREE.Float32BufferAttribute(this.k, 1)); g.computeVertexNormals(); g.computeBoundingSphere(); return g; }
}
export const arbol = (b, x, z, s = 1, y = 0) => b.caja(.3 * s, 1 * s, .3 * s, x, y, z, "#6b4a2c").caja(1.5 * s, .56 * s, 1.5 * s, x, y + .8 * s, z, "#3f8f2f").caja(1 * s, .46 * s, 1 * s, x, y + 1.36 * s, z, "#4aa338").caja(.5 * s, .24 * s, .5 * s, x, y + 1.82 * s, z, "#4aa338");
// paredes de casa: [color, material]
const PAR = [["#b8945f", "tablas"], ["#a35442", "ladrillo"], ["#e6e0d2", "lana"], ["#d8c48c", "tablas"], ["#8d8f94", "piedra"], ["#7d5a36", "tablas"]], TEJ = ["#8a3b2c", "#2f5fb8", "#a8326a", "#2b8a58", "#6d44b8", "#c4622a"], PALO = "#6b4a2c", LOSA = "#8d8f94";
const postes = (b, w, h, d, z, y = .1) => { for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.caja(.3, h, .3, sx * w / 2, y, z + sz * d / 2, PALO); return b; };
const VID = "#7fd3f7", PTA = "#7a4a2b", GRIS = "#d6d9df";
const EDIF = {
  casa(b, e, color, oro) { const i = e.id % 6, pisos = [1, 2, 1, 3, 2][e.id % 5], h = 1.5 * pisos + .2, v = (x, y) => b.caja(.6, .6, .08, x, y, 1, "#fff").caja(.46, .46, .1, x, y + .07, 1, VID);
    b.caja(3.5, .12, 3.5, 0, 0, 0, "#7cbd4b").de(PAR[i][1], q => q.caja(2.7, h, 2.4, 0, .1, -.2, PAR[i][0])).caja(2.84, .34, 2.54, 0, .1, -.2, LOSA); postes(b, 2.7, h, 2.4, -.2); for (let p = 1; p < pisos; p++) b.caja(2.9, .16, 2.6, 0, .1 + p * 1.5, -.2, PALO); b.tejado(3.1, 1.15, 2.8, 0, h + .1, -.2, oro ? "#ffc41f" : color || TEJ[i]).caja(.6, 1, .1, 0, .1, 1.02, PTA).caja(.35, .8, .35, .8, h + .3, -.7, "#a5543c"); for (let p = 0; p < pisos; p++) { v(-.85, .65 + p * 1.5); v(.85, .65 + p * 1.5); }
    b.caja(.6, .08, .75, 0, .1, 1.4, GRIS); arbol(b, -1.4, 1.3, .55); if (color) b.caja(.08, 1.7, .08, 1.45, .1, 1.45, "#444").caja(.7, .42, .05, 1.12, 1.35, 1.45, color); if (oro) b.caja(.7, .22, .5, 0, h + 1.25, -.2, "#ffc41f").caja(.14, .3, .14, -.26, h + 1.45, -.2, "#ffc41f").caja(.14, .4, .14, 0, h + 1.45, -.2, "#ffc41f").caja(.14, .3, .14, .26, h + 1.45, -.2, "#ffc41f"); },
  tienda(b, e) { const c = ["#ff4d5e", "#1fa9c9", "#35b86b"][e.id % 3]; b.caja(3.5, .12, 3.5, 0, 0, 0, GRIS).de("tablas", q => q.caja(3.1, 2, 2.5, 0, .1, -.3, "#e8d3a4")).caja(3.3, .25, 2.7, 0, 2.1, -.3, c).caja(1.7, 1, .08, -.5, .5, .98, VID).caja(.6, 1.2, .1, 1, .1, .98, PTA).caja(2.2, .55, .2, 0, 2.35, .85, "#7a3b1d"); for (let k = 0; k < 8; k++) b.caja(.4, .1, .75, -1.4 + k * .4, 1.62, 1.25, k % 2 ? c : "#fff"); postes(b, 3.1, 2, 2.5, -.3); },
  parque(b) { b.caja(3.6, .14, 3.6, 0, 0, 0, "#74b545").caja(1.5, .05, 1.2, .5, .14, .5, "#4bb9ee").caja(1.1, .12, .35, -.9, .4, 1.1, "#b9783f").caja(.1, .4, .3, -1.3, .1, 1.1, "#444").caja(.1, .4, .3, -.5, .1, 1.1, "#444"); arbol(b, -1, -.9, 1.1); arbol(b, 1, -1, .8); arbol(b, -1.3, .2, .6); },
  granja(b) { b.caja(3.6, .1, 3.6, 0, 0, 0, "#a8763f").de("tablas", q => q.caja(1.7, 1.5, 1.7, -.8, .1, -.8, "#b83a30")).tejado(1.9, .9, 1.9, -.8, 1.6, -.8, "#e2ddd0").caja(.7, 1, .08, -.8, .1, .08, "#fff"); for (let k = 0; k < 4; k++) b.caja(.35, .35 + .1 * (k % 2), 1.4, -.2 + k * .5, .1, .95, k % 2 ? "#ffc928" : "#5fc24a"); b.caja(.6, .55, .9, 1, .3, -.7, "#fff").caja(.4, .4, .3, 1, .6, -.1, "#fff").caja(.3, .2, .1, 1, .62, .08, "#ffb3b8").caja(.5, .3, .7, 1, 0, -.7, "#333"); },
  vater(b) { b.caja(3.7, .12, 3.7, 0, 0, 0, "#9fdcea"); for (let k = 0; k < 8; k++) b.caja(.9, .02, .9, -1.35 + (k % 4) * .9, .12, k < 4 ? (k % 2 ? 1.35 : .45) : (k % 2 ? -.45 : -1.35), "#d8f3f9");
    b.caja(1.5, 1.7, 1.3, 0, .12, -.9, "#e9edf5").tubo(.8, 1.35, 1.6, 0, .12, .45, "#f7f9fc", 16).tubo(1.45, 1.45, .24, 0, 1.72, .45, "#fff", 16).tubo(1, 1, .03, 0, 1.96, .45, "#35b9ee", 16).tubo(.45, .45, .02, 0, 1.99, .45, "#1f8fd0", 12);
    b.caja(2.7, 2.7, .9, 0, 1.7, -1.4, "#f7f9fc").caja(2.9, .25, 1.05, 0, 4.4, -1.4, "#dfe4ee").caja(.7, .16, .4, 0, 4.65, -1.4, "#ffc928").caja(2.2, 2.1, .16, 0, 1.94, -.84, "#ff8fb8").tubo(.34, .34, .5, 1.45, .12, 1.4, "#fff", 10).tubo(.13, .13, .02, 1.45, .62, 1.4, "#a5743c", 8); },
  estatua(b) { const P = "#f6e3da", W = "#fff", O = "#ffc41f"; b.caja(3.7, .12, 3.7, 0, 0, 0, "#7cbd4b").caja(2.6, .5, 2.4, 0, .12, 0, "#aab0bf").caja(2, .9, 1.8, 0, .62, 0, "#c9ced9").caja(2.2, .16, 2, 0, 1.52, 0, O);
    for (const s of [-1, 1]) { b.caja(.36, .5, .4, s * .28, 1.68, .05, P); for (const [y, m, l] of [[3.75, .42, 1.5], [3.2, .06, 1.25], [2.55, -.28, 1.05]]) for (let k = 0; k < 4; k++) b.caja(.4, l - k * .16, .16 - k * .02, s * (.55 + k * .38), y + k * m - .2, -.52 - k * .03, k % 2 ? "#dfe6f7" : W).caja(.4, .1, .18, s * (.55 + k * .38), y + k * m - .28, -.52 - k * .03, O);
      b.caja(.34, 1.25, .4, s * .86, 2.95, .02, P).caja(.46, .34, .5, s * .84, 3.98, .02, W).caja(.48, .08, .52, s * .84, 3.94, .02, O).caja(.17, .15, .04, s * .19, 4.8, .37, "#2f7bff").caja(.2, .06, .04, s * .19, 4.7, .365, "#9b86a8"); }
    b.caja(1.15, 1.3, .8, 0, 2.05, 0, W).caja(1.2, .14, .85, 0, 2.02, 0, O).caja(1, .14, .74, 0, 3.3, 0, O).caja(1.3, .95, .72, 0, 3.4, 0, W).caja(.5, .5, .04, 0, 3.86, .36, P).caja(.08, .95, .05, -.3, 3.4, .37, O).caja(.08, .95, .05, .3, 3.4, .37, O).caja(.8, .78, .7, 0, 4.38, 0, P).caja(.24, .06, .04, 0, 4.52, .36, "#b0705f").caja(.92, .28, .82, 0, 5.08, -.02, "#eef1f8").caja(.92, .8, .24, 0, 4.4, -.33, "#eef1f8").caja(.3, .2, .06, -.24, 4.96, .38, "#eef1f8"); },
  panaderia(b) { b.caja(3.5, .12, 3.5, 0, 0, 0, GRIS).de("ladrillo", q => q.caja(3, 2.1, 2.4, 0, .1, -.3, "#c98a5c")).caja(3.2, .25, 2.6, 0, 2.2, -.3, "#c9753a").caja(1.6, .9, .08, -.5, .6, .92, VID).caja(.6, 1.2, .1, .95, .1, .92, PTA); for (let k = 0; k < 8; k++) b.caja(.38, .1, .7, -1.33 + k * .38, 1.7, 1.2, k % 2 ? "#ff6fb0" : "#fff"); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.2832; b.caja(.52, .52, .5, Math.cos(a) * .75, 3.25 + Math.sin(a) * .75, -.1, k % 3 ? "#ff6fb0" : "#ffd0e4"); } b.caja(.2, .5, .2, 0, 2.3, -.1, "#7a4524"); postes(b, 3, 2.1, 2.4, -.3); },
  piscina(b) { b.caja(3.7, .2, 3.7, 0, 0, 0, "#f1e6d0").caja(2.5, .06, 2.7, -.3, .18, .1, "#35b9ee").caja(2.5, .04, .1, -.3, .24, .1, "#fff").caja(.2, 1.1, .2, -.3, .2, -1.5, "#aab").caja(.5, .08, 1.2, -.3, 1.3, -1.1, "#ff4d5e").caja(.45, .15, 1, 1.4, .3, .3, "#ffc928").caja(.45, .15, 1, 1.4, .3, -1, "#ff4d5e").tubo(.9, 0, .4, 1.4, 1.7, .9, "#1fa9c9", 8).caja(.08, 1.6, .08, 1.4, .2, .9, "#fff"); },
  escuela(b) { b.caja(3.7, .12, 3.7, 0, 0, 0, "#e9dcc3").de("ladrillo", q => q.caja(3.4, 2, 2, 0, .1, -.6, "#b8583f")).caja(3.6, .2, 2.2, 0, 2.1, -.6, "#fff").de("ladrillo", q => q.caja(1.1, 3, 1, 0, .1, .1, "#c96a4c")).tejado(1.3, .7, 1.2, 0, 3.1, .1, "#3a6fd0").caja(.6, .6, .08, 0, 2.3, .62, "#fff").caja(.06, .25, .1, 0, 2.6, .64, "#222").caja(.6, 1.1, .1, 0, .1, .62, PTA); for (const x of [-1.2, 1.2]) for (const y of [.4, 1.3]) b.caja(.7, .55, .08, x, y, .42, VID); b.caja(.08, 2.2, .08, 1.6, .1, 1.5, "#888").caja(.7, .45, .05, 1.25, 1.8, 1.5, "#ffc928"); },
  torre(b, e) { const h = 5 + (e.id * 7 % 5) * 1.35; b.caja(3.4, .14, 3.4, 0, 0, 0, "#cfd3da").de("ladrillo", q => q.caja(2.4, h, 2.4, 0, .1, 0, ["#5c7fc8", "#b8583f", "#54a38a"][e.id % 3])).caja(2.6, .5, 2.6, 0, .1, 0, LOSA).caja(2.7, .3, 2.7, 0, h + .1, 0, "#23263a").caja(.12, 1.4, .12, 0, h + .4, 0, "#23263a").caja(.3, .3, .3, 0, h + 1.7, 0, "#ff4d5e"); for (let y = .9; y < h - .4; y += 1.1) for (const s of [-1, 1]) { b.caja(.55, .6, 2.46, s * .55, y, 0, "#ffe9a0"); b.caja(2.46, .6, .55, 0, y, s * .55, "#ffe9a0"); } },
  faro(b) { b.caja(3.5, .3, 3.5, 0, 0, 0, "#8a8f9c").caja(2.6, .3, 2.6, 0, .3, 0, "#a3a8b5"); for (let k = 0; k < 5; k++) b.tubo(1.05 - k * .1, .95 - k * .1, 1.15, 0, .6 + k * 1.15, 0, k % 2 ? "#fff" : "#ff4d5e", 12); b.tubo(.95, .95, .15, 0, 6.35, 0, "#23263a", 12).tubo(.5, .5, .8, 0, 6.5, 0, "#fff3a0", 10).tubo(.8, 0, .7, 0, 7.3, 0, "#ff4d5e", 12).caja(.5, .9, .1, 0, .6, 1.02, PTA); },
  hospital(b) { b.caja(3.7, .12, 3.7, 0, 0, 0, GRIS).caja(3.2, 3.4, 2.4, 0, .1, -.4, "#f7f9fc").caja(3.4, .25, 2.6, 0, 3.5, -.4, "#1fa9c9").caja(.4, 1.3, .1, 0, 2, .82, "#ff3344").caja(1.3, .4, .1, 0, 2.45, .82, "#ff3344").caja(1.2, 1.1, .1, 0, .1, .82, VID).caja(1.7, .15, .9, 0, 1.3, 1.2, "#1fa9c9"); for (const x of [-1.15, 1.15]) for (const y of [.6, 1.6, 2.6]) b.caja(.5, .5, .08, x, y, .82, VID); b.caja(1.3, .1, 1.3, 0, 3.75, -.4, "#ff3344").caja(.9, .12, .2, 0, 3.76, -.4, "#fff").caja(.2, .12, .8, -.4, 3.76, -.4, "#fff").caja(.2, .12, .8, .4, 3.76, -.4, "#fff").caja(1.3, .6, .65, 1, .25, 1.45, "#fff").caja(1.32, .12, .67, 1, .5, 1.45, "#ff3344"); },
  noria(b) { b.caja(3.7, .16, 3.7, 0, 0, 0, "#f3d5ff"); for (const z of [-.75, .75]) for (const s of [-1, 1]) for (let k = 0; k < 8; k++) b.caja(.18, .5, .14, s * (1.35 - k * .17), .16 + k * .42, z, "#3f6fe0"); b.caja(.35, .35, 1.8, 0, 3.4, 0, "#ffc928").caja(1, .9, .8, 1.2, .16, 1.35, "#ff4d5e").tejado(1.2, .4, 1, 1.2, 1.06, 1.35, "#fff"); },
  castillo(b, e) { const p = ["#c4c8d4", "#d9c7ae"][e.id % 2]; b.caja(3.8, .14, 3.8, 0, 0, 0, "#7cbd4b").caja(2.8, 1.8, 2.8, 0, .1, 0, p).caja(1.5, 3.4, 1.5, 0, .1, -.3, p).caja(.8, 1.1, .1, 0, .1, 1.42, "#5a3a22"); for (const x of [-1.4, 1.4]) for (const z of [-1.4, 1.4]) b.tubo(.5, .5, 2.7, x, .1, z, p, 8).tubo(.65, 0, 1.1, x, 2.8, z, "#8b55d6", 8); for (let k = -2; k < 3; k++) b.caja(.3, .3, .2, k * .52, 1.9, 1.3, p); b.caja(.06, 1.2, .06, 0, 3.5, -.3, "#444").caja(.6, .4, .05, .3, 4.2, -.3, "#ff4d5e"); for (const x of [-.4, .4]) b.caja(.2, .5, .1, x, 2.4, .47, "#23263a"); },
  cohete(b) { b.caja(3.7, .2, 3.7, 0, 0, 0, "#8a8f9c").caja(2, .25, 2, 0, .2, 0, "#ffc928").tubo(.55, .75, .5, 0, .45, 0, "#444", 12).tubo(.75, .8, 3.4, 0, .95, 0, "#fff", 12).tubo(.8, .8, .4, 0, 4.35, 0, "#ff4d5e", 12).tubo(.8, 0, 1.6, 0, 4.75, 0, "#ff4d5e", 12); for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) b.caja(x ? .7 : .15, 1.3, z ? .7 : .15, x * .95, .55, z * .95, "#ff4d5e"); b.caja(.55, .55, .12, 0, 3.2, .76, "#23263a").caja(.38, .38, .14, 0, 3.28, .78, VID).caja(.3, 5, .3, -1.4, .2, -1.2, "#d9423a").caja(1.1, .15, .2, -.9, 3.6, -.8, "#d9423a"); },
};
export function edificioGeo(e, color, oro) { const b = new Bloques(); EDIF[e.tipo](b, e, color, oro); if (e.flores) for (let i = 0; i < 26; i++) { const a = i % 4, u = -1.7 + (i >> 2) * .56, x = a < 2 ? u : a === 2 ? 1.72 : -1.72, z = a === 0 ? 1.72 : a === 1 ? -1.72 : u; b.caja(.07, .3, .07, x, .1, z, "#2f9e3f").caja(.24, .2, .24, x, .36, z, ["#ff6fb0", "#ffc928", "#fff", "#ff4d5e", "#b07cf0"][i % 5]); } return b.geo(); }
// Dibujos de los edificios para el menu
export function retratos(tipos, w = 200, h = 150) {
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, w / h, .1, 80), m = pixela(new THREE.MeshLambertMaterial({ vertexColors: true })), l = new THREE.DirectionalLight("#fff0d4", 2.8), r = {}; R.setSize(w, h); l.position.set(5, 9, 7); S.add(new THREE.HemisphereLight("#fff", "#9fc58a", 1.8), l);
  for (const t of tipos) { const g = edificioGeo({ id: 5, tipo: t }), o = new THREE.Mesh(g, m); S.add(o); if (t === "noria") { const q = new THREE.Mesh(ruedaGeo(), m); q.position.y = 3.55; o.add(q); } g.computeBoundingBox(); const a = t === "noria" ? 6.3 : g.boundingBox.max.y, d = 7.6 + a * 1.75; cam.position.set(d * .55, a * .5 + d * .42, d * .82); cam.lookAt(0, a * .44, 0); R.render(S, cam); r[t] = R.domElement.toDataURL("image/webp", .9); S.remove(o); g.dispose(); }
  m.dispose(); R.dispose(); R.forceContextLoss(); return r;
}
export function ruedaGeo() { const b = new Bloques(), n = 10, col = ["#ff4d5e", "#ffc928", "#35b86b", "#1fa9c9", "#e64f9c"]; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.2832; for (const z of [-.5, .5]) b.caja(.22, .22, .1, Math.cos(a) * 2.6, Math.sin(a) * 2.6 - .11, z, "#fff"); } for (let i = 0; i < n; i++) { const a = i / n * 6.2832; for (let r = .4; r < 2.6; r += .35) b.caja(.1, .1, .08, Math.cos(a) * r, Math.sin(a) * r - .05, 0, "#cfd3da"); b.caja(.55, .5, .8, Math.cos(a) * 2.6, Math.sin(a) * 2.6 - .25, 0, col[i % 5]); } return b.geo(); }

// Camara de arquitecto: mira en horizontal y baja el encuadre, asi las paredes salen rectas y no inclinadas
export function derecha(cam, x, y, z, max = .5) { const p = cam.position, d = Math.hypot(x - p.x, z - p.z), a = Math.atan2(p.y - y, d), s = Math.max(-max, Math.min(max, a)); cam.lookAt(x, p.y - Math.tan(a - s) * d, z); cam.updateProjectionMatrix(); cam.projectionMatrix.elements[9] = -Math.tan(s) / Math.tan(cam.fov * Math.PI / 360); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); }

// ---------- HABITANTES ----------
// Lista de cajas [x,y,z, ancho,alto,fondo, color, extremidad]. extremidad: 1/-1 pierna o brazo que se balancea, 2 brazo que saluda
export const PIEZAS = 17;
const UNIFORME = {
  policia: { ropa: "#2b4fb0", pantalon: "#1b2447", L: [[0, 1.98, 0, .6, .18, .56, "#1b2f6b"], [0, 1.91, .34, .5, .06, .2, "#15151c"], [0, 2, .29, .13, .13, .03, "#ffd21f"], [.16, 1.14, .18, .13, .15, .03, "#ffd21f"]] },
  bomberos: { ropa: "#d9342b", pantalon: "#2b2d42", L: [[0, 2, -.02, .62, .22, .62, "#f03a2e"], [0, 1.91, -.06, .76, .06, .82, "#c2261e"], [0, 2.17, -.02, .14, .12, .6, "#ffd21f"], [0, .8, 0, .68, .1, .36, "#ffe14d"]] },
  panaderia: { ropa: "#fff", L: [[0, 1.98, 0, .54, .16, .5, "#fff"], [0, 2.2, 0, .68, .3, .64, "#fff"], [0, .85, .18, .5, .62, .03, "#ffb97a"]] },
  jardineria: { ropa: "#3fa34d", L: [[0, 1.96, 0, .94, .06, .9, "#e8c25a"], [0, 2.07, 0, .5, .2, .48, "#e8c25a"], [0, 2, 0, .52, .06, .5, "#d9342b"], [0, .8, .18, .5, .5, .03, "#8a5a34"]] },
  alcaldia: { ropa: "#23263a", pantalon: "#23263a", L: [[0, 2, 0, .76, .06, .72, "#23263a"], [0, 2.25, 0, .48, .46, .46, "#23263a"], [0, 2.09, 0, .5, .1, .48, "#ffd21f"], [.12, .99, 0, .16, .72, .37, "#ffd21f"]] },
  consejo: { ropa: "#5c4a9c", L: [[-.12, .99, 0, .14, .72, .37, "#ffd21f"], [-.12, 1.3, .19, .16, .16, .03, "#ff4d5e"]] },
};
export function figura(a, oficio) {
  const U = UNIFORME[oficio]; if (U) { a = { ...a, extra: "nada", ropa: U.ropa, pantalon: U.pantalon ?? a.pantalon }; if (U.L.length > 2 && ["moño", "cresta", "rizos"].includes(a.pelo)) a.pelo = "corto"; const l = figura(a); return [...l, ...U.L].slice(0, PIEZAS); }
  const { piel, pelo, tono, ropa, pantalon, extra } = a, L = [
    [0, 1, 0, .66, .7, .34, ropa], [0, 1.62, 0, .5, .48, .46, piel], [.17, .34, 0, .31, .66, .32, pantalon, 1], [-.17, .34, 0, .31, .66, .32, pantalon, -1],
    [.49, 1, 0, .3, .7, .32, piel, -1], [-.49, 1, 0, .3, .7, .32, piel, 2], [.09, 1.62, .236, .07, .1, .02, "#3a2f6b"], [-.09, 1.62, .236, .07, .1, .02, "#3a2f6b"], [.16, 1.62, .236, .07, .1, .02, "#fff"], [-.16, 1.62, .236, .07, .1, .02, "#fff"]];
  if (pelo !== "calvo") L.push([0, 1.9, -.03, .55, .16, .52, tono]);
  if (pelo === "corto") L.push([0, 1.72, -.23, .54, .34, .12, tono]);
  if (pelo === "largo") L.push([0, 1.5, -.25, .56, .8, .14, tono], [0, 1.7, -.08, .6, .42, .28, tono]);
  if (pelo === "moño") L.push([0, 2.1, -.1, .26, .26, .26, tono], [0, 1.74, -.23, .54, .3, .12, tono]);
  if (pelo === "cresta") L.push([0, 2.08, -.04, .14, .28, .56, tono]);
  if (pelo === "rizos") L.push([0, 1.92, -.04, .68, .3, .62, tono], [0, 1.66, -.2, .66, .36, .24, tono]);
  if (extra === "gorra") L.push([0, 1.97, -.02, .58, .2, .55, "#e8403a"], [0, 1.9, .36, .5, .07, .26, "#c22f2a"]);
  if (extra === "gafas") L.push([0, 1.66, .25, .5, .16, .05, "#15151c"], [0, 1.66, .02, .54, .05, .44, "#15151c"]);
  if (extra === "corona") L.push([0, 2.05, 0, .5, .14, .46, "#ffc41f"], [0, 2.2, .2, .12, .2, .06, "#ffc41f"], [.2, 2.18, .2, .09, .16, .06, "#ffc41f"], [-.2, 2.18, .2, .09, .16, .06, "#ffc41f"]);
  if (extra === "cono") L.push([0, 2, 0, .62, .06, .62, "#ff6a13"], [0, 2.14, 0, .4, .24, .4, "#ff6a13"], [0, 2.34, 0, .27, .16, .27, "#fff"], [0, 2.5, 0, .14, .18, .14, "#ff6a13"]);
  if (extra === "chistera") L.push([0, 2, 0, .76, .06, .72, "#23263a"], [0, 2.25, 0, .48, .46, .46, "#23263a"], [0, 2.09, 0, .5, .1, .48, "#ff4d5e"]);
  if (extra === "mochila") L.push([0, 1.05, -.3, .52, .6, .26, "#35b86b"], [0, .95, -.45, .36, .28, .1, "#2a9456"]);
  if (extra === "donut") L.push([0, 1.05, .28, .4, .4, .14, "#ff6fb0"], [0, 1.05, .3, .13, .13, .14, "#7a4524"]);
  return L;
}
const m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), eu = new THREE.Euler(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3();
// Matriz de una pieza; las extremidades giran desde arriba
export function matriz(p, giro, out = m4) { const [x, y, z, w, h, d] = p; if (giro) { const l = h / 2; return out.compose(v3.set(x, y + l - Math.cos(giro) * l, z - Math.sin(giro) * l), qt.setFromEuler(eu.set(giro, 0, 0)), s3.set(w, h, d)); } return out.makeScale(w, h, d).setPosition(x, y, z); }

// Escaparate giratorio para el editor
export function escaparate(lienzo) {
  const R = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true }), S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 20), g = new THREE.Group(), geo = new THREE.BoxGeometry(1, 1, 1);
  cam.position.set(0, 1.9, 5.6); cam.lookAt(0, 1.25, 0); const l = new THREE.DirectionalLight("#fff", 2.4); l.position.set(2, 4, 5); S.add(new THREE.HemisphereLight("#fff", "#9ab", 1.9), l, g); let P = [], vivo = true;
  const pinta = a => { g.children.forEach(m => m.material.dispose()); g.clear(); P = figura(a).map(p => { const m = new THREE.Mesh(geo, pixela(new THREE.MeshLambertMaterial({ color: p[6] }), { escala: true })); m.matrixAutoUpdate = false; g.add(m); return [m, p]; }); };
  const w = lienzo.clientWidth, h = lienzo.clientHeight; R.setPixelRatio(Math.min(2, devicePixelRatio)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  R.setAnimationLoop(t => { if (!vivo) return; g.rotation.y = Math.sin(t / 1400) * .75; const s = Math.sin(t / 260) * .35; for (const [m, p] of P) { matriz(p, p[7] === 2 ? -2.6 + s * .8 : (p[7] ?? 0) * s * .4, m.matrix); m.matrixWorldNeedsUpdate = true; } R.render(S, cam); });
  return { pinta, cierra() { vivo = false; R.setAnimationLoop(null); g.children.forEach(m => m.material.dispose()); geo.dispose(); R.dispose(); R.forceContextLoss(); } };
}
