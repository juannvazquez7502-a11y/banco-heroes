// Eventos sorpresa: salen por reloj, no por turnos. Hay buenos, malos y retos: si pierdes un reto o no lo haces, te cuesta.
// [clave, para quién, nombre, icono, qué pasa, premio, castigo]. Premio y castigo en % del dinero con el que empezó cada jugador.
export const EVENTOS = [
  ['lluvia', 'todos', 'Lluvia de billetes', 'billetes', 'A todos les cae dinero del banco.', 3, 0],
  ['energia', 'todos', 'Energía para todos', 'rayo', 'Todos recargan su poder. Quien ya lo tenía listo recibe dinero.', 2, 0],
  ['auge', 'todos', 'Fiebre en la bolsa', 'auge', 'Todas las gemas y los fondos suben de golpe.', 0, 0],
  ['meta', 'todos', 'Todos juntos', 'dados', 'A cada quien le sale su dado en la pantalla. Lo aprietan y se va sumando. Si llegan a los puntos que pide la app, todos cobran. Si no, todos pagan.', 5, 3],
  ['rapido', 'todos', '¡El más rápido!', 'reloj', 'Sale un botón en todos los celulares. El primero en tocarlo cobra. Quien no lo toque a tiempo paga.', 6, 3],
  ['equipos', 'algunos', 'Duelo de equipos', 'trato', 'La app forma dos equipos y cada quien aprieta su dado en la pantalla. El equipo más alto cobra y el otro paga.', 6, 4],
  ['mundo', 'algunos', 'Mundo premiado', 'globo', 'Cobran los que están en el tablero con más jugadores.', 4, 0],
  ['apoyo', 'algunos', 'La banda al rescate', 'cofre', 'La mitad de la mesa que tiene menos recibe un empujón.', 5, 0],
  ['suerte', 'uno', 'La suerte te escoge', 'suerte', 'La app elige a una persona al azar y le paga.', 8, 0],
  ['mayor', 'uno', 'El tiro más alto', 'corona', 'Cada quien aprieta su dado en la pantalla. El más alto cobra. El más bajo recibe un castigo.', 8, 5],
  ['regalo', 'uno', 'Propiedad de regalo', 'casa', 'Una persona al azar escoge una propiedad libre y no la paga.', 0, 0],
  ['mision', 'uno', 'Misión con reloj', 'martillo', 'A una persona le toca una misión. Si la cumple a tiempo, cobra. Si no, recibe un castigo.', 8, 5],
  ['pagos', 'todos', 'Día de pagos', 'impuesto', 'Todos le pagan al banco.', 0, 3],
  ['desplome', 'todos', 'Truena la bolsa', 'crisis', 'Todas las gemas y los fondos caen de golpe.', 0, 0],
  ['hacienda', 'algunos', 'Cayó Hacienda', 'banco', 'Paga la mitad de la mesa que tiene más.', 0, 5],
  ['tormenta', 'algunos', 'Tormenta', 'globo', 'Pagan los que están en el tablero con más jugadores.', 0, 4],
  ['ratero', 'uno', 'Cayó el ratero', 'carcel', 'A una persona al azar le roban dinero.', 0, 6],
  ['embargo', 'uno', 'Embargo', 'martillo', 'A una persona al azar le subastan una propiedad o una parte de sus acciones. Lo que ofrezcan es para esa persona.', 0, 5],
];
const RETOS = ['meta', 'rapido', 'equipos', 'mayor', 'mision'], MALOS = ['pagos', 'desplome', 'hacienda', 'tormenta', 'ratero', 'embargo'];
export const tono = (k) => (RETOS.includes(k) ? 'reto' : MALOS.includes(k) ? 'malo' : 'bueno');
export const TONOS = { bueno: 'Evento bueno', malo: 'Evento malo', reto: 'Reto' };
export const CASTIGO = 'El castigo sale al azar: pagas dinero, se subasta una de tus propiedades o se subasta una parte de las acciones que tienes en una. Lo que ofrezcan en la subasta es para ti. Si nadie ofrece, te la quedas y pagas dinero. Un evento nunca te deja en deuda.';
export const MISIONES = { gema: 'Compra una gema', fondo: 'Métele lana a un fondo', tiro: 'Saca 7 o más con tu dado' };
export const PRIMERO = 150, DESDE = 180, HASTA = 360; // segundos: el primero, y entre uno y otro
const TIRA = 30, VE = 3200; // segundos para apretar el dado, y lo que se queda a la vista la suma completa
export const MINIMO = 0.05; // lo menos que cuenta en la misión de invertir, del dinero inicial
// Los avisos de un reto que se juega en pantalla duran poco: luego luego sale el dado o el botón.
export const arranca = (x) => x.k === 'evento' && (tono(x.e.k) !== 'reto' || x.e.fase === 'reto'), INTRO = 2300; // el letrero de EVENTO EN CURSO sale al empezar, no en el resultado
export const dura = (x) => (x.k !== 'evento' ? 1 : x.e.ya ? 0.7 : 2.4);
const lista = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' y ' + l.at(-1)), s2 = (l, a, b) => (l.length > 1 ? b : a);

