// Divisas, inversiones y Lotería: lo que comparten el banco y la pantalla.
// La moneda internacional vale igual en toda la mesa: 1,500 es el dinero inicial de cualquier caja.
export const INTER = { id: 'int', n: 'Dinero para todos los tableros', sim: '◆', ini: 1500, ed: '' };

// Fondos: [clave, nombre, qué lo mueve, riesgo, qué tan brava es, de 0 a 22, color]
export const FONDOS = [
  ['ahorro', 'El cochinito', 'Aquí tu dinero está seguro. Crece 8 % cada vez que cobras Salida.', 'Seguro', 0, '#0a5aa8'],
  ['casas', 'Fondo Casitas', 'Vale más cuando alguien pone casas. Vale menos cuando alguien las vende. Si quien pone la casa tiene de este fondo, no sube.', 'Tranquilo', 3, '#17803d'],
  ['trenes', 'Fondo Transportes', 'Vale más cuando alguien paga renta en un tren, una aerolínea u otro transporte.', 'Se mueve', 6, '#5b6675'],
  ['hoteles', 'Fondo Hoteles', 'Sube mucho cuando alguien pone un hotel. Si quien lo pone tiene de este fondo, no sube. Baja cuando alguien vende un hotel.', 'Arriesgado', 10, '#d6131c'],
];
// Gemas: [clave, nombre, precio base en moneda internacional, qué tan brava es, de 0 a 22, color]
export const GEMAS = [
  ['espacio', 'Gema del Espacio', 250, 7, '#2467d1'], ['mente', 'Gema de la Mente', 300, 9, '#e0ae00'], ['tiempo', 'Gema del Tiempo', 350, 11, '#17803d'],
  ['realidad', 'Gema de la Realidad', 400, 14, '#d6131c'], ['poder', 'Gema del Poder', 500, 17, '#7b3fa0'], ['alma', 'Gema del Alma', 600, 22, '#e2700f'],
];
// Objetos únicos: [clave, nombre, precio base, lo que paga en cada Salida, icono]
export const JOYAS = [
  ['escudo', 'Escudo de vibranio', 200, 50, 'candado'], ['telarana', 'Lanzatelarañas', 250, 65, 'zapato'], ['martillo', 'Martillo del trueno', 350, 95, 'martillo'],
  ['ojo', 'Ojo místico', 450, 125, 'globo'], ['reactor', 'Reactor de energía', 600, 175, 'servicio'],
];
export const ARREBATO = 30; // % que sube el precio cada vez que alguien lo arrebata
export const EMPENO = 60; // % del precio base que da la casa de empeño
export const PASO = 10; // una propiedad se compra completa o en partes de 10 en 10 %
export const OFRECE = [100, 125, 150, 200]; // % del precio que puedes ofrecer por la parte de alguien
export const REMATE = 50; // % de su valor que da el banco por tu parte
export const COMISION = 2; // % al sacar dinero de lo que sube y baja
export const CHASQUIDO = 10; // % de su dinero que cada rival le da a quien junta las seis gemas
export const BOTE = 2000; // premio mayor con el que arranca La Corona
export const AHORRO = 8; // % por cada Salida
export const CASAS = 32, HOTELES = 12; // piezas del banco por tablero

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
  gema: [['una tienda grande ya las acepta', 'una ballena compró muchísimas', 'un famoso las recomendó', 'un banco abrió un fondo de gemas'], ['hackearon una casa de cambio', 'una ballena vendió todas las suyas', 'un país las prohibió', 'corrió el rumor de que eran falsas']],
  casas: [['bajaron los créditos para vivienda', 'hay más gente buscando casa'], ['subieron los créditos para vivienda', 'sobran casas sin vender']],
  trenes: [['viene puente y todos viajan', 'bajó la gasolina'], ['hay huelga de transportes', 'subió la gasolina']],
  hoteles: [['empezó la temporada alta', 'anunciaron un concierto enorme'], ['se cancelaron las vacaciones', 'cayeron las reservaciones']],
};
