// Eventos que se juegan en vivo. Unos son de apostar y dos dan premio sin apostar: cuerda y sillas.
import { PATIO, SABER, COMOP, armaP, juegaP, sigueP, revisaP, jalaP, vivoP, tapaP, sorteaDiente } from './patio.mjs'; export { PATIO, SABER };
export const GALLOS = [['giro', 'El Giro'], ['diablo', 'Diablo Rojo'], ['pinto', 'Pinto Loco'], ['nieve', 'Copo de Nieve'], ['rayo', 'Rayo Azul'], ['oro', 'Don Dorado'], ['punk', 'Cresta Punk'], ['abuelo', 'El Abuelo']];
export const LUCHAS = [['tigre', 'Tigre Volador'], ['mole', 'Kid Mole'], ['trueno', 'Trueno Azul'], ['calaca', 'La Calaca'], ['nopal', 'El Nopal'], ['cosmo', 'Cosmo Kid'], ['toro', 'Toro Bravo'], ['luna', 'Reina Luna']];
export const LADOS = ['Izquierda', 'Centro', 'Derecha'], FERIA = ['caballos', 'ajolotes', 'bolita', 'corre', 'pinata', 'toro', 'volado', 'pares', 'box', 'alebrijes', 'trajineras', 'chapulines', 'trompos', 'tacos', 'canicas', 'rana', 'globos', 'rehilete', 'cucaracha'], VUELA = ['cohete', 'palo', 'cantoya', 'torre', 'combi', 'chile'], CONAPUESTA = ['gallos', 'lucha', ...FERIA, ...VUELA, 'penales'], CONPREMIO = ['cuerda', 'sillas'], JUEGOS = [...CONAPUESTA, ...CONPREMIO, ...PATIO];
export const CABALLOS = [['canelo', 'Canelo'], ['tequila', 'Tequila'], ['lucero', 'Lucero'], ['relampago', 'Relámpago'], ['azabache', 'Azabache'], ['palomo', 'Palomo']];
export const AJOLOTES = [['pancho', 'Pancho'], ['xochi', 'Xochi'], ['nopalito', 'Nopalito'], ['chilaquil', 'Chilaquil'], ['tamal', 'Tamal'], ['churro', 'Churro']];
export const BARAJA = [['sol', 'El Sol'], ['luna', 'La Luna'], ['nopal', 'El Nopal'], ['corazon', 'El Corazón'], ['estrella', 'La Estrella'], ['sandia', 'La Sandía'], ['rana', 'La Rana'], ['calavera', 'La Calavera'], ['rosa', 'La Rosa'], ['pera', 'La Pera']];
export const BOXEO = [['tepito', 'Kid Tepito'], ['martillo', 'El Martillo'], ['zurda', 'La Zurda'], ['relampago', 'Rayo Ruiz'], ['yunque', 'El Yunque'], ['avispa', 'La Avispa']];
export const ALEBRIJES = [['jaguar', 'Jaguar Alado'], ['serpiente', 'Serpiente de Fuego'], ['liebre', 'Liebre Cósmica'], ['buho', 'Búho Dorado'], ['iguana', 'Iguana Arcoíris'], ['coyote', 'Coyote Místico']];
export const TRAJINERAS = [['lupita', 'Lupita'], ['rosita', 'Rosita'], ['chabela', 'Chabela'], ['carmela', 'Carmela'], ['xochitl', 'Xóchitl'], ['adelita', 'Adelita']];
export const CHAPULINES = [['saltarin', 'Saltarín'], ['limon', 'Limón'], ['salsa', 'Salsita'], ['pinto', 'Pintito'], ['resorte', 'Resorte'], ['cacahuate', 'Cacahuate']];
export const TROMPOS = [['bailarin', 'Bailarín'], ['remolino', 'Remolino'], ['zumbido', 'Zumbido'], ['mareado', 'Mareado'], ['tornado', 'Tornado'], ['pirinola', 'Pirinola']];
export const TAQUEROS = [['mary', 'Doña Mary'], ['flaco', 'El Flaco'], ['beto', 'Don Beto'], ['guera', 'La Güera'], ['primo', 'El Primo']];
export const CANICAS = [['ojo', 'Ojo de Gato'], ['agua', 'Agüita'], ['fuego', 'Lumbre'], ['luna', 'Lunita'], ['menta', 'Menta'], ['galaxia', 'Galaxia']];
const SALEN = { box: [BOXEO, 2], alebrijes: [ALEBRIJES, 2], trajineras: [TRAJINERAS, 4], chapulines: [CHAPULINES, 4], trompos: [TROMPOS, 4], tacos: [TAQUEROS, 3], canicas: [CANICAS, 4], gallos: [GALLOS, 2], lucha: [LUCHAS, 2], caballos: [CABALLOS, 4], ajolotes: [AJOLOTES, 4], corre: [BARAJA, 4] }, FIJOS = { rana: ['En la boca', 'A un lado', 'Afuera'], globos: ['Rojo', 'Azul', 'Verde', 'Amarillo'], rehilete: ['Sol', 'Luna', 'Estrella', 'Corazón'], cucaracha: LADOS, bolita: LADOS, pinata: ['1 o 2 golpes', '3 o 4 golpes', '5 o 6 golpes'], toro: ['Aguanta', 'Se cae'], volado: ['Águila', 'Sol'], pares: ['Par', 'Non'] };
// Cuántos lados tiene la apuesta y cómo se llama cada uno.
export const nLados = (r) => r.pe?.length || FIJOS[r.k]?.length || 2, nomLado = (r, i) => (r.pe ? SALEN[r.k][0].find((z) => z[0] === r.pe[i])[1] : FIJOS[r.k][i]);
export const FICHAS = [1, 3, 5, 10], TOPE = 20; // lo que se puede apostar, en % del dinero con el que empezaron
export const PIENSA = 30, DURA = { gallos: 9000, lucha: 9000, penales: 5500, caballos: 9000, ajolotes: 9000, bolita: 8500, corre: 8000, pinata: 8000, toro: 9500, volado: 3900, pares: 3400, box: 9000, alebrijes: 9000, trajineras: 9000, chapulines: 8500, trompos: 9000, tacos: 9000, canicas: 7000, rana: 6000, globos: 6000, rehilete: 7500, cucaracha: 7500 }, JALA = 10000, TOCA = 6000, GRACIA = 1300, TARDE = 900; // segundos para apostar y milisegundos de cada función
const SIGUE = 1500, POR = 14, BASE = 5, MIN = 1.1, MAX = 6;
const pc = (M, n) => Math.round((M.inicio * n) / 100 / 1000) * 1000;

