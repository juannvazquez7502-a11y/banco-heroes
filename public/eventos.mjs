// Eventos sorpresa: salen por reloj, no por turnos. Hay buenos, malos y retos: si pierdes un reto o no lo haces, te cuesta.
import { CONVENCE, GIRO } from './juntos.mjs';
import { JUEGOS, armaJuego, sigueJuego, revisaJ, deshaz } from './juegos.mjs';
// [clave, para quién, nombre, icono, qué pasa, premio, castigo]. Premio y castigo en % del dinero con el que empezó cada jugador.
export const EVENTOS = [
  ['lluvia', 'todos', 'Lluvia de billetes', 'billetes', 'El banco le da dinero a todos.', 3, 0],
  ['energia', 'todos', 'Energía para todos', 'rayo', 'El poder de todos vuelve a estar listo. Si el tuyo ya estaba listo, recibes dinero.', 2, 0],
  ['auge', 'todos', 'Fiebre en la bolsa', 'auge', 'Todas las gemas y las acciones valen más de repente.', 0, 0],
  ['meta', 'todos', 'Todos juntos', 'dados', 'Cada quien toca su dado y todo se suma. Si juntos llegan al número que pide la app, todos cobran. Si no llegan, todos pagan.', 5, 3],
  ['rapido', 'todos', '¡El más rápido!', 'reloj', 'Sale un botón en todos los celulares. El primero que lo toca cobra. Quien no lo toca a tiempo paga.', 6, 3],
  ['equipos', 'algunos', 'Duelo de equipos', 'trato', 'La app hace dos equipos. Cada quien toca su dado. El equipo que saca más cobra y el otro paga. Si un equipo tiene más personas, la app hace la cuenta para que sea parejo.', 6, 4],
  ['mundo', 'algunos', 'Mundo premiado', 'globo', 'Sale un tablero al azar. Cobran los que están en ese tablero.', 4, 0],
  ['apoyo', 'algunos', 'La banda al rescate', 'cofre', 'La mitad de los jugadores recibe dinero. Salen al azar.', 5, 0],
  ['suerte', 'uno', 'La suerte te escoge', 'suerte', 'La app escoge a una persona al azar y le da dinero.', 8, 0],
  ['mayor', 'uno', 'El tiro más alto', 'corona', 'Cada quien toca su dado. Quien saca más cobra. Quien saca menos recibe un castigo.', 8, 5],
  ['regalo', 'uno', 'Propiedad de regalo', 'casa', 'La app escoge a una persona al azar. Esa persona se queda gratis una propiedad sin dueño, la que quiera.', 0, 0],
  ['mision', 'uno', 'Misión con reloj', 'martillo', 'A una persona le toca sacar 7 o más con su dado. Todos lo ven. Si lo logra, cobra. Si no, recibe un castigo.', 8, 5],
  ['rentas', 'todos', 'Día de rentas', 'casa', 'El banco te da dinero por tus propiedades: 1 % por cada una, hasta 8 %. Si no tienes, te da 1 %.', 1, 0],
  ['amnistia', 'todos', 'Puertas abiertas', 'candado', 'Todos los que están en la cárcel salen gratis. Los demás reciben dinero.', 2, 0],
  ['gema', 'uno', 'Te cae una gema', 'guante', 'Una persona recibe gratis una gema del infinito. Sale al azar.', 0, 0],
  ['sobre', 'todos', 'Sobre sorpresa', 'cobrar', 'A cada quien le toca un sobre con dinero. Trae del 1 al 6 % y sale al azar.', 1, 0],
  ['cumple', 'uno', '¡Feliz cumpleaños!', 'corona', 'Es el cumpleaños de una persona, al azar. Todos los demás le dan dinero.', 2, 0],
  ['pareja', 'algunos', 'Pareja con suerte', 'trato', 'La app escoge a dos personas al azar y les da dinero.', 6, 0],
  ['reparto', 'todos', 'Reparto de ganancias', 'grafica', 'Ganas 10 % de lo que tienes invertido. A todos les toca algo: por lo menos 1 % y nunca más de 8 % del dinero con el que empezaste.', 1, 0],
  ['alivio', 'todos', 'Borrón y cuenta nueva', 'hipoteca', 'Si tienes hipotecas, una se borra gratis y esa propiedad vuelve a cobrar renta. Si no tienes, recibes dinero.', 2, 0],
  ['bajo', 'todos', 'El tiro más bajo', 'zapato', 'Cada quien toca su dado. Quien saca menos cobra. Quien saca más paga.', 7, 4],
  ['dobles', 'todos', 'Caza dobles', 'dados', 'Cada quien toca su dado. Si te salen dos números iguales, cobras mucho. Si no, pagas poquito.', 10, 1],
  ['pares', 'todos', 'Par o non', 'dados', 'Cada quien toca su dado. Si la suma es par (2, 4, 6, 8, 10 o 12), cobras. Si no, pagas.', 4, 3],
  ['cerca', 'todos', 'Tiro al blanco', 'ojo', 'La app dice un número y cada quien toca su dado. Quien queda más cerca cobra. Quien queda más lejos paga.', 7, 4],
  ['moneda', 'todos', 'Águila o sol', 'moneda', 'Escoges águila o sol y se lanza la moneda. Si le atinas, cobras. Si no, pagas.', 4, 3],
  ['cofres', 'todos', 'Tres cofres', 'cofre', 'Escoges un cofre. Uno tiene premio, uno está vacío y uno tiene una trampa que te cobra.', 7, 5],
  ['unico', 'todos', 'Número único', 'regla', 'Escoges un número en secreto. Si nadie más lo escogió, cobras. Si alguien escogió el mismo, pagas.', 5, 3],
  ['robar', 'todos', '¿Compartes o robas?', 'bolsa', 'Escoges en secreto: compartir o robar. Si todos comparten, todos cobran. Si solo una persona roba, cobra el doble y los demás pagan. Si roban dos o más, todos pagan.', 4, 3],
  ['papa', 'todos', 'Papa caliente', 'bomba', 'Una bomba empieza con una persona al azar. Si la tienes tú, se la pasas a quien quieras. El tic-tac va cada vez más rápido hasta que explota. Quien la tenga en ese momento paga.', 0, 6],
  ['gallos', 'todos', 'Pelea de gallos', 'gallo', 'Salen dos gallos y le apuestas a uno, mucho o poco. Entre menos le apuesten, más paga.', 0, 0],
  ['lucha', 'todos', 'Lucha libre', 'mascara', 'Salen dos luchadores y le apuestas a uno, mucho o poco. Entre menos le apuesten, más paga.', 0, 0],
  ['cohete', 'todos', 'El cohete', 'cohete', 'Apuestas y el cohete sube. Mientras más sube, más ganas. Si explota antes de que te bajes, pierdes tu apuesta.', 0, 0],
  ['penales', 'todos', 'Penales', 'balon', 'Una persona tira y otra para. Las dos escogen un lado en secreto y todos apuestan si es gol.', 0, 0],
  ['cuerda', 'todos', 'Jalar la cuerda', 'cuerda', 'Dos equipos tocan lo más rápido que puedan. El que jale más cobra. El otro no paga.', 5, 0],
  ['sillas', 'todos', 'Las sillas', 'silla', 'Cuando se calla la música, tocas una silla. Siempre falta una. Quien gana cobra y gira la ruleta de premios. Nadie paga.', 8, 0],
  ['cable', 'todos', 'Corta el cable', 'rayo', 'Escoges uno de cuatro cables. Uno explota. Si el tuyo no explota, cobras. Si explota, pagas.', 3, 6],
  ['ultimo', 'todos', 'El último paga', 'reloj', 'Sale un botón en todos los celulares. Tócalo rápido. Todos los que lo tocan cobran, menos el último, que paga. Si alguien no lo toca a tiempo, paga esa persona y los demás cobran.', 3, 5],
  ['votacion', 'todos', '¿La subastamos?', 'martillo', 'La app escoge una propiedad sin dueño y todos votan si se subasta. Con una sola persona que no quiera, no hay subasta. Los demás la pueden convencer con dinero o con un giro de ruleta. Quien no contesta a tiempo cuenta como sí.', 0, 0],
  ['predial', 'todos', 'Llegó el predial', 'escritura', 'Pagas por tus propiedades: 1 % por cada una, hasta 8 %.', 0, 1],
  ['arreglos', 'algunos', 'Se tapó la tubería', 'servicio', 'Pagas por lo que construiste: 1 % por cada casa y 3 % por cada hotel, hasta 8 %.', 0, 1],
  ['recibo', 'todos', 'Recibo sorpresa', 'enviar', 'A cada quien le toca pagar algo. Es del 1 al 6 % y sale al azar.', 0, 1],
  ['redada', 'uno', 'Redada', 'cadena', 'Una persona se va a la cárcel. Sale al azar.', 0, 0],
  ['dormido', 'uno', 'Se quedó dormido', 'reloj', 'Una persona pierde su siguiente turno. Sale al azar.', 0, 0],
  ['apagon', 'todos', 'Apagón', 'rayo', 'Nadie puede usar su poder. Vuelve a estar listo cuando cobras Salida.', 0, 0],
  ['invita', 'uno', 'Te toca invitar', 'mesa', 'Una persona le da dinero a cada uno de los demás. Sale al azar.', 0, 2],
  ['rompe', 'uno', 'Se rompió una gema', 'alma', 'A una persona que tiene gemas se le rompe una. Sale al azar.', 0, 0],
  ['mira', 'algunos', 'Dos en la mira', 'ojo', 'La app escoge a dos personas al azar y las dos pagan.', 0, 5],
  ['pagos', 'todos', 'Día de pagos', 'impuesto', 'Todos le pagan al banco.', 0, 3],
  ['desplome', 'todos', 'Truena la bolsa', 'crisis', 'Todas las gemas y las acciones valen menos de repente.', 0, 0],
  ['hacienda', 'algunos', 'Cayó Hacienda', 'banco', 'Paga la mitad de los jugadores. Salen al azar.', 0, 5],
  ['tormenta', 'algunos', 'Tormenta', 'globo', 'Sale un tablero al azar. Pagan los que están en ese tablero.', 0, 4],
  ['ratero', 'uno', 'Cayó el ratero', 'carcel', 'A una persona le roban dinero. Sale al azar.', 0, 6],
  ['embargo', 'uno', 'Embargo', 'martillo', 'A una persona le ponen en subasta una propiedad o una parte. Sale al azar. El dinero que ofrezcan es para esa persona.', 0, 5],
];
const MALOS = ['pagos', 'desplome', 'hacienda', 'tormenta', 'ratero', 'embargo', 'predial', 'arreglos', 'recibo', 'redada', 'dormido', 'apagon', 'invita', 'rompe', 'mira'];
// Cómo se juega cada reto: apretando el dado, escogiendo algo en secreto o tocando un botón.
export const DADO = ['meta', 'equipos', 'mayor', 'bajo', 'dobles', 'pares', 'cerca'], BOTON = ['rapido', 'ultimo'];
export const ELIGE = { moneda: () => ['Águila', 'Sol'], cofres: () => ['Izquierda', 'Centro', 'Derecha'], unico: (n) => Array.from({ length: Math.max(3, n) }, (_, i) => String(i + 1)), robar: () => ['Compartir', 'Robar'], cable: () => ['Rojo', 'Azul', 'Verde', 'Amarillo'] };
export const PISTA = { papa: '¡Pásala rápido!', votacion: '¿Quieres que se subaste?', mision: 'Saca 7 o más', mayor: 'El más alto gana', equipos: 'Gana el equipo más alto', bajo: 'El más bajo gana', dobles: 'Saca dos iguales', pares: 'Par cobra, non paga', moneda: '¿Qué va a caer?', cofres: 'Premio, vacío o trampa', unico: 'Que nadie más lo escoja', robar: '¿Qué haces?', cable: 'Uno explota' };
const RETOS = [...JUEGOS, 'votacion', 'papa', 'mision', ...DADO, ...BOTON, ...Object.keys(ELIGE)];
export const tono = (k) => (RETOS.includes(k) ? 'reto' : MALOS.includes(k) ? 'malo' : 'bueno');
export const TONOS = { bueno: 'Evento bueno', malo: 'Evento malo', reto: 'Reto' };
export const CASTIGO = 'Sale al azar y puede ser una de tres cosas: pagas dinero, se pone en subasta una propiedad tuya, o se pone en subasta solo una parte. En la subasta, el dinero que ofrezcan es para ti. Si nadie ofrece, te la quedas y pagas dinero. Un evento nunca te deja debiendo.';
export const MISIONES = { gema: 'Compra una gema', fondo: 'Compra acciones en la Bolsa', tiro: 'Saca 7 o más con tu dado' };
export const PRIMERO = 150, DESDE = 180, HASTA = 360; // segundos: el primero, y entre uno y otro
export const AIRE = 60; // segundos libres entre que acaba una subasta y sale otro evento: nunca van pegados
const ELIJA = 30, TIRA = 30, VE = 3200; // segundos para apretar el dado, y lo que se queda a la vista la suma completa
export const MINIMO = 0.05; // lo menos que cuenta en la misión de invertir, del dinero inicial
// Los avisos de un reto que se juega en pantalla duran poco: luego luego sale el dado o el botón.
export const arranca = (x) => x.k === 'evento' && (tono(x.e.k) !== 'reto' || x.e.fase === 'reto'), INTRO = 2300; // el letrero de EVENTO EN CURSO sale al empezar, no en el resultado
export const dura = (x) => (x.k !== 'evento' ? (x.ir ? 3.2 : /^Sorteo de la Lotería/.test(x.m) ? 2.6 : 1) : x.e.ya ? 0.7 : 2.4);
const lista = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l.at(-1)), s2 = (l, a, b) => (l.length > 1 ? b : a);

