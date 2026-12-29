import * as THREE from "three"; import { MapControls } from "./vendor/MapControls.js";
import { Bloques, arbol, edificioGeo, ruedaGeo, figura, matriz, PIEZAS, pixela, relojPx, derecha } from "./modelos.js"; import { bicho, hayBicho, recuerdoGeo } from "./bichos.js"; import { SUCESOS } from "./sucesos.js";
import { L, PLAZA, TIPOS, OFICIOS, rutinaDe, tramoDe, celda, paisaje, arbolEn, juntoAlAgua, barrioDe } from "./reglas.js";
const K = 4, P = i => (i - 12.5) * K, inv = p => Math.round(p / K + 12.5), clave = (a, b) => a + "," + b;

// Suelo de un barrio: calles, aceras, solares, agua, puentes y montaña
function suelo(bx, bz) {
  const b = new Bloques(), t = paisaje(bx, bz), cx = P(bx * L + 2.5), cz = P(bz * L + 2.5);
  for (let i = 0; i <= L; i++) for (let k = 0; k <= L; k++) {
    const x = bx * L + i, z = bz * L + k, c = celda(x, z), X = P(x), Z = P(z);
    if (c === "calle") { b.caja(K, 1.6, K, X, -1.6, Z, "#5b6070"); if (i % L === 1 || !(i % L) && k % L === 1) for (const s of [-1.35, -.45, .45, 1.35]) i % L ? b.caja(1.5, .03, .5, X, 0, Z + s, "#fff") : b.caja(.5, .03, 1.5, X + s, 0, Z, "#fff"); else if (i % L) b.caja(1.3, .03, .16, X, 0, Z, "#fff"); else if (k % L) b.caja(.16, .03, 1.3, X, 0, Z, "#fff"); }
    else if (c === "agua" || c === "puente") {
      b.caja(K, .5, K, X, -1.6, Z, "#2f9fe0"); if ((x * 7 + z * 3) % 4 === 0) 0;
      if (c === "puente") { const v = !(i % L); b.caja(K, .3, K, X, -.3, Z, "#a9764a"); for (const s of [-1, 1]) { const px = v ? X + s * 1.85 : X, pz = v ? Z : Z + s * 1.85; b.caja(v ? .2 : K, .18, v ? K : .2, px, .62, pz, "#d9a066"); for (const e of [-1.2, 1.2]) b.caja(.22, .65, .22, v ? px : X + e, 0, v ? Z + e : pz, "#8a5a34"); } }
    } else {
      b.caja(5.2, 1.62, 5.2, X, -1.6, Z, "#8a5e3b").caja(5.2, .08, 5.2, X, .02, Z, "#cfd3da");
      if (c === "solar") b.caja(4, .06, 4, X, .08, Z, t === "bosque" ? ((i + k) % 2 ? "#5c9c3e" : "#55933a") : (i + k) % 2 ? "#7cbd4b" : "#74b545");
      if (c === "monte") b.caja(4, .06, 4, X, .08, Z, "#7f9a62");
    }
  }
  if (t !== "monte") for (const [i, k] of [[1, 1], [4, 4], [1, 4], [4, 1]]) if (["solar", "plaza"].includes(celda(bx * L + i, bz * L + k))) { const s = i === 1 ? -1 : 1, X = cx + s * 8.3, Z = cz + (k === 1 ? -8.3 : 8.3); b.caja(.34, .2, .34, X, .1, Z, "#3a3f55").caja(.13, 3, .13, X, .1, Z, "#3a3f55").caja(.8, .1, .13, X + s * .32, 3.05, Z, "#3a3f55").caja(.42, .22, .32, X + s * .6, 2.84, Z, "#fff2c4"); }
  if (t === "monte") { b.tubo(8.4, 5, 5, cx, .1, cz, "#7d8794", 7).tubo(5, 2.4, 4.5, cx, 5.1, cz, "#8f99a6", 7).tubo(2.4, 0, 3.4, cx, 9.6, cz, "#fff", 7).tubo(3, 0, 5, cx + 5, .1, cz + 4.6, "#8f99a6", 6).caja(2, 2.2, .6, cx, .1, cz + 7.6, "#15151c"); for (const [x, z] of [[-6, 6.5], [6.8, -6.5], [-6.8, -5]]) arbol(b, cx + x, cz + z, 1.3); }
  if (t === "plaza") { b.caja(16, .1, 16, cx, .08, cz, "#e9dcc3").caja(5, .5, 5, 0, .1, -2, "#cbbd9f").caja(2.8, 8.5, 2.8, 0, .5, -2, "#efe4cd").caja(3.4, .5, 3.4, 0, 9, -2, "#b8452f").tejado(3.4, 1.8, 3.4, 0, 9.5, -2, "#b8452f"); for (const [x, z] of [[-6.5, -6.5], [6.5, -6.5], [-6.5, 6.5], [6.5, 6.5]]) arbol(b, x, z, 1.5); for (const x of [-4.5, 4.5]) b.caja(2, .15, .6, x, .6, 5, "#b9783f").caja(.15, .5, .5, x - .8, .1, 5, "#444").caja(.15, .5, .5, x + .8, .1, 5, "#444"); }
  return b.geo();
}
// hierba alta y flores en los solares libres
function matas(b, x, z) { for (let i = 0; i < 7; i++) { const s = Math.sin(x * 91.7 + z * 47.3 + i * 13.1) * 43758.5, u = s - Math.floor(s), v = (s * 7.31) % 1, X = P(x) + (Math.floor(u * 13) - 6) * .25, Z = P(z) + (Math.floor(Math.abs(v) * 13) - 6) * .25; if (i > 4) b.caja(.1, .34, .1, X, .14, Z, "#3f8f2f").caja(.26, .2, .26, X, .44, Z, ["#ff5a5a", "#ffd21f", "#f4f4ff", "#7fa8ff"][(x + z * 3 + i) & 3]); else b.caja(.1, .3 + u * .22, .1, X, .14, Z, "#5fa83a").caja(.1, .2 + u * .2, .1, X + .16, .14, Z + .1, "#6cb544"); } }
function arboles(bx, bz, ocupada) { const b = new Bloques(); for (let i = 1; i < L; i++) for (let k = 1; k < L; k++) { const x = bx * L + i, z = bz * L + k; if (celda(x, z) === "solar" && !ocupada(x, z)) matas(b, x, z); }
  for (let i = 1; i < L; i++) for (let k = 1; k < L; k++) { const x = bx * L + i, z = bz * L + k; if (celda(x, z) !== "solar" || !arbolEn(x, z) || ocupada(x, z)) continue; const r = (x * 13 + z * 7) & 7; arbol(b, P(x) - .7, P(z) + .5, 1.3 + r * .08, .1); if (r > 2) arbol(b, P(x) + .9, P(z) - .8, 1 + r * .05, .1); } return b.geo(); }

