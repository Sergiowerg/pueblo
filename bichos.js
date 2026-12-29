// Los monstruos y lo que deja cada evento. Todo con cajas, mirando hacia +z.
import * as THREE from "three"; import { Bloques, pixela } from "./modelos.js";
const M = pixela(new THREE.MeshLambertMaterial({ vertexColors: true })), pieza = (b, padre, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(b.geo(), M); o.castShadow = o.receiveShadow = true; o.position.set(x, y, z); padre.add(o); return o; };
const S = Math.sin;
const BICHOS = {
  // boca: de 0 (cerrada) a 1 (abierta del todo)
  tragon(g) {
    const m = "#8b3fd6", o = "#6d2bb0", cuerpo = new THREE.Group(); g.add(cuerpo);
    pieza(new Bloques().caja(5.4, 3, 4.6, 0, 1, 0, m).caja(4.6, .6, 4, 0, .5, 0, o).caja(4.6, .3, 3.8, 0, 4, .1, "#4a0f2c").caja(1.9, .3, 3.6, 0, 4.25, .7, "#ff6f8f").caja(3.4, 2, .3, 0, 1.4, 2.3, "#c79bf2")
      .caja(.7, .8, .5, -2, 4, 2, "#fff").caja(.7, .8, .5, 2, 4, 2, "#fff").caja(.6, .6, .5, -.7, 4, 2, "#fff").caja(.6, .6, .5, .7, 4, 2, "#fff").caja(.8, .5, .8, -2.75, 2.5, -.6, "#5fe08a").caja(.7, .7, .7, 2.6, 1.6, -1, "#5fe08a").caja(1, .4, .8, 1.2, 3.2, -2.1, "#5fe08a"), cuerpo);
    const cab = new THREE.Group(); cab.position.set(0, 4.3, -2); cuerpo.add(cab);
    pieza(new Bloques().caja(5.4, 2.6, 4.6, 0, 0, 2, m).caja(4.4, .7, 3.6, 0, 2.6, 1.9, m).caja(.8, 1.5, .8, -1.9, 2.8, 1.4, "#ffc928").caja(.5, .7, .5, -2.1, 4.2, 1.4, "#ffe9a0").caja(.8, 1.5, .8, 1.9, 2.8, 1.4, "#ffc928").caja(.5, .7, .5, 2.1, 4.2, 1.4, "#ffe9a0")
      .caja(.7, .8, .5, -1.3, -.75, 4, "#fff").caja(.7, .8, .5, 0, -.75, 4, "#fff").caja(.7, .8, .5, 1.3, -.75, 4, "#fff").caja(2.5, 2.1, .5, 0, .5, 4.4, "#fff"), cab);
    pieza(new Bloques().caja(5.38, .06, 4.58, 0, 0, 2, "#4a0f2c"), cab, 0, .04).rotation.z = Math.PI;   // paladar: las cajas no tienen cara de abajo
    const iris = pieza(new Bloques().caja(1.1, 1.3, .2, 0, 0, 0, "#23263a").caja(.35, .4, .25, .25, .75, 0, "#fff"), cab, 0, .85, 4.7), parp = pieza(new Bloques().caja(2.6, 1, .6, 0, 0, 0, o), cab, 0, 1.75, 4.45);
    const pies = [-1, 1].map(s => pieza(new Bloques().caja(1.5, .9, 2, 0, 0, .4, o).caja(.35, .3, .3, -.4, 0, 1.5, "#fff").caja(.35, .3, .3, .4, 0, 1.5, "#fff"), g, s * 1.5)), brazos = [-1, 1].map(s => { const h = new THREE.Group(); h.position.set(s * 2.9, 3.4, .4); cuerpo.add(h); pieza(new Bloques().caja(.8, 2, .9, 0, -2, 0, m).caja(1, .6, 1.1, 0, -2.5, 0, o), h); return h; });
    return { alto: 8, anima(t, o = {}) { const a = o.boca ?? .12 + .1 * S(t * 2), p = o.quieto ? 0 : S(t * 5); cab.rotation.x = -a * .95; cuerpo.position.y = Math.abs(p) * .18; cuerpo.rotation.z = p * .04; pies.forEach((q, i) => { q.position.z = (i ? 1 : -1) * p * .5; q.position.y = Math.max(0, (i ? 1 : -1) * S(t * 5 + 1.5)) * .35 * (o.quieto ? 0 : 1); }); brazos.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * (.25 + a * 1.5); b.rotation.x = p * (i ? .4 : -.4); }); iris.position.x = o.mira ?? S(t * .7) * .4; parp.visible = t % 3.7 < .16 || !!o.ciego; } };
  },
  gusano(g) {
    const n = 9, seg = Array.from({ length: n }, (_, i) => { const r = 3.2 - Math.abs(i - 3) * .12, b = new Bloques().caja(r, r, 1.9, 0, -r / 2, 0, i % 2 ? "#e0709a" : "#f08fb4").caja(r * .7, .3, 1.5, 0, -r / 2 - .1, 0, "#ffd0de"); if (!i) { b.caja(2.6, 2.6, .3, 0, -1.3, .95, "#4a0f2c"); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; b.caja(.45, .45, .6, Math.cos(a) * 1.15, S(a) * 1.15 - .2, 1.2, "#fff"); } } return pieza(b, g); });
    pieza(new Bloques().tubo(3, 2, .7, 0, -.1, 5.4, "#7a4a2b", 9).tubo(3, 2, .7, 0, -.1, -5.4, "#7a4a2b", 9), g);
    return { alto: 7, anima(t) { seg.forEach((s, i) => { const a = .55 + i * .33 + .22 * S(t * 1.6), y = S(a) * 6.3; s.position.set(S(t * 2 - i * .5) * .35, y - .8, Math.cos(a) * 6); s.rotation.x = -(a - 1.571) - (i ? 0 : .5); }); } };
  },
  dragon(g) {
    const r = "#e8403a", c = new THREE.Group(); g.add(c); g.userData.vuela = 13;
    pieza(new Bloques().caja(2.6, 2.4, 5, 0, -1.2, 0, r).caja(1.8, .3, 4.6, 0, -1.4, 0, "#ffc928").caja(.5, .8, .6, 0, 1.2, 1.5, "#ffc928").caja(.5, .8, .6, 0, 1.2, 0, "#ffc928").caja(.5, .8, .6, 0, 1.2, -1.5, "#ffc928").caja(.7, 1.2, .7, -1, -2.2, 1.4, "#b82c2c").caja(.7, 1.2, .7, 1, -2.2, 1.4, "#b82c2c").caja(.7, 1.2, .7, -1, -2.2, -1.6, "#b82c2c").caja(.7, 1.2, .7, 1, -2.2, -1.6, "#b82c2c"), c);
    const cu = pieza(new Bloques().caja(1.3, 1.3, 1.6, 0, .3, 3, r).caja(1.2, 1.2, 1.4, 0, 1.2, 4, r).caja(2.2, 1.7, 2.2, 0, 2, 5, r).caja(1.7, .8, 1.6, 0, 2, 6.6, r).caja(1.5, .3, 1.5, 0, 1.6, 6.5, "#b82c2c").caja(.5, .6, .2, -.65, 2.9, 6.12, "#fff").caja(.5, .6, .2, .65, 2.9, 6.12, "#fff").caja(.22, .4, .22, -.55, 2.95, 6.18, "#111").caja(.22, .4, .22, .55, 2.95, 6.18, "#111").caja(.4, 1.1, .4, -.8, 3.6, 4.4, "#ffc928").caja(.4, 1.1, .4, .8, 3.6, 4.4, "#ffc928"), c);
    const alas = [-1, 1].map(s => { const h = new THREE.Group(); h.position.set(s * 1.2, .9, .4); c.add(h); pieza(new Bloques().caja(5.5, .25, 3.4, s * 2.9, 0, -.3, "#ff8a1f").caja(5.8, .4, .45, s * 2.9, 0, 1.5, "#b82c2c").caja(2, .22, 2, s * 6.4, 0, 0, "#ff8a1f"), h); return h; });
    const cola = [0, 1, 2, 3].map(i => pieza(new Bloques().caja(1.5 - i * .3, 1.4 - i * .3, 1.6, 0, -.6, 0, i === 3 ? "#ffc928" : r), c, 0, 0, -3 - i * 1.4)); const f = new THREE.Mesh(new THREE.ConeGeometry(1.2, 5, 7), new THREE.MeshBasicMaterial({ color: "#ff9a2a" })); f.rotation.x = -1.571; f.position.set(0, 2.1, 10); cu.add(f);
    return { alto: 6, anima(t, o = {}) { alas.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * (.15 + S(t * 5) * .55)); c.position.y = S(t * 5 + 1) * .4; cola.forEach((q, i) => q.position.x = S(t * 2.4 - i * .7) * .35 * i); cu.rotation.x = .12 + S(t * 1.5) * .06; f.visible = !!o.fuego || t % 5 < .9; f.scale.setScalar(.8 + S(t * 40) * .15); } };
  },
  robot(g) {
    const a = "#8a99b3", b = "#5f6d86", c = new THREE.Group(); g.add(c);
    pieza(new Bloques().caja(4.4, 3.8, 3, 0, 2.6, 0, a).caja(2.6, 1.7, .2, 0, 3.6, 1.55, "#23263a").caja(.5, .5, .25, -.7, 4.2, 1.6, "#ff4d5e").caja(.5, .5, .25, 0, 4.2, 1.6, "#ffc928").caja(.5, .5, .25, .7, 4.2, 1.6, "#35b86b").caja(3, .5, 2, 0, 2.2, 0, b), c);
    const h = pieza(new Bloques().caja(3, 2.2, 2.6, 0, 0, 0, a).caja(2.4, .9, .3, 0, .8, 1.3, "#23263a").caja(.6, .5, .35, -.6, 1, 1.35, "#ff3344").caja(.6, .5, .35, .6, 1, 1.35, "#ff3344").caja(.2, 1.2, .2, 0, 2.2, 0, b).caja(.5, .5, .5, 0, 3.3, 0, "#ff3344").caja(1.6, .2, .3, 0, .3, 1.3, b), c, 0, 6.5);
    const br = [-1, 1].map(s => { const q = new THREE.Group(); q.position.set(s * 2.7, 6, 0); c.add(q); pieza(new Bloques().caja(1, 2.8, 1.1, 0, -2.8, 0, b).caja(1.3, .9, 1.4, 0, -3.6, 0, "#ffc928"), q); return q; }), pi = [-1, 1].map(s => pieza(new Bloques().caja(1.3, 2.4, 1.5, 0, 0, 0, b).caja(1.6, .6, 2.2, 0, 0, .2, a), g, s * 1.1));
    return { alto: 10, anima(t) { const p = S(t * 4); h.rotation.y = S(t * .9) * .5; br.forEach((q, i) => q.rotation.x = (i ? p : -p) * .5); pi.forEach((q, i) => { q.position.z = (i ? -p : p) * .6; q.position.y = Math.max(0, i ? S(t * 4 + 1.5) : -S(t * 4 + 1.5)) * .5; }); c.position.y = Math.abs(p) * .15; } };
  },
};
export const hayBicho = k => Object.hasOwn(BICHOS, k);
export function bicho(clave) { const g = new THREE.Group(), r = BICHOS[clave](g); r.g = g; r.quita = () => g.traverse(o => o.geometry?.dispose()); r.anima(0); return r; }

