// Sinergias: lo que tienes en una caja sirve en las demás. El banco y la pantalla leen de aquí los números, los nombres y los textos.
import { reglaDe } from './cajas.mjs';
import { familia } from './poderes.mjs';

export const MULTIVERSO = 50; // % que sube la renta
export const TAJADA = 10; // % de la renta de la ciudad que le toca a quien tiene el país
export const HERMANOS = [0, 20, 40]; // % que sube la renta con el mismo color en otro tablero, y en dos o más
export const HACIENDA = 50; // % de los impuestos y fianzas de otros tableros que recibe quien tiene la Secretaría de Hacienda
export const TURISMO = 30; // lo que da el banco, en escala de 1,500, a quien tiene la de Turismo cuando llega un rival
// Poder de cada tablero: lo tiene quien manda ahí y sirve en los demás. [nombre, % , qué hace]
export const MANDO = {
  M: ['Socio del banco', 10, 'Cuando compras una propiedad en otro tablero, el banco te regresa 10 %.'],
  V: ['Campo de fuerza', 10, 'Cuando pagas una renta en otro tablero, el banco te regresa 10 %.'],
  T: ['Viajero frecuente', 20, 'Cuando cobras Salida en otro tablero, el banco te da 20 % más.'],
  X: ['Fiesta mexicana', 10, 'Cuando te pagan una renta en otro tablero, el banco te da 10 % más.'],
};
export const MINIMO = 2; // propiedades completas que hacen falta para mandar
export const mandoDe = (ed) => (/^t-mex/.test(ed || '') ? 'X' : familia(ed));
export const secretaria = (ed, q, cual) => ed === 't-mex' && q.n === 'Secretaría de ' + cual;
export const DIGNO = 60; // % que cuesta de más arrebatarle un tesoro a quien es digno

// Personajes repetidos entre cajas. Las claves de héroe son las mismas con las que se juega.
const QUIEN = {
  spider: ['Spider-Man'], iron: ['Iron Man', 'Team Leader: Iron Man'], hulk: ['Hulk', 'The Incredible Hulk'], thor: ['Thor'], marvel: ['Capitana Marvel', 'Ms. Marvel', 'Team Leader: Captain Marvel'],
  panther: ['Black Panther', 'Marvel Knights: Black Panther'], cap: ['Capitán América'], strange: ['Doctor Strange'],
  fury: ['Nick Fury'], wasp: ['Wasp', 'The Wasp'], winter: ['Winter Soldier'], groot: ['Groot'], starlord: ['Star-Lord'], vision: ['Vision'],
};
const PERSONAJE = new Map(Object.entries(QUIEN).flatMap(([k, l]) => l.map((n) => [n, k]))), MARVEL = ['t-marvel', 't-marvel3', 'm-marvel', 'm-avengers'];
export const personaje = (ed, n) => (MARVEL.includes(ed) && !(ed === 't-marvel3' && n === 'Ms. Marvel') ? PERSONAJE.get(n) : undefined);
export const TESORO = { garras: 'wolverine', escudo: 'cap', reloj: 'widow', telarana: 'spider', suertudo: 'starlord', varita: 'wanda', punos: 'hulk', collar: 'panther', ojo: 'strange', martillo: 'thor', cubo: 'marvel', reactor: 'iron' };

// Las calles del Monopoly clásico están en Atlantic City, así que cuentan como Estados Unidos.
const CIUDAD = { Tokio: 'Japón', Barcelona: 'España', Madrid: 'España', Estambul: 'Turquía', Toronto: 'Canadá', Vancouver: 'Canadá', Montreal: 'Canadá', Roma: 'Italia', 'Shanghái': 'China', 'Pekín': 'China', 'Hong Kong': 'China', 'Sídney': 'Australia', 'Nueva York': 'Estados Unidos', Londres: 'Inglaterra', 'Jerusalén': 'Israel', 'París': 'Francia', 'Ciudad del Cabo': 'Sudáfrica', 'Moscú': 'Rusia', Santiago: 'Chile', 'Ciudad de México': 'México', Lima: 'Perú', 'Ámsterdam': 'Holanda', Giethoorn: 'Holanda' };
const GRINGAS = ['m-super', 'm-clasico', 'm-banco15', 'm-ultimate', 'm-hoy15'], MUNDIAL = ['t-fm', 't-fm150', 't-fmele', 't-monte', 't-novelty'], MEXICO = ['t-mex', 't-mexch', 'm-mexico', 'm-mex85'];
export const paisDe = (ed, q) => (!'cdn'.includes(q.k) ? undefined : GRINGAS.includes(ed) ? 'Estados Unidos' : MEXICO.includes(ed) ? 'México' : ['m-mundo', 'm-hoy'].includes(ed) ? CIUDAD[q.n] : undefined);
export const esPais = (ed, n, pais) => MUNDIAL.includes(ed) && (n === 'E.U.A.' ? 'Estados Unidos' : n) === pais;
export const aerolinea = (ed, q) => q.k === 'f' && ((MUNDIAL.includes(ed) && /^(Aerol|Línea Aérea)/.test(q.n)) || (/^t-mex/.test(ed) && /Autob/.test(q.n)));

