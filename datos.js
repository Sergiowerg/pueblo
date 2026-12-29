// Todos los numeros del juego. Los usan el motor, el mundo y los menus.
export const BANDOS = [
  { n: "Rojo", reino: "Reino de Brasa", c: "#e5402f", claro: "#ff8a5c" },
  { n: "Azul", reino: "Reino de Escarcha", c: "#2f74e5", claro: "#8fc4ff" },
];
export const LADO = 64, ALTO = 84, MAR = 36, MUNDO = [8, 4], MAX_ZONAS = 64;   // zonas de 64 x 64; 36 bloques de suelo hasta el agua
export const GUERRA = [20, 22], TEMPORADA = 14;
export const NUCLEO = 5, ALCANCE = 5.5, VIDA = 100;
export const NIVELES = ["Campamento", "Aldea", "Villa", "Fortaleza"];
// ciudades que levanta la gente: tres casas o mas alrededor de una campana o una fuente
export const CIUDAD = { casas: 3, radio: 26, aparte: 56, cuarto: 700, rangos: [[3, "Ciudad"], [6, "Gran ciudad"], [10, "Metrópolis"]] };
export const rango = n => CIUDAD.rangos.filter(r => n >= r[0]).at(-1)?.[1] ?? "Ciudad";
// lo que hay que aportar entre todos para subir de nivel
export const MEJORA = [
  { tabla: 200, piedra: 200 },
  { labrada: 300, lingote_hierro: 40, cristal: 40 },
  { labrada: 600, lingote_hierro: 120, lingote_oro: 40, diamante: 10 },
];