// x: { vivos, toca, fortuna(p), paga(p, c, por), cobra(p, c), castiga(p, c), libres, gema(p), azar(n), mezcla(l), ocupado }
const cuanto = (M, k, i) => Math.round((M.inicio * EVENTOS.find((e) => e[0] === k)[i]) / 100 / 1000) * 1000;
const nom = (l) => lista(l.map((p) => p.n));
const di = (M, k, fase, m, c = 0, ids = [], mas = {}) => M.tmp.lin.push({ k: 'evento', m, c, e: { k, fase, ids: ids.map((p) => p.id), ...mas } });
const paga = (M, x, l, k) => { const c = cuanto(M, k, 5); for (const p of l) x.paga(p, c, 'Evento: ' + EVENTOS.find((e) => e[0] === k)[2]); return c; };
const pierden = (M, x, l, k, m, mas) => { const c = cuanto(M, k, 6); for (const p of l) x.cobra(p, c); di(M, k, 'pierde', m, c, l, { modo: 'lana', ...mas }); };
const castigo = (M, x, p, k, forzoso) => {
  const r = x.castiga(p, cuanto(M, k, 6), forzoso);
  di(M, k, 'pierde', r.modo === 'lana' ? `${p.n} pierde y paga {$}` : r.modo === 'prop' ? `${p.n}: sale a subasta ${r.n}` : `${p.n}: salen a subasta sus acciones, ${r.n}`, r.modo === 'lana' ? r.c : 0, [p], r);
};
const siguiente = (M, x, t) => { M.sorp.r = null; M.sorp.t = t + (DESDE + x.azar(HASTA - DESDE)) * 1000; };