export function crearCiudad(lienzo, { alTocar, director }) {
  const movil = matchMedia("(pointer:coarse)").matches, quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const R = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: "high-performance" }); R.setPixelRatio(Math.min(devicePixelRatio, movil ? 1.75 : 2)); R.shadowMap.enabled = true;
  // Teleobjetivo: la camara mira desde mas lejos y con menos angulo, para que los edificios de los lados no parezcan torcidos (los videos llevan su propia camara)
  const TELE = director ? 1 : 2.3;
  const S = new THREE.Scene(); S.background = new THREE.Color("#7cc4f5"); S.fog = new THREE.Fog("#7cc4f5", director ? 130 : 230, director ? 330 : 700);
  const cam = new THREE.PerspectiveCamera(38, 1, TELE * TELE, 700 * TELE), ct = new MapControls(cam, lienzo); Object.assign(ct, { enableDamping: true, dampingFactor: .09, minDistance: 14 * TELE, maxDistance: 170 * TELE, maxPolarAngle: 1.2, minPolarAngle: .35, zoomToCursor: true });
  const hemi = new THREE.HemisphereLight("#dff1ff", "#7fae6a", 1.7), sol = new THREE.DirectionalLight("#fff0d4", 2.7), D = new THREE.Vector3(38, 60, 26); sol.castShadow = true; sol.shadow.mapSize.set(movil ? 1536 : 3072, movil ? 1536 : 3072); Object.assign(sol.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 1, far: 190 }); sol.shadow.normalBias = .06; S.add(hemi, sol, sol.target);
  // El evento del dia tine el mundo: nieve en lo que mira hacia arriba, lava en el asfalto
  const mundo = { nieve: { value: 0 }, lava: { value: 0 }, reloj: { value: 0 }, noche: { value: 0 } };
  const tinte = m => { m.onBeforeCompile = s => { Object.assign(s.uniforms, { uNieve: mundo.nieve, uLava: mundo.lava, uReloj: mundo.reloj, uNoche: mundo.noche });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vArriba; varying vec3 vSitio;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvArriba = normal.y; vSitio = (modelMatrix * vec4(position, 1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vArriba; varying vec3 vSitio; uniform float uNieve, uLava, uReloj, uNoche;")
      .replace("#include <color_fragment>", "#include <color_fragment>\nfloat asf = 1. - smoothstep(.02, .05, distance(vColor.rgb, vec3(.105, .117, .162)));\nfloat ola = .5 + .25 * sin(vSitio.x * .9 + sin(vSitio.z * .7 + uReloj * .6) * 1.8) + .25 * sin(vSitio.z * 1.3 - uReloj * .5 + sin(vSitio.x * 1.1) * 1.5);\ndiffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.55, .03, .0), vec3(1., .38, .02), floor(ola * 4.) / 3.), asf * uLava);\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(.60, .72, .88), step(.5, vArriba) * uNieve);")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * asf * uLava * .9;\nfloat vent = 1. - smoothstep(.03, .08, min(distance(vColor.rgb, vec3(.212, .651, .93)), min(distance(vColor.rgb, vec3(1., .815, .352)), distance(vColor.rgb, vec3(1., .888, .552)))));\ntotalEmissiveRadiance += vec3(1., .66, .24) * vent * uNoche;"); }; return m; };
  const M = pixela(tinte(new THREE.MeshLambertMaterial({ vertexColors: true }))), MO = pixela(tinte(new THREE.MeshLambertMaterial({ vertexColors: true, color: new THREE.Color(2.1, 1.35, .22), emissive: "#5a3c00" }))), ML = c => new THREE.MeshLambertMaterial({ color: c }), cubo = new THREE.BoxGeometry(1, 1, 1);
  const malla = (g, m = M) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
  const mt = new THREE.Matrix4(), base = new THREE.Matrix4(), qt = new THREE.Quaternion(), e3 = new THREE.Euler(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3(), C = new THREE.Color();
  // mar de nubes bajo el pueblo
  const mar = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.MeshBasicMaterial({ color: "#eaf6ff" })); mar.rotation.x = -Math.PI / 2; mar.position.y = -3; S.add(mar);

  let hh = +new Intl.DateTimeFormat("es-ES", { timeZone: "Europe/Madrid", hour: "2-digit", hourCycle: "h23" }).format(new Date()), mm = 0;
  // reloj de la plaza
  const cl = document.createElement("canvas"); cl.width = 256; cl.height = 128; const cx = cl.getContext("2d"), tex = new THREE.CanvasTexture(cl); tex.colorSpace = THREE.SRGBColorSpace; let hora = "";
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshBasicMaterial({ map: tex })), a = i * Math.PI / 2; m.position.set(Math.sin(a) * 1.43, 7.6, -2 + Math.cos(a) * 1.43); m.rotation.y = a; S.add(m); }
  const pinta = h => { if (h === hora) return; hora = h; cx.fillStyle = "#15151c"; cx.fillRect(0, 0, 256, 128); cx.fillStyle = "#ff4a3d"; cx.font = "400 104px Jersey"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText(h, 128, 68); tex.needsUpdate = true; }; document.fonts.load("400 104px Jersey").then(() => { hora = ""; });

  // ---------- barrios y nubes ----------
  const barrios = new Map(), lim = { x0: 0, x1: 0, z0: 0, z1: 0 }; const fuera = [];
  const ed = new Map(), ocupa = new Map(), fam = new Map(), ocupada = (x, z) => ocupa.has(clave(x, z)), abierta = (x, z) => barrios.has(clave(barrioDe(x), barrioDe(z)));
  function bosque(bx, bz) { const b = barrios.get(clave(bx, bz)); if (!b) return; if (b.a) { S.remove(b.a); b.a.geometry.dispose(); } b.a = malla(arboles(bx, bz, ocupada)); S.add(b.a); }
  let nub = null; const NB = 11, h2 = (a, b, i) => { const s = Math.sin(a * 127.1 + b * 311.7 + i * 74.7) * 43758.5453; return s - Math.floor(s); };
  const nube = (bx, bz, i, f) => { const r = j => h2(bx, bz, i * 5 + j), ang = i / (NB - 1) * 6.2832, R = i ? 5.4 + (i % 2) * 1.8 : 0; f(P(bx * L + 2.6) + Math.cos(ang) * R + r(0) * 2, 1 + r(1) * 1.7 + (i ? 0 : 2), P(bz * L + 2.6) + Math.sin(ang) * R + r(2) * 2, 5 + r(3) * 4 + (i ? 0 : 3), 2.6 + r(4) * 2.2, 5 + r(0) * 4 + (i ? 0 : 3)); };
  function nubes() {
    const s = new Set(); for (const b of barrios.values()) for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) if (!barrios.has(clave(b.x + a, b.z + c))) s.add(clave(b.x + a, b.z + c));
    if (nub) { S.remove(nub); nub.dispose(); } nub = new THREE.InstancedMesh(cubo, new THREE.MeshLambertMaterial({ color: "#fff", emissive: "#d5e6f7", emissiveIntensity: .5 }), s.size * NB); nub.frustumCulled = false; let n = 0;
    for (const k of s) { const [x, z] = k.split(",").map(Number); for (let i = 0; i < NB; i++) nube(x, z, i, (a, b, c, w, h, d) => nub.setMatrixAt(n++, mt.makeScale(w, h, d).setPosition(a, b, c))); } S.add(nub);
  }
  function abre(l, anim) {
    for (const [x, z] of l) { const k = clave(x, z); if (barrios.has(k)) continue; const m = malla(suelo(x, z)); m.castShadow = ["monte", "plaza", "rio"].includes(paisaje(x, z)); S.add(m); barrios.set(k, { x, z, m }); bosque(x, z);
      if (anim && !quieto && fuera.length < 220) for (let i = 0; i < NB; i++) nube(x, z, i, (a, b, c, w, h, d) => { const q = new THREE.Mesh(cubo, new THREE.MeshLambertMaterial({ color: "#fff", transparent: true })); q.position.set(a, b, c); q.scale.set(w, h, d); S.add(q); fuera.push({ q, t: -.8 - Math.random() * .5, vx: a - P(x * L + 2.5), vz: c - P(z * L + 2.5) }); }); }
    const v = [...barrios.values()], xs = v.map(b => b.x), zs = v.map(b => b.z); lim.x0 = P(Math.min(...xs) * L); lim.x1 = P((Math.max(...xs) + 1) * L); lim.z0 = P(Math.min(...zs) * L); lim.z1 = P((Math.max(...zs) + 1) * L); nubes();
  }

  // ---------- edificios ----------
  let oro = null; const polvo = [], ruedas = new Map(), rg = ruedaGeo(), viejo = new Map();
  const danado = d => { const k = d.toFixed(2); if (!viejo.has(k)) { const m = pixela(tinte(new THREE.MeshLambertMaterial({ vertexColors: true })), { dano: d }); m.color.setScalar(1 - d * .2); viejo.set(k, m); } return viejo.get(k); };
  const celdas = e => TIPOS[e.tipo].lado === 2 ? [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => clave(e.x + a, e.z + b)) : [clave(e.x, e.z)], centro = e => { const d = TIPOS[e.tipo].lado === 2 ? K / 2 : 0; return [P(e.x) + d, P(e.z) + d]; };
  function saca(v) { celdas(v.e).forEach(k => ocupa.delete(k)); S.remove(v.m); v.m.geometry.dispose(); const r = ruedas.get(v.e.id); if (r) { v.m.remove(r); ruedas.delete(v.e.id); } bosque(barrioDe(v.e.x), barrioDe(v.e.z)); }
  function pon(e, anim = true) {
    const v = ed.get(e.id), dolio = v && anim && e.hp < v.e.hp; if (v) saca(v); const m = malla(e.tipo === "recuerdo" ? recuerdoGeo(e.estilo) : edificioGeo(e, e.familia && fam.get(e.familia)?.color, e.familia && e.familia === oro)), esc = (1 + .22 * (e.escala ?? 0)) * (TIPOS[e.tipo].lado ?? 1), [ex, ez] = centro(e); m.scale.set(esc, esc, esc); m.position.set(ex, .12, ez); m.userData.id = e.id;
    const d = 1 - e.hp / TIPOS[e.tipo].hp; if (d > 0) m.material = danado(d); else if (e.oro) m.material = MO; if (e.tipo === "noria") { const r = malla(rg); r.position.set(0, 3.55, 0); m.add(r); ruedas.set(e.id, r); }
    S.add(m); ed.set(e.id, { e, m, esc, t: anim && !quieto && !dolio ? 0 : 1, sac: dolio && !quieto ? 1 : 0 }); celdas(e).forEach(k => ocupa.set(k, e.id)); if (anim) { if (dolio) trozos(m, 16); else polvareda(ex, ez, "#e9dcc3", TIPOS[e.tipo].lado ? 30 : 12); bosque(barrioDe(e.x), barrioDe(e.z)); }
  }
  function quita(id) { const v = ed.get(id); if (!v) return; trozos(v.m, 44); ed.delete(id); saca(v); }
  const repinta = () => { for (const { e } of [...ed.values()]) if (e.familia) pon(e, false); };
  function polvareda(x, z, c, n = 12) { if (quieto || polvo.length > 200) return; const m0 = ML(c); for (let i = 0; i < n; i++) { const m = new THREE.Mesh(cubo, m0); m.position.set(x, .6, z); m.scale.setScalar(.25 + Math.random() * .4); S.add(m); polvo.push({ m, v: new THREE.Vector3((Math.random() - .5) * 9, 4 + Math.random() * 6, (Math.random() - .5) * 9), t: 0 }); } }

  // trozos con los colores del propio edificio
  function trozos(o, n) { if (quieto || polvo.length > 200) return; const c = o.geometry.attributes.color, h = o.geometry.boundingBox ?? (o.geometry.computeBoundingBox(), o.geometry.boundingBox), mm = new Map(); for (let i = 0; i < n; i++) { C.fromBufferAttribute(c, Math.random() * c.count | 0); const k = C.getHexString(); if (!mm.has(k)) mm.set(k, pixela(new THREE.MeshLambertMaterial({ color: C.clone() }), { escala: true })); const m = new THREE.Mesh(cubo, mm.get(k)); m.castShadow = true; m.position.set(o.position.x + (Math.random() - .5) * 3 * o.scale.x, .4 + Math.random() * h.max.y * o.scale.x * .9, o.position.z + (Math.random() - .5) * 3 * o.scale.x); m.scale.setScalar(.22 + Math.random() * .34); S.add(m); polvo.push({ m, v: new THREE.Vector3((Math.random() - .5) * 8, 3 + Math.random() * 6, (Math.random() - .5) * 8), t: 0 }); } }

  // ---------- gente (todas las piezas en un solo InstancedMesh) ----------
  const MAX = movil ? 70 : 130, im = new THREE.InstancedMesh(cubo, pixela(new THREE.MeshLambertMaterial(), { escala: true }), (MAX + 2) * PIEZAS); im.castShadow = true; im.frustumCulled = false; im.count = 0; S.add(im); let gente = [];
  const LEO = { piel: "#f2b98c", pelo: "corto", tono: "#5a2e14", ropa: "#ff7a1a", pantalon: "#2f5bd0", extra: "nada" }, nulo = new THREE.Matrix4().makeScale(0, 0, 0);
  // se puede andar por una calle si toca algun barrio abierto
  const anda = (a, b) => { const i = Math.min(a[0], b[0]), j = Math.min(a[1], b[1]); return a[0] !== b[0] ? barrios.has(clave(i, j)) || barrios.has(clave(i, j - 1)) : barrios.has(clave(i, j)) || barrios.has(clave(i - 1, j)); };
  // A donde le toca ir ahora segun su rutina
  function destino(v) { const r = rutinaDe(v.id, v.oficio), t = r[tramoDe(r, hh)][1]; if (t === "plaza") return [PLAZA, PLAZA]; let l = [...ed.values()].map(x => x.e).filter(e => e.tipo === t); if (t === "casa") { const m = l.filter(e => e.dueno === v.nombre), f = l.filter(e => v.familia && e.familia === v.familia); l = m.length ? m : f.length ? f : l; } const e = l.length && l[v.id % l.length]; return e ? [barrioDe(e.x), barrioDe(e.z)] : [PLAZA, PLAZA]; }
  // Por el borde del pueblo se va por la acera de dentro, no por la de las nubes
  const acera = (g, dx, dz) => { const i = Math.min(g.a[0], g.b[0]), j = Math.min(g.a[1], g.b[1]), mas = barrios.has(clave(i, j)), menos = dx ? barrios.has(clave(i, j - 1)) : barrios.has(clave(i - 1, j)); return mas === menos ? g.lado : (mas ? 1 : -1) * (dx ? -dx : dz); };
  const lejos = (c, d) => Math.max(0, d[0] - c[0], c[0] - d[0] - 1) + Math.max(0, d[1] - c[1], c[1] - d[1] - 1);
  // Va hacia alli por las calles y, al llegar, da vueltas a la manzana
  const sigue = g => { const d = destino(g.v0), o0 = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => [g.b[0] + d[0], g.b[1] + d[1]]).filter(c => anda(g.b, c)), m = Math.min(...o0.map(c => lejos(c, d))), o = o0.filter(c => lejos(c, d) === m), s = o.filter(c => !g.a || c[0] !== g.a[0] || c[1] !== g.a[1]); g.a = g.b; g.b = (s.length ? s : o)[Math.random() * (s.length || o.length) | 0]; g.u = 0; };
  const tinta = (i, ps) => { for (let k = 0; k < PIEZAS; k++) im.setColorAt(i * PIEZAS + k, C.set(ps[k]?.[6] ?? "#fff")); };
  // nombre y oficio encima de cada persona
  const borraRotulo = g => { if (g.rot) { S.remove(g.rot); g.rot.material.map.dispose(); g.rot.material.dispose(); g.rot = null; } };
  function rotula(g) {
    const q = g.nombre + "|" + (g.v0.oficio ?? "") + g.yo; if (g.rq === q) return; borraRotulo(g); g.rq = q; const c = document.createElement("canvas"); c.width = 512; c.height = 128; const x = c.getContext("2d"), o = OFICIOS[g.v0.oficio]?.nombre; x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round"; x.strokeStyle = "#1b1d33";
    const pon = (t, f, y, col, w) => { x.font = f; x.lineWidth = w; x.strokeText(t, 256, y); x.fillStyle = col; x.fillText(t, 256, y); }; pon(g.nombre, "400 62px Jersey, sans-serif", o ? 40 : 88, g.yo ? "#ffd21f" : "#fff", 12); if (o) pon(o, "400 46px Jersey, sans-serif", 92, "#ffd21f", 10);
    const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; g.rot = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, transparent: true, depthWrite: false, fog: false })); g.rot.scale.set(5.2, 1.3, 1); g.rot.visible = false; S.add(g.rot);
  }
  function poblar(vecinos, yo) {
    // Solo gente de verdad: quien pasea por el pueblo es alguien que ha entrado
    const l = vecinos.filter(v => v.id !== yo?.id).slice(0, MAX - 1); if (yo) l.unshift(yo);
    const prev = new Map(gente.map(g => [g.k, g]));
    gente = l.map((v, i) => { const k = "v" + v.id; let g = prev.get(k); prev.delete(k); if (!g) { const d = destino(v); g = { k, v0: v, b: [d[0] + (v.id & 1), d[1] + (v.id >> 1 & 1)], v: .75 + Math.random() * .6, f: Math.random() * 9, lado: Math.random() < .5 ? 1 : -1 }; sigue(g); g.u = Math.random(); } g.v0 = v; g.id = v.id; g.nombre = v.nombre; g.yo = v === yo; g.ps = figura(v.aspecto, v.oficio); tinta(i, g.ps); rotula(g); return g; }); for (const g of prev.values()) borraRotulo(g);
    tinta(gente.length, figura(LEO)); if (J) { if (gente[0]?.yo) J.ps = gente[0].ps; tinta(gente.length + 1, J.ps); } im.count = (gente.length + 2) * PIEZAS; im.instanceColor.needsUpdate = true;
  }
  function persona(i, ps, x, y, z, rot, paso, esc, saluda) { base.compose(v3.set(x, y, z), qt.setFromEuler(e3.set(0, rot, 0)), s3.setScalar(esc)); const s = Math.sin(paso) * .7; for (let k = 0; k < PIEZAS; k++) { const p = ps[k]; im.setMatrixAt(i * PIEZAS + k, p ? matriz(p, p[7] === 2 ? (saluda || s) : (p[7] ?? 0) * s, mt).premultiply(base) : nulo); } }
  const flecha = new THREE.Mesh(new THREE.ConeGeometry(.35, .7, 4), new THREE.MeshBasicMaterial({ color: "#ffd700" })); flecha.rotation.x = Math.PI; flecha.visible = false; S.add(flecha);
  const psLeo = figura(LEO), leoCaja = new THREE.Mesh(new THREE.BoxGeometry(3, 5, 3), new THREE.MeshBasicMaterial({ visible: false })); leoCaja.position.set(0, 2.5, 3.6); leoCaja.userData.leo = true; S.add(leoCaja);

  // ---------- andar por el pueblo con tu muñeco ----------
  // Solo se mueve en tu pantalla: los demas te ven haciendo tu rutina.
  const mando = { x: 0, y: 0, corre: false }; let J = null;
  const abiertaCerca = (x, z) => abierta(x, z) || abierta(x - 1, z) || abierta(x, z - 1) || abierta(x - 1, z - 1);
  function choca(x, z) {
    const a = inv(x), b = inv(z); if (!abiertaCerca(a, b)) return true; const c = celda(a, b); if (c === "agua" || c === "monte") return true; if (Math.abs(x) < 1.75 && Math.abs(z + 2) < 1.75) return true;
    const e = ed.get(ocupa.get(clave(a, b))); if (!e) return false; const [ex, ez] = centro(e.e), r = Math.min(1.75, 1.5 * e.esc) + (TIPOS[e.e.tipo].lado === 2 ? 1.7 : 0); return e.e.tipo !== "parque" && Math.abs(x - ex) < r && Math.abs(z - ez) < r;
  }
  const suelta = (x, z) => { for (let r = 0; r < 14; r += .5) for (let a = 0; a < 6.3; a += .5) { const X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (!choca(X, Z)) return [X, Z]; } return [0, 8]; };
  const piso = (x, z) => Math.abs(x) < 2.5 && Math.abs(z + 2) < 2.5 ? .6 : celda(inv(x), inv(z)) === "calle" ? .02 : .14;
  function juega(aspecto) {
    arr = null;
    if (!aspecto) { if (!J) return; const { x, z } = J; J = null; ct.enabled = true; flecha.visible = false; talla(); ct.target.set(x, 0, z); cam.position.set(x + casaCam[0] * .6, casaCam[1] * .6, z + casaCam[2] * .6); vuelo = null; return; }
    const g = gente[0]?.yo && !gente[0].v0.mojado ? gente[0] : null, [x, z] = g?.pos ? suelta(...g.pos) : suelta(1.5, 8.5); J = { ps: g ? g.ps : figura(aspecto), x, z, y: piso(x, z), vy: 0, r: Math.PI, f: 0, anda: 0, giro: 0, alza: .4, d: 10, cam: null, cerca: null }; tinta(gente.length + 1, J.ps); im.instanceColor.needsUpdate = true; ct.enabled = false; sigo = false; vuelo = null; talla();
  }
  function mueveJ(dt) {
    let mx = mando.x, my = mando.y; const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; } const v = (mando.corre ? 11 : 7) * dt, s = Math.sin(J.giro), c = Math.cos(J.giro), dx = (mx * c + my * s) * v, dz = (my * c - mx * s) * v, q = Math.min(1, l);
    const libre = (x, z) => ![[.3, .3], [-.3, .3], [.3, -.3], [-.3, -.3]].some(([a, b]) => choca(x + a, z + b)); if (dx && libre(J.x + dx, J.z)) J.x += dx; if (dz && libre(J.x, J.z + dz)) J.z += dz;
    if (q > .05) { if (!arr || ini === null) J.giro -= mx * dt * 1.1; let d = Math.atan2(dx, dz) - J.r; d = Math.atan2(Math.sin(d), Math.cos(d)); J.r += d * Math.min(1, dt * 12); const f = J.f; J.f += dt * (mando.corre ? 15 : 11) * q; if (J.y <= piso(J.x, J.z) + .02 && Math.floor(f / 3.1416) !== Math.floor(J.f / 3.1416)) alTocar({ paso: true }); } J.anda += (q - J.anda) * Math.min(1, dt * 10);
    const p = piso(J.x, J.z); J.vy -= 26 * dt * (1 - .8 * mundo.g); J.y += J.vy * dt; if (J.y <= p) { J.y = p; J.vy = 0; }
    // lo que tengo delante
    const fx = J.x + Math.sin(J.r) * 1.6, fz = J.z + Math.cos(J.r) * 1.6; let m = null, d = 2.6; for (const g of gente) if (g.id && !g.yo && g.pos) { const k = Math.hypot(g.pos[0] - J.x, g.pos[1] - J.z); if (k < d) { d = k; m = { vecino: g.id }; } }
    if (!m && Math.hypot(J.x, J.z - 3.6) < 3) m = { leo: true }; if (!m && bic && Math.hypot(bic.g.position.x - J.x, bic.g.position.z - J.z) < 8) m = { suceso: true };
    if (!m) for (const k of [2.2, 1.2, 0]) { const a = inv(J.x + Math.sin(J.r) * k), b = inv(J.z + Math.cos(J.r) * k), id = ocupa.get(clave(a, b)); if (id) { m = { id }; break; } if (celda(a, b) === "solar" && abierta(a, b)) { m ??= { x: a, z: b, vale: true }; } }
    const q0 = JSON.stringify(m); if (q0 !== J.cerca) { J.cerca = q0; if (m?.vale) { cur.visible = true; cur.scale.set(1, 1, 1); cur.position.set(P(m.x), .15, P(m.z)); } else if (!modo) cur.visible = false; alTocar({ cerca: m }); }
    // camara por detras; se acerca si hay una pared en medio
    const alza = J.alza, off = r => [J.x + Math.sin(J.giro) * Math.cos(alza) * r, 1.9 + J.y * .6 + Math.sin(alza) * r, J.z + Math.cos(J.giro) * Math.cos(alza) * r]; let r = 2.6; for (; r < J.d; r += .5) { const [a, y, b] = off(r); if (Math.abs(a) < 2 && Math.abs(b + 2) < 2 && y < 11) break; const e = ed.get(ocupa.get(clave(inv(a), inv(b)))); if (e && choca(a, b) && y < (e.alto ??= (e.m.geometry.boundingBox ?? (e.m.geometry.computeBoundingBox(), e.m.geometry.boundingBox)).max.y * e.esc)) break; }
    J.cam = J.cam == null ? r : J.cam + (r - J.cam) * Math.min(1, dt * (r < J.cam ? 14 : 4)); const [a, y, b] = off(J.cam); cam.position.set(a, y, b); derecha(cam, J.x, 1.9 + J.y * .6, J.z); ct.target.set(J.x, 0, J.z);
  }
  const salta = () => { if (J && J.y <= piso(J.x, J.z) + .03) { J.vy = 9.5; return true; } };

  // ---------- construir ----------
  const cur = new THREE.Mesh(new THREE.BoxGeometry(3.9, .25, 3.9), new THREE.MeshBasicMaterial({ color: "#ffd700", transparent: true, opacity: .6 })); cur.visible = false; S.add(cur); const gl = new THREE.BoxGeometry(3.3, .06, 3.3), ml = new THREE.MeshBasicMaterial({ color: "#fff", transparent: true, opacity: .38 });
  let libres = null, modo = null, fant = null; const vale = (x, z) => celda(x, z) === "solar" && abierta(x, z) && !ocupada(x, z) && (modo !== "faro" || juntoAlAgua(x, z));
  function construir(tipo) { modo = tipo; if (fant) { S.remove(fant); fant.geometry.dispose(); fant = null; } cur.visible = false; if (libres) { S.remove(libres); libres.dispose(); libres = null; } if (!tipo) return 0; const l = []; for (const b of barrios.values()) for (let i = 1; i < L; i++) for (let k = 1; k < L; k++) { const x = b.x * L + i, z = b.z * L + k; if (vale(x, z)) l.push([x, z]); } libres = new THREE.InstancedMesh(gl, ml, Math.max(1, l.length)); libres.count = l.length; libres.frustumCulled = false; l.forEach(([x, z], i) => libres.setMatrixAt(i, mt.makeTranslation(P(x), .2, P(z)))); S.add(libres); return l.length; }
  function marca(x, z) { cur.visible = x != null; if (x == null) return; const sel = !modo && ed.get(ocupa.get(clave(x, z))), [sx, sz] = sel ? centro(sel.e) : [P(x), P(z)], sl = sel && TIPOS[sel.e.tipo].lado === 2 ? 2.03 : 1; cur.scale.set(sl, 1, sl); cur.position.set(sx, .15, sz); if (!modo) return; if (!fant) { fant = new THREE.Mesh(edificioGeo({ id: 1, tipo: modo }), new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .8 })); S.add(fant); } fant.position.set(P(x), .2, P(z)); }
  const ray = new THREE.Raycaster(), pt = new THREE.Vector2(), plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.1); let ini = null, arr = null, W = 0, H = 0;
  const enPantalla = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; };
  lienzo.addEventListener("pointermove", e => { if (!J || !arr || e.pointerId !== arr[2]) return; if (!e.buttons) { arr = null; return; } J.giro -= (e.clientX - arr[0]) * .006; J.alza = Math.max(.08, Math.min(1.1, J.alza + (e.clientY - arr[1]) * .004)); arr[0] = e.clientX; arr[1] = e.clientY; }); lienzo.addEventListener("wheel", e => { if (J) J.d = Math.max(4, Math.min(22, J.d * (1 + e.deltaY * .001))); }, { passive: true });
  lienzo.addEventListener("pointerdown", e => { if (J) { if (arr && e.pointerType !== "mouse") return; try { lienzo.setPointerCapture(e.pointerId); } catch {} } arr = [e.clientX, e.clientY, e.pointerId]; ini = e.isPrimary ? [e.clientX, e.clientY, performance.now()] : null; });
  // la cámara se suelta siempre: aunque el ratón acabe sobre un botón, fuera de la ventana o salga el menú del botón derecho
  const sueltaCam = e => { if (!e || !arr || e.pointerId === arr[2]) arr = null; }; for (const n of ["pointercancel", "lostpointercapture"]) lienzo.addEventListener(n, sueltaCam); addEventListener("blur", () => sueltaCam()); lienzo.addEventListener("contextmenu", e => { if (J) e.preventDefault(); });
  lienzo.addEventListener("pointerup", e => { sueltaCam(e); if (!ini || Math.hypot(e.clientX - ini[0], e.clientY - ini[1]) > 9 || performance.now() - ini[2] > 600) return; pt.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(pt, cam);
    if (!modo) { let m = null, d = movil ? 22 : 16; for (const g of gente) if (g.id && g.pos) { const [a, b] = enPantalla(g.pos[0], 1.2, g.pos[1]), r = Math.hypot(a - e.clientX, b - e.clientY); if (r < d) { d = r; m = g; } } if (m) return alTocar({ vecino: m.id }); if (bic && ray.intersectObject(bic.g, true)[0]) return alTocar({ suceso: true }); const h = ray.intersectObjects([leoCaja, ...[...ed.values()].map(v => v.m)], false)[0]; if (h?.object.userData.leo) return alTocar({ leo: true }); if (h) return alTocar({ id: h.object.userData.id }); }
    const p = ray.ray.intersectPlane(plano, new THREE.Vector3()); if (!p) return; const x = inv(p.x), z = inv(p.z); alTocar({ x, z, vale: vale(x, z), id: ocupa.get(clave(x, z)), nube: !abierta(x, z) && !abierta(x - 1, z) && !abierta(x, z - 1) && !abierta(x - 1, z - 1) }); });

  // ---------- eventos ----------
  let ef = null; const EF = new THREE.Group(); S.add(EF);
  function efecto(e) {
    EF.traverse(o => { if (o.geometry && o.geometry !== cubo) o.geometry.dispose(); }); EF.clear(); EF.position.set(0, 0, 0); EF.rotation.set(0, 0, 0); ef = null; if (!e) return; const x = e.en ? P(e.en[0]) : 0, z = e.en ? P(e.en[1]) : 0; ef = { ...e, x, z };
    if (e.clase === "meteorito") { const m = malla(new THREE.DodecahedronGeometry(1.8), ML("#5a3a30")), f = new THREE.Mesh(new THREE.ConeGeometry(1.6, 7, 8), new THREE.MeshBasicMaterial({ color: "#ff8a1f" })); f.position.set(1.8, 3.6, 0); f.rotation.z = -.46; EF.add(m, f); }
    if (e.clase === "ovni") { const a = malla(new THREE.CylinderGeometry(2, 4.5, 1.2, 20), ML("#b9c0cc")), b = new THREE.Mesh(new THREE.SphereGeometry(1.8, 16, 10), new THREE.MeshBasicMaterial({ color: "#8cf7a0" })), r = new THREE.Mesh(new THREE.ConeGeometry(4, 13, 20, 1, true), new THREE.MeshBasicMaterial({ color: "#c9ff8c", transparent: true, opacity: .3, side: 2, depthWrite: false })); b.position.y = .8; r.position.y = -7; EF.add(a, b, r); }
    if (e.clase === "donuts" || e.clase === "fiesta") { const d = e.clase === "donuts", g = d ? new THREE.TorusGeometry(.5, .25, 8, 14) : cubo, m = (d ? ["#ff6fb0", "#7a4524", "#fff0b8"] : ["#ff4d5e", "#ffc928", "#35b86b", "#3f6fe0"]).map(ML), a = d ? 80 : 26; for (let i = 0; i < 70; i++) { const o = new THREE.Mesh(g, m[i % m.length]); if (!d) o.scale.setScalar(.4); o.position.set((Math.random() - .5) * a, Math.random() * 40, (Math.random() - .5) * a); EF.add(o); } }
  }
  // ---------- el evento del dia ----------
  let suc = null, bic = null, brillo = null, puerta = null, gol = 0, leoGira = .35, leoPaso = 0, brincoA = null; mundo.g = 0; const copos = [], tono = new THREE.Color("#7cc4f5"), CIELO = { tragon: "#a9b4f0", nevada: "#c9dcea", gusano: "#e6c9a8", dragon: "#f5b98a", lava: "#f08a5a", portal: "#a58be0", gravedad: "#8fb0f5", oro: "#ffe2a0", robot: "#a9b9cc", crecer: "#a8e6b8", fuerza: "#ffc79a", clonar: "#9fe3ee" };
  const cieloDe = dt => cielo.lerp(tono, Math.min(1, dt * 1.2));
  const falta = () => suc && !suc.fin ? 1 - .75 * suc.van / suc.meta : 0;
  function suceso(s) {
    const antes = suc?.clave + "|" + !!suc?.fin; suc = s; tono.set(s && !s.fin || s && SUCESOS[s.clave].clase === "poder" ? CIELO[s.clave] : "#7cc4f5"); if (antes === s?.clave + "|" + !!s?.fin) return;
    if (bic) { S.remove(bic.g); bic.quita(); bic = null; } if (brillo) { S.remove(brillo); brillo = null; } if (puerta) { S.remove(puerta); puerta = null; } copos.splice(0).forEach(c => S.remove(c)); brincoA = null; if (!s) return;
    const T = SUCESOS[s.clave]; if (!s.fin && hayBicho(s.clave)) { bic = bicho(s.clave); S.add(bic.g); }
    if (T.clase === "poder") { brillo = new THREE.Group(); const o = new THREE.Mesh(new THREE.OctahedronGeometry(1.7), new THREE.MeshLambertMaterial({ color: T.color, emissive: T.color, emissiveIntensity: .7 })), l = new THREE.Mesh(new THREE.CylinderGeometry(.5, 2.4, 60, 12, 1, true), new THREE.MeshBasicMaterial({ color: T.color, transparent: true, opacity: .28, side: 2, depthWrite: false })); o.scale.y = 1.5; l.position.y = 30; brillo.add(o, l); brillo.position.set(0, 15, -2); S.add(brillo); }
    if (s.clave === "portal" && !s.fin) { puerta = new THREE.Group(); const a = new THREE.Mesh(new THREE.TorusGeometry(7, .9, 8, 26), new THREE.MeshLambertMaterial({ color: "#c03fe0", emissive: "#8a1fc0" })), b = new THREE.Mesh(new THREE.CircleGeometry(6.8, 26), new THREE.MeshBasicMaterial({ color: "#1c0838", side: 2 })); puerta.add(a, b); for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(5.6 - i * 1.4, .16, 5, 20, 4.4), new THREE.MeshBasicMaterial({ color: i % 2 ? "#ff8cf0" : "#8f5cff" })); r.position.z = .1; r.userData.v = 1 + i * .7; puerta.add(r); } puerta.position.set(0, 20, -4); puerta.rotation.x = -.35; S.add(puerta); }
    const n = quieto ? 0 : s.clave === "nevada" && !s.fin ? 160 : s.clave === "oro" ? 60 : s.clave === "lava" && !s.fin ? 60 : 0; if (n) { const m = new THREE.MeshBasicMaterial({ color: { nevada: "#fff", oro: "#ffd95a", lava: "#ff8a1f" }[s.clave] }); for (let i = 0; i < n; i++) { const c = new THREE.Mesh(cubo, m); c.scale.setScalar(.16 + Math.random() * .2); c.position.set((Math.random() - .5) * 70, Math.random() * 30, (Math.random() - .5) * 70); c.userData.v = 2 + Math.random() * 3; S.add(c); copos.push(c); } }
  }
  // Los monstruos dan vueltas a la plaza. Sale de la hora, asi que todo el mundo los ve en el mismo sitio.
  const vuelta = t => { const u = (t / 14) % 4, i = u | 0, f = (u - i) * 20 - 10; return i === 0 ? [f, -10, 1.571] : i === 1 ? [10, f, 0] : i === 2 ? [-f, 10, -1.571] : [-10, -f, 3.142]; };
  const golpe = () => { gol = 1; if (bic) polvareda(bic.g.position.x, bic.g.position.z, SUCESOS[suc.clave].color, 10); };
  const salto = (x, z) => { if (bic) brincoA = { x: P(x), z: P(z), t: 0, d: [bic.g.position.x, bic.g.position.z] }; };
  function gana() { const p = bic ? bic.g.position : v3.set(0, 0, 4), x = p.x, z = p.z; for (const c of ["#ff4d5e", "#ffc928", "#35b86b", "#3f6fe0", "#fff"]) polvareda(x, z, c, 14); }
  const h1 = i => { const s = Math.sin(i * 91.7) * 43758.5; return s - Math.floor(s); };
  let atado = 0, trago = null;
  // Leo cae en el vater, da vueltas, desaparece y vuelve del cielo a la plaza
  // Si es un vecino, se queda dentro hasta el dia siguiente
  function dentro(i) { const v = [...ed.values()].find(v => v.e.tipo === "vater"); if (!v) return null; const [x, z] = centro(v.e), a = i * 2.4 + .8, r = i ? .55 * v.esc : 0; return [x + Math.cos(a) * r, 1.55 * v.esc, z + .45 * v.esc + Math.sin(a) * r * .8]; }
  function traga(id, quien) { const v = ed.get(id); if (v) trago = { quien, id, t: 0, x: centro(v.e)[0], z: centro(v.e)[1] + .45 * v.esc, k: v.esc }; }
  function pintaLeo(dt, ahora) {
    let x = 0, y = .18, z = 3.6, r = leoGira, s = 2.1;
    if (trago?.quien) { if ((trago.t += dt) > 3.4) trago = null; }
    else if (trago && quieto) { trago.t += dt; x = trago.x; z = trago.z; y = 1.4 * trago.k; r = 0; s = trago.k * .9; if (trago.t > 3) trago = null; }   // sin movimiento: solo asoma
    else if (trago) { const T = trago, a = T.t; T.t += dt; const t = T.t, cae = 2 * T.k, u = Math.min(1, t / .6); if (t < 3.4) { x = T.x; z = T.z; y = cae + (1 - u * u) * 9; s = T.k; }
      if (t >= .6 && t < 2.4) { const w = (t - .6) / 1.8; r = w * w * 26; x += Math.cos(r) * .45 * T.k * (1 - w); z += Math.sin(r) * .45 * T.k * (1 - w); y = cae - .2; s = T.k * (1 - w); } if (t >= 2.4 && t < 3.4) s = 0; if (t >= 3.4) y = .18 + Math.max(0, 1 - (t - 3.4) / .5) ** 1.5 * 16;
      if (a < .6 && t >= .6) polvareda(T.x, T.z, "#35b9ee", 26); if (a < 3.9 && t >= 3.9) { polvareda(0, 3.6, "#35b9ee", 16); trago = null; } }
    persona(gente.length, psLeo, x, y, z, r, leoPaso, director?.sinLeo ? 0 : s, -2.6 + Math.sin(ahora / 180) * .3);
  }
  // la caida de un vecino: baja del cielo, da vueltas y asoma dentro de la taza
  function cayendo(g, d) { if (!trago || trago.quien !== g.id || quieto) return null; const T = trago, t = T.t, s = T.k * .8; if (t < .6) return [T.x, 2 * T.k + (1 - (t / .6) ** 2) * 9, T.z, 0, s]; if (!T.agua) { T.agua = 1; polvareda(T.x, T.z, "#35b9ee", 26); } if (t < 2.4) { const w = (t - .6) / 1.8, r = w * w * 26; return [T.x + Math.cos(r) * .45 * T.k * (1 - w), 2 * T.k - .2, T.z + Math.sin(r) * .45 * T.k * (1 - w), r, s * (1 - w)]; } return t < 2.8 ? [...d, 0, 0] : [...d, 0, 1.05 * Math.min(1, (t - 2.8) / .3)]; }
  function flota(dt, ahora) {
    const t = Date.now() / 1000 % 5600, k = suc?.clave, f = falta(), va = (v, a) => v + (a - v) * Math.min(1, dt * 1.6); mundo.reloj.value = t % 628;
    mundo.nieve.value = va(mundo.nieve.value, k === "nevada" ? f : 0); mundo.lava.value = va(mundo.lava.value, k === "lava" ? f : 0); mundo.g = va(mundo.g, k === "gravedad" ? f : 0); gol = Math.max(0, gol - dt * 3);
    if (mundo.g > .005 || atado) { atado = mundo.g > .005; for (const v of ed.values()) { const i = v.e.id, g = atado ? mundo.g : 0; v.m.position.y = .12 + g * (2 + h1(i) * 5 + Math.sin(t * .8 + i) * .6); v.m.rotation.x = g * Math.sin(t * .5 + i * 2) * .16; v.m.rotation.y = g * Math.sin(t * .3 + i) * .4; } }
    if (bic && !director?.bicho?.(bic, dt)) { let [x, z, r] = vuelta(t), y = bic.g.userData.vuela ?? 0, boca;
      if (brincoA) { const b = brincoA; b.t += dt; const u = Math.min(1, b.t / .8), w = Math.max(0, Math.min(1, (b.t - 2.2) / .8)); r = Math.atan2(b.x - b.d[0], b.z - b.d[1]); const [vx, vz] = [x, z]; x = b.d[0] + (b.x - b.d[0]) * u; z = b.d[1] + (b.z - b.d[1]) * u; x += (vx - x) * w; z += (vz - z) * w; y = y * (1 - .55 * Math.sin(Math.min(1, b.t / 3) * 3.142)) + (Math.sin(u * 3.142) + Math.sin(w * 3.142)) * 4; boca = u < 1 ? 1 : w ? .1 : .5 + .5 * Math.sin(t * 16); if (b.t > 3) brincoA = null; }
      if (!brincoA && !bic.g.userData.vuela && suc.clave !== "gusano") r = Math.atan2(Math.sin(r) * .7 + (cam.position.x - x) / 40, Math.cos(r) * .7 + (cam.position.z - z) / 40); bic.g.position.set(x, y, z); let d = r - bic.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); bic.g.rotation.y += d * Math.min(1, dt * 5); bic.g.scale.set(1 + gol * .16, 1 - gol * .22, 1 + gol * .16); bic.anima(t, boca == null ? { fuego: gol > 0 } : { boca, fuego: true }); }
    if (brillo) { brillo.children[0].rotation.y = t * 1.4; brillo.position.y = 15 + Math.sin(t * 1.5) * .5; } if (puerta) { puerta.children.forEach(c => { if (c.userData.v) c.rotation.z = -t * c.userData.v; }); puerta.scale.setScalar(.35 + .65 * f); }
    for (const c of copos) { const s = k === "lava" ? 1 : -1; c.position.y += s * dt * c.userData.v; c.position.x += Math.sin(t + c.userData.v * 9) * dt * .6; if (c.position.y < 0 || c.position.y > 30) { c.position.set(ct.target.x + (Math.random() - .5) * 70, s < 0 ? 30 : .2, ct.target.z + (Math.random() - .5) * 70); } }
  }

  // ---------- camara ----------
  const talla = () => { W = innerWidth; H = innerHeight; R.setSize(W, H, false); cam.aspect = W / H; cam.near = J ? .3 : TELE * TELE; cam.fov = J ? (W < H ? 64 : 50) : 2 * Math.atan(Math.tan((W < H ? 50 : 38) * Math.PI / 360) / TELE) * 180 / Math.PI; cam.updateProjectionMatrix(); }; addEventListener("resize", talla); talla();
  const alto = W < H, casaCam = (alto ? [16, 32, 36] : [26, 32, 39]).map((v, i) => v * TELE + (i === 2 ? 2 : 0)); ct.target.set(0, 0, 2); cam.position.set(...casaCam); let vuelo = null, sigo = false; ct.addEventListener("start", () => { vuelo = null; sigo = false; });
  const mira = (p, d) => { if (J) return; sigo = false; vuelo = { p: p && new THREE.Vector3(...p), d: new THREE.Vector3(...d), t: 0 }; }, vea = (x, z) => mira(null, [P(x), 0, P(z)]), inicio = () => mira(casaCam, [0, 0, 2]);
  const verBarrios = l => { const m = l.reduce((a, b) => [a[0] + b[0] / l.length, a[1] + b[1] / l.length], [0, 0]), x = P(m[0] * L + 2.5), z = P(m[1] * L + 2.5), k = l.length > 3 ? 1.7 : 1; mira([x + casaCam[0] * k, casaCam[1] * k, z + casaCam[2] * k], [x, 0, z]); };
  const verSuceso = () => { const p = bic ? bic.g.position : v3.set(0, 0, -2); mira([p.x + casaCam[0] * .8, casaCam[1] * .8, p.z + casaCam[2] * .8], [p.x, 0, p.z]); };
  const verYo = () => { const g = gente[0]; if (J || !g?.yo) return; mira([g.pos[0] + 11 * TELE, 15 * TELE, g.pos[1] + 18 * TELE], [g.pos[0], 0, g.pos[1]]); sigo = true; };

  let previo = performance.now(), noche = 0, reloj = 0; const cielo = new THREE.Color("#7cc4f5"), osc = new THREE.Color("#141a3d"), mc = new THREE.Color("#eaf6ff"), mo = new THREE.Color("#39446e"), hf = new Intl.DateTimeFormat("es-ES", { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  R.setAnimationLoop(ahora => {
    const dt = Math.min(.25, (ahora - previo) / 1000); previo = ahora; if (document.hidden) return; reloj -= dt; if (reloj <= 0) { reloj = 1; [hh, mm] = hf.format(new Date()).split(":").map(Number); pinta(`${hh}:${String(mm).padStart(2, "0")}`); }
    const susto = bic ? 2.1 : 1, poder = suc && SUCESOS[suc.clave].clase === "poder" ? suc.clave : "", alto = mundo.g, brinco = mundo.lava.value > .3, suave = 1 - Math.exp(-dt * 5);
    let nd = 0; gente.forEach((g, i) => { if (J && g.yo) { g.pos = [J.x, J.z]; persona(i, g.ps, 0, 0, 0, 0, 0, 0, 0); if (g.rot) g.rot.visible = false; return; } const d = g.v0.mojado && dentro(nd); if (d) { nd++; const c = cayendo(g, d) ?? [...d, 0, 1.05]; g.pos = [c[0], c[2]]; persona(i, g.ps, c[0], c[1] + Math.sin(ahora / 500 + i) * .08, c[2], c[3], 0, director ? 0 : c[4], -2.6 + Math.sin(ahora / 160 + i) * .3); if (g.rot) { g.rot.position.set(d[0], d[1] + 3.1 + (nd - 1) % 3 * .9, d[2]); g.rot.visible = !director && Math.hypot(cam.position.x - d[0], cam.position.y, cam.position.z - d[2]) < (J ? 34 : 85 * TELE); } if (g.yo) flecha.position.set(d[0], d[1] + 4.6, d[2]); return; } g.u += dt * g.v * 1.9 * susto / 20; g.f += dt * g.v * 6 * susto; if (g.u >= 1) sigue(g); const dx = g.b[0] - g.a[0], dz = g.b[1] - g.a[1], l = 1.45 * acera(g, dx, dz), x = P(g.a[0] * L) + dx * 20 * g.u + dz * l, z = P(g.a[1] * L) + dz * 20 * g.u - dx * l; g.pos = [x, z]; persona(i, g.ps, x, .02 + (brinco ? Math.abs(Math.sin(g.f)) * 1.1 : 0) + alto * (1.2 + Math.sin(g.f * .3) * .8), z, Math.atan2(dx, dz), g.f, director?.oculta?.(x, z) || J && Math.hypot(cam.position.x - x, cam.position.z - z) < 4.5 ? 0 : poder === "crecer" ? 1.2 + (i * 7 % 5) * .28 : 1.05, g.hola > ahora ? -2.6 + Math.sin(ahora / 90) * .4 : 0); if (g.rot) { g.rot.position.set(x, J ? 2.9 : 3.25, z); { const e = J ? Math.min(.8, Math.hypot(cam.position.x - x, cam.position.z - z) * .034) : 1; g.rot.scale.set(5.2 * e, 1.3 * e, 1); } g.rot.visible = !director && !(J && Math.hypot(cam.position.x - x, cam.position.z - z) < 5) && Math.hypot(cam.position.x - x, cam.position.y, cam.position.z - z) < (J ? 34 : 85 * TELE); } if (g.yo) flecha.position.set(x, 4.6 + Math.sin(ahora / 250) * .2, z); }); flecha.visible = !!gente[0]?.yo && !J; if (J) { mueveJ(dt); persona(gente.length + 1, J.ps, J.x, J.y, J.z, J.r, J.anda > .05 ? J.f : 0, poder === "crecer" ? 1.5 : 1.05, 0); } else persona(gente.length + 1, psLeo, 0, 0, 0, 0, 0, 0, 0);
    pintaLeo(dt, ahora); im.instanceMatrix.needsUpdate = true;
    if (sigo && gente[0]?.pos && !vuelo) { const dx = gente[0].pos[0] - ct.target.x, dz = gente[0].pos[1] - ct.target.z; ct.target.x += dx * suave; ct.target.z += dz * suave; cam.position.x += dx * suave; cam.position.z += dz * suave; }
    if (vuelo) { vuelo.t += dt; const a = v3.copy(vuelo.d).sub(ct.target).multiplyScalar(suave); a.y = 0; ct.target.add(a); if (vuelo.p) cam.position.lerp(vuelo.p, suave); else cam.position.add(a); if (vuelo.t > 1.4) vuelo = null; }
    const tx = J ? 0 : Math.max(lim.x0 - 6, Math.min(lim.x1 + 6, ct.target.x)) - ct.target.x, tz = J ? 0 : Math.max(lim.z0 - 6, Math.min(lim.z1 + 6, ct.target.z)) - ct.target.z; ct.target.x += tx; ct.target.z += tz; cam.position.x += tx; cam.position.z += tz; ct.target.y = 0; if (!J) ct.update(); relojPx.value = ahora / 1000 % 600;
    const sx = Math.round(ct.target.x / 4) * 4, sz = Math.round(ct.target.z / 4) * 4; sol.target.position.set(sx, 0, sz); sol.position.set(sx + D.x, D.y, sz + D.z);
    const on = ef?.clase === "apagon" ? 1 : (hh >= 21 || hh < 7) ? .62 : 0; noche += (on - noche) * Math.min(1, dt * 1.5); mundo.noche.value = ef?.clase === "apagon" ? 0 : noche * 1.5; hemi.intensity = 1.7 - noche * 1.15; sol.intensity = 2.7 * (1 - noche * .85); S.background.lerpColors(cieloDe(dt), osc, noche); if (!director) { S.fog.near = J ? 60 : 230; S.fog.far = J ? 190 : 700; } S.fog.color.copy(S.background); mar.material.color.lerpColors(mc, mo, noche); if (nub) nub.material.emissiveIntensity = .5 * (1 - noche);
    for (const v of ed.values()) if (v.sac > 0) { v.sac = Math.max(0, v.sac - dt * 3); v.m.position.x = centro(v.e)[0] + Math.sin(v.sac * 38) * .16 * v.sac; } else if (v.t < 1) { v.t = Math.min(1, v.t + dt * 2); const u = v.t, k = 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2; v.m.scale.set(v.esc, Math.max(.01, k) * v.esc, v.esc); }
    flota(dt, ahora);
    for (const r of ruedas.values()) r.rotation.z += dt * .5;
    for (let i = polvo.length; i--;) { const p = polvo[i]; p.t += dt; p.v.y -= 18 * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.x += dt * 5; if (p.t > .9) { S.remove(p.m); polvo.splice(i, 1); } }
    for (let i = fuera.length; i--;) { const f = fuera[i]; f.t += dt; if (f.t > 0) { f.q.position.x += f.vx * dt * 1.4; f.q.position.z += f.vz * dt * 1.4; f.q.position.y += dt * 7; f.q.material.opacity = Math.max(0, 1 - f.t / 2); if (f.t > 2) { S.remove(f.q); f.q.material.dispose(); fuera.splice(i, 1); } } }
    if (ef) { const t = 45 - (ef.hasta - Date.now()) / 1000; if (Date.now() > ef.hasta) efecto(null);
      else if (ef.clase === "meteorito") { const u = Math.max(0, Math.min(1, t / 1.6)); EF.position.set(ef.x + 18 * (1 - u), 1 + 36 * (1 - u), ef.z); EF.children[1].visible = u < 1; if (u === 1 && !ef.b) { ef.b = 1; if (t < 4) polvareda(ef.x, ef.z, "#ff8a1f", 30); } }
      else if (ef.clase === "ovni") EF.position.set(ef.x + Math.sin(t) * .6, 14 + Math.sin(t * 2) * .5 + Math.max(0, t - 12) ** 2, ef.z);
      else if (!quieto) EF.children.forEach((m, i) => { m.position.y -= dt * (7 + i % 5); m.rotation.x += dt * 2; m.rotation.y += dt; if (m.position.y < 0) m.position.y = 40; }); }
    director?.antes?.(dt, ahora);
    R.render(S, cam);
  });
  return { S, cam, ct, sol, polvareda, brillos: { mundo, get bicho() { return bic; } }, leo: (g, p = 0) => { leoGira = g; leoPaso = p; }, pon, quita, fam, ed, ocupada, poblar, construir, marca, vale, efecto, vea, inicio, abre, verBarrios, verSuceso, suceso, golpe, salto, gana, traga, verYo, juega, mando, salta, trozos, get jugando() { return !!J; }, repinta, corona: id => { if (oro !== id) { oro = id; repinta(); } }, saluda: id => { const g = gente.find(g => g.id === id); if (g) g.hola = performance.now() + 2500; }, bosques: () => { for (const b of barrios.values()) bosque(b.x, b.z); }, info: () => ({ ...R.info.render, barrios: barrios.size }), donde: (x, z) => enPantalla(P(x), .2, P(z)), gente: () => gente };
}
