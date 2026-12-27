// Divisas, inversiones y Lotería: lo que comparten el banco y la pantalla.
// INTER ya no se usa en el juego: solo queda para leer movimientos de mesas viejas.
export const INTER = { id: 'int', n: 'Dinero de antes', sim: '◆', ini: 1500, ed: '' };

// Fondos: [clave, nombre, qué lo mueve, riesgo, qué tan brava es, de 0 a 22, color]
export const FONDOS = [
  ['ahorro', 'Guardadito', 'Tu dinero está seguro en Banco Azteca. Crece 8 % cada vez que cobras Salida. Lo sacas cuando quieras.', 'Seguro', 0, '#0a5aa8'],
  ['wal', 'Walmart de México', 'Sube cuando alguien compra una propiedad. Si quien compra tiene estas acciones, no sube.', 'Tranquilo', 3, '#0053e2'],
  ['amx', 'América Móvil', 'Es la dueña de Telcel. Se mueve sola y despacio.', 'Tranquilo', 3, '#0a3a7a'],
  ['casas', 'Consorcio Ara', 'Hace casas. Sube cuando alguien pone casas y baja cuando alguien las vende. Si quien pone la casa tiene estas acciones, no sube.', 'Tranquilo', 3, '#17803d'],
  ['fem', 'FEMSA', 'Es la dueña de Oxxo. Sube cuando alguien cobra Salida.', 'Se mueve', 5, '#b5121b'],
  ['bim', 'Grupo Bimbo', 'Sube cuando alguien saca dobles con los dados.', 'Se mueve', 5, '#0b3d91'],
  ['nor', 'Banorte', 'Sube cuando alguien hipoteca. Si quien lo hace tiene estas acciones, no sube.', 'Se mueve', 6, '#d3122a'],
  ['trenes', 'Volaris', 'Sube cuando alguien paga renta en un tren, una aerolínea u otro transporte.', 'Se mueve', 6, '#7a1fa2'],
  ['cmx', 'Cemex', 'Vende cemento. Sube cuando alguien construye y baja cuando alguien vende una construcción. Si quien construye tiene estas acciones, no sube.', 'Arriesgado', 8, '#023185'],
  ['hoteles', 'FibraHotel', 'Sube mucho cuando alguien pone un hotel y baja cuando alguien lo vende. Si quien lo pone tiene estas acciones, no sube.', 'Arriesgado', 10, '#a4161a'],
];
// Cómo se llama cada una en la Bolsa Mexicana, y su logo si lo tenemos. Los precios los inventa el juego.
export const ACCIONES = { wal: { clave: 'WALMEX' }, amx: { clave: 'AMX', logo: 'l-telcel' }, casas: { clave: 'ARA' }, fem: { clave: 'FEMSA', logo: 'l-oxxo' }, bim: { clave: 'BIMBO', logo: 'l-bimbo' }, nor: { clave: 'GFNORTE' }, trenes: { clave: 'VOLAR' }, cmx: { clave: 'CEMEX', logo: 'l-cemex' }, hoteles: { clave: 'FIHO' } };
// Gemas: [clave, nombre, precio base en escala de 1,500, qué tan brava es, de 0 a 22, color]
export const GEMAS = [
  ['espacio', 'Gema del Espacio', 250, 7, '#2467d1'], ['mente', 'Gema de la Mente', 300, 9, '#e0ae00'], ['tiempo', 'Gema del Tiempo', 350, 11, '#17803d'],
  ['realidad', 'Gema de la Realidad', 400, 14, '#d6131c'], ['poder', 'Gema del Poder', 500, 17, '#7b3fa0'], ['alma', 'Gema del Alma', 600, 22, '#e2700f'],
];
import { reglaDe, devuelta } from './cajas.mjs';
// Tesoros, uno de cada uno: [clave, nombre, precio base, su número, qué hace]. {} es dinero. Cada uno hace algo distinto.
export const JOYAS = [
  ['garras', 'Garras de acero', 60, 100, 'El banco te regresa lo que pagas por salir de la cárcel.'],
  ['escudo', 'Escudo de vibranio', 200, 20, 'Cuando pagas una renta, el banco te regresa 20 %.'],
  ['reloj', 'Reloj al revés', 200, 30, 'Cuando los dados te mandan para atrás, el banco te da {30}. Si escogieron que los dados no manden para atrás, te lo da cuando sumas 5 o menos.'],
  ['telarana', 'Lanzatelarañas', 250, 25, 'Cuando otro jugador cobra Salida, te da {25} de su dinero.'],
  ['suertudo', 'Dado de la suerte', 250, 35, 'Cuando sacas dobles, el banco te da {35}.'],
  ['varita', 'Varita escarlata', 250, 50, 'Cuando un evento te hace pagarle al banco, pagas la mitad.'],
  ['punos', 'Puños gigantes', 300, 20, 'Cuando construyes, el banco te regresa 20 % de lo que le pagaste. No sirve si en tu juego el banco te regresa todo al vender casas.'],
  ['collar', 'Collar de pantera', 300, 80, 'Cuando usas tu poder, el banco te da {80}.'],
  ['ojo', 'Ojo místico', 300, 50, 'Si una carta te quita dinero, el banco te regresa la mitad. Si una carta te da dinero, el banco te da la mitad más.'],
  ['martillo', 'Martillo del trueno', 350, 20, 'Cuando te pagan una renta, el banco te da 20 % más.'],
  ['cubo', 'Cubo cósmico', 500, 45, 'Cuando cobras Salida, se tira un dado. El banco te da {45} por cada punto.'],
  ['reactor', 'Reactor de energía', 600, 175, 'Cuando cobras Salida, el banco te da {175}.'],
];
export const queHace = (j, f = (x) => 'M' + x) => j[4].replace(/\{(\d+)\}/g, (_, x) => f(Number(x)));
// Hay tesoros que no sirven en todas las mesas: sin construcciones, los puños no hacen nada; si los dados se tiran en la mesa, nadie va para atrás.
export const sirveJoya = (k, tabs, exp = {}) => (k === 'punos' ? tabs.some((t) => devuelta(t) <= 0.5 && t.cat?.some((q) => q.hc > 0)) : k === 'garras' ? !!exp.carcel || tabs.some((t) => reglaDe(t).cel?.p !== 0) : k === 'reloj' ? tabs.some((t) => !t.mesa) : true);
export const ARREBATO = 30; // % que sube el precio cada vez que alguien lo arrebata
export const EMPENO = 60; // % del precio base que da la casa de empeño
export const PASO = 10; // una propiedad se compra completa o en partes de 10 en 10 %
export const OFRECE = [100, 125, 150, 200]; // % del precio que puedes ofrecer por la parte de alguien
export const REMATE = 50; // % de su valor que da el banco por tu parte
export const COMISION = 2; // % al sacar dinero de lo que sube y baja
export const CHASQUIDO = 10; // % de su dinero que cada rival le da a quien junta las seis gemas
export const BOTE = 2000; // premio mayor con el que arranca La Corona
export const AHORRO = 8; // % por cada Salida
// --- Mercado de divisas. 1 es lo que valía cada moneda al empezar. Se mueve con el reloj y al azar, y poco a poco jala hacia 1.
export const FX = { piso: 0.6, techo: 1.6, jala: 0.01, paso: 0.004, ruido: 0.005, pico: 0.02 };
export const CUOTA = 2; // % que cobra el banco por cambiar. Pagar con cualquier dinero no cobra nada.
export const FXSUBE = ['llegaron muchos turistas', 'el banco compró muchas', 'hubo buenas noticias del tablero', 'todos la andan buscando'], FXBAJA = ['el banco imprimió billetes de más', 'corrió un rumor feo', 'mucha gente la cambió por otra', 'hubo malas noticias del tablero'];
// Con cuál conviene pagar c: el que hoy vale más y alcanza solo. Si casi empatan, el de donde estás. Lo usan el banco y la pantalla.
export const conviene = (ids, div, fx, aqui, c) => { const hay = ids.filter((k) => div[k] > 0), ok = hay.filter((k) => div[k] >= c), l = ok.length ? ok : hay.length ? hay : [aqui], m = Math.max(...l.map(fx)); return l.includes(aqui) && fx(aqui) > m - 0.01 ? aqui : l.find((k) => fx(k) === m); };
export const CAMBIO = [
  'El dinero de cada tablero es distinto. Por eso ves otro número en cada tarjeta. Al empezar, todas te alcanzan para lo mismo.',
  'Cada tablero usa su propio dinero.', 'Puedes pagar con el que quieras. La app hace la cuenta.', 'Cada dinero sube y baja de valor solo, al azar.', 'Flecha verde: ese dinero sube. Con él alcanza para más.', 'Flecha roja: ese dinero baja. Con él alcanza para menos.', 'Carita verde: ese dinero es el mejor para pagar.', 'Carita roja: con ese dinero gastas de más.', 'Antes de pagar ves cuánto tienes, cuánto pagas y cuánto te queda.', 'En los eventos también escoges con cuál apuestas o pagas.', 'Quien cobra recibe el mismo dinero con el que le pagaron.', `Cambiar un dinero por otro cuesta ${CUOTA} %. Pagar no cuesta nada extra.`,
];

