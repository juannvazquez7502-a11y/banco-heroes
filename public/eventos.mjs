// Eventos sorpresa: salen por reloj, no por turnos. Hay buenos, malos y retos: si pierdes un reto o no lo haces, te cuesta.
import { CONVENCE, GIRO } from './juntos.mjs';
import { JUEGOS, CONAPUESTA, armaJuego, sigueJuego, revisaJ, deshaz } from './juegos.mjs';
// [clave, para quién, nombre, icono, qué pasa, premio, castigo]. Premio y castigo en % del dinero con el que empezó cada jugador.
export const EVENTOS = [
  ['energia', 'todos', 'Energía para todos', 'rayo', 'El poder de todos vuelve a estar listo.', 0, 0],
  ['auge', 'todos', 'Fiebre en la bolsa', 'auge', 'Todas las gemas y las acciones valen más de repente.', 0, 0],
  ['meta', 'todos', 'Todos juntos', 'dados', 'Cada quien tira sus dos dados y todo se suma. Si llegan al número que pide la app, todos cobran. Si no llegan, todos pagan.', 5, 3],
  ['rapido', 'todos', '¡El más rápido!', 'reloj', 'Sale un botón en todos los celulares. El primero que lo toca cobra. Quien no lo toca a tiempo paga.', 6, 3],
  ['equipos', 'algunos', 'Duelo de equipos', 'trato', 'La app hace dos equipos. Cada quien tira sus dos dados. El equipo que saca más cobra y el otro paga. Si un equipo tiene más personas, la app hace la cuenta para que sea parejo.', 6, 4],
  ['mayor', 'uno', 'El tiro más alto', 'corona', 'Cada quien tira sus dos dados. Quien saca más cobra. Quien saca menos recibe un castigo.', 8, 5],
  ['regalo', 'algunos', 'Propiedad de regalo', 'casa', 'La ruleta o los dados escogen a una o dos personas. A quien le toque se queda gratis una propiedad sin dueño, la que quiera.', 0, 0],
  ['mision', 'uno', 'Misión con reloj', 'martillo', 'A una persona le toca sacar 7 o más con sus dos dados. Todos lo ven. Si lo logra, cobra. Si no, recibe un castigo.', 8, 5],
  ['amnistia', 'todos', 'Puertas abiertas', 'candado', 'Todos los que están en la cárcel salen gratis.', 0, 0],
  ['gema', 'algunos', 'Te cae una gema', 'guante', 'La ruleta o los dados escogen. A quien le toque recibe gratis una gema del infinito.', 0, 0],
  ['cartera', 'algunos', 'Te encontraste una cartera', 'billetes', 'La ruleta o los dados escogen. A quien le toque cobra dinero.', 6, 0],
  ['cuenta', 'algunos', 'Te tocó pagar la cuenta', 'impuesto', 'La ruleta o los dados escogen. A quien le toque le paga al banco.', 0, 5],
  ['alivio', 'todos', 'Borrón y cuenta nueva', 'hipoteca', 'A quien tiene hipotecas se le borra una gratis. Esa propiedad vuelve a cobrar renta.', 0, 0],
  ['bajo', 'todos', 'El tiro más bajo', 'zapato', 'Cada quien tira sus dos dados. Quien saca menos cobra. Quien saca más paga.', 7, 4],
  ['dobles', 'todos', 'Caza dobles', 'dados', 'Cada quien tira sus dos dados. Si salen dos números iguales, cobras mucho. Si no, pagas poquito.', 10, 1],
  ['cerca', 'todos', 'Tiro al blanco', 'ojo', 'La app dice un número y cada quien tira sus dos dados. Quien queda más cerca cobra. Quien queda más lejos paga.', 7, 4],
  ['cofres', 'todos', 'Tres cofres', 'cofre', 'Escoges un cofre. Uno tiene premio, uno está vacío y uno tiene una trampa que te cobra.', 7, 5],
  ['unico', 'todos', 'Número único', 'regla', 'Escoges un número en secreto. Si nadie más lo escogió, cobras. Si alguien escogió el mismo, pagas.', 5, 3],
  ['robar', 'todos', '¿Compartes o robas?', 'bolsa', 'Escoges en secreto: compartir o robar. Si todos comparten, todos cobran. Si solo una persona roba, cobra el doble y los demás pagan. Si roban dos o más, todos pagan.', 4, 3],
  ['papa', 'todos', 'Papa caliente', 'bomba', 'Una bomba empieza con una persona al azar. Si la tienes tú, se la pasas a quien quieras. El tic-tac va cada vez más rápido hasta que explota. Quien la tenga en ese momento paga.', 0, 6],
  ['gallos', 'todos', 'Pelea de gallos', 'gallo', 'Salen dos gallos y le apuestas a uno, mucho o poco. Entre menos le apuesten, más paga.', 0, 0],
  ['lucha', 'todos', 'Lucha libre', 'mascara', 'Salen dos luchadores y le apuestas a uno, mucho o poco. Entre menos le apuesten, más paga.', 0, 0],
  ['caballos', 'todos', 'Carrera de caballos', 'caballo', 'Corren cuatro caballos y le apuestas a uno, mucho o poco. Entre menos le apuesten, más paga.', 0, 0],
  ['ajolotes', 'todos', 'Carrera de ajolotes', 'ajolote', 'Nadan cuatro ajolotes y le apuestas a uno, mucho o poco. Entre menos le apuesten, más paga.', 0, 0],
  ['vasos', 'todos', '¿Dónde quedaron las canicas?', 'vaso', 'Mira dónde están las dos canicas. Luego se tapan y se revuelven. Si encuentras las dos, cobras. Si no, pagas.', 7, 4],
  ['corre', 'todos', '¡Corre y se va!', 'baraja', 'Se cantan cartas de lotería. Apuestas a cuál de cuatro sale primero.', 0, 0],
  ['pinata', 'todos', 'La piñata', 'pinata', 'Le pegan a la piñata. Apuestas con cuántos golpes se rompe.', 0, 0],
  ['toro', 'todos', 'El jaripeo', 'toro', 'Un jinete se sube a un toro. Apuestas si aguanta 8 segundos o se cae.', 0, 0],
  ['volado', 'todos', 'Águila o sol', 'moneda', 'Se lanza una moneda. Apuestas a qué lado cae.', 0, 0],
  ['pares', 'todos', 'Par o non', 'dados', 'Se tiran dos dados. Apuestas si la suma sale par o non.', 0, 0],
  ['palo', 'todos', 'El palo encebado', 'palo', 'Apuestas y una persona sube un palo resbaloso. Mientras más sube, más ganas. Si se resbala antes de que toques ¡Me bajo!, pierdes tu apuesta.', 0, 0],
  ['cohete', 'todos', 'El cohete', 'cohete', 'Apuestas y el cohete sube. Mientras más sube, más ganas. Si explota antes de que toques ¡Me bajo!, pierdes tu apuesta.', 0, 0],
  ['box', 'todos', 'Pelea de box', 'guantes', 'Salen dos boxeadores y le apuestas a uno, mucho o poco. Entre menos le apuesten, más paga.', 0, 0],
  ['alebrijes', 'todos', 'Pelea de alebrijes', 'alebrije', 'Salen dos criaturas mágicas y le apuestas a una. Entre menos le apuesten, más paga.', 0, 0],
  ['trajineras', 'todos', 'Carrera de trajineras', 'trajinera', 'Corren cuatro trajineras en Xochimilco y le apuestas a una.', 0, 0],
  ['chapulines', 'todos', 'Carrera de chapulines', 'chapulin', 'Brincan cuatro chapulines y le apuestas a uno.', 0, 0],
  ['trompos', 'todos', 'Guerra de trompos', 'trompo', 'Giran cuatro trompos. Apuestas a cuál se queda girando al final.', 0, 0],
  ['tacos', 'todos', 'Concurso de tacos', 'taco', 'Tres personas comen tacos. Apuestas a quién come más.', 0, 0],
  ['canicas', 'todos', 'Las canicas', 'canica', 'Ruedan cuatro canicas. Apuestas a cuál queda más cerca del hoyo.', 0, 0],
  ['rana', 'todos', 'El juego de la rana', 'rana', 'Le avientan una ficha a la rana. Apuestas a dónde cae.', 0, 0],
  ['globos', 'todos', 'Dardos y globos', 'globos', 'Avientan un dardo. Apuestas a qué color de globo truena.', 0, 0],
  ['rehilete', 'todos', 'La ruleta de la feria', 'rehilete', 'Gira la ruleta de la feria. Apuestas a qué dibujo sale.', 0, 0],
  ['cucaracha', 'todos', 'La cucaracha', 'cucaracha', 'Una cucaracha corre por la cocina. Apuestas a cuál de tres hoyos se mete.', 0, 0],
  ['cantoya', 'todos', 'Globo de Cantoya', 'cantoya', 'Apuestas y el globo sube. Mientras más sube, más ganas. Si se quema antes de que toques ¡Me bajo!, pierdes tu apuesta.', 0, 0],
  ['torre', 'todos', 'La torre de tacos', 'torre', 'Apuestas y la torre crece. Mientras más alta, más ganas. Si se cae antes de que toques ¡Me bajo!, pierdes tu apuesta.', 0, 0],
  ['combi', 'todos', 'La combi sin frenos', 'combi', 'Apuestas y la combi baja sin frenos. Mientras más avanza, más ganas. Si choca antes de que toques ¡Me bajo!, pierdes tu apuesta.', 0, 0],
  ['chile', 'todos', 'Concurso de chiles', 'chile', 'Apuestas y una persona come chiles cada vez más picosos. Mientras más come, más ganas. Si se enchila antes de que toques ¡Me bajo!, pierdes tu apuesta.', 0, 0],
  ['penales', 'todos', 'Penales', 'balon', 'Una persona tira y otra para. Las dos escogen un lado en secreto y todos apuestan si es gol.', 0, 0],
  ['calabaza', 'todos', 'Un, dos, tres, calabaza', 'calabaza', 'Tocas para avanzar cuando la calabaza no te ve. Quien avance menos paga.', 0, 4],
  ['chancla', 'todos', 'La chancla', 'chancla', 'Salen cucarachas y las aplastas. Quien aplaste menos paga.', 0, 4],
  ['simon', 'todos', 'Simón dice', 'simon', 'Se prenden colores en orden y los repites. Quien se equivoque paga. Si todos aciertan, paga quien tardó más.', 0, 4],
  ['semaforo', 'todos', 'El semáforo', 'semaforo', 'Tocas en cuanto se ponga verde. Quien toque antes paga. Si nadie se adelanta, paga quien tardó más.', 0, 4],
  ['cronos', 'todos', 'Para el reloj', 'cronos', 'La app dice cuántos segundos. El reloj se tapa y lo paras cuando creas que ya pasaron. Quien quede más lejos paga.', 0, 4],
  ['brinca', 'todos', 'Brinca la cuerda', 'brinca', 'Brincas antes de que la cuerda te pegue. Va cada vez más rápido. Quien brinque menos paga.', 0, 4],
  ['jarrito', 'todos', 'El jarrito', 'jarrito', 'Por turnos, cada quien le echa agua a un jarrito. Si se derrama en tu turno, pagas.', 0, 4],
  ['cocodrilo', 'todos', 'El cocodrilo', 'cocodrilo', 'Por turnos, cada quien toca un diente. Si el cocodrilo te muerde, pagas.', 0, 4],
  ['dulces', 'todos', '¿Cuántos dulces hay?', 'dulces', 'Ves un frasco con dulces unos segundos y dices cuántos había. Quien quede más lejos paga.', 0, 4],
  ['embiste', 'todos', 'Ahí viene el toro', 'embiste', 'Viene un toro. Toca ¡Corro! cuando quieras. Si te alcanza, pagas. Si todos corren a tiempo, paga quien corrió primero.', 0, 4],
  ['quien', 'todos', '¿Quién es el personaje?', 'quien', 'Sale una silueta negra o unos emojis, y escoges quién es. Si le atinas, cobras. Si fallas o no contestas, pagas.', 5, 4],
  ['catafixia', 'todos', 'La Catafixia', 'catafixia', 'Salen tres preguntas. Si contestas bien dos, escoges una de tres cortinas y te llevas lo que esconde. Si no, te dan un peso.', 12, 0],
  ['trivia', 'todos', '¿Qué sabes de México?', 'trivia', 'Sale una pregunta de México con tres respuestas. Si le atinas, cobras. Si fallas o no contestas, pagas.', 5, 4],
  ['cuerda', 'todos', 'Jalar la cuerda', 'cuerda', 'Dos equipos tocan lo más rápido que puedan. El que jale más cobra. El otro no paga.', 5, 0],
  ['sillas', 'todos', 'Las sillas', 'silla', 'Cuando se calla la música, tocas una silla. Siempre falta una. Quien gana cobra y gira la ruleta de premios. Nadie paga.', 8, 0],
  ['cable', 'todos', 'Corta el cable', 'rayo', 'Escoges uno de cuatro cables. Uno explota. Si el tuyo no explota, cobras. Si explota, pagas.', 3, 6],
  ['ultimo', 'todos', 'El último paga', 'reloj', 'Sale un botón en todos los celulares. Tócalo rápido. El último que lo toca paga y los demás cobran. Si alguien no lo toca a tiempo, solo paga esa persona y los demás cobran.', 3, 5],
  ['votacion', 'todos', '¿La subastamos?', 'martillo', 'La app escoge una propiedad sin dueño y todos votan si se subasta. Si no votas a tiempo, tu voto es sí. Si una sola persona vota que no, no hay subasta. Los demás la pueden convencer con dinero o con un giro de ruleta.', 0, 0],
  ['redada', 'algunos', 'Redada', 'cadena', 'La ruleta o los dados escogen. A quien le toque se va a la cárcel.', 0, 0],
  ['dormido', 'algunos', 'Se quedó dormido', 'reloj', 'La ruleta o los dados escogen. A quien le toque pierde su siguiente turno.', 0, 0],
  ['apagon', 'todos', 'Apagón', 'rayo', 'Nadie puede usar su poder. Vuelve a estar listo cuando cobras Salida.', 0, 0],
  ['rompe', 'algunos', 'Se rompió una gema', 'alma', 'La ruleta o los dados escogen. A quien le toque se le rompe una gema. Si no tiene, se salva.', 0, 0],
  ['desplome', 'todos', 'Truena la bolsa', 'crisis', 'Todas las gemas y las acciones valen menos de repente.', 0, 0],
  ['embargo', 'uno', 'Subasta sorpresa', 'martillo', 'A una persona le subastan una propiedad, o solo una parte de ella. Sale al azar. El dinero de la subasta es para esa persona.', 0, 5],
];
const MALOS = ['cuenta', 'desplome', 'embargo', 'redada', 'dormido', 'apagon', 'rompe'];
// Los datos de un evento. Si la mesa trae uno que ya no existe, no se cae nada.
export const evento = (k) => EVENTOS.find((e) => e[0] === k) || [k, 'todos', 'Evento sorpresa', 'regla', '', 0, 0];
// Cómo se juega cada reto: apretando el dado, escogiendo algo en secreto o tocando un botón.
export const DADO = ['meta', 'equipos', 'mayor', 'bajo', 'dobles', 'cerca'], BOTON = ['rapido', 'ultimo'];
export const ELIGE = { cofres: () => ['Izquierda', 'Centro', 'Derecha'], unico: (n) => Array.from({ length: Math.max(3, n) }, (_, i) => String(i + 1)), robar: () => ['Compartir', 'Robar'], cable: () => ['Rojo', 'Azul', 'Verde', 'Amarillo'] };
export const PISTA = { papa: '¡Pásala rápido!', votacion: '¿Quieres que se subaste?', mision: 'Saca 7 o más', mayor: 'El más alto gana', equipos: 'Gana el equipo más alto', bajo: 'El más bajo gana', dobles: 'Saca dos iguales', cofres: 'Uno da premio, uno está vacío y uno te cobra', unico: 'Escoge un número que nadie más escoja', robar: 'Todos comparten: todos ganan. Roba uno: gana doble y los demás pagan. Roban más: todos pagan', cable: 'Uno explota. Si escoges ese, pagas' };
const RETOS = [...JUEGOS, 'votacion', 'papa', 'mision', ...DADO, ...BOTON, ...Object.keys(ELIGE)];
export const tono = (k) => (RETOS.includes(k) ? 'reto' : MALOS.includes(k) ? 'malo' : 'bueno');
// La categoría de cada evento: cada una tiene su nombre, su entrada, su sonido y su grito.
const OJO = ['vasos', 'dulces', 'simon'];
export const clase = (k) => (k === 'quien' ? 'quien' : CONAPUESTA.includes(k) ? 'apuesta' : OJO.includes(k) ? 'ojo' : ['trivia', 'catafixia'].includes(k) ? 'pregunta' : k === 'votacion' ? 'voto' : DADO.includes(k) || k === 'mision' ? 'dado' : ELIGE[k] ? 'elige' : tono(k));
export const GRUPO = { apuesta: 'Apuestas', quien: 'Adivina el personaje', ojo: 'Ojo de águila', pregunta: 'Preguntas', dado: 'A tirar los dados', reto: 'Juegos del patio', elige: 'Escoge bien', voto: 'Votación', bueno: 'Golpe de suerte', malo: 'Mala pata' };
export const DEQUE = { apuesta: 'Le apuestas a algo y ves qué pasa. Si le atinas, cobras.', quien: 'Ves a alguien famoso y dices quién es.', ojo: 'Primero miras muy bien. Luego contestas.', pregunta: 'Contestas preguntas.', dado: 'Todo se decide con los dados.', reto: 'Juegos como los del recreo.', elige: 'Escoges algo en secreto. Al final se ve qué era.', voto: 'Todos dicen si quieren o no.', bueno: 'Cosas buenas que llegan solas.', malo: 'Cosas malas que llegan solas.' };
export const AZAR = 'Cuando un evento es solo para unas personas, gira una ruleta con picos o ruedan unos dados con las caras de todos. Le puede tocar a cualquiera, sin importar cómo va. Si te toca algo malo y no tienes nada que perder, te salvas.';
export const TONOS = { bueno: 'Evento bueno', malo: 'Evento malo', reto: 'Reto' };
export const CASTIGO = 'Sale al azar una de tres cosas. Pagas dinero, se subasta una propiedad tuya o se subasta solo una parte de ella. El dinero de la subasta es para ti. Si nadie ofrece, te la quedas y pagas dinero. Un evento nunca te cobra más de lo que tienes.';
export const MISIONES = { gema: 'Compra una gema', fondo: 'Compra acciones en la Bolsa', tiro: 'Saca 7 o más con tus dos dados' };
export const PRIMERO = 150, DESDE = 180, HASTA = 360; // segundos: el primero, y entre uno y otro
export const AIRE = 60; // segundos libres entre que acaba una subasta y sale otro evento: nunca van pegados
const ELIJA = 30, TIRA = 30, VE = 3200; // segundos para apretar el dado, y lo que se queda a la vista la suma completa
export const MINIMO = 0.05; // lo menos que cuenta en la misión de invertir, del dinero inicial
// Los avisos de un reto que se juega en pantalla duran poco: luego luego sale el dado o el botón.
export const arranca = (x) => x.k === 'evento' && !x.e.so && (x.e.fase === 'sortea' || tono(x.e.k) !== 'reto' || x.e.fase === 'reto'), INTRO = 2300; // el letrero de EVENTO EN CURSO sale al empezar, no en el resultado
export const dura = (x) => (x.k !== 'evento' ? (x.ir ? 3.2 : x.cf ? (x.cf.k === 'vs' ? 2.6 : 1.8) : x.pe ? 2.6 : x.fi ? 1.5 : /^Sorteo de la Lotería/.test(x.m) ? 2.6 : 1) : x.e.ya ? 0.7 : x.e.fase === 'sortea' ? 3.5 : x.e.fase === 'reto' ? 3.6 : x.e.so && x.e.ids.length > 1 ? 3.2 : 2.4);
// Cuánto se queda todo junto en la pantalla. Si gira la ruleta de a quién le toca, hay más tiempo.
export const pesan = (l) => Math.min(l.reduce((a, x) => a + dura(x), 0), l.some((x) => x.e?.fase === 'sortea') ? 7 : 5);
const lista = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l.at(-1)), s2 = (l, a, b) => (l.length > 1 ? b : a);

