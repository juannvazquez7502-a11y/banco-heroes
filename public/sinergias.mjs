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
export const TESORO = { escudo: 'cap', telarana: 'spider', martillo: 'thor', ojo: 'strange', reactor: 'iron' };

// Las calles del Monopoly clásico están en Atlantic City, así que cuentan como Estados Unidos.
const CIUDAD = { Tokio: 'Japón', Barcelona: 'España', Madrid: 'España', Estambul: 'Turquía', Toronto: 'Canadá', Vancouver: 'Canadá', Montreal: 'Canadá', Roma: 'Italia', 'Shanghái': 'China', 'Pekín': 'China', 'Hong Kong': 'China', 'Sídney': 'Australia', 'Nueva York': 'Estados Unidos', Londres: 'Inglaterra', 'Jerusalén': 'Israel', 'París': 'Francia', 'Ciudad del Cabo': 'Sudáfrica', 'Moscú': 'Rusia', Santiago: 'Chile', 'Ciudad de México': 'México', Lima: 'Perú', 'Ámsterdam': 'Holanda', Giethoorn: 'Holanda' };
const GRINGAS = ['m-super', 'm-clasico', 'm-banco15', 'm-ultimate', 'm-hoy15'], MUNDIAL = ['t-fm', 't-fm150', 't-fmele', 't-monte', 't-novelty'];
export const paisDe = (ed, q) => (!'cdn'.includes(q.k) ? undefined : GRINGAS.includes(ed) ? 'Estados Unidos' : ['m-mundo', 'm-hoy'].includes(ed) ? CIUDAD[q.n] : undefined);
export const esPais = (ed, n, pais) => MUNDIAL.includes(ed) && (n === 'E.U.A.' ? 'Estados Unidos' : n) === pais;
export const aerolinea = (ed, q) => q.k === 'f' && MUNDIAL.includes(ed) && /^(Aerol|Línea Aérea)/.test(q.n);

const hay = (l, eds) => l.some((t) => eds.includes(t.ed)), vuela = (t) => (t.ed === 'm-super' || reglaDe(t).vuelo > 0) && !reglaDe(t).anda;
// [clave, icono, nombre, qué hace, cuándo está activa según los tableros de la mesa]
export const SINERGIAS = [
  ['multiverso', 'rayo', 'Multiverso', `Si juegas con un héroe y también es tuya su tarjeta, o si tienes al mismo personaje en dos cajas de Marvel, su renta sube ${MULTIVERSO} %. No se acumula.`, (l) => hay(l, MARVEL)],
  ['recarga', 'rayo', 'Doble recarga', 'Al ponerle Poder Recargado a un personaje también se recarga el poder de tu héroe. Una vez por vuelta.', (l) => hay(l, ['t-marvel', 't-marvel3'])],
  ['gemas', 'cofre', 'Gemas de verdad', 'Si en el tablero te sale la gema del Espacio o la de la Realidad, también la guardas en la app: cuenta para el chasquido, la Lotería o para venderla. La del Espacio te saca de la cárcel de cualquier caja.', (l) => hay(l, ['t-marvel'])],
  ['digno', 'trueno', 'Eres digno', `Si juegas con el héroe de un tesoro o tienes su tarjeta, arrebatártelo cuesta ${DIGNO} % más en lugar de 30 %. Thor cuida el martillo; Capitán América, el escudo; Spider-Man, el lanzatelarañas; Doctor Strange, el ojo, e Iron Man, el reactor.`, () => true],
  ['aerolinea', 'globo', 'Vuelas con mi aerolínea', 'Cuando alguien paga un vuelo, el dinero le toca a quien tenga más aerolíneas de Turista. Si eres tú, vuelas gratis. Si hay empate, va al banco.', (l) => l.some(vuela) && hay(l, MUNDIAL)],
  ['tajada', 'moneda', 'Tajada del país', `Quien tiene un país recibe ${TAJADA} % de las rentas que se cobran en sus ciudades. Sale de lo que cobró el dueño, no de quien cayó. Las calles del Monopoly clásico cuentan como Estados Unidos.`, (l) => hay(l, MUNDIAL) && hay(l, [...GRINGAS, 'm-mundo', 'm-hoy'])],
  ['mundo', 'salida', 'Vuelta al mundo', 'El primero que cobre Salida en todos los tableros que la app mueve gana una propiedad libre, gratis. Solo hay un ganador por partida.', (l) => l.filter((t) => t.cas).length > 1],
];
export const activas = (tabs) => SINERGIAS.filter((s) => s[4](tabs));
export const activa = (tabs, k) => SINERGIAS.find((s) => s[0] === k)[4](tabs);