// ---------- bloques ----------
// id, clave, nombre, dureza (ms a mano), herramienta que lo pica rapido, nivel minimo para que suelte algo, que suelta
const b = (id, k, n, ms, her, min, da, x = {}) => ({ id, k, n, ms, her, min, da: da === undefined ? k : da, solido: true, opaco: true, ...x });
export const CERAMICAS = [["blanca", "blanca", "#ece7dc"], ["negra", "negra", "#2c2c36"], ["roja", "roja", "#c4412f"], ["azul", "azul", "#2f66c0"], ["amarilla", "amarilla", "#eab432"], ["verde", "verde", "#4b9a4a"], ["morada", "morada", "#8a55c4"], ["turquesa", "turquesa", "#2fa8a6"]];
export const BLOQUES = [
  b(0, "aire", "Aire", 0, null, 0, null, { solido: false, opaco: false }),
  b(1, "hierba", "Hierba", 700, "pala", 0, "tierra"),
  b(2, "tierra", "Tierra", 600, "pala", 0),
  b(3, "piedra", "Piedra", 4200, "pico", 1),
  b(4, "arena", "Arena", 600, "pala", 0),
  b(5, "nieve", "Nieve", 600, "pala", 0, "tierra"),
  b(6, "tronco", "Tronco", 2000, "hacha", 0),
  b(7, "hojas", "Hojas", 300, "hacha", 0, null, { opaco: false, hoja: true }),
  b(8, "agua", "Agua", 0, null, 0, null, { solido: false, opaco: false, agua: true }),
  b(9, "carbon", "Carbón", 4500, "pico", 1),
  b(10, "hierro", "Hierro en bruto", 5500, "pico", 2),
  b(11, "oro", "Oro en bruto", 6500, "pico", 3),
  b(12, "diamante", "Diamante", 8000, "pico", 3),
  b(13, "fondo", "Roca del fondo", 0, null, 9, null, { fijo: true }),
  b(14, "tabla", "Tablas", 1600, "hacha", 0),
  b(15, "ladrillo", "Ladrillo", 5200, "pico", 1),
  b(16, "labrada", "Piedra labrada", 5600, "pico", 1),
  b(17, "cristal", "Cristal", 500, null, 0, undefined, { opaco: false }),
  b(18, "antorcha", "Antorcha", 150, null, 0, undefined, { solido: false, opaco: false, luz: 9, palo: true }),
  b(19, "mesa", "Mesa de trabajo", 1500, "hacha", 0),
  b(20, "horno", "Horno", 3800, "pico", 1),
  b(21, "arcilla", "Arcilla", 700, "pala", 0),
  b(22, "tnt", "TNT", 300, null, 0),
  b(23, "escalera", "Escalera de mano", 400, "hacha", 0, undefined, { solido: false, opaco: false, trepa: true }),
  b(24, "puerta", "Puerta de bando", 5000, "hacha", 0),
  b(25, "pinchos", "Pinchos", 1500, "pico", 1, undefined, { solido: false, opaco: false, cruz: true }),
  b(26, "ballesta", "Ballesta", 5000, "pico", 1),
  b(27, "trigo", "Trigo", 100, null, 0, null, { solido: false, opaco: false, cruz: true, planta: true }),
  b(28, "hielo", "Hielo", 900, "pico", 0),
  b(29, "cactus", "Cactus", 500, "hacha", 0),
  b(30, "farol", "Farol", 500, null, 0, undefined, { luz: 13 }),
  b(31, "lana", "Lana blanca", 500, null, 0),
  b(32, "lana_roja", "Lana roja", 500, null, 0),
  b(33, "lana_azul", "Lana azul", 500, null, 0),
  b(34, "lana_amarilla", "Lana amarilla", 500, null, 0),
  b(35, "lana_negra", "Lana negra", 500, null, 0),
  b(36, "bloque_oro", "Bloque de oro", 5200, "pico", 3),
  b(37, "bloque_diamante", "Bloque de diamante", 6500, "pico", 3),
  b(38, "mata", "Mata", 50, null, 0, null, { solido: false, opaco: false, cruz: true, planta: true }),
  b(39, "flor", "Flor", 50, null, 0, undefined, { solido: false, opaco: false, cruz: true, planta: true }),
  b(40, "rojiza", "Hierba seca", 700, "pala", 0, "tierra"),
  b(41, "hojas_pino", "Hojas de pino", 300, "hacha", 0, null, { opaco: false, hoja: true }), b(42, "hojas_secas", "Hojas secas", 300, "hacha", 0, null, { opaco: false, hoja: true }), b(43, "hongo", "Hongo de luz", 50, null, 0, undefined, { solido: false, opaco: false, cruz: true, planta: true, luz: 7 }),
  b(44, "adoquin", "Adoquín", 4600, "pico", 1), b(45, "marmol", "Mármol", 5200, "pico", 1), b(46, "baldosa", "Baldosa", 4200, "pico", 1), b(47, "asfalto", "Asfalto", 4200, "pico", 1), b(48, "encalado", "Pared encalada", 3200, "pico", 1), b(49, "ladrillo_gris", "Ladrillo gris", 5200, "pico", 1), b(50, "tabla_oscura", "Tablas oscuras", 1600, "hacha", 0),
  b(51, "ventana", "Ventana", 700, null, 0, undefined, { opaco: false }), b(52, "estanteria", "Estantería", 1500, "hacha", 0), b(53, "barril", "Barril", 1500, "hacha", 0), b(54, "seto", "Seto", 500, "hacha", 0), b(55, "metal", "Chapa de metal", 6000, "pico", 2), b(56, "teja_roja", "Teja roja", 3000, "pico", 1), b(57, "teja_azul", "Teja azul", 3000, "pico", 1), b(58, "teja_verde", "Teja verde", 3000, "pico", 1),
  b(59, "neon_rojo", "Panel de luz roja", 500, null, 0, undefined, { luz: 11 }), b(60, "neon_azul", "Panel de luz azul", 500, null, 0, undefined, { luz: 11 }), b(61, "vidriera_roja", "Vidriera roja", 500, null, 0, undefined, { opaco: false }), b(62, "vidriera_azul", "Vidriera azul", 500, null, 0, undefined, { opaco: false }), b(63, "camino", "Camino", 700, "pala", 0),
  b(64, "valla", "Valla", 1200, "hacha", 0, undefined, { opaco: false, valla: true, tex: "tabla_oscura" }), b(65, "poste", "Poste", 900, "hacha", 0, undefined, { opaco: false, cajas: [[6, 0, 6, 10, 16, 10]], tex: "tabla_oscura" }), b(66, "alfombra_roja", "Alfombra roja", 200, null, 0, undefined, { opaco: false, solido: false, cajas: [[0, 0, 0, 16, 1, 16]], tex: "lana_roja" }), b(67, "alfombra_azul", "Alfombra azul", 200, null, 0, undefined, { opaco: false, solido: false, cajas: [[0, 0, 0, 16, 1, 16]], tex: "lana_azul" }),
  b(68, "maceta", "Maceta", 400, null, 0, undefined, { opaco: false, cajas: [[4, 0, 4, 12, 7, 12], [5, 7, 5, 11, 15, 11, "seto"]], tex: "ladrillo" }), b(69, "mesita", "Mesa de comedor", 900, "hacha", 0, undefined, { opaco: false, cajas: [[0, 13, 0, 16, 16, 16], [6, 0, 6, 10, 13, 10, "tabla_oscura"]], tex: "tabla" }),
  b(70, "musgosa", "Piedra con musgo", 4600, "pico", 1), b(71, "hormigon", "Hormigón", 5600, "pico", 1), b(72, "hormigon_rayado", "Hormigón rayado", 5600, "pico", 1), b(73, "columna", "Columna de mármol", 5200, "pico", 1), b(74, "paja", "Paja", 500, "hacha", 0), b(75, "mosaico", "Mosaico", 4200, "pico", 1), b(76, "ventanal", "Ventanal", 700, null, 0, undefined, { opaco: false }), b(77, "cristal_oscuro", "Cristal ahumado", 600, null, 0, undefined, { opaco: false }),
  ...CERAMICAS.map(([k, n], i) => b(78 + i, "ceramica_" + k, "Cerámica " + n, 3600, "pico", 1)),
  b(86, "amatista", "Amatista", 900, "pico", 1, undefined, { solido: false, opaco: false, cruz: true, luz: 7 }), b(87, "lampara", "Lámpara de amatista", 600, null, 0, undefined, { luz: 13 }), b(88, "reja", "Reja", 3000, "pico", 1, undefined, { opaco: false, valla: true, tex: "metal" }),
  b(89, "farola", "Farola", 900, null, 0, undefined, { opaco: false, luz: 13, cajas: [[6, 0, 6, 10, 3, 10], [7, 3, 7, 9, 8, 9], [4, 8, 4, 12, 15, 12, "farol"], [3, 15, 3, 13, 16, 13]], tex: "metal" }), b(90, "fuente", "Fuente", 4200, "pico", 1, undefined, { opaco: false, cajas: [[0, 0, 0, 16, 5, 16], [6, 5, 6, 10, 12, 10], [3, 12, 3, 13, 15, 13], [4, 15, 4, 12, 16, 12, "agua"]], tex: "marmol" }), b(91, "trampolin", "Trampolín", 900, null, 0, undefined, { opaco: false, cajas: [[0, 0, 0, 3, 9, 3], [13, 0, 0, 16, 9, 3], [0, 0, 13, 3, 9, 16], [13, 0, 13, 16, 9, 16], [0, 9, 0, 16, 12, 16, "lona"]], tex: "metal" }),
  b(92, "bandera_roja", "Bandera roja", 400, null, 0, undefined, { solido: false, opaco: false, cajas: [[7, 0, 7, 9, 16, 9], [9, 6, 7.5, 16, 15, 8.5, "lana_roja"]], tex: "tabla_oscura" }), b(93, "bandera_azul", "Bandera azul", 400, null, 0, undefined, { solido: false, opaco: false, cajas: [[7, 0, 7, 9, 16, 9], [9, 6, 7.5, 16, 15, 8.5, "lana_azul"]], tex: "tabla_oscura" }),
];
// Piezas con forma: losas (media altura) y escalones y sillas (con cuatro giros: hacia donde miras al ponerlos)
export const MATERIALES = [["tabla", "tablas"], ["tabla_oscura", "tablas oscuras"], ["labrada", "piedra labrada"], ["ladrillo", "ladrillo"], ["marmol", "mármol"], ["teja_roja", "teja roja"], ["teja_azul", "teja azul"], ["teja_verde", "teja verde"], ["adoquin", "adoquín"], ["encalado", "pared encalada"], ["ladrillo_gris", "ladrillo gris"], ["hormigon", "hormigón"], ["paja", "paja"]], LADOS = [[0, 0, 16, 8], [0, 0, 8, 16], [0, 8, 16, 16], [8, 0, 16, 16]];
for (const [k, n] of MATERIALES) { const m = BLOQUES.find(x => x.k === k); BLOQUES.push(b(BLOQUES.length, "losa_" + k, "Losa de " + n, m.ms * .7, m.her, m.min, undefined, { opaco: false, tex: k, cajas: [[0, 0, 0, 16, 8, 16]] })); LADOS.forEach(([x, z, x2, z2], g) => BLOQUES.push(b(BLOQUES.length, "escalon_" + k + (g || ""), "Escalón de " + n, m.ms * .8, m.her, m.min, "escalon_" + k, { opaco: false, tex: k, giro: g, cajas: [[0, 0, 0, 16, 8, 16], [x, 8, z, x2, 16, z2]] }))); }
[[2, 1, 14, 3], [1, 2, 3, 14], [2, 13, 14, 15], [13, 2, 15, 14]].forEach(([x, z, x2, z2], g) => BLOQUES.push(b(BLOQUES.length, "silla" + (g || ""), "Silla", 700, "hacha", 0, "silla", { opaco: false, tex: "tabla", giro: g, cajas: [[2, 6, 2, 14, 8, 14], [2, 0, 2, 4, 6, 4, "tabla_oscura"], [12, 0, 2, 14, 6, 4, "tabla_oscura"], [2, 0, 12, 4, 6, 14, "tabla_oscura"], [12, 0, 12, 14, 6, 14, "tabla_oscura"], [x, 8, z, x2, 16, z2]] })));
const gira4 = (k, n, ms, her, tex, l, x) => l.forEach((cajas, g) => BLOQUES.push(b(BLOQUES.length, k + (g || ""), n, ms, her, 0, k, { opaco: false, tex, giro: g, cajas, ...x }))), vuelta = ([a, y, c, d, y2, f, t]) => [c, y, 16 - d, f, y2, 16 - a, t], giros = l => { const r = [l]; for (let i = 0; i < 3; i++) r.push(r[i].map(vuelta)); return r; };
gira4("cofre", "Cofre", 1800, "hacha", "cofre", giros([[1, 0, 1, 15, 14, 15], [6, 7, 15, 10, 11, 16, "bloque_oro"]])); gira4("cama", "Cama", 900, "hacha", "tabla_oscura", giros([[0, 0, 0, 16, 4, 16], [0, 4, 0, 16, 8, 16, "lana_roja"], [2, 8, 1, 14, 10, 6, "lana"], [0, 4, 0, 16, 13, 1]])); gira4("banco", "Banco", 900, "hacha", "tabla", giros([[0, 6, 3, 16, 8, 14], [0, 9, 13, 16, 15, 15], [1, 0, 4, 3, 6, 13, "metal"], [13, 0, 4, 15, 6, 13, "metal"]]));
BLOQUES.push(b(BLOQUES.length, "campana", "Campana", 2500, "pico", 1, undefined, { opaco: false, tex: "bloque_oro", cajas: [[1, 0, 6, 3, 16, 10, "tabla_oscura"], [13, 0, 6, 15, 16, 10, "tabla_oscura"], [3, 14, 7, 13, 16, 9, "tabla_oscura"], [6, 11, 6, 10, 14, 10], [5, 6, 5, 11, 11, 11], [4, 4, 4, 12, 6, 12], [7, 2, 7, 9, 4, 9, "metal"]] }));
// cultivos: [bloque, semilla con la que se planta, lo que da, cuantos]. Los tres tardan lo mismo
const planta = (k, n, x = {}) => BLOQUES.push(b(BLOQUES.length, k, n, 100, null, 0, null, { solido: false, opaco: false, cruz: true, planta: true, ...x }));
planta("zanahoria", "Zanahorias"); planta("fresa", "Fresas");
export const ARBOLES = { brote: ["tronco", "hojas", "roble"], brote_pino: ["tronco", "hojas_pino", "pino"], brote_seco: ["tronco", "hojas_secas", "acacia"] };
planta("brote", "Brote de roble", { da: "brote", brota: true }); planta("brote_pino", "Brote de pino", { da: "brote_pino", brota: true }); planta("brote_seco", "Brote de acacia", { da: "brote_seco", brota: true });
export const CULTIVOS = { trigo: ["semilla", "espiga", 2, 3], zanahoria: ["semilla_zanahoria", "zanahorias", 2, 4], fresa: ["semilla_fresa", "fresas", 3, 5] }, CRECE = 6e5, CRECE_ARBOL = 48e4;
// cajas de un bloque con forma, en dieciseisavos; las vallas se unen a lo que tengan al lado
const UNE = [[1, 0, [10, 16], [7, 9]], [-1, 0, [0, 6], [7, 9]], [0, 1, [7, 9], [10, 16]], [0, -1, [7, 9], [0, 6]]];
export const cajasDe = (x, vecino) => { if (!x.valla) return x.cajas; const l = [[6, 0, 6, 10, 16, 10]]; for (const [a, c, X, Z] of UNE) { const v = BLOQUES[vecino(a, c)]; if (v && (v.valla || v.opaco || v.k === "poste")) l.push([X[0], 6, Z[0], X[1], 9, Z[1]], [X[0], 12, Z[0], X[1], 15, Z[1]]); } return l; };
BLOQUES.push(b(BLOQUES.length, "encantamiento", "Mesa de encantamientos", 3800, "pico", 1, undefined, { opaco: false, luz: 9, tex: "encanta", cajas: [[1, 0, 1, 15, 3, 15], [3, 3, 3, 13, 9, 13], [0, 9, 0, 16, 12, 16], [3, 12, 4.5, 7.7, 13, 11.5, "encalado"], [8.3, 12, 4.5, 13, 13, 11.5, "encalado"], [7.7, 12, 4.5, 8.3, 12.6, 11.5, "lana_roja"], [6.6, 13.6, 6.6, 9.4, 16, 9.4, "lampara"]] }));
export const B = Object.fromEntries(BLOQUES.map(x => [x.k, x.id]));

