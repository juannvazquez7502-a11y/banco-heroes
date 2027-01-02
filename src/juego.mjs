// Reglas del banco. No sabe nada de red ni de archivos: recibe la mesa, la cambia y listo.
import { MODOS } from '../public/casos.mjs';
import { fisicaDe } from '../public/fisicas.mjs';
import { createHash, randomInt, randomUUID } from 'node:crypto';
import { mide, arranque, arranqueUno, salidaUno, carestia, suaviza, CON_PARTE, COLCHON, REMONTA, calorDe, empareja, simbolo } from '../public/equilibrio.mjs';
import { porReloj, porJugada, tiraReto, eligeReto, pasaPapa, ritmo, votaEv, enReto, tocaEvento, pesan, arranca, INTRO, respira } from '../public/eventos.mjs';
import { juegaEv, jala as jalaCuerda, enVivoJ, tapaJ, enPlena, VUELA } from '../public/juegos.mjs';
import { EDICIONES, HEROES, CARTAS, INICIO, aComun, deComun, dinero, mon, peso } from '../public/catalogo.mjs';
import { catalogo, escala, parejo, escritura, billetes, EXTRA, CASILLA, nomCas, fianza, pagoCasilla, RUEDAS, BONO, CORRUPCION, SUPERC, OFERTAS, VUELTAS } from '../public/escrituras.mjs';
import { MAZOS, ARTEFACTOS, cartaDeCaja } from '../public/especiales.mjs';
import { reglaDe, celdaDe, devuelta, NOMSITIO } from '../public/cajas.mjs';
import { MULTIVERSO, TAJADA, DIGNO, TESORO, HERMANOS, HACIENDA, TURISMO, MANDO, MINIMO, mandoDe, secretaria, personaje, paisDe, esPais, aerolinea } from '../public/sinergias.mjs';
import { conviene, FX, FXSUBE, FXBAJA, CUOTA, FONDOS, GEMAS, JOYAS, sirveJoya, ARREBATO, EMPENO, PASO, OFRECE, REMATE, CHASQUIDO, BOTE, COMISION, AHORRO, PULSO, LOTE, PISO, TECHO, picoDe, cuestan, dejan, partesDe, sacas, JALON, NOTAS } from '../public/economia.mjs';
import { EMOTES, EMO_SALE } from '../public/emotes.mjs';
import { DADO, RULETA } from '../public/estilos.mjs';
import { motorPoderes } from './poderes.mjs';
import { pregunta } from './preguntas.mjs';
import { motorJuntos } from './juntos.mjs';
import { motorNegocios } from './negocios.mjs';
import { motorSorteo } from './sorteo.mjs';
import { ALBANCO, deHoy } from '../public/negocios.mjs';
import { CONVENCE, GIRO } from '../public/juntos.mjs';
import { monto } from '../public/catalogo.mjs';

export class Falla extends Error {}
const no = (m) => { throw new Falla(m); };
const txt = (v, max, que) => { const s = String(v ?? '').trim().slice(0, max); return s || no(`Falta ${que}`); };
const num = (v, que, min = 0) => (Number.isFinite(v) && v >= min && v <= 1e12 ? v : no(`Revisa ${que}`));
const SAL = Math.round((INICIO * 2) / 15);
const hash = (s) => createHash('sha256').update(s).digest('hex');
const revolver = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const vivos = (M) => M.pl.filter((p) => !p.out);
const jug = (M, id) => vivos(M).find((p) => p.id === id) || no('Ese jugador no está en la mesa');
const tab = (M, id) => M.tab.find((t) => t.id === id) || no('Ese tablero no está en la mesa');
// Las cartas propias de cada edición llevan id "tablero/mazo/número" y sus montos vienen en la moneda de ese tablero.
const carta = (M, id) => {
  if (!id.includes('/')) { const c = CARTAS.concat(M.cust).find((c) => c[0] === id), z = c && M.cx?.[id]; if (!z) return c; const l = [...c]; l[4] = aComun(mon(tab(M, z[0])), z[1]) / SAL; return l; }
  const [b, m, i] = id.split('/'), t = tab(M, b), c = MAZOS[t.ed].find((x) => x.id === m).cartas[i];
  const u = (x) => aComun(t, x) / SAL;
  return [id, c[0], c[1], c[2], 'mek'.includes(c[2]) ? u(c[3]) : c[3] || 0, 'kvje'.includes(c[2]) && c[4] ? u(c[4] === 'sal' ? t.sal : c[4]) : c[4] ?? 0, c[5]];
};
// Lo que se ve en la pantalla completa de todos: dados, ruleta, cartas y renglones de esta jugada.
const muestra = (M, m, c, t, x) => M.tmp?.cartas.push({ m, c, t, x });
const salio = (M, p) => {
  const c = carta(M, p.carta), [b, m] = c[0].split('/'), z = m ? MAZOS[tab(M, b).ed].find((x) => x.id === m) : { n: c[0][0] === 'c' ? 'Carta de la casa' : 'Destino cósmico', c: '#ffdf2b' };
  muestra(M, z.n, z.c, c[1], c[2]); aviso(M, `A ${p.n} le salió la carta ${c[1]}`, { k: 'carta', de: p.id });
};
const devuelve = (M, id) => (id.includes('/') ? (M.mz[id.slice(0, id.lastIndexOf('/'))] ??= []).push(id) : M.deck.push(id));
const u = (M, p, x) => { const t = tab(M, p.tab); return aComun(t, parejo(t, x)); }; // montos en escala de 1,500
const azar = (l) => l[randomInt(l.length)];
const pesa = (w) => { let r = randomInt(Math.round(w.reduce((a, b) => a + b, 0) * 1000)); const i = w.findIndex((x) => (r -= Math.round(x * 1000)) < 0); return i < 0 ? w.length - 1 : i; };
const saca = (l) => l[pesa(l.map((x) => x[4]))][0]; // entre más rara la carta, menos sale
const TODAS = BONO.concat(CORRUPCION, SUPERC, OFERTAS), cual = (id) => TODAS.find((x) => x[0] === id);
const bolsa = { g: 'bon', k: 'corr', s: 'sup', f: 'ofe' };
const usa = (p, id) => { const l = p[bolsa[id[0]]], i = l.indexOf(id); if (i < 0) return false; l.splice(i, 1); return true; };
const con = (M, id, p) => vivos(M).find((q) => q !== p && q.ofe.includes(id)) || null;
// Completa las mesas creadas con versiones anteriores.
const sana = (M) => {
  M.news.forEach((x) => { x.id ??= 0; }); M.exp ??= {}; M.pozo ??= 0; M.auto ??= ''; M.tratos ??= []; M.pedidos ??= []; M.obras ??= []; M.vuelve ??= []; M.pases ??= []; M.sub ??= null; M.mz ??= {}; M.gano ??= ''; M.ev ??= null; M.hasta ??= 0; M.sale ??= {}; M.ultima ??= null; M.siete ??= ''; M.bang ??= 0; M.term ??= 0; M.cola ??= []; M.art ??= {}; M.fort ??= []; M.vm ??= ''; delete M.bov;
  M.fotos ??= {}; M.inv ??= {}; for (const [f, , , , r] of FONDOS) if (r) M.inv[f] ??= { p: 100, h: [100] }; for (const [g, , b] of GEMAS) M.inv[g] ??= { p: b, h: [b] }; for (const q of Object.values(M.inv)) { q.f ??= 0; q.n ??= []; }
  delete M.acc; M.vaca ??= null; M.pres ??= []; M.ap ??= []; M.joya ??= {}; M.bote ??= BOTE * 100; M.tiros ??= 0;
  for (const t of M.tab) t.ed ??= EDICIONES.find((e) => t.n === e.n || t.n === `${e.marca} ${e.n}`)?.id ?? ''; // mesas viejas: la caja se deduce por el nombre
  for (const t of M.tab) if (!t.cat || (!t.cv && !M.props.some((q) => q.b === t.id) && M.pl.every((p) => p.tab !== t.id || !p.usa))) Object.assign(t, catalogo(t.ed, t.ini), { cv: 2 });
  if (!M.fin) for (const t of M.tab) if (t.ed === 'm-super' && t.cat.length === 16 && t.cat.every((q) => !q.hc)) { const z = { ...t, ...catalogo(t.ed, t.ini) }; if (M.eq) empareja(z); const sube = (q, i) => { const e = z.cat[i], f = e.price > 0 && q.price > 0 ? q.price / e.price : 1; q.hc = e.hc; q.rs = [q.rs[0]]; let va = q.g ?? q.rs[0] * 2; for (const r of e.rs.slice(1)) q.rs.push(va = Math.max(Math.round(r * f), Math.ceil(va * 1.05))); }; t.cat.forEach(sube); M.props.filter((q) => q.b === t.id && typeof q.i === 'number' && q.rs).forEach((q) => sube(q, q.i)); }
  for (const p of M.pl) for (const [k, v] of Object.entries({ pos: 0, sal: 0, dob: 0, noches: 0, dado: null, usa: 0, hecho: 0, giros: 0, corr: [], sup: [], ofe: [], bon: [], mas: 0, compra: 0, gratis: 0, obra: 0, cel: '', tar: '', ult: '', doble: '', rul: [], alza: 0, baja: 0, atras: 0, most: [], sitio: '', pend: null, imp: 0, est: 0, fort: 0, rec: -1, vm: [] })) p[k] ??= Array.isArray(v) ? [] : v;
  for (const p of M.pl) { p.vale ??= {}; p.rcu ||= Date.now(); for (const k of ['blanco', 'voltea', 'quieta', 'vta']) p[k] ??= 0; }
  for (const p of M.pl) { p.inv ??= {}; if (!p.div) { p.div = {}; cuadra(M, p); } if (p.div.int) { p.div[p.tab] = (p.div[p.tab] || 0) + p.div.int; delete p.div.int; } }
  for (const p of M.pl) for (const [k, l] of [['corr', CORRUPCION], ['sup', SUPERC], ['ofe', OFERTAS], ['bon', BONO]]) p[k] = p[k].filter((id) => l.some((x) => x[0] === id));
  NE.sana(M); SO.sana(M); return M;
};
// --- Divisas. El saldo total es p.bal; p.div dice en qué moneda está guardado y siempre suma lo mismo.
// Al pagar sale primero de la moneda pedida o la del tablero, y luego de las demás: así nadie se atora por no haber cambiado.
const divisa = (M, id) => mon(tab(M, id)), R = (M, c) => (M.uni ? peso(c) : c), divDe = (M, p) => (M.uni ? { [p.tab]: p.bal } : p.div);
// Cantidades guardadas en su propia moneda: si la moneda sube o baja, siguen siendo los mismos billetes.
const billes = (M, uso) => Object.fromEntries((uso || []).map(([k, q]) => { const fx = tab(M, k).fx || 1, n = q / fx, s = [1000, 500, 100, 50, 10, 5, 1].find((z) => Math.round(Math.round(n / z) * z * fx) === q); return [k, s ? Math.round(n / s) * s : n]; }));
const valen = (M, d, m = 1) => Object.entries(d).filter(([k]) => M.tab.some((t) => t.id === k)).map(([k, n]) => [k, Math.round(n * m * (tab(M, k).fx || 1))]).filter(([, q]) => q > 0);
const sumaL = (l) => l.reduce((a, [, q]) => a + q, 0);
const mejorDe = (M, p, c) => { cuadra(M, p); return conviene(rutaDe(M), p.div, (k) => tab(M, k).fx || 1, p.tab, c); };
// Cuánto vale cada moneda en este momento. Se guarda con cada movimiento para que un comprobante viejo no cambie.
const tasas = (M) => Object.fromEntries(M.tab.filter((t) => (t.fx || 1) !== 1).map((t) => [t.id, t.fx]));
// Lo que está escrito en una moneda se queda igual en esa moneda aunque cambie su valor. Se calcula desde el número original para no juntar errores de redondeo.
const mueve2 = (o, k, a, z) => { const v = o[k]; if (!v) return; o.fa ??= {}; let q = o.fa[k]; if (!q || q[2] !== v) q = [v, a, v]; o[k] = Math.sign(v) * Math.max(1, Math.abs(Math.round((q[0] * z) / q[1]))); o.fa[k] = [q[0], q[1], o[k]]; };
const mercado = (M) => {
  if (M.uni || M.tab.length < 2 || !M.tiro || M.sub) return; const z = () => randomInt(1e6) / 1e6, ant = {}; M.fx ??= {};
  for (const t of M.tab) {
    const q = (M.fx[t.id] ??= { h: [1], n: [], m: 'calma', k: 2 }), p = (ant[t.id] = t.fx || 1); if (q.k-- <= 0) { q.m = ['sube', 'calma', 'baja'][randomInt(3)]; q.k = 4 + randomInt(14); }
    const pico = z() < FX.pico ? (randomInt(2) ? 1 : -1) * (0.04 + 0.08 * z()) : 0, x = pico + { sube: FX.paso, calma: 0, baja: -FX.paso }[q.m] + FX.ruido * (z() + z() + z() - 1.5) * 2;
    t.fx = Math.round(Math.max(FX.piso, Math.min(FX.techo, p * Math.exp(x - FX.jala * Math.log(p)))) * 1e4) / 1e4; q.h.push(t.fx); while (q.h.length > 60) q.h.shift();
    if (pico) { q.n.unshift({ t: azar(pico > 0 ? FXSUBE : FXBAJA), x: Math.round((t.fx / p - 1) * 1000) / 10 }); q.n.length = Math.min(q.n.length, 3); q.m = azar(pico > 0 ? ['sube', 'calma'] : ['baja', 'calma']); q.k = 4 + randomInt(10); }
  }
  const va = (o, k, id) => ant[id] && mueve2(o, k, ant[id], tab(M, id).fx), de = (id) => M.pl.find((x) => x.id === id)?.tab, prop = (id) => M.props.find((x) => x.id === id)?.b;
  for (const p of M.pl) { p.div.fa = p.fa; for (const k of Object.keys(p.div)) if (k !== 'fa') va(p.div, k, k); p.fa = p.div.fa; delete p.div.fa; if (p.fa) for (const k of Object.keys(p.fa)) if (!p.div[k]) delete p.fa[k]; p.bal = Object.values(p.div).reduce((a, x) => a + x, 0); }
  for (const r of M.req) va(r, 'c', (r.k ??= prop(r.prop) || de(r.de)));
  for (const r of M.pedidos) for (const k of ['c', 'v']) va(r, k, prop(r.prop));
  for (const r of M.pres || []) { va(r, 'c', r.k); va(r, 't', r.k); }
  for (const r of M.tratos) { r.k ??= de(r.de); va(r, 'dx', r.k); va(r, 'px', r.k); }
};
const cuadra = (M, p, pref = p.tab) => {
  if (M.uni) { const x = Object.values(p.div).reduce((a, b) => a + b, 0) - p.bal; p.div = { [p.tab]: p.bal }; return x > 0 ? [[p.tab, x]] : []; }
  const d = p.div, uso = [], falta = () => p.bal - Object.values(d).reduce((a, b) => a + b, 0); let x = falta();
  if (x > 0) d[pref] = (d[pref] || 0) + x;
  const orden = [...new Set([pref, p.tab, ...Object.keys(d).sort((a, b) => d[b] - d[a])])];
  if (x < 0) for (const k of orden) { const q = Math.min(-x, Math.max(0, d[k] || 0)); if (!q) continue; d[k] -= q; x += q; uso.push([k, q]); if (!x) break; }
  if (x < 0) d[p.tab] = (d[p.tab] || 0) + x;
  for (const k of Object.keys(d)) if (d[k] < 0) for (const j of orden) if (d[k] < 0 && d[j] > 0) { const q = Math.min(-d[k], d[j]); d[k] += q; d[j] -= q; }
  for (const k of Object.keys(d)) if (!d[k]) delete d[k];
  return uso;
};
// --- Inversiones. Los precios son de toda la mesa; cuánto tiene cada quien, no.
const BOLSA = FONDOS.filter((x) => x[4]).map(([f, n, , , r]) => [f, n, 100, r]).concat(GEMAS), base = (f) => BOLSA.find((x) => x[0] === f)[2], entre = (f, x) => Math.max(base(f) * PISO, Math.min(base(f) * TECHO, x));
const empuja = (M, f, x) => { const q = M.inv[f]; q.p = entre(f, q.p * (1 + x)); q.h[q.h.length - 1] = Math.round(q.p * 100) / 100; };
// Por qué se movió: se guardan los últimos cinco motivos de cada precio.
const motivo = (M, f, x, t) => { const q = M.inv[f]; q.n.unshift({ t, x: Math.round(x * 1000) / 10 }); q.n.length = Math.min(q.n.length, 5); };
const topa = (x) => Math.max(-1, Math.min(1, x));
// Comprar jala el precio y calienta el ánimo; vender hace lo contrario. k = 1 es una gema, o una fortuna inicial en un fondo. No se dice quién fue.
const presion = (M, f, k) => { const q = M.inv[f], x = (1 + JALON / 100) ** k - 1; empuja(M, f, x); q.f = topa(q.f + 0.25 * k); if (Math.abs(k) >= 0.2) motivo(M, f, x, k > 0 ? 'Alguien compró' : 'Alguien vendió'); };
// Cada fondo se mueve por lo que hace la mesa una sola vez por tiro: repetir la misma jugada no lo infla.
const jala = (M, f, x) => { M.jalon ??= {}; if (M.jalon[f] === M.tiros) return; M.jalon[f] = M.tiros; empuja(M, f, x); motivo(M, f, x, { casas: x > 0 ? 'Alguien construyó casas' : 'Vendieron casas', trenes: 'Pagaron renta en un transporte', hoteles: x > 0 ? 'Apareció un hotel' : 'Vendieron un hotel', cmx: x > 0 ? 'Alguien construyó' : 'Vendieron una construcción', wal: 'Alguien compró una propiedad', fem: 'Alguien cobró Salida', bim: 'Alguien sacó dobles', nor: 'Alguien hipotecó una propiedad' }[f] || 'Se movió por lo que pasó en la mesa'); };
// Hacia dónde regresa el precio, y qué tan fuerte. Ese punto también cambia solo: que algo esté barato no asegura que vuelva a subir.
const JALA = 0.0012;
const trasTiro = (M, p) => { if (M.uni) NE.barrios(M); M.tiros++; M.vaca = null; p.lot = 0; };
// Un pulso de la bolsa. Cada precio vive en una racha: sube, se mantiene o baja. Mientras sube puede tronar y mientras baja puede rebotar.
// El pico compensa justo lo que avanza la racha: en promedio nadie gana nada más por seguirla.
const racha = (q, m) => { const f = q.f || 0; q.m = m || ['sube', 'calma', 'baja'][pesa([3 + 2 * f, 3, 3 - 2 * f])]; q.k = { sube: 6, calma: 4, baja: 4 }[q.m] + randomInt(14); };
const pulso = (M) => {
  mercado(M); NE.pulso(M);
  const u = () => randomInt(1e6) / 1e6, campana = () => (u() + u() + u() - 1.5) * 2, dia = campana();
  for (const [f, n, b, r] of BOLSA) {
    const q = M.inv[f], antes = q.p; q.a = Math.max(0.6, Math.min(2.5, (q.a || 1) * (1 + 0.03 * campana()))); if (!q.m || q.k-- <= 0) racha(q); const X = picoDe(r), piso = 1 - (b * PISO) / q.p, x = X * (0.5 + 0.5 * u()), g0 = r / 1000, sb = q.m === 'sube', c0 = g0 / (g0 + 0.75 * X), g = sb ? (c0 * 0.75 * Math.min(X, piso)) / (1 - c0) : Math.min(g0, piso), c = sb ? c0 : g / (g + 0.75 * X), alza = q.m === 'sube' ? -1 : q.m === 'baja' ? 1 : randomInt(2) ? 1 : -1, pico = u() < (q.m === 'calma' ? 0.012 : c);
    const z = pico ? alza * x : q.m === 'calma' ? 0 : -alza * g, ruido = (r * 0.0012) * (gema(f) ? 0.6 * dia + 0.8 * campana() : campana());
    q.p = entre(f, q.p * (1 + z) * (1 + ruido) * Math.exp(JALA * Math.log((b * q.a) / q.p))); q.h.push(Math.round(q.p * 100) / 100); while (q.h.length > 60) q.h.shift(); q.f = (q.f || 0) * 0.95;
    if (!pico) continue; const v = q.p / antes - 1, nota = azar(NOTAS[gema(f) ? 'gema' : f][alza > 0 ? 0 : 1]); racha(q, azar(alza > 0 ? ['sube', 'calma'] : ['baja', 'calma'])); motivo(M, f, v, nota[0].toUpperCase() + nota.slice(1)); if (Math.abs(v) > 0.05) { (M.notas ??= []).unshift({ id: M.seq++, f, x: Math.round(v * 100), t: nota }); M.notas.length = Math.min(M.notas.length, 6); }
  }
};
// Los fondos se guardan en partes; las gemas, por pieza y con precio en la escala de 1,500.
const gema = (f) => GEMAS.find((x) => x[0] === f);
// El precio corre mientras decides: se cobra el del momento, salvo que haya cambiado mucho desde que lo viste.
const movido = (M, f, p) => { if (p && Math.abs(M.inv[f].p / p - 1) > 0.15) no('El precio acaba de cambiar mucho. Revísalo y vuelve a tocar'); };
const vale = (M, f, q) => (f === 'ahorro' ? q.v : Math.floor(q.v * M.inv[f].p * (gema(f) ? 100 : 1)));
// Vaquitas: q.s guarda qué % tiene cada quien. Sin q.s, la propiedad es completa de q.o. Lo que falta para 100 es del banco.
const partes = (q) => q.s || { [q.o]: 100 };
const parte = (q, id) => partes(q)[id] || 0;
const suma = (s) => Object.values(s).reduce((a, x) => a + x, 0);
// Lo que puede comprar p: lo libre del banco más lo que otros socios pusieron a la venta.
const disponible = (q, p) => (typeof q.i !== 'number' || q.e ? 0 : 100 - suma(partes(q)) + Object.entries(q.v || {}).reduce((a, [id, x]) => a + (id === p?.id ? 0 : x), 0));
const pctOk = (x) => (Number.isInteger(x) && x >= 1 && x <= 100 ? x : no('Elige una parte de 1 a 100 %'));
// Después de cada compra o venta: limpia, revisa que nunca pase de 100 y decide quién administra (quien tiene más).
const arregla = (M, q, solo) => {
  if (M.tmp) M.tmp.lote = [q.b, q.i]; const s = q.s; if (!s) return; for (const k of Object.keys(s)) if (!s[k]) delete s[k];
  if (Object.values(s).some((x) => !Number.isInteger(x) || x < 0) || suma(s) > 100) throw Error('Las partes no suman bien en ' + q.id);
  for (const k of Object.keys(q.v || {})) { q.v[k] = Math.min(q.v[k], s[k] || 0); if (!q.v[k]) delete q.v[k]; } if (q.v && !Object.keys(q.v).length) delete q.v;
  const l = Object.entries(s).sort((a, b) => b[1] - a[1]); if (!l.length) { M.props = M.props.filter((x) => x !== q); M.req = M.req.filter((r) => r.prop !== q.id); return; }
  const antes = q.o; if ((s[antes] || 0) < l[0][1]) q.o = l[0][0]; if (l[0][1] === 100) { delete q.s; delete q.v; }
  for (const r of M.req) if (r.prop === q.id && !r.venta) { const d = Object.entries(partes(q)).filter(([id]) => id !== r.a).sort((a, b) => b[1] - a[1])[0]; if (d) r.de = d[0]; else r.nadie = 1; if (q.s) r.mio = parte(q, r.a); else delete r.mio; }
  M.req = M.req.filter((r) => !r.nadie); // ya no queda otro socio a quien pagarle
  if (!q.s) M.req = M.req.filter((r) => r.prop !== q.id || r.venta || r.a !== q.o);
  if (q.o !== antes) { M.req = M.req.filter((r) => !(r.venta && r.prop === q.id)); if (jug(M, antes) && s[antes]) aviso(M, `${jug(M, q.o).n} ahora manda en ${q.n}`, { k: 'compra', de: q.o, manda: 1, ...(solo ? { solo } : {}) }); }
};
// Tajada del país: el dueño de la ciudad le pasa una parte de su renta a quien tiene el país, en cualquier caja mundial.
const tajada = (M, w, de, c) => { const pais = M.sin && typeof w.i === 'number' && paisDe(tab(M, w.b).ed, w), z = Math.floor((c * TAJADA) / 100); if (!pais || !z) return; const x = M.props.find((q) => plena(q) && esPais(tab(M, q.b).ed, q.n, pais)); if (!x || x.o === de.id) return; const q = jug(M, x.o); mov(M, de, q, z, 'Tajada de ' + x.n, { real: 1, callado: 1, de: M.tx.find((z) => z.b === de.id)?.uso?.[0]?.[0] }); aviso(M, `${q.n} recibe {$} porque tiene ${x.n}`, { c: z, de: q.id }); };
// Reparte un ingreso o un gasto entre los socios según su parte. Si a un socio le quedaría muy poco dinero, su parte del gasto la pone quien administra.
const ingresa = (M, q, c, por) => { if (q.e) return NE.caja(M, q, c); for (const [id, x] of Object.entries(partes(q))) { const z = R(M, Math.floor((c * x) / 100)); if (z) mov(M, null, jug(M, id), z, por); } };
const tocaObra = (M, q, p) => { const c = aComun(tab(M, q.b), q.hc); let r = c; for (const [id, x] of Object.entries(partes(q))) { const w = jug(M, id), z = R(M, Math.floor((c * x) / 100)); if (w !== p && z && w.bal - z >= (M.inicio * COLCHON) / 100) r -= z; } return c > 0 ? r / c : 1; };
const gastan = (M, q, p, a, c, por, banco = 0) => { if (q.e) return NE.caja(M, q, -c); let r = R(M, c - banco); for (const [id, x] of Object.entries(partes(q))) { const w = jug(M, id), z = R(M, Math.floor((c * x) / 100)); if (w === p || !z) continue; if (w === a) { r -= z; continue; } if (w.bal - z < (M.inicio * COLCHON) / 100) continue; mov(M, w, a, z, por, { real: 1 }); r -= z; } if (r) mov(M, p, a === p ? null : a, alcanza(M, { ...p, ofe: [] }, r), por, { real: 1 }); };
// Renta de una vaquita: paga completo todo el que caiga, aunque sea socio; su propia parte se le queda. Lo que nadie ha comprado va al banco.
const rentaSocios = (M, q, p, c, por, paga) => { const l = Object.entries(partes(q)).filter(([id]) => id !== p.id), b = 100 - suma(partes(q)); if (b) l.push(['', b]); let r = R(M, paga); l.forEach(([id, x], i) => { const z = i === l.length - 1 ? r : Math.min(r, R(M, Math.round((c * x) / 100))); r -= z; if (z) mov(M, p, id ? jug(M, id) : null, z, `${por}, ${x} %`); }); };
const joyas = (M, p) => JOYAS.filter(([k]) => M.joya[k]?.o === p.id);
const invertido = (M, p) => R(M, invertido0(M, p)), invertido0 = (M, p) => Object.entries(p.inv).reduce((a, [f, q]) => a + vale(M, f, q), 0) + joyas(M, p).reduce((a, x) => a + x[2] * EMPENO, 0) + NE.suyo(M, p);
const mia = (M, p, id) => { const q = M.props.find((x) => x.id === id); return q && q.o === p.id ? q : no('Esa propiedad no es tuya'); };
const pq = (M, q, a) => aComun(tab(M, q.b), a);
// El precio de cada color puede subir y bajar. valor0 es sin ese cambio.
const valor0 = (M, q) => pq(M, q, (q.mort ? q.price / 2 : q.price) + q.h * q.hc), barrioDe = (M, q) => (typeof q.i === 'number' ? NE.xDe(M, q.b, q.col, q.k) : 1), hoy = (M, t, e, i) => { const x = typeof i === 'number' ? NE.xDe(M, t.id, e.col, e.k) : 1; return x === 1 ? e : { ...e, price: deHoy(e.price, x) }; };
const valor = (M, q) => { const x = barrioDe(M, q); return x === 1 ? valor0(M, q) : pq(M, q, deHoy(q.price, x) / (q.mort ? 2 : 1) + q.h * q.hc); };
// x.k marca los avisos que salen como alerta en todos los celulares. {$} se cambia por x.c en la moneda de cada quien.
// De qué tablero a cuál, y con qué entrada: al azar, la misma para toda la mesa.
const viaje = (t, d) => (t.id === d.id ? {} : { ir: [t.id, d.id, randomInt(2)] });
const aviso = (M, m, x) => { if (M.uni && x?.c) x = { ...x, c: R(M, x.c) }; const l = M.tmp?.mvs || [], v = x?.c && (l.find((z) => z.c === x.c && x.de && [z.a, z.b].includes(x.de)) || l.find((z) => z.c === x.c)); const pg = x?.k === 'compra' && !x.manda && x.de && M.tmp?.pg?.a === x.de ? (M.tmp.yo === x.de && M.tmp.tj) || { l: M.tmp.pg.l } : null; if (pg) delete M.tmp.pg; if (x?.k) M.tmp?.lin.push({ k: x.k, m, c: x.c || 0, ...(pg ? { pg } : {}), ...(x.de ? { de: x.de } : {}), ...(x.ir ? { ir: x.ir } : {}), ...(x.emp ? { emp: x.emp } : {}), ...(x.solo ? { solo: x.solo } : {}), ...(x.d ? { d: x.d } : {}), ...(x.todos ? { a: '', b: '*', p: 'Para todos' } : {}), ...(M.tmp.lote && 'compra subasta'.includes(x.k) ? { l: M.tmp.lote } : {}), ...(v && x.c && v.c === x.c ? { a: v.a, b: v.b, p: v.p } : {}) }); if (v) l.splice(l.indexOf(v), 1); M.news.unshift({ id: M.seq++, t: Date.now(), m, ...x, r: tasas(M) }); M.news.length = Math.min(M.news.length, 60); };

const retoca = (e, n, price, rent) => { if (e.price !== price) { const f = price / e.price; if (e.k !== 's') e.rs = e.rs.map((r) => Math.round(r * f)); } e.n = n; e.price = price; e.rs[0] = rent; };
// Los demás datos de la tarjeta: renta con el color completo, costo de construir y renta con mejora.
const corrige = (M, e, n, price, rent, d) => { if (!M.eq || !(e.price > 0) || !e.rs?.length) { retoca(e, n, price, rent); return completa(e, d); } const f = price / e.price; if (e.g) e.g = Math.round(e.g * f); retoca(e, n, price, e.k === 's' ? e.rs[0] : Math.round(e.rs[0] * f * 100) / 100); completa(e, { hc: d.hc }); };
const completa = (e, d) => { const x = (k) => (typeof d[k] === 'number' && d[k] > 0 && d[k] <= 1e12 ? d[k] : 0); if (x('g') && 'cd'.includes(e.k)) e.g = x('g'); if (x('hc') && e.hc) e.hc = x('hc'); if (x('m') && e.hm === 1) e.rs[1] = x('m'); };
// Ruta: en qué orden se juegan los tableros. M.ruta guarda el orden y M.fija dice si al cobrar Salida todos pasan al que sigue.
// Un tablero agregado después va al final. Del último se regresa al primero.
const rutaDe = (M) => { const l = (M.ruta || []).filter((id) => M.tab.some((t) => t.id === id)); return l.concat(M.tab.map((t) => t.id).filter((id) => !l.includes(id))); };
const sigueRuta = (M, id) => { const l = rutaDe(M); return tab(M, l[(l.indexOf(id) + 1) % l.length]); };
const nuevoTablero = (M, d) => {
  if (!d || typeof d !== 'object') no('Elige al menos un tablero');
  if (M.tab.length >= 8) no('Máximo 8 tableros');
  const ini = num(d.ini, 'el dinero inicial', 1);
  const t = { id: 't' + M.tab.length, n: txt(d.n, 50, 'el nombre del tablero'), sim: ['$', 'M', 'C'].includes(d.sim) ? d.sim : '$', ini };
  t.sal = d.sal ? num(d.sal, 'el cobro por Salida', 0.01) : (ini * 2) / 15;
  t.ed = String(d.ed || '').replace(/[^a-z0-9-]/gi, '').slice(0, 20); if (t.ed in {}) t.ed = '';
  if (M.uni) t.u = 1; Object.assign(t, catalogo(t.ed, ini), { cv: 2 }); if (M.eq) { empareja(t); t.sg = simbolo(t, M.tab.map((x) => x.sg)); }
  for (const [i, x] of Object.entries(d.mias || {})) { const e = t.cat[Number(i)]; if (e && typeof x?.n === 'string' && x.price > 0 && x.price <= 1e12 && x.rent >= 0 && x.rent <= 1e12) corrige(M, e, x.n.slice(0, 40), x.price, x.rent, x); }
  if (M.eq && !M.uni) mide(t);
  M.tab.push(t);
  return t;
};

export const crear = (code, tableros, exp) => {
  if (!Array.isArray(tableros) || !tableros.length) no('Elige al menos un tablero');
  const M = { code, v: 1, creada: Date.now(), tab: [], pl: [], props: [], cust: [], deck: [], tx: [], req: [], news: [], keys: [], seq: 1, fin: 0, sin: 1, ...(exp?.eq ? { eq: 1 } : {}), ...(exp?.uni && exp?.eq ? { uq: 1, ...(tableros.length > 1 ? { uni: 1 } : {}) } : {}) };
  tableros.forEach((d) => nuevoTablero(M, d));
  M.fija = exp?.ruta && M.tab.length > 1 ? 1 : 0;
  M.inicio = Math.round(INICIO * (1 + (Math.min(M.tab.length, 4) - 1) / 2));
  if (M.eq) M.inicio = arranque(M.tab, exp?.venta) * 100; if (M.uni) { const k = carestia(M.tab); M.inicio = arranqueUno(M.tab, exp?.venta) * 100; for (const t of M.tab) t.sal = salidaUno(t, k); }
  M.deck = revolver(CARTAS.map((c) => c[0]));
  sana(M);
  for (const k of ['parada', 'carcel', 'venta']) if (exp?.[k]) M.exp[k] = 1;
  NE.prende(M, exp?.neg); if (MODOS.some((x) => x[0] === exp?.casas)) M.casas = exp.casas; if (exp?.rojos === 0) M.rojos = 0; if (exp?.turnos) M.turnos = 1;
  if (M.exp.venta && !M.eq) M.inicio = Math.round((M.inicio * 2150) / 1500); // sin equilibrio, como dice la caja: 2,150 en vez de 1,500
  return M;
};