// x: { vivos, toca, fortuna(p), paga(p, c, por), cobra(p, c), castiga(p, c), libres, gema(p), azar(n), mezcla(l), ocupado }
const cuanto = (M, k, i) => Math.round((M.inicio * EVENTOS.find((e) => e[0] === k)[i]) / 100 / 1000) * 1000;
const nom = (l) => lista(l.map((p) => p.n));
const di = (M, k, fase, m, c = 0, ids = [], mas = {}) => M.tmp.lin.push({ k: 'evento', m, c, e: { k, fase, ids: ids.map((p) => p.id), ...(M.tmp.lin.some((z) => z.e?.fase === 'sortea') ? { so: 1 } : {}), ...mas } });
// La ruleta de picos o los dados con caras. Entran todos, tengan o no algo que perder.
const TOCAN = { regalo: 2, embargo: 1, papa: 1, mision: 1 };
const leToca = (M, x, k, ya) => {
  const v = x.vivos, n = v.length, max = Math.min(TOCAN[k] ?? 3, n > 3 ? 3 : n - 1), modo = x.azar(2) ? 'dados' : 'ruleta', l = ya || x.mezcla([...v]).slice(0, modo === 'ruleta' ? max : 1 + x.azar(max));
  di(M, k, 'sortea', `${modo === 'dados' ? 'Ruedan los dados' : 'Gira la ruleta'}: le toca a ${nom(l)}`, 0, l, { modo, todos: v.map((p) => p.id) }); return l;
};
// xs: lo que le tocó a cada quien. sv: quién se salvó.
const salvo = (l) => (l.length ? `. ${nom(l)} se ${s2(l, 'salvó', 'salvaron')}` : '');
const paga = (M, x, l, k) => { const c = cuanto(M, k, 5); for (const p of l) x.paga(p, c, 'Evento: ' + EVENTOS.find((e) => e[0] === k)[2]); return c; };
const pierden = (M, x, l, k, m, mas) => { const c = cuanto(M, k, 6), hay = l.map((p) => x.cobra(p, c)), iguales = hay.every((z) => z === hay[0]), sin = l.filter((_, i) => !hay[i]); if (sin.length) m += `. ${nom(sin)} no ${s2(sin, 'traía', 'traían')} dinero`; di(M, k, 'pierde', m, iguales ? hay[0] ?? c : c, l, { modo: 'lana', ...(iguales ? {} : { cs: Object.fromEntries(l.map((p, i) => [p.id, -hay[i]])) }), ...mas }); }; // si a alguien no le alcanza, se enseña lo que sí pagó
const castigo = (M, x, p, k, forzoso) => {
  const r = x.castiga(p, cuanto(M, k, 6), forzoso);
  di(M, k, 'pierde', r.modo === 'lana' ? `${p.n} pierde y paga {$}` : r.modo === 'prop' ? `${p.n}: sale a subasta ${r.n}` : `${p.n}: sale a subasta su parte de ${r.n}`, r.modo === 'lana' ? r.c : 0, [p], r);
};
const siguiente = (M, x, t) => { M.sorp.r = null; M.sorp.ap = 0; M.sorp.t = t + (DESDE + x.azar(HASTA - DESDE)) * 1000; };