// ---------- objetos que no son bloques ----------
export const NIVEL_H = ["madera", "piedra", "hierro", "diamante"];
const VEL = [2.2, 4, 6.5, 10], USOS = [80, 180, 420, 1100], FILO = [12, 17, 23, 30], MAT = ["tabla", "piedra", "lingote_hierro", "diamante"], DEQ = ["de madera", "de piedra", "de hierro", "de diamante"];
export const OBJETOS = {
  palo: { n: "Palo" }, lingote_hierro: { n: "Lingote de hierro" }, lingote_oro: { n: "Lingote de oro" }, cuero: { n: "Cuero" }, polvora: { n: "Pólvora" }, flecha: { n: "Flecha" },
  semilla: { n: "Semillas de trigo", pone: "trigo" }, semilla_zanahoria: { n: "Semillas de zanahoria", pone: "zanahoria" }, semilla_fresa: { n: "Semillas de fresa", pone: "fresa" }, bomba: { n: "Bomba", tira: 24, dano: 45 }, zanahorias: { n: "Zanahoria", cura: 22 }, fresas: { n: "Fresa", cura: 12 }, tarta: { n: "Tarta de fresa", cura: 70 }, espiga: { n: "Espiga" }, ala: { n: "Planeador" }, cohete: { n: "Cohete de fiesta" },
  manzana: { n: "Manzana", cura: 15 }, carne: { n: "Carne cruda", cura: 10 }, asado: { n: "Carne asada", cura: 45 }, pan: { n: "Pan", cura: 30 },
  arco: { n: "Arco", dano: 20, lejos: 26, usos: 200, cada: 1000 },
  cuero_arm: { n: "Armadura de cuero", arm: .2 }, hierro_arm: { n: "Armadura de hierro", arm: .4 }, diamante_arm: { n: "Armadura de diamante", arm: .55 },
};
for (const [h, n] of [["pico", "Pico"], ["hacha", "Hacha"], ["pala", "Pala"], ["espada", "Espada"]]) NIVEL_H.forEach((m, i) => { OBJETOS[`${h}_${m}`] = { n: `${n} ${DEQ[i]}`, her: h, nivel: i + 1, vel: VEL[i], usos: USOS[i], dano: h === "espada" ? FILO[i] : 5 + i * 2 }; });
for (const x of BLOQUES) if (x.id && !["agua", "fondo", "tnt", "trigo", "zanahoria", "fresa", "mata", "hierba", "nieve", "rojiza", "hojas_pino", "hojas_secas"].includes(x.k) && !(x.giro > 0)) OBJETOS[x.k] = { n: x.n, pone: x.k, gira: x.giro === 0 };
export const NOMBRE = k => k === "moneda" ? "monedas" : OBJETOS[k]?.n ?? k;
const FIJO = new Set("piedra arena tierra hielo cuero polvora lana lana_roja lana_azul lana_amarilla lana_negra cristal arcilla carbon hierro oro carne asado labrada tabla semilla semilla_zanahoria semilla_fresa pinchos moneda".split(" "));
// "3 palos", "1 palo", "5 piedra"
export const cant = (k, n) => { let t = NOMBRE(k).toLowerCase(); if (k === "tabla" && n === 1) t = "tabla"; else if (k === "moneda" && n === 1) t = "moneda"; else if (n !== 1 && !FIJO.has(k)) t = t.replace(/^[^ ]+/, w => /[aeiouáéíóú]$/.test(w) ? w + "s" : w + "es"); return `${n} ${t}`; };
export const esEquipo = k => !!(OBJETOS[k]?.usos || OBJETOS[k]?.arm);

