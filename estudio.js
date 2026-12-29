import { SUCESOS } from "./sucesos.js"; import { estudio } from "./red.js";
const $ = i => document.getElementById(i), f = $("f"), g = $("g");
const pide = (u, d) => estudio(f.c.value, u, d);
const dice = t => { $("e").textContent = t; };
async function ver() { const o = await pide("ver", { dia: f.d.value }), x = o.expansion; $("s").hidden = false; $("r").textContent = o.resumen.join("\n"); $("h").textContent = o.historia.join("\n"); g.n.value = x.seguidores; g.p.value = x.por; $("x").textContent = `Hay ${x.barrios} barrios abiertos. El siguiente, al llegar a ${x.meta.toLocaleString("es-ES")}.`; }
f.onsubmit = async e => { e.preventDefault(); try { await ver(); dice(""); } catch (x) { $("s").hidden = true; dice(x.message); } };
g.onsubmit = async e => { e.preventDefault(); const seguidores = +g.n.value, por = +g.p.value, meta = Math.floor(seguidores / por); if (meta >= 20 && !confirm(`Con esos números el pueblo tendría ${meta} barrios extra, y no se pueden volver a tapar. ¿Seguro?`)) return; try { const o = await pide("seguidores", { seguidores, por }); await ver(); dice(o.log?.texto ?? "Guardado."); } catch (x) { dice(x.message); } };
document.querySelectorAll("[data-c]").forEach(b => b.onclick = async () => { await navigator.clipboard.writeText($(b.dataset.c).textContent); b.textContent = "Copiado"; setTimeout(() => { b.textContent = "Copiar"; }, 1500); });
for (const [k, t] of Object.entries({ meteorito: "Meteorito", ovni: "Ovni", donuts: "Donuts", fiesta: "Fiesta", apagon: "Apagón", familia: "Familia misteriosa", torre: "Torre misteriosa" })) { const b = document.createElement("button"); b.className = "b2"; b.textContent = t; b.onclick = async () => { try { const o = await pide("evento", { clase: k }); await ver(); dice(o.log.texto); } catch (x) { dice(x.message); } }; $("b").append(b); }

async function cambia(d) { const o = await pide(d.lio ? "lio" : "suceso", d); await ver(); return o; }
for (const [k, S] of Object.entries(SUCESOS)) { const b = document.createElement("button"); b.className = "b2"; b.textContent = S.nombre; b.onclick = async () => { if (!confirm(`¿Cambiar el evento de hoy por «${S.nombre}»? Se pierde lo que lleve la gente.`)) return; try { const o = await cambia({ clave: k }); dice(`Evento ${o.n}: ${S.nombre}.`); } catch (x) { dice(x.message); } }; $("ev").append(b); }
$("lio").onclick = async () => { try { const o = await cambia({ lio: true }); dice(o.log?.texto ?? "Este evento no hace nada por su cuenta, o ya ha terminado."); } catch (x) { dice(x.message); } };
$("m").onsubmit = async e => { e.preventDefault(); try { await pide("modera", { nombre: e.target.n.value }); e.target.reset(); await ver(); dice("Nombre quitado."); } catch (x) { dice(x.message); } };