const bienvenida = (M, p, k) => { if (k === 'parada') { p.giros += 2; da(p, 'bon', 2); } if (k === 'carcel') da(p, 'corr', 2); };
// Volver sin clave: el celular nuevo trae una llave al azar y espera. Decide el administrador, o la misma persona si aún tiene su celular. Si quien vuelve es el administrador, decide cualquiera.
const VUELVE = 10 * 60000, pideV = (M, si) => (M.vuelve || []).filter((x) => Date.now() - x.t < VUELVE && si(x)), decide = (M, p, x) => M.pl[0] === p || p.id === x.id || (x.id === M.pl[0].id && votanV(M, x).includes(p.id));
export const vuelvo = (M, d) => { const [x] = pideV(M, (z) => z.k === hash(String(d.ll || ''))); if (!x) no('Esa petición ya no está. Inténtalo otra vez'); if (x.ok < 0) no('En la mesa dijeron que no'); return pasaV(M, x) ? { tok: M.pl.find((p) => p.id === x.id).tok, code: M.code } : { espera: 1 }; };
// El lugar del administrador lo dejan pasar dos personas, si hay dos o más. No cuentan quienes quebraron, quienes también esperan permiso
// ni quienes acaban de entrar (si hay otros). Con un sí basta si en un minuto nadie dice que no.
const votanV = (M, x) => { const o = M.pl.filter((p) => p.id !== x.id), l = o.filter((p) => !p.out && !pideV(M, (z) => z.id === p.id && !z.ok).length), v = l.filter((p) => x.t - (p.ent || 0) > VUELVE); return (v.length ? v : l.length ? l : o).map((p) => p.id); };
const faltanV = (M, x) => { const si = x.si || []; if (x.id !== M.pl[0].id || si.includes(x.id)) return 1 - si.length; const l = votanV(M, x), n = si.filter((z) => l.includes(z)).length; return n && Date.now() - x.ts > 60000 ? 0 : Math.max(0, Math.min(2, l.length) - n); }, pasaV = (M, x) => !!x.ok || (!!x.si?.length && faltanV(M, x) <= 0);
export const deja = (M, tok, d) => { sana(M); const p = M.pl.find((x) => x.tok === tok) || no('Vuelve a entrar a la mesa'), [x] = pideV(M, (z) => z.i === d.i && !z.ok && !pasaV(M, z)); if (!x) no('Esa petición ya no está'); if (!decide(M, p, x)) no('Eso lo decide el administrador'); if (!d.si) { x.ok = -1; x.no = Date.now(); return 0; } x.ts ??= Date.now(); x.si = (x.si || []).filter((z) => z !== p.id).concat(p.id); const falta = Math.max(0, faltanV(M, x)); if (!falta) { x.ok = 1; aviso(M, `${M.pl.find((z) => z.id === x.id).n} volvió desde otro celular`); } return falta; };
export const unir = (M, d) => {
  sana(M);
  if (!Object.hasOwn(HEROES, String(d.h))) no('Elige un personaje');
  const ya = M.pl.find((p) => p.h === d.h);
  if (ya) { // regresar desde otro celular: alguien de la mesa tiene que decir que sí
    if (!/^[a-z0-9]{24}$/.test(d.ll || '')) return { error: 'Ese personaje ya está ocupado. Si eres tú, actualiza la página' };
    const k = hash(d.ll), h = Date.now(); if ((M.entro || []).some((x) => x.k === k && x.id === ya.id && h - x.t < VUELVE)) return { tok: ya.tok }; // se cortó el internet al entrar: es el mismo celular
    const v = pideV(M, (x) => x.id === ya.id)[0]; if (v?.k === k && v.ok >= 0) return { espera: 1, quien: ya.n, n: v.n }; if (v?.ok < 0 && h - v.no < 60000) no('En la mesa dijeron que no. Espera un minuto'); if (v && !v.ok && h - v.t < 15000) no('Alguien más lo está pidiendo. Espera unos segundos');
    M.vuelve = M.vuelve.filter((x) => x.id !== ya.id && h - x.t < VUELVE); const n = randomInt(10, 100); M.vuelve.push({ i: 'v' + M.seq++, id: ya.id, k, t: h, ok: 0, n });
    return { espera: 1, quien: ya.n, n };
  }
  if (M.fin) no('Esa partida ya terminó'); if (M.pl.length > 7) no('La mesa está llena: caben 8 jugadores');
  const p = { id: 'p' + M.seq++, tok: randomUUID(), n: txt(d.n, 18, 'tu nombre'), h: d.h, bal: M.inicio, ent: Date.now(), tab: rutaDe(M)[0], vuelta: 0, pow: 1, jail: 0, held: [], carta: null, out: 0 };
  if (M.eq) M.kal = calor(M); // quien llega tarde no baja las rentas
  M.pl.push(p); if (/^[a-z0-9]{24}$/.test(d.ll || '')) M.entro = (M.entro || []).filter((x) => Date.now() - x.t < VUELVE).concat({ k: hash(d.ll), id: p.id, t: Date.now() }); sana(M); NE.unio(M, p);
  Object.keys(M.exp).forEach((k) => bienvenida(M, p, k));
  mov(M, null, p, M.inicio, 'Dinero inicial');
  p.bal = M.inicio; if (M.eq) { const c = Math.floor(M.inicio / M.tab.length / 100) * 100; p.div = Object.fromEntries(M.tab.map((t) => [t.id, c])); } cuadra(M, p);
  aviso(M, `${p.n} se unió con ${HEROES[p.h][0]}`);
  return { tok: p.tok };
};

// Todo movimiento de dinero pasa por aquí: lo que sale de una cuenta es exactamente lo que entra en la otra.
// x.de y x.a dicen de qué moneda sale y en cuál entra; x.seco es dinero que sigue siendo tuyo y no alimenta el pozo.
function mov(M, a, b, c, por, x = {}) {
  c = R(M, c); const paga = a, quiebra = por === 'Bancarrota';
  if (a && !quiebra && !x.seco && !x.real && a.ofe.includes('f03')) a = null; // con El banco, lo pone el banco
  JU.cuenta(a, b, c, por, x); let uso; if (a) { cuadra(M, a); a.bal -= c; uso = cuadra(M, a, x.de ?? (M.tmp?.yo === a.id ? M.tmp.con : undefined)); if (M.tmp && c > 0) { if (/^(Compra|Subasta|Construir|Tienda|Abrir )/.test(por)) M.tmp.pg = { a: a.id, l: [...new Set([...(M.tmp.pg?.a === a.id ? M.tmp.pg.l : []), ...(uso || []).map(([k]) => k)])] }; else if (!x.callado) delete M.tmp.pg; } }
  const entra = a ? uso : x.d;
  if (b) { cuadra(M, b); b.bal += c; for (const [k, q] of entra || []) b.div[k] = (b.div[k] || 0) + q; cuadra(M, b, x.a ?? (a ? a.tab : undefined)); }
  // El pozo junta impuestos, multas, fianzas y cartas. Lo que compras o construyes no: así no regresa todo a uno solo.
  if (paga && !b && M.exp.parada && !quiebra && !x.seco && !/^(Compra|Subasta|Construir|Quitar hipoteca)/.test(por)) M.pozo += c;
  M.tx.unshift({ f: `${M.code}-${String(M.seq++).padStart(4, '0')}`, t: Date.now(), a: a?.id || '', b: b?.id || '', ta: a?.tab || '', tb: b ? entra?.[0]?.[0] || x.a || b.tab : '', c, por, uso, r: tasas(M), ...(a && b ? { mm: 1 } : {}) });
  M.tx.length = Math.min(M.tx.length, 1500);
  if (M.tmp && !/^(Inversión|Retiro|Al Guardadito|Del Guardadito|(Compra|Venta) de acciones|Compra de \d+ Gema|Venta de \d+ Gema)/.test(por)) (M.tmp.mvs ??= []).push({ a: a?.id || '', b: b?.id || '', c, p: por });
  if (paga && b && !x.callado && !por.startsWith('Carta:')) aviso(M, `${paga.n} le pagó {$} a ${b.n}: ${por}`, { k: 'pago', c, de: paga.id, ...(M.tab.length > 1 && !M.uni && uso?.length && Math.abs(uso.reduce((s, [, q]) => s + q, 0) - c) < 0.5 ? { d: uso.map(([k, q]) => [k, Math.round(deComun(tab(M, k), q) * 100) / 100]) } : {}) });
}
// Permite pagar "todo" aunque el saldo en pantalla venga redondeado.
// Si solo falta un pico que no se ve en la pantalla, se cobra lo que hay y no queda deuda.
const casi = (M, p, c) => (!p.ofe.includes('f03') && c > p.bal && p.bal > 0 && c - p.bal <= aComun(tab(M, p.tab), 0.5) ? p.bal : c);
const alcanza = (M, p, c) => {
  if (p.ofe.includes('f03')) return c;
  if (c <= p.bal) return c;
  const falta = c - p.bal, t = tab(M, p.tab);
  if (p.bal > 0 && falta <= aComun(t, 0.5)) return p.bal;
  return no(`Te faltan ${dinero(t, falta)}`);
};
const cantidad = (M, p, a, k = p.tab) => { const c = R(M, aComun(mon(tab(M, k)), num(a, 'la cantidad'))); return c > 0 ? c : no('Escribe una cantidad'); };

