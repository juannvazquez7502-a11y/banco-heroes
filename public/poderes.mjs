// Personajes y poderes. De aquí salen los textos y los números que usan el banco, la app y el manual.
// Montos en escala de 1,500: lo que va entre llaves, como {40}, se convierte a la moneda de cada tablero.
// Familias: V = Marvel, M = Monopoly, T = Turista. Sirve para el personaje y para el tablero.
export const FAMILIAS = { V: 'Marvel', M: 'Monopoly', T: 'Turista' };
export const familia = (ed) => (/^(t-marvel\d*|m-marvel|m-avengers|m-spider|m-wakanda)$/.test(ed || '') ? 'V' : /^t-/.test(ed || '') ? 'T' : 'M');

export const ESPERA = 35; // lo que da el banco si llegas a Salida sin haber usado tu poder
export const VUELTA = 24; // sin mapa: casillas que deben sumar tus tiros para recargar el poder
export const MINUTOS = 5; // con los dados en la mesa: lo que tarda en recargarse
export const EN_MESA = 40; // lo que pagan los poderes de moverse donde la app no tira los dados
const POR = 10, TOPE = 40; // por cada gema, tesoro o divisa, y lo más que suman

// cu: boton = lo usas en tu turno, renta = sale el botón al cobrarte, solo = se activa sin tocar nada.
// v: números del poder. x: extra en cada familia de tablero, [tipo, monto, monto si ese tablero no lo tiene, monto donde hay niveles de renta].
export const PODERES = {
  spider: { caja: 1, n: 'Spider-Man', f: 'V', c: '#c8161d', t: 'Columpio', cu: 'boton', mueve: 1, v: [2, 20], d: 'Tu próximo tiro avanza 2 casillas más y cobras {20}.', x: { V: ['azar', 15], M: ['compra', 30], T: ['renta', 30] } },
  iron: { caja: 1, n: 'Iron Man', f: 'V', c: '#1746a2', t: 'Armadura', cu: 'renta', v: [100], d: 'Pagas la mitad de una renta. El banco pone la otra mitad, hasta {100}.', x: { V: ['gemas', 40], M: ['compra', 45], T: ['banco', 50] } },
  hulk: { n: 'Hulk', f: 'V', c: '#2b7a3d', t: '¡Aplasta!', cu: 'boton', mueve: 1, v: [10], d: 'Tiras otra vez, pero le pagas {10} a cada rival por los destrozos. Ese tiro no gira ruletas.', x: { V: ['rico', 60], M: ['forzar', 20, 70, 10], T: ['banco', 70] } },
  thor: { n: 'Thor', f: 'V', c: '#7a2f9b', t: 'Martillazo', cu: 'boton', v: [3], d: 'Mandas a un rival 3 casillas atrás y ahí le toca lo que caiga.', x: { V: ['tesoro', 15], M: ['banco', 20, 20, 5], T: ['bote', 40] } },
  marvel: { n: 'Capitana Marvel', f: 'V', c: '#b34700', t: 'Vuelo cósmico', cu: 'boton', v: [40, 10], d: 'Cobras {40}. O, si ya cobraste Salida alguna vez, vuelas al inicio de otro tablero y cobras {10}.', x: { V: ['gemas', 20], M: ['vuelo', 40, 25], T: ['divisas', 10] } },
  panther: { caja: 1, n: 'Black Panther', f: 'V', c: '#4a4f63', t: 'Vibranio', cu: 'boton', v: [45], d: 'Cobras {45} del banco, seguro y sin condiciones.', x: { V: ['tesoro', 20], M: ['compra', 30], T: ['cocho', 30] } },
  cap: { n: 'Capitán América', f: 'V', c: '#00707a', t: 'Escudo', cu: 'renta', v: [45], d: 'Anulas una carta, o tapas hasta {45} de una renta o un impuesto.', x: { V: ['banco', 35], M: ['renta', 30], T: ['socio', 20] } },
  strange: { n: 'Doctor Strange', f: 'V', c: '#a81560', t: 'Regresa el tiempo', cu: 'boton', v: [25], d: 'Cambias la carta que te salió por otra. Si no sacaste carta, cobras {25}.', x: { V: ['gemas', 45], M: ['banco', 20, 20, 5], T: ['bote', 35] } },
  starlord: { caja: 1, n: 'Star-Lord', f: 'V', c: '#8a3b12', t: 'Botín galáctico', cu: 'boton', v: [20, 25], d: 'Un rival al azar te da {20} y el banco te pone {25}.', x: { V: ['tesoro', 20], M: ['compra', 30], T: ['divisas', 8] } },
  wolverine: { caja: 1, n: 'Wolverine', f: 'V', c: '#7a6200', t: 'Se cura solo', cu: 'boton', v: [30, 65], d: 'El banco te regresa la mitad de lo último que le pagaste a un rival. Mínimo {30} y máximo {65}.', x: { V: ['banco', 25], M: ['renta', 30], T: ['cocho', 30] } },
  wanda: { caja: 1, n: 'Wanda', f: 'V', c: '#b01030', t: 'Magia del caos', cu: 'boton', v: [45, 110], d: 'Un dado decide: con 1 no pasa nada, del 2 al 5 cobras {45} y con 6 cobras {110}.', x: { V: ['gemas', 20], M: ['compra', 30], T: ['azar', 25] } },
  jean: { caja: 1, n: 'Jean Grey', f: 'V', c: '#0f6b3c', t: 'Telequinesis', cu: 'boton', mueve: 1, v: [1, 45], d: 'Tu próximo tiro avanza 1 casilla más y te llevas un vale de {45} para tu próxima renta o impuesto.', x: { V: ['gemas', 25], M: ['compra', 30], T: ['cocho', 30] } },
  widow: { caja: 1, n: 'Black Widow', f: 'V', c: '#23262f', t: 'Doble agente', cu: 'boton', v: [30, 25], d: 'Cobras {30}, y la próxima renta que cobres trae {25} extra del banco.', x: { V: ['tesoro', 20], M: ['renta', 30], T: ['socio', 20] } },
  sombrero: { n: 'Sombrero', f: 'M', c: '#2f3440', t: 'Magnate', cu: 'boton', v: [10, 60], d: 'Cobras {10} por cada propiedad tuya, también las de vaquita. Máximo {60}.', x: { V: ['rico', 15], M: ['compra', 40], T: ['socio', 10] } },
  coche: { n: 'Coche', f: 'M', c: '#b3261e', t: 'Arrancón', cu: 'boton', mueve: 1, v: [], d: 'En tu próximo tiro los dos dados salen blancos: nada de reversa.', x: { V: ['compra', 35], M: ['mas', 25], T: ['banco', 35] } },
  zapato: { n: 'Zapato', f: 'M', c: '#7b4a1e', t: 'Kilometraje', cu: 'boton', v: [5], d: 'Cobras {5} por cada punto de tu último tiro. Los rojos también cuentan.', x: { V: ['azar', 10], M: ['cobra', 30], T: ['divisas', 8] } },
  perrito: { n: 'Perrito', f: 'M', c: '#8a5a00', t: 'Perro guardián', cu: 'solo', v: [50], d: 'Cuando otro cobra Salida, el banco te da {50} a ti.', x: { V: ['tesoro', 25], M: ['socio', 25], T: ['gemas', 10] } },
  barco: { n: 'Barco', f: 'M', c: '#14607a', t: 'Contrabando', cu: 'boton', v: [45], d: 'La próxima renta que cobres trae {45} extra del banco.', x: { V: ['cocho', 30], M: ['compra', 30], T: ['divisas', 8] } },
  gato: { n: 'Gatita', f: 'M', c: '#a03a6b', t: 'Siete vidas', cu: 'renta', v: [150], d: 'Al pagar una renta se echa un volado. Si ganas, el banco pone hasta {150}.', x: { V: ['gemas', 45], M: ['renta', 50], T: ['azar', 50] } },
  dedal: { n: 'Dedal', f: 'M', c: '#5b6675', t: 'Costurera', cu: 'solo', v: [60, 30], d: 'Tu próxima propiedad, vaquita o casa te sale hasta {60} más barata. Se guarda si ahorras menos de {30}. No cuenta en subastas ni al comprarle a otro jugador.', x: { V: ['compra', 20], M: ['nivel', 0, 15], T: ['compra', 10] } },
  avion: { n: 'Avión', f: 'T', c: '#1f5fbf', t: 'Viento a favor', cu: 'boton', mueve: 1, v: [4], d: 'Tu próximo tiro avanza 4 casillas más.', x: { V: ['renta', 45], M: ['vuelo', 40, 35], T: ['cocho', 35] } },
  maleta: { n: 'Maleta', f: 'T', c: '#8c4a12', t: 'Guardadito', cu: 'boton', v: [45], d: 'El banco mete {45} a tu Cochinito.', x: { V: ['gemas', 30], M: ['forzar', 90, 30], T: ['compra', 30] } },
  pasaporte: { n: 'Pasaporte', f: 'T', c: '#12543a', t: 'Pase diplomático', cu: 'boton', v: [50], d: 'Sales gratis de la cárcel. Si estás libre o en la Súper Cárcel, cobras {50}.', x: { V: ['renta', 30], M: ['banco', 25], T: ['divisas', 10] } },
  camara: { n: 'Cámara', f: 'T', c: '#5a3d9a', t: 'Fotocopia', cu: 'boton', v: [30, 60], d: 'Cobras lo mismo que el último pago del banco a un rival. Mínimo {30} y máximo {60}.', x: { V: ['rico', 10], M: ['banco', 20], T: ['socio', 15] } },
  brujula: { n: 'Brújula', f: 'T', c: '#0b6e64', t: 'Rumbo fijo', cu: 'boton', mueve: 1, v: [], d: 'La próxima vez que tus dados te manden para atrás, vas para adelante.', x: { V: ['azar', 20], M: ['forzar', 56, 30], T: ['renta', 30] } },
  boleto: { n: 'Boleto', f: 'T', c: '#b0184a', t: 'Cachito', cu: 'boton', v: [[60, 0], [28, 100], [12, 150]], d: 'Raspas y a ver: 60 % nada, 28 % cobras {100} y 12 % cobras {150}.', x: { V: ['bote', 15], M: ['gemas', 20], T: ['cocho', 25] } },
};
// Cuándo se usa, en palabras.
export const cuando = (k) => ({ cap: 'El botón sale cuando te cobran o te sale una carta.', strange: 'Lo usas en tu turno o cuando te sale una carta.', hulk: 'Lo usas después de tirar.', zapato: 'Lo usas después de tirar.', thor: 'Lo usas después de tirar.' })[k] || (PODERES[k].mueve ? 'Lo usas antes de tirar.' : { boton: 'Lo usas en tu turno.', renta: 'El botón sale cuando te cobran una renta.', solo: 'Se activa solo.' }[PODERES[k].cu]);

