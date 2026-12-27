// Escrituras, tableros, billetes y cartas de expansión. Lo usan el servidor y los celulares.
// Montos en la escala de 1,500 de dinero inicial; catalogo() los pasa a la moneda de cada caja.
// Tipos: c = calle, d = calle sin casas (se dobla con el grupo), f = transporte, s = servicio, e = esquina en venta, x = casilla en venta, n = sube de nivel con cada visita, m = la renta la dice la torre de la caja.
import { TABLEROS } from './tableros.mjs';
import { reglaDe, celdaDe } from './cajas.mjs';
const CALLES = [ // color, precio, rentas (sola, 1 a 4 casas, hotel), casa
  [0, 60, [2, 10, 30, 90, 160, 250], 50], [0, 60, [4, 20, 60, 180, 320, 450], 50],
  [1, 100, [6, 30, 90, 270, 400, 550], 50], [1, 100, [6, 30, 90, 270, 400, 550], 50], [1, 120, [8, 40, 100, 300, 450, 600], 50],
  [2, 140, [10, 50, 150, 450, 625, 750], 100], [2, 140, [10, 50, 150, 450, 625, 750], 100], [2, 160, [12, 60, 180, 500, 700, 900], 100],
  [3, 180, [14, 70, 200, 550, 750, 950], 100], [3, 180, [14, 70, 200, 550, 750, 950], 100], [3, 200, [16, 80, 220, 600, 800, 1000], 100],
  [4, 220, [18, 90, 250, 700, 875, 1050], 150], [4, 220, [18, 90, 250, 700, 875, 1050], 150], [4, 240, [20, 100, 300, 750, 925, 1100], 150],
  [5, 260, [22, 110, 330, 800, 975, 1150], 150], [5, 260, [22, 110, 330, 800, 975, 1150], 150], [5, 280, [24, 120, 360, 850, 1025, 1200], 150],
  [6, 300, [26, 130, 390, 900, 1100, 1275], 200], [6, 300, [26, 130, 390, 900, 1100, 1275], 200], [6, 320, [28, 150, 450, 1000, 1200, 1400], 200],
  [7, 350, [35, 175, 500, 1100, 1300, 1500], 200], [7, 400, [50, 200, 600, 1400, 1700, 2000], 200],
];
const arma = (calles, trans, serv) => [
  ...calles.map((n, i) => ({ n, col: CALLES[i][0], price: CALLES[i][1], rs: CALLES[i][2], hc: CALLES[i][3], k: 'c' })),
  ...trans.map((n) => ({ n, col: 8, price: 200, rs: [25, 50, 100, 200], hc: 0, k: 'f' })),
  ...serv.map((n) => ({ n, col: 9, price: 150, rs: [4, 10], hc: 0, k: 's' })),
];
const CLASICO = arma(['Avenida Mediterráneo', 'Avenida Báltica', 'Avenida Oriental', 'Avenida Vermont', 'Avenida Connecticut', 'Plaza San Carlos', 'Avenida Estados', 'Avenida Virginia', 'Plaza Santiago', 'Avenida Tennessee', 'Avenida Nueva York', 'Avenida Kentucky', 'Avenida Indiana', 'Avenida Illinois', 'Avenida Atlántico', 'Avenida Ventnor', 'Jardines Marvin', 'Avenida Pacífico', 'Avenida Carolina del Norte', 'Avenida Pensilvania', 'Plaza Park', 'El Muelle'],
  ['Ferrocarril Reading', 'Ferrocarril Pensilvania', 'Ferrocarril B. & O.', 'Ferrocarril Vía Rápida'], ['Compañía de Electricidad', 'Compañía de Agua']);
// Súper Banco: 16 calles en 8 pares. La renta sola es la mitad del precio y se dobla con el par. La caja no trae casas: aquí sí se ponen, a lo que cuestan en el clásico.
const PAR = [0, 1, 2, 3, 5, 6, 8, 9, 11, 12, 14, 15, 17, 18, 20, 21];
const SUPER = PAR.map((i) => ({ n: CLASICO[i].n, col: CLASICO[i].col, price: CLASICO[i].price, rs: [CLASICO[i].price / 2, ...[2.5, 3.5, 5, 6, 7].map((k, j) => Math.max(CLASICO[i].rs[j + 1], Math.round((CLASICO[i].price * k) / 10) * 5))], hc: CLASICO[i].hc, k: 'd' }));
const COLS = ['Café', 'Celeste', 'Rosa', 'Naranja', 'Roja', 'Amarilla', 'Verde', 'Azul'];
const vistos = {};
const BASE = arma(CALLES.map((c) => `${COLS[c[0]]} ${(vistos[c[0]] = (vistos[c[0]] || 0) + 1)}`), [1, 2, 3, 4].map((i) => 'Transporte ' + i), ['Servicio 1', 'Servicio 2']);