const lista = (M, t) => t.cat.map((_, i) => i).concat(M.exp.venta ? EXTRA.map((e) => e[0]) : []);
const duenoDe = (M, b, i) => M.props.find((q) => q.b === b && q.i === i);
const grupo = (M, q) => { if (q.i === undefined || !'cdn'.includes(q.k)) return false; const t = tab(M, q.b); return t.cat.every((x, i) => x.col !== q.col || !'cdn'.includes(x.k) || duenoDe(M, t.id, i)?.o === q.o); };
const cuantas = (M, q) => M.props.filter((x) => x.b === q.b && x.k === q.k && x.o === q.o).length;
// Multiverso: el dueño juega con ese personaje o lo tiene también en otra caja. Solo cuentan propiedades completas y sin hipoteca.
const plena = (q) => !q.s && !q.mort && typeof q.i === 'number';
const multi = (M, q) => { if (!M.sin || !plena(q)) return false; const k = personaje(tab(M, q.b).ed, q.n); return !!k && (M.pl.find((x) => x.id === q.o)?.h === k || M.props.some((x) => x !== q && x.o === q.o && x.b !== q.b && plena(x) && personaje(tab(M, x.b).ed, x.n) === k)); };
// Colores hermanos: el mismo color en otros tableros, con las mismas condiciones que Multiverso.
const hermana = (M, q) => { if (!M.sin || !plena(q) || !'cdn'.includes(q.k)) return 0; const l = new Set(M.props.filter((x) => x.b !== q.b && x.o === q.o && x.col === q.col && plena(x) && 'cdn'.includes(x.k)).map((x) => x.b)); return HERMANOS[Math.min(l.size, HERMANOS.length - 1)]; };
// Quién manda en un tablero: más propiedades completas que nadie, sin empate.
const jefeDe = (M, b) => { if (!M.sin || M.tab.length < 2) return ''; const n = {}; for (const q of M.props) if (q.b === b && plena(q)) n[q.o] = (n[q.o] || 0) + 1; const l = Object.entries(n).sort((x, y) => y[1] - x[1]); return l.length && l[0][1] >= MINIMO && l[0][1] !== l[1]?.[1] ? l[0][0] : ''; };
const regala = (M, p, c, por) => { c = Math.floor(c); if (!(c > 0) || p.out) return; const l = M.tmp?.mvs; if (M.tmp) M.tmp.mvs = []; mov(M, null, p, c, por, { real: 1, callado: 1 }); aviso(M, `${por}: ${p.n} recibe {$}`, { c, de: p.id }); if (M.tmp) M.tmp.mvs = l || []; };
// El poder del tablero k ayuda a p por algo que pasó en el tablero b. Cada poder da una sola vez por tiro.
const mando = (M, p, k, c, b) => { const n = (M.tiro?.n || 0) + (M.giro || 0); if (p.pt?.[k] === n || !M.tab.some((t) => t.id !== b && mandoDe(t.ed) === k && jefeDe(M, t.id) === p.id)) return; const x = Math.floor((c * MANDO[k][1]) / 100); if (x > 0) { (p.pt ??= {})[k] = n; regala(M, p, x, MANDO[k][0]); } };
const conSecre = (M, cual) => { const q = M.sin && M.props.find((x) => plena(x) && secretaria(tab(M, x.b).ed, x, cual)); return q ? vivos(M).find((x) => x.id === q.o) : null; };
// Lo que las ayudas entre tableros pagan al terminar una jugada.
const VIAJAN = ['salida', 'jugar', 'poder', 'volar'];
const ayudan = (M, p, t, desde) => {
  const { compro, multa } = M.tmp; if (compro) mando(M, p, 'M', ...compro);
  if (multa) { const [id, c, b] = multa, o = conSecre(M, 'Hacienda'); if (o && o.id !== id && tab(M, b).ed !== 't-mex') regala(M, o, (c * HACIENDA) / 100, 'Secretaría de Hacienda'); }
  if (VIAJAN.includes(t)) for (const q of vivos(M)) if (desde[q.id] !== q.tab && tab(M, q.tab).ed === 't-mex') { const o = conSecre(M, 'Turismo'); if (o && o !== q) regala(M, o, u(M, o, TURISMO), 'Secretaría de Turismo'); }
  if (M.sin && M.tab.length > 1) { M.mando ??= {}; for (const b of M.tab) { const j = jefeDe(M, b.id), v = M.mando[b.id] || ''; if (j === v) continue; M.mando[b.id] = j; if (j) aviso(M, `${jug(M, j).n} ahora tiene el poder de ${b.n}: ${MANDO[mandoDe(b.ed)][0]}`, { de: j }); } }
};
// Quien está preso en una caja que lo castiga no cobra rentas. En las vaquitas sí se cobra, para no castigar a los socios.
const celda = (M, p) => celdaDe(tab(M, p.tab), p), conExp = (M, p) => p.cel || (M.exp.carcel && !p.sitio) ? 1 : 0;
const mudo = (M, q) => { const w = !q.s && M.pl.find((x) => x.id === q.o); return !!w && !!w.jail && !!celda(M, w).c; };
// Renta en la moneda del tablero de la propiedad. "p" es quien cayó. Es el único cálculo: lo usan el cobro solo, el cobro a mano, las cartas y la pantalla.
export const renta = (M, q, p) => (M.eq ? suaviza(rentaLibre(M, q, p), M.inicio, tab(M, q.b)) : rentaLibre(M, q, p));
const rentaLibre = (M, q, p) => { const x = rentaSola(M, q, p); const mas = Math.max(multi(M, q) ? MULTIVERSO : 0, hermana(M, q)); return (mas ? Math.round((x * (100 + mas)) / 100) : x) * (!q.rs || q.k === 'm' || (p && ultimo(M, p)) ? 1 : calor(M)); };
// Las rentas suben para todos conforme se cobran Salidas: así la partida se calienta y termina.
export const calor = (M) => (M.eq ? Math.max(M.kal || 1, calorDe(M.pl.reduce((a, p) => a + p.vuelta, 0), M.pl.length)) : 1);
const sueldo = (M, p, t) => Math.round(aComun(t, reglaDe(t).estrellas?.[p.est] || t.sal)) * (ultimo(M, p) ? REMONTA : 1);
const fortuna = (M, p) => p.bal + invertido(M, p) + M.props.reduce((a, q) => a + (valor(M, q) * parte(q, p.id)) / 100, 0) - NE.adeuda(M, p);
// Para saber quién va atrás, lo prestado sigue siendo de quien lo prestó.
const cuentaPres = (M, p) => fortuna(M, p) + M.pres.reduce((a, r) => a + (r.ok ? Math.min(r.c, r.t) * ((r.de === p.id) - (r.a === p.id)) : 0), 0);
const ultimo = (M, p) => { const l = vivos(M); return !!M.eq && l.length > 1 && l.some((q) => q.vuelta) && l.filter((q) => q.id !== p.id && cuentaPres(M, q) <= cuentaPres(M, p)).length < Math.max(1, Math.floor(l.length / 3)); }; // con 6 o más jugadores se ayuda a los dos últimos
const rentaSola = (M, q, p) => {
  if (!q.rs) return q.rent;
  const t = tab(M, q.b);
  if (q.k === 'f' || q.k === 'e') return q.rs[Math.min(cuantas(M, q), q.rs.length) - 1];
  if (q.k === 'n') return q.rs[p?.baja ? 0 : Math.min(q.lv || 0, 4)];
  if (q.k === 's' && q.ab) return q.rs[cuantas(M, q) > 1 ? 1 : 0] * (p?.dado ? p.dado.reduce((a, b) => a + Math.abs(b), 0) : 7);
  if (q.k === 's') return escala(t.ini, q.rs[cuantas(M, q) > 1 ? 1 : 0] * (p?.dado ? p.dado.reduce((a, b) => a + Math.abs(b), 0) : 7));
  if (q.i === 'x0' && p) return Math.max(q.rs[0], q.rs[0] * M.props.filter((x) => x.o === p.id).length * (duenoDe(M, q.b, 'x1')?.o === q.o ? 2 : 1));
  if (!q.h && conMartillo(M)?.id === q.id) return q.rs[1];
  return q.h ? q.rs[q.h] ?? q.rs.at(-1) : grupo(M, q) ? q.g ?? q.rs[0] * 2 : q.rs[0];
};
// Artefactos: M.art[n] = { o: quién lo tiene, q: el héroe con el martillo }. El martillo solo cuenta mientras el héroe siga siendo suyo, completo y sin Poder Recargado propio.
const conMartillo = (M) => { const y = M.art?.[5]; return (y?.q && M.props.find((q) => q.id === y.q && q.o === y.o && !q.s && !q.h)) || null; };
const novato = (M, p, t) => reglaDe(t).primera === 2 && !p.vuelta;
const pieza = (q) => q.i !== undefined && q.hc > 0 && (q.hm || 5) > 1;
// Hasta dónde puede construir quien manda en q: si manda en todo el color, hasta el final. Si de las otras solo tiene una parte, hasta CON_PARTE casas. Si de alguna no tiene nada, 0.
const sinColor = (M) => !!M.casas && M.casas !== 'color';
// En el modo "caer" solo construyes donde está tu ficha.
const estaAhi = (M, p, q) => { if (M.casas !== 'caer' || !q.rs) return true; const t = tab(M, q.b); return p.tab === q.b && !p.jail && !p.sal && (t.cas ? t.cas[p.pos] === q.i && !!p.usa : !p.ubica && p.ult.startsWith(`${t.id}/i${q.i}/`)); };
const topeObra = (M, q) => { const m = q.hm || 5; if (!q.hc) return 0; if (!q.rs || q.li || grupo(M, q)) return m; if (q.i === undefined || !'cdn'.includes(q.k)) return 0; if (sinColor(M)) return Math.min(m, CON_PARTE); const t = tab(M, q.b); return t.cat.every((x, i) => { if (x.col !== q.col || !'cdn'.includes(x.k)) return true; const w = duenoDe(M, t.id, i); return !!w && parte(w, q.o) > 0; }) ? Math.min(m, CON_PARTE) : 0; };
// Con socios, cada propiedad sube un nivel por tiro. Así nadie les gasta todo de golpe.
const conSocios = (q) => Object.keys(partes(q)).length > 1, turnoObra = (M, p) => (M.tiro ? M.tiro.n : 'v' + p.vuelta), esperaObra = (M, q, p) => conSocios(q) && q.ob === turnoObra(M, p);
// Obra entre socios: qué sube en todo el color hasta el nivel h, quiénes tienen que aceptar y cuánto pone cada quien. Lo que nadie ha comprado lo pone quien propone.
const delTodo = (M, b, col) => { const t = tab(M, b), l = t.cat.flatMap((e, i) => (e.col === col && 'cdn'.includes(e.k) ? [duenoDe(M, b, i)] : [])); return l.length && l.every((q) => q?.rs) ? l : null; };
const obraDe = (M, b, col, h, de, i) => {
  const todo = delTodo(M, b, col); if (!todo) return null; const l = todo.filter((q) => q.hc && q.h < h && (i === undefined || q.i === i)), cs = { [de]: 0 }, ce = {}; let tot = 0;
  for (const q of l) { const c = Math.round(pq(M, q, q.hc)) * (h - q.h); tot += c; if (q.e) { ce[q.e] = (ce[q.e] || 0) + c; cs[q.o] ??= 0; continue; } let r = c; for (const [id, x] of Object.entries(partes(q))) { const z = Math.round((c * x) / 100); cs[id] = (cs[id] || 0) + z; r -= z; } cs[de] += r; }
  for (const q of todo) for (const id of Object.keys(q.e ? M.neg?.e.find((e) => e.id === q.e)?.s || { [q.o]: 1 } : partes(q))) if (M.pl.some((w) => w.id === id && !w.out)) cs[id] ??= 0;
  const gr = M.pl.some((w) => w.id in cs && w.ofe.includes('f01')); if (gr) { tot = 0; for (const id in cs) cs[id] = 0; for (const e in ce) delete ce[e]; }
  return { todo, l, cs, ce, tot, gr, gente: Object.keys(cs), firma: todo.map((q) => [q.id, i === undefined || q.i === i ? q.h : '', q.hc, q.mort ? 1 : 0, q.o, q.e || '', JSON.stringify(q.s || 0)].join()).join('|') };
};
const tieneObra = (M, w, c) => w.bal - (M.sub?.p === w.id ? M.sub.c : 0) + (c > 0 ? PO.ayuda(M, w, 'compra', c).t : 0), presoObra = (M, w) => w.jail && w.bal >= 0 && !conExp(M, w) && celda(M, w).b;
const queObra = (q, h) => ((q.hm || 5) === 1 ? 'una mejora' : h > 4 ? 'hotel' : h > 1 ? `${h} casas` : 'una casa'), nomObra = (l) => l.map((q) => q.n).join(', ').replace(/, ([^,]*)$/, ' y $1'), obraViva = (M, r) => { const o = M.pl.some((p) => p.id === r.de && !p.out) && obraDe(M, r.b, r.col, r.h, r.de, r.i); return o && o.firma === r.firma ? o : null; };
// Los colores donde esta persona le puede proponer algo a sus socios.
const propone = (M, p) => M.tab.flatMap((t) => [...new Set(M.props.filter((q) => q.b === t.id && q.rs && 'cdn'.includes(q.k) && parte(q, p.id)).map((q) => q.col))].flatMap((col) => {
  const todo = delTodo(M, t.id, col), l = todo?.filter((q) => q.hc) || []; if (!l.length || (M.casas === 'caer' && !todo.some((q) => M.pl.some((w) => !w.out && parte(q, w.id) && estaAhi(M, w, q))))) return []; const top = Math.min(...l.map((q) => q.hm || 5)), h = Math.min(...l.map((q) => q.h)); if (h >= top) return []; const opsDe = (h, top, i) => [...new Set([h + 1, top])].map((z) => { const o = obraDe(M, t.id, col, z, p.id, i); return { h: z, d: queObra(l[0], z), c: o.cs[p.id], corto: o.cs[p.id] > tieneObra(M, p, o.cs[p.id]) ? 1 : 0, tot: o.tot, gente: o.gente.filter((id) => id !== p.id) }; }).filter((o) => o.gente.length), ops = opsDe(h, top), uno = l.filter((q) => q.h < (q.hm || 5) && (M.casas !== 'caer' || M.pl.some((w) => !w.out && parte(q, w.id) && estaAhi(M, w, q)))).map((q) => ({ i: q.i, n: q.n, ops: opsDe(q.h, q.hm || 5, q.i) })).filter((x) => x.ops.length);
  return ops.length ? [{ b: t.id, col, n: nomObra(l), hip: todo.find((q) => q.mort)?.n || '', ops, uno }] : [];
}));
const verObras = (M, p) => M.obras.flatMap((r) => { const o = obraViva(M, r); return o && o.gente.includes(p.id) ? [{ id: r.id, de: r.de, b: r.b, col: r.col, i: r.i, h: r.h, d: queObra(o.l[0], r.h), n: nomObra(o.l), cs: o.cs, corto: o.cs[p.id] > tieneObra(M, p, o.cs[p.id]) ? 1 : 0, emp: Object.keys(o.ce).length ? 1 : 0, faltan: o.gente.filter((id) => !r.si[id]) }] : []; });
const delColor = (M, q) => (pieza(q) && !q.li && q.i !== undefined ? M.props.filter((x) => x.b === q.b && x.col === q.col && x.o === q.o && pieza(x)) : [q]);
const cede = (M, q, o) => {
  if (q.s) throw Error('Una vaquita no se entrega completa'); delete q.v; delete q.e; q.o = o; if (M.tmp) M.tmp.lote = [q.b, q.i]; M.req = M.req.filter((r) => r.prop !== q.id); M.tratos = M.tratos.filter((t) => !t.doy.concat(t.pido).includes(q.id));
  if (M.sub?.prop === q.id) M.sub = null;
};
// En varias cajas, quien recibe una propiedad hipotecada paga de una vez el 10 % de la hipoteca.
const traspaso = (M, q) => { const r = reglaDe(tab(M, q.b)); return q.mort && r.rec ? R(M, Math.round((pq(M, q, q.price / 2) * r.rec) / 100)) : 0; };
const recibe = (M, q, p) => { const c = traspaso(M, q); if (c) mov(M, p, null, c, 'Traspaso de hipoteca de ' + q.n); };
const da = (p, l, n = 1) => { for (let i = 0; i < n; i++) { const id = saca({ sup: SUPERC, corr: CORRUPCION, bon: BONO }[l]); p[l].push(id); p.most.push(id); } };
const encierra = (M, p, de = '', sitio = '') => {
  if (p.corr.includes('k07')) { const l = vivos(M).filter((x) => x !== p && x.id !== de && !x.jail); if (l.length) { const q = azar(l); usa(p, 'k07'); enseña(M, 'k07'); aviso(M, `${p.n} le echó la culpa a ${q.n}`, { k: 'carta', de: p.id }); return encierra(M, q, de); } }
  cobraSola(M, p); p.jail = 1; p.rul = []; p.atras = 0; p.noches = 0; p.dob = 0; p.cel = de; p.sitio = sitio; p.imp = 0; p.fort = 0; p.sal = 0; p.hecho = 1; p.ubica = 0; if (M.tiro?.p === p.id) { M.tiro.d = 0; if (M.turnos) M.tiro.a = 0; } if (M.auto === p.id) M.auto = '';
  const c = tab(M, p.tab).cas; if (!sitio && c?.includes('C')) p.pos = c.indexOf('C');
  if (de) da(p, 'sup'); else if (M.exp.carcel && !sitio) da(p, 'corr');
  const t = tab(M, p.tab), i = c?.indexOf('C') ?? -1, propio = i >= 0 && reglaDe(t).preso ? nomCas(t, 'C', i) : '';
  aviso(M, `${p.n} va a ${de ? 'la Súper Cárcel' : NOMSITIO[sitio] || propio || 'la cárcel'}`, { k: 'carta', de: p.id });
};
const enseña = (M, id) => { const z = cual(id); muestra(M, { g: 'Parada Libre', k: 'Corrupción', s: 'Súper corrupción', f: 'Todo a la Venta' }[id[0]], { g: '#17803d', k: '#f28c1e', s: '#d6131c', f: '#ffdf2b' }[id[0]], z[1], z[2]); };
const pasoYa = (M, p) => { p.sal = 3; aviso(M, `${p.n} pasó por Salida y va a cobrar`, { k: 'turno', de: p.id }); };
const suelta = (p) => { p.jail = 0; p.noches = 0; p.cel = ''; p.sitio = ''; };
// En el Turista Mexicano, al salir de Detenido regresas a Salida sin cobrar.
const sale = (M, p) => { const z = celda(M, p), l = tab(M, p.tab).cas, va = z.s && !p.cel && l; suelta(p); if (va) { p.pos = 0; p.hecho = 1; aviso(M, `${p.n} regresa a Salida. Esta vez no cobra`, { k: 'turno', de: p.id }); } };
const premio = (M, p, k, x, por) => { if (p.tar === k && tab(M, p.tab).ed === 'm-super') mov(M, null, p, u(M, p, x), por); };
const debe = (M, p, q, c, por) => aviso(M, `${p.n} le va a pagar {$} a ${q.n}: ${por}`, { k: 'cobro', c, de: p.id });
// La próxima renta de quien usó Alza de renta vale doble.
const conAlza = (q, x) => { if (!q.alza) return x; q.alza--; return x * 2; };
const pide = (p, k) => { if (p.rul.length < 5 && !p.jail && !p.quieta) p.rul.push(k); };
const nivel = (q, d) => { if (q.k === 'n') q.lv = Math.max(0, Math.min(4, (q.lv || 0) + d)); };
const llega = (M, p, t, i) => {
  if (t.mesa) return;
  const q = duenoDe(M, t.id, i);
  if (!q) { const e = hoy(M, t, escritura(t, i), i); const c = aComun(t, e.price), r = reglaDe(t);
    if (r.fuerza && typeof i === 'number' && !(M.sub && M.sub.b === t.id && M.sub.i === i) && (p.bal >= c || M.auto === p.id || p.ofe.includes('f02') || p.gratis)) { OPS.comprar(M, p, { i }); return; } // Junior: si está libre, la compras
    if (r.primera && !p.vuelta && !p.gratis) return aviso(M, `${p.n} cayó en ${e.n}. Está libre, pero en la primera vuelta nadie compra`, { k: 'turno', de: p.id });
    if (r.sub && typeof i === 'number' && p.usa && vivos(M).length > 1) p.pend = { b: t.id, i, t: Date.now() };
    return aviso(M, `${p.n} cayó en ${e.n} y puede comprarla por {$}`, { k: 'turno', c, de: p.id }); }
  if (q.i === 'x2' || q.i === 'x3') { // de dos cartas de la caja, el dueño le deja una
    if (q.o === p.id) return; p.hecho = 0; if (tab(M, p.tab).cas) p.usa = 1; return aviso(M, `${jug(M, q.o).n} toma dos cartas de la caja y le deja una a ${p.n}`, { k: 'carta', de: p.id });
  }
  if (q.o === p.id && !q.s) { nivel(q, 1); aviso(M, `${p.n} cayó en su propiedad ${q.n}`, { k: 'turno', de: p.id }); if (M.exp.parada) pide(p, 'parada'); return; }
  if (novato(M, p, t)) return aviso(M, `${p.n} cayó en ${q.n} y no paga: es su primera vuelta`, { k: 'turno', de: p.id });
  if (q.mort) return aviso(M, `${p.n} cayó en ${q.n}, que está hipotecada: no paga`, { k: 'turno', de: p.id });
  if (q.o !== p.id && mudo(M, q)) return aviso(M, `${p.n} cayó en ${q.n} y no paga: ${jug(M, q.o).n} está preso`, { k: 'turno', de: p.id });
  if (M.req.some((r) => r.a === p.id && r.prop === q.id && !r.venta)) return;
  if (M.auto === p.id) return aviso(M, `${p.n} pasó por ${q.n} en el auto y no paga renta`, { k: 'pago', de: p.id });
  if (q.k === 'm') return q.price && aviso(M, `${p.n} cayó en ${q.n}, de ${jug(M, q.o).n}, que cobra lo que marque su torre`, { k: 'turno', de: p.id });
  const extra = p.doble === 'f' ? 2 : p.doble === 's' && cuantas(M, q) < 2 ? 2.5 : 1; p.doble = '';
  const x = conAlza(q.o === p.id ? {} : jug(M, q.o), Math.round(pq(M, q, renta(M, q, p)) * extra)); if (!(x > 0)) return;
  // Si cae quien administra, le cobra el socio que sigue. Si no hay otro socio, le paga al banco lo que falta por vender.
  const cobra = q.o !== p.id ? q.o : Object.entries(q.s).filter(([id]) => id !== p.id).sort((a, b) => b[1] - a[1])[0]?.[0];
  if (!cobra) { const b = Math.round((x * (100 - parte(q, p.id))) / 100); if (b) { mov(M, p, null, b, 'Renta de ' + q.n + ', parte del banco'); if (!p.ofe.includes('f03')) premiaRenta(M, { auto: 1 }, p, 'escudo', b); } return aviso(M, `${p.n} cayó en ${q.n} y le paga {$} al banco por la parte que no es suya`, { k: 'pago', c: b, de: p.id }); }
  if (q.s) { M.req.push({ id: 'r' + M.seq++, de: cobra, a: p.id, c: x, por: 'Renta de ' + q.n, prop: q.id, venta: 0, auto: 1, mio: parte(q, p.id), t: Date.now() }); return aviso(M, `${p.n} va a pagar la renta de ${q.n}, {$}, a sus socios`, { k: 'cobro', c: x, de: p.id }); }
  M.req.push({ id: 'r' + M.seq++, de: q.o, a: p.id, c: x, por: 'Renta de ' + q.n, prop: q.id, venta: 0, auto: 1, t: Date.now() }); debe(M, p, jug(M, q.o), x, 'renta de ' + q.n);
};
const lugar = (p, t, x) => `${t.id}/${x}/${p.vuelta}`;
// --- Casillas que el banco resuelve solo
const NGEMA = ['espacio', 'alma', 'realidad', 'tiempo', 'poder', 'mente'], dado = () => randomInt(6) + 1;
const guardaGema = (M, p, k) => { if (!M.sin) return false; (p.inv[k] ??= { v: 0, c: 0 }).v++; return true; };
const ACCION = {
  oceania: (M, p) => encierra(M, p, '', 'oceania'),
  marias: (M, p, t, r) => { mov(M, p, null, aComun(t, r.sitios.marias.e), 'Islas Marías'); encierra(M, p, '', 'marias'); },
  aduana: (M, p, t, r) => { const n = dado() + dado(), c = aComun(t, r.aduana); if (n > 5 && n < 9) return aviso(M, `En la Aduana le salió ${n} a ${p.n}: pasa gratis`, { k: 'turno', de: p.id }); mov(M, p, null, c, 'Aduana'); aviso(M, `En la Aduana le salió ${n} a ${p.n}: paga {$}`, { k: 'pago', c, de: p.id }); },
  terminal: (M, p, t) => {
    const n = dado(), h = M.term; if (n === 1 || n === 3) return aviso(M, `A ${p.n} le salió ${n} en la terminal: toma Inmunidad de la caja`, { k: 'turno', de: p.id });
    if (n === 4 || n === 6) { if (h) mov(M, null, p, h, 'Bote de multas'); M.term = 0; return aviso(M, h ? `A ${p.n} le salió ${n} en la terminal y se lleva el bote: {$}` : `A ${p.n} le salió ${n} en la terminal, pero el bote está vacío`, { k: 'pago', c: h, de: p.id }); }
    const c = h ? Math.min(h, aComun(t, 50000)) : aComun(t, 10000); mov(M, p, null, c, 'Terminal de aeropuerto', { seco: 1 }); M.term += c; aviso(M, `A ${p.n} le salió ${n} en la terminal y paga {$} al bote`, { k: 'pago', c, de: p.id });
  },
  visa: (M, p, t, r) => { const c = aComun(t, r.visa); mov(M, p, null, c, 'Visa del Consulado', { seco: 1 }); M.term += c; aviso(M, `${p.n} paga {$} por renovar la visa`, { k: 'pago', c, de: p.id }); },
  bang: (M, p) => { const c = M.bang; if (c) mov(M, null, p, c, 'BANG'); M.bang = 0; aviso(M, c ? `${p.n} se lleva lo que había en BANG: {$}` : 'En BANG no había nada', { k: 'pago', c, de: p.id }); },
  portal: (M, p, t, r) => { const c = aComun(t, r.portal); mov(M, p, null, c, 'Portal Interdimensional'); p.pos = 0; p.hecho = 1; aviso(M, `${p.n} se va a Inicio sin cobrar y paga {$}`, { k: 'pago', c, de: p.id }); },
  // Artefactos del Turista Marvel holográfico: se toma del centro o se le quita a quien lo tenga.
  artefacto: (M, p) => {
    const n = dado(), [a, , x] = ARTEFACTOS[n], y = M.art[n], de = y && y.o !== p.id && vivos(M).find((q) => q.id === y.o); if (y?.o !== p.id) M.art[n] = { o: p.id };
    muestra(M, 'Artefactos', '#0a5aa8', `${n}. ${a}`, x); aviso(M, `A ${p.n} le tocó ${a}${de ? ` y se lo quita a ${de.n}` : y ? ', que ya tenía' : ''}`, { k: 'carta', de: p.id });
  },
  // Seis gemas del tablero, según su número en el dado.
  gema: (M, p, t) => {
    const k = NGEMA[dado() - 1], n = gema(k)[1], di = (x) => { muestra(M, 'Gemas del Infinito', gema(k)[4], n, x); aviso(M, `A ${p.n} le salió la ${n}`, { k: 'carta', de: p.id }); };
    if (k === 'espacio') di(guardaGema(M, p, k) ? 'La guardas para salir de la cárcel cuando quieras.' : 'Tómala del tablero: sirve para salir de la Zona Negativa.');
    if (k === 'realidad') di((guardaGema(M, p, k) ? 'También la guardas en la app. ' : '') + 'Quien la tiene puede terminar el juego cuando quiera.');
    if (k === 'alma') { p.gratis++; di('Toma gratis el héroe libre que quieras.'); } if (k === 'poder') { p.obra++; di('Un Poder Recargado gratis para un héroe tuyo, aunque no tengas el color.'); }
    if (k === 'tiempo') { const x = dado(), c = aComun(t, 200) * x; mov(M, null, p, c, 'Gema del Tiempo'); p.pos = 0; p.hecho = 1; di(`Le salió ${x}: cobra 200 por cada punto y sigue desde Inicio.`); }
    if (k === 'mente') { di('Cada rival le da 50.'); for (const q of vivos(M)) if (q !== p) mov(M, q, p, aComun(t, 50), 'Gema de la Mente', { callado: 1 }); }
  },
};
// Le pega algo al último renglón de esa persona: a dónde va su ficha, qué toma de la caja o cómo acabó su pelea.
const pega = (M, p, x, ok = () => 1) => { const l = M.tmp?.lin.findLast((z) => z.de === p.id && ok(z)); if (l) Object.assign(l, x); };
const cae = (M, p) => {
  const t = tab(M, p.tab), c = t.cas?.[p.pos]; p.imp = 0; delete p.vs; if (c === undefined) return;
  const i = typeof c === 'number' ? c : M.exp.venta ? EXTRA.find((e) => e[3] === c)?.[0] : undefined; p.ult = lugar(p, t, p.pos);
  if (typeof c !== 'number') aviso(M, `${p.n} cayó en ${nomCas(t, c, p.pos)}`, { k: 'turno', de: p.id }); const aqui = M.tmp?.lin.at(-1);
  const r = reglaDe(t), ac = r.pos?.[p.pos];
  if ('NC'.includes(c) && novato(M, p, t)) { p.hecho = 1; return aviso(M, 'En la primera vuelta esta casilla no hace nada', { k: 'turno', de: p.id }); }
  if (c === 'C' && r.preso) return encierra(M, p);
  if (ac && !(ac === 'marias' && M.exp.carcel)) return ACCION[ac](M, p, t, r);
  if (c === 'F') premio(M, p, 'ahorra', 50, 'Recompensa Súper ahorrador');
  if (typeof c === 'number' && r.estrellas && !M.fort.includes(t.id + '/' + c)) { M.fort.push(t.id + '/' + c); p.fort = 1; aviso(M, `${p.n} encontró una carta de Fortuna`, { k: 'carta', de: p.id }); pega(M, p, { cf: { k: 'carta', n: 'Fortuna', c: '#f59a23' } }); }
  if ('IL'.includes(c) && !(i !== undefined && duenoDe(M, t.id, i))) p.imp = 1;
  if (c === 'G' && i !== undefined) llega(M, p, t, i);
  if (c === 'G') return M.exp.carcel && !p.quieta ? (p.hecho = 1, pide(p, 'escape')) : encierra(M, p);
  if (c === 'P' && M.exp.parada) return gordo(M, p);
  if (c === 'S' && M.tmp) M.tmp.salio = p.id;
  if ('FASCIL'.includes(c)) casillaRuleta(M, p, c);
  { const f = !p.hecho && fisicaDe(t, p.pos); const q = i !== undefined && duenoDe(M, t.id, i); if (f && aqui && !(q && q.o !== p.id)) { aqui.cf = f; p.usa = 1; } }
  if (i !== undefined) llega(M, p, t, i);
};
// La ruleta sale sola al caer. Con las dos expansiones, el azar decide cuál toca.
const casillaRuleta = (M, p, c) => {
  if ('SCIL'.includes(c)) { if (M.exp.venta) pide(p, 'venta'); return M.exp.venta; }
  const l = []; if (M.exp.parada) l.push('parada'); if (M.exp.carcel) l.push(c === 'F' ? 'escape' : 'robo'); if (!l.length) return false; p.hecho = 1; pide(p, azar(l)); return true;
};
export const anda = (M, p, k) => {
  const c = tab(M, p.tab).cas, dice = (x) => pega(M, p, { fi: x }, (z) => / (avanza|retrocede) \d+$/.test(z.m)); if (!k) return; if (!c) return dice({ n: k });
  const q0 = p.pos, q = p.pos + k, pasa = (k > 0 && q >= c.length) || (k < 0 && q === 0); p.hecho = 0; p.imp = 0; p.fort = 0; p.pos = ((q % c.length) + c.length) % c.length;
  { const s = pasa && k > 0 ? c.length - q0 : k; dice({ n: s, t: p.tab, i: pasa ? 0 : p.pos, ...(pasa ? { s: k - s } : {}) }); } // si pasa por Salida, ahí se detiene hasta cobrar
  const ce = c.indexOf('C'); if (M.exp.carcel && k > 0 && q - k < ce && q > ce) da(p, 'corr');
  // Pasar de frente o caer en Salida siempre cuenta, aunque antes la hayas cruzado de reversa. Al cobrarla primero elige tablero.
  if (pasa) { p.sal = p.pos === 0 && reglaDe(tab(M, p.tab)).exacta ? 2 : 1; // 2 = cayó justo y su caja paga doble
    aviso(M, `${p.n} pasó por Salida y va a cobrar`, { k: 'turno', de: p.id }); } else { if (q < 0) aviso(M, `${p.n} cruzó Salida de reversa. Cobra cuando pase de frente`, { k: 'turno', de: p.id }); cae(M, p); }
};
// Si algo te saca de tu lugar con una Salida pendiente, el banco te la paga en ese momento.
const cobraSola = (M, p) => { if (!p.sal) return; const t = tab(M, p.tab), c = sueldo(M, p, t) * (p.sal === 2 ? reglaDe(t).exacta || 1 : 1); p.sal = 0; p.scob = M.tiro?.n || 0; M.pases = M.pases.filter((x) => x !== p.id); mov(M, null, p, c, 'Salida de ' + t.n); alCobrar(M, p); p.vuelta++; PO.alSalir(M, p, 1); aviso(M, `${p.n} cobró su Salida: {$}`, { k: 'pago', c, de: p.id }); };
const tomaPozo = (M, p, por) => { const g = M.pozo; if (g > 0) { mov(M, null, p, g, por); M.pozo = 0; } return g; };
const gordo = (M, p) => {
  const g = tomaPozo(M, p, 'Gran Premio de Parada Libre'); M.auto = p.id; p.hecho = 1;
  aviso(M, `${p.n} se llevó el Gran Premio de {$} y el auto`, { k: 'pago', c: g, de: p.id }); da(p, 'bon'); pide(p, 'parada');
};
// Los premios bajan cada vez que salen en esta mesa: a la mitad, a un tercio, a un cuarto...
// El tamaño de cada pedazo es su probabilidad. Ninguno vale cero: todo puede tocar. El dado de compra encoge los malos de la tienda a la quinta parte, y Luz verde los de pagar en Parada Libre.
const pesos = (M, k, p) => RUEDAS[k].s.map((x) => ((k === 'venta' && 'nq'.includes(x[1]) && p?.ofe.includes('f04')) || (k === 'parada' && x[1] === 'p' && p?.bon.includes('g05')) ? x[4] / 5 : x[4]));
const compraOferta = (M, p, rar) => {
  const l = OFERTAS.filter((o) => o[4] === rar && !vivos(M).some((q) => q.ofe.includes(o[0]))); if (!l.length) return aviso(M, 'Ya no quedan cartas de esa rareza', { k: 'carta', de: p.id });
  const o = azar(l), dueño = con(M, 'f07', p), c = p.ofe.includes('f07') ? 0 : u(M, p, o[6]); enseña(M, o[0]);
  if (c > p.bal && !p.ofe.includes('f03')) return aviso(M, `A ${p.n} no le alcanza para ${o[1]}: cuesta {$}`, { k: 'compra', c, de: p.id });
  if (c) mov(M, p, dueño, c, 'Tienda: ' + o[1]); aviso(M, `${p.n} compró ${o[1]}${c ? ' por {$}' : ' gratis'}`, { k: 'compra', c, de: p.id });
  if (p.ofe.length > 2) { const v = p.ofe.shift(); aviso(M, `${p.n} ya tenía 3 y perdió ${cual(v)[1]}`, { k: 'carta', de: p.id }); } p.ofe.push(o[0]);
};
const premioLoteria = (M, p, [n, e], c) => {
  const f = n.split(':')[0]; let m = 'y no se llevó nada';
  if (e === 'm') { mov(M, null, p, c, 'Lotería: ' + f); m = 'y se llevó {$}'; } if (e === 'b') { const y = Math.min(c, Math.max(0, p.bal)); if (y) mov(M, p, null, y, 'Lotería: ' + f, { seco: 1 }); M.bote += c; m = 'y le toca poner {$} para el bote'; }
  if (e === 'h') { p.obra++; m = 'y ganó una casa gratis'; } if (e === 'g') { p.gratis++; m = 'y ganó la propiedad libre que quiera, gratis'; } if (e === 'c') { c = M.bote; mov(M, null, p, c, 'Lotería: el bote'); M.bote = BOTE * 100; m = '¡y se llevó el bote de {$}!'; }
  aviso(M, `¡${f}! ${p.n} jugó a la Lotería ${m}`, { k: e === 'n' || e === 'b' ? 'crisis' : 'auge', c, de: p.id });
};
const gira = (M, p, k) => {
  const S = RUEDAS[k].s, w = pesos(M, k, p);
  const i = pesa(w), nota = k === 'parada' && usa(p, 'g05') ? 'con Luz verde ' : ''; if (nota) enseña(M, 'g05');
  const [, e, x] = S[i], verde = e === 'j' && !M.pozo && usa(p, 'g04'); if (verde) enseña(M, 'g04');
  M.tmp.rueda = { k, i, w: w.map((z) => Math.round(z * 100) / 100) }; let c = k === 'loteria' ? x * 100 : 'pm'.includes(e) ? u(M, p, x) : 0, m = '';
  if (e === 'p') { mov(M, p, null, c, 'Ruleta: paga al pozo'); m = 'paga {$} al pozo'; } if (e === 'm' && k === 'premio') { mov(M, null, p, c, 'Ruleta de premios'); m = 'gana {$}'; } else if (e === 'm' && k !== 'loteria') { mov(M, null, p, c, 'Ruleta de robo'); m = 'le roba {$} al banco'; }
  if (e === 'r') { if (p.pow) { c = u(M, p, 50); mov(M, null, p, c, 'Ruleta de premios'); m = 'ya tenía su poder listo y gana {$}'; } else { p.pow = 1; m = 'recarga su poder'; } }
  if (k === 'loteria') return premioLoteria(M, p, S[i], c);
  if (e === 'j') { c = tomaPozo(M, p, 'Ruleta: todo el pozo'); m = c ? 'se lleva todo el pozo, {$}' : 'el pozo está vacío'; if (verde) { M.auto = p.id; m += ', pero se lleva el auto'; } }
  if (e === 'h') { p.obra++; m = 'gana una casa gratis'; } if (e === 'l') { p.compra++; m = 'puede comprar la propiedad libre que quiera'; } if (e === 'a') { M.auto = p.id; m = 'se lleva el auto'; }
  if (e === 'k') { da(p, 'corr', x); m = `escapa con ${x} ${x > 1 ? 'cartas' : 'carta'} de corrupción`; } if (e === 'z') { da(p, 'sup'); m = 'escapa con una súper corrupta'; } if (e === 'x') m = 'lo atrapa la policía';
  if (e === 'o') m = 'la tienda le vende una carta ' + { 8: 'común', 4: 'rara', 2: 'épica', 1: 'legendaria' }[x]; if (e === 'n') m = 'la tienda está cerrada';
  if (e === 'q') { const v = p.ofe.length ? p.ofe.splice(randomInt(p.ofe.length), 1)[0] : ''; m = v ? `pierde ${cual(v)[1]}` : 'no tenía cartas que perder'; }
  if (e === 't') { const q = azar(vivos(M).filter((z) => z !== p && z.ofe.length).concat(null).slice(0, Math.max(1, vivos(M).filter((z) => z !== p && z.ofe.length).length))); if (q) { const v = q.ofe.splice(randomInt(q.ofe.length), 1)[0]; if (p.ofe.length > 2) p.ofe.shift(); p.ofe.push(v); m = `le quita ${cual(v)[1]} a ${q.n}`; } else m = 'nadie tenía cartas que quitar'; }
  aviso(M, `${p.n} giró: ${nota}${m}`, { k: 'carta', c, de: p.id });
  if (e === 'o') compraOferta(M, p, x); if (k === 'parada') da(p, 'bon'); if (e === 'x') encierra(M, p);
};
const victoria = (M) => {
  if (!M.exp.venta || M.fin) return;
  for (const p of vivos(M)) {
    if (p.vuelta < VUELTAS) continue;
    const m = M.props.filter((q) => q.o === p.id), f = (k) => m.filter((q) => q.k === k).length, cara = (q) => tab(M, q.b).cat.every((e) => !'cd'.includes(e.k) || e.price <= q.price);
    const si = { f14: m.length >= 8, f15: M.tmp?.triple, f16: M.tmp?.salio === p.id, f17: new Set(m.filter((q) => grupo(M, q)).map((q) => q.b + q.col)).size >= 2, f18: f('f') && f('e') && f('s') && m.some((q) => q.i === 'x0' || q.i === 'x1'), f19: f('f') >= 4, f20: m.some((q) => 'cd'.includes(q.k) && q.hc > 0 && q.h >= (q.hm || 5) && cara(q)) };
    const g = p.ofe.find((id) => si[id]);
    if (g) { M.fin = Date.now(); M.gano = p.id; enseña(M, g); return aviso(M, `${p.n} ganó la partida con ${cual(g)[1]}`, { k: 'carta', de: p.id }); }
  }
};
// Lo que nadie compró sale a subasta solo, una por una, en las cajas que lo mandan. Se le dan 15 segundos a quien cayó, o hasta que vuelva a tirar.
const abreCola = (M, p) => {
  for (const q of vivos(M)) if (q.pend && (q === p || (abierto(M) !== q.id && Date.now() - q.pend.t > 15000))) { M.cola.push({ b: q.pend.b, i: q.pend.i }); q.pend = null; }
  while (!M.sub && M.cola.length && !enReto(M)) { const { b, i } = M.cola.shift(), t = tab(M, b); if (duenoDe(M, b, i)) continue; const e = escritura(t, i); M.sub = remate(M, t, e, { i, fin: Date.now() + 20000 }); aviso(M, `Nadie compró ${e.n}: sale a subasta`, { k: 'subasta' }); }
};
const remate = (M, t, e, x) => { const r = reglaDe(t).sub, base = escala(t.ini, 10); return { id: 'u' + M.seq++, b: t.id, i: null, prop: '', n: e.n, col: e.col, price: e.price, mort: 0, de: '', c: 0, p: '', min: aComun(t, r ? r[0] : base), paso: aComun(t, r ? r[1] : base), ...x }; };
const cierra = (M) => {
  const s = M.sub; if (!s || Date.now() < s.fin) return;
  M.sub = null; if (s.of) { const y = Object.entries(s.of).sort((a, b) => b[1] - a[1]).find(([id, c]) => vivos(M).some((z) => z.id === id && z.bal >= c)); if (y) [s.p, s.c] = y; }
  const w = vivos(M).find((x) => x.id === s.p), g = w && (!s.mul || w.bal >= s.c) ? w : null; if (s.emp) return NE.vendida(M, s, g); if (!g && s.mul) { const z = vivos(M).find((x) => x.id === s.de), c = z && multa(M, z, s.mul); return z && aviso(M, `Nadie quiso ${s.n}. ${z.n} se la queda y paga {$}`, { k: 'pago', c, de: z.id }); }
  if (!g) return aviso(M, s.cob ? `Nadie quiso ${s.n}. Su dueño se la queda por ahora` : `Nadie quiso ${s.n}. Sigue disponible`, { k: 'subasta' });
  const q = s.prop ? M.props.find((x) => x.id === s.prop) : null, d = q && vivos(M).find((x) => x.id === q.o);
  if (g.bal < s.c || (s.prop && !d) || (!s.prop && duenoDe(M, s.b, s.i))) return aviso(M, `Se anuló la subasta de ${s.n}`);
  if (s.pct) {
    const z = vivos(M).find((x) => x.id === s.de); if (!z || parte(q, z.id) < s.pct) return aviso(M, `Se anuló la subasta de ${s.n}`);
    mov(M, g, z, s.c, 'Subasta de ' + s.n, { de: s.ok?.[g.id] || mejorDe(M, g, s.c) }); const l = { ...partes(q) }; l[z.id] -= s.pct; l[g.id] = (l[g.id] || 0) + s.pct; q.s = l; arregla(M, q); return aviso(M, `${g.n} ganó la subasta de ${s.n} por {$}`, { k: 'compra', c: s.c, de: g.id });
  }
  mov(M, g, d, s.c, 'Subasta de ' + s.n, { de: s.ok?.[g.id] || mejorDe(M, g, s.c) });
  if (q) { JU.trato(g, valor(M, q) - s.c, `Ganó la subasta de ${s.n}`); JU.trato(d, s.c - valor(M, q), `Vendió ${s.n} en subasta`); cede(M, q, g.id); recibe(M, q, g); if (s.cob) NE.cobrado(M, d, s.c); } else { alta(M, g, s.b, s.i); { const w = M.props.at(-1); w.pf = Math.min(1, s.c / Math.max(1, valor(M, w))); } JU.trato(g, valor(M, M.props.at(-1)) - s.c, `Ganó la subasta de ${s.n}`); }
  aviso(M, `${g.n} ganó la subasta de ${s.n} por {$}`, { k: 'compra', c: s.c, de: g.id });
};
const alta = (M, p, b, i) => { const e = escritura(tab(M, b), i); M.ultima = { b, i, o: p.id }; if (M.tmp) M.tmp.lote = [b, i]; M.vend = (M.vend || 0) + 1; M.props.push({ id: 'q' + M.seq++, i, b, n: e.n, col: e.col, k: e.k, price: e.price, rent: e.rs[0], rs: [...e.rs], hc: e.hc, h: 0, mort: 0, o: p.id, ...Object.fromEntries(['hm', 'g', 'ab', 'li', 'x', 'xp'].filter((k) => e[k]).map((k) => [k, e[k]])) }); if (e.k === 'n') { const g = M.props.filter((q) => q.b === b && q.col === e.col && q.k === 'n'), t = tab(M, b); if (g.length === t.cat.filter((x) => x.col === e.col).length) g.forEach((q) => nivel(q, new Set(g.map((x) => x.o)).size > 1 ? 1 : 2)); } };
// Una parte de una propiedad dentro de un intercambio. La ven y la deciden solo las dos personas.
const parteTrato = (M, d, id, n) => { const w = M.props.find((x) => x.id === id) || no('Esa propiedad ya no existe'), x = pctOk(n); if (typeof w.i !== 'number') no(`${w.n} se cambia completa`); if (w.e) no(`${w.n} es de una empresa`); if (M.sub?.prop === w.id) no(`${w.n} se está subastando`); if (x > parte(w, d.id)) no(`${d.n} no tiene ${x} % de ${w.n}`); return w; };
const pasaParte = (M, w, a, b, n) => { const s = { ...partes(w) }; s[a.id] -= n; s[b.id] = (s[b.id] || 0) + n; w.s = s; arregla(M, w, [a.id, b.id]); if (!w.s) recibe(M, w, b); M.tratos = M.tratos.filter((t) => !t.doy.concat(t.pido).includes(w.id)); if (M.vaca?.id === w.id && !disponible(w)) M.vaca = null; };
const saleDe = (M, f, q, k) => { const u = M.uni ? 100 : 1, baja = (x) => Math.floor(x / u) * u, v = f[4] ? Math.floor(vale(M, f[0], q) * k) : k === 1 ? Math.round(vale(M, f[0], q) / u) * u : baja(vale(M, f[0], q) * k), m = f[4] ? sacas(M.inicio, v) : v; return { v, m, c: f[4] ? baja((m * (100 - COMISION)) / 100) : v }; };
const alPeso = (M, c) => (M.uni ? Math.max(100, peso(c)) : c); // lo que cuesta algo nunca baja de un peso
const libre = (M, t, i) => { if (!lista(M, t).includes(i)) no('Esa propiedad no está en este tablero'); const q = duenoDe(M, t.id, i); if (q) no(`${q.n} ya es de ${jug(M, q.o).n}`); return escritura(t, i); };
const enCasilla = (M, p, cs) => { const t = tab(M, p.tab); if (t.cas && p.usa === 2) no('Ya terminaste tu turno'); if (t.cas && p.usa) { if (!cs.includes(String(t.cas[p.pos]))) no(`Tu ficha no está en ${cs.map((c) => { const i = t.cas.indexOf(c); return i < 0 ? CASILLA[c] : nomCas(t, c, i); }).join(' o ')}`); if (p.hecho) no('Ya jugaste esta casilla'); p.hecho = 1; } };
const admin = (M, p) => { if (M.pl[0] !== p) no('Solo el administrador de la mesa puede corregir'); };
// En los tableros con mapa solo se compra donde está la ficha, salvo que una carta o la ruleta lo permita.
const permitida = (M, p, t, i) => { if (!t.cas || p.compra || p.gratis) return; if (p.usa === 2) no('Ya terminaste tu turno'); if (!p.usa) no('Primero tira los dados: solo compras donde está tu ficha'); const c = t.cas[p.pos], x = typeof i === 'number' ? i : EXTRA.find((e) => e[0] === i)?.[3]; if (c !== x) no('Solo puedes comprar la casilla donde está tu ficha'); };
const suelto = (M, q) => { if (grupo(M, q)) no(`No se puede: ${q.n} es de un color completo`); return q; };
const va = (M, p, i) => { const l = tab(M, p.tab).cas; if (p.jail) no('Estás en la cárcel'); if (p.sal) no('Primero cobra tu Salida'); if (!l) return; if (!Number.isInteger(i) || !(i in l) || i === p.pos) no('Elige otra casilla'); p.usa = 1; p.atras = 0; anda(M, p, (i - p.pos + l.length) % l.length); };
const sigueLibre = (M, p, ok) => { const t = tab(M, p.tab), l = t.cas; if (!l) return -1; for (let z = 1; z < l.length; z++) { const i = l[(p.pos + z) % l.length]; if (typeof i === 'number' && ok(t.cat[i], i)) return (p.pos + z) % l.length; } return -1; };
const compraMitad = (M, p, q) => { mov(M, p, jug(M, q.o), alcanza(M, p, pq(M, q, q.price / 2)), 'Compra forzada de ' + q.n); cede(M, q, p.id); };
const rival = (M, p, id) => { const q = jug(M, id); return q === p ? no('Elige a un rival') : q; };
// Antes de vender, cambiar o hipotecar una propiedad hay que vender lo construido en ella.
const conObra = (M, q) => (q.h ? q : null);
const entera = (M, q) => { if (q.e) no(`${q.n} es de una empresa`); if (M.sub?.prop === q.id) no(`${q.n} se está subastando`); if (q.s) no(`${q.n} está en vaquita: solo se venden partes`); return q; };
// Si te quitan una propiedad con casas, el banco te regresa completo lo que costaron.
const tumba = (M, q) => { let n = 0; for (const x of [q]) { if (!x.h) continue; const c = Math.round(pq(M, x, x.hc) * Math.max(0, x.h - (x.gr || 0) - (x.gz || 0))); x.h = 0; delete x.gr; delete x.gz; if (c) { n++; ingresa(M, x, c, 'Casas de ' + x.n); } } return n; };
const prestable = (M, q) => { entera(M, q); const x = q.h ? q : conObra(M, q); if (x) no(`Vende primero las construcciones de ${x.n}`); return q; };
const quita = (M, w) => { M.props = M.props.filter((r) => r !== w); M.req = M.req.filter((r) => r.prop !== w.id); M.tratos = M.tratos.filter((r) => !r.doy.concat(r.pido).includes(w.id)); if (M.sub?.prop === w.id) M.sub = null; if (M.vaca?.id === w.id) M.vaca = null; };

const extraCarta = (M, p, c, por) => { if (c > 0) mov(M, null, p, Math.round(SAL * c), por); if (c < 0) mov(M, p, null, Math.round(-SAL * c), por); };
const aplicarCarta = (M, p, id, op) => {
  const c = carta(M, id), k = c[3], x = Math.round(SAL * c[4]), por = 'Carta: ' + c[1];
  if (k === 'm' && Array.isArray(c[6])) mov(M, null, p, aComun(tab(M, id.split('/')[0]), c[6][p.est]), por); // paga más con más estrellas
  else if (k === 'm') x < 0 ? mov(M, p, null, -x, por) : mov(M, null, p, x, por);
  if (k === 'p') { const z = Math.round((Math.max(0, p.bal) * Math.abs(c[4])) / 100); if (z) c[4] < 0 ? mov(M, p, null, z, por) : mov(M, null, p, z, por); }
  if (k === 'e') for (const q of vivos(M)) if (q !== p) x < 0 ? mov(M, p, q, -x, por) : mov(M, q, p, x, por);
  if (k === 'r') { const r = vivos(M).reduce((a, b) => (b.bal > a.bal ? b : a)); if (r !== p) mov(M, r, p, x, por); }
  if (k === 'k') { const m = M.props.filter((q) => q.o === p.id), z = Math.round(SAL * (m.reduce((a, q) => a + (q.h < 5 ? q.h : 0), 0) * c[4] + m.filter((q) => q.h > 4).length * c[5])); if (z) mov(M, p, null, z, por); }
  if (k === 'X') efecto(M, p, [id, c[1], c[2], c[4], 8, c[5]], c[6], op);
  const du = k === 'v' && c[6] === 'd' ? duenoDe(M, id.split('/')[0], tab(M, id.split('/')[0]).cas[c[4]]) : null;
  if (du && du.o !== p.id) mov(M, jug(M, du.o), p, Math.round(SAL * c[5]), por); else if ('vje'.includes(k)) extraCarta(M, p, c[5], por);
  if (k === 'h') p.held.push(id); else devuelve(M, id);
  if (k === 'j') encierra(M, p);
  if (k === 'n') anda(M, p, c[4]);
  if (k === 'q') { const t = tab(M, p.tab), l = t.cas; if (l) { let z = 1; while (z < l.length && t.cat[l[(p.pos + z) % l.length]]?.k !== c[4]) z++; if (z < l.length) { p.doble = c[4]; anda(M, p, z); } } }
  if (k === 'v') { p.atras = 0; const l = tab(M, p.tab).cas; if (l && tab(M, p.tab).id === id.split('/')[0]) anda(M, p, (c[4] - p.pos + l.length) % l.length || l.length); }
  if (id === 'b21') { const t = tab(M, p.tab), d = tab(M, op.tab); p.tab = d.id; p.pos = d.cas ? p.pos % d.cas.length : 0; if (d.id !== t.id) aviso(M, `${p.n} viajó a ${d.n}`, { k: 'turno', de: p.id, ...viaje(t, d) }); }
  if (id === 'b22') encierra(M, p);
  if (id === 'b23' && !p.jail) { if (M.tmp) M.tmp.otra = 1; if (M.tiro?.p === p.id) M.tiro.d = 1; }
  const tn = c[6] === 'opcion' ? null : /pierdes? (?:tu (?:siguiente|próximo)|(un|dos|tres)) turnos?/i.exec(String(c[2])); if (tn) pierdeT(M, p, { dos: 2, tres: 3 }[tn[1]?.toLowerCase()] || 1);
};
const gasta = (M, p, id) => { if (!p.held.includes(id)) no('No tienes esa carta'); p.held = p.held.filter((i) => i !== id); devuelve(M, id); };
const visto = (o, c) => (o.vi !== undefined && !(Math.abs(o.vi - c) < 100) ? no('El precio acaba de cambiar. Revísalo y vuelve a tocar') : c);
const conAy = (p, a) => ({ ...p, bal: p.bal + a.t }); // lo que tendrá con la ayuda de su poder