// --- Cómo se mueve la bolsa. Fiebre: de -1 (todos con miedo) a 1 (burbuja). r = brinco máximo del fondo o la gema.
export const JALON = 2; // % que sube el precio con cada gema comprada, y baja con cada una vendida. En los fondos, 2 % por cada fortuna inicial metida.
export const PULSO = 10; // segundos entre un precio y el siguiente. La bolsa va con el reloj, no con los turnos.
export const LOTE = 100; // lo que cuesta un boleto de la Lotería. PISO hace que ninguna gema valga menos.
export const PISO = 0.45, TECHO = 5; // de su precio base
export const picoDe = (r) => Math.min(0.6, 0.04 + r * 0.02); // el salto más grande que puede dar de golpe
const G = 1 + JALON / 100, L = Math.log(G);
// Comprar varias sube el precio pieza por pieza; vender lo baja igual. Así partir la compra no deja ganancia.
export const cuestan = (p, b, n) => { let c = 0; for (let i = 0; i < n; i++) { c += p; p = Math.min(b * TECHO, p * G); } return Math.ceil(c - 1e-6) * 100; };
export const dejan = (p, b, n) => { let c = 0; for (let i = 0; i < n; i++) { c += p; p = Math.max(b * PISO, p / G); } return Math.floor((c * 100 * (100 - COMISION)) / 100); };
// Fondos: I es el dinero inicial. partesDe da cuántas partes compras con c; sacas da lo que recibes, antes de comisión, por partes que valen v.
export const partesDe = (I, p, c) => ((1 - G ** (-c / I)) * I) / (p * L), sacas = (I, v) => (I / L) * Math.log(1 + (v * L) / I);
export const ANIMO = { sube: ['Va subiendo', 'Puede caer de repente'], baja: ['Va bajando', 'Puede subir de repente'], calma: ['Se mantiene', 'Casi no se mueve'] };
export const PORQUE = [
  ['Rachas', 'A veces el precio sube un rato, a veces se queda igual y a veces baja. Cuánto dura sale al azar.'],
  ['Picos', 'El precio puede subir o bajar mucho de repente. Nadie sabe cuándo y la app no avisa.'],
  ['Compras y ventas', 'Si un jugador compra, el precio sube. Si vende, baja. Mientras más compra o vende, más se mueve.'],
  ['Van juntas', 'Cuando una gema sube o baja, casi siempre las otras también.'],
];
// Noticias: [buenas, malas]. Las de gemas parecen de cripto; las de fondos, de empresas.
export const NOTAS = {
  gema: [['una tienda grande ya las acepta', 'alguien muy rico compró muchísimas', 'un famoso las recomendó', 'un banco empezó a comprar gemas'], ['unos hackers entraron a una tienda de gemas', 'alguien muy rico vendió todas las suyas', 'un país las prohibió', 'corrió el rumor de que eran falsas']],
  wal: [['hubo ventas enormes', 'abrió muchas tiendas nuevas'], ['la gente compró menos', 'cerró varias tiendas']],
  amx: [['más gente cambió de celular', 'mejoró su señal'], ['se cayó la red', 'mucha gente cambió de compañía']],
  fem: [['hizo mucho calor y vendió más refrescos', 'abrió muchas tiendas'], ['subió el precio del azúcar', 'llovió y nadie salió a comprar']],
  bim: [['a todos les gustó su pan nuevo', 'vendió más en otros países'], ['subió el precio del trigo', 'se descompuso una fábrica']],
  nor: [['más gente abrió su cuenta', 'todos pagaron a tiempo'], ['mucha gente no pagó sus deudas', 'se cayó su aplicación']],
  cmx: [['van a construir una carretera', 'hay muchas obras nuevas'], ['se pararon varias obras', 'subió el precio de la luz']],
  casas: [['ahora es más barato pedir prestado para una casa', 'hay más gente buscando casa'], ['ahora es más caro pedir prestado para una casa', 'sobran casas sin vender']],
  trenes: [['viene puente y todos viajan', 'bajó la gasolina'], ['hay huelga de transportes', 'subió la gasolina']],
  hoteles: [['empezó la temporada alta', 'anunciaron un concierto enorme'], ['se cancelaron las vacaciones', 'poca gente apartó cuarto']],
};