// Cuánto paga cada lado. Entre menos dinero tenga encima, más paga. El banco pone un poco en cada lado para que siempre haya con quién jugar.
const PESO = { penales: [2 / 3, 1 / 3] };
export const DUELO = [1.5, 3]; // quien tira y quien para apuestan entre sí: uno pone el doble porque el gol es más fácil
const mon = (M, x, p, n, k) => (x.monto ? x.monto(p, n, k) : pc(M, n));
// a.d dice cuánto se apostó de cada moneda, contado en sus billetes. Todo regresa en esas mismas monedas.
const por2 = (d, m) => Object.fromEntries(Object.entries(d).map(([k, n]) => [k, n * m])), junta2 = (a, b) => { const r = { ...a }; for (const [k, n] of Object.entries(b)) r[k] = (r[k] || 0) + n; return r; };
const suyo = (x, p, a) => a.d || x.suyo(p, a.c), suma3 = (d) => Object.values(d).reduce((a, n) => a + n, 0), solaD = (d) => (Object.keys(d).length === 1 ? Object.keys(d)[0] : '');
// En los penales el gol sale dos de cada tres veces; en los demás, todos los lados salen igual de seguido. Si se juntan en uno, el banco sube los pagos: en promedio la apuesta no le quita ni le regala dinero a la mesa.
const TOPES = { 2: MAX, 3: 8, 4: 10 };
export const momios = (M, r) => { if (!PESO[r.k]) { const N = nLados(r), u = pc(M, BASE), b = Array(N).fill(0), top = TOPES[N]; for (const x of Object.values(r.ap)) b[x.v] += x.c; const B = b.reduce((a, x) => a + x, 0), m = b.map((x) => Math.min(top, (B + N * u) / (x + u))); for (let i = 0; i < 6; i++) { const da = b.reduce((a, x, j) => a + x * m[j], 0) / N; if (!(da > 0 && da < B)) break; m.forEach((x, j) => { m[j] = Math.min(top, (x * B) / da); }); } return m.map((x) => Math.max(MIN, Math.floor(x * 10 + 1e-6) / 10)); } const s = 2 * pc(M, BASE), w = PESO[r.k] || [0.5, 0.5], b = [0, 1].map((i) => Object.entries(r.ap).reduce((a, [id, x]) => a + (x.v === i && id !== r.tira && id !== r.para ? x.c : 0), 0)), t = b[0] + b[1] + s; const B = b[0] + b[1], m = b.map((x, i) => Math.min(MAX, t / (x + s * w[i]))); for (let i = 0; i < 6; i++) { const da = b.reduce((a, x, j) => a + x * w[j] * m[j], 0); if (!(da > 0 && da < B)) break; m.forEach((x, j) => { m[j] = Math.min(MAX, (x * B) / da); }); } return m.map((x) => Math.max(MIN, Math.floor(x * 10 + 1e-6) / 10)); };
// El cohete: el premio crece cada vez más rápido. Llega hasta 10 veces.
export const LUNA = 10, sube = (ms) => Math.min(LUNA, Math.floor(Math.exp(Math.max(0, ms) / 10000) * 100 + 1e-9) / 100), tarda = (m) => 10000 * Math.log(m);
// Quién va ganando la cuerda: promedio de jalones de cada equipo. De -1 (izquierda) a 1 (derecha).
export const jalan = (r) => r.eq.map((l) => (l.length ? l.reduce((a, id) => a + (r.ja[id] || 0), 0) / l.length : 0)), tira3 = (r) => { const [a, b] = jalan(r); return Math.max(-0.95, Math.min(0.95, (b - a) / 14)); };
export const enPlena = (M) => { const r = M.sorp?.r; return !!r?.j && (r.fase === 2 || !CONAPUESTA.includes(r.k)); };