// minerales: cualquier pico los saca; con uno mas flojo de lo que piden se tarda mas
export const esMineral = c => c >= B.carbon && c <= B.diamante || c === B.amatista;
// ---------- encantamientos ---------- por: lo que da cada nivel. Van con el tipo de objeto y se pierden si se rompe
export const ENCANTOS = [
  { k: "filo", n: "Filo", a: ["espada"], por: .08, d: "Un {} más de daño" }, { k: "sed", n: "Sed de vida", a: ["espada"], por: 2, d: "Recuperas {} de vida con cada golpe" },
  { k: "rapidez", n: "Rapidez", a: ["pico", "hacha", "pala"], por: .25, d: "Trabaja un {} más rápido" }, { k: "fortuna", n: "Fortuna", a: ["pico"], por: .2, d: "Un {} de sacar mineral doble" },
  { k: "potencia", n: "Potencia", a: ["arco"], por: .08, d: "Un {} más de daño" }, { k: "carcaj", n: "Carcaj sin fondo", a: ["arco"], por: .15, d: "Un {} de los tiros no gasta flecha" },
  { k: "coraza", n: "Coraza", a: ["arm"], por: .05, d: "Un {} menos de daño" }, { k: "pluma", n: "Pies de pluma", a: ["arm"], por: .25, d: "Las caídas duelen un {} menos" },
  { k: "dureza", n: "Dureza", a: ["espada", "pico", "hacha", "pala", "arco"], por: .2, d: "Un {} de los golpes no lo desgasta" },
];
export const ENC_COSTE = [{ amatista: 3, moneda: 20 }, { amatista: 6, lingote_oro: 2, moneda: 50 }, { amatista: 10, diamante: 2, moneda: 100 }], ENC_LIBROS = [0, 4, 8], tipoEnc = k => { const o = OBJETOS[k]; return o?.arm ? "arm" : o?.lejos ? "arco" : o?.her ?? null; };
export const diceEnc = (e, n) => e.d.replace("{}", e.por < 1 ? `${Math.round(e.por * n * 100)} %` : e.por * n);
export const HORNO_MS = 4000, HORNO_MAX = 64;
// ---------- recetas ---------- sitio: null a mano, "mesa" u "horno"
const r = (da, n, pide, sitio = null, grupo = "Bloques") => ({ da, n, pide, sitio, grupo });
export const RECETAS = [
  r("tabla", 4, { tronco: 1 }), r("palo", 4, { tabla: 2 }, null, "Básico"), r("mesa", 1, { tabla: 4 }, null, "Básico"), r("antorcha", 4, { carbon: 1, palo: 1 }, null, "Básico"), r("horno", 1, { piedra: 8 }, "mesa", "Básico"), r("encantamiento", 1, { amatista: 4, diamante: 2, labrada: 4, cuero: 1 }, "mesa", "Básico"), r("escalera", 4, { palo: 6 }, "mesa", "Básico"),
  ...["pico", "hacha", "pala", "espada"].flatMap(h => NIVEL_H.map((m, i) => r(`${h}_${m}`, 1, { [MAT[i]]: { pico: 3, hacha: 3, pala: 1, espada: 2 }[h], palo: h === "espada" ? 1 : 2 }, "mesa", h === "espada" ? "Armas" : "Herramientas"))),
  r("arco", 1, { palo: 3, cuero: 2 }, "mesa", "Armas"), r("flecha", 6, { piedra: 1, palo: 1 }, "mesa", "Armas"),
  r("cuero_arm", 1, { cuero: 8 }, "mesa", "Armas"), r("hierro_arm", 1, { lingote_hierro: 12 }, "mesa", "Armas"), r("diamante_arm", 1, { diamante: 10 }, "mesa", "Armas"),
  r("puerta", 1, { tabla: 6, lingote_hierro: 1 }, "mesa", "Defensa"), r("pinchos", 2, { lingote_hierro: 2 }, "mesa", "Defensa"), r("ballesta", 1, { arco: 1, lingote_hierro: 4, labrada: 8 }, "mesa", "Defensa"), r("bomba", 2, { polvora: 2, carbon: 1, palo: 1 }, null, "Armas"), r("campana", 1, { lingote_hierro: 4, palo: 2 }, "mesa", "Ciudad"), r("tarta", 1, { espiga: 2, fresas: 3 }, null, "Básico"),
  r("labrada", 4, { piedra: 4 }, "mesa"), r("farol", 1, { cristal: 1, antorcha: 1 }, "mesa"), r("bloque_oro", 1, { lingote_oro: 9 }, "mesa"), r("bloque_diamante", 1, { diamante: 9 }, "mesa"),
  ...["lana_roja", "lana_azul", "lana_amarilla", "lana_negra"].map(k => r(k, 1, { lana: 1 })),
  r("lingote_hierro", 2, { hierro: 2, carbon: 1 }, "horno", "Horno"), r("lingote_oro", 2, { oro: 2, carbon: 1 }, "horno", "Horno"), r("cristal", 4, { arena: 4, carbon: 1 }, "horno", "Horno"), r("ladrillo", 4, { arcilla: 4, carbon: 1 }, "horno", "Horno"),
  r("asado", 2, { carne: 2, carbon: 1 }, "horno", "Horno"), r("pan", 1, { espiga: 3 }, null, "Básico"),
  r("adoquin", 4, { piedra: 4 }, null, "Ciudad"), r("camino", 4, { tierra: 3, arena: 1 }, null, "Ciudad"), r("asfalto", 8, { piedra: 6, carbon: 1 }, "mesa", "Ciudad"), r("encalado", 6, { arena: 3, arcilla: 3 }, "mesa", "Ciudad"), r("tabla_oscura", 6, { tabla: 6, carbon: 1 }, "mesa", "Ciudad"), r("ladrillo_gris", 4, { ladrillo: 2, piedra: 2 }, "mesa", "Ciudad"), r("marmol", 6, { labrada: 6, carbon: 1 }, "horno", "Ciudad"), r("baldosa", 6, { arcilla: 3, piedra: 3, carbon: 1 }, "horno", "Ciudad"), r("metal", 6, { lingote_hierro: 2 }, "mesa", "Ciudad"),
  r("ventana", 4, { cristal: 4, palo: 2 }, "mesa", "Ciudad"), r("vidriera_roja", 4, { cristal: 4, flor: 1 }, "mesa", "Ciudad"), r("vidriera_azul", 4, { cristal: 4, hielo: 1 }, "mesa", "Ciudad"), r("teja_roja", 8, { arcilla: 6, carbon: 1 }, "horno", "Tejados"), r("teja_azul", 6, { teja_roja: 6, hielo: 1 }, "mesa", "Tejados"), r("teja_verde", 6, { teja_roja: 6, hojas: 2 }, "mesa", "Tejados"),
  r("neon_rojo", 2, { cristal: 2, antorcha: 1, flor: 1 }, "mesa", "Muebles y luz"), r("neon_azul", 2, { cristal: 2, antorcha: 1, hielo: 1 }, "mesa", "Muebles y luz"), r("poste", 3, { palo: 4 }, "mesa", "Muebles y luz"), r("valla", 4, { palo: 4, tabla: 2 }, "mesa", "Muebles y luz"), r("estanteria", 2, { tabla: 6, cuero: 1 }, "mesa", "Muebles y luz"), r("barril", 2, { tabla: 6, lingote_hierro: 1 }, "mesa", "Muebles y luz"), r("mesita", 1, { tabla: 3, palo: 1 }, "mesa", "Muebles y luz"), r("silla", 2, { tabla: 2, palo: 4 }, "mesa", "Muebles y luz"), r("seto", 4, { hojas: 4 }, null, "Muebles y luz"), r("maceta", 1, { arcilla: 2, flor: 1 }, null, "Muebles y luz"), r("alfombra_roja", 6, { lana_roja: 2 }, null, "Muebles y luz"), r("alfombra_azul", 6, { lana_azul: 2 }, null, "Muebles y luz"),
  r("cofre", 1, { tabla: 8 }, "mesa", "Muebles y luz"), r("cama", 1, { lana: 3, tabla: 3 }, "mesa", "Muebles y luz"), r("banco", 2, { tabla: 3, lingote_hierro: 1 }, "mesa", "Muebles y luz"), r("farola", 2, { cristal: 1, antorcha: 1, lingote_hierro: 1 }, "mesa", "Muebles y luz"), r("lampara", 2, { amatista: 2, cristal: 1 }, "mesa", "Muebles y luz"), r("bandera_roja", 2, { lana_roja: 1, palo: 2 }, null, "Muebles y luz"), r("bandera_azul", 2, { lana_azul: 1, palo: 2 }, null, "Muebles y luz"),
  r("ala", 1, { lana: 6, palo: 4, cuero: 2 }, "mesa", "Aventura"), r("trampolin", 2, { lingote_hierro: 2, lana: 2, amatista: 1 }, "mesa", "Aventura"), r("cohete", 3, { polvora: 1, palo: 1, flor: 1 }, null, "Aventura"),
  r("musgosa", 4, { piedra: 4, hojas: 1 }, null, "Ciudad"), r("hormigon", 8, { piedra: 4, arena: 4 }, "mesa", "Ciudad"), r("hormigon_rayado", 4, { hormigon: 4, ceramica_amarilla: 1 }, "mesa", "Ciudad"), r("columna", 3, { marmol: 3 }, "mesa", "Ciudad"), r("paja", 3, { espiga: 4 }, null, "Tejados"), r("ventanal", 6, { cristal: 6, lingote_hierro: 1 }, "mesa", "Ciudad"), r("cristal_oscuro", 4, { cristal: 4, carbon: 1 }, "mesa", "Ciudad"), r("reja", 6, { lingote_hierro: 2 }, "mesa", "Ciudad"), r("fuente", 1, { marmol: 4, hielo: 2 }, "mesa", "Ciudad"),
  ...Object.entries({ blanca: ["arena", 2], negra: ["carbon", 1], roja: ["flor", 1], azul: ["hielo", 1], amarilla: ["espiga", 1], verde: ["hojas", 2], morada: ["amatista", 1], turquesa: ["hongo", 1] }).map(([k, [q, n]]) => r("ceramica_" + k, 8, { arcilla: 4, [q]: n }, "horno", "Colores")), r("mosaico", 4, { ceramica_blanca: 2, ceramica_azul: 1, ceramica_amarilla: 1 }, "mesa", "Colores"),
  ...MATERIALES.flatMap(([k]) => [r("losa_" + k, 6, { [k]: 3 }, "mesa", k.startsWith("teja") ? "Tejados" : "Ciudad"), r("escalon_" + k, 8, { [k]: 6 }, "mesa", k.startsWith("teja") ? "Tejados" : "Ciudad")]),
];

