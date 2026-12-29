// Como se mueven guardias y criaturas: cada una tiene su sitio, su velocidad y su propia decision. Nada salta de un punto a otro.
const gira = d => Math.atan2(Math.sin(d), Math.cos(d)), lim = (v, a, b) => Math.max(a, Math.min(b, v)), hip = (a, b) => Math.sqrt(a * a + b * b);
// o: { hx, hz: su casa, correa, vel, paseo, alcance, vista, hostil, obj: { x, y, z } o null, sigue, posta, pesa }
// hechos: { avisa(e), pega(e), tira(e) }. suelo(x, z, y): altura donde se pisa
export function piensa(e, o, dt, suelo, hechos) {
  const p = e.pos ??= { x: o.hx, z: o.hz, y: suelo(o.hx, o.hz, 60), vx: 0, vz: 0, vy: 0, kx: 0, kz: 0, giro: o.giro ?? Math.random() * 6.28, modo: "pasea", t: 0, dx: o.hx, dz: o.hz, para: 1 + Math.random() * 3, prep: 0, cad: .4, atur: 0, enojo: 0, huye: 0, cab: 0, f: Math.random() * 9 };
  for (const k of ["cad", "atur", "enojo", "huye", "para"]) if (p[k] > 0) p[k] -= dt;
  const q = o.obj, ax = q ? q.x - p.x : 0, az = q ? q.z - p.z : 0, l = q ? hip(ax, az) || .01 : 99, lh = q ? hip(q.x - o.hx, q.z - o.hz) : 99, ve = q && l < o.vista + (p.enojo > 0 ? 6 : 0) && Math.abs(q.y - p.y) < 5, casa = hip(p.x - o.hx, p.z - o.hz); let wx = 0, wz = 0, mira = null;
  const va = (x, z, v) => { const d = hip(x, z) || 1; wx = x / d * v; wz = z / d * v; };
  if (p.huye > 0 && q) { p.modo = "huye"; va(casa > o.correa ? o.hx - p.x : -ax + Math.sin(p.f + p.huye * 3) * l * .5, casa > o.correa ? o.hz - p.z : -az + Math.cos(p.f + p.huye * 2) * l * .5, o.vel * 1.15); }
  else if (o.hostil && ve && lh < o.correa + o.alcance + 1) {
    mira = Math.atan2(ax, az); if (p.modo !== "alerta" && p.modo !== "caza") { p.modo = p.enojo > 0 ? "caza" : "alerta"; p.t = .5; if (p.modo === "alerta") hechos.avisa(e); }
    if (p.modo === "alerta") { if ((p.t -= dt) <= 0) p.modo = "caza"; }
    else if (p.prep > 0) { p.prep -= dt; if (p.prep <= 0) { p.cad = o.cada; e.golpe = 1; if (o.tiro) hechos.tira(e); else if (l < o.alcance + .7) hechos.pega(e); } }
    else if (l > o.alcance) { const w = l > 4 ? Math.sin(p.f + performance.now() / 700) * .4 : 0; if (casa < o.correa || hip(p.x + ax / l - o.hx, p.z + az / l - o.hz) < casa) va(ax + az * w, az - ax * w, o.vel); }
    else if (p.cad <= 0) p.prep = o.carga; else if (l < o.alcance * .55) va(-ax, -az, o.vel * .4); else va(-az * Math.sin(p.f), ax * Math.sin(p.f), o.vel * .22);
  } else {
    p.prep = 0; if (p.modo === "caza" || p.modo === "alerta" || p.modo === "huye") { p.modo = "pasea"; p.dx = o.hx; p.dz = o.hz; p.para = .8; }
    if (o.sigue && ve) { mira = Math.atan2(ax, az); if (l > 2.3 && casa < o.correa + 4) va(ax, az, o.vel * .75); }
    else if (p.para > 0) { if (ve && l < 7) mira = Math.atan2(ax, az); }
    else if (hip(p.dx - p.x, p.dz - p.z) > .4) { va(p.dx - p.x, p.dz - p.z, casa > o.correa ? o.vel : o.paseo); if ((p.t += dt) > 9) p.dx = p.x; }
    else if (o.posta) { p.para = .5; mira = ve ? Math.atan2(ax, az) : o.giro; if (casa > .5) { p.dx = o.hx; p.dz = o.hz; p.para = 0; } }
    else { const a = Math.random() * 6.28, r = 2 + Math.random() * 5; p.dx = o.hx + Math.cos(a) * r; p.dz = o.hz + Math.sin(a) * r; p.para = 1 + Math.random() * 3.5; p.t = 0; }
    if (o.posta && mira === null && p.para > 0) mira = o.giro;
  }
  if (p.atur > 0) wx = wz = 0; const k = 1 - Math.exp(-dt * 7), fr = Math.exp(-dt * 5.5); p.vx += (wx - p.vx) * k; p.vz += (wz - p.vz) * k; p.kx *= fr; p.kz *= fr;
  if (l < .95 && q) { p.x -= ax / l * (.95 - l) * Math.min(1, dt * 12); p.z -= az / l * (.95 - l) * Math.min(1, dt * 12); }
  const x0 = p.x, z0 = p.z; for (const [c, v, w] of [["x", "vx", "kx"], ["z", "vz", "kz"]]) { const n = p[c] + (p[v] + p[w]) * dt, g = c === "x" ? suelo(n, p.z, p.y) : suelo(p.x, n, p.y); if (g - p.y > 1.15) { p[v] = 0; p[w] *= -.3; if (p.modo === "pasea") { p.dx = p.x; p.dz = p.z; } } else p[c] = n; }
  const g = suelo(p.x, p.z, p.y); if (p.y < g) { p.y = Math.min(g, p.y + dt * 8); p.vy = Math.max(0, p.vy); } else if (p.y > g || p.vy > 0) { p.vy -= 24 * dt; p.y = Math.max(g, p.y + p.vy * dt); if (p.y === g) p.vy = 0; }
  const and = hip(p.x - x0, p.z - z0) / Math.max(dt, .001); e.vel += (Math.min(9, and) - e.vel) * Math.min(1, dt * 10); if (mira === null && hip(p.vx, p.vz) > .25) mira = Math.atan2(p.vx, p.vz); if (mira !== null && p.atur <= 0) p.giro += gira(mira - p.giro) * Math.min(1, dt * 7);
  p.cab += ((ve ? lim(gira(Math.atan2(ax, az) - p.giro), -1.1, 1.1) : 0) - p.cab) * Math.min(1, dt * 8); p.incl = (p.incl ?? 0) + ((p.atur > 0 ? -.32 : p.prep > 0 ? -.24 : p.modo === "caza" ? .1 : 0) - (p.incl ?? 0)) * Math.min(1, dt * 14);
}
// empujon al recibir un golpe: sale hacia atras con un saltito y tarda un momento en recuperarse
export function encaja(e, x, z, f, manso) { const p = e.pos; if (!p) return; const a = p.x - x, b = p.z - z, l = hip(a, b) || 1; p.kx = a / l * f; p.kz = b / l * f; if (f > 2) p.vy = 3.6; p.atur = f > 2 ? .26 : .08; p.prep = 0; p.cad = Math.max(p.cad, .35); if (manso) p.huye = 4; else p.enojo = 9; }
