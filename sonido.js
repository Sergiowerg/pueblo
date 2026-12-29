// Sonidos hechos aqui mismo, sin archivos. Se pueden quitar con el boton del altavoz.
let A = null, G = null, callado = false; try { callado = localStorage.getItem("callado") === "1"; } catch {}
const listo = () => { if (callado) return false; if (!A) { A = new AudioContext(); G = A.createGain(); G.gain.value = .32; G.connect(A.destination); } if (A.state === "suspended") A.resume().catch(() => {}); return true; };
const nota = (f, f2, d, tipo = "square", v = .3, en = 0) => { const t = A.currentTime + en, o = A.createOscillator(), g = A.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(G); o.start(t); o.stop(t + d + .02); };
let R = null; const ruido = (d, corte, v = .5, en = 0) => { if (!R) { R = A.createBuffer(1, A.sampleRate, A.sampleRate); const x = R.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const t = A.currentTime + en, s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); s.buffer = R; f.type = "lowpass"; f.frequency.value = corte * (.85 + Math.random() * .3); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f).connect(g).connect(G); s.start(t, Math.random() * .5, d + .05); };
const S = {
  clic: () => nota(620, 420, .05, "square", .12), paso: () => ruido(.07, 520, .22), salto: () => nota(240, 520, .13, "square", .14),
  pon: () => { ruido(.12, 900, .7); nota(150, 90, .12, "triangle", .6); }, rompe: () => { for (let i = 0; i < 5; i++) ruido(.13, 700 - i * 60, .6, i * .055); nota(120, 45, .3, "triangle", .7); },
  bien: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, f, .16, "square", .13, i * .07)), mal: () => { nota(190, 120, .16, "square", .16); nota(150, 90, .2, "square", .16, .1); }, hola: () => { nota(660, 880, .09, "square", .13); nota(880, 1180, .12, "square", .13, .09); }, agua: () => { ruido(1.3, 1500, .5); nota(420, 70, 1.2, "sine", .4); },
};
export const suena = n => { if (S[n] && listo()) S[n](); };
export const mudo = v => { if (v !== undefined) { callado = v; try { localStorage.setItem("callado", v ? "1" : "0"); } catch {} } return callado; };