// ---------- casa de cambio ---------- lote, precio base en monedas y existencias normales (en lotes)
export const CAMBIO = {
  tronco: [10, 6, 60], piedra: [20, 5, 60], arena: [20, 4, 40], arcilla: [10, 5, 40], carbon: [5, 6, 50], lingote_hierro: [2, 9, 50], lingote_oro: [2, 22, 30], diamante: [1, 45, 20],
  cuero: [2, 7, 30], polvora: [2, 10, 30], lana: [2, 5, 30], espiga: [5, 6, 40], asado: [2, 7, 30],
};

// ---------- monstruos ----------
export const BICHOS = [
  { k: "lanudo", n: "Lanudo", vida: 30, dano: 0, paseo: .9, vel: 4.2, vista: 9, alcance: 1.5, pesa: 1, da: [["carne", 1, 2], ["lana", 1, 3]], xp: 3 },
  { k: "carcoma", n: "Carcoma", vida: 60, dano: 6, paseo: 1.2, vel: 4, vista: 10, alcance: 1.7, carga: .34, cada: 1.1, pesa: 1, da: [["cuero", 1, 2], ["moneda", 1, 4]], xp: 10 },
  { k: "candil", n: "Candil", vida: 45, dano: 8, paseo: .9, vel: 3, vista: 11, alcance: 7, carga: .6, cada: 2.8, tiro: true, pesa: 1.3, da: [["polvora", 1, 3]], xp: 12 },
  { k: "coloso", n: "Coloso", vida: 320, dano: 16, paseo: .7, vel: 2.5, vista: 12, alcance: 3, carga: .75, cada: 2, golpazo: true, pesa: .18, da: [["hierro", 4, 9], ["oro", 2, 5], ["moneda", 10, 20]], xp: 80 },
  { k: "espantajo", n: "Espantajo", vida: 85, dano: 10, paseo: 1.4, vel: 4.7, vista: 14, alcance: 2, carga: .38, cada: 1.3, pesa: .8, da: [["cuero", 1, 2], ["polvora", 1, 2], ["moneda", 4, 9]], xp: 20 },
];
// Dia y noche del juego: 24 minutos reales, igual para todo el mundo. 0 es el amanecer; la noche empieza en .62
export const JORNADA = 144e4, fase = ts => ts % JORNADA / JORNADA, esNoche = (ts, m = 0) => { const f = fase(ts); return f > .64 - m && f < .97 + m; };
export const GUARDIA = { vida: 90, dano: 5 }, COFRE_MAX = 27, CORREA = 8, CAIDA = 4;

