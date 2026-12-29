// Clases, habilidades y arbol. Lo usan el motor (para las cuentas) y los menus (para los textos).
import { nivelDe } from "./datos.js";
// e: lo que suma cada punto. t: el texto, donde {} es el valor que lleva acumulado
const n = (k, n, i, max, e, t) => ({ k, n, i, max, e, t });
const poder = (a, b, c, que) => ["Poder", [n("prisa", a, "ui_cron", 3, { prisa: .08 }, "Tus habilidades se recargan un {} antes"), n("esp", b[0], b[1], 1, { esp: 1 }, "Desbloquea tu especial"), n("poder", c, "ui_clase", 3, { poder: .15 }, que)]];
export const CLASES = [
  { k: "guerrero", n: "Guerrero", c: "#e5402f", lema: "Va delante. Pega fuerte y aguanta.", rasgo: { melee: .1 }, dice: "Pegas un 10 % más fuerte cuerpo a cuerpo.",
    hab: [{ k: "torbellino", n: "Torbellino", cd: 14, t: "Giras con el arma y golpeas a todo lo que tengas alrededor." }, { k: "furia", n: "Furia", cd: 90, t: "Durante 10 segundos pegas un 40 % más y recibes un 30 % menos de daño." }],
    ramas: [["Fuerza", [n("filo", "Filo", "espada_hierro", 3, { melee: .06 }, "Pegas un {} más fuerte cuerpo a cuerpo"), n("vigor", "Vigor", "ui_vida", 3, { vida: 10 }, "Tienes {} más de vida"), n("sed", "Sed de batalla", "espada_diamante", 1, { sed: 12 }, "Cada vez que vences a alguien recuperas {} de vida")]],
      ["Aguante", [n("piel", "Piel dura", "hierro_arm", 3, { arm: .04 }, "Recibes un {} menos de daño"), n("temple", "Buen temple", "lingote_hierro", 3, { dura: .15 }, "Un {} de los golpes no gasta tus herramientas"), n("muro", "Rompelíneas", "pinchos", 1, { muro: .4 }, "Guardias, ballestas y pinchos te hacen un {} menos de daño")]],
      poder("Entrenamiento", ["Furia", "ui_furia"], "Ira", "Torbellino pega un {} más y Furia dura un {} más")] },
  { k: "arquero", n: "Arquero", c: "#4fae3a", lema: "Ataca de lejos y no se deja coger.", rasgo: { arco: .1 }, dice: "Tus flechas hacen un 10 % más de daño.",
    hab: [{ k: "triple", n: "Triple flecha", cd: 12, t: "Disparas tres flechas a la vez, sin gastar ninguna. Necesitas un arco en la mano." }, { k: "lluvia", n: "Lluvia de flechas", cd: 75, t: "Caen flechas sobre el sitio al que apuntas y hieren a todos los que estén allí. Necesitas un arco." }],
    ramas: [["Puntería", [n("punta", "Puntas afiladas", "flecha", 3, { arco: .07 }, "Tus flechas hacen un {} más de daño"), n("cuerda", "Cuerda ligera", "arco", 3, { ritmo: .1 }, "Tensas y disparas un {} más rápido"), n("certero", "Tiro certero", "ui_triple", 1, { certero: .3 }, "A más de 12 bloques haces un {} más de daño")]],
      ["Ligereza", [n("pies", "Pies ligeros", "cuero_arm", 3, { vel: .03 }, "Andas y corres un {} más rápido"), n("aljaba", "Aljaba", "cuero", 3, { flecha: .12 }, "Un {} de los disparos no gasta flecha"), n("gato", "Como un gato", "lana", 1, { caida: .6 }, "Las caídas te hacen un {} menos de daño")]],
      poder("Pulso firme", ["Lluvia de flechas", "ui_lluvia"], "Ojo de halcón", "Tus habilidades hacen un {} más de daño")] },
  { k: "minero", n: "Minero", c: "#e8a21c", lema: "Baja más hondo y sube con más.", rasgo: { pico: .15 }, dice: "Picas y talas un 15 % más rápido.",
    hab: [{ k: "taladro", n: "Taladro", cd: 12, t: "Rompes de golpe un hueco de 3 por 3 delante de ti. Necesitas un pico en la mano." }, { k: "olfato", n: "Olfato de minero", cd: 90, t: "Durante 15 segundos ves los minerales a través de la roca y picas un 50 % más rápido." }],
    ramas: [["Brazo", [n("brazo", "Brazo fuerte", "pico_hierro", 3, { pico: .1 }, "Picas y talas un {} más rápido"), n("veta", "Veta rica", "diamante", 3, { doble: .08 }, "Un {} de los minerales sale doble"), n("filon", "Gran filón", "oro", 1, { doble: .16 }, "Otro {} de los minerales sale doble")]],
      ["Oficio", [n("cuidado", "Herramientas cuidadas", "pico_diamante", 3, { dura: .15 }, "Un {} de los golpes no gasta tus herramientas"), n("fundir", "Maestro del horno", "horno", 3, { fundir: .1 }, "Sacas un {} más de todo lo que haces en el horno"), n("bolsa", "Bolsa cosida", "ui_inv", 1, { bolsa: .5 }, "Si caes pierdes un {} menos de materiales")]],
      poder("Ritmo de pico", ["Olfato de minero", "ui_olfato"], "Dinamita", "Taladro llega más hondo y Olfato dura un {} más")] },
  { k: "constructor", n: "Constructor", c: "#3f86f5", lema: "Levanta ciudades y las defiende.", rasgo: { ahorro: .08 }, dice: "Un 8 % de los bloques que pones no se gasta.",
    hab: [{ k: "muralla", n: "Muralla", cd: 20, t: "Levantas un muro de 5 de ancho y 3 de alto con el bloque que lleves en la mano." }, { k: "bastion", n: "Bastión", cd: 110, t: "Tú y tu gente cercana recibís un 35 % menos de daño durante 15 segundos." }],
    ramas: [["Obra", [n("ahorro", "Buen ojo", "ladrillo", 3, { ahorro: .06 }, "Otro {} de los bloques que pones no se gasta"), n("taller", "Taller", "mesa", 3, { taller: .1 }, "Sacas un {} más de bloques de ciudad, tejados y muebles"), n("urbe", "Urbanista", "labrada", 1, { aporte: .25 }, "Lo que aportas a las ciudades cuenta un {} más")]],
      ["Defensa", [n("recio", "Recio", "ui_vida", 3, { vida: 8 }, "Tienes {} más de vida"), n("manos", "Manos de obra", "pala_hierro", 3, { pico: .08 }, "Picas y talas un {} más rápido"), n("hogar", "En casa mando yo", "puerta", 1, { hogar: .15 }, "En las zonas de tu bando recibes un {} menos de daño")]],
      poder("Cuadrilla", ["Bastión", "ui_bastion"], "Planos", "Muralla sube un bloque más por punto y Bastión dura un {} más")] },
  { k: "explorador", n: "Explorador", c: "#2fa8a6", lema: "Llega antes que nadie a todas partes.", rasgo: { vel: .05 }, dice: "Andas y corres un 5 % más rápido.",
    hab: [{ k: "impulso", n: "Impulso", cd: 8, t: "Sales disparado hacia donde miras. La siguiente caída no te hace daño." }, { k: "viento", n: "Viento a favor", cd: 90, t: "Tú y tu gente cercana corréis un 30 % más durante 15 segundos." }],
    ramas: [["Piernas", [n("piernas", "Piernas de acero", "camino", 3, { vel: .04 }, "Andas y corres un {} más rápido"), n("caer", "Saber caer", "paja", 3, { caida: .2 }, "Las caídas te hacen un {} menos de daño"), n("salto", "Doble salto", "ala", 1, { salto: 1 }, "Puedes saltar otra vez en el aire")]],
      ["Supervivencia", [n("botin", "Buscavidas", "cofre", 3, { botin: .1 }, "Un {} de los monstruos suelta el doble"), n("racion", "Buenas raciones", "asado", 3, { comer: .15 }, "La comida te cura un {} más"), n("rutas", "Rutas conocidas", "ui_mapa", 1, { rutas: 1 }, "Puedes viajar por el mapa cada 5 segundos en vez de cada 20")]],
      poder("Aliento largo", ["Viento a favor", "ui_viento"], "Ráfaga", "Impulso llega más lejos y Viento dura un {} más")] },
  { k: "curandero", n: "Curandero", c: "#d8559a", lema: "Con alguien así cerca, nadie cae.", rasgo: { regen: .25 }, dice: "Recuperas vida un 25 % más rápido.",
    hab: [{ k: "alivio", n: "Alivio", cd: 18, t: "Te curas 30 de vida y también a tu gente cercana." }, { k: "aliento", n: "Segundo aliento", cd: 120, t: "Levantas a tu gente caída cerca de ti y curas 50 a todos." }],
    ramas: [["Vida", [n("corazon", "Corazón sano", "ui_vida", 3, { vida: 8 }, "Tienes {} más de vida"), n("regen", "Reposo", "cama", 3, { regen: .2 }, "Recuperas vida un {} más rápido"), n("manto", "Manto protector", "ui_bastion", 1, { manto: 1 }, "Tus curas dan 6 segundos de protección: un 35 % menos de daño")]],
      ["Hierbas", [n("cocina", "Cocina casera", "pan", 3, { comer: .2 }, "La comida te cura un {} más"), n("huerto", "Buena mano", "espiga", 3, { campo: .15 }, "Un {} de los árboles y cosechas da el doble"), n("festin", "Festín", "manzana", 1, { festin: .5 }, "Cuando comes, tu gente cercana recibe un {} de esa cura")]],
      poder("Manos rápidas", ["Segundo aliento", "ui_aliento"], "Bendición", "Tus habilidades curan un {} más")] },
];
export const CLASE_COSTE = 100, OLVIDA_COSTE = 50, RADIO = 14, LI_MS = 5000;
for (const c of CLASES) c.nodos = c.ramas.flatMap(r => r[1]);
export const claseDe = j => j?.k === undefined ? null : CLASES[j.k] ?? null;
// lo que suma en total la clase y el arbol de alguien en una cosa
export const mod = (j, e) => { const c = claseDe(j); if (!c) return 0; let v = c.rasgo[e] ?? 0; for (let i = 0; i < 9; i++) { const q = j.sk[i]; if (q) v += (c.nodos[i].e[e] ?? 0) * q; } return v; };
export const puntos = j => nivelDe(j.xp) - (j.sk ?? []).reduce((a, b) => a + b, 0);
// cada mejora pide dos puntos en la de encima, o tenerla entera si solo tiene uno
export const falta = (j, i) => { if (i % 3 === 0) return 0; const a = claseDe(j).nodos[i - 1], p = Math.min(2, a.max); return Math.max(0, p - j.sk[i - 1]); };
export const enfria = (j, i) => Math.round(claseDe(j).hab[i].cd * 1000 * (1 - mod(j, "prisa")));
export const espera = (j, i, ts) => Math.max(0, (j.e?.[i] ?? 0) + enfria(j, i) - ts);
export const activo = (j, k, ts) => (j.bf?.[k] ?? 0) > ts;
export const veloz = (j, ts) => 1 + mod(j, "vel") + (activo(j, "viento", ts) ? .3 : 0);
const pc = v => v < 1 ? `${Math.round(v * 100)} %` : String(v);
export const dice = (x, q) => { const [, v] = Object.entries(x.e)[0]; return x.t.replaceAll("{}", pc(Math.round(v * q * 100) / 100)); };