const sinSocios = (q) => (q.s ? no(`${q.n} está en vaquita`) : q);
// Efecto de una carta que pide escoger algo. Sirve para las cartas de expansión y para las de cada edición.
const efecto = (M, p, z, x, o) => {
    const [id, n, , pid, , e] = z, propia = bolsa[id[0]] && !id.includes('/');
    const u = (M, p, x) => { const d = id.includes('/'), b = tab(M, d ? id.split('/')[0] : p.tab); return aComun(b, d ? escala(b.ini, x) : parejo(b, x)); };
    const t = tab(M, p.tab), otros = vivos(M).filter((q) => q !== p), ajena = (i) => prestable(M, M.props.find((q) => q.id === i && q.o !== p.id) || no('Elige una propiedad de un rival'));
    const q = pid === 'rival' || (pid === 'rivalo' && o.a) ? rival(M, p, o.a) : null, suya = ['trueque', 'suya'].includes(pid) ? ajena(o.suya) : null, mio = pid === 'mia' ? sinSocios(mia(M, p, o.mia)) : ['trueque', 'mialibre'].includes(pid) ? prestable(M, mia(M, p, o.mia)) : null;
    if (['libre', 'mialibre'].includes(pid)) { libre(M, t, o.libre); if (M.sub && M.sub.b === t.id && M.sub.i === o.libre) no('Se está subastando'); }
    if (propia) { usa(p, id); enseña(M, id); } aviso(M, `${p.n} jugó ${n}${q ? ' contra ' + q.n : ''}`, { k: 'carta', de: p.id });
    const freno = ['g07', 'g13'].includes(id) && otros.find((v) => v.bon.includes('g06')); if (freno) { usa(freno, 'g06'); enseña(M, 'g06'); return aviso(M, `${freno.n} la anuló con ¡Frena!`, { k: 'carta', de: p.id }); }
    const v = propia && 'ks'.includes(id[0]) && (q || (suya && jug(M, suya.o)));
    if (v && id[0] === 'k' && !v.jail && usa(v, 'k04')) { enseña(M, 'k04'); aviso(M, `${v.n} la anuló con Arresto ciudadano`, { k: 'carta', de: p.id }); if (!p.jail) encierra(M, p, v.id); return; }
    if (v && usa(v, 's10')) { enseña(M, 's10'); return aviso(M, `${v.n} la anuló con Obstrucción`, { k: 'carta', de: p.id }); }
    const toma = (i) => { const w = escritura(t, i); alta(M, p, t.id, i); aviso(M, `${p.n} se quedó ${w.n}`, { k: 'compra', de: p.id }); return w; };
    const roba = (w) => { const de = jug(M, w.o); cede(M, w, p.id); aviso(M, `${p.n} le quitó ${w.n} a ${de.n}`, { k: 'compra', de: p.id }); };
    const mapa = t.cas, salta = (i) => { if (p.jail) no('Estás en la cárcel'); if (!mapa || !Number.isInteger(i) || !(i in mapa) || i === p.pos) no('Elige otra casilla'); p.pos = i; p.usa = 1; p.hecho = 0; p.atras = 0; cae(M, p); };
    const mias = () => M.props.filter((w) => w.o === p.id && w.b === t.id && !w.s && !w.e);
    const E = {
      dale: () => mov(M, p, q, alcanza(M, p, u(M, p, x)), n), quita: () => mov(M, q, p, u(M, p, x), n), bono: () => { mov(M, null, p, u(M, p, x), n); mov(M, null, q, u(M, p, x), n); },
      viaje: () => { if (!mapa) return aviso(M, `${p.n} viaja a la propiedad que quiera`, { k: 'turno', de: p.id }); if (typeof mapa[o.pos] !== 'number') no('Elige una propiedad'); salta(o.pos); },
      porprop: () => { const g = u(M, p, x) * mias().length; if (g) mov(M, p, null, g, n); }, todos: () => { for (const w of vivos(M)) { const g = u(M, p, Math.abs(x)); x < 0 ? mov(M, w, null, g, n) : mov(M, null, w, g, n); } },
      libres: () => { const i = mapa?.indexOf('P') ?? -1; for (const w of vivos(M)) if (!w.jail && w.tab === t.id && i >= 0) { cobraSola(M, w); w.pos = i; w.usa = 1; w.hecho = 1; } aviso(M, 'Todos van a Parada Libre', { k: 'turno', de: p.id }); }, baja: () => { p.baja += x; }, carcel: () => { if (q.jail) no(`${q.n} ya está en la cárcel`); encierra(M, q); },
      casino: () => { const a = randomInt(12) + 1, b = randomInt(12) + 1, g = a >= b ? p : q; mov(M, null, g, u(M, p, x), n); aviso(M, `${p.n} sacó ${a} y ${q.n} sacó ${b}: ${g.n} gana {$}`, { k: 'pago', c: u(M, p, x), de: p.id }); },
      nivel: () => {
        const l = M.props.filter((w) => w.b === t.id && w.k === 'n'), w = l.find((r) => r.id === o.cual) || (l.length ? no('Elige una propiedad') : null); if (!w) return aviso(M, 'Nadie tiene propiedades: la carta no hace nada', { k: 'carta', de: p.id });
        if (x[1] && w.o !== p.id && M.props.some((r) => r.o === p.id && r.b === t.id && r.k === 'n')) no('Elige una propiedad tuya');
        const lado = (r) => (r.i < 5 ? 0 : r.i < 11 ? 1 : r.i < 17 ? 2 : 3), k = x[0], g = k[0] === 'c' ? l.filter((r) => r.col === w.col) : k[0] === 'l' ? l.filter((r) => lado(r) === lado(w)) : [w];
        if (k === 'v') { nivel(w, 1); l.filter((r) => Math.abs(r.i - w.i) === 1 || Math.abs(r.i - w.i) === t.cat.length - 1).forEach((r) => nivel(r, -1)); } else if (k === 'max') w.lv = 4; else if (k === 'min') w.lv = 0; else g.forEach((r) => nivel(r, k[1] === '+' ? 1 : -1));
        aviso(M, `Cambió el nivel de renta de ${k[0] === 'c' || k[0] === 'l' ? g.map((r) => r.n).join(', ') : w.n}`, { k: 'compra', de: p.id });
      },
      gratis: () => {
        const i = Number(o.libre), w = t.cat[i]; if (!w || !(x.i === undefined ? x.c.includes(w.col) : x.i === i)) no('Elige una de las que dice la carta'); const d = duenoDe(M, t.id, i);
        if (mapa) { const k = mapa.indexOf(i); if (k < p.pos) pasoYa(M, p); p.pos = k; p.usa = 1; p.hecho = 1; p.ult = lugar(p, t, k); } if (!d) toma(i); else llega(M, p, t, i);
      },
      pasos: () => { const k = Number(o.pasos); if (!Number.isInteger(k) || k < (x === 1 ? 0 : 1) || k > x) no('Elige cuántas casillas'); if (k) return anda(M, p, k); const l = M.mz[id.slice(0, id.lastIndexOf('/'))]; if (!l?.length) no('No quedan cartas'); p.carta = l.shift(); salio(M, p); },
      bloque: () => {
        const w = o.suya ? ajena(o.suya) : null, i = w ? w.i : o.libre, d = w ? w.o : null; if (!w) libre(M, t, i); const s = t.cat[i]; if (!s || (w && w.b !== t.id) || !'cd'.includes(s.k) || !t.cat.every((r, k) => k === i || r.col !== s.col || !'cd'.includes(r.k) || duenoDe(M, t.id, k)?.o === p.id)) no('Esa propiedad no completa un color tuyo');
        if (w) { mov(M, p, jug(M, d), alcanza(M, p, Math.round(pq(M, w, renta(M, w, p)))), n); roba(w); } else { mov(M, p, null, alcanza(M, p, Math.max(1, Math.round(aComun(t, s.price - x)))), n); toma(i); }
      },
      devuelve: () => { const w = mias().at(-1); if (!w) return; quita(M, w); mov(M, null, p, Math.round(valor(M, w) / 2), n); aviso(M, `${p.n} devolvió ${w.n} al banco`, { k: 'compra', de: p.id }); },
      autopista: () => { const w = mias().sort((a, b) => b.price - a.price)[0]; if (!w) return; quita(M, w); mov(M, null, p, Math.round(pq(M, w, w.rs?.[0] || 0) + pq(M, w, w.h * w.hc) / 2), n); aviso(M, `${p.n} perdió ${w.n}`, { k: 'compra', de: p.id }); if (!M.sub && !enReto(M) && w.i !== undefined) { p.compra++; OPS.subasta(M, p, { i: w.i }); p.compra--; } },
      aero: () => { const i = mapa ? sigueLibre(M, p, (w, k) => w.k === 'f' && !duenoDe(M, t.id, k)) : -1; if (i < 0) return aviso(M, 'No hay aerolíneas libres', { k: 'carta', de: p.id }); const w = t.cat[mapa[i]]; mov(M, p, null, alcanza(M, p, Math.round(aComun(t, w.price + x))), n); toma(mapa[i]); },
      limpia0: () => { if (p.bal > 0) mov(M, p, null, p.bal, n); for (const w of otros) mov(M, w, p, u(M, p, x), n); },
      alquiler: () => { const w = mias().sort((a, b) => b.price - a.price)[0]; if (w) mov(M, null, p, Math.round(pq(M, w, renta(M, w))), n); },
      opcion: () => { if (o.si) mov(M, p, null, alcanza(M, p, u(M, p, x)), n); else pierdeT(M, p, 3); },
      gira: () => pide(p, 'parada'), obra: () => { p.obra += x; }, toma: () => toma(o.libre), pozo: () => { const g = tomaPozo(M, p, 'Carta ¡Bote!'); aviso(M, g ? `${p.n} cobró todo el pozo: {$}` : 'El pozo estaba vacío', { k: 'pago', c: g, de: p.id }); }, mas: () => { p.mas += x; }, compra: () => { p.compra++; }, auto: () => { M.auto = p.id; },
      atajo: () => { if (t.cas && id === 'g10' && typeof t.cas[o.pos] !== 'number') no('Elige una propiedad'); va(M, p, o.pos); },
      canje: () => { M.props = M.props.filter((w) => w !== mio); M.req = M.req.filter((r) => r.prop !== mio.id); M.tratos = M.tratos.filter((r) => !r.doy.concat(r.pido).includes(mio.id)); if (M.sub?.prop === mio.id) M.sub = null; toma(o.libre); },
      trueque: () => { suelto(M, mio); suelto(M, suya); const d = suya.o; cede(M, mio, d); cede(M, suya, p.id); aviso(M, `${p.n} cambió ${mio.n} por ${suya.n}`, { k: 'compra', de: p.id }); }, mitad: () => compraMitad(M, p, suelto(M, suya)),
      soborno: () => { const g = u(M, p, x * M.props.filter((w) => w.o === p.id).length); if (g) for (const w of otros) mov(M, w, p, g, n); },
      dos: () => { const a = [...new Set([].concat(o.mias || []))], b = [...new Set([].concat(o.suyas || []))]; if (a.length !== 2 || b.length !== 2) no('Elige 2 tuyas y 2 de un rival'); const A = a.map((i) => suelto(M, prestable(M, mia(M, p, i)))), B = b.map((i) => suelto(M, ajena(i))); if (B[0].o !== B[1].o) no('Las 2 deben ser del mismo rival'); const d = B[0].o; A.forEach((w) => cede(M, w, d)); B.forEach((w) => cede(M, w, p.id)); },
      lavado: () => { mov(M, p, null, alcanza(M, p, u(M, p, x)), n); toma(o.libre); }, falsa: () => { const w = toma(o.libre); mov(M, null, p, aComun(t, w.price), n); },
      hurto: () => { const h = M.ultima, w = h && h.o !== p.id && duenoDe(M, h.b, h.i); if (!w || w.o !== h.o) no('Nadie acaba de comprar'); roba(prestable(M, w)); M.ultima = null; },
      billete: () => { for (const w of otros) { const b = w.bal > 0 ? billetes(mon(tab(M, w.tab)), deComun(tab(M, w.tab), w.bal)).l.flatMap(([d, k]) => Array(Math.min(k, 40)).fill(d)) : []; if (b.length) mov(M, w, p, Math.min(w.bal, aComun(mon(tab(M, w.tab)), azar(b))), n); } },
      cincuentas: () => { for (const w of otros) { const b = w.bal > 0 ? billetes({ ini: 1500, ed: '' }, w.bal / 100).l.find(([d]) => d === 50) : null; mov(M, w, p, b ? 5000 * b[1] : Math.max(0, Math.min(w.bal, 5000)), n); } },
      alza: () => { p.alza++; }, super: () => { if (q.jail) no(`${q.n} ya está en la cárcel`); encierra(M, q, p.id); },
      tren: () => {
        if (p.jail) no('Estás en la cárcel'); if (p.sal) no('Primero cobra tu Salida'); if (!t.cat.length) no('Aquí no hay propiedades'); const hay = t.cat.some((w) => w.k === 'f'), i = t.cas ? sigueLibre(M, p, (w) => !hay || w.k === 'f') : azar(t.cat.map((w, k) => (!hay || w.k === 'f' ? k : -1)).filter((k) => k >= 0)), k = t.cas ? t.cas[i] : i, d = duenoDe(M, t.id, k);
        if (t.cas) { const paso = i < p.pos; p.pos = i; p.usa = 1; p.hecho = 1; p.ult = lugar(p, t, i); if (paso) pasoYa(M, p); }
        if (!d) toma(k); else if (d.o !== p.id && !d.mort) mov(M, jug(M, d.o), p, pq(M, d, renta(M, d)), n);
      },
      allana: () => { if (!t.cas) { p.compra++; return; } const i = sigueLibre(M, p, (w, k) => !duenoDe(M, t.id, k)); if (i < 0) no('Ya no hay propiedades libres'); va(M, p, i); },
      chantaje: () => { if (q) mov(M, q, p, u(M, p, 150), n); else for (const w of otros) mov(M, w, p, u(M, p, 50), n); }, golpe: () => { const g = u(M, p, x); for (const w of otros) if (w.bal >= g || w.ofe.includes('f03')) mov(M, w, p, g, n); else if (!w.jail) encierra(M, w, p.id); },
      banco: () => mov(M, null, p, u(M, p, x), n), roba: () => roba(suya), uno: () => { suelto(M, suya); mov(M, p, jug(M, suya.o), alcanza(M, p, Math.max(1, u(M, p, x))), n); roba(suya); },
      color: () => { if (!grupo(M, suya)) no('Elige una de un color completo'); const g = M.props.filter((w) => w.b === suya.b && w.col === suya.col && 'cd'.includes(w.k)).map((w) => prestable(M, w)); mov(M, p, jug(M, suya.o), alcanza(M, p, u(M, p, x)), n); g.forEach(roba); },
      identidad: () => { cuadra(M, p); cuadra(M, q); const d = q.bal - p.bal; if (d) { [p.div, q.div, p.fa, q.fa, p.bal, q.bal] = [q.div, p.div, q.fa, p.fa, q.bal, p.bal]; M.tx.unshift({ f: `${M.code}-${String(M.seq++).padStart(4, '0')}`, t: Date.now(), a: d > 0 ? q.id : p.id, b: d > 0 ? p.id : q.id, ta: (d > 0 ? q : p).tab, tb: (d > 0 ? p : q).tab, c: Math.abs(d), por: n, r: tasas(M) }); } aviso(M, `${p.n} y ${q.n} cambiaron todo su dinero`, { k: 'pago', de: p.id }); },
      hotel: () => { if (!mio.hc || !mio.rs) no('En esa propiedad no se construye'); if (mio.mort) no('Está hipotecada'); if (mio.h >= (mio.hm || 5)) no('Ya no se puede construir más'); mio.gz = (mio.gz || 0) + (mio.hm || 5) - mio.h; mio.h = mio.hm || 5; aviso(M, `${p.n} puso un hotel en ${mio.n}`, { k: 'compra', de: p.id }); },
      presos: () => { for (const w of otros) if (w.jail) { const m = M.props.filter((r) => r.o === w.id && !r.h && !r.s && !r.e); if (m.length) roba(azar(m)); } }, limpia: () => { for (const w of otros) if (w.corr.length) { const k = w.corr.splice(randomInt(w.corr.length), 1)[0]; p.corr.push(k); p.most.push(k); } },
      arrebata: () => { for (const w of otros) { const m = M.props.filter((r) => r.o === w.id && !r.h && !r.s && !r.e).sort((a, b) => valor(M, a) - valor(M, b)); if (m.length) roba(m[0]); } },
      subasta: () => { const libres = t.cat.map((_, k) => k).filter((k) => !duenoDe(M, t.id, k)); if (!libres.length) no('Ya no hay propiedades libres'); let k = azar(libres), paso = 0; if (t.cas && !p.jail && !p.sal) { const i = sigueLibre(M, p, (w, j) => libres.includes(j)); if (i >= 0) { paso = i < p.pos; p.pos = i; p.usa = 1; p.hecho = 1; p.ult = lugar(p, t, i); k = t.cas[i]; } } p.compra++; OPS.subasta(M, p, { i: k }); p.compra--; if (paso) pasoYa(M, p); },
      monopolio: () => {
        const g = t.cat.map((w, i) => [w, i]).filter(([w]) => w.col === o.col && 'cd'.includes(w.k)); if (!g.length) no('Elige un color'); if (M.sub && M.sub.b === t.id && g.some(([, i]) => M.sub.i === i)) no('Una se está subastando');
        const falta = g.map(([w, i]) => [w, i, duenoDe(M, t.id, i)]).filter(([, , d]) => d?.o !== p.id); falta.forEach(([, , d]) => d && prestable(M, d)); alcanza(M, p, falta.reduce((a, [w]) => a + aComun(t, w.price), 0));
        for (const [w, i, d] of falta) { mov(M, p, d ? jug(M, d.o) : null, aComun(t, w.price), 'Compra de ' + w.n); if (d) cede(M, d, p.id); else alta(M, p, t.id, i); } aviso(M, `${p.n} completó un color`, { k: 'compra', de: p.id });
      },
    };
    if (!Object.hasOwn(E, e)) no('Esa carta no se puede jugar'); E[e]();
};