// Caja de Fotorama de $1,500: mismos países que la de $150,000, con montos cien veces menores. Es un ejemplo.
const PAISES = TABLEROS['t-fm150'].l.map(([n, col, k, price, hc, rs]) => ({ n, col, k, price: price / 100, rs: k === 's' ? [5, 10] : rs.map((r) => r / 100), hc: hc / 100 }));

// Cajas con una sola mejora y 4 lugares. Solo se conocen una o dos tarjetas de cada una: lo demás se calcula con la misma proporción y es de ejemplo.
const UNA = (lugares, rl, a, g, m, h) => [...CALLES.map(([col, price], i) => ({ n: BASE[i].n, col, k: 'c', price, rs: [Math.max(10, Math.round((price * a) / 10) * 10), Math.round((price * m) / 10) * 10], g: Math.max(20, Math.round((price * g) / 10) * 10), hc: Math.round((price * h) / 10) * 10, hm: 1, x: 1, xp: 1 })), ...lugares.map((n) => ({ n, col: 9, k: 'f', price: 200, rs: rl, hc: 0 }))];
const DBZ = UNA(['Namekusei', 'Torneo de las Artes Marciales', 'Lugar 3', 'Lugar 4'], [50, 100, 150, 200], 60 / 370, 110 / 370, 530 / 370, 260 / 370);
const LOL = UNA(['Cinema', 'Viajes', 'Comida rápida', 'Regalos'], [20, 50, 100, 200], 80 / 180, 160 / 180, 2, 1);
// Tramposos: 22 calles. Los hoteles y las tres rentas van en la mesa, así que la renta la escribe el dueño.
const TRAMPA = CLASICO.slice(0, 22).map((q) => ({ n: q.n, col: q.col, k: 'd', price: q.price, rs: [q.rs[0]], hc: 0, x: 1 }));

// Casillas: número = escritura, S salida, A arca, F fortuna, I impuesto, L lujo, C cárcel, P parada libre, G ve a la cárcel, V vuelo, X intercambio
const CAS40 = ['S', 0, 'A', 1, 'I', 22, 2, 'F', 3, 4, 'C', 5, 26, 6, 7, 23, 8, 'A', 9, 10, 'P', 11, 'F', 12, 13, 24, 14, 15, 27, 16, 'G', 17, 18, 'A', 19, 25, 'F', 20, 'L', 21];
const CAS32 = ['S', 0, 'F', 1, 'V', 2, 'X', 3, 'C', 4, 'F', 5, 'V', 6, 'X', 7, 'P', 8, 'F', 9, 'V', 10, 'X', 11, 'G', 12, 'F', 13, 'V', 14, 'X', 15];
export const CASILLA = { S: 'Salida', A: 'Arca Comunal', F: 'Fortuna', I: 'Impuesto', L: 'Impuesto de lujo', C: 'Cárcel, de visita', P: 'Parada Libre', G: 'Ve a la cárcel', V: 'Vuelo', X: 'Intercambio forzado', N: 'Casilla especial' };
// Nombre de una casilla en este tablero, y lo que cuesta salir de su cárcel.
export const nomCas = (t, c, i) => (typeof c === 'number' ? t.cat[c].n : t.esp?.[i]?.[0] || CASILLA[c]);
export const fianza = (t, p, exp) => (p.cel ? escala(t.ini, 300) : exp ? escala(t.ini, 100) : celdaDe(t, p).p ?? (t.car || escala(t.ini, 50)));
export const pagoCasilla = (t, i) => t.esp?.[i]?.[2] || escala(t.ini, t.cas[i] === 'L' ? 100 : 200);