const puestos = (x, n) => { const l = []; for (let v = 0; l.length < n && v < 4000; v++) { const z = { x: Math.round(12 + x.azar(77)) / 100, y: Math.round(17 + x.azar(64)) / 100 }; if (l.every((q) => Math.abs(q.x - z.x) >= 0.23 || Math.abs(q.y - z.y) >= (n > 5 ? 0.215 : 0.24))) l.push(z); else if (v % 500 === 499) l.length = 0; } while (l.length < n) l.push({ x: 0.14 + 0.24 * (l.length % 4), y: l.length < 4 ? 0.3 : 0.7 }); return l; };
const ronda = (r, x, t) => { r.ron = (r.ron || 0) + 1; r.ini = t + 900; r.cal = 2500 + x.azar(4001); r.pu = puestos(x, r.gente.length - 1).map((p) => ({ ...p, id: '' })); r.fin = r.ini + r.cal + TOCA; };

// Los que crecen hasta que algo sale mal: qué puede pasar, qué se dice si pasa, si ya era tarde y si llegó al final.
export const VUELO = {
  cohete: { antes: 'explote', pum: '¡Explotó!', son: 'boom', tarde: 'Ya había explotado', pega: 'El cohete todavía no despega', res: 'Explotó en', luna: '¡Llegó a la luna!', aviso: 'El cohete: apuesten y bájense antes de que explote', pie: 'Si explota contigo adentro, pierdes lo que apostaste' },
  palo: { antes: 'se resbale', pum: '¡Se resbaló!', son: 'uy', tarde: 'Ya se había resbalado', pega: 'Todavía no empieza a subir', res: 'Se resbaló en', luna: '¡Llegó hasta arriba!', aviso: 'El palo encebado: apuesten y bájense antes de que se resbale', pie: 'Si se resbala antes de que te bajes, pierdes lo que apostaste' },
  cantoya: { antes: 'se queme', pum: '¡Se quemó!', son: 'boom', tarde: 'Ya se había quemado', pega: 'El globo todavía no sube', res: 'Se quemó en', luna: '¡Llegó a las estrellas!', aviso: 'Globo de Cantoya: apuesten y bájense antes de que se queme', pie: 'Si se quema antes de que te bajes, pierdes lo que apostaste' },
  torre: { antes: 'se caiga', pum: '¡Se cayó!', son: 'uy', tarde: 'Ya se había caído', pega: 'Todavía no empieza la torre', res: 'Se cayó en', luna: '¡La torre quedó completa!', aviso: 'La torre de tacos: apuesten y bájense antes de que se caiga', pie: 'Si se cae antes de que te bajes, pierdes lo que apostaste' },
  combi: { antes: 'choque', pum: '¡Chocó!', son: 'golpe', tarde: 'Ya había chocado', pega: 'La combi todavía no arranca', res: 'Chocó en', luna: '¡Llegó a la base!', aviso: 'La combi sin frenos: apuesten y bájense antes de que choque', pie: 'Si choca contigo adentro, pierdes lo que apostaste' },
  chile: { antes: 'se enchile', pum: '¡Se enchiló!', son: 'uy', tarde: 'Ya se había enchilado', pega: 'Todavía no empieza a comer', res: 'Se enchiló en', luna: '¡Se los comió todos!', aviso: 'Concurso de chiles: apuesten y bájense antes de que se enchile', pie: 'Si se enchila antes de que te bajes, pierdes lo que apostaste' },
};
const DICE = { box: 'Pelea de box: apuesten a uno', alebrijes: 'Pelea de alebrijes: apuesten a uno', trajineras: 'Carrera de trajineras: apuesten a una', chapulines: 'Carrera de chapulines: apuesten a uno', trompos: 'Guerra de trompos: apuesten al que gira más tiempo', tacos: 'Concurso de tacos: apuesten a quien come más', canicas: 'Las canicas: apuesten a la que queda más cerca del hoyo', rana: 'El juego de la rana: apuesten a dónde cae la ficha', globos: 'Dardos y globos: apuesten al color que truena', rehilete: 'La ruleta de la feria: apuesten a un dibujo', cucaracha: 'La cucaracha: apuesten a cuál hoyo se mete', caballos: 'Carrera de caballos: apuesten a uno', ajolotes: 'Carrera de ajolotes: apuesten a uno', bolita: '¿Dónde quedó la bolita? Apuesten a un vaso', corre: '¡Corre y se va! Apuesten a la carta que sale primero', pinata: 'La piñata: apuesten con cuántos golpes se rompe', toro: 'El jaripeo: apuesten si aguanta o se cae', volado: 'Águila o sol: apuesten a un lado', pares: 'Par o non: apuesten a cómo sale la suma' };
// Lo que cada evento necesita para empezar. Devuelve [segundos, datos, texto del aviso, lo que dice en grande].
export const armaJuego = (M, x, k, v, t) => {
  const b = { j: 1, ap: {}, fase: 1 };
  if (k === 'gallos' || k === 'lucha') { const [a, z] = x.mezcla(k === 'gallos' ? GALLOS : LUCHAS); return [PIENSA, { ...b, pe: [a[0], z[0]] }, `${k === 'gallos' ? 'Pelea de gallos' : 'Lucha libre'}: ${a[1]} contra ${z[1]}. Apuesten a uno`, `${a[1]} contra ${z[1]}`]; }
  if (FERIA.includes(k)) { const l = SALEN[k] && x.mezcla(SALEN[k][0]).slice(0, SALEN[k][1]); return [PIENSA, { ...b, ...(l ? { pe: l.map((z) => z[0]) } : {}) }, DICE[k], l && k !== 'corre' ? l.map((z) => z[1]).join(', ') : 'Escoge y apuesta']; }
  if (VUELA.includes(k)) return [PIENSA, b, VUELO[k].aviso, 'Bájate a tiempo']; if (PATIO.includes(k)) { const z = armaP(M, x, k, v, t); sorteaDiente(z[1], x); return z; }
  if (k === 'penales') { const [a, z] = x.mezcla(v); return [PIENSA, { ...b, tira: a.id, para: z.id }, `Penales: tira ${a.n} y para ${z.n}. Apuesten`, `Tira ${a.n}, para ${z.n}`]; }
  if (k === 'cuerda') { const l = x.mezcla(v.map((p) => p.id)), m = Math.ceil(l.length / 2); return [(3000 + JALA + GRACIA * 2) / 1000, { j: 1, eq: [l.slice(0, m), l.slice(m)], ja: {}, ini: t + 3000, faltan: [] }, 'Jalar la cuerda: toquen lo más rápido que puedan', '¡A jalar!']; }
  const r = { j: 1, gente: v.map((p) => p.id), fuera: [], faltan: [] }; ronda(r, x, t); return [(r.fin - t) / 1000, r, 'Las sillas: cuando se calle la música, toca una silla', 'Siempre falta una'];
};