// --- Papa caliente. r.pa: quién tiene la bomba. r.de: quién se la dio. La hora de la explosión nunca sale del banco.
// El tic-tac: de 0 (lento) a 1 (ya casi). Va por pasos: avisa que se acerca, pero no dice el segundo.
export const ritmo = (M, t) => { const r = M.sorp?.r; return r?.pa ? Math.min(1, Math.max(0, Math.round((1 - (r.fin - t) / r.du) * 20) / 20)) : undefined; };
const MECHA = [15, 35], bombaA = (r, id, de) => { r.pa = id; r.de = de; r.n++; };
export const pasaPapa = (M, id, a, t, vivos) => {
  const r = M.sorp?.r; if (!r?.pa) return 'La bomba ya explotó'; if (r.pa !== id) return 'Tú no tienes la bomba'; if (t >= r.fin) return 'La bomba ya explotó';
  const l = vivos.filter((p) => r.va.includes(p.id)); if (a === id || !l.some((p) => p.id === a)) return 'Escoge a otra persona'; if (l.length > 2 && a === r.de) return 'No se la puedes regresar a quien te la dio'; bombaA(r, a, id);
};
// --- Votar si se subasta una propiedad
export const VOTA = 30, CONVENCER = 60, FIRME = 'Mejor no';
const pide2 = (M, n) => Math.round((M.inicio * n) / 100 / 1000) * 1000;
const dudan = (r, v) => v.filter((p) => r.vo[p.id] === 0 && !r.si[p.id]), prometido = (r, id) => r.of.filter((o) => o.de === id).reduce((a, o) => a + o.c, 0);
const apura = (r, v, t) => { if (r.fase === 1 ? v.every((p) => !r.va.includes(p.id) || r.vo[p.id] !== undefined) : !dudan(r, v).length || r.firme) r.fin = Math.min(r.fin, t + 900); };
// o.q: 'voto' (sí o no), 'ofrece' (dinero o giro), 'acepta' o 'firme'. Devuelve el motivo si no se puede.
export const votaEv = (M, p, o, t, v) => {
  const r = M.sorp?.r; if (!r?.vo) return 'Esa votación ya terminó'; if (!r.va.includes(p.id)) return 'Esta votación no es para ti';
  if (o.q === 'voto') { if (r.fase !== 1) return 'Ya contaron los votos'; if (r.vo[p.id] !== undefined) return 'Ya votaste'; if (o.v !== 0 && o.v !== 1) return 'Escoge sí o no'; r.vo[p.id] = o.v; r.faltan = r.faltan.filter((id) => id !== p.id); return void apura(r, v, t); }
  if (r.fase !== 2) return 'Todavía están votando'; if (r.firme) return 'Ya dijeron que no'; const duda = dudan(r, v), yo = duda.includes(p);
  if (o.q === 'ofrece') {
    const a = duda.find((q) => q.id === o.a); if (yo || r.vo[p.id] === 0) return 'Tú dijiste que no'; if (!a) return 'Esa persona ya contestó'; if (o.g && a.jail) return `${a.n} está en la cárcel y no puede girar`; if (!o.g && !o.c && o.m !== 0 && !CONVENCE.includes(o.m)) return 'Escoge cuánto das';
    const l = r.of.filter((x) => x.de !== p.id || x.a !== a.id); if (!o.g && !o.c && o.m === 0) { r.of = l; return; } const c = o.g ? o.pg || pide2(M, GIRO) : o.c || o.pm || pide2(M, o.m); if (c > p.bal - prometido({ of: l }, p.id)) return 'No te alcanza'; r.of = [...l, { de: p.id, a: a.id, c, g: o.g ? 1 : 0, m: o.g || o.c ? 0 : o.m, ...(o.k ? { k: o.k, n: c / o.fx } : {}) }]; return;
  }
  if (!yo) return 'Eso no te toca a ti'; if (o.q === 'acepta') { const l = r.of.filter((x) => x.a === p.id); if (l.reduce((a, x) => a + (x.g ? 0 : x.c), 0) < o.vio || l.filter((x) => x.g).length < o.vg) return 'La oferta cambió. Mírala otra vez'; r.si[p.id] = 1; } else if (o.q === 'firme') r.firme = p.id; else return 'Acción desconocida'; apura(r, v, t);
};
const cuentaVotos = (M, x, t) => {
  const r = M.sorp.r, k = 'votacion', v = x.vivos.filter((p) => r.va.includes(p.id)), duda = dudan(r, v), q = r.q, no = (m, l) => { siguiente(M, x, t); di(M, k, 'nada', m, 0, l, { n: q.n, no: 1 }); return 1; };
  if (x.vale) for (const o of r.of) if (o.n) o.c = x.vale({ [o.k]: o.n }); // la moneda pudo cambiar de valor mientras decidían
  if (r.fase === 1 && duda.length) {
    if (duda.length === v.length) return no(`Nadie quiso: no se subasta ${q.n}`, v); r.fase = 2; r.fin = t + CONVENCER * 1000; di(M, k, 'duda', `${nom(duda)} no ${s2(duda, 'quiere', 'quieren')}. Todavía se ${s2(duda, 'le', 'les')} puede convencer`, 0, duda, { n: q.n, ya: 1 }); return 1;
  }
  if (duda.length) return no(`${nom(duda)} ${s2(duda, 'dijo', 'dijeron')} que no: no se subasta ${q.n}`, duda);
  const tratos = r.of.filter((o) => r.si[o.a]).map((o) => [v.find((p) => p.id === o.de), v.find((p) => p.id === o.a), o]).filter(([a, b]) => a && b), corto = v.find((p) => tratos.reduce((s, [a, , o]) => s + (a === p ? o.c : 0), 0) > Math.max(0, p.bal));
  if (corto) return no(`A ${corto.n} ya no le alcanza para lo que ofreció: no hay subasta`, [corto]);
  siguiente(M, x, t); if (!x.abre(q)) { di(M, k, 'nada', `${q.n} ya tiene dueño: no hay subasta`, 0, v, { n: q.n, no: 1 }); return 1; }
  const cs = {}, ck = {}, de = (id, k) => { ck[id] = !(id in ck) || ck[id] === k ? k : ''; }; for (const [a, b, o] of tratos) { x.convida(a, b, o.c, o.g, o.k); de(a.id, o.k); if (!o.g) de(b.id, o.k); cs[a.id] = (cs[a.id] || 0) - o.c; if (!o.g) cs[b.id] = (cs[b.id] || 0) + o.c; } di(M, k, 'gana', `Todos quieren: se subasta ${q.n}`, 0, v, { n: q.n, modo: 'prop', ...(tratos.length ? { cs, ck } : {}) }); return 1;
};
const termina = (M, x, t) => {
  if (M.sorp.r.j) { const k = M.sorp.r.k; return sigueJuego(M, x, t, { nom, s2, sigue: () => siguiente(M, x, t), paga: (l) => paga(M, x, l, k), pierden: (l, m, mas) => pierden(M, x, l, k, m, mas), di: (fase, m, c, l, mas) => di(M, k, fase, m, c, l, mas) }); }
  if (M.sorp.r.vo) return cuentaVotos(M, x, t);
  const S = M.sorp, r = S.r, k = r.k, v = x.vivos.filter((p) => !r.va || r.va.includes(p.id)); siguiente(M, x, t); if (!v.length) return 0; // quien llegó a medio reto no participa
  if (k === 'papa') { if (v.length < 2) return 0; const p = v.find((q) => q.id === r.pa) || v[x.azar(v.length)]; pierden(M, x, [p], k, `¡Explotó! ${p.n} tenía la bomba y paga {$}`); return 1; }
  if (k === 'mision') { const p = v.find((q) => q.id === r.a); if (!p) return 0; if (r.ok) di(M, k, 'gana', `${p.n} cumplió la misión y cobra {$}`, paga(M, x, [p], k), [p]); else castigo(M, x, p, k); return 1; }
  if (k === 'rapido') {
    const van = r.van.map((id) => v.find((p) => p.id === id)).filter(Boolean), no = v.filter((p) => !r.van.includes(p.id));
    if (van.length) di(M, k, 'gana', `${van[0].n} fue más rápido y cobra {$}`, paga(M, x, [van[0]], k), [van[0]]);
    if (no.length) pierden(M, x, no, k, `${nom(no)} ${s2(no, 'no tocó el botón y paga', 'no tocaron el botón y pagan')} {$}`); return 1;
  }
  if (k === 'ultimo') {
    const van = r.van.map((id) => v.find((p) => p.id === id)).filter(Boolean), no = v.filter((p) => !r.van.includes(p.id)), g = no.length ? van : van.slice(0, -1), b = no.length ? no : van.slice(-1);
    if (g.length) di(M, k, 'gana', `${nom(g)} ${s2(g, 'tocó', 'tocaron')} a tiempo y ${s2(g, 'cobra', 'cobran')} {$}`, paga(M, x, g, k), g); pierden(M, x, b, k, no.length ? `${nom(b)} ${s2(b, 'no tocó y paga', 'no tocaron y pagan')} {$}` : `${nom(b)} fue el último y paga {$}`); return 1;
  }
  if (r.el) {
    const e = (p) => r.el[p.id], si = v.filter((p) => e(p) !== undefined), no = v.filter((p) => e(p) === undefined), op = r.op; let g = [], b = [], res = '', doble = 0;
    if (k === 'cofres') { const q = x.mezcla([0, 1, 2]); res = `Premio: ${op[q[0]].toLowerCase()}. Trampa: ${op[q[1]].toLowerCase()}`; g = si.filter((p) => e(p) === q[0]); b = si.filter((p) => e(p) === q[1]); }
    if (k === 'cable') { const s = x.azar(4); res = `Explotó el ${op[s].toLowerCase()}`; g = si.filter((p) => e(p) !== s); b = si.filter((p) => e(p) === s); }
    if (k === 'unico') { const veces = (n) => si.filter((p) => e(p) === n).length; g = si.filter((p) => veces(e(p)) === 1); b = si.filter((p) => veces(e(p)) > 1); res = si.map((p) => op[e(p)]).sort((a, c) => a - c).join(' · '); }
    if (k === 'robar') { const l = si.filter((p) => e(p) === 1); res = !l.length ? 'Todos compartieron' : l.length === 1 ? 'Una persona robó' : `Robaron ${l.length}`; if (!l.length) g = si; else if (l.length === 1) { g = l; b = si.filter((p) => p !== l[0]); doble = 1; } else b = si; }
    if (!si.length) res = 'Nadie escogió'; b = [...b, ...no]; const c = doble ? cuanto(M, k, 5) * 2 : 0; if (doble) x.paga(g[0], c, 'Evento: ' + EVENTOS.find((z) => z[0] === k)[2]);
    if (g.length) di(M, k, 'gana', `${res}. ${nom(g)} ${s2(g, 'cobra', 'cobran')} {$}`, doble ? c : paga(M, x, g, k), g, { res }); if (b.length) pierden(M, x, b, k, `${res}. ${nom(b)} ${s2(b, 'paga', 'pagan')} {$}`, { res });
    if (!g.length && !b.length) di(M, k, 'nada', `${res}. Nadie gana ni pierde`, 0, v, { res }); return 1;
  }
  // Quien no apretó su dado a tiempo sacó cero.
  const cuentan = v, pt = (p) => r.pts[p.id] || 0;
  if (k === 'meta') {
    const s = cuentan.reduce((a, p) => a + pt(p), 0), meta = Math.min(r.meta, cuentan.length * 7 - 1), mas = { s, meta };
    if (s >= meta) di(M, k, 'gana', `¡Lo lograron! Sumaron ${s} y cada quien cobra {$}`, paga(M, x, v, k), v, mas); else pierden(M, x, v, k, `Sumaron ${s} de ${meta}: cada quien paga {$}`, mas); return 1;
  }
  if (k === 'equipos') {
    const eq = r.eq.map((l) => v.filter((p) => l.includes(p.id))), prom = eq.map((l) => { const z = l.filter((p) => cuentan.includes(p)); return z.length ? z.reduce((a, p) => a + pt(p), 0) / z.length : -1; }), alto = Math.max(...prom); if (prom.includes(-1)) return 0; // un equipo se quedó sin gente: no cuenta
    if (!alto) { pierden(M, x, v, k, 'Nadie tiró: cada quien paga {$}'); return 1; }
    const g = eq.filter((_, i) => prom[i] === alto).flat(), pd = eq.flat().filter((p) => !g.includes(p));
    di(M, k, 'gana', pd.length ? `Ganó el equipo de ${nom(g)}: {$} para cada quien` : '¡Empate! Los dos equipos cobran {$} por persona', paga(M, x, g, k), g); if (pd.length) pierden(M, x, pd, k, `${nom(pd)} ${s2(pd, 'pierde y paga', 'pierden y pagan')} {$}`); return 1;
  }
  if (['bajo', 'dobles', 'cerca'].includes(k)) {
    const si = v.filter((p) => r.dd[p.id]), no = v.filter((p) => !r.dd[p.id]), dif = (p) => Math.abs(pt(p) - r.num), mide = k === 'cerca' ? dif : pt, z = si.map(mide), m1 = Math.min(...z), m2 = Math.max(...z); let g, b;
    if (k === 'dobles') g = si.filter((p) => r.dd[p.id][0] === r.dd[p.id][1]); else g = si.filter((p) => mide(p) === m1);
    b = k === 'dobles' ? v.filter((p) => !g.includes(p)) : [...(m2 > m1 ? si.filter((p) => mide(p) === m2) : []), ...no];
    const res = k === 'cerca' ? `El número era ${r.num}` : k === 'bajo' && si.length ? `Sacó ${m1}` : '', q = { bajo: 'más bajo', cerca: 'más cerca' }[k];
    if (g.length) di(M, k, 'gana', `${nom(g)} ${k === 'dobles' ? s2(g, 'sacó dobles', 'sacaron dobles') : s2(g, 'quedó ', 'quedaron ') + q} y ${s2(g, 'cobra', 'cobran')} {$}`, paga(M, x, g, k), g, { res }); if (b.length) pierden(M, x, b, k, `${nom(b)} ${s2(b, 'paga', 'pagan')} {$}`); return 1;
  }
  const alto = Math.max(...cuentan.map(pt)), bajo = Math.min(...cuentan.map(pt)), g = cuentan.filter((p) => pt(p) === alto), b = cuentan.filter((p) => pt(p) === bajo);
  if (alto) di(M, k, 'gana', `${nom(g)} ${s2(g, 'sacó', 'sacaron')} el tiro más alto, ${alto}, y ${s2(g, 'cobra', 'cobran')} {$}`, paga(M, x, g, k), g, { s: alto });
  if (bajo < alto || !alto) castigo(M, x, b[x.azar(b.length)], k); return 1;
};