// Lo que ya usaban la app y las pruebas: [nombre, poder, color].
export const HEROES = Object.fromEntries(Object.entries(PODERES).map(([k, p]) => [k, [p.n, p.t, p.c]]));

const hay = { nivel: (t) => t.cat.some((e) => e.k === 'n'), vuelo: (t) => t.cas?.includes('V'), forzar: (t) => t.cas?.includes('X'), mas: (t) => !t.mesa };
// Extra que vale en este tablero: si no tiene niveles, vuelos o intercambio forzado, paga el banco.
export const extraEn = (k, t) => { const [e, x, y, n] = PODERES[k].x[familia(t.ed)]; if (n && hay.nivel(t)) return ['banco', n]; return hay[e] && !hay[e](t) ? ['banco', y ?? x] : [e, x, y]; };
export const conTope = (x, n) => Math.min(Math.max(TOPE, x), x + POR * n);
export const porDivisa = (x, n) => Math.min(TOPE, x * n);
const TEXTO = {
  banco: (x) => `cobras {${x}} del banco`, rico: (x) => `el rival con más dinero te da {${x}}`, azar: (x) => `un rival al azar te da {${x}}`,
  compra: (x) => `te llevas un vale de {${x}} para tu próxima compra al banco, vaquita o casa`, renta: (x) => `te llevas un vale de {${x}} para tu próxima renta o impuesto`,
  cobra: (x) => `tu próxima renta cobrada trae {${x}} extra del banco`, vuelo: (x) => `te llevas un vale de {${x}} para tu próximo vuelo`, forzar: (x) => `tu próximo intercambio forzado te paga {${x}}`,
  nivel: (x, y) => `tu propiedad más barata sube un nivel; si no se puede, cobras {${y}}`, socio: (x) => `te regalan 10 % de una vaquita barata; si no hay, cobras {${x}}`, cocho: (x) => `el banco mete {${x}} a tu Cochinito`,
  divisas: (x) => `cobras {${x}} por cada divisa de la mesa, máximo {${TOPE}}`, bote: (x) => `le sacas {${x}} al bote de la Lotería`,
  tesoro: (x) => (x >= TOPE ? TEXTO.banco(x) : `cobras {${x}} más {${POR}} por cada tesoro tuyo, máximo {${TOPE}}`), gemas: (x) => (x >= TOPE ? TEXTO.banco(x) : `cobras {${x}} más {${POR}} por cada gema tuya, máximo {${TOPE}}`), mas: (x) => `avanzas 1 casilla más y cobras {${x}}`,
};
const mayus = (s) => s[0].toUpperCase() + s.slice(1) + '.';
export const textoExtra = (k, t) => { const [e, x, y] = extraEn(k, t); return mayus(TEXTO[e](x, y)); };
// Lo que hace el poder en este tablero. Donde los dados se tiran en la mesa, los poderes de moverse pagan en dinero.
export const textoAqui = (k, t) => (t.mesa && (PODERES[k].mueve || k === 'zapato') ? `Aquí los dados se tiran en la mesa: en lugar de moverte, cobras {${EN_MESA}}.` : PODERES[k].d);
// Para elegir personaje y para el manual, cuando todavía no hay tablero.
export const textoFamilia = (k, f) => {
  const [e, x, y, n] = PODERES[k].x[f], con = n ? ` Con niveles de renta, cobras {${n}}.` : '', d = { nivel: 'Con niveles de renta, tu propiedad más barata sube uno', vuelo: `Con vuelos, ${TEXTO.vuelo(x)}`, forzar: `En Súper Banco, ${TEXTO.forzar(x)}` }[e];
  return d ? `${d}.${con} En los demás, cobras {${y}}.` : mayus(TEXTO[e](x, y)) + con;
};
export const VALES = { compra: 'para tu próxima compra al banco, vaquita o casa', renta: 'para tu próxima renta o impuesto', cobra: 'extra en la próxima renta que cobres', vuelo: 'para tu próximo vuelo', forzar: 'cuando hagas un intercambio forzado' };
// Cambia {40} por la cantidad que le digas.
export const llena = (s, f) => s.replace(/\{(\d+)\}/g, (_, n) => f(Number(n)));