// Lo que hace cada tesoro. Sirve desde el tiro siguiente a la compra: así nadie lo compra, lo usa y lo vende en la misma jugada.
const NUM = Object.fromEntries(JOYAS.map((j) => [j[0], j[3]])), trae = (M, p, k, ya = 0) => { const y = M.joya?.[k]; return y?.o === p.id && (ya || y.t !== M.tiros || M.tmp?.dados) ? y : null; };
const unaVez = (M, p, k, de = p.id, ya = 0) => { const y = trae(M, p, k, ya), n = (M.tiro?.n || 0) + (M.giro || 0) + (M.tmp?.dados && !M.pl.some((q) => q.quieta) ? 1 : 0); if (!y) return false; if (typeof y.u !== 'object' || !y.u) y.u = {}; if (y.u[de] === n) return false; y.u[de] = n; return true; };
const premia = (M, p, k, c, x = {}, de = null) => { c = Math.floor(c); if (!(c > 0)) return; const n = JOYAS.find((j) => j[0] === k)[1], l = M.tmp?.mvs; if (M.tmp) M.tmp.mvs = []; mov(M, de, p, c, n, { real: 1, callado: 1 }); aviso(M, `${n}: ${p.n} recibe {$}${de ? ' de ' + de.n : ''}`, { c, de: p.id, ...x }); if (M.tmp) M.tmp.mvs = l || []; };
// Cada quien da premio una sola vez por tiro: así no se inventan rentas para sacarle dinero al banco.
const premiaRenta = (M, r, p, k, c) => { if (unaVez(M, p, k, r.a)) premia(M, p, k, (c * NUM[k]) / 100); };
const alCobrar = (M, p) => { if (trae(M, p, 'reactor')) premia(M, p, 'reactor', NUM.reactor * 100); if (trae(M, p, 'cubo')) premia(M, p, 'cubo', NUM.cubo * 100 * dado(), { k: 'pago' }); for (const q of vivos(M)) if (q !== p && trae(M, q, 'telarana')) premia(M, q, 'telarana', Math.min(NUM.telarana * 100, Math.max(0, p.bal)), {}, p); };
const pagado = (M, p, antes, vale) => { let c = 0; for (const z of M.tx) { if (z === antes) break; if (vale(z)) c += z.c; } return c; };
// Un tesoro cuesta más arrebatárselo a quien es digno: juega con ese héroe o tiene su tarjeta.
const digno = (M, k) => { const y = M.joya[k], h = TESORO[k]; return !!M.sin && !!y && (M.pl.find((x) => x.id === y.o)?.h === h || M.props.some((q) => q.o === y.o && plena(q) && personaje(tab(M, q.b).ed, q.n) === h)); };
const arrebato = (M, k) => Math.round((M.joya[k].p * (100 + (digno(M, k) ? DIGNO : ARREBATO))) / 100);
// Lo que cuesta un vuelo y a quién le toca: a quien tenga más aerolíneas. Con empate, al banco.
const boleto = (M, p) => {
  const t = tab(M, p.tab), r = reglaDe(t); let c = p.tar === 'viaja' && t.ed === 'm-super' ? 0 : r.vuelo === undefined ? u(M, p, 100) : aComun(t, r.vuelo); if (!c || !M.sin || r.anda) return { c, a: null };
  const n = {}; for (const q of M.props) if (plena(q) && aerolinea(tab(M, q.b).ed, q)) n[q.o] = (n[q.o] || 0) + 1; const l = Object.entries(n).sort((a, b) => b[1] - a[1]), a = l.length && l[0][1] !== l[1]?.[1] ? M.pl.find((x) => x.id === l[0][0]) : null;
  if (a === p) c = 0; return { c, a: c ? a : null };
};
const pagaFianza = (M, p, c) => { const t = tab(M, p.tab), q = duenoDe(M, t.id, 'e3'), jefe = p.cel && vivos(M).find((x) => x.id === p.cel); const cobra = jefe || (q && q.o !== p.id && !q.s && jug(M, q.o)) || null; if (c) mov(M, p, cobra, c, 'Salir de la cárcel'); if (c && !cobra && M.tmp) M.tmp.multa = [p.id, c, t.id]; if (c && M.tx[0].a === p.id && unaVez(M, p, 'garras')) premia(M, p, 'garras', c); const v = vivos(M).find((x) => x !== p && x.corr.includes('k09')); if (v) { usa(v, 'k09'); enseña(M, 'k09'); mov(M, p, v, u(M, p, 150), 'Usurero'); } };
// ¿Tiene algo que el banco le compre o le reciba en hipoteca? Si no, puede seguir jugando en deuda.
// El impuesto queda pendiente solo mientras tu ficha siga en esa casilla.
const debeImp = (M, p) => { const c = String(tab(M, p.tab).cas?.[p.pos] ?? '-'); return p.imp && 'IL'.includes(c) && !duenoDe(M, p.tab, c === 'I' ? 'x0' : 'x1') ? 1 : 0; }; // si ya se vendió, no se le debe al banco
// Apurado: estás en deuda o no te alcanza para el impuesto, la fianza o la renta que tienes pendiente.
const apurado = (M, p) => { const t = tab(M, p.tab); return p.bal < 0 || (debeImp(M, p) && aComun(t, pagoCasilla(t, p.pos)) > p.bal) || (p.jail && aComun(t, fianza(t, p, conExp(M, p)) || 0) > p.bal) || M.req.some((r) => r.a === p.id && r.auto && r.c * (1 - (r.mio || 0) / 100) > p.bal); };
const remedio = (M, p) => M.props.some((q) => { if (q.e) return false; const r = reglaDe(tab(M, q.b)); if (q.s) return !!q.s[p.id] && (Object.keys(q.s).length > 1 || r.hip === 0 || !q.mort); if (q.o !== p.id) return false; return q.h || (r.vende && (!q.mort || banca(M, p, q) !== null)) || r.hip === 0 || (!q.mort && q.k !== 'e' && q.k !== 'x'); });
const DINERO = ['dale', 'quita', 'bono', 'porprop', 'todos', 'casino', 'alquiler', 'opcion', 'limpia0'];
const MUEVEN = ['pasos', 'viaje', 'gratis', 'aero', 'atajo'];
const OPS = {
  pagar(M, p, o) {
    const q = jug(M, o.a); if (q === p) no('No puedes pagarte a ti');
    const c = o.tab ? R(M, aComun(divisa(M, o.tab), num(o.x, 'la cantidad', 0.01))) : cantidad(M, p, o.x);
    if (!(c > 0)) no('Escribe una cantidad'); mov(M, p, q, alcanza(M, p, c), txt(o.por || 'Transferencia', 60, 'el concepto'), { de: o.tab });
    return { folio: M.tx[0].f };
  },
  // Cambia dinero entre tus monedas al precio de este momento. El banco cobra una cuota chica: así ir y venir no deja ganancia.
  cambiar(M, p, o) {
    if (M.uni) no('En esta mesa todos los tableros usan el mismo dinero');
    const de = divisa(M, o.de), a = divisa(M, o.a), hay = p.div[de.id] || 0; if (de === a) no('Elige dos monedas distintas');
    let c = o.todo ? hay : aComun(de, num(o.x, 'la cantidad')); if (c > hay && c - hay <= aComun(de, 0.5)) c = hay;
    if (!(hay > 0)) no(`No tienes dinero en ${de.n}`); if (!(c > 0)) no('Escribe una cantidad'); if (c > hay) no(`En esa moneda solo tienes ${dinero(de, hay)}`);
    const cuota = Math.ceil((c * CUOTA) / 100); if (c <= cuota) no('Es muy poco para cambiarlo'); mov(M, p, null, cuota, 'Cuota por cambiar dinero', { de: de.id, seco: 1 }); c -= cuota; p.div[de.id] = (p.div[de.id] || 0) - c; p.div[a.id] = (p.div[a.id] || 0) + c; cuadra(M, p);
    M.tx.unshift({ f: `${M.code}-${String(M.seq++).padStart(4, '0')}`, t: Date.now(), a: p.id, b: p.id, ta: de.id, tb: a.id, c, por: 'Cambio de dinero', r: tasas(M) }); return { folio: M.tx[0].f };
  },
  invertir(M, p, o) {
    const f = FONDOS.find((x) => x[0] === o.f) || no('Esas acciones no existen'), c = alcanza({ ...M }, { ...p, ofe: [] }, o.tab ? R(M, aComun(divisa(M, o.tab), num(o.x, 'la cantidad'))) : cantidad(M, p, o.x)); if (!(c > 0)) no('Escribe una cantidad');
    const van = p.inv.ahorro?.c || 0; if (!f[4] && van + c > M.inicio) no(`En tu Guardadito sin plazo caben ${dinero(tab(M, p.tab), M.inicio)}. Te quedan ${dinero(tab(M, p.tab), Math.max(0, M.inicio - van))}`);
    const an = { ...p.div }; mov(M, p, null, c, (f[4] ? 'Compra de acciones de ' : 'Al ') + f[1], { seco: 1, de: o.tab }); const q = (p.inv[f[0]] ??= { v: 0, c: 0 }); if (!f[4]) { q.de ??= {}; for (const k of Object.keys(an)) { const d = an[k] - (p.div[k] || 0); if (d > 0) q.de[k] = (q.de[k] || 0) + d; } } q.v += f[4] ? partesDe(M.inicio, M.inv[f[0]].p, c) : c; q.c += c; if (f[4]) presion(M, f[0], c / M.inicio); return { folio: M.tx[0].f };
  },
  retirar(M, p, o) {
    const f = FONDOS.find((x) => x[0] === o.f) || no('Esas acciones no existen'), q = p.inv[f[0]] || no('No tienes de esas acciones'), k = [0.25, 0.5, 1].includes(o.k) ? o.k : no('Elige cuánto vender'); if (f[4]) movido(M, f[0], o.p);
    const { v, m, c } = saleDe(M, f, q, k); if (!(c > 0)) no('Es muy poco para retirarlo');
    if (k === 1) delete p.inv[f[0]]; else { q.v = f[4] ? q.v * (1 - k) : q.v - v; q.c = Math.round(q.c * (1 - k)); }
    mov(M, null, p, c, (f[4] ? 'Venta de acciones de ' : 'Del ') + f[1]); if (!f[4] && q.de && !M.uni) { const s = Object.values(q.de).reduce((a, x) => a + x, 0), cu = p.tab; for (const [j, x] of Object.entries(q.de)) { const y = j === cu || !s ? 0 : Math.min(Math.floor((c * x) / s), Math.max(0, p.div[cu] || 0)); if (y) { p.div[cu] -= y; p.div[j] = (p.div[j] || 0) + y; if (!p.div[cu]) delete p.div[cu]; } q.de[j] = x * (1 - k); } } if (f[4]) presion(M, f[0], -m / M.inicio); return { folio: M.tx[0].f };
  },
  // Quién empieza: dos dados por persona, el total más alto va primero. Los empates se vuelven a tirar solos.
  sorteo(M, p) {
    admin(M, p); if (M.tiro) no('Ya empezaron a jugar'); const l = vivos(M); if (l.length < 2) no('Faltan jugadores. Pásales el código de la mesa');
    const r = l.map((q) => ({ q, a: dado(), b: dado(), z: 0 })); for (let k = 0; k < 60; k++) { const rep = r.filter((x) => r.some((y) => y !== x && y.a + y.b === x.a + x.b && y.z === x.z)); if (!rep.length) break; rep.forEach((x) => { x.z = x.z * 13 + dado() + dado(); }); }
    r.sort((x, y) => y.a + y.b - x.a - x.b || y.z - x.z); M.orden = r.map((x) => x.q.id);
    muestra(M, 'Sorteo de turnos', '#ffdf2b', `Empieza ${r[0].q.n}`, 'Cada quien tiró dos dados. Quien sacó más va primero.'); r.forEach((x, i) => aviso(M, `${i + 1}. ${x.q.n} sacó ${x.a + x.b}${r.some((y) => y !== x && y.a + y.b === x.a + x.b) ? ', con desempate' : ''}`, { k: 'turno', de: x.q.id }));
  },
  // Gemas: se compran por pieza.
  gema(M, p, o) {
    const g = gema(o.f) || no('Esa gema no existe'), n = Number.isInteger(o.n) && o.n > 0 && o.n < 100 ? o.n : no('Elige cuántas, de 1 a 99'), q = p.inv[g[0]], P = M.inv[g[0]].p; movido(M, g[0], o.p);
    if (o.vende) { if (!q || q.v < n) no('No tienes tantas gemas'); const c = dejan(P, g[2], n); q.c = Math.round((q.c * (q.v - n)) / q.v); q.v -= n; if (!q.v) delete p.inv[g[0]]; mov(M, null, p, c, `Venta de ${n} ${g[1]}`); presion(M, g[0], -n); return { folio: M.tx[0].f }; }
    const x = cuestan(P, g[2], n), c = alcanza(M, { ...p, ofe: [] }, x); if (x > p.bal) no('No te alcanza'); mov(M, p, null, c, `Compra de ${n} ${g[1]}`, { seco: 1 }); const w = (p.inv[g[0]] ??= { v: 0, c: 0 }); w.v += n; w.c += c; presion(M, g[0], n); return { folio: M.tx[0].f };
  },
  // Un boleto por tiro. La quinta parte engorda el bote.
  loteria(M, p, o) {
    const c = LOTE * 100; if (p.lot) no('Ya jugaste. Puedes jugar otra vez después de tu siguiente tiro'); if (p.bal < c) no('No te alcanza para el boleto');
    mov(M, p, null, c, 'Boleto de Lotería', { seco: 1 }); p.lot = 1; M.bote += c / 5; gira(M, p, 'loteria');
  },
  chasquido(M, p) {
    if (GEMAS.some(([g]) => !p.inv[g]?.v)) no('Te faltan gemas: junta las seis'); for (const [g] of GEMAS) { const q = p.inv[g]; q.c = Math.round((q.c * (q.v - 1)) / q.v); if (!--q.v) delete p.inv[g]; }
    muestra(M, 'Guantelete', '#e0ae00', '¡El chasquido!', `Todos los rivales le dan ${CHASQUIDO} % de su dinero a ${p.n}.`); let junta = 0; for (const w of vivos(M)) { const c = Math.floor((Math.max(0, w.bal) * CHASQUIDO) / 100); if (w === p || !c) continue; junta += c; if (!w.ofe.includes('f03')) mov(M, w, null, c, 'El chasquido', { seco: 1 }); } if (junta) mov(M, null, p, junta, 'El chasquido'); aviso(M, `${p.n} juntó las seis gemas`, { k: 'auge', de: p.id });
  },
  // Comprar una parte. Cada compra vuelve a revisar cuánto queda: el primero que llega gana y a los demás no se les cobra.
  entrarle(M, p, o) {
    const q = M.props.find((x) => x.id === o.id) || no('Esa propiedad ya no existe'); if (q.e) no('Es de una empresa: compra partes de la empresa'); if (M.sub?.prop === q.id) no('Se está subastando'); if (novato(M, p, tab(M, q.b))) no('En la primera vuelta de este tablero nadie compra');
    const pct = pctOk(o.pct), hay = disponible(q, p); if (!hay) no('Te ganaron: ya no queda nada de esa propiedad'); if (pct > hay) no(`Te ganaron: ya solo queda ${hay} %`); if (M.uni && pct % 10 && pct !== hay) no('Se compra de 10 en 10');
    const s = { ...partes(q) }, total = visto(o, alPeso(M, Math.max(1, Math.ceil((valor(M, q) * pct) / 100)))), l = [], banco = Math.min(pct, 100 - suma(s)), ay = PO.ayuda(M, p, 'compra', total); alcanza(M, { ...conAy(p, ay), ofe: [] }, total); if (total > p.bal + ay.t) no('No te alcanza'); PO.deposita(M, p, 'compra', ay);
    if (banco) l.push([null, banco]); let f = pct - banco; for (const [id, x] of Object.entries(q.v || {})) if (f && id !== p.id) { const k = Math.min(f, x); l.push([id, k]); f -= k; }
    let r = total; l.forEach(([id, k], i) => { const c = i === l.length - 1 ? r : R(M, Math.floor((total * k) / pct)); r -= c; mov(M, p, id ? jug(M, id) : null, c, `Compra de ${k} % de ${q.n}`, { seco: 1 }); if (id) { s[id] -= k; q.v[id] -= k; } });
    const folio = M.tx[0].f; s[p.id] = (s[p.id] || 0) + pct; q.s = s; aviso(M, `${p.n} compró ${pct} % de ${q.n} por {$}`, { k: 'compra', c: total, de: p.id }); arregla(M, q);
    M.tratos = M.tratos.filter((t) => !t.doy.concat(t.pido).includes(q.id)); const queda = disponible(q); if (queda) M.vaca = { k: M.seq++, id: q.id }; else if (M.vaca?.id === q.id) M.vaca = null; return { folio, pago: l.length > 1 ? total : 0 };
  },
  // Proponerle a uno o a varios dueños comprarles una parte. Cada quien contesta por su cuenta y el dinero se mueve hasta que acepta.
  pideparte(M, p, o) {
    const q = M.props.find((x) => x.id === o.id) || no('Esa propiedad ya no existe'); if (typeof q.i !== 'number') no('Esta propiedad se vende completa'); if (q.e) no('Es de una empresa: compra partes de la empresa'); if (M.sub?.prop === q.id) no('Se está subastando'); if (novato(M, p, tab(M, q.b))) no('En la primera vuelta de este tablero nadie compra');
    const mul = OFRECE.includes(o.mul) ? o.mul : no('Elige cuánto ofreces'), l = Object.entries(o.l && typeof o.l === 'object' ? o.l : {}).filter(([, x]) => x); if (!l.length) no('Elige a quién le compras');
    const nuevos = l.map(([id, x]) => { const w = rival(M, p, id), pct = pctOk(x); if (pct > parte(q, w.id)) no(`${w.n} no tiene tanto`); return { id: 'v' + M.seq++, de: p.id, a: w.id, prop: q.id, pct, mul, v: valor0(M, q), c: alPeso(M, Math.max(1, Math.ceil((valor(M, q) * pct * mul) / 10000))) }; });
    if (nuevos.reduce((a, r) => a + r.c, 0) > p.bal) no('No te alcanza'); const quedan = M.pedidos.filter((r) => !(r.de === p.id && r.prop === q.id && nuevos.some((z) => z.a === r.a))); if (quedan.filter((r) => r.de === p.id).length + nuevos.length > 12) no('Tienes muchas propuestas pendientes'); M.pedidos = quedan.concat(nuevos);
  },
  cierraparte(M, p, o) {
    const r = M.pedidos.find((x) => x.id === o.id) || no('Esa propuesta ya no existe'), fuera = () => { M.pedidos = M.pedidos.filter((x) => x !== r); }; if (r.a !== p.id && !(r.de === p.id && !o.ok)) no('Esa propuesta no es para ti'); if (!o.ok) return fuera();
    const q = M.props.find((x) => x.id === r.prop) || no('Esa propiedad ya no existe'), de = jug(M, r.de); if (M.sub?.prop === q.id) no('Se está subastando'); if (r.pct > parte(q, p.id)) no('Ya no tienes tanto'); if (r.c + (parte(q, de.id) + r.pct === 100 ? traspaso(M, q) : 0) > de.bal) no(`A ${de.n} ya no le alcanza`); if (de.jail && !conExp(M, de) && celda(M, de).b) no(`${de.n} está en ${NOMSITIO[de.sitio]} y no puede comprar`);
    mov(M, de, p, r.c, `Compra de ${r.pct} % de ${q.n}`, { seco: 1 }); const s = { ...partes(q) }, folio = M.tx[0].f; s[p.id] -= r.pct; s[de.id] = (s[de.id] || 0) + r.pct; q.s = s; fuera(); arregla(M, q); if (!q.s) recibe(M, q, de); M.tratos = M.tratos.filter((t) => !t.doy.concat(t.pido).includes(q.id)); if (M.vaca?.id === q.id && !disponible(q)) M.vaca = null;
    aviso(M, `${de.n} le compró a ${p.n} ${r.pct} % de ${q.n} por {$}`, { k: 'compra', c: r.c, de: de.id }); return { folio };
  },
  // Poner a la venta una parte para el primero que la quiera. Con 0 se quita.
  vendeparte(M, p, o) {
    const q = M.props.find((x) => x.id === o.id && parte(x, p.id)) || no('No tienes parte en esa propiedad'); if (q.e) no('Es de una empresa: vende partes de la empresa'); if (typeof q.i !== 'number') no('Esta propiedad se vende completa'); if (M.sub?.prop === q.id) no('Se está subastando');
    if (!o.pct) { if (q.v) { delete q.v[p.id]; if (!Object.keys(q.v).length) delete q.v; } if (M.vaca?.id === q.id && !disponible(q)) M.vaca = null; return; }
    const pct = pctOk(o.pct); if (pct > parte(q, p.id)) no('No tienes tanto'); (q.v ??= {})[p.id] = pct; M.vaca = { k: M.seq++, id: q.id }; aviso(M, `${p.n} vende ${pct} % de ${q.n} por {$}`, { k: 'subasta', c: Math.ceil((valor(M, q) * pct) / 100), de: p.id });
  },
  // Dejarle tu parte al banco: da la mitad de lo que vale.
  salirse(M, p, o) {
    const q = M.props.find((x) => x.id === o.id && x.s?.[p.id]) || no('No tienes parte en esa vaquita'); if (q.e) no('Es de una empresa: vende partes de la empresa'); if (Object.keys(q.s).length < 2 && reglaDe(tab(M, q.b)).hip !== 0) no('Eres el único socio: hipotécala o vende una parte');
    const suelo = (valor(M, q) - pq(M, q, q.h * q.hc)) * (1 - (q.pf ?? 1)), c = Math.floor(((valor(M, q) - suelo - pq(M, q, (q.gr || 0) * q.hc)) * q.s[p.id] * REMATE) / 10000); if (c) mov(M, null, p, c, 'Venta al banco de tu parte de ' + q.n); const x = q.s[p.id]; q.s[p.id] = 0; aviso(M, `${p.n} le dejó al banco su ${x} % de ${q.n}`, { k: 'subasta', de: p.id }); arregla(M, q); if (!M.props.includes(q)) quita(M, q); else if (M.vaca?.id === q.id || disponible(q)) M.vaca = { k: M.seq++, id: q.id }; return c ? { folio: M.tx[0].f } : undefined;
  },
  // Objetos únicos: el primero se lo compra al banco; los demás se lo arrebatan a quien lo tenga.
  joya(M, p, o) {
    const j = JOYAS.find((x) => x[0] === o.k) || no('Ese objeto no existe'), y = M.joya[j[0]]; if (!y && !o.vende && !sirveJoya(j[0], M.tab, M.exp)) no('Ese tesoro no sirve en estos tableros');
    if (o.vende) { if (y?.o !== p.id) no('Ese objeto no es tuyo'); delete M.joya[j[0]]; mov(M, null, p, j[2] * EMPENO, 'Venta al banco de ' + j[1]); aviso(M, `${p.n} le vendió al banco ${j[1]}`, { k: 'crisis', de: p.id }); return { folio: M.tx[0].f }; }
    if (y?.o === p.id) no('Ya es tuyo'); if (y && y.t === M.tiros) no('Acaba de cambiar de dueño. Espera al siguiente tiro'); const c = y ? arrebato(M, j[0]) : j[2] * 100; if (c > o.p) no('Cambió el precio. Cierra y vuelve a abrir'); alcanza(M, { ...p, ofe: [] }, c); if (c > p.bal) no('No te alcanza');
    const de = y ? jug(M, y.o) : null; mov(M, p, de, c, 'Compra de ' + j[1], { seco: 1 }); const f = M.tx[0].f; M.joya[j[0]] = { o: p.id, p: c, t: M.tiros }; aviso(M, de ? `${p.n} le quitó ${j[1]} a ${de.n} por {$}` : `${p.n} se quedó con ${j[1]} por {$}`, { k: 'compra', c, de: p.id }); return { folio: f };
  },
  cobrar(M, p, o) {
    const q = jug(M, o.a); if (q === p) no('Elige a otro jugador'); if (o.venta && !o.prop) no('Elige la propiedad que vendes');
    if (M.req.filter((r) => r.de === p.id).length >= 12) no('Tienes muchos cobros pendientes');
    let c, por = txt(o.por || 'Cobro', 60, 'el concepto'), prop = '';
    if (o.prop) {
      const w = mia(M, p, o.prop); prop = w.id;
      if (!o.venta && M.req.some((r) => r.a === q.id && r.prop === w.id && !r.venta)) no(`${q.n} ya tiene ese cobro pendiente`);
      // La renta sale de la escritura; solo en propiedades agregadas a mano se escribe.
      if (!o.venta && w.rs && w.k !== 'm' && !tab(M, w.b).mesa) c = pq(M, w, renta(M, w, w.k === 's' && Number.isInteger(o.dados) && o.dados > 0 && o.dados < 13 ? { ...q, dado: [o.dados] } : q)), c = conAlza(p, c);
      else { const t = tab(M, w.b); num(o.x, 'la cantidad', 0.01); c = R(M, o.venta ? aComun(mon(t), o.x) : pq(M, w, t.u && w.k !== 'm' ? (o.x = (o.x * t.ini) / 1500) : o.x)); if (M.uni && !(c > 0)) no('Escribe una cantidad'); }
      if (o.venta) { prestable(M, w); por = 'Compra de ' + w.n; }
      else { if (w.mort) no('Está hipotecada: no cobra renta'); if (mudo(M, w)) no('En este juego no cobras rentas si estás en la cárcel'); if (!w.rs) w.rent = o.x; por = 'Renta de ' + w.n; }
    } else { c = o.tab ? R(M, aComun(divisa(M, o.tab), num(o.x, 'la cantidad'))) : cantidad(M, p, o.x); if (!(c > 0)) no('Escribe una cantidad'); }
    M.req.push({ id: 'r' + M.seq++, de: p.id, a: q.id, c, por, prop, k: prop ? M.props.find((z) => z.id === prop).b : o.tab || p.tab, venta: o.venta ? 1 : 0, t: Date.now() });
    debe(M, q, p, c, por);
  },
  responder(M, p, o) {
    const r = M.req.find((x) => x.id === o.id) || no('Ese cobro ya no existe');
    if (r.a !== p.id && !(r.de === p.id && !o.ok)) no('Ese cobro no es para ti');
    const de = jug(M, r.de), renta = r.prop && !r.venta;
    if (!o.ok) {
      if (r.a !== p.id && renta && M.props.find((x) => x.id === r.prop)?.s) no('Es de una vaquita. No puedes cancelar el dinero que les toca a tus socios');
      if (r.a === p.id && r.auto) no('La renta no se rechaza. Págala, usa una carta o pide que la cancelen');
      M.req = M.req.filter((x) => x !== r);
      if (r.a === p.id) aviso(M, `${p.n} rechazó un cobro de ${de.n}`);
      return;
    }
    const w = !r.prop ? null : renta ? M.props.find((x) => x.id === r.prop) || no('Esa propiedad ya no existe') : prestable(M, mia(M, de, r.prop));
    let c = r.c;
    if (renta && M.auto === p.id) { c = 0; aviso(M, `${p.n} no paga renta: trae el auto`, { k: 'pago', de: p.id }); }
    if (o.modo === 'corr') {
      const l = p.corr.includes(o.carta) ? p.corr : p.sup, z = l.includes(o.carta) && CORRUPCION.concat(SUPERC).find((x) => x[0] === o.carta); if (!renta || !z || z[3] !== 'renta') no('Esa carta no sirve aquí');
      l.splice(l.indexOf(o.carta), 1); muestra(M, 'Corrupción', '#f28c1e', z[1], z[2]); aviso(M, `${p.n} jugó ${z[1]} y no paga renta`, { k: 'carta', de: p.id }); if (z[5] === 'paga') for (const [id, x] of Object.entries(partes(w))) { const m = Math.floor((r.c * x) / 100); if (id !== p.id && m) mov(M, jug(M, id), p, m, z[1]); } if (z[5] === 'desaloja' && !de.jail) encierra(M, de, p.id); c = 0;
    }
    if (o.modo === 'arte') { if (!renta) no('El Escudo solo sirve para rentas'); if (M.art[6]?.o !== p.id) no('No tienes el Escudo'); delete M.art[6]; c = 0; aviso(M, `${p.n} usó el Escudo y no paga renta`, { k: 'carta', de: p.id }); }
    if (o.modo === 'escudo') { if (!renta) no('El escudo solo sirve para rentas'); gasta(M, p, 'b18'); c = 0; aviso(M, `${p.n} usó Escudo invencible`); }
    const conPoder = ['iron', 'poder'].includes(o.modo) ? 1 : 0; if (conPoder) { if (!renta) no('Ese poder solo sirve para rentas'); PO.sirve(p); if (!c) no('No tienes que pagar nada'); }
    const socios = renta && w.s, debo = socios ? c - Math.round((c * parte(w, p.id)) / 100) : c, ay = PO.ayuda(M, p, 'renta', renta ? debo : 0, conPoder); let paga = 0, folio; const w0 = socios ? { ...w, s: { ...w.s } } : w; // el reparto de esta renta es el de antes del poder
    if (conPoder && !ay.b && debo > p.bal + ay.t) return void PO.deposita(M, p, 'renta', { ...ay, v: 0 }); // perdió el volado y no le alcanza: sigue debiendo y su vale se guarda
    if (socios) paga = alcanza(M, conAy(p, ay), debo); else if (c) c = alcanza(M, conAy(p, ay), c); PO.deposita(M, p, 'renta', ay);
    if (c) { if (socios) rentaSocios(M, w0, p, c, r.por, paga); else mov(M, p, de, c, r.por); folio = M.tx[0].f; if (renta) for (const id of Object.keys(partes(w0))) if (id !== p.id) PO.cobro(M, jug(M, id)); } if (c && renta) { if (!p.ofe.includes('f03')) premiaRenta(M, r, p, 'escudo', (socios ? paga : c) - ay.t); for (const [id, x] of Object.entries(partes(w0))) if (id !== p.id) premiaRenta(M, r, jug(M, id), 'martillo', socios ? (c * x) / 100 : c); } if (c && renta && !socios) { tajada(M, w, de, c); NE.regalia(M, de, c); } if (c && renta && r.auto && !socios) { if (!p.ofe.includes('f03')) mando(M, p, 'V', c - ay.t, w.b); mando(M, de, 'X', c, w.b); } if (c && renta && w.k === 'f') jala(M, 'trenes', 0.03); if (renta) { nivel(w, 1); if (w.k === 'n' && p.baja) p.baja--; }
    if (r.venta) { const g = valor(M, w) - c; JU.trato(p, g, `Le compró ${w.n} a ${de.n}`); JU.trato(de, -g, `Le vendió ${w.n} a ${p.n}`); cede(M, w, p.id); recibe(M, w, p); aviso(M, `${de.n} vendió ${w.n} a ${p.n}`, { k: 'compra', de: p.id }); }
    M.req = M.req.filter((x) => x !== r && !(r.venta && x.prop === r.prop));
    return c ? { folio, pago: socios ? paga : 0 } : undefined;
  },
  // Si no te alcanza para una renta, en algunas cajas la saldas con una propiedad de ahí mismo.
  entregar(M, p, o) {
    const r = M.req.find((x) => x.id === o.id && x.a === p.id && x.prop && !x.venta) || no('Ese cobro ya no existe'), w = M.props.find((x) => x.id === r.prop), e = reglaDe(tab(M, w.b)).entrega; if (!e || w.s) no('Esta deuda se paga con dinero'); if (p.bal >= r.c) no('Sí te alcanza para pagarla');
    const q = prestable(M, mia(M, p, o.prop)), de = jug(M, r.de); if (q.b !== w.b) no('Entrega una propiedad de ese mismo tablero'); cede(M, q, de.id); r.c = e === 'total' ? 0 : Math.max(0, r.c - pq(M, q, q.price)); if (!r.c) M.req = M.req.filter((x) => x !== r);
    aviso(M, `${p.n} le entregó ${q.n} a ${de.n} para pagar su deuda`, { k: 'compra', de: p.id });
  },
  // Venderle una propiedad al banco, en las cajas donde se puede.
  alBanco(M, p, o) {
    const q = prestable(M, mia(M, p, o.id)), r = reglaDe(tab(M, q.b)); if (M.sub?.prop === q.id) no('Se está subastando'); const c = banca(M, p, q); if (o.v > 0 && c !== null && c < o.v * 0.95) no('El precio acaba de bajar. Revísalo y vuelve a tocar'); if (c === null) no(q.mort && M.neg.on.bar ? 'Está hipotecada y hoy vale poco: primero quita la hipoteca' : r.hip === 0 ? 'En esta caja solo le vendes al banco cuando no te alcanza para pagar' : 'En esta caja el banco no compra propiedades: hipotécala');
     quita(M, q); if (c) mov(M, null, p, c, 'Venta al banco de ' + q.n); aviso(M, `${p.n} le vendió ${q.n} al banco por {$}`, { k: 'compra', c, de: p.id }); return c ? { folio: M.tx[0].f } : undefined;
  },
  // El banco no revisa el motivo, así que avisa a toda la mesa.
  banco(M, p, o) {
    const c = cantidad(M, p, o.x), por = txt(o.por, 60, 'el motivo');
    const t = tab(M, p.tab), pow = !o.cobra && /^t-marvel/.test(t.ed) && [11, 27].includes(p.pos) && !p.jail; // lo que pierdes contra un villano se junta en BANG
    if (o.cobra) mov(M, null, p, c, por); else { mov(M, p, null, alcanza(M, p, c), por, { seco: pow }); if (pow) M.bang += c; }
    aviso(M, `${p.n} ${o.cobra ? 'cobró del' : 'pagó al'} banco {$}: ${por}`, { k: 'pago', c, de: p.id });
    return { folio: M.tx[0].f };
  },
  salida(M, p, o) {
    const t = tab(M, p.tab), d = M.fija ? sigueRuta(M, t.id) : tab(M, o.tab), r = reglaDe(t), paso = p.sal, torre = r.torre ? Math.max(r.torre[0], Math.min(r.torre[1], num(o.torre || 0, 'lo que marca tu torre'))) : 0;
    const c = Math.round(aComun(t, torre || r.estrellas?.[p.est] || t.sal)) * (r.exacta && (t.cas ? paso === 2 : o.exacta) ? r.exacta : 1) * (ultimo(M, p) ? REMONTA : 1), remonta = ultimo(M, p), antes = calor(M);
    if (t.cas && !paso && !t.mesa) no('Cobras cuando tu ficha pasa por Salida');
    mov(M, null, p, c, 'Salida de ' + t.n);
    if (r.estrellas && o.sube && p.est < 2) { mov(M, p, null, aComun(t, r.subir), 'Compra de estrellas'); p.est++; aviso(M, `${p.n} subió a ${[1, 3, 5][p.est]} estrellas`, { k: 'compra', de: p.id }); }
    if (M.sin && !M.vm && t.cas && !p.vm.includes(t.id)) { p.vm.push(t.id); const l = M.tab.filter((x) => x.cas); if (l.length > 1 && l.every((x) => p.vm.includes(x.id))) { M.vm = p.id; p.gratis++; aviso(M, `¡Vuelta al mundo! ${p.n} fue el primero en cobrar Salida en todos los tableros y gana una propiedad libre`, { k: 'auge', de: p.id }); } }
    if (p.inv.ahorro) p.inv.ahorro.v = Math.round(p.inv.ahorro.v * (1 + AHORRO / 100));
    alCobrar(M, p); mando(M, p, 'T', c, t.id);
    p.vuelta++; PO.alSalir(M, p, paso); if (!paso || d !== t) p.atras = 0; p.tab = d.id; p.sal = 0; p.scob = M.tiro?.n || 0; M.pases = M.pases.filter((x) => x !== p.id); if (!paso && t.mesa) p.pos = 0;
    if (d !== t) { p.imp = 0; p.fort = 0; } if (d !== t) p.pos = paso && t.cas && d.cas ? p.pos % d.cas.length : 0;
    aviso(M, `${p.n} cobró {$} en Salida${d === t ? '' : ' y se fue a ' + d.n}${remonta ? '. ¡Remontada! Va en último lugar y cobra doble' : ''}`, { k: 'pago', c, de: p.id, ...viaje(t, d) });
    if (calor(M) > antes) aviso(M, `¡Suben las rentas! Ahora valen ×${calor(M)}`, { k: 'auge', de: p.id });
    if (paso === 3) { if (d !== t) p.hecho = 1; if (d === t) p.ult = lugar(p, t, p.pos); } else if (paso) cae(M, p);
  },
  // La app no vio que pasaste por Salida: lo pides y el administrador lo acepta. Toda la mesa se entera.
  pase(M, p, o) {
    if (o.q === 'pide') {
      if (p.jail) no('Estás en la cárcel'); if (p.sal) no('Ya puedes cobrar tu Salida'); if (debeImp(M, p)) no('Primero paga lo que pide tu casilla'); if (!tab(M, p.tab).cas) no('En este tablero usa el botón «Cobrar Salida»'); if (M.pl[0] === p) { p.sal = 3; return void aviso(M, `${p.n} dice que pasó por Salida y va a cobrar`, { k: 'turno', de: p.id }); }
      if (M.pases.includes(p.id)) no('Ya lo pediste. Falta que el administrador lo acepte'); M.pases.push(p.id); return void aviso(M, `${p.n} dice que pasó por Salida. El administrador lo tiene que aceptar`);
    }
    const q = jug(M, o.id); if (!M.pases.includes(q.id)) no('Eso ya se contestó'); if (o.q === 'no' && q === p) { M.pases = M.pases.filter((x) => x !== q.id); return; } admin(M, p); M.pases = M.pases.filter((x) => x !== q.id); if (o.q === 'no') return void aviso(M, `El administrador dijo que ${q.n} no pasó por Salida`); if (o.q !== 'si') no('Acción desconocida');
    if (q.jail) no(`${q.n} está en la cárcel`); if (!tab(M, q.tab).cas) no('En ese tablero se cobra directo'); if (debeImp(M, q)) no('Primero tiene que pagar lo que pide su casilla'); if (!q.sal) q.sal = 3; aviso(M, `${q.n} pasó por Salida y va a cobrar`, { k: 'turno', de: q.id });
  },
  // El administrador destraba la mesa: primero suelta a quien dejó algo pendiente y, si no hay, salta a quien le toca.
  salta(M, p) {
    const e = M.pl.find((q) => q.id === abierto(M)); if (!(M.turnos && e && e !== p && Date.now() - (M.tiro.fin || 0) > TARDE)) admin(M, p); const q = M.pl.find((x) => x.id === leToca(M)); if (vivos(M).length < 2 || !q) no('No hay a quién pasarle el turno');
    if (e && e !== q) { M.tiro.libre = 1; if (M.turnos && e.usa) e.usa = 2; if (e.pend) { M.cola.push({ b: e.pend.b, i: e.pend.i }); e.pend = null; } return aviso(M, `Siguen sin esperar a ${e.n}. Le toca a ${q.n}`, { k: 'turno', de: p.id }); }
    if (M.turnos && e === q) { if (q.usa) q.usa = 2; if (q.pend) { M.cola.push({ b: q.pend.b, i: q.pend.i }); q.pend = null; } } q.dob = 0; M.tiro = { p: q.id, n: (M.tiro?.n || 0) + 1, d: 0, libre: 1, salto: 1 }; aviso(M, `Se saltó el turno de ${q.n}. Le toca a ${M.pl.find((x) => x.id === leToca(M)).n}`, { k: 'turno', de: p.id });
  },
  // Quien tiró ya hizo todo lo que quería. Si dejó libre la propiedad y la caja lo manda, sale a subasta en ese momento.
  finturno(M, p) {
    if (!M.turnos || M.tiro?.p !== p.id || !M.tiro.a || M.tiro.libre) no('No hay un turno tuyo por terminar'); if (resolviendo(M) === p.id) no('Primero termina lo que tienes pendiente'); if (leToca(M) === p.id) no('Te toca tirar otra vez');
    p.ubica = 0; if (p.usa) p.usa = 2; p.fort = 0; M.tiro.libre = 1; abreCola(M, p);
  },
  // Con dados de la caja, o en tableros sin mapa: "ya terminé, no cayó en nada especial".
  listo(M, p, o) {
    if (p.ubica) { p.ubica = 0; return; } if (!tab(M, p.tab).mesa) no('En este tablero tiras con la app'); if (leToca(M) !== p.id) no(`Le toca a ${jug(M, leToca(M)).n}. Espera tu turno`); const e = M.pl.find((q) => q.id === abierto(M)); if (e && e !== p) no(`Espera a que ${e.n} termine su jugada`);
    if (p.jail) { // preso y sin dobles en los dados de la caja
      if (conExp(M, p)) no('Estás preso: paga o toma una carta'); const s = celda(M, p), t = tab(M, p.tab);
      if (++p.noches >= s.t && s.n !== 'libre') { const c = s.m ? aComun(t, s.m) : aComun(t, fianza(t, p, 0)); pagaFianza(M, p, c); sale(M, p); return aviso(M, `${p.n} no pudo salir: paga {$} y avanza lo que tiró`, { k: 'pago', c, de: p.id }); }
      if (p.noches >= s.t) { sale(M, p); aviso(M, `${p.n} ya cumplió su castigo: en su próximo tiro juega normal`, { k: 'turno', de: p.id }); } else aviso(M, `${p.n} sigue preso`, { k: 'turno', de: p.id });
      M.tiro = { p: p.id, n: (M.tiro?.n || 0) + 1, d: 0 }; return;
    }
    M.tiro = { p: p.id, n: (M.tiro?.n || 0) + 1, d: o.d ? 1 : 0 }; p.dob = o.d ? p.dob + 1 : 0; if (o.d && p.dob < 3 && trae(M, p, 'suertudo', 1)) premia(M, p, 'suertudo', NUM.suertudo * 100); aviso(M, o.d ? `${p.n} sacó dobles: tira otra vez` : `${p.n} ya tiró`, { k: 'turno', de: p.id });
  },
  // El administrador cambia el orden. Si nadie ha tirado, todos se acomodan en el primero.
  ruta(M, p, o) {
    admin(M, p); const l = Array.isArray(o.l) ? o.l : []; if (l.length !== M.tab.length || new Set(l).size !== l.length || !l.every((id) => M.tab.some((t) => t.id === id))) no('Ordena todos los tableros');
    M.ruta = [...l]; M.fija = o.fija && l.length > 1 ? 1 : 0; if (!M.tiro) for (const q of vivos(M)) if (!q.usa && !q.vuelta && !q.sal && !q.jail) { q.tab = l[0]; q.pos = 0; }
    aviso(M, `Ruta: ${l.map((id, i) => `${i + 1}. ${tab(M, id).n}`).join(', ')}. ${M.fija ? 'Al cobrar Salida todos pasan al que sigue' : 'Al cobrar Salida cada quien elige'}`, { k: 'turno', de: p.id });
  },
  mover(M, p, o) { admin(M, p); const d = tab(M, o.tab); if (d.id === p.tab) return; const t = tab(M, p.tab); p.tab = d.id; p.pos = 0; p.sal = 0; p.imp = 0; p.fort = 0; p.ubica = 0; aviso(M, `${p.n} cambió a ${d.n} sin pasar por Salida`, { k: 'turno', de: p.id, ...viaje(t, d) }); },
  poder(M, p, o) { if (p.h === 'marvel' && o.tab && o.tab !== p.tab && debeImp(M, p)) no('Primero paga lo que pide tu casilla'); PO.poder(M, p, o); },
  carcel(M, p, o) { if (!p.jail) return encierra(M, p); if (conExp(M, p)) no('Para salir de la cárcel, paga o usa una carta'); if (p.sitio || !cartaDeCaja(tab(M, p.tab))) no('No puedes salir así: usa las opciones que te da la cárcel'); sale(M, p); aviso(M, `${p.n} ${o.dobles ? 'sacó dobles' : 'usó una carta de su caja'} y sale de la cárcel`, { k: 'turno', de: p.id }); if (o.dobles && unaVez(M, p, 'suertudo', p.id, 1)) premia(M, p, 'suertudo', NUM.suertudo * 100); },
  comprar(M, p, o) {
    if (o.i !== undefined) {
      permitida(M, p, tab(M, p.tab), o.i); const t = tab(M, p.tab), e = hoy(M, t, libre(M, t, o.i), o.i), nuevo = !M.props.some((q) => q.o === p.id && q.b === t.id && q.col === e.col);
      if (M.sub && M.sub.b === t.id && M.sub.i === o.i) no('Se está subastando');
      if (reglaDe(t).primera && !p.vuelta && !p.gratis) no('En la primera vuelta de este tablero nadie compra');
      const gratis = M.auto === p.id || p.ofe.includes('f02') || p.gratis > 0, pct = o.pct === undefined ? 100 : pctOk(o.pct); if (pct < 100) { if (typeof o.i !== 'number') no('Esta propiedad se compra completa'); if (gratis) no('Te sale gratis: tómala completa'); if (vivos(M).length < 2) no('No hay con quién hacer vaquita'); }
      if (!gratis) { const x = visto(o, alPeso(M, Math.ceil((aComun(t, e.price) * pct) / (o.secreto ? 200 : 100)))), ay = PO.ayuda(M, p, 'compra', x), c = alcanza(M, conAy(p, ay), x); if (o.secreto) gasta(M, p, 'b19'); PO.deposita(M, p, 'compra', ay); mov(M, p, con(M, 'f02', p), c, pct < 100 ? `Compra de ${pct} % de ${e.n}` : 'Compra de ' + e.n); if (M.tmp) M.tmp.compro = [c - ay.t, t.id]; }
      else if (M.auto !== p.id && !p.ofe.includes('f02')) p.gratis--;
      { const l = t.cas; if (l && p.usa && p.compra && l[p.pos] !== (typeof o.i === 'number' ? o.i : EXTRA.find((z) => z[0] === o.i)?.[3])) p.compra--; }
      alta(M, p, t.id, o.i); if (gratis || o.secreto) M.props.at(-1)[gratis ? 'pg' : 'pgl'] = gratis ? 0 : e.price / 2; else if (M.neg.on.bar) M.props.at(-1).pgl = e.price; if (!gratis && o.secreto) M.props.at(-1).pf = 0.5; if (pct < 100) { const q = M.props.at(-1); q.s = { [p.id]: pct }; M.ultima = null; M.vaca = { k: M.seq++, id: q.id }; aviso(M, `¡Vaquita! ${p.n} puso ${pct} % de ${e.n}. Queda ${100 - pct} % para el más rápido`, { k: 'compra', de: p.id }); return { folio: M.tx[0].f }; }
      aviso(M, `${p.n} compró ${e.n}${gratis ? ' gratis' : ' por {$}'}`, { k: 'compra', c: aComun(t, e.price / (!gratis && o.secreto ? 2 : 1)), de: p.id });
      const f = gratis ? undefined : { folio: M.tx[0].f };
      if (nuevo && e.k === 'd') premio(M, p, 'gasta', 50, 'Recompensa Gran gastador');
      return f;
    }
    const t = tab(M, p.tab); if (t.cas) no('En este tablero solo compras donde cae tu ficha. Si falta un dato, el administrador lo corrige'); const n = txt(o.n, 40, 'el nombre'), key = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
    const otra = M.props.find((q) => q.b === t.id && q.o && key(q.n) === key(n));
    if (otra) no(`${otra.n} ya es de ${jug(M, otra.o).n}`);
    const d = { price: num(o.price, 'el precio', 0.01), rent: num(o.rent, 'la renta'), hc: num(o.hc, 'el costo de construir'), col: Number.isInteger(o.col) && o.col >= 0 && o.col < 10 ? o.col : 9 };
    const x = Math.max(1, Math.round(aComun(t, d.price) / (o.secreto ? 2 : 1))), ay = PO.ayuda(M, p, 'compra', x), c = alcanza(M, conAy(p, ay), x);
    if (o.secreto) gasta(M, p, 'b19');
    PO.deposita(M, p, 'compra', ay); mov(M, p, null, c, 'Compra de ' + n);
    M.vend = (M.vend || 0) + 1; M.props.push({ id: 'q' + M.seq++, n, b: t.id, ...d, h: 0, mort: 0, o: p.id });
    aviso(M, `${p.n} compró ${n} por {$}`, { k: 'compra', c, de: p.id });
    return { folio: M.tx[0].f };
  },
  corregir(M, p, o) {
    admin(M, p); const q = M.props.find((x) => x.id === o.id) || no('Esa propiedad ya no existe'); if (q.rs) no('Corrige la escritura del tablero'); if (q.h || q.mort) no('Quita construcciones e hipoteca antes de corregir'); const v = { rent: num(o.rent, 'la renta'), hc: num(o.hc, 'el costo de construir') }; Object.assign(q, v); aviso(M, `El administrador corrigió ${q.n}`);
  },
  casa(M, p, o) {
    const q = mia(M, p, o.id), c = Math.round(pq(M, q, q.hc)), g = delColor(M, q), tc = topeObra(M, q), permiso = q.h < tc || p.ofe.includes('f05'), suelto = p.obra || p.ofe.includes('f05');
    if (q.mort) no('Está hipotecada'); if (!c) no('Esta propiedad no lleva construcciones');
    if (!o.vende && M.sub?.prop && g.concat(q).some((x) => x.id === M.sub.prop)) no('Se está subastando una de ese color');
    if (o.vende) { if (!q.h) no('No tiene construcciones'); if (q.rv === (M.tiro?.n || 0) + 1) { if (!apurado(M, p)) no('Es nueva. Véndela en el siguiente tiro'); p.rv = q.rv; } 
      const de = q.h, r = reglaDe(tab(M, q.b)); q.h = de - 1; const n = de - q.h, gr = Math.min(q.gr || 0, n), x = Math.round(c * devuelta(tab(M, q.b))); if (gr) q.gr -= gr; if (q.gz) q.gz = Math.min(q.gz, q.h); if (n > gr) ingresa(M, q, (n - gr) * (r.arriba ? pq(M, q, Math.ceil(q.hc / 2)) : x), 'Vender construcción en ' + q.n); }
    else {
      if (q.h >= (q.hm || 5)) no('Ya no se puede construir más'); if (!permiso && !p.obra) no(tc ? 'Para poner más, tienes que mandar en todo el color' : 'Primero completa todo el color o compra una parte de las que faltan'); if (!suelto && !estaAhi(M, p, q)) no(`En esta mesa construyes cuando tu ficha está en la propiedad. No estás en ${q.n}`); if (esperaObra(M, q, p)) no('Con socios, solo sube un nivel por tiro');
      { const hip = g.concat(!suelto && q.i !== undefined && !q.li && 'cdn'.includes(q.k || '-') ? M.props.filter((x) => x.b === q.b && x.col === q.col && 'cdn'.includes(x.k || '-') && (!sinColor(M) || x.o === p.id)) : []).find((x) => x.mort); if (hip) no(`${hip.n} está hipotecada. ${hip.o === p.id ? 'Quita primero esa hipoteca' : 'Nadie construye en ese color hasta que su dueño quite la hipoteca'}`); }
      if (!permiso) { p.obra--; q.gz = (q.gz || 0) + 1; } else if (p.ofe.includes('f01')) q.gr = (q.gr || 0) + 1; else if (p.obra && q.rs) { p.obra--; q.gz = (q.gz || 0) + 1; } else { if (p.rv === (M.tiro?.n || 0) + 1 && con(M, 'f01', p)) no('Acabas de vender una nueva. Construye en el siguiente tiro'); PO.deposita(M, p, 'compra', PO.ayuda(M, p, 'compra', Math.floor((c * parte(q, p.id)) / 100))); const a = M.tx[0]; gastan(M, q, p, con(M, 'f01', p), c, 'Construir en ' + q.n); if (con(M, 'f01', p)) q.rv = (M.tiro?.n || 0) + 1; if (trae(M, p, 'punos') && (reglaDe(tab(M, q.b)).arriba ? Math.ceil(q.hc / 2) / q.hc : devuelta(tab(M, q.b))) + NUM.punos / 100 <= 1) premia(M, p, 'punos', (pagado(M, p, a, (z) => z.a === p.id && !z.b) * NUM.punos) / 100); } q.h++; if (conSocios(q)) q.ob = turnoObra(M, p);
      if (M.sin && !p.pow && !q.rc && p.rec !== p.vuelta && /^t-marvel/.test(tab(M, q.b).ed)) { q.rc = 1; p.pow = 1; p.rec = p.vuelta; aviso(M, `${p.n} también recargó el poder de su héroe`); }
    }
    const hotel = q.h > 4 || (o.vende && q.h === 4), une = (q.hm || 5) === 1, fondo = hotel ? 'hoteles' : 'casas'; if (pieza(q) && (o.vende || !p.inv[fondo])) jala(M, fondo, (o.vende ? -1 : 1) * (hotel ? 0.06 : 0.02)); if (pieza(q) && (o.vende || !p.inv.cmx)) jala(M, 'cmx', (o.vende ? -1 : 1) * 0.02);
    const dice = une ? 'una mejora' : hotel ? 'un hotel' : 'una casa', ya = M.tmp?.cartas.find((x) => x.h); if (!o.vende && M.tmp) { if (ya) { ya.t += ', ' + q.n; ya.x = ''; } else M.tmp.cartas.push({ m: une ? 'Mejora' : hotel ? 'Nuevo hotel' : 'Nueva casa', c: '#0a5aa8', t: q.n, x: une || hotel ? '' : `Ya tiene ${q.h} ${q.h > 1 ? 'casas' : 'casa'}`, h: une ? 1 : q.h }); }
    aviso(M, `${p.n} ${o.vende ? 'vendió' : 'puso'} ${dice} en ${q.n}`, { k: 'compra', de: p.id });
  },
  // Una persona con parte propone una casa u hotel en una propiedad. Solo se construye si aceptan todos los que ponen dinero.
  obra(M, p, o) {
    const libre = (w, c) => tieneObra(M, w, c), r = o.q === 'pide' ? null : M.obras.find((x) => x.id === o.id) || no('Esa propuesta ya no existe'), fuera = () => { M.obras = M.obras.filter((x) => x !== r); };
    if (o.q === 'pide') {
      const z = propone(M, p).find((x) => x.b === o.b && x.col === o.col) || no('Para proponer, todas las de ese color deben tener dueño y tú una parte'); if (z.hip) no(`${z.hip} está hipotecada. Primero hay que quitar esa hipoteca`); const e = (o.i === undefined ? z.ops : z.uno.find((x) => x.i === o.i)?.ops || no('Esa propiedad no puede llevar más ahora')).find((x) => x.h === o.h) || no('Escoge qué quieres construir'); if (M.obras.some((x) => x.b === o.b && x.col === o.col)) no('Ya hay una propuesta para ese color'); if (e.corto) no('No te alcanza para tu parte');
      const d = obraDe(M, o.b, o.col, o.h, p.id, o.i); M.obras.push({ id: 'o' + M.seq++, de: p.id, b: o.b, col: o.col, ...(o.i === undefined ? {} : { i: o.i }), h: o.h, si: { [p.id]: 1 + d.cs[p.id] }, firma: d.firma }); return void aviso(M, `${p.n} propone poner ${e.d} en ${nomObra(d.l)}`);
    }
    const d = obraViva(M, r); if (!d) { fuera(); return; } if (!d.gente.includes(p.id)) no('Esa propuesta no es para ti');
    if (o.q === 'no') { fuera(); return void aviso(M, r.de === p.id ? `${p.n} quitó su propuesta de construir en ${nomObra(d.l)}` : `${p.n} no quiso construir en ${nomObra(d.l)}`); }
    if (o.q !== 'si') no('Acción desconocida'); if (r.si[p.id]) no('Ya aceptaste'); if (o.v >= 0 && d.cs[p.id] > o.v * 1.05 + 1) no('El precio acaba de cambiar. Revísalo y vuelve a tocar'); if (d.cs[p.id] > libre(p, d.cs[p.id])) no('No te alcanza para tu parte'); if (d.todo.some((q) => q.id === M.sub?.prop)) no('Se está subastando una de ese color'); r.si[p.id] = 1 + d.cs[p.id]; const caro = d.gente.filter((id) => r.si[id] && d.cs[id] > (r.si[id] - 1) * 1.05 + 1); if (caro.length) { caro.forEach((id) => delete r.si[id]); return void aviso(M, `Construir en ${nomObra(d.l)} ya cuesta más. ${caro.map((id) => jug(M, id).n).join(', ')}: falta que contesten otra vez`); } if (d.gente.some((id) => !r.si[id])) return;
    const tn = (M.tiro?.n || 0) + 1; for (const id of d.gente) { const w = jug(M, id); if (presoObra(M, w)) no(`${w.n} está en ${NOMSITIO[w.sitio]} y no puede construir`); if (d.cs[id] && w.rv === tn && con(M, 'f01', w)) no(`${w.n} acaba de vender una nueva. Construyan en el siguiente tiro`); }
    const corto = d.gente.map((id) => jug(M, id)).find((w) => d.cs[w.id] > libre(w, d.cs[w.id])); if (corto) { if (corto.id === r.de) fuera(); else delete r.si[corto.id]; return void aviso(M, `A ${corto.n} ya no le alcanza para construir en ${nomObra(d.l)}`); }
    fuera(); const n = nomObra(d.l), que = queObra(d.l[0], r.h), hotel = r.h > 4, une = (d.l[0].hm || 5) === 1, fondo = hotel ? 'hoteles' : 'casas'; for (const id of d.gente) if (d.cs[id]) { const w = jug(M, id), c = d.cs[id], b = con(M, 'f01', w), t = tab(M, r.b); PO.deposita(M, w, 'compra', PO.ayuda(M, w, 'compra', c)); mov(M, w, b, c, 'Construir en ' + n, { real: 1 }); if (b) d.l.forEach((q) => { q.rv = tn; }); if (!b && trae(M, w, 'punos') && (reglaDe(t).arriba ? 0.5 : devuelta(t)) + NUM.punos / 100 <= 1) premia(M, w, 'punos', (c * NUM.punos) / 100); } for (const [e, c] of Object.entries(d.ce)) NE.caja(M, { e }, -c);
    let sube = 0; for (const q of d.l) { sube += r.h - q.h; if (d.gr) q.gr = (q.gr || 0) + r.h - q.h; q.h = r.h; q.ob = turnoObra(M, p); } if (M.tmp) M.tmp.obra = 1; if (!d.gente.some((id) => jug(M, id).inv.cmx)) jala(M, 'cmx', Math.min(0.1, 0.02 * sube)); if (!une && !d.gente.some((id) => jug(M, id).inv[fondo])) jala(M, fondo, hotel ? 0.06 : 0.02); M.tmp?.cartas.push({ m: une ? 'Mejora' : hotel ? 'Nuevo hotel' : sube > 1 ? 'Nuevas casas' : 'Nueva casa', c: '#0a5aa8', t: n, x: 'Entre socios', h: r.h }); aviso(M, `${d.gente.map((id) => jug(M, id).n).join(', ').replace(/, ([^,]*)$/, ' y $1')} pusieron ${que} en ${n}`, { k: 'compra', de: r.de });
  },
  // Una casa en una sola propiedad del color: la que lleva menos. Al vender, la que lleva más. La app nueva manda «casa» con la propiedad que escogiste.
  casas(M, p, o) {
    const q = M.props.find((x) => x.o === p.id && x.b === o.b && x.col === o.col && pieza(x) && (o.vende ? x.h : topeObra(M, x))) || no(o.vende ? 'No tiene construcciones' : 'Primero completa todo el color o compra una parte de las que faltan'), g = delColor(M, q), h = g.map((x) => x.h); if (!o.vende && M.casas === 'caer' && !p.ofe.includes('f05')) { const w = (p.obra ? g.reduce((a, x) => (x.h < a.h ? x : a)) : g.find((x) => estaAhi(M, p, x))) || no('En esta mesa construyes cuando tu ficha está en la propiedad'); return OPS.casa(M, p, { id: w.id }); } const z = o.vende ? Math.max(...h) : Math.min(...h);
    if (o.vende ? !z : z >= topeObra(M, q)) no(o.vende ? 'No tiene construcciones' : z >= (q.hm || 5) ? 'Ya no se puede construir más' : 'Para poner más, tienes que mandar en todo el color'); OPS.casa(M, p, { id: g.find((y) => y.h === z).id, vende: o.vende });
  },
  hipoteca(M, p, o) {
    const q = mia(M, p, o.id), r = reglaDe(tab(M, q.b)), x = conObra(M, q); if (x) no(`Vende primero las construcciones de ${x.n}`); if (!q.mort && r.hip === 0) no(r.vende ? 'En esta caja no hay hipotecas: se la puedes vender al banco' : 'En esta caja no hay hipotecas'); if (M.sub?.prop === q.id) no('Se está subastando'); if (q.k === 'e' || q.k === 'x') no('Esta propiedad no se hipoteca');
    if (q.mort) { const d = q.price * (q.pf ?? 1) * (r.lib || 0.55), c = pq(M, q, r.sube ? Math.ceil(Math.round(d) / r.sube) * r.sube : d); gastan(M, q, p, null, c, 'Quitar hipoteca de ' + q.n, Math.floor((c * (100 - suma(partes(q)))) / 100)); } else ingresa(M, q, pq(M, q, (q.price * (q.pf ?? 1)) / 2), 'Hipoteca de ' + q.n);
    q.mort = q.mort ? 0 : 1; aviso(M, `${p.n} ${q.mort ? 'hipotecó' : 'quitó la hipoteca de'} ${q.n}`);
  },
  carta(M, p) {
    if (p.carta) no('Ya tienes una carta por jugar'); if (tab(M, p.tab).cas) enCasilla(M, p, ['F', 'A']);
    p.carta = M.deck.shift() || no('No quedan cartas en el mazo');
    salio(M, p);
  },
  // La carta se toma de la caja. Aquí solo se apunta lo que pidió.
  fisica(M, p, o) {
    if (p.jail) no('Estás en la cárcel'); const t = tab(M, p.tab), cs = t.cas, rica = !!cs && !!p.fort && typeof cs[p.pos] === 'number', f = rica ? { k: 'carta', n: 'Fortuna' } : fisicaDe(t, p.pos), q = o.q, nom = f?.n || 'tu caja', por = 'Carta: ' + (f?.n || 'de la caja'), a = M.tx[0];
    if (cs) { if (p.usa === 2) no('Ya terminaste tu turno'); if (!p.usa) no('Primero tira los dados'); if (f?.k !== 'carta') no('Tu ficha no está en una casilla de carta'); if (!rica && p.hecho) no('Ya jugaste esta casilla'); }
    const cierra = () => { if (!cs) p.ubica = 0; else if (rica) p.fort = 0; else enCasilla(M, p, [String(cs[p.pos])]); }, di = (m, x = {}) => aviso(M, m, { k: 'carta', de: p.id, ...x }), oro = () => { if (trae(M, p, 'ojo')) premia(M, p, 'ojo', (pagado(M, p, a, (z) => z.por === por && (z.a === p.id || z.b === p.id)) * NUM.ojo) / 100); };
    if (q === 'otra') { PO.carta(M, p, 'strange'); return void di(`${p.n} regresó el tiempo y toma otra carta`); }
    if (q === 'anula') { PO.carta(M, p, 'cap'); cierra(); return void di(`A ${p.n} le tocó una carta mala, pero su escudo la anuló`); }
    if (q === 'cobro') { const c = cantidad(M, p, o.x); cierra(); mov(M, null, p, c, por); di(`${p.n} cobró del banco {$}: ${por}`, { k: 'pago', c }); return void oro(); }
    if (q === 'pago') { const c = casi(M, p, cantidad(M, p, o.x)); cierra(); mov(M, p, null, c, por); di(`${p.n} pagó al banco {$}: ${por}`, { k: 'pago', c }); return void oro(); }
    if (q === 'todos') { const c = cantidad(M, p, o.x); cierra(); for (const r of vivos(M)) if (r !== p) mov(M, r, p, c, por); di(`${p.n} recibe {$} de todos sus rivales: ${por}`, { c: c * (vivos(M).length - 1) }); return void oro(); }
    if (q === 'doy') { const c = cantidad(M, p, o.x), l = vivos(M).filter((r) => r !== p); const ca = Math.floor(casi(M, p, c * l.length) / l.length); cierra(); for (const r of l) mov(M, p, r, ca, por); di(`${p.n} le da {$} a cada rival: ${por}`, { c }); return void oro(); }
    if (q === 'anda' || q === 'va') {
      if (!cs) no('Mueve tu ficha y dime dónde caíste'); const L = cs.length; let k = o.n;
      if (q === 'anda') { if (!Number.isInteger(k) || !k || Math.abs(k) > 12) no('Escoge de 1 a 12 casillas'); }
      else { if (!Number.isInteger(o.pos) || !(o.pos in cs) || o.pos === p.pos) no('Elige otra casilla'); k = o.sal === 0 && o.pos && o.pos < p.pos ? o.pos - p.pos : (o.pos - p.pos + L) % L; }
      cierra(); p.atras = 0; if (q === 'va' && k < 0) di(`${p.n} con su carta, va directo a ${typeof cs[o.pos] === 'number' ? escritura(t, cs[o.pos]).n : nomCas(t, cs[o.pos], o.pos)}`, { k: 'turno' }); else di(`${p.n} con su carta, ${k > 0 ? 'avanza' : 'retrocede'} ${Math.abs(k)}`, { k: 'turno' }); return void anda(M, p, k);
    }
    if (q === 'carcel') { cierra(); return void encierra(M, p); }
    if (q === 'turno') { cierra(); return void pierdeT(M, p, 1); }
    if (q === 'tira') { if (M.tiro?.p !== p.id || M.tiro.libre) no('Solo en tu turno'); cierra(); M.tmp.otra = 1; M.tiro.d = 1; return void di(`${p.n} tira otra vez por su carta`, { k: 'turno' }); }
    if (q === 'guarda') { cierra(); return void di(`${p.n} se guarda su carta de ${nom}`); }
    if (q === 'nada') { cierra(); return void di(`${p.n} ya leyó su carta de ${nom}`); }
    no('Acción desconocida');
  },
  // La pelea contra un villano: la carta es de la caja. La app tira los dados y mueve el dinero.
  vs(M, p, o) {
    const t = tab(M, p.tab), f = fisicaDe(t, p.pos); if (p.jail) no('Estás en la cárcel'); if (p.usa === 2) no('Ya terminaste tu turno'); if (!p.usa || f?.k !== 'vs') no('Tu ficha no está en una pelea'); if (p.hecho) no('Ya jugaste esta casilla');
    if (o.q === 'tira') { if (p.vs?.d) no('Ya tiraste para esta pelea'); const d = [dado(), dado()]; p.vs = { d, m: p.vs?.m || 0 }; M.tmp.dados = d; M.tmp.pelea = 1; return void aviso(M, `${p.n} saca ${d[0] + d[1]} puntos en su pelea`, { k: 'turno', de: p.id }); }
    if (o.q !== 'gana' && o.q !== 'pierde') no('Acción desconocida'); const g = o.q === 'gana', x = o.x === 0 ? 0 : cantidad(M, p, o.x), c = g || !x ? x : casi(M, p, x), por = 'Pelea: ' + f.n; enCasilla(M, p, ['N']); delete p.vs;
    if (c) { if (g) mov(M, null, p, c, por); else { mov(M, p, null, c, por, { seco: 1 }); M.bang += c; } } // lo que pierdes se junta en BANG
    aviso(M, g ? `${p.n} le ganó al villano${c ? ' y cobra {$}' : ''}` : `${p.n} perdió contra el villano${c ? ' y paga {$}' : ''}`, { k: c ? 'pago' : 'turno', ...(c ? { c } : {}), de: p.id }); pega(M, p, { pe: g ? 'g' : 'p' });
  },
  jugar(M, p, o) {
    const id = p.carta || no('No tienes carta por jugar'), n = carta(M, id)[1];
    if (o.modo === 'cambiar') { const l = id.includes('/') ? M.mz[id.slice(0, id.lastIndexOf('/'))] : M.deck; if (!l.length) no('No quedan cartas'); PO.carta(M, p, 'strange'); p.carta = l.shift(); l.push(id); salio(M, p); return; }
    // Hay cartas que piden algo que nadie tiene: se dejan sin efecto para no atorar el turno.
    if (o.modo === 'nada') { const c = carta(M, id); if (c[3] !== 'X') no('Esa carta sí se puede jugar'); if (!c[4]) { const N = structuredClone(M), q = N.pl.find((z) => z.id === p.id); let sirve = 1; try { q.carta = null; aplicarCarta(N, q, id, {}); } catch (e) { if (!(e instanceof Falla)) throw e; sirve = 0; } if (sirve) no('Esa carta sí se puede jugar'); } devuelve(M, id); p.carta = null; aviso(M, `${p.n} no pudo usar ${n}`); return; }
    if (o.modo === 'anular') { PO.carta(M, p, 'cap'); devuelve(M, id); p.carta = null; aviso(M, `${p.n} anuló ${n}`); return; }
    if (o.modo === 'pasar') {
      const q = jug(M, o.a); if (q === p) no('Elige a otro jugador'); if (q.carta) no(`${q.n} ya tiene una carta por jugar`);
      gasta(M, p, 'b20'); q.carta = id; p.carta = null; aviso(M, `${p.n} le pasó su carta a ${q.n}`); return;
    }
    { const z = carta(M, id); if (p.jail && ('nqv'.includes(z[3]) || id === 'b21' || (z[3] === 'X' && MUEVEN.includes(z[5])))) { p.carta = null; devuelve(M, id); return aviso(M, `${p.n} está preso: ${n} no lo mueve`); } }
    p.carta = null; { const a = M.tx[0]; aplicarCarta(M, p, id, o); if (trae(M, p, 'ojo')) premia(M, p, 'ojo', (pagado(M, p, a, (z) => (z.por === 'Carta: ' + n || (z.por === n && DINERO.includes(carta(M, id)[5]))) && (z.a === p.id || z.b === p.id)) * NUM.ojo) / 100); }
    aviso(M, `${p.n} ${carta(M, id)[3] === 'h' ? 'guardó una carta' : 'jugó ' + n}`);
  },
  usar(M, p, o) {
    if (['b18', 'b19', 'b20'].includes(o.id)) no('Esa carta se usa al pagar renta, comprar o sacar carta');
    const n = p.held.includes(o.id) ? carta(M, o.id)[1] : no('No tienes esa carta'); if (o.id === 'b17' || carta(M, o.id)[4] === 'libre') { if (p.cel) no('En la Súper Cárcel no sirve'); if (p.sitio) no('Aquí no sirve'); if (p.jail) sale(M, p); } gasta(M, p, o.id); aviso(M, `${p.n} usó ${n}`);
  },
  inventar(M, p, o) {
    if (M.cust.length >= 40) no('Máximo 40 cartas propias');
    const k = ['m', 'e', 'h', 't'].includes(o.k) ? o.k : no('Elige el efecto');
    const x = k === 'm' || k === 'e' ? cantidad(M, p, Math.abs(num(o.x, 'la cantidad', -1e12))) / SAL * (o.x < 0 ? -1 : 1) : 0;
    const c = ['c' + M.seq++, txt(o.n, 40, 'el título'), txt(o.d, 160, 'el texto'), k, x];
    if (k === 'm' || k === 'e') (M.cx ??= {})[c[0]] = [p.tab, num(o.x, 'la cantidad', -1e12)];
    M.cust.push(c); M.deck.splice(randomInt(M.deck.length + 1), 0, c[0]); aviso(M, `${p.n} agregó una carta al mazo`);
  },
  tablero(M, p, o) { if (M.pl[0] !== p) no('Solo quien creó la mesa agrega tableros'); const crece = M.uq && !M.uni, v0 = M.tab[0]; if (!crece) { const t = nuevoTablero(M, o); if (M.uni) t.sal = (v0.sal * t.ini) / v0.ini; return aviso(M, `Se agregó ${t.n}`); } for (const q of M.pl) q.antes9 = dinero(v0, q.bal); M.uni = 1; let t; try { t = nuevoTablero(M, o); } finally { M.uni = 0; }
    for (const q of M.pl) { const d = (100 - (((q.bal % 100) + 100) % 100)) % 100; if (d) mov(M, null, q, d, 'Ajuste a pesos enteros', { seco: 1, callado: 1 }); }
    M.uni = 1; for (const z of Object.values(M.cx || {})) if (z[1]) z[1] = Math.sign(z[1]) * Math.max(1, Math.round(Math.abs(aComun(tab(M, z[0]), z[1])) / 100)); if (M.sub) { const s = M.sub; for (const k of ['min', 'paso', 'c']) if (s[k]) s[k] = alPeso(M, s[k]); for (const k of Object.keys(s.of || {})) if (s.of[k]) s.of[k] = alPeso(M, s.of[k]); } for (const x of M.tab) { x.u = 1; delete x.pod; delete x.sm; } const k = carestia(M.tab); for (const x of M.tab) x.sal = salidaUno(x, k); for (const r of M.pres || []) { r.t = peso(r.t); r.c = peso(r.c); } for (const q of M.pl) cuadra(M, q);
    const I = arranqueUno(M.tab, M.exp.venta) * 100, d = I - M.inicio; if (d > 0) { M.inicio = I; for (const q of vivos(M)) mov(M, null, q, d, 'Dinero por el tablero nuevo', { seco: 1, callado: 1 }); } if (M.tmp) M.tmp.mvs = [];
    aviso(M, `Se agregó ${t.n}${d > 0 ? '. El banco le dio {$} a cada quien' : ''}`, d > 0 ? { c: d } : undefined); },
  bancarrota(M, p) {
    if (vivos(M).length < 2) no('Eres el último jugador');
    // Si debe una renta, todo pasa a quien le debe. Las construcciones se venden al banco a mitad.
    const r = M.req.filter((x) => x.a === p.id && x.prop && !x.venta).sort((a, b) => b.c - a.c)[0], jefe = r && vivos(M).find((x) => x.id === r.de);
    { const r = M.sorp?.r, b = r?.ap?.[p.id]; if (b) { if (!b.casa) { const l = b.d && valen(M, b.d, b.m || 1), c = l ? sumaL(l) : Math.round(b.c * (b.m || 1)); if (c) callado(M, () => mov(M, null, p, c, 'Apuesta devuelta', { real: 1, callado: 1, seco: 1, d: l || undefined })); } delete r.ap[p.id]; } } JU.quiebra(M, p, jefe); NE.quiebra(M, p, jefe); if (p.bal > 0) mov(M, p, jefe || null, p.bal, 'Bancarrota');
    if (jefe) {
      for (const q of M.props.filter((x) => x.o === p.id && !x.s)) { const c = Math.round(pq(M, q, q.h * q.hc) * devuelta(tab(M, q.b))); if (q.h) { q.h = 0; delete q.gr; delete q.gz; if (c) mov(M, null, jefe, c, 'Construcciones de ' + p.n); } cede(M, q, jefe.id); recibe(M, q, jefe); }
      const l = p.held.filter((id) => id === 'b17' || carta(M, id)[4] === 'libre'); jefe.held.push(...l); p.held = p.held.filter((id) => !l.includes(id));
    }
    p.held.concat(p.carta || []).forEach((id) => devuelve(M, id));
    for (const [k] of JOYAS) if (M.joya[k]?.o === p.id) delete M.joya[k]; for (const k of Object.keys(M.art)) if (M.art[k].o === p.id) delete M.art[k];
    M.props = M.props.filter((q) => q.s || q.o !== p.id); for (const q of [...M.props]) if (q.s?.[p.id]) { q.s[p.id] = 0; arregla(M, q); } M.req = M.req.filter((r) => r.de !== p.id && r.a !== p.id); M.tratos = M.tratos.filter((r) => r.de !== p.id && r.a !== p.id); if (M.auto === p.id) M.auto = ''; M.pases = M.pases.filter((x) => x !== p.id); if (M.sub?.de === p.id) M.sub = null;
    Object.assign(p, { out: 1, cayo: M.seq, held: [], carta: null, corr: [], sup: [], ofe: [], bon: [], rul: [], inv: {}, pend: null, jail: 0, sal: 0, sitio: '', cel: '' }); aviso(M, `${p.n} cayó en bancarrota. Sus propiedades ${jefe ? `son de ${jefe.n}` : 'vuelven al banco'}`, { k: 'crisis', de: p.id }); if (vivos(M).length === 1) { M.fin = Date.now(); aviso(M, 'Terminó la partida'); }
  },
  terminar(M, p) { if (M.pl[0] !== p) no('Solo quien creó la mesa puede terminarla'); M.fin = Date.now(); aviso(M, 'Terminó la partida'); },

  // --- Dados y ficha
  // Dos dados con signo propio: uno de cada cuatro sale negativo. La suma dice si la ficha avanza o retrocede. Si la mesa no quiso negativos, los dos siempre avanzan.
  tirar(M, p) {
    if (tab(M, p.tab).mesa) no('En este tablero los dados se tiran en la mesa');
    if (p.sal) no('Primero cobra tu Salida y elige tablero');
    if (p.jail && conExp(M, p)) no('Estás preso: paga o toma una carta');
    if (p.carta) no('Primero juega tu carta'); if (M.req.some((r) => r.a === p.id && r.auto)) no('Primero paga la renta que debes'); if (debeImp(M, p) && !p.jail) no('Primero paga lo que pide tu casilla'); if (p.bal < 0 && remedio(M, p)) no('Tienes una deuda. Vende o hipoteca algo antes de tirar');
    abreCola(M, p);
    p.doble = ''; M.ultima = null; M.siete = ''; const blanco = p.blanco;
    const d = [0, 0].map(() => (randomInt(6) + 1) * (p.blanco || M.rojos === 0 || randomInt(4) ? 1 : -1)), a = d.map(Math.abs), extra = p.mas, z0 = d[0] + d[1] + extra, poco = M.rojos === 0 && a[0] + a[1] < 6, gira = !!p.voltea && (poco || z0 < 0), z = gira ? Math.abs(z0) * (poco ? 2 : 1) : z0, par = a[0] === a[1], t = tab(M, p.tab); const suerte = () => { if (par && trae(M, p, 'suertudo')) premia(M, p, 'suertudo', NUM.suertudo * 100); };
    p.dado = d; p.usa = 1; p.mas = 0; p.blanco = 0; if (gira) p.voltea = 0; M.tmp.dados = d; M.tmp.tira = [p.id, d, blanco || extra || gira || p.voltea ? 1 : 0]; if (p.quieta) M.giro = (M.giro || 0) + 1; const que = (extra ? `con ${extra > 0 ? '+' : '−'}${Math.abs(extra)} extra, ` : '') + (gira ? 'con rumbo fijo, ' : '') + ( z > 0 ? `avanza ${z}` : z < 0 ? `retrocede ${-z}` : 'no se mueve');
    suerte(); if (a.includes(6)) premio(M, p, 'trota', 50, 'Recompensa Trotamundos'); const r = reglaDe(t);
    if (a[0] + a[1] === 7 && con(M, 'f06', p)) M.siete = p.id;
    if (p.jail) {
      M.tmp.preso = 1; const s = celda(M, p), pasa = (par && (s.d === 1 || (s.d === 2 && !p.noches))) || (s.d === 6 && a.includes(6)); let c = 0;
      if (!pasa) {
        if (++p.noches < s.t) { p.mas = extra; p.blanco = blanco; if (gira) p.voltea = 1; return aviso(M, `${p.n} sigue preso`, { k: 'turno', de: p.id }); }
        if (s.n === 'libre') { M.tmp.fijo = 1; sale(M, p); return aviso(M, `${p.n} ya cumplió su castigo: en su próximo tiro juega normal`, { k: 'turno', de: p.id }); }
        c = s.m ? aComun(t, s.m) : aComun(t, fianza(t, p, 0)); pagaFianza(M, p, c);
        if (s.n === 'otra') { M.tmp.otra = M.tmp.fijo = 1; sale(M, p); return aviso(M, `${p.n} paga {$}, sale y tira otra vez`, { k: 'pago', c, de: p.id }); }
      }
      sale(M, p); aviso(M, c ? `${p.n} no pudo salir: paga {$} y ${que}` : `${p.n} sale de la cárcel y ${que}`, { k: 'turno', c, de: p.id });
    }
    else { aviso(M, `${p.n} ${que}`, { k: 'turno', de: p.id }); if (!par) p.dob = 0; else if (++p.dob > 2 && r.tri) { p.dob = 0; M.tmp.triple = 1; const c = aComun(t, r.tri); mov(M, null, p, c, 'Tres dobles seguidos'); aviso(M, `¡Tres dobles seguidos! El banco le paga {$} a ${p.n}`, { k: 'pago', c, de: p.id }); } else if (p.dob >= (r.dob || 3) && !r.tri) { if (p.dob > 2) M.tmp.triple = 1; aviso(M, p.dob > 2 ? 'Tres dobles seguidos' : 'Dos dobles seguidos', { k: 'turno', de: p.id }); return encierra(M, p); } else if (!p.quieta) aviso(M, `${p.n} sacó dobles: tira otra vez`, { k: 'turno', de: p.id }); }
    if (par && M.exp.venta) pide(p, 'venta');
    if (!t.cas) p.vta = Math.max(0, p.vta + z); // sin mapa: así se sabe si ya dio la vuelta
    if ((z < 0 || poco) && trae(M, p, 'reloj')) premia(M, p, 'reloj', NUM.reloj * 100);
    anda(M, p, z);
  },
  // El administrador acomoda la ficha de cualquiera. No cobra Salida ni renta. Si estaba en la cárcel, la saca.
  colocar(M, p, o) {
    admin(M, p); const q = o.a ? jug(M, o.a) : p, t = tab(M, o.tab || q.tab), c = t.cas;
    if (c ? !Number.isInteger(o.pos) || !(o.pos in c) : o.pos !== undefined) no('Esa casilla no existe');
    const de = tab(M, q.tab); if (q.jail) suelta(q); q.tab = t.id; q.pos = c ? o.pos : 0; q.usa = c ? 1 : 0; q.sal = 0; q.hecho = 0; q.ubica = 0; q.ult = ''; q.imp = 0; q.pend = null; q.fort = 0; if (q.jail) suelta(q); aviso(M, `El administrador acomodó la ficha de ${q.n}`, de.id === t.id ? undefined : { k: 'turno', de: q.id, ...viaje(de, t) });
  },
  // Al leer el código de una casilla: coloca la ficha, avisa a todos y manda la renta. Leerlo dos veces no cobra dos veces.
  caigo(M, p, o) {
    if (p.jail) no('Estás en la cárcel'); const t = tab(M, o.tab); if (t.id !== p.tab) no(`Estás en ${tab(M, p.tab).n}. Cambia de tablero primero`); if (p.sal) no('Primero cobra tu Salida');
    const c = t.cas, x = Number.isInteger(o.pos) ? o.pos : c && typeof o.i === 'number' ? c.indexOf(o.i) : -1;
    if (x >= 0) { if (!c || x >= c.length) no('Esa casilla no existe'); if (p.ult === lugar(p, t, x)) return; const dio = x < p.pos && (o.sal || x === 0) && !(M.tiro && p.scob === M.tiro.n); p.pos = x; p.usa = 1; p.hecho = 0; if (dio) { p.sal = x === 0 && reglaDe(t).exacta ? 2 : 1; p.imp = 0; p.fort = 0; p.ult = lugar(p, t, x); return void aviso(M, `${p.n} pasó por Salida y va a cobrar`, { k: 'turno', de: p.id }); } return cae(M, p); }
    if (!lista(M, t).includes(o.i)) no('Esa propiedad no está en este tablero'); const l = lugar(p, t, 'i' + o.i); if (p.ult === l) return; p.ult = l; llega(M, p, t, o.i);
  },
  // El jugador escoge su casilla en el catálogo. Todos ven el aviso, y no sirve para brincarse un pago.
  aqui(M, p, o) {
    const t = tab(M, o.tab), c = t.cas, x = Number.isInteger(o.pos) ? o.pos : c ? c.indexOf(typeof o.i === 'number' ? o.i : EXTRA.find((e) => e[0] === o.i)?.[3]) : -1;
    if (p.jail) no('Estás en la cárcel'); if (p.sal) no('Primero cobra tu Salida'); if (p.carta) no('Primero juega tu carta');
    if (M.req.some((r) => r.a === p.id && r.auto)) no('Primero paga la renta que debes. Si la app se equivocó, que la cancele quien te cobra'); if (debeImp(M, p)) no('Primero paga lo que pide tu casilla. Si la app se equivocó, el administrador acomoda tu ficha');
    if (o.pos === undefined ? !lista(M, t).includes(o.i) : !c || !(x in c)) no('Esa casilla no está en este tablero');
    if (t.id === p.tab && x >= 0 && p.usa && p.pos === x) return; if (t.id === p.tab && x < 0 && p.ult === lugar(p, t, 'i' + o.i)) return;
    const que = x >= 0 ? nomCas(t, c[x], x) : escritura(t, o.i).n; p.pend = null; p.fort = 0; p.ult = '';
    const de = tab(M, p.tab); if (t.id !== p.tab) { p.tab = t.id; p.pos = 0; p.usa = 0; }
    aviso(M, `${p.n} puso su ficha a mano en ${que}, de ${t.n}`, { k: 'turno', de: p.id, ...viaje(de, t) });
    return OPS.caigo(M, p, x >= 0 ? { tab: t.id, pos: x, sal: o.sal } : { tab: t.id, i: o.i });
  },
  impuesto(M, p, o) { if (o.poder) PO.sirve(p, 1); const t = tab(M, p.tab), r = reglaDe(t), enc = t.cas && 'IL'.includes(t.cas[p.pos]); if (enc && duenoDe(M, t.id, t.cas[p.pos] === 'I' ? 'x0' : 'x1')) no('Esta casilla ya tiene dueño: se le paga a él'); if (o.diez && !(enc && r.diez === p.pos)) no('Aquí no se puede pagar 10 %. Paga la cantidad que dice la casilla');
    // El 10 % es de tu dinero más el precio de tus propiedades y construcciones.
    const x = o.diez ? Math.round((Math.max(0, p.bal) + M.props.reduce((a, q) => a + (pq(M, q, q.price + q.h * q.hc) * parte(q, p.id)) / 100, 0)) / 10) : Math.round(aComun(t, enc ? pagoCasilla(t, p.pos) : escala(t.ini, 200))), que = enc ? nomCas(t, t.cas[p.pos], p.pos) : 'Impuesto', bote = enc && t.ed === 't-novelty'; const ay = PO.ayuda(M, p, 'renta', x, o.poder); if (!p.hecho && x > p.bal + ay.t && remedio(M, p)) alcanza(M, conAy(p, ay), x); enCasilla(M, p, ['I', 'L']); p.imp = 0; PO.deposita(M, p, 'renta', ay); mov(M, p, null, x, que, { seco: bote }); if (bote) M.term += x; else M.tmp.multa = [p.id, x, t.id]; aviso(M, `${p.n} pagó {$}: ${que}`, { k: 'pago', c: x, de: p.id }); return { folio: M.tx[0].f }; },
  volar(M, p, o) {
    const t = tab(M, p.tab), d = o.tab === undefined ? t : tab(M, o.tab), otro = d !== t; if (!t.cas?.includes('V')) no('Este tablero no tiene vuelos');
    const i = d.cas ? d.cas.indexOf(o.i) : -1; if (!Number.isInteger(o.i) || !d.cat[o.i] || (d.cas && i < 0)) no('Elige una propiedad');
    if (!otro && i === p.pos) no('Elige otra casilla'); const b = boleto(M, p), x = b.c, ay = PO.ayuda(M, p, 'vuelo', x), c = x && alcanza(M, conAy(p, ay), x), r = reglaDe(t);
    enCasilla(M, p, ['V']); PO.deposita(M, p, 'vuelo', ay); if (c) mov(M, p, b.a, c, 'Vuelo');
    if (otro) { Object.assign(p, { tab: d.id, pos: d.cas ? i : 0, sal: 0, atras: 0, ubica: 0, pend: null, fort: 0, imp: 0, ult: '' }); aviso(M, `${p.n} voló a ${d.cat[o.i].n}, de ${d.n}. Al volar no se cobra Salida`, { k: 'turno', de: p.id, ...viaje(t, d) }); if (d.cas) return cae(M, p); p.ult = lugar(p, d, 'i' + o.i); return llega(M, p, d, o.i); }
    if (r.anda) { aviso(M, `${p.n} se va a ${t.cat[o.i].n}`, { k: 'turno', de: p.id }); return anda(M, p, (i - p.pos + t.cas.length) % t.cas.length); }
    p.pos = i; aviso(M, `${p.n} voló a ${t.cat[o.i].n}`, { k: 'turno', de: p.id }); cae(M, p);
  },
  // Transportes de Wakanda: avanzas hasta antes del siguiente.
  tramo(M, p, o) { const t = tab(M, p.tab), l = reglaDe(t).tramo; if (!l?.includes(p.pos)) no('Tu ficha no está en un transporte'); if (!Number.isInteger(o.n) || o.n < 1 || o.n > 7) no('Elige de 1 a 7 casillas'); enCasilla(M, p, ['N']); aviso(M, `${p.n} avanza ${o.n} en ${nomCas(t, 'N', p.pos)}`, { k: 'turno', de: p.id }); anda(M, p, o.n); },
  forzar(M, p, o) {
    const a = prestable(M, mia(M, p, o.mia)), b = entera(M, M.props.find((q) => q.id === o.suya && q.o !== p.id) || no('Elige una propiedad de un rival'));
    
    enCasilla(M, p, ['X']); const d = b.o, casas = tumba(M, b); cede(M, a, d); cede(M, b, p.id); aviso(M, `${p.n} cambió ${a.n} por ${b.n}${casas ? `. El banco le regresó a ${jug(M, d).n} lo que costó lo construido ahí` : ''}`, { k: 'compra', de: p.id }); PO.cobro(M, p, 'forzar');
  },
  tarjeta(M, p, o) { if (!['', 'trota', 'viaja', 'ahorra', 'gasta'].includes(o.v)) no('Elige una tarjeta'); if (o.v && vivos(M).some((q) => q !== p && q.tar === o.v)) no('Otro jugador ya tiene esa tarjeta'); if (p.tar && p.usa && p.tar !== o.v) no('Ya empezaste: te quedas con tu tarjeta'); p.tar = o.v; },
  especial(M, p, o) {
    const t = tab(M, p.tab), m = (MAZOS[t.ed] || []).find((x) => x.id === o.m) || no('Este tablero no tiene ese mazo'), k = t.id + '/' + m.id;
    if (p.carta) no('Ya tienes una carta por jugar');
    if (m.cas) enCasilla(M, p, m.cas); if (m.prop && t.cas && p.usa) { if (!p.fort) no('Hay una carta de Fortuna en cada propiedad: la toma el primero que cae'); p.fort = 0; }
    M.mz[k] ??= revolver(m.cartas.map((_, i) => k + '/' + i)); p.carta = M.mz[k].shift() || no('No quedan cartas en ese mazo');
    salio(M, p);
  },
  // Pone nombre y precio reales a una escritura de ejemplo, para toda la mesa.
  renombrar(M, p, o) {
    admin(M, p);
    const t = tab(M, o.tab), e = (Number.isInteger(o.i) && t.cat[o.i]) || no('Elige una propiedad'), n = txt(o.n, 40, 'el nombre'), price = num(o.price, 'el precio', 0.01), rent = num(o.rent, 'la renta');
    corrige(M, e, n, price, rent, o);
    const q = duenoDe(M, t.id, o.i); if (q) { q.n = n; q.price = price; q.rs = [...e.rs]; q.hc = e.hc; if (e.g !== undefined) q.g = e.g; }
    aviso(M, `${p.n} actualizó la escritura de ${n}`);
  },
  repartir(M, p, o) { if (M.pl[0] !== p) no('Solo quien creó la mesa reparte dinero'); const c = cantidad(M, p, o.x); for (const q of vivos(M)) mov(M, null, q, c, 'Reparto del banco'); M.tmp.mvs = []; aviso(M, 'El banco repartió {$} a cada quien', { k: 'pago', c, de: p.id, todos: 1 }); },

  // --- Intercambios y subastas
  trato(M, p, o) {
    const pcs = (z) => (z && typeof z === 'object' && !Array.isArray(z) ? z : {}), PD = pcs(o.pd), PP = pcs(o.pp), sale = (l, d, pc) => [...new Set(Array.isArray(l) ? l : [])].slice(0, 28).map((id) => (Object.hasOwn(pc, id) && pc[id] !== 100 ? parteTrato(M, d, id, pc[id]) : prestable(M, mia(M, d, id))).id), solo = (ids, pc) => Object.fromEntries(ids.filter((id) => Object.hasOwn(pc, id) && pc[id] !== 100).map((id) => [id, pc[id]]));
    const q = rival(M, p, o.a), t = tab(M, p.tab), m = mon(t), doy = sale(o.doy, p, PD), pido = sale(o.pido, q, PP);
    const r = { id: 'i' + M.seq++, k: t.id, de: p.id, a: q.id, doy, pido, pd: solo(doy, PD), pp: solo(pido, PP), dx: R(M, aComun(m, num(o.dx || 0, 'lo que das'))), px: R(M, aComun(m, num(o.px || 0, 'lo que pides'))) }; if ((o.dx > 0 && !r.dx) || (o.px > 0 && !r.px)) no('Escribe una cantidad');
    if (doy.some((id) => pido.includes(id))) no('No puedes dar y pedir la misma propiedad');
    if (!r.doy.length && !r.pido.length) no('Elige al menos una propiedad'); if (M.tratos.filter((x) => x.de === p.id).length > 5) no('Tienes muchas propuestas pendientes');
    if (r.dx > 0 && r.dx > p.bal) no('No te alcanza lo que ofreces'); M.tratos.push(r);
  },
  cierre(M, p, o) {
    const r = M.tratos.find((x) => x.id === o.id) || no('Esa propuesta ya no existe'), fuera = () => { M.tratos = M.tratos.filter((x) => x !== r); };
    if (r.a !== p.id && !(r.de === p.id && !o.ok)) no('Esa propuesta no es para ti');
    if (!o.ok) return fuera();
    const PD = r.pd || {}, PP = r.pp || {}, de = jug(M, r.de), A = r.doy.map((id) => (PD[id] ? parteTrato(M, de, id, PD[id]) : prestable(M, mia(M, de, id)))), B = r.pido.map((id) => (PP[id] ? parteTrato(M, p, id, PP[id]) : prestable(M, mia(M, p, id))));
    { const tr = (l, pc, w) => l.reduce((a, q) => a + (!pc[q.id] || parte(q, w.id) + pc[q.id] === 100 ? traspaso(M, q) : 0), 0), z = r.dx - r.px, a = z + tr(B, PP, de), b = -z + tr(A, PD, p); if (a > 0 && a > de.bal) no(`A ${de.n} ya no le alcanza`); if (b > 0 && b > p.bal) no('No te alcanza'); }
    { const v = (l, pc) => l.reduce((a, q) => a + Math.floor((valor(M, q) * (pc[q.id] || 100)) / 100), 0), g = v(B, PP) + r.px - v(A, PD) - r.dx; JU.trato(de, g, `Intercambio con ${p.n}`); JU.trato(p, -g, `Intercambio con ${de.n}`); }
    if (r.dx) mov(M, de, p, r.dx, 'Intercambio', { callado: 1 }); if (r.px) mov(M, p, de, r.px, 'Intercambio', { callado: 1 }); if (M.tmp) M.tmp.mvs = []; fuera();
    A.forEach((q) => { if (PD[q.id]) return pasaParte(M, q, de, p, PD[q.id]); cede(M, q, p.id); recibe(M, q, p); }); B.forEach((q) => { if (PP[q.id]) return pasaParte(M, q, p, de, PP[q.id]); cede(M, q, de.id); recibe(M, q, de); }); if (M.tmp) delete M.tmp.lote; aviso(M, `${de.n} y ${p.n} cerraron un intercambio`, { k: 'compra', de: p.id, solo: [de.id, p.id] });
  },
  subasta(M, p, o) {
    if (M.sub) no('Ya hay una subasta. Espera a que termine');
    const q = o.prop ? prestable(M, mia(M, p, o.prop)) : null, t = tab(M, q ? q.b : p.tab); if (!q) { permitida(M, p, t, o.i); if (novato(M, p, t) && !p.compra && !p.gratis) no('En la primera vuelta de este tablero nadie compra'); } const e = q || libre(M, t, o.i);
    M.sub = remate(M, t, e, { i: q ? null : o.i, prop: q ? q.id : '', mort: q?.mort || 0, de: q ? p.id : '', fin: Date.now() + 30000 }); if (!q && p.pend?.b === t.id && p.pend.i === o.i) p.pend = null;
    aviso(M, `${p.n} abrió la subasta de ${e.n}`, { k: 'subasta', de: p.id });
  },
  puja(M, p, o) {
    const s = M.sub; if (!s || s.id !== o.id) no('Esa subasta ya terminó'); if (s.de === p.id) no('No puedes ofrecer por lo tuyo'); if (p.jail && celda(M, p).u) no('En la cárcel no puedes ofrecer en subastas en este juego'); if (!s.prop && novato(M, p, tab(M, s.b))) no('En la primera vuelta de este tablero nadie compra');
    const c = R(M, num(o.c, 'la oferta', 1)); if (!Number.isInteger(c)) no('Revisa la oferta');
    if (!s.c && c < (s.min || s.paso)) no(`La subasta empieza en ${dinero(tab(M, p.tab), s.min || s.paso)}`); if (s.c && c < s.c + s.paso) no('Alguien ofreció más. Sube tu oferta'); if (c > p.bal) no(`Te faltan ${dinero(tab(M, p.tab), c - p.bal)}`);
    (s.of ??= {})[p.id] = c; (s.ok ??= {})[p.id] = o.con || ''; s.c = c; s.p = p.id; s.fin = Math.max(s.fin, Date.now() + 12000);
  },
  cerrar() {},
  // El botón de «¡El más rápido!»: cuenta el orden en que llegan al banco.
  dado(M, p) { const e = tiraReto(M, p.id, [randomInt(6) + 1, randomInt(6) + 1], Date.now()); if (e) no(e); },
  elige(M, p, o) { const e = eligeReto(M, p.id, o.v, Date.now()); if (e) no(e); },
  vota(M, p, o) { const x = o.q === 'ofrece' && !o.g && o.x !== undefined ? cantidad(M, p, o.x, o.con) : 0, k = o.con || p.tab; if (x && !Number.isInteger(x)) no('Revisa la cantidad'); if (x && x < M.inicio / 1000) no('Es muy poquito. Ofrece un poco más'); const de = (n) => monto(tab(M, k), M.inicio, n), e = votaEv(M, p, { ...o, k, fx: tab(M, k).fx || 1, c: x, pm: CONVENCE.includes(o.m) ? de(o.m) : 0, pg: de(GIRO) }, Date.now(), vivos(M)); if (e) no(e); },
  juego(M, p, o) { const c = o.q === 'apuesta' && o.x !== undefined ? cantidad(M, p, o.x, o.con) : 0; if (c && !Number.isInteger(c)) no('Revisa la cantidad'); const t = Date.now(), e = juegaEv(M, paraEventos(M, t), p, { ...o, c }, t); if (e) no(e); },
  // Lo que se pagó en un evento sale de otra moneda. A quien cobró se le cambia igual, si todavía la tiene.
  cambiaPago(M, p, o) {
    const g = p.paga; if (!g || Date.now() > g.fin + 1500) no('Ya pasó el tiempo para escoger'); if (!o.con) no('Escoge con qué dinero pagas'); if (p.bal < 0) no('Primero paga lo que debes'); let n = 0; cuadra(M, p);
    for (const w of g.l) {
      const q = w.b && M.pl.find((z) => z.id === w.b), l = (q && cuadra(M, q), valen(M, w.d)).map(([k, x]) => { const h = q ? q.div[k] || 0 : x; return [k, h < x && x - h <= 2 ? h : x]; }), c = sumaL(l); if (!c || (w.b && (!q || q.out || l.some(([k, x]) => (q.div[k] || 0) < x)))) continue;
      for (const [k, x] of l) p.div[k] = (p.div[k] || 0) + x; p.bal += c; cuadra(M, p); p.bal -= c; const uso = cuadra(M, p, o.con);
      if (q) { for (const [k, x] of l) q.div[k] -= x; for (const [k, x] of uso) q.div[k] = (q.div[k] || 0) + x; cuadra(M, q); }
      w.d = billes(M, uso); const t = M.tx.find((z) => z.f === w.f); if (t) { t.uso = uso; t.c = c; t.r = tasas(M); if (q) t.tb = uso[0][0]; } n++;
    }
    if (!n) no('Ya se gastaron ese dinero: se queda como estaba');
  },
  papa(M, p, o) { const e = pasaPapa(M, p.id, o.a, Date.now(), vivos(M)); if (e) no(e); },
  toca(M, p) { const r = M.sorp?.r; if (!r?.van || (r.va && !r.va.includes(p.id))) no('Se acabó el tiempo'); if (!r.van.includes(p.id)) r.van.push(p.id); },

  // --- Expansiones
  reglaDados(M, p, o) { admin(M, p); if (o.v !== 0 && o.v !== 1) no('Escoge una de las dos'); if ((M.rojos === 0 ? 0 : 1) === o.v) return; if (o.v) delete M.rojos; else { M.rojos = 0; for (const q of M.pl) if (q.blanco) { q.blanco = 0; q.mas += 4; } } aviso(M, o.v ? 'Desde ahora los dados pueden salir negativos' : 'Desde ahora los dados siempre avanzan'); },
  reglaCasas(M, p, o) { admin(M, p); const x = MODOS.find((z) => z[0] === o.v) || no('Escoge una de las tres'); if ((M.casas || 'color') === x[0]) return; M.casas = x[0]; aviso(M, `Cambió la regla de las casas: ${x[1].toLowerCase()}`); },
  expansion(M, p, o) {
    if (M.pl[0] !== p) no('Solo quien creó la mesa cambia las expansiones'); if (o.id === 'sinergias') { if (M.sin) no('Las ayudas entre juegos ya están en juego'); M.sin = 1; return aviso(M, 'El administrador prendió las ayudas entre juegos'); } if (!['parada', 'carcel', 'venta'].includes(o.id)) no('Esa expansión no existe');
    if (M.exp[o.id]) no('Esa expansión ya está en juego'); M.exp[o.id] = 1; vivos(M).forEach((q) => bienvenida(M, q, o.id)); aviso(M, 'Se agregó una expansión');
  },
  girar(M, p, o) {
    if (enReto(M)) no('Primero termina el evento. Tu giro te espera');
    if (!p.rul.length) { if (!o.ficha) no('No te toca girar la ruleta'); if (!M.exp.parada) no('Falta la expansión Parada Libre'); if (!p.giros) no('No tienes fichas de giro'); if (p.jail) no('Estás en la cárcel'); p.giros--; p.rul.push('parada'); }
    gira(M, p, p.rul.shift());
  },
  // Tableros sin mapa: la ficha se mueve en la mesa y aquí solo se dice dónde cayó. Lo que toca lo decide el azar.
  cai(M, p, o) {
    if (tab(M, p.tab).cas && p.usa) no('Tu ficha está en el tablero de la app: la ruleta sale sola'); if (p.jail) no('Estás en la cárcel');
    if (o.c === 'M') { if (!M.exp.parada) no('Falta la expansión Parada Libre'); aviso(M, `${p.n} cayó en una propiedad suya`, { k: 'turno', de: p.id }); return pide(p, 'parada'); }
    { const t = tab(M, p.tab), r = reglaDe(t); if (r.cai && typeof o.c === 'string' && Object.hasOwn(r.cai, o.c)) return ACCION[r.cai[o.c]](M, p, t, r); }
    if (!['F', 'A', 'P', 'G', 'S', 'C', 'I'].includes(o.c)) no('Elige una casilla'); aviso(M, `${p.n} cayó en ${CASILLA[o.c]}`, { k: 'turno', de: p.id });
    if (o.c === 'P') return M.exp.parada ? gordo(M, p) : no('Falta la expansión Parada Libre');
    if (o.c === 'G') return M.exp.carcel ? pide(p, 'escape') : encierra(M, p);
    if (!casillaRuleta(M, p, o.c)) no('Esa casilla no lleva ruleta en esta partida');
  },
  perdona(M, p, o) { // el dueño toma una ficha de giro en lugar de la renta
    const r = M.req.find((x) => x.id === o.id && x.de === p.id && x.prop && !x.venta) || no('Esa renta ya no existe'); if (M.props.find((x) => x.id === r.prop)?.s) no('Es de vaquita: no puedes perdonar lo de tus socios'); if (!M.exp.parada) no('Falta la expansión Parada Libre');
    M.req = M.req.filter((x) => x !== r); p.giros++; aviso(M, `${p.n} cambió una renta por una ficha de giro`);
  },
  celda(M, p, o) {
    if (!p.jail) no('No estás en la cárcel');
    if (o.q === 'gema') { const q = p.inv.espacio; if (!M.sin || !q?.v) no('No tienes la Gema del Espacio'); if (p.cel) no('En la Súper Cárcel no sirve'); q.c = Math.round((q.c * (q.v - 1)) / q.v); if (!--q.v) delete p.inv.espacio; sale(M, p); return aviso(M, `${p.n} usó la Gema del Espacio y salió`, { k: 'carta', de: p.id }); }
    if (o.q === 'carta') {
      if (!conExp(M, p)) no('Falta la expansión Ve a la Cárcel'); if (p.noches > 2) no('Ya fueron 3 turnos: toca pagar');
      p.noches++; da(p, p.cel ? 'sup' : 'corr'); return aviso(M, `${p.n} se queda en la cárcel y toma una carta`, { k: 'carta', de: p.id });
    }
    const jefe = p.cel && vivos(M).find((x) => x.id === p.cel);
    if (o.q === 'entrega') { if (!jefe) no('Solo en la Súper Cárcel'); if (!p.sup.length) no('No tienes cartas de Súper Cárcel que entregar'); jefe.sup.push(...p.sup); p.sup = []; suelta(p); aviso(M, `${p.n} entregó sus cartas y salió`); return; }
    const t = tab(M, p.tab), f = fianza(t, p, conExp(M, p)); if (!f) no('De aquí no se sale pagando');
    const costo = alcanza(M, p, aComun(t, f)); pagaFianza(M, p, costo); sale(M, p); aviso(M, ...(M.tmp.lin.some((x) => x.c === costo && x.b) ? [`${p.n} salió de la cárcel`, { k: 'turno', de: p.id }] : [`${p.n} pagó {$} y salió de la cárcel`, { k: 'pago', c: costo, de: p.id }]));
    return { folio: (M.tx.find((x) => x.por === 'Salir de la cárcel') || M.tx[0]).f };
  },
  // Usar un artefacto. Al usarlo regresa al centro, menos el martillo.
  artefacto(M, p, o) {
    const k = Number(o.k), y = Object.hasOwn(ARTEFACTOS, k) && M.art[k]; if (y?.o !== p.id) no('No tienes ese artefacto'); const n = ARTEFACTOS[k][0], mt = M.tab.find((t) => t.ed === 't-marvel3'), di = (m, x = {}) => aviso(M, m, { k: 'carta', de: p.id, ...x });
    if (k === 1) { if (!p.jail) no('Úsalo cuando estés en la Zona Negativa'); if (p.cel) no('En la Súper Cárcel no sirve'); if (!M.sin && p.tab !== mt.id) no('Sin las ayudas entre juegos, solo sirve en su tablero'); sale(M, p); delete M.art[k]; return di(`${p.n} usó el Portal y salió`); }
    if (k === 2) {
      const q = rival(M, p, o.a), b = q.bal > 0 ? billetes(mon(mt), Math.floor(deComun(mt, q.bal))).l.filter(([, z]) => z > 0).map(([d]) => d) : []; if (!b.length) no(`${q.n} no tiene billetes`);
      const c = Math.min(q.bal, aComun(mon(mt), Math.max(...b))); delete M.art[k]; mov(M, q, p, c, n); muestra(M, 'Artefacto', '#d6131c', n, `${p.n} le robó su billete más grande a ${q.n}`); di(`${p.n} le robó {$} a ${q.n} con la ${n}`, { c }); return { folio: M.tx[0].f };
    }
    if (k === 3) { delete M.art[k]; if (p.usa === 1 && !p.hecho && !p.jail && fisicaDe(tab(M, p.tab), p.pos)?.k === 'vs') p.vs = { ...p.vs, m: (p.vs?.m || 0) + 2 }; return di(`${p.n} usó el Propulsor: suma 2 puntos en su pelea`); }
    if (k === 4) {
      if (p.jail) no('Estás en la cárcel'); if (p.tab !== mt.id) no('La Nave solo vuela en el tablero de Marvel'); if (p.sal) no('Primero cobra tu Salida'); if (p.carta) no('Primero juega tu carta'); if (p.rul.length) no('Primero gira la ruleta'); if (M.req.some((r) => r.a === p.id && r.auto)) no('Primero paga la renta que debes');
      const x = dado(), c = aComun(mt, 200) * x; delete M.art[k]; mov(M, null, p, c, n); p.pos = 0; p.hecho = 1; p.atras = 0; p.ult = ''; muestra(M, 'Artefactos', '#0a5aa8', n, `Le salió ${x}: cobra 200 por cada punto y sigue desde Inicio.`); di(`${p.n} usó la Nave y cobró {$}`, { k: 'pago', c }); return { folio: M.tx[0].f };
    }
    if (k === 5) {
      const ya = conMartillo(M); if (ya) no(`El martillo ya está en ${ya.n}`); const q = sinSocios(mia(M, p, o.id)); if (q.b !== mt.id || q.k !== 'c') no('Elige un héroe del tablero de Marvel'); if (q.h) no('Ese héroe ya tiene Poder Recargado'); if (q.mort) no('Está hipotecada'); y.q = q.id; return di(`${p.n} le dio el Mjölnir a ${q.n}: su renta sube`);
    }
    no('El Escudo se usa cuando te cobren una renta');
  },
  // Juega cualquier carta de expansión que tengas guardada.
  corrupta(M, p, o) {
    const id = String(o.id), z = cual(id), l = z && p[bolsa[id[0]]]; if (!l?.includes(id) || (z[7] && z[7] !== 'u')) no('No tienes esa carta');
    const pid = z[3], x = id[0] === 'f' ? z[8] : z[6]; if (pid === 'renta') no('Se usa cuando te cobren una renta'); if (pid === 'auto') no('Esta carta se activa sola');
    efecto(M, p, z, x, o);
  },
  tira(M, p, o) { if (!/^[gksf]\d\d$/.test(o.id) || !usa(p, o.id)) no('No tienes esa carta'); },
  // Dueño de El número 7: manda a quien sacó 7 a la casilla que quiera.
  siete(M, p, o) { const q = p.ofe.includes('f06') && vivos(M).find((x) => x.id === M.siete && x !== p); if (!q) no('Nadie acaba de sacar 7'); if (!tab(M, q.tab).cas) no('Muevan la ficha en la mesa'); aviso(M, `${p.n} mueve a ${q.n} con El número 7`, { k: 'turno', de: p.id }); va(M, q, o.pos); M.siete = ''; },
};