// Estatuas que quedan en el pueblo. `estilo` es el evento que se gano, o "huella" si se perdio.
const T = "#cfd3da";
const minis = {
  huella: b => { b.caja(3.6, .1, 3.6, 0, 0, 0, "#7a5a3c").caja(2.4, .08, 2, 0, .08, -.3, "#4a3524"); for (const x of [-.9, 0, .9]) b.caja(.6, .08, .9, x, .08, 1.2, "#4a3524"); },
  tragon: b => b.caja(1.8, 1, 1.5, 0, 1.2, 0, "#8b3fd6").caja(1.6, .3, 1.3, 0, 2.2, 0, "#4a0f2c").caja(1.8, 1, 1.5, 0, 2.5, -.1, "#8b3fd6").caja(.8, .7, .2, 0, 2.65, .7, "#fff").caja(.35, .4, .1, 0, 2.8, .82, "#23263a").caja(.25, .5, .25, -.6, 3.5, 0, "#ffc928").caja(.25, .5, .25, .6, 3.5, 0, "#ffc928").caja(.25, .25, .15, -.5, 2.2, .7, "#fff").caja(.25, .25, .15, .5, 2.2, .7, "#fff"),
  fuerza: b => b.caja(.8, 1.4, .8, 0, 1.2, 0, "#f2b98c").caja(1.4, 1.2, 1.2, 0, 2.6, 0, "#f2b98c").caja(1.5, .15, .3, 0, 3.2, .62, "#d99a6c").caja(.4, .8, .3, .5, 2.7, .7, "#ffcfa3").caja(1, .3, 1, 0, 1.7, 0, "#ff7a1a"),
  nevada: b => b.caja(1.5, 1.2, 1.5, 0, 1.2, 0, "#fff").caja(1.1, .9, 1.1, 0, 2.4, 0, "#fff").caja(.8, .7, .8, 0, 3.3, 0, "#fff").caja(.15, .15, .5, 0, 3.55, .6, "#ff8a1f").caja(.12, .12, .05, -.2, 3.75, .42, "#111").caja(.12, .12, .05, .2, 3.75, .42, "#111").caja(1, .25, 1, 0, 3.15, 0, "#ff4d5e").caja(.7, .5, .7, 0, 4, 0, "#23263a"),
  gusano: b => { for (let i = 0; i < 6; i++) { const a = .3 + i * .5; b.caja(.9, .9, .9, 0, .9 + S(a) * 1.7, Math.cos(a) * 1.2, i % 2 ? "#e0709a" : "#f08fb4"); } },
  crecer: b => b.caja(.5, 1.6, .5, 0, 1.2, 0, "#2f9e3f").caja(1.6, .5, .6, .6, 2, 0, "#45b850").caja(1.6, .5, .6, -.6, 2.6, 0, "#45b850").caja(1.4, 1.2, 1.4, 0, 3, 0, "#5fe08a"),
  gravedad: b => b.caja(1.6, .7, 1.6, 0, 2.6, 0, "#7a5a3c").caja(1.8, .3, 1.8, 0, 3.3, 0, "#6acb52").caja(.7, .6, .7, 0, 3.6, 0, "#ffd98a").tejado(.9, .5, .9, 0, 4.2, 0, "#d9702a").caja(.08, 1.4, .08, 0, 1.2, 0, "#fff"),
  dragon: b => b.caja(1.6, 1, 2.2, 0, 1.2, -.2, "#e8403a").caja(1, 1, 1, 0, 2, 1, "#e8403a").caja(.8, .5, .7, 0, 2, 1.7, "#e8403a").caja(1.4, .12, 1, -1.3, 2.2, -.2, "#ff8a1f").caja(1.4, .12, 1, 1.3, 2.2, -.2, "#ff8a1f").caja(.25, .5, .25, -.3, 3, .8, "#ffc928").caja(.25, .5, .25, .3, 3, .8, "#ffc928"),
  oro: b => b.caja(1.8, .6, 1, 0, 1.2, .4, "#ffc41f").caja(1.6, .6, .9, 0, 1.2, -.6, "#e0a512").caja(1.4, .6, .9, 0, 1.8, 0, "#ffd95a").caja(.8, .6, .8, 0, 2.4, 0, "#ffc41f"),
  lava: b => b.tubo(1.5, .7, 2, 0, 1.2, 0, "#5a3a30", 8).tubo(.7, .5, .2, 0, 3.2, 0, "#ff5a1f", 8).caja(.3, 1.4, .3, .8, 1.6, .7, "#ff8a1f").caja(.3, 1, .3, -.7, 2, .8, "#ff5a1f"),
  robot: b => b.caja(1.5, 1.4, 1, 0, 1.2, 0, "#8a99b3").caja(1.1, .9, .9, 0, 2.7, 0, "#8a99b3").caja(.9, .35, .1, 0, 3, .46, "#23263a").caja(.2, .2, .1, -.2, 3.05, .5, "#ff3344").caja(.2, .2, .1, .2, 3.05, .5, "#ff3344").caja(.1, .6, .1, 0, 3.6, 0, "#5f6d86"),
  clonar: b => { for (const x of [-.6, .6]) b.caja(.7, .9, .5, x, 1.9, 0, "#1fa9c9").caja(.55, .55, .5, x, 2.8, 0, "#f2b98c").caja(.6, .7, .4, x, 1.2, 0, "#2f5bd0").caja(.6, .2, .55, x, 3.3, 0, "#5a2e14"); },
  portal: b => { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; b.caja(.45, .45, .45, Math.cos(a) * 1.2, 2.6 + S(a) * 1.2, 0, i % 2 ? "#c03fe0" : "#7a2bd0"); } b.caja(1.6, 1.6, .1, 0, 2, 0, "#2b0f4a"); },
};
export function recuerdoGeo(estilo) { const b = new Bloques(); if (estilo !== "huella") b.caja(3.7, .14, 3.7, 0, 0, 0, "#e9dcc3").caja(2.6, .8, 2.6, 0, .14, 0, T).caja(2.2, .28, 2.2, 0, .94, 0, "#b3b9c6").caja(1.6, .35, .1, 0, .35, 1.32, "#ffc41f"); (minis[estilo] ?? minis.huella)(b); return b.geo(); }
