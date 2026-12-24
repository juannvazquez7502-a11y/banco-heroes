// Eventos que se juegan en vivo. Con apuesta: gallos, lucha, cohete y penales. Con premio y sin apostar: cuerda y sillas.
export const GALLOS = [['giro', 'El Giro'], ['diablo', 'Diablo Rojo'], ['pinto', 'Pinto Loco'], ['nieve', 'Copo de Nieve'], ['rayo', 'Rayo Azul'], ['oro', 'Don Dorado'], ['punk', 'Cresta Punk'], ['abuelo', 'El Abuelo']];
export const LUCHAS = [['tigre', 'Tigre Volador'], ['mole', 'Kid Mole'], ['trueno', 'Trueno Azul'], ['calaca', 'La Calaca'], ['nopal', 'El Nopal'], ['cosmo', 'Cosmo Kid'], ['toro', 'Toro Bravo'], ['luna', 'Reina Luna']];
export const LADOS = ['Izquierda', 'Centro', 'Derecha'], CONAPUESTA = ['gallos', 'lucha', 'cohete', 'penales'], CONPREMIO = ['cuerda', 'sillas'], JUEGOS = [...CONAPUESTA, ...CONPREMIO];
export const FICHAS = [1, 3, 5, 10], TOPE = 20; // lo que se puede apostar, en % del dinero con el que empezaron
export const PIENSA = 30, DURA = { gallos: 9000, lucha: 9000, penales: 5500 }, JALA = 10000, TOCA = 6000, GRACIA = 1300; // segundos para apostar y milisegundos de cada función
const SIGUE = 1500, POR = 14, BASE = 5, MIN = 1.1, MAX = 6;
const pc = (M, n) => Math.round((M.inicio * n) / 100 / 1000) * 1000;

// Cuánto paga cada lado. Entre menos dinero tenga encima, más paga. El banco pone un poco en cada lado para que siempre haya con quién jugar.
const PESO = { penales: [2 / 3, 1 / 3] };
export const DUELO = [1.5, 3]; // quien tira y quien para apuestan entre sí: uno pone el doble porque el gol es más fácil
const mon = (M, x, p, n, k) => (x.monto ? x.monto(p, n, k) : pc(M, n));
// a.d dice cuánto se apostó de cada moneda, contado en sus billetes. Todo regresa en esas mismas monedas.
const por2 = (d, m) => Object.fromEntries(Object.entries(d).map(([k, n]) => [k, n * m])), junta2 = (a, b) => { const r = { ...a }; for (const [k, n] of Object.entries(b)) r[k] = (r[k] || 0) + n; return r; };
const suyo = (x, p, a) => a.d || x.suyo(p, a.c), suma3 = (d) => Object.values(d).reduce((a, n) => a + n, 0), solaD = (d) => (Object.keys(d).length === 1 ? Object.keys(d)[0] : '');
export const momios = (M, r) => { const s = 2 * pc(M, BASE), w = PESO[r.k] || [0.5, 0.5], b = [0, 1].map((i) => Object.entries(r.ap).reduce((a, [id, x]) => a + (x.v === i && id !== r.tira && id !== r.para ? x.c : 0), 0)), t = b[0] + b[1] + s; return b.map((x, i) => Math.min(MAX, Math.max(MIN, Math.floor((t / (x + s * w[i])) * 10) / 10))); };
// El cohete: el premio crece cada vez más rápido. Llega hasta 10 veces.
export const LUNA = 10, sube = (ms) => Math.min(LUNA, Math.floor(Math.exp(Math.max(0, ms) / 10000) * 100 + 1e-9) / 100), tarda = (m) => 10000 * Math.log(m);
// Quién va ganando la cuerda: promedio de jalones de cada equipo. De -1 (izquierda) a 1 (derecha).
export const jalan = (r) => r.eq.map((l) => (l.length ? l.reduce((a, id) => a + (r.ja[id] || 0), 0) / l.length : 0)), tira3 = (r) => { const [a, b] = jalan(r); return Math.max(-0.95, Math.min(0.95, (b - a) / 14)); };
export const enPlena = (M) => { const r = M.sorp?.r; return !!r?.j && (r.fase === 2 || CONPREMIO.includes(r.k)); };

