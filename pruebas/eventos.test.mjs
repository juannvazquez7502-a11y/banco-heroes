// Símbolos por moneda y eventos por reloj: buenos, malos y retos con castigo.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { crear, unir, operar, ver, reloj } from '../src/juego.mjs'; import { atender } from '../src/api.mjs'; import { EDICIONES, dinero, aComun } from '../public/catalogo.mjs';
import { EVENTOS, TONOS, tono, porReloj, porJugada, tiraReto, PRIMERO, DESDE, HASTA } from '../public/eventos.mjs'; import { INTER } from '../public/economia.mjs';
const caja = (id) => { const e = EDICIONES.find((x) => x.id === id); return { ed: id, n: e.n, ini: e.ini, sal: e.sal, sim: e.sim }; };
const mesa = (l, n = 4, eq = 1) => { const M = crear('ABCDE', l.map(caja), { ruta: l.length > 1 ? 1 : 0, eq }), tk = ['spider', 'thor', 'iron', 'hulk', 'coche', 'gato', 'avion', 'maleta'].slice(0, n).map((h, i) => { const r = unir(M, { h, n: 'J' + i, pin: '1111' }); assert.ok(r.tok, h); return r.tok; }); return { M, tk }; };
const suma = (o) => Object.values(o).reduce((a, b) => a + b, 0);
// Solo el módulo de eventos, con azar fijo: k es el evento que debe salir.
const solo = (M, k) => {
  let seq = []; const t0 = 1e12, x = { get vivos() { return M.pl.filter((p) => !p.out); }, toca: '', fortuna: (p) => p.bal, libres: 99, gema: () => true, tiene: () => true, bolsa: (s) => { x.b = s; }, azar: (n) => (seq.length ? seq.shift() % n : 0), mezcla: (l) => l, paga: (p, c) => { p.bal += c; }, cobra: (p, c) => { p.bal -= c; }, castiga: (p, c) => { p.bal -= c; return { modo: 'lana', c }; } };
  M.tiro = { p: '', n: 0 }; const tn = Object.keys(TONOS).indexOf(tono(k)); M.sorp = { t: 0, k: '', r: null };
  const junto = M.tab.length > 1 && new Set(M.pl.map((p) => p.tab)).size > 1, l = EVENTOS.filter((e) => tono(e[0]) === tono(k) && (junto || !['mundo', 'tormenta'].includes(e[0]))), quien = [...new Set(l.map((e) => e[1]))], e = l.find((z) => z[0] === k);
  const sale = (mas = []) => { seq = [tn, quien.indexOf(e[1]), l.filter((z) => z[1] === e[1]).indexOf(e), 0, ...mas]; M.tmp = { lin: [] }; assert.equal(porReloj(M, x, t0), 1); seq = []; const r = M.tmp.lin.at(-1); assert.equal(r.e.k, k); return r; };
  const tira = (p, dados, op) => { M.tmp = { lin: [] }; if (op) { porJugada(M, x, p, op, t0); return M.tmp.lin; } assert.equal(tiraReto(M, p.id, dados, t0), undefined); if (M.sorp.r.faltan.length) return []; assert.ok(M.sorp.r.fin <= t0 + 5000); porReloj(M, x, M.sorp.r.fin); return M.tmp.lin; };
  const vence = () => { M.tmp = { lin: [] }; porReloj(M, x, M.sorp.r.fin); return M.tmp.lin; }; return { x, sale, tira, vence };
};
test('Cada moneda de la mesa tiene un símbolo distinto', () => {
  for (const l of [['t-marvel3', 'm-super', 't-fm'], ['m-super', 'm-clasico', 'm-banco15', 't-marvel3', 't-marvel', 't-fm', 't-mex', 'm-junior']]) { const { M } = mesa(l), s = [...M.tab.map((t) => t.sg), INTER.sim]; assert.ok(s.every(Boolean), s.join()); assert.equal(new Set(s).size, l.length + 1, s.join()); for (const t of M.tab) assert.ok(dinero(t, aComun(t, t.ini)).startsWith(t.sg)); }
  assert.equal(mesa(['t-marvel3'], 2, 0).M.tab[0].sg, undefined);
});
test('Hay buenos, malos y retos, y cada evento hace lo que dice', () => {
  assert.deepEqual(Object.keys(TONOS).map((k) => EVENTOS.filter((e) => tono(e[0]) === k).length), [7, 6, 5]);
  for (const [k, , , , , g, c] of EVENTOS.filter((e) => tono(e[0]) !== 'reto')) {
    const { M } = mesa(['m-clasico', 'm-super']); M.pl[0].tab = 't1'; const s = solo(M, k), a = M.pl.map((p) => p.bal), r = s.sale(), d = M.pl.map((p, i) => p.bal - a[i]), n = d.filter(Boolean).length, para = EVENTOS.find((e) => e[0] === k)[1];
    if (g) assert.ok(d.every((x) => x >= 0) && n, k); if (c) assert.ok(d.every((x) => x <= 0) && n, k); if (g || c) assert.ok(para === 'todos' ? n === 4 : para === 'uno' ? n === 1 : n > 1 && n < 4, k + n); if (['auge', 'desplome'].includes(k)) assert.equal(s.x.b, k === 'auge' ? 1 : -1); assert.ok(r.m && !/undefined|NaN/.test(JSON.stringify(r)), k);
  }
});
test('Retos: quien gana cobra y quien pierde paga', () => {
  { const { M } = mesa(['m-clasico']), c = solo(M, 'meta'), b = M.pl[0].bal; assert.equal(c.sale().e.meta, 27); for (const p of M.pl.slice(0, 3)) assert.equal(c.tira(p, [6, 6]).length, 0); assert.equal(c.tira(M.pl[3], [1, 1])[0].e.fase, 'gana'); assert.ok(M.pl.every((p) => p.bal > b)); }
  { const { M } = mesa(['m-clasico']), c = solo(M, 'meta'), b = M.pl[0].bal; c.sale(); for (const p of M.pl.slice(0, 3)) c.tira(p, [1, 1]); assert.equal(c.tira(M.pl[3], [1, 1])[0].e.fase, 'pierde'); assert.ok(M.pl.every((p) => p.bal < b)); assert.equal(M.sorp.r, null); }
  { const { M } = mesa(['m-clasico']), c = solo(M, 'equipos'); c.sale(); const b = M.pl.map((p) => p.bal); let l; M.pl.forEach((p, i) => { l = c.tira(p, i < 2 ? [5, 5] : [1, 2]); }); assert.deepEqual(l.map((x) => x.e.fase), ['gana', 'pierde']); assert.deepEqual(M.pl.map((p, i) => Math.sign(p.bal - b[i])), [1, 1, -1, -1]); }
  { const { M } = mesa(['m-clasico']), c = solo(M, 'mayor'); c.sale(); let l; M.pl.forEach((p, i) => { l = c.tira(p, [i < 3 ? i + 2 : 1, 1]); }); assert.deepEqual(l.map((x) => x.e.ids[0]), [M.pl[2].id, M.pl[3].id], 'gana el más alto y pierde el más bajo'); }
  { const { M } = mesa(['m-clasico']), c = solo(M, 'mision'); c.sale(); const r = M.sorp.r, p = M.pl.find((q) => q.id === r.a), b = p.bal; r.m = 'gema'; assert.equal(c.tira(p, null, { t: 'gema', vende: 1 }).length, 0); assert.equal(c.tira(p, null, { t: 'gema', n: 1 })[0].e.fase, 'gana'); assert.ok(p.bal > b); }
});
test('Si se acaba el tiempo, paga quien no hizo el reto: su dado cuenta cero', () => {
  { const { M } = mesa(['m-clasico']), c = solo(M, 'rapido'); c.sale(); const b = M.pl.map((p) => p.bal); M.sorp.r.van = [M.pl[2].id, M.pl[0].id]; c.vence(); assert.deepEqual(M.pl.map((p, i) => Math.sign(p.bal - b[i])), [0, -1, 1, -1]); }
  { const { M } = mesa(['m-clasico']), c = solo(M, 'mision'); c.sale(); M.sorp.r.m = 'fondo'; assert.equal(c.vence()[0].e.fase, 'pierde'); }
  { const { M } = mesa(['m-clasico']), c = solo(M, 'mayor'); c.sale(); c.tira(M.pl[0], [6, 6]); c.tira(M.pl[1], [1, 1]); c.tira(M.pl[2], [1, 1]); const b = M.pl.map((p) => p.bal); c.vence(); assert.deepEqual(M.pl.map((p, i) => Math.sign(p.bal - b[i])), [1, 0, 0, -1]); }
  { const { M } = mesa(['m-clasico']), c = solo(M, 'mayor'); c.sale(); c.tira(M.pl[0], [1, 1]); c.tira(M.pl[1], [2, 2]); M.pl[3].out = 1; c.tira(M.pl[3], null, { t: 'quiebra' }); assert.equal(c.tira(M.pl[2], [3, 3])[0].e.fase, 'gana', 'si alguien quiebra, el reto termina igual'); }
});
// Corre la mesa real con un reloj inventado y el azar de verdad.
const corre = (M, seg, cada) => { let t = Date.now(); reloj(M, t); for (let i = 0; i < seg; i += 5) { t += 5000; M.hasta = 0; const s = M.sub; if (s) { s.fin = 0; const tk = M.pl.find((p) => !p.out).tok; operar(M, tk, { t: 'cerrar' }, 'c' + t); M.hasta = 0; } const r = reloj(M, t); cada?.(r, t); } return t; };
test('Salen por reloj aunque nadie tire, entre 3 y 6 minutos, de los tres tipos y sin dejar a nadie en deuda', () => {
  const vistos = {}, castigos = {}; for (let z = 0; z < 25; z++) {
    const { M, tk } = mesa(['m-clasico', 'm-super'], 4); M.tiro = { p: M.pl[0].id, n: 1, d: 0 }; M.pl.forEach((p, i) => { p.usa = 0; p.compra = 1; operar(M, tk[i], { t: 'comprar', i: [1, 6, 11, 16][i] }, 'q' + i); M.hasta = 0; }); assert.ok(M.props.length > 2); let ult = 0, n = 0, visto = -1;
    corre(M, 3000, (r, t) => { for (const p of M.pl) { assert.ok(p.bal >= 0, 'en deuda'); if (p.div) assert.equal(suma(p.div), p.bal); } for (const q of M.props) if (q.s) assert.ok(suma(q.s) <= 100); if (r !== 2 || !M.ev || M.ev.id === visto) return; visto = M.ev.id; for (const x of M.ev.lin) if (x.k === 'evento') { if (x.e.modo) castigos[x.e.modo] = 1; if (x.e.fase !== 'gana' && x.e.fase !== 'pierde' || tono(x.e.k) === 'malo') { if (ult) assert.ok(t - ult >= DESDE * 1000 - 5000 && t - ult <= HASTA * 1000 + 700000); ult = t; n++; vistos[tono(x.e.k)] = (vistos[tono(x.e.k)] || 0) + 1; } } assert.deepEqual(ver(M, tk[0]).ev.lin, ver(M, tk[1]).ev.lin); });
    assert.ok(n >= 5, 'solo salieron ' + n);
  }
  const v = Object.values(vistos), t = v.reduce((a, b) => a + b, 0); assert.equal(v.length, 3); assert.ok(v.every((x) => x / t > 0.22 && x / t < 0.45), JSON.stringify(vistos)); assert.deepEqual(Object.keys(castigos).sort(), ['lana', 'parte', 'prop']);
});
test('Castigo: subasta de acciones. Quien gana se lleva la parte y paga a quien la perdió; si nadie ofrece, paga y se la queda', () => {
  const pone = () => { const { M, tk } = mesa(['m-clasico'], 3); M.pl[0].compra = 1; operar(M, tk[0], { t: 'comprar', i: 5 }, 'a'); M.hasta = 0; const q = M.props[0]; M.sub = { id: 'z', b: 't0', i: null, prop: q.id, n: '30 % de ' + q.n, col: q.col, price: 10, mort: 0, de: M.pl[0].id, c: 0, p: '', min: 1000, paso: 1000, fin: Date.now() + 9e4, pct: 30, mul: 5000 }; return { M, tk, q }; };
  { const { M, tk } = pone(), a = M.pl[0].bal, b = M.pl[1].bal; assert.throws(() => operar(M, tk[0], { t: 'puja', id: 'z', c: 2000 }, 'x'), /por lo tuyo/); delete M.tmp; operar(M, tk[1], { t: 'puja', id: 'z', c: 4000 }, 'b'); M.sub.fin = 0; operar(M, tk[2], { t: 'cerrar' }, 'c'); assert.deepEqual(M.props[0].s, { [M.pl[0].id]: 70, [M.pl[1].id]: 30 }); assert.equal(M.pl[0].bal, a + 4000); assert.equal(M.pl[1].bal, b - 4000); assert.equal(M.sub, null); }
  { const { M, tk } = pone(), a = M.pl[0].bal; M.sub.fin = 0; operar(M, tk[2], { t: 'cerrar' }, 'c'); assert.equal(M.props[0].s, undefined); assert.equal(M.pl[0].bal, a - 5000); }
});
test('El más rápido: gana el primero que llega al banco y nadie toca dos veces', () => {
  const { M, tk } = mesa(['m-clasico'], 3), v = M.pl; M.tiro = { p: v[0].id, n: 1, d: 0 }; M.sorp = { t: 9e15, k: 'rapido', r: { id: 1, k: 'rapido', c: 9000, pena: 4000, fin: Date.now() + 9e4, faltan: [], pts: {}, van: [] } }; const b = v.map((p) => p.bal);
  operar(M, tk[2], { t: 'toca' }, '1'); operar(M, tk[2], { t: 'toca' }, '2'); assert.equal(M.sorp.r.van.length, 1); operar(M, tk[0], { t: 'toca' }, '3'); operar(M, tk[1], { t: 'toca' }, '4'); assert.equal(M.sorp.r, null); assert.deepEqual(M.pl.map((p, i) => Math.sign(p.bal - b[i])), [0, 0, 1]); M.hasta = 0; assert.throws(() => operar(M, tk[1], { t: 'toca' }, '5'), /acabó/);
});
test('Con dados de la caja también salen los retos; una mesa vieja no tiene eventos', () => {
  { const { M } = mesa(['m-clasico']); M.tab[0].mesa = 1; M.tiro = { p: M.pl[0].id, n: 1 }; let hubo = 0; corre(M, 15000, () => { if (M.sorp?.r?.dd) hubo = 1; }); assert.ok(hubo); }
  { const { M } = mesa(['m-clasico'], 4, 0); M.tiro = { p: M.pl[0].id, n: 1 }; corre(M, 2000); assert.equal(M.sorp, undefined); }
});
test('Si todos cierran la app, el tiempo no corre', () => { const { M } = mesa(['m-clasico']), t = Date.now(); M.tiro = { p: M.pl[0].id, n: 1 }; reloj(M, t); reloj(M, t + 5000); const a = M.sorp.t, n = M.rel.n; reloj(M, t + 3.6e6); assert.ok(M.sorp.t > a + 3.5e6); assert.equal(M.rel.n, n + 1); assert.ok(PRIMERO > 60); });
test('El banco manda solo los precios cuando no hubo jugada, y nunca lo que tienen los demás', async () => {
  let G = null; const al = { leer: async () => G && { M: structuredClone(G), marca: G.v }, guardar: async (c, M, m) => { if ((G?.v ?? null) !== m) return false; G = structuredClone(M); return true; } }, T = ['m-clasico'].map(caja);
  const [, a] = await atender(al, { a: 'crear', tableros: T, exp: { eq: 1 }, h: 'thor', n: 'A', pin: '1111' }), [, b] = await atender(al, { a: 'unir', code: a.code, h: 'iron', n: 'B', pin: '1111' }), [, v] = await atender(al, { a: 'ver', code: a.code, tok: a.tok });
  assert.deepEqual((await atender(al, { a: 'ver', code: a.code, tok: a.tok, v: v.v, b: v.b }))[1], { igual: 1 }); G.rel.t -= 20000; const [, p] = await atender(al, { a: 'ver', code: a.code, tok: a.tok, v: v.v, b: v.b }); assert.equal(p.igual, 1); assert.equal(p.b, v.b + 2); assert.deepEqual(Object.keys(p).sort(), ['b', 'enInv', 'igual', 'inv', 'notas']); assert.ok(p.inv.alma.h.length > 2);
  const [, q] = await atender(al, { a: 'ver', code: a.code, tok: b.tok, v: v.v, b: v.b }); assert.deepEqual(q.inv, p.inv, 'todos ven el mismo precio'); assert.ok(!/"[kf]":/.test(JSON.stringify(q.inv)), 'no se avisa cuánto dura la racha');
});