// ---------- social ----------
export const FRASES = ["¡Atacamos aquí!", "¡Nos atacan aquí!", "Necesito ayuda", "Voy para allá", "Construyamos aquí", "Hace falta material", "Buen trabajo", "Gracias", "¡A la guerra!", "Hola", "Sí", "No"];
export const FAC_A = ["Lobos", "Cuervos", "Osos", "Zorros", "Halcones", "Tiburones", "Dragones", "Toros", "Búhos", "Linces", "Serpientes", "Mamuts"];
export const FAC_B = ["de Hierro", "del Norte", "de Fuego", "de Hielo", "del Trueno", "de la Noche", "del Oeste", "de Piedra", "de Oro", "sin Miedo", "de la Frontera", "del Abismo"];
export const CIUDADES = ["Valdeluz", "Rocanegra", "Campoalto", "Puertoviejo", "Montclaro", "Villacierva", "Torrealba", "Fuenteclara", "Peñaflor", "Ríofrío", "Castroverde", "Brumalia", "Solana", "Piedrahonda", "Robledal", "Altomar", "Nogalera", "Vallehondo", "Lagunilla", "Miraluna", "Cuatrovientos", "Hayedo", "Trigales", "Aguamansa", "Cerrogrande", "Espinar", "Oroverde", "Campanar", "Zarzal", "Molinera", "Sietepuentes", "Lunagria"];
export const FAC_MAX = 12, FAC_COSTE = 60;