const puestos = (x, n) => { const l = []; for (let v = 0; l.length < n && v < 4000; v++) { const z = { x: Math.round(12 + x.azar(77)) / 100, y: Math.round(17 + x.azar(64)) / 100 }; if (l.every((q) => Math.abs(q.x - z.x) >= 0.23 || Math.abs(q.y - z.y) >= (n > 5 ? 0.215 : 0.24))) l.push(z); else if (v % 500 === 499) l.length = 0; } while (l.length < n) l.push({ x: 0.14 + 0.24 * (l.length % 4), y: l.length < 4 ? 0.3 : 0.7 }); return l; };
const ronda = (r, x, t) => { r.ron = (r.ron || 0) + 1; r.ini = t + 900; r.cal = 2500 + x.azar(4001); r.pu = puestos(x, r.gente.length - 1).map((p) => ({ ...p, id: '' })); r.fin = r.ini + r.cal + TOCA; };

// Lo que cada evento necesita para empezar. Devuelve [segundos, datos, texto del aviso, lo que dice en grande].
export const armaJuego = (M, x, k, v, t) => {
  const b = { j: 1, ap: {}, fase: 1 };
  if (k === 'gallos' || k === 'lucha') { const [a, z] = x.mezcla(k === 'gallos' ? GALLOS : LUCHAS); return [PIENSA, { ...b, pe: [a[0], z[0]] }, `${k === 'gallos' ? 'Pelea de gallos' : 'Lucha libre'}: ${a[1]} contra ${z[1]}. Apuesten a uno`, `${a[1]} contra ${z[1]}`]; }
  if (k === 'cohete') return [PIENSA, b, 'El cohete: apuesten y bájense antes de que explote', 'Bájate a tiempo'];
  if (k === 'penales') { const [a, z] = x.mezcla(v); return [PIENSA, { ...b, tira: a.id, para: z.id }, `Penales: tira ${a.n} y para ${z.n}. Apuesten`, `Tira ${a.n}, para ${z.n}`]; }
  if (k === 'cuerda') { const l = x.mezcla(v.map((p) => p.id)), m = Math.ceil(l.length / 2); return [(3000 + JALA + GRACIA * 2) / 1000, { j: 1, eq: [l.slice(0, m), l.slice(m)], ja: {}, ini: t + 3000, faltan: [] }, 'Jalar la cuerda: toquen lo más rápido que puedan', '¡A jalar!']; }
  const r = { j: 1, gente: v.map((p) => p.id), fuera: [], faltan: [] }; ronda(r, x, t); return [(r.fin - t) / 1000, r, 'Las sillas: cuando se calle la música, toca una silla', 'Siempre falta una'];
};

const regresa = (M, x, r) => { for (const [id, b] of Object.entries(r.ap || {})) { const p = x.vivos.find((q) => q.id === id); if (p && !b.casa) x.vuelve(p, por2(suyo(x, p, b), b.m || 1), 'Apuesta devuelta'); } r.ap = {}; };
// Lo que saca cada apuesta ya decidida.
const saque = (r, a) => (a.v === r.gan ? a.mo || r.mo[a.v] : 0);
// Lo que cobra quien ganó y su ganancia limpia. En el duelo de penales recupera lo suyo y se lleva lo que puso la otra persona, cada parte en su moneda.
const cobro = (x, r, p, a, m) => { const mio = suyo(x, p, a), id = p.id === r.tira ? r.para : r.tira, riv = a.mo && r.ap[id], de = riv && (riv.d || x.suyo(p, riv.c)), d = riv ? junta2(a.casa ? {} : mio, de) : por2(mio, a.casa ? m - 1 : m); return { d, neto: x.vale(d) - (a.casa ? 0 : x.vale(mio)), k: solaD(de || mio), n: de ? suma3(de) : suma3(mio) * (m - 1) }; };
// Se acabó antes de tiempo: si ya había ganador se paga, y si no, a cada quien lo suyo.
export const deshaz = (M, x) => {
  const r = M.sorp?.r; if (!r?.j) return; if (!(r.mo && r.fase === 2)) return regresa(M, x, r);
  for (const [id, a] of Object.entries(r.ap)) { const p = x.vivos.find((q) => q.id === id); if (!p) continue; const m = saque(r, a); if (m) { const { d, neto } = cobro(x, r, p, a, m); x.vuelve(p, d, 'Apuesta ganada'); x.anota(p, neto); } else if (!a.casa) x.anota(p, -x.vale(suyo(x, p, a))); } r.ap = {};
};
// Apostar. Quien no trae ni para lo mínimo juega con dinero de la casa: si gana cobra y si pierde no paga.
const mete = (M, x, r, p, v, c, l, con) => { const uno = mon(M, x, p, FICHAS[0], con), casa = p.bal < uno; if (casa) c = uno; const d = casa ? x.suyo(p, c) : x.aparta(p, c, con); r.ap[p.id] = { v, c, d, ...(casa ? { casa: 1 } : {}), ...(l === undefined ? {} : { l }) }; r.faltan = r.faltan.filter((id) => id !== p.id); };
const suLado = (r, id) => (id === r.tira ? 0 : id === r.para ? 1 : -1);