// Los poderes viven en poderes.mjs; aquí solo se les prestan las herramientas del banco.
// Saca lo que falte de las inversiones para pagar un préstamo: primero el Guardadito, luego los fondos y al final las gemas.
function junta(M, p, c) {
  for (const [f] of FONDOS) { const q = p.inv[f]; if (!q || p.bal >= c) continue; const v = vale(M, f, q), k = [0.25, 0.5, 1].find((x) => v * x * (f === 'ahorro' ? 1 : 0.9) >= c - p.bal) || 1; if (M.uni) { const F = FONDOS.find((x) => x[0] === f), z = [0.25, 0.5, 1].find((x) => saleDe(M, F, q, x).c >= c - p.bal) || 1; if (saleDe(M, F, q, z).c > 0) OPS.retirar(M, p, { f, k: z }); } else if (Math.floor(v * k) > 1) OPS.retirar(M, p, { f, k }); }
  for (const [f] of GEMAS) while (p.bal < c && p.inv[f]?.v) OPS.gema(M, p, { f, n: 1, vende: 1 });
}
const JU = motorJuntos({ no, mov, vivos, jug, aviso, cantidad, fortuna, junta, tab, monto: (M, p, n, k) => monto(tab(M, k || p.tab), M.inicio, n), mejorDe, billes, valen, sumaL }); // Lo que da el banco hoy por una propiedad. null si en esa caja no se puede.
const banca = (M, p, q) => { const r = reglaDe(tab(M, q.b)), lleno = r.vende || (r.hip === 0 && apurado(M, p)), bar = M.neg.on.bar; if (!lleno && !bar) return null; const v = pq(M, q, deHoy(q.price, barrioDe(M, q))), b85 = Math.floor((v * ALBANCO) / 100), pago = pq(M, q, q.pgl ?? q.price), caja = r.vende === 'p' ? Math.min(q.pgl === undefined ? q.pg ?? Infinity : pago, v) : lleno ? (bar ? Math.max(b85, Math.min(v, pago)) : v) : 0, lleva = bar ? Math.max(caja, q.pg === 0 && r.vende === 'p' ? 0 : b85) : caja, todo = Math.floor(lleva * (r.vende === 'p' && !bar && q.pgl !== undefined ? 1 : q.pf ?? 1)), z = !q.mort ? todo : bar ? todo - Math.round(pq(M, q, (q.price * (q.pf ?? 1)) / 2)) : Math.floor(todo / 2); return q.mort && z < 1 ? null : z; };
Object.assign(OPS, JU.ops);
const NE = motorNegocios({ no, txt, mov, vivos, jug, aviso, cantidad, tab, valor, remate, rematables: (M, p) => rematables(M, p).filter((q) => !conObra(M, q)), nota: JU.nota, u, partes, quita, enReto, mejorDe, dinero, Falla, frenado: (M, q) => q.jail && !conExp(M, q) && celda(M, q).b }); Object.assign(OPS, NE.ops);
const SO = motorSorteo({ no, mov, vivos, jug, aviso }); Object.assign(OPS, SO.ops);
// Lo que pasa en la mesa mueve a su empresa en la Bolsa, una vez por tiro. Quien ya tiene esas acciones no las puede subir solo.
const bolsaMx = (M, p, op, tiros) => { const ella = (k, x) => { if (!p.inv[k]) jala(M, k, x); }, d = M.tmp?.tira?.[1], x = M.tiro; if (op.t === 'comprar' && op.i !== undefined && NE.unica(M, `w${p.tab}_${op.i}`)) ella('wal', 0.015); if (op.t === 'salida') jala(M, 'fem', 0.01); if (x && x.n !== tiros && !x.salto && (d ? Math.abs(d[0]) === Math.abs(d[1]) : op.t === 'listo' && op.d)) jala(M, 'bim', 0.02); if (op.t === 'hipoteca') { const q = M.props.find((z) => z.id === op.id); if (q?.mort && NE.unica(M, `h${q.b}_${q.i}`)) ella('nor', 0.02); } };
const PO = motorPoderes({ no, mov, anda, u, tab, vivos, rival, aviso, viaje, valor, partes, parte, arregla, nivel, suelta, alcanza, alUsar: (M, p) => { if (trae(M, p, 'collar')) premia(M, p, 'collar', NUM.collar * 100); }, tirar: (M, p) => OPS.tirar(M, p) });