// est: 0 = precios comprobados, 1 = parte comprobada, 2 = nombres y precios de ejemplo
const DE = { 'm-super': [SUPER, CAS32, 1], 'm-clasico': [CLASICO, CAS40, 0], 'm-tramposos': [TRAMPA, null, 1], 't-dbz': [DBZ, null, 2], 't-lol': [LOL, null, 2], 't-suerte': [[], null, 0], 'm-banco15': [CLASICO, CAS40, 1], 't-fm': [PAISES, null, 2] };
// Ediciones donde hay que esconder o mentir: la app es solo banco. No tira dados, no cobra rentas sola ni anuncia dónde caíste.
export const EN_MESA = ['m-tramposos'];
export const escala = (ini, x) => { const f = ini / 1500, v = x * f; return Number.isInteger(Math.log10(f)) ? v : Number(v.toPrecision(2)); };
// Una cantidad que no viene impresa en la caja (poderes, ruletas, cartas de la app), en billetes que valgan lo mismo en cualquier tablero.
export const parejo = (t, x) => (t.pod ? Number((escala(t.ini, x) * t.pod).toPrecision(2)) : escala(t.ini, x));
export const catalogo = (ed, ini) => {
  const TB = Object.hasOwn(TABLEROS, ed) && TABLEROS[ed], r = reglaDe({ ed }), dudosa = ed === 'm-mundo' || ed === 'm-hoy15'; if (TB) return { cas: TB.cas || null, esp: TB.esp || {}, est: TB.est, car: TB.car, mesa: 0, cat: TB.l.map(([n, col, k, price, hc, rs, x]) => ({ n, col, k, price, rs: [...rs], hc, ...(r.plano ? { g: rs[0] } : {}), ...(dudosa && k === 'c' && n !== 'París' ? { x: 1 } : {}), ...x })) };
  const [l, cas, est] = (Object.hasOwn(DE, ed) && DE[ed]) || [BASE, null, 2], z = (q, x) => (q.abs ? x : escala(ini, x));
  return { cas, est, mesa: EN_MESA.includes(ed) ? 1 : 0, cat: l.map((q) => ({ n: q.n, col: q.col, k: q.k, price: z(q, q.price), rs: q.k === 's' ? q.rs : q.rs.map((r) => z(q, r)), hc: z(q, q.hc), ...(q.g ? { g: z(q, q.g) } : {}), ...(q.hm ? { hm: q.hm } : {}), ...(q.x || (ed === 'm-banco15' && q.k === 'c') ? { x: 1 } : {}), ...(q.xp ? { xp: 1 } : {}) })) };
};
// Todo a la Venta: precios y rentas de las escrituras impresas. Fortuna y Arca no cobran renta: el dueño le deja la peor de dos cartas a quien cae.
const VENTA = { e0: [125, 200, 400, 600, 1000], e1: [125, 40, 78, 120, 300], e2: [125, 90, 156, 240, 600], e3: [125, 120, 225, 380, 850], x0: [200, 25], x1: [200, 100], x2: [50, 0], x3: [50, 0] };
export const EXTRA = [['e0', 'Salida', 'e', 'S'], ['e1', 'De visita', 'e', 'C'], ['e2', 'Parada Libre', 'e', 'P'], ['e3', 'Ve a la cárcel', 'e', 'G'], ['x0', 'Impuesto', 'x', 'I'], ['x1', 'Impuesto de lujo', 'x', 'L'], ['x2', 'Fortuna', 'x', 'F'], ['x3', 'Arca Comunal', 'x', 'A']];
export const extra = (t, i) => { const e = EXTRA.find((x) => x[0] === i); return e && { n: e[1], col: 9, k: e[2], price: escala(t.ini, VENTA[i][0]), rs: VENTA[i].slice(1).map((r) => escala(t.ini, r)), hc: 0 }; };
export const escritura = (t, i) => (typeof i === 'number' ? t.cat[i] : extra(t, i));