// o.q: 'apuesta' (v lado, l esquina del penal, c cantidad), 'baja' (ms que vio) o 'silla' (v cuál, ron ronda). Devuelve el motivo si no se puede.
export const juegaEv = (M, x, p, o, t) => {
  const r = M.sorp?.r; if (!r?.j) return 'Ese evento ya terminó'; if (!r.va.includes(p.id)) return 'Este evento no es para ti';
  if (o.q === 'apuesta') {
    if (!r.ap) return 'Aquí no se apuesta'; if (r.ap[p.id]) return 'Ya apostaste'; if (r.fase !== 1 || t >= r.fin) return 'Ya no se puede apostar'; const s = r.k === 'penales' ? suLado(r, p.id) : -1; let v = s < 0 ? o.v : s, l;
    if (r.k === 'cohete') v = 0; else if (v !== 0 && v !== 1) return 'Escoge a quién le vas'; if (s >= 0) { l = o.l; if (![0, 1, 2].includes(l)) return s ? 'Escoge a qué lado te avientas' : 'Escoge a qué lado tiras'; }
    const de = (n) => mon(M, x, p, n, o.con), c = o.c || (FICHAS.includes(o.m) ? de(o.m) : 0), pobre = p.bal < de(FICHAS[0]); if (!pobre) { if (!c) return 'Escoge cuánto apuestas'; if (o.c && c < de(FICHAS[0]) * 0.99) return 'Es muy poquito. Apuesta un poco más'; if (o.c && c > de(TOPE) * 1.01) return 'Es mucho. Apuesta un poco menos'; if (c > p.bal) return 'No te alcanza para esa apuesta'; }
    mete(M, x, r, p, v, c, l, o.con); if (!r.faltan.length) r.fin = Math.min(r.fin, t + 900); return;
  }
  if (o.q === 'baja') {
    const b = r.ap?.[p.id]; if (r.k !== 'cohete' || r.fase !== 2) return 'El cohete todavía no despega'; if (!b) return 'No vas en el cohete'; if (b.m) return 'Ya te bajaste'; const va = t - r.ini; if (va < 0) return 'El cohete todavía no despega';
    // Cuenta lo que la persona vio al tocar, aunque la señal tarde un poquito.
    const ms = Number.isFinite(o.ms) ? Math.min(va, Math.max(o.ms, va - GRACIA)) : va; if (ms >= r.bum) return 'Ya había explotado'; b.m = sube(ms); if (Object.values(r.ap).every((z) => z.m)) r.fin = Math.min(r.fin, t + 700); return;
  }
  if (o.q === 'silla') {
    if (r.k !== 'sillas') return 'Ese evento ya terminó'; if (!r.gente.includes(p.id)) return 'Ya saliste de las sillas'; if (o.ron !== r.ron) return 'Esa ronda ya terminó'; if (t < r.ini + r.cal - 400) return 'Espera a que se calle la música'; if (t >= r.fin) return 'Esa ronda ya terminó';
    if (r.pu.some((s) => s.id === p.id)) return 'Ya estás en una silla'; const s = r.pu[o.v]; if (!s) return 'Toca una silla'; if (s.id) return '¡Te la ganaron! Toca otra'; s.id = p.id; if (r.pu.every((z) => z.id)) r.fin = Math.min(r.fin, t + 1700); return;
  }
  return 'Acción desconocida';
};
// Los jalones llegan sumados: si un envío se pierde, el siguiente trae todo.
export const jala = (M, id, n, t) => { const r = M.sorp?.r; if (r?.k !== 'cuerda' || !r.va.includes(id) || !Number.isInteger(n)) return 0; const va = t - r.ini; if (va < 0 || t >= r.fin) return 0; const x = Math.min(n, Math.ceil((Math.min(va, JALA) / 1000) * POR) + 3); if (x <= (r.ja[id] || 0)) return 0; r.ja[id] = x; return 1; };
// Lo que baja en cada consulta sin que haya jugada nueva.
export const enVivoJ = (M, t) => { const r = M.sorp?.r; if (!r?.j) return undefined; if (r.k === 'cuerda') return { ja: r.ja }; if (r.k === 'cohete' && r.fase === 2 && t >= r.ini + Math.min(r.bum, tarda(LUNA))) return { pum: sube(r.bum), meta: r.bum >= tarda(LUNA) ? 1 : 0 }; return undefined; };
// Lo que cada quien puede ver: ni la esquina de los demás ni cuándo explota el cohete.
export const tapaJ = (r, id, t) => { const { bum, ...z } = r, duelo = r.k === 'penales' && r.fase === 2 && (id === r.tira || id === r.para) ? [r.tira, r.para] : [id]; if (z.ap) z.ap = Object.fromEntries(Object.entries(z.ap).map(([k, b]) => { if (duelo.includes(k)) return [k, b]; const { d, ...y } = b; return [k, y]; })); const vuela = r.k === 'cohete' && r.fase === 2; return { ...z, ...(vuela ? { fin: 0 } : {}), ...(r.ini ? { ya: t - r.ini } : {}), ...(r.k === 'penales' && r.fase === 1 ? { ap: Object.fromEntries(Object.entries(z.ap).map(([k, b]) => { const { l, ...y } = b; return [k, k === id ? b : y]; })) } : {}) }; };