// Los que tienen sentido en este momento: no hay redada si no se puede encerrar a nadie, ni hipotecas que borrar si nadie tiene.
export const jugables = (M, x) => {
  const v = x.vivos, n = v.length, hay = (g) => v.some((p) => x[g](p) > 0);
  const sirve = { redada: hay('encerrable'), votacion: n > 1 && (x.rifables?.() || 0) > 0, equipos: n > 3, energia: v.some((p) => !p.pow), embargo: v.some((p) => x.tiene(p)), regalo: x.libres > n, amnistia: hay('preso'), alivio: hay('hipotecas'), apagon: v.some((p) => p.pow), rompe: hay('gemas') };
  return EVENTOS.map((e) => e[0]).filter((k) => sirve[k] !== false);
};
// Primero sale la categoría y luego el evento. Casi una de cada tres veces es de apostar. No importa cuál salió antes ni quién va ganando.
export const TIPOS = [['apuesta', 32], ['quien', 13], ['ojo', 9], ['pregunta', 8], ['dado', 8], ['reto', 10], ['elige', 5], ['voto', 3], ['bueno', 6], ['malo', 6]], tipoEv = clase;
const sortea = (M, x) => { const van = jugables(M, x), l = TIPOS.map(([z, w]) => [w, van.filter((k) => tipoEv(k) === z)]).filter((z) => z[1].length); let n = x.azar(l.reduce((a, z) => a + z[0], 0)); const g = l.find((z) => (n -= z[0]) < 0)[1]; return g[x.azar(g.length)]; };
const lanza = (M, x, t) => {
  const v = x.vivos, S = M.sorp, n = v.length;
  const k = sortea(M, x), c = cuanto(M, k, 5), pena = cuanto(M, k, 6); siguiente(M, x, t); S.k = k;
  const reto = (seg, mas) => { S.r = { id: M.seq++, k, c, pena, fin: t + seg * 1000, faltan: v.map((p) => p.id), va: v.map((p) => p.id), pts: {}, ...mas }; };
  if (k === 'amnistia') { const l = v.filter((p) => x.preso(p)); l.forEach((p) => x.suelta(p)); return di(M, k, 'ya', `Puertas abiertas: ${nom(l)} ${s2(l, 'sale libre', 'salen libres')}`, 0, l); }
  if (k === 'alivio') { const l = v.filter((p) => x.hipotecas(p) > 0); l.forEach((p) => x.alivia(p)); return di(M, k, 'ya', `Borrón y cuenta nueva: a ${nom(l)} se ${s2(l, 'le', 'les')} borró una hipoteca`, 0, l); }
  if (k === 'energia') { v.forEach((p) => { p.pow = 1; }); return di(M, k, 'ya', 'Todos recargan su poder', 0, v); }
  if (k === 'gema') { const l = leToca(M, x, k), res = l.map((p) => x.regalaGema(p)); return di(M, k, 'ya', l.map((p, i) => `A ${p.n} le cae gratis: ${res[i]}`).join('. '), 0, l, { xs: Object.fromEntries(l.map((p, i) => [p.id, res[i]])), ...(l.length < 2 ? { res: res[0] } : {}) }); }
  if (k === 'cartera') { const l = leToca(M, x, k); return di(M, k, 'gana', `${nom(l)} se ${s2(l, 'encontró', 'encontraron')} una cartera y ${s2(l, 'cobra', 'cobran')} {$}`, paga(M, x, l, k), l); }
  if (k === 'cuenta') { const l = leToca(M, x, k); return pierden(M, x, l, k, `A ${nom(l)} ${s2(l, 'le', 'les')} tocó pagar la cuenta: {$}`); }
  if (k === 'rompe') { const l = leToca(M, x, k), xs = {}, sv = []; for (const p of l) if (x.gemas(p) > 0) xs[p.id] = x.rompeGema(p); else { xs[p.id] = 'No tenía gemas'; sv.push(p); } const b = l.filter((p) => !sv.includes(p)); return di(M, k, 'ya', (b.map((p) => `A ${p.n} se le rompió: ${xs[p.id]}`).join('. ') || 'No se rompió ninguna gema') + salvo(sv), 0, l, { xs, sv: sv.map((p) => p.id), ...(l.length < 2 && b.length ? { res: xs[l[0].id] } : {}) }); }
  if (k === 'redada') { const l = leToca(M, x, k), xs = {}, b = []; for (const p of l) { const antes = x.preso(p); if (x.encerrable(p)) { const q = x.encierra(p); if (!b.includes(q)) b.push(q); xs[q.id] = 'A la cárcel'; } if (!b.includes(p)) xs[p.id] = antes ? 'Ya estaba ahí' : '¡Se salvó!'; } const sv = l.filter((p) => !b.includes(p)); return di(M, k, 'ya', (b.length ? `Redada: ${nom(b)} se ${s2(b, 'va', 'van')} a la cárcel` : 'Redada: nadie se va a la cárcel') + salvo(sv), 0, [...b, ...sv], { xs, sv: sv.map((p) => p.id) }); }
  if (k === 'dormido') { const l = leToca(M, x, k); for (const p of l) p.pierde = (p.pierde || 0) + 1; return di(M, k, 'ya', `${nom(l)} se ${s2(l, 'quedó', 'quedaron')} sin despertador y ${s2(l, 'pierde', 'pierden')} su siguiente turno`, 0, l); }
  if (k === 'apagon') { v.forEach((p) => { p.pow = 0; }); return di(M, k, 'ya', 'Apagón: todos se quedan sin poder', 0, v); }
  if (k === 'votacion') { const q = x.rifa(); reto(VOTA, { vo: {}, si: {}, of: [], fase: 1, q }); return di(M, k, 'reto', `¿Se subasta ${q.n}? Todos votan`, 0, v, { n: q.n, ya: 1 }); }
  if (ELIGE[k]) { const op = ELIGE[k](n); reto(ELIJA, { el: {}, op }); return di(M, k, 'reto', `Reto: ${EVENTOS.find((e) => e[0] === k)[2]}`, c, v, { pena, ya: 1 }); }
  if (JUEGOS.includes(k)) { const [seg, d, m, res] = armaJuego(M, x, k, v, t); reto(seg, d); if (d.tira && n > 2) leToca(M, x, k, [d.tira, d.para].map((id) => v.find((p) => p.id === id))); return di(M, k, 'reto', m, c, v, { ya: 1, res, ...(pena ? { pena } : {}), ...(d.eq ? { eq: d.eq } : {}) }); }
  if (k === 'papa') { const [p] = leToca(M, x, k); const seg = MECHA[0] + x.azar(MECHA[1] - MECHA[0] + 1); reto(seg, { du: seg * 1000, pa: p.id, de: '', n: 0, faltan: [] }); return di(M, k, 'reto', `Papa caliente: la bomba empieza con ${p.n}. Pásenla antes de que explote`, 0, v, { pena, ya: 1, res: `Empieza con ${p.n}` }); }
  if (k === 'ultimo') { reto(26, { van: [] }); return di(M, k, 'reto', 'Prepárense: el último en tocar el botón paga', c, v, { pena, ya: 1 }); }
  if (['bajo', 'dobles', 'cerca'].includes(k)) { const num = k === 'cerca' ? 2 + x.azar(11) : 0; reto(TIRA, { dd: {}, num }); return di(M, k, 'reto', `Reto: ${EVENTOS.find((e) => e[0] === k)[2]}${num ? `, el número es ${num}` : ''}`, c, v, { pena, ya: 1, ...(num ? { res: `Acérquense al ${num}` } : {}) }); }
  if (k === 'auge' || k === 'desplome') { x.bolsa(k === 'auge' ? 1 : -1); return di(M, k, 'ya', k === 'auge' ? 'Fiebre en la bolsa: todo sube de golpe' : 'Truena la bolsa: todo cae de golpe', 0, []); }
  if (k === 'embargo') return castigo(M, x, leToca(M, x, k)[0], k, 1); // si no tiene propiedades, paga dinero
  if (k === 'regalo') { const l = leToca(M, x, k); for (const p of l) p.gratis++; return di(M, k, 'ya', `${nom(l)} se ${s2(l, 'lleva', 'llevan')} gratis una propiedad sin dueño, la que ${s2(l, 'quiera', 'quieran')}`, 0, l); }
  if (k === 'rapido') { reto(26, { van: [] }); return di(M, k, 'reto', 'Prepárense: el primero en tocar el botón gana {$}', c, v, { pena, ya: 1 }); }
  if (k === 'mision') { const [p] = leToca(M, x, k), m = 'tiro'; reto(TIRA, { a: p.id, m, faltan: [p.id], dd: {} }); return di(M, k, 'reto', `Misión para ${p.n}: ${MISIONES[m].toLowerCase()}. Premio: {$}`, c, [p], { m, pena, ya: 1 }); }
  if (k === 'meta') { const meta = n * 7 - 1; reto(TIRA, { meta, dd: {} }); return di(M, k, 'reto', `Reto para todos: sumen ${meta} con sus dados. Premio: {$} para cada quien`, c, v, { meta, pena, ya: 1 }); }
  if (k === 'equipos') { const l = x.mezcla(v.map((p) => p.id)), m = Math.ceil(n / 2), eq = [l.slice(0, m), l.slice(m)]; reto(TIRA, { eq, dd: {} }); return di(M, k, 'reto', `Duelo: ${eq.map((z) => nom(v.filter((p) => z.includes(p.id)))).join(' contra ')}. Premio: {$} por persona`, c, v, { eq, pena, ya: 1 }); }
  reto(TIRA, { dd: {} }); return di(M, 'mayor', 'reto', 'Reto: el tiro más alto gana {$} y el más bajo recibe un castigo', c, v, { pena, ya: 1 });
};