export const MISIONES = [
  { k: "pica", n: "Pica {n} bloques de piedra", t: [60, 120], p: 20 }, { k: "tala", n: "Tala {n} troncos", t: [20, 40], p: 18 }, { k: "pon", n: "Coloca {n} bloques", t: [60, 150], p: 22 },
  { k: "bicho", n: "Vence a {n} monstruos", t: [3, 7], p: 25 }, { k: "fabrica", n: "Fabrica {n} veces", t: [6, 14], p: 18 }, { k: "aporta", n: "Aporta {n} materiales a una ciudad", t: [30, 80], p: 28 }, { k: "mineral", n: "Saca {n} minerales", t: [10, 24], p: 24 }, { k: "vende", n: "Vende {n} lotes en la casa de cambio", t: [2, 5], p: 15 },
];

export const PIELES = ["#ffd9b8", "#e8b48a", "#c68a5c", "#8d5a3a", "#5e3a26"], PELOS = ["#2b1a12", "#6b3f1f", "#c9792b", "#f0d060", "#dfe3ea", "#d8437a", "#3aa88f"];

// ---------- tiempo de Espana, igual en todos los ordenadores ----------
const ultimoDomingo = (a, m) => { const d = new Date(Date.UTC(a, m + 1, 0)); return Date.UTC(a, m + 1, 0 - d.getUTCDay(), 1); };
export function madrid(ts) {
  const a = new Date(ts).getUTCFullYear(), v = ts >= ultimoDomingo(a, 2) && ts < ultimoDomingo(a, 9) ? 2 : 1, d = new Date(ts + v * 36e5);
  return { dia: Math.floor((ts + v * 36e5) / 864e5), hora: d.getUTCHours(), min: d.getUTCMinutes(), seg: d.getUTCSeconds(), v };
}
export const fecha = dia => new Date(dia * 864e5).toLocaleDateString("es-ES", { day: "numeric", month: "long", timeZone: "UTC" });

// ---------- azar repetible ----------
export const mezcla = (...n) => { let h = 2166136261; for (const x of n) { h ^= x | 0; h = Math.imul(h, 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15; } return h >>> 0; };
export const texto = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = Math.imul(h, 33) ^ s.charCodeAt(i); return h | 0; };
export const nivelDe = xp => Math.floor(Math.sqrt(xp / 40)) + 1;