const regresa = (M, x, r) => { for (const [id, b] of Object.entries(r.ap || {})) { const p = x.vivos.find((q) => q.id === id); if (!p) continue; const d = suyo(x, p, b), m = (b.m || 1) - (b.casa ? 1 : 0); if (m > 0) x.vuelve(p, por2(d, m), b.m ? 'Apuesta ganada' : 'Apuesta devuelta'); if (b.m) x.anota(p, x.vale(por2(d, b.m - 1))); } r.ap = {}; };
// Lo que saca cada apuesta ya decidida.
const saque = (r, a) => (a.v === r.gan ? a.mo || r.mo[a.v] : 0);
// Lo que cobra quien ganó y su ganancia limpia. En el duelo de penales recupera lo suyo y se lleva lo que puso la otra persona, cada parte en su moneda.
const cobro = (x, r, p, a, m) => { const mio = suyo(x, p, a), id = p.id === r.tira ? r.para : r.tira, riv = a.mo && r.ap[id], de = riv && (riv.d || x.suyo(p, riv.c)), d = riv ? junta2(a.casa ? {} : mio, de) : por2(mio, a.casa ? m - 1 : m); return { d, neto: x.vale(d) - (a.casa ? 0 : x.vale(mio)), k: solaD(de || mio), n: de ? suma3(de) : suma3(mio) * (m - 1) }; };
// Se acabó antes de tiempo: si ya había ganador se paga, y si no, a cada quien lo suyo.
export const deshaz = (M, x, t = Date.now()) => {
  const r = M.sorp?.r; if (!r?.j) return; if (VUELA.includes(r.k) && r.fase === 2 && t >= r.ini + Math.min(r.bum, tarda(LUNA))) { r.gan = 0; r.mo = [r.bum >= tarda(LUNA) ? LUNA : 0]; for (const a of Object.values(r.ap)) if (a.m) a.mo = a.m; } if (!(r.mo && r.fase === 2)) return regresa(M, x, r);
  for (const [id, a] of Object.entries(r.ap)) { const p = x.vivos.find((q) => q.id === id); if (!p) continue; const m = saque(r, a); if (m) { const { d, neto } = cobro(x, r, p, a, m); x.vuelve(p, d, 'Apuesta ganada'); x.anota(p, neto); } else if (!a.casa) x.anota(p, -x.vale(suyo(x, p, a))); } r.ap = {};
};
// Apostar. Quien no trae ni para lo mínimo juega con dinero de la casa: si gana cobra y si pierde no paga.
// Si guardó su dinero, primero sale de ahí. El mínimo es el más barato entre las monedas que tiene.
const barata = (M, x, p, con) => [con, p.tab, ...Object.keys(p.div || {}).filter((k) => p.div[k] > 0)].filter(Boolean).map((k) => [mon(M, x, p, FICHAS[0], k), k]).sort((a, b) => a[0] - b[0])[0], minimo = (M, x, p, con) => { const n = barata(M, x, p, con)[0]; x.saca?.(p, n); return n; };
const mete = (M, x, r, p, v, c, l, con) => { const uno = minimo(M, x, p, con), casa = p.bal < uno; if (casa) c = uno; const d = casa ? x.suyo(p, c) : x.aparta(p, c, con); r.ap[p.id] = { v, c, d, ...(casa ? { casa: 1 } : {}), ...(l === undefined ? {} : { l }) }; r.faltan = r.faltan.filter((id) => id !== p.id); };
const suLado = (r, id) => (id === r.tira ? 0 : id === r.para ? 1 : -1);