// Se acabó el tiempo de esta parte. h: { di, sigue, nom, s2 }. Devuelve 1 si algo cambió.
export const sigueJuego = (M, x, t, h) => {
  const r = M.sorp.r, k = r.k, v = x.vivos.filter((p) => r.va.includes(p.id)), por = (id) => v.find((p) => p.id === id), nada = (m, l = v) => { regresa(M, x, r); h.sigue(); h.di('nada', m, 0, l, { res: '' }); return 1; };
  if (v.length < 2) { regresa(M, x, r); h.sigue(); return 0; }
  if (r.ap && r.fase === 1) {
    if (k === 'penales' && (!por(r.tira) || !por(r.para))) return nada('No hubo penal: se regresa el dinero');
    // Quien no apostó a tiempo juega con lo mínimo y al azar.
    for (const p of v) if (!r.ap[p.id]) { const s = k === 'penales' ? suLado(r, p.id) : -1; let con = x.conviene(p, mon(M, x, p, FICHAS[0])), c = mon(M, x, p, FICHAS[0], con); if (c > p.bal) { con = p.tab; c = mon(M, x, p, FICHAS[0]); } mete(M, x, r, p, k === 'cohete' ? 0 : s < 0 ? x.azar(2) : s, c, s < 0 ? undefined : x.azar(3), con); }
    r.fase = 2; r.faltan = []; r.ini = t + SIGUE; r.sem = x.azar(1e9);
    if (k === 'cohete') { const m = Math.max(1, 0.97 / ((x.azar(1e6) + 1) / 1e6)); r.bum = m >= LUNA ? 9e9 : tarda(m); r.fin = r.ini + Math.min(r.bum, tarda(LUNA)) + GRACIA; return 1; }
    for (const z of Object.values(r.ap)) if (z.d) z.c = x.vale(z.d) || z.c; r.mo = momios(M, r); if (k === 'penales') { const a = r.ap[r.tira], b = r.ap[r.para], cb = Math.min(b.c, Math.floor(a.c / 2)); for (const [z, c, id] of [[a, cb * 2, r.tira], [b, cb, r.para]]) { const q = por(id), d = suyo(x, q, z), f = c / z.c; if (!z.casa && f < 1) x.vuelve(q, por2(d, 1 - f), 'Apuesta devuelta'); z.d = por2(d, f); z.c = c; z.mo = DUELO[z.v]; } r.lt = r.ap[r.tira].l; r.lp = r.ap[r.para].l; r.gan = r.lt === r.lp ? 1 : 0; } else r.gan = x.azar(2); r.fin = r.ini + DURA[k] + 200; return 1;
  }
  if (r.ap) {
    const luna = k === 'cohete' && r.bum >= tarda(LUNA), g = [], b = [], cs = {}, ds = {}, ck = {}, cn = {}; for (const [id, a] of Object.entries(r.ap)) {
      const p = por(id); if (!p) continue; const m = k === 'cohete' ? a.m || (luna ? LUNA : 0) : saque(r, a);
      if (m) { const z = cobro(x, r, p, a, m); x.vuelve(p, z.d, 'Apuesta ganada'); x.anota(p, z.neto); g.push(p); cs[id] = z.neto; ck[id] = z.k; cn[id] = z.n; } else { if (!a.casa) { const d = suyo(x, p, a), z = x.vale(d); x.anota(p, -z); ds[id] = -z; ck[id] = solaD(d); cn[id] = suma3(d); } b.push(p); }
    }
    const L = k === 'gallos' ? GALLOS : LUCHAS, res = k === 'cohete' ? (luna ? '¡Llegó a la luna!' : `Explotó en x${sube(r.bum).toFixed(2)}`) : k === 'penales' ? (r.gan ? `¡La paró ${por(r.para)?.n || 'la portería'}!` : `¡Gol de ${por(r.tira)?.n || 'penal'}!`) : `Ganó ${L.find((z) => z[0] === r.pe[r.gan])[1]}`; h.sigue();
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
  const r = M.sorp.r, esta = (id) => x.vivos.some((q) => q.id === id); r.faltan = r.faltan.filter(esta);
  if (r.gente) { r.gente = r.gente.filter(esta); for (const s of r.pu) if (s.id && !esta(s.id)) s.id = ''; if (r.gente.length < 2) r.fin = Math.min(r.fin, t + 300); return; }
  if (r.ap) { if (r.fase === 1 && ((r.tira && (!esta(r.tira) || !esta(r.para))) || !r.faltan.length)) r.fin = Math.min(r.fin, t + 900); else if (r.k === 'cohete' && r.fase === 2 && Object.values(r.ap).every((z) => z.m)) r.fin = Math.min(r.fin, t + 700); }
};

// Cómo se juega cada uno, para las reglas y el manual.
export const COMOJ = [
  ['Pelea de gallos y Lucha libre', ['Salen dos al azar. Escoges a uno y cuánto le apuestas, mucho o poco.', 'Entre menos dinero le apuesten a uno, más paga si gana. Puede pagar hasta 6 veces lo que pusiste.', 'Los dos tienen la misma oportunidad de ganar.', 'Lo que paga cada uno cambia mientras siguen apostando. Vale lo que diga cuando empieza la pelea.']],
  ['El cohete', ['Escoges cuánto apuestas y el cohete despega.', 'Mientras sube, tu premio crece. Te bajas cuando quieras y te quedas con lo que lleve.', 'Puede explotar en cualquier momento, hasta al despegar. Si explota y no te bajaste, pierdes tu apuesta.', 'Si llega a la luna, paga 10 veces lo que pusiste.']],
  ['Penales', ['Salen dos personas al azar: una tira y la otra para. Las dos escogen un lado en secreto.', 'Si escogen el mismo lado, la para. Si no, es gol.', 'Quien tira apuesta a que es gol. Quien para apuesta a que la para. Los dos apuestan entre sí y, si alguien puso de más, se le regresa lo que sobra.', 'Los demás escogen a cuál le van.', 'Parar es más difícil, por eso casi siempre paga más.']],
  ['Apostar', ['Escoges con qué dinero apuestas. Lo que ganes llega en ese mismo dinero.', 'En los penales, quien gana el duelo recupera lo suyo y se lleva lo que puso la otra persona, en el dinero que usó.', 'Lo menos es el 1 % y lo más es el 20 % del dinero con el que empezaron.', 'Si no apuestas a tiempo, la app apuesta lo mínimo por ti, escoge al azar y usa el dinero que más te conviene.', 'Si no te alcanza para lo mínimo, la casa pone tu apuesta. Si ganas, cobras la ganancia. Si pierdes, no pagas.']],
  ['Jalar la cuerda', ['La app hace dos equipos al azar.', 'Tocas el botón lo más rápido que puedas por 10 segundos.', 'Gana el equipo que más jaló y cada quien de ese equipo cobra. Si un equipo tiene más personas, la app hace la cuenta para que sea parejo.', 'Quien pierde no paga.']],
  ['Las sillas', ['Suena la música. Cuando se calla, tocas una silla.', 'Siempre falta una. Quien se queda sin silla sale.', 'La última persona que quede cobra y gira la ruleta de premios. Quien quedó en segundo lugar cobra la mitad.', 'Quien pierde no paga.']],
];
