// Lo que se ve, se oye y se manda al usar una habilidad. Las cuentas de verdad las hace el motor.
import * as THREE from "three"; import { B, BLOQUES, OBJETOS, NOMBRE, cant } from "./datos.js"; import { CLASES, claseDe, mod, espera, enfria, activo } from "./clases.js"; import { COLOR } from "./texturas.js"; import { suena } from "./sonido.js";
export const AURA = { furia: ["#ff5a34", "ui_furia"], escudo: ["#7db4ff", "ui_bastion"], viento: ["#8fe8e0", "ui_viento"], olfato: ["#ffd23a", "ui_olfato"] };
const MENA = { [B.carbon]: "#aab2c0", [B.hierro]: "#ff9d5c", [B.oro]: "#ffd23a", [B.diamante]: "#5ff0ee", [B.amatista]: "#c47aff" };
export function crearPoderes(x) {   // x: { E, P(), M, yo, ts, op, aviso, avisaPoco, hostil, item, ojo, idx, golpe(), lanza, muereYa }
  const { E } = x, usada = [0, 0]; let tV = -1e4; const v3 = p => [p.x, p.y, p.z], al = n => (Math.random() - .5) * n;
  const queda = n => { const j = x.yo(), t = x.ts(); return claseDe(j) ? Math.max(espera(j, n, t), usada[n] - t, 0) : 0; };
  const ficha = e => e.tipo === "gente" ? ["j", e.id] : [e.tipo === "guardia" ? "g" : "b", e.z, e.n], enRadio = (p, r) => [...E.vivos.values()].filter(e => !e.fin && x.hostil(e) && Math.hypot(e.G.position.x - p[0], e.G.position.z - p[2]) < r && Math.abs(e.G.position.y - p[1]) < 4).slice(0, 8);
  // varios golpes a la vez: se ven ya y el motor los confirma
  function golpes(l, dano) {
    const f = l.map(e => { const p = e.G.position, gente = e.tipo === "gente", fin = !gente && (e.h ?? 1e9) - (e.deuda ?? 0) <= dano, s = p.clone(); E.destello(p.x, p.y + 1, p.z, "#ffe08a", fin ? 2 : 1.4); E.salta(p.x, p.y + 1, p.z, "#fff2c0", 7, 6, .07, { vida: .3 }); if (!gente) E.dice(p.x + al(.5), p.y + 1.9, p.z, String(dano), fin ? "#ff8a5c" : "#ffd23a"); E.golpea(e, x.P().x, x.P().z, dano); e.deuda = (e.deuda ?? 0) + dano; if (fin) E.mata(e, x.P().x, x.P().z); return { e, fin, s, gente }; }); if (f.length) suena("tajo"); if (f.some(q => q.fin)) setTimeout(() => suena("muere"), 90);
    return r => { const gana = {}; f.forEach(({ e, fin, s, gente }, i) => { e.deuda -= dano; const q = r.l?.[i]; if (!q || q.error) { if (fin) e.fin = 1; return; } if (gente && q.d) E.dice(s.x, s.y + 1.9, s.z, String(q.d), "#ffd23a"); if (q.fin) { const b = Object.entries(q.saca ?? {}).filter(w => w[1]); if (b.length) E.botin(s.x, s.y + .7, s.z, b); for (const [k, n] of b) gana[k] = (gana[k] ?? 0) + n; } }); const t = Object.entries(gana); if (t.length) x.aviso("Consigues " + t.map(([k, n]) => cant(k, n)).join(", ")); };
  }
  const f = () => 1 + mod(x.yo(), "poder"), no = t => { x.avisaPoco(t); return null; };
  // cada una devuelve lo que se manda y que hacer con la respuesta, o null si no se puede
  const HAZ = {
    torbellino() { const k = x.item(), a = OBJETOS[k]?.usos && !OBJETOS[k].lejos ? k : null; if (OBJETOS[k]?.lejos) return no("Coge un arma de mano para girar."); const p = v3(x.P()), l = enRadio(p, 5), m = x.M(); x.golpe(); const g = golpes(l, Math.round(m.fuerza(x.yo(), a, x.ts()) * f())); return { a: [l.map(ficha), a], fin: g, falla: () => g({}) }; },
    furia: () => ({ a: [] }), bastion: () => ({ a: [], fin: r => x.aviso(r.n > 1 ? `Proteges a ${r.n} personas, contigo` : "Bastión activado") }), viento: () => ({ a: [], fin: r => r.n > 1 && x.aviso(`Corréis más ${r.n} personas`) }), olfato: () => ({ a: [] }),
    alivio: () => ({ a: [], fin: r => r.n > 1 && x.aviso(`Curas a ${r.n} personas, contigo`) }), aliento: () => ({ a: [], fin: r => x.aviso(r.alza ? `Levantas a ${r.alza === 1 ? "una persona" : r.alza + " personas"}` : "Os curáis") }),
    impulso() { x.P().impulsa(21 * (1 + (f() - 1) * .8)); return { a: [] }; },
    triple() { if (x.item() !== "arco") return no("Coge el arco para disparar."); x.golpe(); return { a: [], tras: () => { for (const g of [0, .075, -.075]) x.lanza(g); } }; },
    lluvia() {
      if (!(x.yo().inv.arco > 0)) return no("Necesitas un arco."); const o = x.ojo(), d = x.P().dir(), b = x.P().rayo(o, d, 27), v = E.apunta(o, d, b?.d ?? 27), l = v?.d ?? b?.d; if (!l) return no("Apunta a un sitio más cercano."); const p = o.map((n, i) => n + d[i] * l), q = enRadio(p, 5);
      for (let i = 0; i < 18; i++) setTimeout(() => E.dispara({ p: [p[0] + al(7), p[1] + 13 + al(2), p[2] + al(7)], v: [0, -34, 0], choca: x.chocaB }), i * 28); let hecho; const dano = Math.round(34 * (f() + mod(x.yo(), "arco"))); E.destello(p[0], p[1] + .15, p[2], "#b8ff9a", 9, true, true); setTimeout(() => { hecho = golpes(q.filter(e => !e.fin), dano); }, 380); const vivos = q.map(ficha);
      return { a: [vivos], fin: r => setTimeout(() => hecho?.(r), 420), falla: () => setTimeout(() => hecho?.({}), 420) };
    },
    taladro() {
      const k = x.item(), b = x.P().rayo(x.ojo(), x.P().dir(), 5.5); if (OBJETOS[k]?.her !== "pico") return no("Coge un pico para taladrar."); if (!b) return no("Apunta a la roca que quieras romper."); let e = [0, 1, 2].findIndex(i => b.h[i] !== b.p[i]); if (e < 0) e = 1; const s = b.p[e] - b.h[e] || -1, c = b.p.map(n => n + .5); x.golpe(); E.sacude(); suena("taladro"); E.salta(...c, COLOR[b.b] ?? "#8d949f", 40, 6, .2); E.salta(...c, "#ffd23a", 14, 8, .07);
      return { a: [x.idx(b.p), e, s, k], fin: r => { const l = Object.entries(r.saca ?? {}); if (l.length) { E.botin(...c, l); x.aviso("Sacas " + l.map(([k, n]) => cant(k, n)).join(", ")); } } };
    },
    muralla() {
      const k = x.item(), o = OBJETOS[k], b = x.P().rayo(x.ojo(), x.P().dir(), 5.5), d = x.P().dir(); if (!o?.pone || !BLOQUES[B[o.pone]].opaco) return no("Coge un bloque macizo para levantar el muro."); let p = b && (BLOQUES[b.b].planta ? b.p : b.h); if (!p) { const P = x.P(), n = Math.hypot(d[0], d[2]) || 1, q = [P.x + d[0] / n * 4, P.y + 2, P.z + d[2] / n * 4].map(Math.floor), hay = y => BLOQUES[P.en(q[0], y, q[2])].solido; let y = q[1]; while (y > q[1] - 8 && !hay(y - 1)) y--; if (hay(y) || !hay(y - 1)) return no("Aquí no cabe un muro."); p = [q[0], y, q[2]]; } x.golpe(); suena("pon"); return { a: [x.idx(p), Math.abs(d[0]) > Math.abs(d[2]) ? 1 : 0, k], fin: r => { E.salta(p[0] + .5, p[1] + .6, p[2] + .5, COLOR[B[o.pone]] ?? "#c9b48a", 34, 5, .16, { abre: 1 }); suena("muro"); x.aviso(`Muro de ${r.n} bloques`); } };
    },
  };
  // una bomba que estalla en p: se ve al momento y el motor dice que ha roto
  function estalla(p) {
    const c = p.map(Math.floor), l = enRadio(p, 4.4), fi = l.map(ficha), P = x.P(), d = Math.hypot(P.x - p[0], P.y + 1 - p[1], P.z - p[2]); E.estalla(...p); suena("boom"); const g = golpes(l, OBJETOS.bomba.dano); if (d < 5) P.empuja(p[0], p[2], 13 - d * 2);
    return x.op(["bo", ...c, fi], { ya: true, dl: { bomba: -1 } }).then(r => { if (r.error) { g({}); return x.avisaPoco(r.error); } g(r); const s = Object.entries(r.saca ?? {}); if (s.length) { E.botin(...p, s); x.aviso("Consigues " + s.map(([k, n]) => cant(k, n)).join(", ")); } });
  }
  // lo que ve todo el mundo alrededor de quien la usa
  function efecto(k, a, y, z, mio) {
    const c = CLASES.find(q => q.hab.some(h => h.k === k))?.c ?? "#fff"; if (!["taladro", "muralla", "lluvia", "triple"].includes(k) || !mio) suena(k === "alivio" || k === "aliento" ? "cura" : k === "torbellino" ? "giro" : k === "impulso" || k === "viento" ? "rafaga" : "poder");
    if (k === "torbellino") { if (mio) tV = performance.now(); E.destello(a, y + .9, z, "#ffd9b0", 9.5, true, true); E.destello(a, y + .4, z, "#ff7a4d", 7, true, true); for (let i = 0; i < 16; i++) { const g = i / 16 * 6.283; E.salta(a + Math.cos(g) * 1.6, y + .9, z + Math.sin(g) * 1.6, i % 2 ? "#fff2d8" : "#ff8a5c", 2, 9, .09, { dir: [-Math.sin(g), .1, Math.cos(g)], abre: .15, g: 2, vida: .35 }); } return; }
    if (k === "impulso") { E.destello(a, y + .3, z, "#c9fffb", 3.4, true, true); E.salta(a, y + .3, z, "#dffcf8", 24, 4, mio ? .06 : .16, { g: -1, vida: .6, freno: 2, abre: 1 }); return; }
    if (mio && ["taladro", "muralla", "lluvia", "triple"].includes(k)) return; const an = ["bastion", "viento", "alivio", "aliento"].includes(k) ? 14 : 5; E.destello(a, y + .15, z, c, an, true, true); E.destello(a, y + .3, z, "#ffffff", an * .55, true, true); for (let i = 0; i < 14; i++) { const g = i / 14 * 6.283, r = (mio ? 2.6 : 1) + Math.random() * 1.4; E.salta(a + Math.cos(g) * r, y + .2, z + Math.sin(g) * r, i % 3 ? c : "#fff6d8", 2, 5, mio ? .07 : .11, { dir: [0, 1, 0], abre: .2, g: -1, vida: .8, freno: 1.5 }); }
  }
  function usa(n) {
    const j = x.yo(), c = claseDe(j); if (!j || j.mu) return; if (!c) return x.elegir(); const H = c.hab[n]; if (n && !mod(j, "esp")) return no(`Desbloquea ${H.n} en el árbol de tu clase.`); const q = queda(n); if (q > 150) return no(`${H.n}: faltan ${Math.ceil(q / 1000)} s`);
    const r = HAZ[H.k](); if (!r) return; usada[n] = x.ts() + enfria(j, n); efecto(H.k, ...v3(x.P()), true); x.op(["hb", n, ...r.a], { ya: true }).then(s => { if (s.error) { usada[n] = 0; x.avisaPoco(s.error); r.falla?.(); return; } usada[n] = 0; r.fin?.(s); }); r.tras?.(); x.hud();
  }
  // minerales vistos a traves de la roca
  const mena = new THREE.InstancedMesh(new THREE.BoxGeometry(.5, .5, .5), new THREE.MeshBasicMaterial({ transparent: true, opacity: .95, depthTest: false, depthWrite: false, fog: false, toneMapped: false }), 300), M4 = new THREE.Matrix4(), co = new THREE.Color(); mena.layers.set(1); mena.frustumCulled = false; mena.renderOrder = 9; mena.count = 1; mena.setMatrixAt(0, M4.makeScale(0, 0, 0)); mena.setColorAt(0, co); E.S.add(mena); const borde = new THREE.InstancedMesh(new THREE.BoxGeometry(.66, .66, .66), new THREE.MeshBasicMaterial({ color: "#10131d", transparent: true, opacity: .75, side: THREE.BackSide, depthTest: false, depthWrite: false, fog: false, toneMapped: false }), 300); borde.instanceMatrix = mena.instanceMatrix; borde.count = 1; borde.layers.set(1); borde.frustumCulled = false; borde.renderOrder = 8; E.S.add(borde); let tM = 0, tA = 0;
  const vuelta = a => { const q = (a - tV) / 420; return q < 0 || q > 1 ? 0 : (1 - (1 - q) ** 2) * 12.566; };
  function busca() { const p = v3(x.P()).map(Math.floor), T = x.M().T, l = []; for (let y = Math.max(1, p[1] - 11); y <= Math.min(T.H ?? 47, p[1] + 9); y++) for (let z = Math.max(0, p[2] - 12); z <= Math.min(T.D - 1, p[2] + 12); z++) for (let a = Math.max(0, p[0] - 12); a <= Math.min(T.W - 1, p[0] + 12); a++) { const c = MENA[E.lee(a + z * T.W + y * T.W * T.D)]; if (c) l.push([a, y, z, c]); } l.sort((a, b) => Math.hypot(a[0] - p[0], a[1] - p[1], a[2] - p[2]) - Math.hypot(b[0] - p[0], b[1] - p[1], b[2] - p[2])); borde.count = mena.count = Math.min(300, l.length); l.slice(0, 300).forEach(([a, y, z, c], i) => { mena.setMatrixAt(i, M4.makeTranslation(a + .5, y + .5, z + .5)); mena.setColorAt(i, co.set(c)); }); mena.instanceMatrix.needsUpdate = true; if (mena.instanceColor) mena.instanceColor.needsUpdate = true; }
  function paso(a, gente) {
    const j = x.yo(), t = x.ts(), ve = activo(j, "olfato", t); if (ve !== mena.visible && a > 4000) { borde.visible = mena.visible = ve; tM = 0; } if (ve) { mena.material.opacity = .8 + Math.sin(a / 220) * .2; if (a - tM > 600) { tM = a; busca(); } }
    if (a - tA < 90) return; tA = a; const pinta = (q, p, mio) => { for (const k in q.bf ?? {}) if (AURA[k] && q.bf[k] > t && k !== "impulso") { const g = Math.random() * 6.283, r = mio ? 1.5 : .6; E.salta(p.x + Math.cos(g) * r, p.y + .1 + Math.random() * .7, p.z + Math.sin(g) * r, AURA[k][0], 1, 1.6, mio ? .05 : .09, { dir: [0, 1, 0], abre: .15, g: -1.5, vida: .6 }); } }; pinta(j, x.P(), true); for (const [u, g] of gente) { const q = x.M().jugador(u); if (q && !q.mu) pinta(q, g); }
  }
  return { usa, estalla, vuelta, queda, efecto, paso, usada };
}