// Turno: después de quien tiró sigue la siguiente persona, o la misma si sacó dobles. Solo ella puede tirar.
const anotaTiro = (M, p, t, movio, ub) => {
  const { otra, preso, fijo } = M.tmp || {}; if (M.tmp) { delete M.tmp.otra; delete M.tmp.preso; delete M.tmp.fijo; }
  if (t === 'tirar') { const d = p.dado || [1, 2]; M.tiro = { p: p.id, n: (M.tiro?.n || 0) + 1, d: otra || (Math.abs(d[0]) === Math.abs(d[1]) && !p.jail && !preso) ? 1 : 0 }; p.ubica = fijo ? 0 : 1; }
  else if (t === 'poder' && p.h === 'hulk') p.ubica = 1;
  else if (movio) { p.ubica = 0; if (!ub && !tab(M, p.tab).mesa && M.tiro?.p !== p.id && leToca(M) === p.id) M.tiro = { p: p.id, n: (M.tiro?.n || 0) + 1, d: 0 }; }
  // Solo se pregunta dónde caíste en tableros sin mapa y con dados de la app.
  for (const q of M.pl) { const b = tab(M, q.tab); if (b.cas || b.mesa || q.jail || q.out) q.ubica = 0; }
};
const enOrden = (M) => { const o = M.orden || []; return [...o.map((id) => M.pl.find((q) => q.id === id)).filter(Boolean), ...M.pl.filter((q) => !o.includes(q.id))]; };
const leToca = (M) => { const l = enOrden(M), i = l.findIndex((q) => q.id === M.tiro?.p); if (i >= 0 && M.tiro.d && !l[i].out && !l[i].jail) return l[i].id; let mejor = '', menos = Infinity; for (let k = 1; k <= l.length; k++) { const q = l[(i + k) % l.length], z = (q.pierde || 0) * l.length + k; if (!q.out && z < menos) { menos = z; mejor = q.id; } } return mejor; };
const sigueA = (M) => { const c = abierto(M), t = leToca(M); if (c && c !== t) return t; const X = { ...M, tiro: { p: t, d: 0 }, pl: M.pl.map((q) => ({ ...q })) }; cumple(X, M.tiro, Object.fromEntries(M.pl.map((q) => [q.id, q.pierde || 0]))); return leToca(X); };
const pierdeT = (M, p, n) => { p.pierde = (p.pierde || 0) + n; aviso(M, n > 1 ? `${p.n} pierde ${n} turnos` : `${p.n} pierde su siguiente turno`, { k: 'turno', de: p.id }); };
// Ya tiró alguien: se descuentan los turnos que se saltaron para llegar a esa persona.
const cumple = (M, a, deben) => {
  const l = enOrden(M), i = l.findIndex((q) => q.id === a?.p), j = l.findIndex((q) => q.id === M.tiro.p); if (j < 0 || (a?.d && i === j)) return;
  const va = (x) => (((x - i - 1) % l.length) + l.length) % l.length, m = deben[M.tiro.p] || 0; l.forEach((q, x) => { const n = deben[q.id] || 0; if (n) q.pierde = Math.max(0, q.pierde - Math.min(n, m + (x !== j && va(x) < va(j) ? 1 : 0))); });
};
const resolviendo = (M) => { const q = M.pl.find((x) => x.id === M.tiro?.p); return q && !M.tiro.libre && !q.out && (q.sal || q.rul.length || q.carta || debeImp(M, q) || M.req.some((r) => r.a === q.id && r.auto)) ? q.id : ''; };
// En las mesas con turnos completos, el turno sigue abierto hasta que su dueño lo termina. Preso o fuera de la partida, se cierra solo.
const TARDE = 120000, abierto = (M) => { const e = resolviendo(M); if (e || !M.turnos || !M.tiro?.a || M.tiro.libre || vivos(M).length < 2) return e; const q = M.pl.find((x) => x.id === M.tiro.p); return q && !q.out && !q.jail ? q.id : ''; };
// Candado de los dados. Quien no tiene el turno no tira, no dice dónde cayó ni toma carta de preso. Las cartas de expansión sí se juegan cuando sea. El administrador puede saltar a quien se fue.
// Un evento no se mete a medio tiro: espera a que quien tiró pague, saque su carta o decida si compra (para eso tiene un ratito).
const DECIDE = 12000;
const aMedias = (M, t) => {
  if (resolviendo(M)) return true; const q = M.pl.find((x) => x.id === M.tiro?.p); if (!q || q.out || q.jail || M.tiro.libre || t - (M.tiro.fin ?? M.hasta ?? 0) > (M.turnos && M.tiro.a && leToca(M) !== q.id ? TARDE : DECIDE)) return false; if (q.ubica) return true;
  const z = tab(M, q.tab), c = z.cas?.[q.pos]; return !!q.usa && (typeof c === 'number' ? !duenoDe(M, z.id, c) : !q.hecho && !!c && ('FAVNX'.includes(c) || !!MAZOS[z.ed]?.some((m) => m.cas?.includes(c))));
};
const candado = (M, p, t, o) => {
  if (t === 'subasta' && enReto(M)) no('Primero terminen el reto');
  const suyo = M.tiro?.p === p.id && !M.tiro.salto && !(M.turnos && M.tiro.libre), tira = t === 'tirar' || (t === 'celda' && o.q === 'carta') || (t === 'poder' && p.h === 'hulk' && !suyo), mueve = ['caigo', 'aqui', 'cai'].includes(t); const juega = tira || (t === 'poder' && p.h === 'hulk') || (t === 'listo' && !p.ubica);
  if (juega || mueve || t === 'poder' || t === 'listo') { if (enReto(M)) no('Primero terminen el reto'); if (M.sub?.mul || M.sub?.ev) no('Primero termina la subasta del evento'); }
  if (juega && !resolviendo(M) && tocaEvento(M, Date.now())) no('Espera tantito: viene un evento sorpresa'); if (!tira && !mueve) return;
  const q = M.pl.find((x) => x.id === leToca(M)), e = M.pl.find((x) => x.id === abierto(M)); if (mueve && (suyo || p.ubica)) return;
  if (q && q !== p) no(`Le toca a ${q.n}. Espera tu turno`); if (e && e !== p) no(`Espera a que ${e.n} termine su jugada`);
};
// Gastos por gusto: quien va ganando una subasta no puede quedarse sin lo que ofreció.
const GUSTO = ['gema', 'joya', 'invertir', 'loteria', 'chasquido', 'prestado', 'pagapres', 'apuesta', 'comprar', 'entrarle', 'casa', 'casas', 'pagar', 'empresa', 'guardadito', 'tanda', 'barrio', 'tarjeton', 'boleto'];
const FRENA = ['tirar', 'fisica', 'vs', 'caigo', 'aqui', 'cai', 'salida', 'carta', 'jugar', 'especial', 'volar', 'forzar', 'impuesto', 'comprar', 'subasta', 'poder', 'corrupta', 'tramo'];
// En Islas Marías no se compra, vende ni hipoteca, salvo para salir de una deuda.
const NEGOCIO = ['comprar', 'entrarle', 'pideparte', 'vendeparte', 'salirse', 'subasta', 'puja', 'trato', 'hipoteca', 'alBanco', 'casa', 'casas', 'empresa'];
// Avisa una vez cuando se cumple el final que marca la caja. Solo si es la única en la mesa, y quien termina es el administrador.
const finCaja = (M) => {
  if (M.tab.length > 1 || M.avf || M.fin) return; const t = M.tab[0], r = reglaDe(t), v = M.pl; if (!r.fin) return;
  const ya = { todo: t.cat.every((_, i) => duenoDe(M, t.id, i)), quiebra: v.some((p) => p.out), pobre: v.some((p) => p.out || p.bal < 0), meta: r.meta && v.some((p) => !p.out && p.bal >= aComun(t, r.meta)) }[r.fin]; if (!ya) return;
  M.avf = 1; aviso(M, { todo: 'Ya no quedan propiedades libres', quiebra: 'Alguien quebró', pobre: 'Alguien ya no puede pagar', meta: 'Alguien juntó la meta de la caja' }[r.fin] + '. Las reglas de la caja dicen que aquí termina. El administrador decide', { k: 'auge' });
};
// Una jugada = una pantalla para toda la mesa. Empieza un poco después para que a todos les llegue antes de arrancar.
const ESPERA = 1300;
// Una pantalla que no te toca ver: lo que otras dos personas acordaron en privado. A ti no te detiene.
const ajeno = (M, p) => !!M.ev?.lin?.length && !M.ev.dados && !M.ev.rueda && !M.ev.cartas?.length && M.ev.lin.every((l) => l.solo && !l.solo.includes(p.id));
const evento = (M, p) => {
  const e = M.tmp; delete M.tmp; const cobro = e.pagan || []; for (const k of ["mvs", "lote", "con", "yo", "compro", "multa", "tira", "pagan", "pg", "tj"]) delete e[k]; if (!e.lin.length && !e.cartas.length) return;
  const d = Math.min(15000, (e.dados ? 3200 : e.rueda ? 5400 : 0) + e.cartas.length * 1800 + 900 + pesan(e.lin) * 1500) + (e.lin.some(arranca) ? INTRO : 0), t = Date.now() + ESPERA;
  M.ev = { id: M.seq++, t, d, de: p.id, ...e }; M.hasta = t + d; for (const q of M.pl) if (q.paga && cobro.includes(q.id)) { q.paga.id = M.ev.id; q.paga.fin = M.hasta + 30000; } if (M.sub) M.sub.fin += ESPERA + d; for (const q of M.pl) if (q.pend) q.pend.t += ESPERA + d; if (enReto(M) || M.sorp?.r?.dd) { M.sorp.r.fin += ESPERA + d; if (M.sorp.r.ini) M.sorp.r.ini += ESPERA + d; }
};