// o.q: 'apuesta' (v lado, l esquina del penal, c cantidad), 'baja' (ms que vio) o 'silla' (v cuál, ron ronda). Devuelve el motivo si no se puede.
export const juegaEv = (M, x, p, o, t) => {
  const r = M.sorp?.r; if (!r?.j) return 'Ese evento ya terminó'; if (!r.va.includes(p.id)) return 'Este evento no es para ti'; if (PATIO.includes(r.k)) return juegaP(M, x, p, o, t);
  if (o.q === 'apuesta') {
    if (!r.ap) return 'Aquí no se apuesta'; if (r.ap[p.id]) return 'Ya apostaste'; if (r.fase !== 1 || t >= r.fin) return 'Ya no se puede apostar'; const s = r.k === 'penales' ? suLado(r, p.id) : -1; let v = s < 0 ? o.v : s, l;
    if (VUELA.includes(r.k)) v = 0; else if (!Number.isInteger(v) || v < 0 || v >= nLados(r)) return 'Escoge a quién le vas'; if (s >= 0) { l = o.l; if (![0, 1, 2].includes(l)) return s ? 'Escoge a qué lado te avientas' : 'Escoge a qué lado tiras'; }
    // Si no alcanza en la moneda que escogió pero sí en otra más barata, apuesta en esa.
    const min = minimo(M, x, p, o.con), pobre = p.bal < min; if (!o.c && !pobre && p.bal < mon(M, x, p, FICHAS[0], o.con)) o = { ...o, con: barata(M, x, p, o.con)[1], m: 1 };
    const de = (n) => mon(M, x, p, n, o.con), c = o.c || (FICHAS.includes(o.m) ? de(o.m) : 0); if (!pobre) { if (!c) return 'Escoge cuánto apuestas'; if (o.c && c < de(FICHAS[0]) * 0.99) return 'Es muy poquito. Apuesta un poco más'; if (o.c && c > de(TOPE) * 1.01) return 'Es mucho. Apuesta un poco menos'; if (c > p.bal) return 'No te alcanza para esa apuesta'; }
    mete(M, x, r, p, v, c, l, o.con); if (!r.faltan.length) r.fin = Math.min(r.fin, t + 900); return;
  }
  if (o.q === 'baja') {
    const b = r.ap?.[p.id]; const pega = (VUELO[r.k] || VUELO.cohete).pega; if (!VUELA.includes(r.k) || r.fase !== 2) return pega; if (!b) return 'No apostaste en este evento'; if (b.m) return 'Ya te bajaste'; if (b.tar) return 'Ya tocaste'; const va = t - r.ini; if (va < 0) return pega;
    // Cuenta lo que la persona vio al tocar, aunque la señal tarde un poquito.
    const ms = Number.isFinite(o.ms) ? Math.min(va, Math.max(o.ms, va - TARDE)) : va; if (ms >= r.bum && va < r.bum + TARDE) { b.tar = 1; return; } if (ms >= r.bum) return VUELO[r.k].tarde; b.m = sube(ms); if (Object.values(r.ap).every((z) => z.m)) r.fin = Math.min(r.fin, t + 700); return;
  }
  if (o.q === 'silla') {
    if (r.k !== 'sillas') return 'Ese evento ya terminó'; if (!r.gente.includes(p.id)) return 'Ya saliste de las sillas'; if (o.ron !== r.ron) return 'Esa ronda ya terminó'; if (t < r.ini + r.cal - 400) return 'Espera a que se calle la música'; if (t >= r.fin) return 'Esa ronda ya terminó';
    if (r.pu.some((s) => s.id === p.id)) return 'Ya estás en una silla'; const s = Number.isInteger(o.v) && r.pu[o.v]; if (!s) return 'Toca una silla'; if (s.id) return '¡Te la ganaron! Toca otra'; s.id = p.id; if (r.pu.every((z) => z.id)) r.fin = Math.min(r.fin, t + 1700); return;
  }
  return 'Acción desconocida';
};
// Los jalones llegan sumados: si un envío se pierde, el siguiente trae todo.
export const jala = (M, id, n, t) => { const r = M.sorp?.r; if (PATIO.includes(r?.k)) return jalaP(r, id, n, t); if (r?.k !== 'cuerda' || !r.va.includes(id) || !Number.isInteger(n)) return 0; const va = t - r.ini; if (va < 0 || t >= r.fin) return 0; const x = Math.min(n, Math.ceil((Math.min(va, JALA) / 1000) * POR) + 3); if (x <= (r.ja[id] || 0)) return 0; r.ja[id] = x; return 1; };
// Lo que baja en cada consulta sin que haya jugada nueva.
export const enVivoJ = (M, t) => { const r = M.sorp?.r; if (!r?.j) return undefined; if (PATIO.includes(r.k)) return vivoP(r, t); if (r.k === 'cuerda') return { ja: r.ja }; if (VUELA.includes(r.k) && r.fase === 2 && t >= r.ini + Math.min(r.bum, tarda(LUNA)) + TARDE) return { pum: sube(r.bum), meta: r.bum >= tarda(LUNA) ? 1 : 0 }; return undefined; };
// Lo que cada quien puede ver: ni la esquina de los demás ni cuándo explota el cohete.
export const tapaJ = (r, id, t) => { if (PATIO.includes(r.k)) return tapaP(r, id, t); const { bum, ...z } = r.ap && VUELA.includes(r.k) ? { ...r, ap: Object.fromEntries(Object.entries(r.ap).map(([k, { tar, ...b }]) => [k, b])) } : r, duelo = r.k === 'penales' && r.fase === 2 && (id === r.tira || id === r.para) ? [r.tira, r.para] : [id]; if (z.ap) z.ap = Object.fromEntries(Object.entries(z.ap).map(([k, b]) => { if (duelo.includes(k)) return [k, b]; const { d, ...y } = b; return [k, y]; })); const vuela = VUELA.includes(r.k) && r.fase === 2; return { ...z, ...(vuela ? { fin: 0 } : {}), ...(r.ini ? { ya: t - r.ini } : {}), ...(r.k === 'penales' && r.fase === 1 ? { ap: Object.fromEntries(Object.entries(z.ap).map(([k, b]) => { const { l, ...y } = b; return [k, k === id ? b : y]; })) } : {}) }; };