const hay = (l, eds) => l.some((t) => eds.includes(t.ed)), vuela = (t) => (t.ed === 'm-super' || reglaDe(t).vuelo > 0) && !reglaDe(t).anda;
const varios = (l) => l.length > 1;
// [clave, icono, nombre, qué hace, cuándo está activa según los tableros de la mesa]
export const SINERGIAS = [
  ['tablero', 'corona', 'Poder del tablero', `Cada tablero tiene un poder. Es de quien tenga más propiedades ahí. Necesitas por lo menos ${MINIMO} y no estar empatado. El poder te ayuda en los otros tableros, no en ese. Míralos en Mesa, en Poderes.`, varios],
  ['hermanos', 'hipoteca', 'Colores hermanos', `Si tienes el mismo color en dos tableros, esas propiedades cobran ${HERMANOS[1]} % más de renta. Si lo tienes en tres tableros o más, cobran ${HERMANOS[2]} % más. No se suma con Multiverso: cuenta el que sea más alto.`, varios],
  ['secretarias', 'banco', 'Secretarías', `Si tienes la Secretaría de Hacienda, ganas cuando tus rivales pagan en otros tableros. Te toca ${HACIENDA} % de sus impuestos y de lo que pagan al banco por salir de la cárcel. Si tienes la de Turismo, ganas cuando un rival llega de otro tablero al Turista Mexicano. Te paga el banco.`, (l) => varios(l) && hay(l, ['t-mex'])],
  ['multiverso', 'rayo', 'Multiverso', `Si juegas con un héroe y también tienes su tarjeta, esa tarjeta cobra ${MULTIVERSO} % más de renta. También pasa si tienes al mismo personaje en dos juegos de Marvel. Solo sube una vez.`, (l) => hay(l, MARVEL)],
  ['recarga', 'rayo', 'Doble recarga', 'Cuando compras Poder Recargado para un personaje, tu poder también vuelve a estar listo. Solo una vez por vuelta.', (l) => hay(l, ['t-marvel', 't-marvel3'])],
  ['gemas', 'cofre', 'Gemas de verdad', 'Si en el tablero te sale la gema del Espacio o la de la Realidad, también la tienes en la app. Sirve para juntar las seis o la puedes vender. La del Espacio te saca de la cárcel en cualquier juego.', (l) => hay(l, ['t-marvel'])],
  ['digno', 'trueno', 'Eres digno', `Cada tesoro tiene su héroe. Si juegas con ese héroe o tienes su tarjeta, quitártelo cuesta más: ${DIGNO} % extra en lugar de 30 %. La lista de Tesoros dice cuál es el héroe de cada uno.`, () => true],
  ['aerolinea', 'globo', 'Vuelas con mi línea', 'Cuando alguien paga un vuelo, el dinero es para quien tenga más aerolíneas y autobuses de Turista. Si eres tú, vuelas gratis. Si hay empate, el dinero es para el banco.', (l) => l.some(vuela) && hay(l, [...MUNDIAL, 't-mex', 't-mexch'])],
  ['tajada', 'moneda', 'Tajada del país', `Si tienes un país en Turista, te dan ${TAJADA} % de la renta de sus ciudades en los otros juegos. Lo paga el dueño de la ciudad, no quien cayó. Las calles del Monopoly clásico cuentan como Estados Unidos. Los estados del Turista Mexicano cuentan como México.`, (l) => hay(l, MUNDIAL) && hay(l, [...GRINGAS, ...MEXICO, 'm-mundo', 'm-hoy'])],
  ['mundo', 'salida', 'Vuelta al mundo', 'El primero que cobre Salida en todos los tableros gana gratis una propiedad sin dueño. Solo cuentan los tableros donde la app mueve tu ficha. Solo gana una persona por partida.', (l) => l.filter((t) => t.cas).length > 1],
];
export const activas = (tabs) => SINERGIAS.filter((s) => s[4](tabs));
export const activa = (tabs, k) => SINERGIAS.find((s) => s[0] === k)[4](tabs);
