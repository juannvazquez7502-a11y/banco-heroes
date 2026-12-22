// Divisas, inversiones y Lotería: lo que comparten el banco y la pantalla.
// La moneda internacional vale igual en toda la mesa: 1,500 es el dinero inicial de cualquier caja.
export const INTER = { id: 'int', n: 'Moneda internacional', sim: 'I$', ini: 1500, ed: '' };

// Fondos: [clave, nombre, qué lo mueve, riesgo, brinco máximo por tiro en %, color]
export const FONDOS = [
  ['ahorro', 'El cochinito', 'Aquí tu lana está segura. Crece 3 % cada vez que cobras Salida.', 'Sin bronca', 0, '#0a5aa8'],
  ['casas', 'Fondo Casitas', 'Son acciones de constructoras. Suben cuando alguien pone casas y bajan cuando las remata.', 'Tranqui', 3, '#17803d'],
  ['trenes', 'Fondo Transportes', 'Son acciones de trenes y aerolíneas. Suben cuando alguien paga renta en un transporte.', 'Se mueve', 6, '#5b6675'],
  ['hoteles', 'Fondo Hoteles', 'Son acciones de cadenas de hoteles. Pegan el brinco cuando aparece un hotel.', 'Agárrate', 10, '#d6131c'],
];
// Gemas: [clave, nombre, precio base en moneda internacional, brinco máximo por tiro en %, color]
export const GEMAS = [
  ['espacio', 'Gema del Espacio', 250, 7, '#2467d1'], ['mente', 'Gema de la Mente', 300, 9, '#e0ae00'], ['tiempo', 'Gema del Tiempo', 350, 11, '#17803d'],
  ['realidad', 'Gema de la Realidad', 400, 14, '#d6131c'], ['poder', 'Gema del Poder', 500, 17, '#7b3fa0'], ['alma', 'Gema del Alma', 600, 22, '#e2700f'],
];
// Objetos únicos: [clave, nombre, precio base, lo que paga en cada Salida, icono]
export const JOYAS = [
  ['escudo', 'Escudo de vibranio', 200, 20, 'candado'], ['telarana', 'Lanzatelarañas', 250, 26, 'zapato'], ['martillo', 'Martillo del trueno', 350, 38, 'martillo'],
  ['ojo', 'Ojo místico', 450, 52, 'globo'], ['reactor', 'Reactor de energía', 600, 75, 'servicio'],
];
export const ARREBATO = 30; // % que sube el precio cada vez que alguien lo arrebata
export const EMPENO = 60; // % del precio base que da la casa de empeño
export const PASO = 10; // una propiedad se compra completa o en partes de 10 en 10 %
export const REMATE = 50; // % de su valor que da el banco por tu parte
export const COMISION = 2; // % al sacar dinero de lo que sube y baja
export const CHASQUIDO = 10; // % de su dinero que cada rival le da a quien junta las seis gemas
export const BOTE = 2000; // premio mayor con el que arranca La Corona
export const AHORRO = 3; // % por cada Salida
export const CASAS = 32, HOTELES = 12; // piezas del banco por tablero

// --- Cómo se mueve la bolsa. Fiebre: de -1 (todos con miedo) a 1 (burbuja). r = brinco máximo del fondo o la gema.
export const JALON = 2; // % que sube el precio cuando alguien compra, y baja cuando vende. Igual a la comisión: comprar y vender al momento no deja ganancia.
export const truena = (f, r) => ({ p: 0.01 + 0.12 * f * f, x: Math.min(0.65, (0.2 + 0.4 * Math.abs(f)) * (0.45 + 0.55 * Math.min(1, r / 22))) });
export const humor = (f) => (f > 0.65 ? ['Burbuja', 'Todos quieren entrar. Sube rápido, pero puede tronar en cualquier tiro.', 'rojo'] : f > 0.25 ? ['Se está calentando', 'Hay más gente comprando que vendiendo.', 'ambar'] : f < -0.4 ? ['Pánico', 'Todos venden. Baja poco a poco, pero puede rebotar de golpe.', 'azul'] : f < -0.15 ? ['Hay miedo', 'Hay más gente vendiendo que comprando.', 'azul'] : ['En calma', 'Compradores y vendedores están parejos.', 'verde']);
export const PORQUE = [
  ['Hay pocas', 'Si muchos quieren comprar y nadie vende, el precio sube. Si todos venden, baja.'],
  ['La gente se emociona', 'Cuando algo sube, más gente compra para no quedarse fuera. Así se infla una burbuja.'],
  ['La burbuja truena', 'Llega un momento en que ya nadie compra más caro. Unos venden, los demás se asustan y el precio se desploma.'],
  ['Las noticias', 'Un rumor, un hackeo o una nueva ley la mueven en un instante.'],
  ['Se contagian', 'Las gemas suelen subir y bajar juntas, como las criptos con el bitcoin.'],
];
// Noticias: [buenas, malas]. Las de gemas parecen de cripto; las de fondos, de empresas.
export const NOTAS = {
  gema: [['una tienda grande ya las acepta', 'una ballena compró muchísimas', 'un famoso las recomendó', 'un banco abrió un fondo de gemas'], ['hackearon una casa de cambio', 'una ballena vendió todas las suyas', 'un país las prohibió', 'corrió el rumor de que eran falsas']],
  casas: [['bajaron los créditos para vivienda', 'hay más gente buscando casa'], ['subieron los créditos para vivienda', 'sobran casas sin vender']],
  trenes: [['viene puente y todos viajan', 'bajó la gasolina'], ['hay huelga de transportes', 'subió la gasolina']],
  hoteles: [['empezó la temporada alta', 'anunciaron un concierto enorme'], ['se cancelaron las vacaciones', 'cayeron las reservaciones']],
};