const empenadas = (M, q) => M.props.filter((w) => w.o === q.id && w.mort && !w.s);
// Hace algo sin abrir su propia pantalla: el evento ya lo cuenta.
const callado = (M, g) => { const { lin, cartas } = M.tmp, a = lin.length, b = cartas.length; g(); lin.length = a; cartas.length = b; };
// Lo que los eventos necesitan de la mesa.
const paraEventos = (M, t) => ({
  vivos: enOrden(M).filter((q) => !q.out), toca: leToca(M), ocupado: !!M.sub || M.hasta > t, aMedias: aMedias(M, t), fortuna: (q) => fortuna(M, q), libres: M.tab.reduce((a, z) => a + z.cat.length, 0) - M.props.length, azar: (n) => randomInt(n), mezcla: revolver, pregunta: (k) => pregunta(M, k, (n) => randomInt(n), revolver),
  gema: (q) => q.bal > 1.5 * Math.min(...GEMAS.map(([g, , b]) => cuestan(M.inv[g].p, b, 1))), paga: (q, c, por) => { mov(M, null, q, c, por); M.tmp.mvs = []; }, cobra: (q, c) => multa(M, q, c), pesito: (q) => { const t = mon(tab(M, q.tab)), c = Math.max(1, aComun(t, t.ini >= 999999 ? 1000 : 1)); mov(M, null, q, c, 'La Catafixia: un peso'); M.tmp.mvs = []; return c; }, castiga: (q, c, z) => castiga(M, q, c, z), tiene: (q) => !M.sub && rematables(M, q).length > 0,
  props: (q) => M.props.filter((w) => parte(w, q.id) > 0).length, casas: (q) => M.props.reduce((a, w) => a + (w.o === q.id && w.h ? (w.h > 4 ? 3 : w.h) : 0), 0), invertido: (q) => invertido(M, q),
  pasa: (a, b, c) => { const z = Math.min(c, Math.max(0, a.bal)); if (z) callado(M, () => mov(M, a, b, z, 'Evento', { real: 1, de: mejorDe(M, a, z) })); if (z) apunta(M, a, b); M.tmp.mvs = []; return z; },
  gemas: (q) => GEMAS.filter(([g]) => q.inv[g]?.v > 0).length, regalaGema: (q) => { const g = azar(GEMAS), w = (q.inv[g[0]] ??= { v: 0, c: 0 }); w.v++; return g[1]; },
  rompeGema: (q) => { const g = azar(GEMAS.filter(([z]) => q.inv[z]?.v > 0)), w = q.inv[g[0]]; w.c = Math.round((w.c * (w.v - 1)) / w.v); w.v--; if (!w.v) delete q.inv[g[0]]; return g[1]; },
  // Para votar sale una propiedad sin dueño, de un tablero donde todos ya puedan comprar.
  rifables: () => rifables(M).length, rifa: () => { const [b, i] = azar(rifables(M)), e = escritura(tab(M, b), i); return { b, i, n: e.n }; },
  abre: (q) => { const z = tab(M, q.b); if (M.sub || duenoDe(M, q.b, q.i)) return 0; M.cola = M.cola.filter((w) => w.b !== q.b || w.i !== q.i); for (const w of M.pl) if (w.pend?.b === q.b && w.pend.i === q.i) w.pend = null; M.sub = remate(M, z, escritura(z, q.i), { i: q.i, ev: 1, fin: Date.now() + 30000 }); return 1; },
  convida: (a, b, c, giro, k) => { callado(M, () => mov(M, a, giro ? null : b, c, giro ? 'Giro para convencer' : 'Para convencer', { real: 1, callado: 1, seco: 1, de: k })); M.tmp.mvs = []; if (giro) b.rul.push('premio'); },
  // Saca del Guardadito sin plazo solo lo necesario para la apuesta más chica.
  saca: (q, c) => sacaGd(M, q, c),
  // Las apuestas salen de la cuenta al apostar y regresan con lo que se ganó.
  aparta: (q, c, k) => { callado(M, () => mov(M, q, null, c, 'Apuesta', { real: 1, callado: 1, seco: 1, de: k || mejorDe(M, q, c) })); M.tmp.mvs = []; return billes(M, M.tx[0].uso); },
  vuelve: (q, d, por) => { const l = valen(M, d), c = sumaL(l); if (c) callado(M, () => mov(M, null, q, c, por, { real: 1, callado: 1, seco: 1, d: l })); M.tmp.mvs = []; },
  conviene: (q, c) => mejorDe(M, q, c), suyo: (q, c) => billes(M, [[q.tab, c]]), vale: (d) => sumaL(valen(M, d)),
  monto: (q, n, k) => monto(tab(M, k || q.tab), M.inicio, n), anota: (q, c) => { JU.nota(q).apuesta += c; }, giro: (q) => (q.jail ? 0 : (q.rul.push('premio'), 1)),
  preso: (q) => (q.jail ? 1 : 0), suelta: (q) => callado(M, () => sale(M, q)), hipotecas: (q) => empenadas(M, q).length, alivia: (q) => { azar(empenadas(M, q)).mort = 0; },
  // Solo se encierra a quien no tiene nada pendiente, para no comerse su jugada.
  encerrable: (q) => (q.jail || q.sal || q.rul.length || q.carta || q.ubica || q.imp || q.pend || M.req.some((r) => r.a === q.id && r.auto) || resolviendo(M) === q.id ? 0 : 1), encierra: (q) => { const ya = M.pl.filter((w) => w.jail); callado(M, () => encierra(M, q)); return M.pl.find((w) => w.jail && !ya.includes(w)) || q; },
  bolsa: (s) => { for (const [f, , , r] of BOLSA) { const v = s * picoDe(r) * (0.4 + randomInt(50) / 100), a = M.inv[f].p; empuja(M, f, v); motivo(M, f, M.inv[f].p / a - 1, s > 0 ? 'Fiebre en la bolsa' : 'Tronó toda la bolsa'); racha(M.inv[f], azar(s > 0 ? ['sube', 'calma'] : ['baja', 'calma'])); } },
});
const rifables = (M) => M.tab.filter((t) => vivos(M).every((q) => !novato(M, q, t))).flatMap((t) => t.cat.map((_, i) => [t.id, i])).filter(([b, i]) => !duenoDe(M, b, i) && !(M.cola || []).some((w) => w.b === b && w.i === i) && !M.pl.some((p) => p.pend?.b === b && p.pend.i === i));
// Lo que alguien acaba de pagar en un evento. Tiene un ratito para escoger con qué dinero.
const apunta = (M, p, b) => { if (M.uni || M.tab.length < 2) return; const l = (M.tmp.pagan ??= []); if (!l.includes(p.id)) { l.push(p.id); p.paga = { id: 0, fin: Date.now() + 30000, l: [] }; } p.paga.l.push({ b: b?.id || '', f: M.tx[0].f, d: billes(M, M.tx[0].uso) }); };
// Si no trae suficiente, el castigo sale de su Guardadito, igual que las apuestas.
const sacaGd = (M, q, c) => { const a = q.inv.ahorro; if (!a || q.bal >= c) return; const u = M.uni ? 100 : 1, da = (z) => Math.floor((a.v * z) / u) * u, k = [0.25, 0.5, 1].find((z) => da(z) >= c - q.bal) || 1; if (da(k) > 0) callado(M, () => OPS.retirar(M, q, { f: 'ahorro', k })); M.tmp.mvs = []; };
const multa = (M, p, c) => { const d = trae(M, p, 'varita') ? Math.ceil((c * NUM.varita) / 100) : c; sacaGd(M, p, d); const z = Math.min(d, Math.max(0, p.bal)); if (z) { mov(M, p, null, z, 'Evento perdido', { real: 1, de: mejorDe(M, p, z) }); apunta(M, p); } M.tmp.mvs = []; return z; };
// Castigo al azar: dinero, subasta de una propiedad o subasta de una parte. Las que tienen casas o andan en venta no entran.
const rematables = (M, p) => M.props.filter((q) => typeof q.i === 'number' && q.price > 0 && !q.v && !q.e && parte(q, p.id) >= PASO * 2 && !M.req.some((r) => r.prop === q.id));
const castiga = (M, p, c, forzoso) => {
  const l = M.sub ? [] : rematables(M, p), todas = l.filter((q) => !q.s && !q.h && !conObra(M, q)), modo = azar([...(forzoso && l.length ? [] : ['lana']), ...(todas.length ? ['prop'] : []), ...(l.length ? ['parte'] : [])]);
  if (modo === 'lana') return { modo, c: multa(M, p, c) };
  const q = azar(modo === 'prop' ? todas : l), t = tab(M, q.b), pct = modo === 'prop' ? 100 : PASO * (2 + randomInt(Math.min(4, Math.floor(parte(q, p.id) / PASO) - 1))), n = pct < 100 ? `${pct} % de ${q.n}` : q.n;
  M.sub = remate(M, t, q, { prop: q.id, mort: q.mort || 0, de: p.id, fin: Date.now() + 30000, mul: c, n, ...(pct < 100 ? { pct, price: Math.round((q.price * pct) / 100) } : {}) }); M.tratos = M.tratos.filter((z) => !z.doy.concat(z.pido).includes(q.id));
  return { modo, n, q: q.id, pct };
};
// El reloj de la mesa: mueve la bolsa y suelta los eventos. Si todos cerraron la app, el tiempo no corre. Devuelve 0 nada, 1 solo precios, 2 hay pantalla nueva.
export const reloj = (M, t = Date.now(), solo = 0) => {
  sana(M); if (M.fin) return 0; const arranca = !M.rel, B = (M.rel ??= { t, n: 0 }), S = M.sorp, hueco = t - B.t; let r = arranca ? 1 : 0;
  if (hueco > 60000) { if (S) { S.t += hueco; if (S.r) { S.r.fin += hueco; if (S.r.ini) S.r.ini += hueco; if (S.r.re && !S.r.or && (S.r.ja || S.r.faltan.length)) { S.r.corte = 1; S.r.fin = t; } } } B.t = t; pulso(M); B.n++; r = S ? 2 : 1; } else for (; t - B.t >= PULSO * 1000; r = 1) { B.t += PULSO * 1000; B.n++; pulso(M); }
  if (solo) return r; const habia = !!M.sorp, reto = M.sorp?.r; M.tmp = { lin: [], cartas: [], dados: null, rueda: null }; const sale = porReloj(M, paraEventos(M, t), t);
  if (sale) { M.pl.forEach((q) => cuadra(M, q)); evento(M, { id: leToca(M) }); return 2; } delete M.tmp; return (reto && !M.sorp?.r) || (!habia && M.sorp) ? 2 : r;
};
// Lo único que cambia con cada pulso: es lo que baja al celular cada diez segundos.
const enFx = (M) => Object.fromEntries(Object.entries(M.fx || {}).map(([k, q]) => [k, { h: q.h, n: q.n }]));
const enBolsa = (M) => Object.fromEntries(Object.entries(M.inv).map(([k, q]) => [k, { p: q.p, h: q.h, n: q.n, m: q.m || 'calma' }]));
const enCasas = (M, x) => R(M, enCasas0(M, x)), enCasas0 = (M, x) => M.props.reduce((a, q) => a + Math.floor((valor(M, q) * parte(q, x.id)) / 100), 0);
export const precios = (M, tok) => { const p = M.pl.find((x) => x.tok === tok) || no('Vuelve a entrar a la mesa'); return { b: M.rel?.n || 0, inv: enBolsa(M), enInv: invertido(M, p), notas: M.notas || [], ...(Object.keys(M.neg.on).length ? { neg: NE.vivo(M, p) } : {}), ...(M.neg.on.bar || M.tab.length > 1 ? { enProps: enCasas(M, p), ab: Object.fromEntries(M.props.filter((q) => q.o === p.id && !q.h && !q.s && !q.e).map((q) => [q.id, banca(M, p, q)])), ms: Object.fromEntries(M.props.filter((q) => typeof q.i === 'number').map((q) => [q.id, valor(M, q)])) } : {}), ...(M.tab.length > 1 ? { fx: enFx(M), boleto: { c: boleto(M, p).c, a: boleto(M, p).a?.id || '' }, yo: { bal: p.bal, div: divDe(M, p), fa: p.fa }, cs: Object.fromEntries([...M.req, ...M.pedidos].filter((r) => r.a === p.id || r.de === p.id).map((r) => [r.id, r.c])), ds: Object.fromEntries(M.tratos.filter((r) => r.a === p.id || r.de === p.id).map((r) => [r.id, [r.dx, r.px]])), ps: Object.fromEntries(M.pres.filter((r) => r.a === p.id || r.de === p.id).map((r) => [r.id, [r.c, r.t]])) } : {}) }; };

export const operar = (M, tok, op, key) => {
  sana(M);
  const p = M.pl.find((x) => x.tok === tok) || no('Vuelve a entrar a la mesa');
  for (const k of ['t', 'q', 'id', 'i', 'tab', 'con', 'm', 'f', 'h', 'otra', 'emp', 'tc']) if (op?.[k] !== null && typeof op?.[k] === 'object') no('Acción desconocida');
  const antes = M.keys.find((k) => k[0] === key); // doble toque o reintento por mala señal
  if (antes) return antes[1];
  if (M.fin) no('La partida ya terminó');
  if (op?.t === 'entrarle' && M.hasta > Date.now()) { const q = M.props.find((x) => x.id === op.id), h = q ? disponible(q, p) : 0; if (!h) no('Te ganaron: ya no queda nada de esa propiedad'); if (op.pct > h) no(`Te ganaron: ya solo queda ${h} %`); }
  if (M.hasta > Date.now() && !ajeno(M, p) && !['cerrar', 'cambiaPago'].includes(op?.t)) no('Espera a que termine la jugada en pantalla');
  if (enPlena(M) && !['juego', 'cerrar', 'terminar', 'cambiaPago'].includes(op?.t)) no('Espera a que termine el evento');
  const habiaSub = M.sub;
  M.tmp = { lin: [], cartas: [], dados: null, rueda: null }; p.most = []; if (op?.con !== undefined) { if (!M.tab.some((t) => t.id === op.con)) no('Ese dinero no existe'); M.tmp.con = op.con; M.tmp.yo = p.id; }
  cierra(M);
  if (p.out && !(M.pl[0] === p && ['terminar', 'colocar', 'renombrar', 'corregir', 'repartir', 'expansion', 'tablero', 'cerrar', 'salta', 'ruta', 'pase', 'reglaCasas', 'reglaDados'].includes(op?.t))) no('Estás fuera de la partida');
  if (!Object.hasOwn(OPS, op?.t)) no('Acción desconocida');
  if (p.rul.length && FRENA.includes(op.t)) no('Primero gira la ruleta');
  if (p.sal && ['volar', 'fisica', 'vs', 'especial', 'carta', 'jugar', 'poder', 'comprar', 'subasta', 'forzar', 'impuesto', 'corrupta', 'girar', 'tramo'].includes(op.t) && !(op.t === 'subasta' && op.prop) && !(op.t === 'girar' && p.rul.length)) no('Primero cobra tu Salida');
  if (p.jail && p.bal >= 0 && !conExp(M, p) && celda(M, p).b && (NEGOCIO.includes(op.t) || (op.t === 'obra' && op.q !== 'no') || (['cierre', 'cierraparte'].includes(op.t) && op.ok) || (op.t === 'cobrar' && op.venta))) no(`En ${NOMSITIO[p.sitio]} no puedes comprar, vender ni hipotecar`);
  const donde = p.tab + '/' + p.pos, tiros = M.tiro?.n || 0, previo = M.tiro && { ...M.tiro }, deben = Object.fromEntries(M.pl.map((q) => [q.id, q.pierde || 0])); candado(M, p, op.t, op); const ub = p.ubica, ult = p.ult, desde = Object.fromEntries(M.pl.map((q) => [q.id, q.tab])), gasto = M.sub?.p === p.id && p.bal >= M.sub.c && GUSTO.includes(op.t) && op.tc === undefined && !op.emp, tras = op.tc !== undefined || op.emp ? NE.financia(M, p, op, (N, q) => OPS[op.t](N, q, op)) : null; if (gasto) { const N = structuredClone(M), q = N.pl.find((x) => x.id === p.id); let va = 0; try { OPS[op.t](N, q, op); va = 1; } catch {} if (va && N.sub && q.bal < N.sub.c) no('Vas ganando la subasta: ese dinero está apartado'); } const r = OPS[op.t](M, p, op) || {}; tras?.(); ayudan(M, p, op.t, desde); if (op.t === 'celda' && op.q === 'carta') M.tiro = { p: p.id, n: (M.tiro?.n || 0) + 1, d: 0 };
  if (['tirar', 'cai'].includes(op.t) || (['caigo', 'aqui'].includes(op.t) && p.ult !== ult) || (op.t === 'listo' && (M.tiro?.n || 0) !== tiros)) trasTiro(M, p);
  anotaTiro(M, p, op.t, ['caigo', 'aqui', 'cai'].includes(op.t) && (op.t === 'cai' || p.ult !== ult), ub); if ((M.tiro?.n || 0) !== tiros) cumple(M, previo, deben); if (op.t === 'comprar' || (op.t === 'subasta' && !op.prop)) p.ubica = 0; M.pl.forEach((q) => cuadra(M, q)); victoria(M); if (M.fin && M.sorp?.r) porJugada(M, paraEventos(M, Date.now()), p, op, Date.now()); /* primero se cierran las apuestas y luego se cobran los préstamos */ JU.alJugar(M, M.tmp.tira, tiros); NE.alJugar(M, tiros, op, p.id); SO.alJugar(M, tiros); bolsaMx(M, p, op, tiros); M.pl.forEach((q) => cuadra(M, q)); finCaja(M); M.obras = M.obras.filter((r) => obraViva(M, r)); M.pedidos = M.pedidos.filter((z) => { const q = M.props.find((x) => x.id === z.prop), esta = (id) => M.pl.some((x) => x.id === id && !x.out); return q && esta(z.a) && esta(z.de) && parte(q, z.a) >= z.pct && Math.abs(valor0(M, q) - z.v) <= Math.max(2, z.v / 1000); });
  { const t = Date.now(); if (habiaSub && !M.sub) respira(M, t, habiaSub.mul || habiaSub.ev); porJugada(M, paraEventos(M, t), p, op, t); } evento(M, p);
  if (M.turnos && M.tiro && M.tiro.n !== tiros && ['tirar', 'caigo', 'aqui', 'cai'].includes(op.t)) M.tiro.a = M.pl.find((q) => q.id === M.tiro.p)?.jail ? 0 : 1;
  if (M.tiro && (M.tiro.n !== tiros || (M.tiro.p === p.id && donde !== p.tab + '/' + p.pos))) M.tiro.fin = Math.max(M.hasta || 0, Date.now()); // su ratito para decidir cuenta desde su propio tiro
  p.llave = String(key).slice(0, 60); M.keys.push([p.llave, r]); if (M.keys.length > 200) M.keys.shift();
  return r;
};

// Diseño de dados y de ruleta. Puro adorno: solo se guarda el nombre del diseño.
export const estilo = (M, tok, d) => {
  const p = M.pl.find((x) => x.tok === tok) || no('Vuelve a entrar a la mesa'), hay = (o, k) => (k === undefined || (typeof k === 'string' && Object.hasOwn(o, k)) ? k : no('Ese diseño no existe')), sd = hay(DADO, d.sd), sr = hay(RULETA, d.sr); let r = 0;
  if (sd && sd !== p.sd) { p.sd = sd; r = 1; } if (sr && sr !== p.sr) { p.sr = sr; r = 1; } return r;
};

// Emotes: no son jugadas. No piden turno, no mueven dinero y no esperan a nadie. Solo hay un ratito entre uno y otro.
export const emote = (M, tok, k, t = Date.now()) => {
  const p = M.pl.find((x) => x.tok === tok) || no('Vuelve a entrar a la mesa'); if (!EMOTES.some((e) => e[0] === k)) no('Ese emote no existe');
  M.em ??= []; if (M.em.some((e) => e.p === p.id && t - e.t < 1000)) return 0;
  M.emn = (M.emn || 0) + 1; M.em = M.em.filter((e) => t - e.t < 6000 && e.p !== p.id).concat({ n: M.emn, p: p.id, k, t }); return 1;
};
export const tictac = (M) => ritmo(M, Date.now());
export const vivoEv = (M) => enVivoJ(M, Date.now());
export const jalon = (M, tok, n) => { const p = M.pl.find((x) => x.tok === tok) || no('Vuelve a entrar a la mesa'), t = Date.now(); return !M.fin && !p.out && M.hasta <= t && jalaCuerda(M, p.id, n, t); };
export const emotes = (M, t = Date.now()) => (M.em || []).filter((e) => t - e.t < 6000).map((e) => ({ n: e.n, p: e.p, k: e.k, en: e.t + EMO_SALE - t })); // en: cuánto falta para que salga

// El administrador puede ponerle a una escritura la foto de su tarjeta. La imagen se guarda aparte; aquí solo se anota que existe.
export const foto = (M, tok, id, img) => {
  sana(M); const p = M.pl.find((x) => x.tok === tok) || no('Vuelve a entrar a la mesa'), m = /^(t\d)_(\d{1,2}|caja)$/.exec(id) || no('Esa propiedad no existe');
  const tb = tab(M, m[1]); if (m[2] !== 'caja' && !tb.cat[m[2]]) no('Esa propiedad no existe'); if (img === undefined) return M.fotos[id] ? 1 : no('No hay foto');
  admin(M, p); if (typeof img !== 'string' || img.length > 110000 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(img)) no('Esa foto no se puede guardar'); M.fotos[id] = M.v + 1; return 1;
};

// Borrar una mesa del servidor: solo quien la creó.
export const borrable = (M, tok) => { admin(M, M.pl.find((x) => x.tok === tok) || no('Vuelve a entrar a la mesa')); };

// Si la única caja de la mesa dice que gana quien junte más dinero, las propiedades no cuentan al final.
const soloDinero = (M) => !M.eq && M.tab.length === 1 && reglaDe(M.tab[0]).gana === 'dinero';
// Lo único que sale hacia cada celular. Los saldos ajenos no se mandan hasta terminar.
// Lo que anuncia el narrador y no es una jugada. Cada aviso trae su hora, para que todos los celulares lo digan juntos.
export const anuncia = (M, t = Date.now()) => {
  if (M.fin && t - M.fin > 15000) return 0;
  const A = (M.nar ??= { n: 0, l: [], ll: M.orden ? M.pl.length : 0 }), n0 = A.n, l0 = A.l.length, ev = M.hasta > t ? M.hasta : 0, r = M.sorp?.r, s = M.sub; let quito = 0;
  const pon = (k, en, x = {}) => A.l.push({ n: ++A.n, k, t: en, ...x }), quita = (f) => { const z = A.l.length; A.l = A.l.filter((x) => !f(x)); quito += z - A.l.length; };
  A.l = A.l.filter((x) => x.t > t - 5000);
  if (M.fin) { if (!A.fin) { A.fin = 1; quita((x) => x.t > t); pon('fin', Math.max(t + 1900, ev + 200)); } return A.n !== n0 ? 1 : 0; }
  A.fin = 0;
  // Alguien ofreció más, contestó o ya no hay subasta: la cuenta atrás ya no va.
  quita((x) => (x.k === 'martillo' && (s?.id !== x.id || s.fin !== x.fin)) || (x.k === 'puja' && x.t > t + 300 && (s?.id !== x.id || s.c !== x.c)) || (x.k === 'tiempo' && r?.id !== x.id) || (x.k === 'diez' && (r || s || M.sorp?.t !== x.id)) || (['espera', 'termina'].includes(x.k) && x.t > t && M.tiro?.n !== x.id));
  if (!M.orden && !M.tiro) { if (M.pl.length > A.ll) pon('llega', t + 1700, { p: M.pl.at(-1).id }); A.ll = M.pl.length; }
  const vivos1 = M.pl.filter((q) => !q.out).length, listo = M.orden && vivos1 > 1;
  if (listo && !A.ini) { A.ini = 1; if (!M.tiro?.n) pon('inicio', Math.max(t + 1900, ev + 200)); }
  const p = listo ? abierto(M) || leToca(M) : '';
  if (p && A.p !== p) { A.p = p; A.de = t; A.av = 0; quita((x) => x.k === 'turno' && x.t > t); pon('turno', Math.max(t + 1900, ev + 200), { p }); }
  if (s && s.p && (A.s !== s.id || A.c !== s.c)) { A.s = s.id; A.c = s.c; pon('puja', Math.max(t + 1700, ev + 100), { p: s.p, c: s.c, id: s.id }); }
  if (s && A.m !== s.id + s.fin && s.fin - t <= 6300 && s.fin - t > 4400) { A.m = s.id + s.fin; pon('martillo', s.fin - 3100, { id: s.id, fin: s.fin }); }
  if (r && (r.dd || r.el || r.vo) && !r.j && r.faltan?.length && A.r !== r.id + '-' + r.fase && r.fin - t <= 7200 && r.fin - t > 5200) { A.r = r.id + '-' + r.fase; pon('tiempo', r.fin - 5000, { id: r.id }); }
  if (listo && M.eq && M.tiro && M.sorp && !r && !s && A.d !== M.sorp.t && M.sorp.t - t <= 12500 && M.sorp.t - t > 9000) { A.d = M.sorp.t; pon('diez', Math.max(t + 1000, M.sorp.t - 10000), { id: M.sorp.t }); }
  // Lleva mucho rato: primero le recuerda que tire; si ya tiró, que pase el turno. Una sola vez.
  if (p && !A.av && !r && !s && !ev && t - A.de > (abierto(M) === p ? 90000 : 45000)) { A.av = 1; pon(abierto(M) === p ? 'termina' : 'espera', t + 1700, { p, id: M.tiro?.n }); }
  if (r || s) A.de = Math.max(A.de || 0, t - 20000);
  return A.n !== n0 || quito ? 1 : 0;
};
export const ver = (M, tok) => {
  sana(M);
  const p = M.pl.find((x) => x.tok === tok) || no('Vuelve a entrar a la mesa');
  const { tok: _t, pin: _p, tries: _r, bloq: _b, ...yo } = p;
  const mias = M.props.filter((q) => q.o === p.id).map((q) => ({ ...q, renta: renta(M, q), grupo: grupo(M, q), tc: topeObra(M, q), ahi: estaAhi(M, p, q) ? 1 : 0, esp: esperaObra(M, q, p) ? 1 : 0, ...(q.s && q.hc && !q.e ? { mo: tocaObra(M, q, p) } : {}), multi: multi(M, q) ? 1 : 0, her: hermana(M, q), ab: q.h || q.s || q.e ? null : banca(M, p, q) }));
  const tiene = p.held.concat(p.carta || []);
  const casa = (x) => enCasas(M, x);
  return {
    code: M.code, v: M.v, vuelve: pideV(M, (x) => !pasaV(M, x) && decide(M, p, x) && !(x.si || []).includes(p.id)).map((x) => ({ i: x.i, id: x.id, n: x.n, ...(faltanV(M, x) > 1 && p.id !== x.id ? { dos: 1 } : {}) })), creador: M.pl[0] === p, manual: M.pl[0] === p ? M.props.filter((q) => !q.rs).map((q) => ({ id: q.id, n: q.n, b: q.b, rent: q.rent, hc: q.hc })) : [], neg: NE.ver(M, p), rifa: SO.ver(M, p), tab: M.neg.on.bar ? M.tab.map((t) => ({ ...t, cat: t.cat.map((e, i) => { const z = hoy(M, t, e, i); return z === e ? e : { ...z, base: e.price }; }) })) : M.tab, uni: M.uni ? 1 : 0, yo: { ...yo, ...(M.uni ? { div: divDe(M, p) } : {}), usa: p.usa === 2 ? 0 : p.usa, zaga: ultimo(M, p) ? 1 : 0, imp: debeImp(M, p) ? 1 : 0, rem: p.bal < 0 && remedio(M, p) ? 1 : 0, apu: apurado(M, p) ? 1 : 0, paga: p.paga && p.paga.fin > Date.now() ? { ...p.paga, resta: p.paga.fin - Date.now() } : null }, props: mias, enProps: casa(p), enInv: invertido(M, p), inv: enBolsa(M), fx: enFx(M), bote: M.bote, joya: Object.fromEntries(Object.entries(M.joya).map(([k, j]) => [k, { o: j.o, p: arrebato(M, k), digno: digno(M, k) ? 1 : 0, ya: j.t === M.tiros ? 1 : 0 }])), sin: M.sin ? 1 : 0, mando: M.sin && M.tab.length > 1 ? M.tab.map((t) => [t.id, jefeDe(M, t.id)]) : [], calor: calor(M), eq: M.eq ? 1 : 0, sorp: M.sorp ? { ...M.sorp, ...(M.sorp.r?.el ? { r: { ...M.sorp.r, el: M.sorp.r.el[p.id] === undefined ? {} : { [p.id]: M.sorp.r.el[p.id] } } } : {}), ...(M.sorp.r?.j ? { r: tapaJ(M.sorp.r, p.id, Date.now()), resta: (VUELA.includes(M.sorp.r.k) && M.sorp.r.fase === 2) || M.sorp.r.k === 'embiste' ? 0 : M.sorp.r.fin - Date.now() } : M.sorp.r?.pa ? { r: { ...M.sorp.r, fin: 0, du: 0 }, resta: 0, rit: ritmo(M, Date.now()) } : { resta: (M.sorp.r ? M.sorp.r.fin : M.sorp.t) - Date.now() }) } : null, boleto: { c: boleto(M, p).c, a: boleto(M, p).a?.id || '' }, bang: M.bang, term: M.term, art: M.art, ruta: rutaDe(M), fija: M.fija ? 1 : 0, gana: soloDinero(M) ? 1 : 0,
    // Tus partes en vaquitas y, de cada propiedad, cuánto vale completa y cuánto puedes comprar.
    partes: M.props.filter((q) => q.s?.[p.id]).map((q) => ({ id: q.id, e: q.e, b: q.b, i: q.i, n: q.n, col: q.col, k: q.k, o: q.o, h: q.h, hm: q.hm, mort: q.mort, pct: q.s[p.id], venta: q.v?.[p.id] || 0, v: Math.floor((valor(M, q) * q.s[p.id]) / 100), renta: renta(M, q) })),
    mercado: M.props.filter((q) => typeof q.i === 'number').map((q) => ({ id: q.id, v: valor(M, q), hay: disponible(q, p) })), vaca: M.vaca || null, tope: M.inicio, mazo: M.deck.length, fin: M.fin, tiro: M.tiro || null, b: M.rel?.n || 0, notas: M.notas || [], toca: leToca(M), sigue: sigueA(M), orden: enOrden(M).filter((q) => !q.out).map((q) => q.id), sorteo: M.orden ? 1 : 0, espera: abierto(M), turnos: M.turnos || 0, lleva: M.tiro?.fin ? Date.now() - M.tiro.fin : 0,
    pl: M.pl.map((x) => ({ id: x.id, n: x.n, h: x.h, tab: x.tab, jail: x.jail, out: x.out, pos: x.pos, sal: x.sal ? 1 : 0, cel: x.cel ? 1 : 0, tar: x.tar, pow: x.pow, nt: x.nt || 0, sd: x.sd, sr: x.sr })),
    // Quién es dueño de qué y cuántas casas tiene es público, como en la mesa; rentas, dinero e hipotecas no.
    duenos: M.props.map((q) => ({ id: q.id, b: q.b, i: q.i, n: q.n, col: q.col, o: q.o, s: q.s, v: q.v, e: q.e, ...(q.h ? { ca: q.h > 4 || (q.hm || 5) === 1 ? 5 : q.h } : {}) })),
    nar: (M.nar?.l || []).map((x) => ({ n: x.n, k: x.k, t: x.t, falta: x.t - Date.now(), ...(x.p ? { p: x.p } : {}), ...(x.c ? { c: x.c } : {}) })),
    ev: M.ev && M.hasta > Date.now() && !ajeno(M, p) ? { ...M.ev, lin: M.ev.lin.filter((l) => !l.solo || l.solo.includes(p.id)).map((l) => (l.e?.k === 'reparto' && l.e.cs ? { ...l, e: { ...l.e, cs: { [p.id]: l.e.cs[p.id] } } } : l)), falta: M.ev.t - Date.now() } : null,
    fotos: M.fotos, ...(M.dib ? { dib: M.dib } : {}), casas: M.casas || 'color', rojos: M.rojos === 0 ? 0 : 1, pases: M.pases, exp: M.exp, pozo: M.pozo, auto: M.auto, gano: M.gano, siete: p.ofe.includes('f06') && M.siete !== p.id ? M.siete : '', ruedas: Object.fromEntries(Object.keys(RUEDAS).map((k) => [k, pesos(M, k, p)])),
    sub: M.sub && { ...M.sub, ok: undefined, resta: Math.max(0, M.sub.fin - Date.now()) },
    pres: M.pres.filter((r) => r.a === p.id || r.de === p.id), ap: M.ap.map((b) => (b.p === p.id ? b : { ...b, d: undefined })), med: M.fin ? JU.medallas(M) : null, res: M.fin ? JU.resumen(M) : null,
    tratos: M.tratos.filter((r) => r.a === p.id || r.de === p.id), pedidos: M.pedidos.filter((r) => r.a === p.id || r.de === p.id), obras: verObras(M, p), propon: propone(M, p),
    cartas: tiene.filter((id) => id.includes('/') || M.cust.some((c) => c[0] === id)).map((id) => carta(M, id)),
    req: M.req.filter((r) => r.a === p.id || r.de === p.id),
    tx: M.tx.filter((x) => x.a === p.id || x.b === p.id).slice(0, 80).map(({ uso, ...x }) => (uso?.length && (x.a === p.id || x.mm) ? { ...x, uso } : x)),
    news: M.news.filter((x) => !x.solo || x.solo.includes(p.id)).slice(0, 30),
    ranking: M.fin ? M.pl.map((x) => ({ id: x.id, bal: x.bal, props: casa(x), inv: invertido(M, x), out: x.out, cayo: x.cayo || 0, preso: !M.eq && M.exp.carcel && x.jail ? 1 : 0, l: M.props.filter((q) => parte(q, x.id)).map((q) => ({ n: q.n, col: q.col, b: q.b, h: q.h || 0, p: parte(q, x.id), v: Math.floor((valor(M, q) * parte(q, x.id)) / 100) })).sort((a, b) => b.v - a.v) })).sort((a, b) => (b.id === M.gano) - (a.id === M.gano) || a.out - b.out || (M.eq ? b.cayo - a.cayo : 0) || a.preso - b.preso || b.bal + b.inv - a.bal - a.inv + (soloDinero(M) ? 0 : b.props - a.props)) : null,
  };
};
