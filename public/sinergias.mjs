// Sinergias: lo que tienes en una caja sirve en las demás. El banco y la pantalla leen de aquí los números, los nombres y los textos.
import { reglaDe } from './cajas.mjs';

export const MULTIVERSO = 50; // % que sube la renta
export const TAJADA = 10; // % de la renta de la ciudad que le toca a quien tiene el país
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
const GRINGAS = ['m-super', 'm-clasico', 'm-banco15', 'm-ultimate', 'm-hoy15'], MUNDIAL = ['t-fm', 't-fm150', 't-fmele', 't-monte', 't-novelty'];
export const paisDe = (ed, q) => (!'cdn'.includes(q.k) ? undefined : GRINGAS.includes(ed) ? 'Estados Unidos' : ['m-mundo', 'm-hoy'].includes(ed) ? CIUDAD[q.n] : undefined);
export const esPais = (ed, n, pais) => MUNDIAL.includes(ed) && (n === 'E.U.A.' ? 'Estados Unidos' : n) === pais;
export const aerolinea = (ed, q) => q.k === 'f' && MUNDIAL.includes(ed) && /^(Aerol|Línea Aérea)/.test(q.n);

const hay = (l, eds) => l.some((t) => eds.includes(t.ed)), vuela = (t) => (t.ed === 'm-super' || reglaDe(t).vuelo > 0) && !reglaDe(t).anda;
// [clave, icono, nombre, qué hace, cuándo está activa según los tableros de la mesa]
export const SINERGIAS = [
  ['multiverso', 'rayo', 'Multiverso', `Si juegas con un héroe y también tienes su tarjeta, esa tarjeta cobra ${MULTIVERSO} % más de renta. También pasa si tienes al mismo personaje en dos juegos de Marvel. Solo sube una vez.`, (l) => hay(l, MARVEL)],
  ['recarga', 'rayo', 'Doble recarga', 'Cuando compras Poder Recargado para un personaje, tu poder también vuelve a estar listo. Solo una vez por vuelta.', (l) => hay(l, ['t-marvel', 't-marvel3'])],
  ['gemas', 'cofre', 'Gemas de verdad', 'Si en el tablero te sale la gema del Espacio o la de la Realidad, también la tienes en la app. Sirve para juntar las seis o la puedes vender. La del Espacio te saca de la cárcel en cualquier juego.', (l) => hay(l, ['t-marvel'])],
  ['digno', 'trueno', 'Eres digno', `Cada tesoro tiene su héroe. Si juegas con ese héroe o tienes su tarjeta, quitártelo cuesta más: ${DIGNO} % extra en lugar de 30 %. La lista de Tesoros dice cuál es el héroe de cada uno.`, () => true],
  ['aerolinea', 'globo', 'Vuelas con mi aerolínea', 'Cuando alguien paga un vuelo, el dinero es para quien tenga más aerolíneas de Turista. Si eres tú, vuelas gratis. Si hay empate, el dinero es para el banco.', (l) => l.some(vuela) && hay(l, MUNDIAL)],
  ['tajada', 'moneda', 'Tajada del país', `Si tienes un país en Turista, te dan ${TAJADA} % de la renta de sus ciudades en Monopoly. Lo paga el dueño de la ciudad, no quien cayó. Las calles del Monopoly clásico cuentan como Estados Unidos.`, (l) => hay(l, MUNDIAL) && hay(l, [...GRINGAS, 'm-mundo', 'm-hoy'])],
  ['mundo', 'salida', 'Vuelta al mundo', 'El primero que cobre Salida en todos los tableros gana gratis una propiedad sin dueño. Solo cuentan los tableros donde la app mueve tu ficha. Solo gana una persona por partida.', (l) => l.filter((t) => t.cas).length > 1],
];
export const activas = (tabs) => SINERGIAS.filter((s) => s[4](tabs));
export const activa = (tabs, k) => SINERGIAS.find((s) => s[0] === k)[4](tabs);