// --- Lo que hallaron los revisores
const forzada = () => { const { M, tk } = mesa(['m-clasico'], 3); M.pl[0].compra = 1; operar(M, tk[0], { t: 'comprar', i: 5 }, 'a'); M.hasta = 0; const q = M.props[0]; M.sub = { id: 'z', b: 't0', i: null, prop: q.id, n: q.n, col: q.col, price: 100, mort: 0, de: M.pl[0].id, c: 0, p: '', min: 1000, paso: 1000, fin: Date.now() + 9e4, mul: 5000 }; return { M, tk, q }; };
test('El castigo no se esquiva: ni con una oferta sin fondos ni regalando la propiedad', () => {
  { const { M, tk } = forzada(); operar(M, tk[1], { t: 'puja', id: 'z', c: 4000 }, 'b'); M.pl[1].bal = 100; M.pl[1].div = null; const a = M.pl[0].bal; M.sub.fin = 0; operar(M, tk[2], { t: 'cerrar' }, 'c'); assert.equal(M.pl[0].bal, a - 5000); assert.equal(M.props[0].o, M.pl[0].id); }
  { const { M, tk, q } = forzada(); assert.throws(() => operar(M, tk[0], { t: 'trato', a: M.pl[1].id, doy: [q.id], pido: [], px: 0 }, 'b'), /subastando/); }
});
test('Las cartas que quitan turnos sí los quitan, una sola vez cada uno', () => {
  const sig = (M) => ver(M, M.pl[0].tok).toca, tira = (M) => { const p = M.pl.find((q) => q.id === sig(M)); for (const q of M.pl) Object.assign(q, { pos: 1, sal: 0, carta: '', rul: [], jail: 0, bal: 1e7, div: null, ubica: 0 }); M.req = []; M.hasta = 0; operar(M, p.tok, { t: 'tirar' }, 't' + Math.random()); Object.assign(M.tiro, { d: 0, libre: 1 }); return p.n; };
  for (const [quien, n, debe] of [[0, 1, 'J1 J2 J1 J2 J0'], [1, 2, 'J2 J0 J2 J0 J1'], [2, 1, 'J1 J0 J1 J2 J0']]) { const { M } = mesa(['m-clasico'], 3); M.orden = M.pl.map((p) => p.id); assert.equal(tira(M), 'J0'); M.pl[quien].pierde = n; const l = []; for (let i = 0; i < 5; i++) l.push(tira(M)); if (quien) assert.equal(l.join(' '), debe); else assert.equal(l.slice(0, 3).join(' '), 'J1 J2 J1'); assert.ok(M.pl.every((p) => !p.pierde), 'quedaron turnos'); }
  { const { M } = mesa(['m-clasico'], 2); M.orden = M.pl.map((p) => p.id); tira(M); M.pl.forEach((p) => { p.pierde = 2; }); assert.equal(tira(M), 'J1', 'si todos pierden turno, nadie se traba'); assert.equal(tira(M), 'J0'); }
});
test('Quien se une a medio reto no paga ni cobra, y un equipo que se quedó sin gente anula el duelo', () => {
  { const { M } = mesa(['m-clasico']), c = solo(M, 'mayor'); c.sale(); unir(M, { h: 'coche', n: 'Tarde', pin: '1111' }); const b = M.pl[4].bal; M.pl.forEach((p, i) => { if (i < 4) c.tira(p, [i + 1, 1]); }); assert.equal(tiraReto(M, M.pl[4].id, [1, 1], 1e12), 'Ese reto ya terminó'); assert.equal(M.sorp.r, null); assert.equal(M.pl[4].bal, b); }
  { const { M } = mesa(['m-clasico']), c = solo(M, 'equipos'); c.sale(); M.pl[2].out = M.pl[3].out = 1; c.tira(M.pl[0], null, { t: 'x' }); const b = M.pl.map((p) => p.bal); assert.equal(c.vence().length, 0); assert.deepEqual(M.pl.map((p) => p.bal), b); assert.equal(M.sorp.r, null); }
});
test('El dado del reto: todos tiran a la vez, una vez cada quien, sin turno ni mover la ficha, y el resultado sale solo', () => {
  const { M, tk } = mesa(['m-clasico'], 3), v = M.pl; M.orden = v.map((p) => p.id); M.tiro = { p: v[0].id, n: 1, d: 0 }; M.sorp = { t: 9e15, k: 'meta', r: { id: 1, k: 'meta', c: 9000, pena: 4000, meta: 3, fin: Date.now() + 3e4, faltan: v.map((p) => p.id), va: v.map((p) => p.id), pts: {}, dd: {} } }; const pos = v.map((p) => p.pos), b = v.map((p) => p.bal), toca = ver(M, tk[0]).toca;
  assert.throws(() => operar(M, tk[1], { t: 'tirar' }, 't'), /terminen el reto/); operar(M, tk[2], { t: 'dado' }, '1'); assert.equal(M.hasta || 0, 0, 'no tapa la pantalla de los demás'); assert.throws(() => operar(M, tk[2], { t: 'dado' }, '2'), /Ya tiraste/);
  const d = ver(M, tk[0]).sorp.r.dd[v[2].id]; assert.ok(d.every((n) => n >= 1 && n <= 6)); assert.equal(ver(M, tk[1]).sorp.r.pts[v[2].id], d[0] + d[1]); operar(M, tk[0], { t: 'dado' }, '3'); operar(M, tk[1], { t: 'dado' }, '4');
  assert.ok(M.sorp.r.fin - Date.now() < 3300, 'ya no espera los 30 segundos'); assert.equal(reloj(M, Date.now() + 3300), 2); assert.equal(M.ev.lin[0].e.fase, 'gana'); assert.deepEqual(v.map((p, i) => p.bal - b[i]), [M.ev.lin[0].c, M.ev.lin[0].c, M.ev.lin[0].c]); assert.deepEqual(v.map((p) => p.pos), pos); assert.equal(ver(M, tk[0]).toca, toca); M.hasta = 0; assert.throws(() => operar(M, tk[0], { t: 'dado' }, '5'), /terminó/);
});