// Cada vez que avanza el reloj. Devuelve 1 si salió una pantalla.
export const porReloj = (M, x, t) => {
  if (!M.eq || M.fin || !M.tiro || x.vivos.length < 2) { if (M.sorp) { deshaz(M, x); M.sorp.r = null; } return 0; }
  const S = (M.sorp ??= { t: t + PRIMERO * 1000, k: '', r: null }); if (x.ocupado) return 0; if (S.r && (!EVENTOS.some((e) => e[0] === S.r.k) || (S.r.k === 'pares' && !S.r.j))) { deshaz(M, x); siguiente(M, x, t); return 0; } // venía de una versión anterior
  if (S.r) return t >= S.r.fin ? termina(M, x, t) : 0; if (t < S.t || x.aMedias) return 0; lanza(M, x, t); return 1;
};
// Acabó una subasta: el siguiente evento deja un respiro.
// La de un castigo es parte del evento: deja el rato completo. Las normales aplazan poquito y una sola vez, para que los eventos no se queden sin salir.
export const respira = (M, t, castigo) => { const S = M.sorp; if (!S || S.r || (!castigo && S.ap)) return; S.ap = 1; S.t = Math.max(S.t, t + (castigo ? AIRE : 20) * 1000); };
// Después de cada jugada: apunta misiones y quita del reto a quien quebró.
export const enReto = (M) => { const r = M.sorp?.r; return !!(r && (r.dd || r.van || r.el || r.vo || r.pa || r.j)); };
// Ya toca un evento: nadie tira hasta que salga, para que no se quede esperando ni caiga encima de un tiro.
export const tocaEvento = (M, t) => !!(M.eq && !M.fin && M.tiro && !M.sub && M.sorp && !M.sorp.r && t >= M.sorp.t && M.pl.filter((p) => !p.out).length > 1);
// Alguien escogió. Lo que escogió queda en secreto hasta el final.
export const eligeReto = (M, id, i, t) => {
  const r = M.sorp?.r; if (!r?.el) return 'Ese reto ya terminó'; if (!r.faltan.includes(id)) return r.el[id] === undefined ? 'Este reto no es para ti' : 'Ya escogiste'; if (!Number.isInteger(i) || !r.op[i]) return 'Escoge una opción';
  r.el[id] = i; r.faltan = r.faltan.filter((q) => q !== id); if (!r.faltan.length) r.fin = Math.min(r.fin, t + 1500);
};
// Alguien apretó su dado: se apunta y, si ya están todos, el resultado sale en cuanto se vea la suma. Devuelve el motivo si no se puede.
export const tiraReto = (M, id, d, t) => {
  const r = M.sorp?.r; if (!r?.dd) return 'Ese reto ya terminó'; if (!r.faltan.includes(id)) return r.dd[id] ? 'Ya tiraste' : 'Este reto no es para ti';
  r.dd[id] = d; r.pts[id] = d[0] + d[1]; r.faltan = r.faltan.filter((q) => q !== id); if (r.k === 'mision' && r.pts[id] > 6) r.ok = 1; if (!r.faltan.length) r.fin = Math.min(r.fin, t + VE);
};
export const porJugada = (M, x, p, op, t) => {
  const r = M.sorp?.r, v = x.vivos; if (!r) return; if (M.fin || v.length < 2) { deshaz(M, x); M.sorp.r = null; return; } if (r.j) return revisaJ(M, x, t);
  if (r.k === 'mision') {
    if (!v.some((q) => q.id === r.a)) termina(M, x, t); return;
  }
  if (r.vo) { const esta = (id) => v.some((q) => q.id === id); r.of = r.of.filter((o) => { const ok = esta(o.de) && esta(o.a); if (!ok) delete r.si[o.a]; return ok; }); if (r.firme && !esta(r.firme)) delete r.firme; apura(r, v, t); if (r.fase === 2 && !v.some((q) => r.vo[q.id] !== 0)) r.fin = Math.min(r.fin, t + 900); return; }
  if (r.pa) { const l = v.filter((q) => r.va.includes(q.id)); if (l.length < 2) siguiente(M, x, t); else if (!l.some((q) => q.id === r.pa)) bombaA(r, l[x.azar(l.length)].id, ''); return; } // si se va quien la tenía, le cae a otra persona
  if (r.van) { if (v.every((q) => r.van.includes(q.id) || (r.va && !r.va.includes(q.id)))) termina(M, x, t); return; }
  r.faltan = r.faltan.filter((id) => v.some((q) => q.id === id)); if (!r.faltan.length) r.fin = Math.min(r.fin, t + VE);
};