// x: { vivos, toca, fortuna(p), paga(p, c, por), cobra(p, c), castiga(p, c), libres, gema(p), azar(n), mezcla(l), ocupado }
const cuanto = (M, k, i) => Math.round((M.inicio * EVENTOS.find((e) => e[0] === k)[i]) / 100 / 1000) * 1000;
const nom = (l) => lista(l.map((p) => p.n));
const di = (M, k, fase, m, c = 0, ids = [], mas = {}) => M.tmp.lin.push({ k: 'evento', m, c, e: { k, fase, ids: ids.map((p) => p.id), ...mas } });
const paga = (M, x, l, k) => { const c = cuanto(M, k, 5); for (const p of l) x.paga(p, c, 'Evento: ' + EVENTOS.find((e) => e[0] === k)[2]); return c; };
const pierden = (M, x, l, k, m, mas) => { const c = cuanto(M, k, 6), hay = l.map((p) => x.cobra(p, c)), iguales = hay.every((z) => z === hay[0]); di(M, k, 'pierde', m, iguales ? hay[0] ?? c : c, l, { modo: 'lana', ...(iguales ? {} : { cs: Object.fromEntries(l.map((p, i) => [p.id, -hay[i]])) }), ...mas }); }; // si a alguien no le alcanza, se enseña lo que sí pagó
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
  if (M.sorp.r.j) { const k = M.sorp.r.k; return sigueJuego(M, x, t, { nom, s2, sigue: () => siguiente(M, x, t), paga: (l) => paga(M, x, l, k), di: (fase, m, c, l, mas) => di(M, k, fase, m, c, l, mas) }); }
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
    if (k === 'moneda') { const s = x.azar(2); res = `Cayó ${op[s].toLowerCase()}`; g = si.filter((p) => e(p) === s); b = si.filter((p) => e(p) !== s); }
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
  if (['bajo', 'dobles', 'pares', 'cerca'].includes(k)) {
    const si = v.filter((p) => r.dd[p.id]), no = v.filter((p) => !r.dd[p.id]), dif = (p) => Math.abs(pt(p) - r.num), mide = k === 'cerca' ? dif : pt, z = si.map(mide), m1 = Math.min(...z), m2 = Math.max(...z); let g, b;
    if (k === 'dobles') g = si.filter((p) => r.dd[p.id][0] === r.dd[p.id][1]); else if (k === 'pares') g = si.filter((p) => pt(p) % 2 === 0); else g = si.filter((p) => mide(p) === m1);
    b = k === 'dobles' || k === 'pares' ? v.filter((p) => !g.includes(p)) : [...(m2 > m1 ? si.filter((p) => mide(p) === m2) : []), ...no];
    const res = k === 'cerca' ? `El número era ${r.num}` : k === 'bajo' && si.length ? `Sacó ${m1}` : '', q = { bajo: 'más bajo', cerca: 'más cerca' }[k];
    if (g.length) di(M, k, 'gana', `${nom(g)} ${k === 'dobles' ? s2(g, 'sacó dobles', 'sacaron dobles') : k === 'pares' ? s2(g, 'sacó par', 'sacaron par') : s2(g, 'quedó ', 'quedaron ') + q} y ${s2(g, 'cobra', 'cobran')} {$}`, paga(M, x, g, k), g, { res }); if (b.length) pierden(M, x, b, k, `${nom(b)} ${s2(b, 'paga', 'pagan')} {$}`); return 1;
  }
  const alto = Math.max(...cuentan.map(pt)), bajo = Math.min(...cuentan.map(pt)), g = cuentan.filter((p) => pt(p) === alto), b = cuentan.filter((p) => pt(p) === bajo);
  if (alto) di(M, k, 'gana', `${nom(g)} ${s2(g, 'sacó', 'sacaron')} el tiro más alto, ${alto}, y ${s2(g, 'cobra', 'cobran')} {$}`, paga(M, x, g, k), g, { s: alto });
  if (bajo < alto || !alto) castigo(M, x, b[x.azar(b.length)], k); return 1;
};