const DEN = { 't-fmele': [5e4, 1e4, 5e3, 2e3, 1e3, 500], 't-mex': [5e4, 1e4, 5e3, 2e3, 1e3, 500], 't-novelty': [5e4, 1e4, 5e3, 2e3, 1e3, 100], 't-marvel': [500, 200, 100, 50, 20, 10], 't-marvel3': [500, 200, 100, 50, 20, 10], 't-lol': [500, 200, 100, 50, 20, 10], 't-dbz': [500, 200, 100, 50, 20, 10], 't-monte': [500, 100, 50, 20, 10, 5], 'm-mex85': [5e4, 1e4, 5e3, 2e3, 1e3, 500, 100], 'm-spider': [5, 1], 'm-wakanda': [5, 1], 'm-mario': [5, 1], 'm-millonario': [1e5, 5e4, 2e4, 1e4, 5e3, 1e3], 'm-empire': [5e5, 1e5, 5e4], 'm-junior': [1], 'm-juniorb': [1], 'm-hoy': [500, 100, 20], 'm-mundo': [5e6, 2e6, 1e6, 5e5, 1e5, 5e4, 1e4], 'm-hoy15': [5e6, 2e6, 1e6, 5e5, 2e5, 1e5, 5e4, 1e4], 't-fm': [500, 100, 50, 20, 10, 5], 't-fm150': [5e4, 1e4, 5e3, 2e3, 1e3, 500], 'm-tramposos': [500, 100, 50, 20, 10] };
// Reparte una cantidad en billetes: [[valor, cuántos], ...] y lo que no alcanza a formar un billete.
export const billetes = (t, x) => {
  let r = Math.max(0, Math.round(x));
  const f = 10 ** Math.max(0, Math.round(Math.log10(t.ini / 1500))), l = [];
  // Siempre deja cambio de los billetes chicos: con 1,500 da el mismo reparto que el Monopoly clásico.
  const ds = DEN[t.ed] || [500, 100, 50, 20, 10, 5, 1].map((n) => n * f);
  for (const [i, d] of ds.entries()) { const n = Math.max(0, Math.floor((r - (ds[i + 1] || 0) * 2) / d)); if (n) { l.push([d, n]); r -= n * d; } }
  return { l, r };
};