// Cuándo sale mal: al azar cada vez, sin que nadie lo sepa antes. Te bajes cuando te bajes, a la larga regresa 97 de cada 100.
export const sorteaBum = (x) => { const m = Math.max(1, 0.97 / ((x.azar(1e6) + 1) / 1e6)); return m >= LUNA ? 9e9 : tarda(m); };

// Se acabó el tiempo de esta parte. h: { di, sigue, nom, s2 }. Devuelve 1 si algo cambió.
export const sigueJuego = (M, x, t, h) => {
  if (PATIO.includes(M.sorp.r.k)) return sigueP(M, x, t, h);
  const r = M.sorp.r, k = r.k, v = x.vivos.filter((p) => r.va.includes(p.id)), por = (id) => v.find((p) => p.id === id), nada = (m, l = v) => { regresa(M, x, r); h.sigue(); h.di('nada', m, 0, l, { res: '' }); return 1; };
  if (v.length < 2) { regresa(M, x, r); h.sigue(); return 0; }
  if (r.ap && r.fase === 1) {
    if (k === 'penales' && (!por(r.tira) || !por(r.para))) return nada('No hubo penal: se regresa el dinero');
    // Quien no apostó a tiempo juega con lo mínimo y al azar.
    for (const p of v) if (!r.ap[p.id]) { const s = k === 'penales' ? suLado(r, p.id) : -1; minimo(M, x, p); let con = x.conviene(p, mon(M, x, p, FICHAS[0])), c = mon(M, x, p, FICHAS[0], con); if (c > p.bal) [c, con] = barata(M, x, p, con); mete(M, x, r, p, VUELA.includes(k) ? 0 : s < 0 ? x.azar(nLados(r)) : s, c, s < 0 ? undefined : x.azar(3), con); }
    r.fase = 2; r.faltan = []; r.ini = t + SIGUE; r.sem = x.azar(1e9);
    if (VUELA.includes(k)) { r.bum = sorteaBum(x); r.fin = r.ini + Math.min(r.bum, tarda(LUNA)) + TARDE + GRACIA; return 1; }
    for (const z of Object.values(r.ap)) if (z.d) z.c = x.vale(z.d) || z.c; r.mo = momios(M, r); if (k === 'penales') { const a = r.ap[r.tira], b = r.ap[r.para], cb = Math.min(b.c, Math.floor(a.c / 2)); for (const [z, c, id] of [[a, cb * 2, r.tira], [b, cb, r.para]]) { const q = por(id), d = suyo(x, q, z), f = c / z.c; if (!z.casa && f < 1) x.vuelve(q, por2(d, 1 - f), 'Apuesta devuelta'); z.d = por2(d, f); z.c = c; z.mo = DUELO[z.v]; } r.lt = r.ap[r.tira].l; r.lp = r.ap[r.para].l; r.gan = r.lt === r.lp ? 1 : 0; } else if (k === 'pares') { r.par = [1 + x.azar(6), 1 + x.azar(6)]; r.gan = (r.par[0] + r.par[1]) % 2; } else if (k === 'pinata') { r.gol = 1 + x.azar(6); r.gan = Math.floor((r.gol - 1) / 2); } else r.gan = x.azar(nLados(r)); r.fin = r.ini + DURA[k] + 200; return 1;
  }
  if (r.ap) {
    const luna = VUELA.includes(k) && r.bum >= tarda(LUNA), g = [], b = [], cs = {}, ds = {}, ck = {}, cn = {}; for (const [id, a] of Object.entries(r.ap)) {
      const p = por(id); if (!p) continue; const m = VUELA.includes(k) ? a.m || (luna ? LUNA : 0) : saque(r, a);
      if (m) { const z = cobro(x, r, p, a, m); x.vuelve(p, z.d, 'Apuesta ganada'); x.anota(p, z.neto); g.push(p); cs[id] = z.neto; ck[id] = z.k; cn[id] = z.n; } else { if (!a.casa) { const d = suyo(x, p, a), z = x.vale(d); x.anota(p, -z); ds[id] = -z; ck[id] = solaD(d); cn[id] = suma3(d); } b.push(p); }
    }
    const GANA = { bolita: () => `La bolita estaba ${['a la izquierda', 'en el centro', 'a la derecha'][r.gan]}`, corre: () => `Salió ${nomLado(r, r.gan)}`, pinata: () => `Se rompió con ${r.gol} ${r.gol > 1 ? 'golpes' : 'golpe'}`, toro: () => (r.gan ? 'Se cayó del toro' : 'Aguantó los 8 segundos'), volado: () => `Cayó ${r.gan ? 'sol' : 'águila'}`, pares: () => `Salió ${r.par[0] + r.par[1]}: ${r.gan ? 'non' : 'par'}`, rana: () => ['Cayó en la boca', 'Cayó a un lado', 'Cayó afuera'][r.gan], globos: () => `Tronó el ${nomLado(r, r.gan).toLowerCase()}`, rehilete: () => `Salió: ${nomLado(r, r.gan).toLowerCase()}`, cucaracha: () => `Se metió ${['a la izquierda', 'al centro', 'a la derecha'][r.gan]}` }, res = GANA[k] ? GANA[k]() : VUELO[k] ? (luna ? VUELO[k].luna : `${VUELO[k].res} x${sube(r.bum).toFixed(2)}`) : k === 'penales' ? (r.gan ? `¡La paró ${por(r.para)?.n || 'la portería'}!` : `¡Gol de ${por(r.tira)?.n || 'penal'}!`) : `Ganó ${nomLado(r, r.gan)}`; h.sigue();
    if (g.length) h.di('gana', `${res}. ${h.nom(g)} ${h.s2(g, 'cobra', 'cobran')}`, 0, g, { res, cs, ck, cn }); if (b.length) h.di('pierde', `${res}. ${h.nom(b)} ${h.s2(b, 'pierde', 'pierden')} su apuesta`, 0, b, { res, cs: ds, ck, cn, modo: 'lana' }); return 1;
  }
  if (k === 'cuerda') {
    const eq = r.eq.map((l) => l.map(por).filter(Boolean)); if (!eq[0].length || !eq[1].length) return nada('Un equipo se quedó sin gente');
    const [a, b] = jalan({ ...r, eq: eq.map((l) => l.map((p) => p.id)) }); if (!a && !b) return nada('Nadie jaló la cuerda'); const g = a === b ? v : eq[a > b ? 0 : 1], res = a === b ? '¡Empate!' : `${Math.round(Math.max(a, b))} jalones contra ${Math.round(Math.min(a, b))}`; h.sigue();
    h.di('gana', a === b ? '¡Empate! Todos cobran {$}' : `Ganó el equipo de ${h.nom(g)}: {$} para cada quien`, h.paga(g), g, { res }); return 1;
  }
  // Sillas: sale quien se quedó de pie.
  const quedan = r.gente.filter((id) => por(id) && r.pu.some((s) => s.id === id)), salen = r.gente.filter((id) => por(id) && !quedan.includes(id)); r.fuera.push(...salen); if (!quedan.length) return nada('Nadie se sentó: no hay premio');
  if (quedan.length > 1) { r.gente = quedan; ronda(r, x, t); return 1; }
  const p = por(quedan[0]), c = h.paga([p]), dos = salen.map(por).filter(Boolean), mitad = Math.round(c / 2), cs = { [p.id]: c }; if (dos.length === 1) { x.paga(dos[0], mitad, 'Evento: Las sillas'); cs[dos[0].id] = mitad; } const giro = x.giro(p); h.sigue();
  h.di('gana', `${p.n} ganó las sillas y cobra {$}${giro ? ' y un giro de premios' : ''}${dos.length === 1 ? `. ${dos[0].n} quedó en segundo lugar` : ''}`, c, dos.length === 1 ? [p, dos[0]] : [p], { res: giro ? `${p.n} gana y gira la ruleta` : `Ganó ${p.n}`, cs }); return 1;
};
// Después de cada jugada: quita a quien ya no está.
export const revisaJ = (M, x, t) => {
  if (PATIO.includes(M.sorp.r.k)) return revisaP(M, x, t);
  const r = M.sorp.r, esta = (id) => x.vivos.some((q) => q.id === id); r.faltan = r.faltan.filter(esta);
  if (r.gente) { r.gente = r.gente.filter(esta); for (const s of r.pu) if (s.id && !esta(s.id)) s.id = ''; if (r.gente.length < 2) r.fin = Math.min(r.fin, t + 300); return; }
  if (r.ap) { if (r.fase === 1 && ((r.tira && (!esta(r.tira) || !esta(r.para))) || !r.faltan.length)) r.fin = Math.min(r.fin, t + 900); else if (VUELA.includes(r.k) && r.fase === 2 && Object.values(r.ap).every((z) => z.m)) r.fin = Math.min(r.fin, t + 700); }
};