// Un porcentaje del dinero inicial, redondeado. Los montos distintos por persona van en cs.
const pc = (M, n) => Math.round((M.inicio * n) / 100 / 1000) * 1000;
const varios = (M, x, k, l, m, mas) => { const cs = {}; for (const [p, n] of l) if (n > 0) { x.paga(p, pc(M, n), 'Evento: ' + EVENTOS.find((e) => e[0] === k)[2]); cs[p.id] = pc(M, n); } else if (n < 0) cs[p.id] = -x.cobra(p, pc(M, -n)); di(M, k, 'ya', m, 0, l.map((z) => z[0]), { cs, ...mas }); };
// Los que tienen sentido en este momento: no hay redada si no se puede encerrar a nadie, ni predial si nadie tiene propiedades.
export const jugables = (M, x) => {
  const v = x.vivos, n = v.length, hay = (g) => v.some((p) => x[g](p) > 0), con = new Set(v.map((p) => p.tab)).size > 1;
  const sirve = { votacion: n > 1 && (x.rifables?.() || 0) > 0, mundo: con, tormenta: con, equipos: n > 3, apoyo: n > 3, hacienda: n > 2, pareja: n > 2, mira: n > 2, embargo: v.some((p) => x.tiene(p)), regalo: x.libres > n, amnistia: hay('preso'), reparto: hay('invertido'), alivio: hay('hipotecas'), predial: hay('props'), arreglos: hay('casas'), redada: hay('encerrable'), apagon: v.some((p) => p.pow), rompe: hay('gemas') };
  return EVENTOS.map((e) => e[0]).filter((k) => sirve[k] !== false);
};
const lanza = (M, x, t) => {
  const v = x.vivos, S = M.sorp, n = v.length, cuenta = M.tab.map((z) => v.filter((p) => p.tab === z.id)), con = cuenta.map((l, i) => (l.length ? i : -1)).filter((i) => i >= 0);
  const van = jugables(M, x);
  // Todos los eventos que se pueden jugar en ese momento tienen la misma probabilidad. No importa cuál salió antes ni quién va ganando.
  const k = van[x.azar(van.length)], c = cuanto(M, k, 5), pena = cuanto(M, k, 6); siguiente(M, x, t); S.k = k;
  const reto = (seg, mas) => { S.r = { id: M.seq++, k, c, pena, fin: t + seg * 1000, faltan: v.map((p) => p.id), va: v.map((p) => p.id), pts: {}, ...mas }; }, uno = () => v[x.azar(n)];
  const menos = n > 5 ? 1 : 2, escoge = (g) => { const l = v.filter((p) => x[g](p) > 0); return l[x.azar(l.length)]; };
  if (k === 'rentas') return varios(M, x, k, v.map((p) => [p, Math.min(8, Math.max(1, x.props(p)))]), 'Día de rentas: el banco le da a cada quien según sus propiedades');
  if (k === 'predial') return varios(M, x, k, v.filter((p) => x.props(p)).map((p) => [p, -Math.min(8, x.props(p))]), 'Llegó el predial: cada quien paga según sus propiedades');
  if (k === 'arreglos') return varios(M, x, k, v.filter((p) => x.casas(p)).map((p) => [p, -Math.min(8, x.casas(p))]), 'Se tapó la tubería: cada quien paga según sus casas y hoteles');
  if (k === 'reparto') return varios(M, x, k, v.map((p) => [p, Math.min(8, Math.max(1, Math.round((x.invertido(p) * 10) / M.inicio)))]), 'Reparto de ganancias: cada quien recibe según lo que tiene invertido');
  if (k === 'sobre') return varios(M, x, k, v.map((p) => [p, 1 + x.azar(6)]), 'Sobre sorpresa: a cada quien le tocó un monto distinto');
  if (k === 'recibo') return varios(M, x, k, v.map((p) => [p, -1 - x.azar(6)]), 'Recibo sorpresa: a cada quien le llegó uno distinto');
  if (k === 'amnistia') { const l = v.filter((p) => x.preso(p)), o = v.filter((p) => !l.includes(p)); l.forEach((p) => x.suelta(p)); return varios(M, x, k, [...l.map((p) => [p, 0]), ...o.map((p) => [p, 2])], `Puertas abiertas: ${nom(l)} ${s2(l, 'sale libre', 'salen libres')}`); }
  if (k === 'alivio') { const l = v.filter((p) => x.hipotecas(p) > 0), o = v.filter((p) => !l.includes(p)); l.forEach((p) => x.alivia(p)); return varios(M, x, k, [...l.map((p) => [p, 0]), ...o.map((p) => [p, 2])], `Borrón y cuenta nueva: a ${nom(l)} se le borró una hipoteca`); }
  if (k === 'cumple' || k === 'invita') { const p = uno(), cs = {}; let s = 0; for (const q of v) if (q !== p) { const z = k === 'cumple' ? x.pasa(q, p, pc(M, menos)) : x.pasa(p, q, pc(M, menos)); s += z; cs[q.id] = k === 'cumple' ? -z : z; } cs[p.id] = k === 'cumple' ? s : -s; return di(M, k, 'ya', k === 'cumple' ? `¡Es cumpleaños de ${p.n}! Entre todos le dan {$}` : `${p.n} invita a todos y paga {$}`, s, [p], { cs }); }
  if (k === 'pareja') { const l = x.mezcla(v).slice(0, 2); return di(M, k, 'ya', `Pareja con suerte: ${nom(l)} cobran {$}`, paga(M, x, l, k), l); }
  if (k === 'mira') { const l = x.mezcla(v).slice(0, 2); return pierden(M, x, l, k, `Dos en la mira: ${nom(l)} pagan {$}`); }
  if (k === 'gema') { const p = uno(), res = x.regalaGema(p); return di(M, k, 'ya', `A ${p.n} le cae gratis: ${res}`, 0, [p], { res }); }
  if (k === 'rompe') { const p = escoge('gemas'), res = x.rompeGema(p); return di(M, k, 'ya', `A ${p.n} se le rompió: ${res}`, 0, [p], { res }); }
  if (k === 'redada') { const p = x.encierra(escoge('encerrable')); return di(M, k, 'ya', `Redada: ${p.n} se va a la cárcel`, 0, [p]); }
  if (k === 'dormido') { const p = uno(); p.pierde = (p.pierde || 0) + 1; return di(M, k, 'ya', `${p.n} se quedó dormido y pierde su siguiente turno`, 0, [p]); }
  if (k === 'apagon') { v.forEach((p) => { p.pow = 0; }); return di(M, k, 'ya', 'Apagón: todos se quedan sin poder', 0, v); }
  if (k === 'votacion') { const q = x.rifa(); reto(VOTA, { vo: {}, si: {}, of: [], fase: 1, q }); return di(M, k, 'reto', `¿Se subasta ${q.n}? Todos votan`, 0, v, { n: q.n, ya: 1 }); }
  if (ELIGE[k]) { const op = ELIGE[k](n); reto(ELIJA, { el: {}, op }); return di(M, k, 'reto', `Reto: ${EVENTOS.find((e) => e[0] === k)[2]}`, c, v, { pena, ya: 1 }); }
  if (JUEGOS.includes(k)) { const [seg, d, m, res] = armaJuego(M, x, k, v, t); reto(seg, d); return di(M, k, 'reto', m, c, v, { ya: 1, res, ...(d.eq ? { eq: d.eq } : {}) }); }
  if (k === 'papa') { const p = uno(); const seg = MECHA[0] + x.azar(MECHA[1] - MECHA[0] + 1); reto(seg, { du: seg * 1000, pa: p.id, de: '', n: 0, faltan: [] }); return di(M, k, 'reto', `Papa caliente: la bomba empieza con ${p.n}. Pásenla antes de que explote`, 0, v, { pena, ya: 1, res: `Empieza con ${p.n}` }); }
  if (k === 'ultimo') { reto(26, { van: [] }); return di(M, k, 'reto', 'Prepárense: el último en tocar el botón paga', c, v, { pena, ya: 1 }); }
  if (['bajo', 'dobles', 'pares', 'cerca'].includes(k)) { const num = k === 'cerca' ? 2 + x.azar(11) : 0; reto(TIRA, { dd: {}, num }); return di(M, k, 'reto', `Reto: ${EVENTOS.find((e) => e[0] === k)[2]}${num ? `, el número es ${num}` : ''}`, c, v, { pena, ya: 1, ...(num ? { res: `Acérquense al ${num}` } : {}) }); }
  if (k === 'lluvia') return di(M, k, 'ya', 'Lluvia de billetes: cada quien recibe {$}', paga(M, x, v, k), v);
  if (k === 'energia') { const l = v.filter((p) => p.pow); v.forEach((p) => { p.pow = 1; }); return di(M, k, 'ya', l.length ? `Todos recargan su poder. ${nom(l)} ya lo ${s2(l, 'tenía y recibe', 'tenían y reciben')} {$}` : 'Todos recargan su poder', l.length ? paga(M, x, l, k) : 0, v, l.length ? { cs: Object.fromEntries(l.map((p) => [p.id, cuanto(M, k, 5)])) } : {}); }
  if (k === 'mundo') { const i = con[x.azar(con.length)]; return di(M, k, 'ya', `Mundo premiado: ${M.tab[i].n}. ${nom(cuenta[i])} ${s2(cuenta[i], 'cobra', 'cobran')} {$}`, paga(M, x, cuenta[i], k), cuenta[i], { tab: M.tab[i].id }); }
  if (k === 'apoyo') { const l = x.mezcla(v).slice(0, Math.floor(n / 2)); return di(M, k, 'ya', `La banda al rescate: ${nom(l)} reciben {$}`, paga(M, x, l, k), l); }
  if (k === 'auge' || k === 'desplome') { x.bolsa(k === 'auge' ? 1 : -1); return di(M, k, 'ya', k === 'auge' ? 'Fiebre en la bolsa: todo sube de golpe' : 'Truena la bolsa: todo cae de golpe', 0, []); }
  if (k === 'pagos') return pierden(M, x, v, k, 'Día de pagos: cada quien paga {$}');
  if (k === 'hacienda') { const l = x.mezcla(v).slice(0, Math.floor(n / 2)); return pierden(M, x, l, k, `Cayó Hacienda: ${nom(l)} ${s2(l, 'paga', 'pagan')} {$}`); }
  if (k === 'tormenta') { const i = con[x.azar(con.length)]; return pierden(M, x, cuenta[i], k, `Tormenta en ${M.tab[i].n}: ${nom(cuenta[i])} ${s2(cuenta[i], 'paga', 'pagan')} {$}`, { tab: M.tab[i].id }); }
  if (k === 'ratero') { const p = uno(); return pierden(M, x, [p], k, `Le robaron {$} a ${p.n}`); }
  if (k === 'embargo') { const l = v.filter((p) => x.tiene(p)); return castigo(M, x, l[x.azar(l.length)], k, 1); }
  if (k === 'suerte') { const p = uno(); return di(M, k, 'ya', `La suerte escogió a ${p.n}: recibe {$}`, paga(M, x, [p], k), [p]); }
  if (k === 'regalo') { const p = uno(); p.gratis++; return di(M, k, 'ya', `${p.n} se lleva gratis una propiedad sin dueño, la que quiera`, 0, [p]); }
  if (k === 'rapido') { reto(26, { van: [] }); return di(M, k, 'reto', 'Prepárense: el primero en tocar el botón gana {$}', c, v, { pena, ya: 1 }); }
  if (k === 'mision') { const p = uno(), m = 'tiro'; reto(TIRA, { a: p.id, m, faltan: [p.id], dd: {} }); return di(M, k, 'reto', `Misión para ${p.n}: ${MISIONES[m].toLowerCase()}. Premio: {$}`, c, [p], { m, pena, ya: 1 }); }
  if (k === 'meta') { const meta = n * 7 - 1; reto(TIRA, { meta, dd: {} }); return di(M, k, 'reto', `Reto para todos: sumen ${meta} con sus dados. Premio: {$} para cada quien`, c, v, { meta, pena, ya: 1 }); }
  if (k === 'equipos') { const l = x.mezcla(v.map((p) => p.id)), m = Math.ceil(n / 2), eq = [l.slice(0, m), l.slice(m)]; reto(TIRA, { eq, dd: {} }); return di(M, k, 'reto', `Duelo: ${eq.map((z) => nom(v.filter((p) => z.includes(p.id)))).join(' contra ')}. Premio: {$} por persona`, c, v, { eq, pena, ya: 1 }); }
  reto(TIRA, { dd: {} }); return di(M, 'mayor', 'reto', 'Reto: el tiro más alto gana {$} y el más bajo recibe un castigo', c, v, { pena, ya: 1 });
};

// Cada vez que avanza el reloj. Devuelve 1 si salió una pantalla.
export const porReloj = (M, x, t) => {
  if (!M.eq || M.fin || !M.tiro || x.vivos.length < 2) { if (M.sorp) { deshaz(M, x); M.sorp.r = null; } return 0; }
  const S = (M.sorp ??= { t: t + PRIMERO * 1000, k: '', r: null }); if (x.ocupado) return 0;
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