const termina = (M, x, t) => {
  const S = M.sorp, r = S.r, k = r.k, v = x.vivos.filter((p) => !r.va || r.va.includes(p.id)); siguiente(M, x, t); if (!v.length) return 0; // quien llegó a medio reto no participa
  if (k === 'mision') { const p = v.find((q) => q.id === r.a); if (!p) return 0; if (r.ok) di(M, k, 'gana', `${p.n} cumplió la misión y cobra {$}`, paga(M, x, [p], k), [p]); else castigo(M, x, p, k); return 1; }
  if (k === 'rapido') {
    const van = r.van.map((id) => v.find((p) => p.id === id)).filter(Boolean), no = v.filter((p) => !r.van.includes(p.id));
    if (van.length) di(M, k, 'gana', `${van[0].n} fue más rápido y cobra {$}`, paga(M, x, [van[0]], k), [van[0]]);
    if (no.length) pierden(M, x, no, k, `${nom(no)} ${s2(no, 'no tocó el botón y paga', 'no tocaron el botón y pagan')} {$}`); return 1;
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
  const alto = Math.max(...cuentan.map(pt)), bajo = Math.min(...cuentan.map(pt)), g = cuentan.filter((p) => pt(p) === alto), b = cuentan.filter((p) => pt(p) === bajo);
  if (alto) di(M, k, 'gana', `${nom(g)} ${s2(g, 'sacó', 'sacaron')} el tiro más alto, ${alto}, y ${s2(g, 'cobra', 'cobran')} {$}`, paga(M, x, g, k), g, { s: alto });
  if (bajo < alto || !alto) castigo(M, x, b[x.azar(b.length)], k); return 1;
};

const lanza = (M, x, t) => {
  const v = x.vivos, S = M.sorp, n = v.length, cuenta = M.tab.map((z) => v.filter((p) => p.tab === z.id)), max = Math.max(...cuenta.map((l) => l.length)), llenos = cuenta.filter((l) => l.length === max);
  const junto = M.tab.length > 1 && max < n && llenos.length === 1, sirve = { mundo: junto, tormenta: junto, equipos: n > 3, apoyo: n > 3, hacienda: n > 2, embargo: v.some((p) => x.tiene(p)), regalo: x.libres > n };
  const tn = ['bueno', 'malo', 'reto'][x.azar(3)], van = EVENTOS.filter(([k]) => tono(k) === tn && k !== S.k && sirve[k] !== false);
  // Primero se sortea si es bueno, malo o reto; luego para quién es, y al final cuál. Así salen parejos.
  const quienes = [...new Set(van.map((e) => e[1]))], para = quienes[x.azar(quienes.length)], op = van.filter((e) => e[1] === para), k = op[x.azar(op.length)][0], c = cuanto(M, k, 5), pena = cuanto(M, k, 6); siguiente(M, x, t); S.k = k;
  const reto = (seg, mas) => { S.r = { id: M.seq++, k, c, pena, fin: t + seg * 1000, faltan: v.map((p) => p.id), va: v.map((p) => p.id), pts: {}, ...mas }; }, uno = () => v[x.azar(n)];
  if (k === 'lluvia') return di(M, k, 'ya', 'Lluvia de billetes: cada quien recibe {$}', paga(M, x, v, k), v);
  if (k === 'energia') { const l = v.filter((p) => p.pow); v.forEach((p) => { p.pow = 1; }); return di(M, k, 'ya', l.length ? `Todos recargan su poder. ${nom(l)} ya lo ${s2(l, 'tenía y recibe', 'tenían y reciben')} {$}` : 'Todos recargan su poder', l.length ? paga(M, x, l, k) : 0, v); }
  if (k === 'mundo') { const i = cuenta.indexOf(llenos[0]); return di(M, k, 'ya', `Mundo premiado: ${M.tab[i].n}. ${nom(cuenta[i])} ${s2(cuenta[i], 'cobra', 'cobran')} {$}`, paga(M, x, cuenta[i], k), cuenta[i], { tab: M.tab[i].id }); }
  if (k === 'apoyo') { const l = [...v].sort((a, b) => x.fortuna(a) - x.fortuna(b)).slice(0, Math.floor(n / 2)); return di(M, k, 'ya', `La banda al rescate: ${nom(l)} reciben {$}`, paga(M, x, l, k), x.mezcla(l)); }
  if (k === 'auge' || k === 'desplome') { x.bolsa(k === 'auge' ? 1 : -1); return di(M, k, 'ya', k === 'auge' ? 'Fiebre en la bolsa: todo sube de golpe' : 'Truena la bolsa: todo cae de golpe', 0, []); }
  if (k === 'pagos') return pierden(M, x, v, k, 'Día de pagos: cada quien paga {$}');
  if (k === 'hacienda') { const l = [...v].sort((a, b) => x.fortuna(b) - x.fortuna(a)).slice(0, Math.floor(n / 2)); return pierden(M, x, x.mezcla(l), k, `Cayó Hacienda: ${nom(l)} ${s2(l, 'paga', 'pagan')} {$}`); }
  if (k === 'tormenta') { const i = cuenta.indexOf(llenos[0]); return pierden(M, x, cuenta[i], k, `Tormenta en ${M.tab[i].n}: ${nom(cuenta[i])} ${s2(cuenta[i], 'paga', 'pagan')} {$}`, { tab: M.tab[i].id }); }
  if (k === 'ratero') { const p = uno(); return pierden(M, x, [p], k, `Le robaron {$} a ${p.n}`); }
  if (k === 'embargo') { const l = v.filter((p) => x.tiene(p)); return castigo(M, x, l[x.azar(l.length)], k, 1); }
  if (k === 'suerte') { const p = uno(); return di(M, k, 'ya', `La suerte escogió a ${p.n}: recibe {$}`, paga(M, x, [p], k), [p]); }
  if (k === 'regalo') { const p = uno(); p.gratis++; return di(M, k, 'ya', `${p.n} se lleva una propiedad libre, la que quiera`, 0, [p]); }
  if (k === 'rapido') { reto(26, { van: [] }); return di(M, k, 'reto', 'Prepárense: el primero en tocar el botón gana {$}', c, v, { pena, ya: 1 }); }
  if (k === 'mision') { const p = uno(), q = [...(p.bal > M.inicio * MINIMO * 2 ? ['fondo'] : []), ...(x.gema(p) ? ['gema'] : []), 'tiro']; if (!q.length) { p.gratis++; S.k = 'regalo'; return di(M, 'regalo', 'ya', `${p.n} se lleva una propiedad libre, la que quiera`, 0, [p]); } const m = q[x.azar(q.length)]; reto(m === 'tiro' ? TIRA : 120, { a: p.id, m, min: M.inicio * MINIMO, ...(m === 'tiro' ? { faltan: [p.id], dd: {} } : {}) }); return di(M, k, 'reto', `Misión para ${p.n}: ${MISIONES[m].toLowerCase()}. Premio: {$}`, c, [p], { m, pena, ...(m === 'tiro' ? { ya: 1 } : {}) }); }
  if (k === 'meta') { const meta = n * 7 - 1; reto(TIRA, { meta, dd: {} }); return di(M, k, 'reto', `Reto para todos: sumen ${meta} con sus dados. Premio: {$} para cada quien`, c, v, { meta, pena, ya: 1 }); }
  if (k === 'equipos') { const l = x.mezcla(v.map((p) => p.id)), m = Math.ceil(n / 2), eq = [l.slice(0, m), l.slice(m)]; reto(TIRA, { eq, dd: {} }); return di(M, k, 'reto', `Duelo: ${eq.map((z) => nom(v.filter((p) => z.includes(p.id)))).join(' contra ')}. Premio: {$} por persona`, c, v, { eq, pena, ya: 1 }); }
  reto(TIRA, { dd: {} }); return di(M, 'mayor', 'reto', 'Reto: el tiro más alto gana {$} y el más bajo recibe un castigo', c, v, { pena, ya: 1 });
};

// Cada vez que avanza el reloj. Devuelve 1 si salió una pantalla.
export const porReloj = (M, x, t) => {
  if (!M.eq || M.fin || !M.tiro || x.vivos.length < 2) { if (M.sorp) M.sorp.r = null; return 0; }
  const S = (M.sorp ??= { t: t + PRIMERO * 1000, k: '', r: null }); if (x.ocupado) return 0;
  if (S.r) return t >= S.r.fin ? termina(M, x, t) : 0; if (t < S.t) return 0; lanza(M, x, t); return 1;
};
// Después de cada jugada: apunta misiones y quita del reto a quien quebró.
export const enReto = (M) => { const r = M.sorp?.r; return !!r && r.k !== 'mision' && !!(r.dd || r.van); };
// Alguien apretó su dado: se apunta y, si ya están todos, el resultado sale en cuanto se vea la suma. Devuelve el motivo si no se puede.
export const tiraReto = (M, id, d, t) => {
  const r = M.sorp?.r; if (!r?.dd) return 'Ese reto ya terminó'; if (!r.faltan.includes(id)) return r.dd[id] ? 'Ya tiraste' : 'Este reto no es para ti';
  r.dd[id] = d; r.pts[id] = d[0] + d[1]; r.faltan = r.faltan.filter((q) => q !== id); if (r.k === 'mision' && r.pts[id] > 6) r.ok = 1; if (!r.faltan.length) r.fin = Math.min(r.fin, t + VE);
};
export const porJugada = (M, x, p, op, t) => {
  const r = M.sorp?.r, v = x.vivos; if (!r || M.fin) return; if (v.length < 2) { M.sorp.r = null; return; }
  if (r.k === 'mision') {
    const a = v.some((q) => q.id === r.a), hizo = p.id === r.a && ((r.m === 'gema' && op.t === 'gema' && !op.vende) || (r.m === 'fondo' && op.t === 'invertir' && M.tx[0].c >= r.min * 0.99));
    if (hizo) r.ok = 1; if (!a || hizo) termina(M, x, t); return;
  }
  if (r.k === 'rapido') { if (v.every((q) => r.van.includes(q.id) || (r.va && !r.va.includes(q.id)))) termina(M, x, t); return; }
  r.faltan = r.faltan.filter((id) => v.some((q) => q.id === id)); if (!r.faltan.length) r.fin = Math.min(r.fin, t + VE);
};