// Cómo se juega cada uno, para las reglas y el manual.
export const COMOJ = [
  ['Pelea de gallos y Lucha libre', ['Salen dos al azar. Escoges a uno y cuánto le apuestas, mucho o poco.', 'Entre menos dinero le apuesten a uno, más paga si gana. Puede pagar hasta 6 veces lo que pusiste.', 'Los dos tienen la misma oportunidad de ganar.', 'Lo que paga cada uno cambia mientras siguen apostando. Vale lo que diga cuando empieza la pelea.']],
  ['Carrera de caballos y Carrera de ajolotes', ['Salen cuatro al azar. Escoges a uno y cuánto le apuestas.', 'Los cuatro tienen la misma oportunidad de ganar. Por eso puede pagar hasta 10 veces lo que pusiste.', 'Entre menos dinero le apuesten a uno, más paga si gana.']],
  ['¿Dónde quedó la bolita?', ['Hay tres vasos y una bolita. Apuestas al lugar donde va a quedar: izquierda, centro o derecha.', 'Los vasos se revuelven y al final se levanta el que la tiene.', 'Los tres lugares tienen la misma oportunidad. Puede pagar hasta 8 veces lo que pusiste.']],
  ['¡Corre y se va!', ['Salen cuatro cartas de lotería. Apuestas a una.', 'La app canta cartas de la baraja. Gana la primera de las cuatro que salga.', 'Las cuatro tienen la misma oportunidad. Puede pagar hasta 10 veces lo que pusiste.']],
  ['La piñata', ['Apuestas con cuántos golpes se rompe.', 'Se puede romper con cualquier golpe, del primero al sexto. Todos tienen la misma oportunidad.', 'Puede pagar hasta 8 veces lo que pusiste.']],
  ['El jaripeo, Águila o sol y Par o non', ['Hay dos lados y los dos tienen la misma oportunidad.', 'En el jaripeo apuestas si el jinete aguanta 8 segundos o se cae. En Águila o sol, a qué lado cae la moneda. En Par o non, si la suma de dos dados sale par o non.', 'Puede pagar hasta 6 veces lo que pusiste.']],
  ['El palo encebado', ['Escoges cuánto apuestas y una persona empieza a subir el palo.', 'Mientras sube, tu premio crece. Te bajas cuando quieras y te quedas con lo que lleve.', 'Se puede resbalar en cualquier momento. Si se resbala y no te bajaste, pierdes tu apuesta.', 'Si llega hasta arriba, paga 10 veces lo que pusiste.']],
  ['El cohete', ['Escoges cuánto apuestas y el cohete despega.', 'Mientras sube, tu premio crece. Te bajas cuando quieras y te quedas con lo que lleve.', 'Puede explotar en cualquier momento, hasta al despegar. Si explota y no te bajaste, pierdes tu apuesta.', 'Si llega a la luna, paga 10 veces lo que pusiste.']],
  ['Pelea de box y Pelea de alebrijes', ['Salen dos al azar. Escoges a uno y cuánto le apuestas.', 'Los dos tienen la misma oportunidad. Puede pagar hasta 6 veces lo que pusiste.']],
  ['Trajineras, chapulines, trompos y canicas', ['Salen cuatro al azar y escoges una o uno.', 'En las trajineras y los chapulines gana quien llega primero. En los trompos gana el que gira más tiempo. En las canicas gana la que queda más cerca del hoyo.', 'Los cuatro tienen la misma oportunidad. Puede pagar hasta 10 veces lo que pusiste.']],
  ['Dardos y globos y La ruleta de la feria', ['Escoges uno de cuatro. En los globos, el color que va a tronar. En la ruleta, el dibujo que va a salir.', 'Los cuatro tienen la misma oportunidad. Puede pagar hasta 10 veces lo que pusiste.']],
  ['Concurso de tacos, El juego de la rana y La cucaracha', ['Escoges uno de tres. En los tacos, quién come más. En la rana, dónde cae la ficha. En la cucaracha, en qué hoyo se mete.', 'Los tres tienen la misma oportunidad. Puede pagar hasta 8 veces lo que pusiste.']],
  ['Globo de Cantoya, Torre de tacos, Combi sin frenos y Concurso de chiles', ['Se juegan igual que el cohete. Apuestas y tu premio va creciendo.', 'Te bajas cuando quieras y te quedas con lo que lleve.', 'El globo se quema, la torre se cae, la combi choca o quien come se enchila. Si eso pasa antes de que te bajes, pierdes tu apuesta.', 'Si llega hasta el final, paga 10 veces lo que pusiste.']],
  ['Penales', ['Salen dos personas al azar: una tira y la otra para. Las dos escogen un lado en secreto.', 'Si escogen el mismo lado, la para. Si no, es gol.', 'Quien tira apuesta a que es gol. Quien para apuesta a que la para. Los dos apuestan uno contra otro. Si alguien puso de más, se le regresa lo que sobra.', 'Los demás escogen a cuál le van.', 'Parar es más difícil, por eso casi siempre paga más.']],
  ['Apostar', ['Escoges con qué dinero apuestas. Lo que ganes llega en ese mismo dinero.', 'En los penales, quien tira y quien para apuestan uno contra otro. Quien gana recupera lo suyo y se lleva lo que puso la otra persona, en el dinero que esa persona usó.', 'Lo menos es el 1 % y lo más es el 20 % del dinero con el que empezaron.', 'Si no apuestas a tiempo, la app apuesta por ti lo menos que se puede. Escoge al azar y usa el dinero que más te conviene.', 'Si no te alcanza ni para la apuesta más chica, el banco pone tu apuesta. Si ganas, cobras la ganancia. Si pierdes, no pagas.']],
  ['Jalar la cuerda', ['La app hace dos equipos al azar.', 'Tocas el botón lo más rápido que puedas por 10 segundos.', 'Gana el equipo que más jaló y cada quien de ese equipo cobra. Si un equipo tiene más personas, la app hace la cuenta para que sea parejo.', 'Quien pierde no paga.']],
  ['Las sillas', ['Suena la música. Cuando se calla, tocas una silla.', 'Siempre falta una. Quien se queda sin silla sale.', 'La última persona que quede cobra y gira la ruleta de premios. Quien quedó en segundo lugar cobra la mitad.', 'Quien pierde no paga.']],
  ...COMOP,
];