// Expansiones de Hasbro. Títulos y efectos salen de las cartas impresas, traducidos y resumidos por nosotros.
// Lo adaptado para el celular: las ruletas de cárcel y tienda, los porcentajes y las cartas que se activan solas.
export const EXPANSIONES = [
  ['parada', 'Parada Libre: El Gran Premio', 'Lo que pagas de impuestos, multas, cartas y por salir de la cárcel se junta en un pozo. Hay una ruleta, cartas de premio y un auto. Con el auto no pagas renta.'],
  ['carcel', 'Ve a la Cárcel', 'Giras una ruleta para escapar y otra para robarle al banco. Hay cartas de trampas y una Súper Cárcel.'],
  ['venta', 'Todo a la Venta', 'También se compran Salida, los impuestos y las esquinas. Una ruleta te vende cartas y no te pregunta.'],
];
// Peso de cada rareza. Entre más buena la carta, menos sale.
export const RAREZA = { 8: 'Común', 4: 'Rara', 2: 'Épica', 1: 'Legendaria' };
const RO = '#d6131c', VE = '#17803d', AZ = '#0a4fa3', AM = '#ffdf2b', NA = '#f28c1e', NE = '#3a3f4b', MO = '#7b3fa0';
// [texto, efecto, monto en escala de 1,500, color, porcentaje inicial, 1 = premio que baja a la mitad, a un tercio... cada vez que sale]
export const RUEDAS = {
  parada: { n: 'Ruleta de Parada Libre', s: [['Paga 50', 'p', 50, RO, 22], ['Casa gratis', 'h', 0, VE, 14, 1], ['Paga 100', 'p', 100, RO, 18], ['Compra la que quieras', 'l', 0, AZ, 12, 1], ['Paga 150', 'p', 150, RO, 13], ['El auto', 'a', 0, AM, 8, 1], ['Paga 200', 'p', 200, RO, 9], ['Todo el pozo', 'j', 0, NA, 4, 1]] },
  escape: { n: 'Ruleta de escape', s: [['Policía', 'x', 0, NE, 42], ['1 corrupta', 'k', 1, NA, 32], ['2 corruptas', 'k', 2, VE, 16, 1], ['3 corruptas', 'k', 3, AZ, 7, 1], ['Súper corrupta', 'z', 1, AM, 3, 1]] },
  robo: { n: 'Ruleta de robo', s: [['Policía', 'x', 0, NE, 36], ['Robas 50', 'm', 50, NA, 30], ['Robas 100', 'm', 100, VE, 20], ['Robas 200', 'm', 200, AZ, 10, 1], ['Robas 500', 'm', 500, AM, 4, 1]] },
  venta: { n: 'Ruleta de la tienda', s: [['Compra común', 'o', 8, VE, 34], ['Tienda cerrada', 'n', 0, NE, 18], ['Compra rara', 'o', 4, AZ, 17, 1], ['Pierdes una', 'q', 0, RO, 15], ['Quitas una', 't', 0, NA, 8, 1], ['Compra épica', 'o', 2, MO, 6, 1], ['Legendaria', 'o', 1, AM, 2, 1]] },
  premio: { n: 'Ruleta de premios', s: [['Ganas 25', 'm', 25, VE, 30], ['Poder listo', 'r', 0, NA, 10, 1], ['Ganas 50', 'm', 50, AZ, 30], ['Casa gratis', 'h', 0, MO, 8, 1], ['Ganas 100', 'm', 100, RO, 18], ['Ganas 200', 'm', 200, AM, 4, 1]] },
  // Aquí los montos van en moneda internacional.
  loteria: { n: 'Lotería Mexicana', s: [['La Muerte: nada', 'n', 0, NE, 45], ['El Gallo: 100', 'm', 100, VE, 20], ['El Borracho: pones 100', 'b', 100, RO, 16], ['La Luna: casa gratis', 'h', 0, AZ, 9], ['El Catrín: 500', 'm', 500, NA, 5], ['La Sirena: propiedad gratis', 'g', 0, '#0f8f8a', 2], ['El Mundo: 1000', 'm', 1000, MO, 2], ['La Corona: el bote', 'c', 0, AM, 1]] },
};
// Cartas: [id, título, texto, qué pide, rareza, efecto, monto]. Pide: rival, mia, suya, libre (sin dueño), casilla, renta, auto (se activa sola).
export const BONO = [
  ['g01', '¡Otra vez!', 'Giras la ruleta otra vez.', '', 8, 'gira'], ['g02', '¡Casa gratis!', 'Pones una casa gratis en una propiedad tuya. No importa si te faltan otras de ese color.', '', 4, 'obra', 1], ['g03', '¡Propiedad gratis!', 'Escoges una propiedad sin dueño. Es tuya gratis.', 'libre', 2, 'toma'],
  ['g04', '¡A lo verde!', 'Si la ruleta te da el pozo y está vacío, te llevas el auto. Se usa sola.', 'auto', 8, ''], ['g05', '¡Luz verde!', 'En tu siguiente giro de la ruleta de Parada Libre, las partes de pagar se hacen chiquitas. Es más fácil que ganes. Se usa sola.', 'auto', 4, ''], ['g06', '¡Frena!', 'Si un rival usa la carta ¡Bote! o ¡Mejora!, no le funciona. Se usa sola.', 'auto', 8, ''],
  ['g07', '¡Bote!', 'Te llevas todo el dinero del pozo.', '', 1, 'pozo'], ['g08', '¡Reversa!', 'Tu siguiente tiro cuenta 1 menos.', '', 8, 'mas', -1], ['g09', '¡Gírala!', 'Giras la ruleta sin gastar una ficha de giro.', '', 8, 'gira'],
  ['g10', '¡Atajo!', 'Ve a la propiedad que quieras. Si pasas por Salida, cobras.', 'casilla', 4, 'atajo'], ['g11', '¡Llévate dos!', 'Puedes comprar otra propiedad sin dueño. Tú escoges cuál.', '', 4, 'compra'], ['g12', '¡Canje!', 'Das una propiedad tuya y tomas una sin dueño.', 'mialibre', 4, 'canje'],
  ['g13', '¡Mejora!', 'Te llevas el auto. Mientras sea tuyo, no pagas renta.', '', 2, 'auto'], ['g14', '¡Bruum!', 'Tu siguiente tiro cuenta 1 más.', '', 8, 'mas', 1],
];
export const CORRUPCION = [
  ['k01', 'Gato por liebre', 'Das una propiedad tuya y tomas una de un rival. No se vale si alguna es de un color completo.', 'trueque', 4, 'trueque'], ['k02', 'Fraude bancario', 'Le compras una propiedad a un rival por la mitad de lo que cuesta. No puedes si ese jugador ya tiene todas las de ese color.', 'suya', 2, 'mitad'],
  ['k03', 'Soborno', 'Cada rival te paga 10 por cada propiedad que tú tengas.', '', 8, 'soborno', 10], ['k04', 'Arresto ciudadano', 'Si un rival usa contra ti Gato por liebre, Fraude bancario o Soplón, no le funciona y se va a la Súper Cárcel. No sirve si tú estás en la cárcel. Se usa sola.', 'auto', 2, ''],
  ['k05', 'Urbanismo creativo', 'Pones dos casas gratis. No importa si te faltan otras de ese color.', '', 4, 'obra', 2], ['k06', 'Desaloja eso', 'Úsala cuando te cobren renta. No pagas y el dueño se va a la Súper Cárcel.', 'renta', 2, 'desaloja'],
  ['k07', 'Incriminado', 'Si te mandan a la cárcel, va un rival en tu lugar. Sale al azar. Se usa sola.', 'auto', 4, ''], ['k08', 'Información privilegiada', 'Das 2 propiedades tuyas y tomas 2 de un mismo rival. No se vale si alguna es de un color completo.', 'dos', 4, 'dos'],
  ['k09', 'Usurero', 'Cuando un rival paga por salir de la cárcel, también te paga 150 a ti. Se usa sola.', 'auto', 8, ''], ['k10', 'Lavado de dinero', 'Te quedas una propiedad sin dueño y solo pagas 50.', 'libre', 4, 'lavado', 50],
  ['k11', 'Prófugo', 'Ve a la casilla que quieras. Si pasas por Salida, cobras.', 'casilla', 4, 'atajo'], ['k12', 'Hurto menor', 'Le quitas a un rival la última propiedad que compró. Úsala antes de que alguien vuelva a tirar.', '', 1, 'hurto'],
  ['k13', 'Carterista', 'Le quitas un billete a cada rival. Sale al azar cuál.', '', 8, 'billete'], ['k14', 'Alza de renta', 'La siguiente renta que te paguen vale el doble.', '', 8, 'alza'], ['k15', 'Soplón', 'Escoges a un rival y se va a la Súper Cárcel.', 'rival', 4, 'super'],
  ['k16', 'Atraco', 'Úsala cuando te cobren renta. Tú no pagas y el dueño te paga esa renta a ti.', 'renta', 4, 'paga'], ['k17', 'Estafa', 'Das una propiedad tuya y tomas una sin dueño.', 'mialibre', 8, 'canje'],
  ['k18', 'Asalto al tren', 'Vas al siguiente transporte. Si no tiene dueño, es tuyo gratis. Si tiene dueño, él te paga la renta a ti.', '', 2, 'tren'], ['k19', 'Allanamiento', 'Vas a la siguiente propiedad sin dueño. Si quieres, la compras.', '', 8, 'allana'],
];
export const SUPERC = [
  ['s01', 'Subasta falsa', 'Te quedas una propiedad sin dueño y el banco te da lo que cuesta.', 'libre', 2, 'falsa'], ['s02', 'Chantaje', 'Escoges: un rival te paga 150, o cada rival te paga 50.', 'rivalo', 8, 'chantaje'], ['s03', 'Golpe', 'Cada rival te paga 100. El que no pueda se va a la Súper Cárcel.', '', 8, 'golpe', 100],
  ['s04', 'Maquillar cuentas', 'Le das 1 al banco y el banco te da 500.', '', 4, 'banco', 499], ['s05', 'Falsificación', 'Le quitas una propiedad a un rival. Tú escoges cuál.', 'suya', 2, 'roba'], ['s06', 'Estafa a la antigua', 'Compras por 1 una propiedad de un rival. No puedes si ese jugador ya tiene todas las de ese color.', 'suya', 2, 'uno', 1],
  ['s07', 'Untar la mano', 'Compras por 500 un color completo de un rival. Te quedas todas esas propiedades.', 'suya', 1, 'color', 500], ['s08', 'Robo de identidad', 'Te quedas todo el dinero de un rival y ese rival se queda todo el tuyo.', 'rival', 1, 'identidad'], ['s09', 'Gran estafa', 'Pones un hotel gratis en una propiedad tuya. No importa si te faltan otras de ese color.', 'mia', 2, 'hotel'],
  ['s10', 'Obstrucción a la injusticia', 'Si un rival te escoge a ti con una carta de corrupción o de súper corrupción, no le funciona. No sirve contra las cartas que son para todos, ni contra Información privilegiada, ni contra Hurto menor. Se usa sola.', 'auto', 8, ''], ['s11', 'Robo', 'Le quitas una propiedad a cada rival que esté en la cárcel. Sale al azar cuál.', '', 4, 'presos'], ['s12', 'Robo en tienda', 'Le quitas una carta de corrupción a cada rival. Sale al azar cuál.', '', 8, 'limpia'],
];
// Tienda: [id, título, texto, qué pide, rareza, efecto, precio, tipo]. Tipo: h habilidad, u un uso, v victoria.
export const OFERTAS = [
  ['f01', 'Todos los edificios', 'Pones casas y hoteles gratis. Cuando un rival construye, te paga a ti y no al banco.', '', 2, '', 100, 'h'], ['f02', 'Todas las escrituras', 'Las propiedades que compras te salen gratis, menos en subastas y en vaquitas que ya empezaron. Cuando un rival compra una al banco, te paga a ti.', '', 1, '', 375, 'h'], ['f03', 'El banco', 'El banco paga casi todo por ti. Tú sí pagas inversiones, gemas, tesoros, Lotería, casas, quitar hipotecas, partes de vaquitas que ya empezaron y lo que pierdas en eventos.', '', 1, '', 500, 'h'],
  ['f04', 'El dado de compra', 'En la ruleta de la tienda, las partes malas se hacen chiquitas. Es más raro que esté cerrada o que pierdas una carta.', '', 4, '', 275, 'h'], ['f05', 'Casco de oro', 'Puedes poner casas aunque te falten propiedades de ese color.', '', 4, '', 250, 'h'], ['f06', 'El número 7', 'Cuando los dados de un rival suman 7, lo mandas a la casilla que quieras. No importa si los dados son blancos o rojos.', '', 2, '', 300, 'h'], ['f07', 'La bóveda', 'Las cartas de la tienda te salen gratis. Cuando un rival compra una, te paga a ti y no al banco.', '', 2, '', 500, 'h'],
  ['f08', 'Todos los de 50', 'Le quitas a cada rival todos sus billetes de 50.', '', 8, 'cincuentas', 300, 'u'], ['f09', 'Arrebata escrituras', 'Le quitas a cada rival su propiedad más barata.', '', 2, 'arrebata', 200, 'u'], ['f10', 'Inmueble gratis', 'Pones una casa gratis en una propiedad tuya. No importa si te faltan otras de ese color.', '', 8, 'obra', 25, 'u', 1], ['f11', 'Subasta inmediata', 'Vas a la siguiente propiedad sin dueño. Todos ofrecen dinero y se la queda quien ofrezca más.', '', 8, 'subasta', 25, 'u'], ['f12', 'Monopolio inmediato', 'Compras todas las propiedades de un color. A cada dueño le pagas lo que cuesta la suya. Las que no tienen dueño se las pagas al banco.', 'grupo', 2, 'monopolio', 50, 'u'], ['f13', 'Mochila propulsora', 'Ve a la casilla que quieras. Si pasas por Salida, cobras.', 'casilla', 8, 'atajo', 150, 'u'],
  ['f14', 'Barrida total', 'Ganas la partida si tienes 8 propiedades.', '', 2, '', 350, 'v'], ['f15', 'Dobles', 'Ganas la partida si alguien saca dos dados iguales 3 veces seguidas.', '', 4, '', 50, 'v'], ['f16', 'Salida a ganar', 'Ganas la partida si caes justo en Salida.', '', 4, '', 200, 'v'], ['f17', 'Bicampeón', 'Ganas la partida si tienes 2 colores completos.', '', 2, '', 300, 'v'], ['f18', 'Búsqueda del éxito', 'Ganas la partida si tienes estas cuatro: un transporte, una esquina, un servicio y un impuesto.', '', 4, '', 250, 'v'], ['f19', 'Triunfo ferroviario', 'Ganas la partida si tienes 4 transportes.', '', 2, '', 225, 'v'], ['f20', 'Vuelta de la victoria', 'Ganas la partida si pones un hotel en la calle más cara de un tablero.', '', 2, '', 325, 'v'],
];
// Una carta de victoria solo sirve cuando su dueño ya cobró Salida estas veces.
export const VUELTAS = 3;

// Franjas de color de las escrituras: [fondo, texto]
export const FRANJA = [['#7b4a2d', '#fff'], ['#a6dcf5', '#111'], ['#d63a8e', '#fff'], ['#f28c1e', '#111'], ['#d6131c', '#fff'], ['#ffdf2b', '#111'], ['#17803d', '#fff'], ['#0a4fa3', '#fff'], ['#111', '#fff'], ['#e6e6e0', '#111'], ['#9bd84f', '#111'], ['#6b3fa0', '#fff']];
