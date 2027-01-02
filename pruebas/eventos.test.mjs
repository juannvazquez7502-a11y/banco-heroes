// Símbolos por moneda y eventos por reloj: buenos, malos y retos con castigo.
import { randomInt } from 'node:crypto'; import { test } from 'node:test'; import assert from 'node:assert/strict';
import { crear, unir, operar, ver, reloj } from '../src/juego.mjs'; import { atender } from '../src/api.mjs'; import { EDICIONES, dinero, aComun } from '../public/catalogo.mjs';
import { EVENTOS, TONOS, tono, porReloj, porJugada, tiraReto, PRIMERO, DESDE, HASTA, AIRE, respira, jugables, eligeReto, ELIGE, DADO, BOTON, TIPOS, tipoEv } from '../public/eventos.mjs'; import { INTER } from '../public/economia.mjs';
const caja = (id) => { const e = EDICIONES.find((x) => x.id === id); return { ed: id, n: e.n, ini: e.ini, sal: e.sal, sim: e.sim }; };
const mesa = (l, n = 4, eq = 1) => { const M = crear('ABCDE', l.map(caja), { ruta: l.length > 1 ? 1 : 0, eq }), tk = ['spider', 'thor', 'iron', 'hulk', 'coche', 'gato', 'avion', 'maleta'].slice(0, n).map((h, i) => { const r = unir(M, { h, n: 'J' + i, pin: '1111' }); assert.ok(r.tok, h); return r.tok; }); return { M, tk }; };
const suma = (o) => Object.values(o).reduce((a, b) => a + b, 0);
// Solo el módulo de eventos, con azar fijo: k es el evento que debe salir.
const solo = (M, k) => {
  let seq = []; const t0 = 1e12, x = { get vivos() { return M.pl.filter((p) => !p.out); }, toca: '', fortuna: (p) => p.bal, libres: 99, gema: () => true, tiene: () => true, bolsa: (s) => { x.b = s; }, azar: (n) => (seq.length ? seq.shift() % n : 0), mezcla: (l) => l, pregunta: (k) => { const q = { pre: '¿Sí?', dur: 20000, ops: ['a', 'b', 'c'], bien: 0, dato: 'd' }; return k === 'catafixia' ? { qs: [q, q, q], pz: [0, 1, 2].map((g) => ['coche', 'x', 'un coche', g]) } : q; }, pesito: (p) => { p.bal++; return 1; }, paga: (p, c) => { p.bal += c; }, cobra: (p, c) => { p.bal -= c; return c; }, castiga: (p, c) => { p.bal -= c; return { modo: 'lana', c }; }, props: () => 3, casas: () => 2, invertido: () => M.inicio / 5, pasa: (a, b, c) => { a.bal -= c; b.bal += c; return c; }, gemas: () => 1, regalaGema: () => 'Gema', rompeGema: () => 'Gema', preso: (p) => p.jail || 0, suelta: (p) => { p.jail = 0; }, hipotecas: (p) => (p === M.pl[0] ? 1 : 0), alivia: () => {}, encerrable: (p) => (p.jail ? 0 : 1), encierra: (p) => { p.jail = 1; return p; } };
  M.tiro = { p: '', n: 0 }; M.sorp = { t: 0, k: '', r: null };
  if (k === 'amnistia') M.pl[1].jail = 1; if (k === 'energia') M.pl[0].pow = 0; const l = jugables(M, x), g = l.filter((z) => tipoEv(z) === tipoEv(k)), w = TIPOS.slice(0, TIPOS.findIndex((z) => z[0] === tipoEv(k))).reduce((a, z) => a + z[1], 0);
  const sale = (mas = []) => { seq = [w, g.indexOf(k), 0, ...mas]; M.tmp = { lin: [] }; assert.equal(porReloj(M, x, t0), 1); seq = []; const r = M.tmp.lin.at(-1); assert.equal(r.e.k, k); return r; };
  const tira = (p, dados, op) => { M.tmp = { lin: [] }; if (op) { porJugada(M, x, p, op, t0); return M.tmp.lin; } assert.equal(tiraReto(M, p.id, dados, t0), undefined); if (M.sorp.r.faltan.length) return []; assert.ok(M.sorp.r.fin <= t0 + 5000); porReloj(M, x, M.sorp.r.fin); return M.tmp.lin; };
  const vence = () => { M.tmp = { lin: [] }; porReloj(M, x, M.sorp.r.fin); return M.tmp.lin; }; return { x, sale, tira, vence };
};
test('Cada moneda de la mesa tiene un símbolo distinto', () => {
  for (const l of [['t-marvel3', 'm-super', 't-fm'], ['m-super', 'm-clasico', 'm-banco15', 't-marvel3', 't-marvel', 't-fm', 't-mex', 'm-junior']]) { const { M } = mesa(l), s = [...M.tab.map((t) => t.sg), INTER.sim]; assert.ok(s.every(Boolean), s.join()); assert.equal(new Set(s).size, l.length + 1, s.join()); for (const t of M.tab) assert.ok(dinero(t, aComun(t, t.ini)).startsWith(t.sg)); }
  assert.equal(mesa(['t-marvel3'], 2, 0).M.tab[0].sg, undefined);
});
test('Hay buenos, malos y retos, y cada evento hace lo que dice', () => {
  assert.deepEqual(Object.keys(TONOS).map((k) => EVENTOS.filter((e) => tono(e[0]) === k).length), [7, 7, 58]); assert.equal(new Set(EVENTOS.map((e) => e[2])).size, 72); assert.equal(TIPOS.reduce((a, z) => a + z[1], 0), 100); assert.deepEqual(TIPOS.map(([z]) => EVENTOS.filter((e) => tipoEv(e[0]) === z).length), [27, 1, 3, 2, 7, 13, 4, 1, 7, 7]);
  for (const [k, , , , , g, c] of EVENTOS.filter((e) => ['energia', 'auge', 'regalo', 'desplome', 'gema', 'amnistia', 'alivio', 'dormido', 'apagon', 'rompe', 'redada'].includes(e[0]))) {
    const { M } = mesa(['m-clasico', 'm-super']); M.pl[0].tab = 't1'; const s = solo(M, k), a = M.pl.map((p) => p.bal), r = s.sale(), d = M.pl.map((p, i) => p.bal - a[i]), n = d.filter(Boolean).length, para = EVENTOS.find((e) => e[0] === k)[1];
    assert.equal(g + c + n, 0, 'nadie gana ni pierde dinero porque sí: ' + k); assert.ok(para); if (['auge', 'desplome'].includes(k)) assert.equal(s.x.b, k === 'auge' ? 1 : -1); assert.ok(r.m && !/undefined|NaN/.test(JSON.stringify(r)), k);
  }
});
test('Retos: quien gana cobra y quien pierde paga', () => {
  { const { M } = mesa(['m-clasico']), c = solo(M, 'meta'), b = M.pl[0].bal; assert.equal(c.sale().e.meta, 27); for (const p of M.pl.slice(0, 3)) assert.equal(c.tira(p, [6, 6]).length, 0); assert.equal(c.tira(M.pl[3], [1, 1])[0].e.fase, 'gana'); assert.ok(M.pl.every((p) => p.bal > b)); }
  { const { M } = mesa(['m-clasico']), c = solo(M, 'meta'), b = M.pl[0].bal; c.sale(); for (const p of M.pl.slice(0, 3)) c.tira(p, [1, 1]); assert.equal(c.tira(M.pl[3], [1, 1])[0].e.fase, 'pierde'); assert.ok(M.pl.every((p) => p.bal < b)); assert.equal(M.sorp.r, null); }
  { const { M } = mesa(['m-clasico']), c = solo(M, 'equipos'); c.sale(); const b = M.pl.map((p) => p.bal); let l; M.pl.forEach((p, i) => { l = c.tira(p, i < 2 ? [5, 5] : [1, 2]); }); assert.deepEqual(l.map((x) => x.e.fase), ['gana', 'pierde']); assert.deepEqual(M.pl.map((p, i) => Math.sign(p.bal - b[i])), [1, 1, -1, -1]); }
  { const { M } = mesa(['m-clasico']), c = solo(M, 'mayor'); c.sale(); let l; M.pl.forEach((p, i) => { l = c.tira(p, [i < 3 ? i + 2 : 1, 1]); }); assert.deepEqual(l.map((x) => x.e.ids[0]), [M.pl[2].id, M.pl[3].id], 'gana el más alto y pierde el más bajo'); }
});
test('Si se acaba el tiempo, paga quien no hizo el reto: su dado cuenta cero', () => {
  { const { M } = mesa(['m-clasico']), c = solo(M, 'rapido'); c.sale(); const b = M.pl.map((p) => p.bal); M.sorp.r.van = [M.pl[2].id, M.pl[0].id]; c.vence(); assert.deepEqual(M.pl.map((p, i) => Math.sign(p.bal - b[i])), [0, -1, 1, -1]); }
  { const { M } = mesa(['m-clasico']), c = solo(M, 'mayor'); c.sale(); c.tira(M.pl[0], [6, 6]); c.tira(M.pl[1], [1, 1]); c.tira(M.pl[2], [1, 1]); const b = M.pl.map((p) => p.bal); c.vence(); assert.deepEqual(M.pl.map((p, i) => Math.sign(p.bal - b[i])), [1, 0, 0, -1]); }
  { const { M } = mesa(['m-clasico']), c = solo(M, 'mayor'); c.sale(); c.tira(M.pl[0], [1, 1]); c.tira(M.pl[1], [2, 2]); M.pl[3].out = 1; c.tira(M.pl[3], null, { t: 'quiebra' }); assert.equal(c.tira(M.pl[2], [3, 3])[0].e.fase, 'gana', 'si alguien quiebra, el reto termina igual'); }
});
// Corre la mesa real con un reloj inventado y el azar de verdad.
const corre = (M, seg, cada) => { let t = Date.now(); reloj(M, t); for (let i = 0; i < seg; i += 5) { t += 5000; M.hasta = 0; const s = M.sub; if (s) { s.fin = 0; const tk = M.pl.find((p) => !p.out).tok; operar(M, tk, { t: 'cerrar' }, 'c' + t); M.hasta = 0; } const r = reloj(M, t); cada?.(r, t); } return t; };
test('Salen por reloj aunque nadie tire, entre 3 y 6 minutos, de los tres tipos y sin dejar a nadie en deuda', () => {
  const vistos = {}, castigos = {}; for (let z = 0; z < 25 || (z < 90 && Object.keys(castigos).length < 3); z++) {
    const { M, tk } = mesa(['m-clasico', 'm-super'], 4); M.tiro = { p: M.pl[0].id, n: 1, d: 0 }; M.pl.forEach((p, i) => { p.usa = 0; p.compra = 1; operar(M, tk[i], { t: 'comprar', i: [1, 6, 11, 16][i] }, 'q' + i); M.hasta = 0; }); assert.ok(M.props.length > 2); let ult = 0, n = 0, visto = -1;
    corre(M, 3000, (r, t) => { for (const p of M.pl) { assert.ok(p.bal >= 0, 'en deuda'); if (p.div) assert.equal(suma(p.div), p.bal); } for (const q of M.props) if (q.s) assert.ok(suma(q.s) <= 100); if (r !== 2 || !M.ev || M.ev.id === visto) return; visto = M.ev.id; for (const x of M.ev.lin) if (x.k === 'evento' && !x.e.so) { for (const z of M.ev.lin) if (['lana', 'prop', 'parte'].includes(z.e?.modo)) castigos[z.e.modo] = 1; if (!['gana', 'pierde', 'nada'].includes(x.e.fase) || tono(x.e.k) === 'malo') { if (ult) assert.ok(t - ult >= DESDE * 1000 - 5000 && t - ult <= HASTA * 1000 + 700000); ult = t; n++; vistos[tono(x.e.k)] = (vistos[tono(x.e.k)] || 0) + 1; } } if (!M.ev.lin.some((x) => x.e?.k === 'reparto')) assert.deepEqual(ver(M, tk[0]).ev.lin, ver(M, tk[1]).ev.lin); });
    assert.ok(n >= 5, 'solo salieron ' + n);
  }
  const v = Object.values(vistos), t = v.reduce((a, b) => a + b, 0); assert.equal(v.length, 3); assert.ok(v.every((x) => x / t > 0.004 && x / t < 0.98), JSON.stringify(vistos)); assert.deepEqual(Object.keys(castigos).sort(), ['lana', 'parte', 'prop']);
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
  const [, a] = await atender(al, { a: 'crear', tableros: T, exp: { eq: 1 }, h: 'panther', n: 'A', pin: '1111' }), [, b] = await atender(al, { a: 'unir', code: a.code, h: 'iron', n: 'B', pin: '1111' }), [, v] = await atender(al, { a: 'ver', code: a.code, tok: a.tok });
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
test('Los eventos salen al azar: la mitad son de apostar, y dentro de cada tipo todos salen igual, sin importar el anterior ni quién va ganando', () => {
  const { M } = mesa(['m-clasico', 'm-super']); M.pl.forEach((p, i) => { p.bal = 1e9 * (i + 1); }); const { x } = solo(M, 'auge'); Object.assign(x, { rifables: () => 1, rifa: () => ({ b: 't0', i: 0, n: 'X' }) }); const N = 120000, van = {}, toca = { gema: {}, regalo: {}, dormido: {} }; let repite = 0, antes = '';
  Object.assign(x, { azar: randomInt, mezcla: (l) => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = randomInt(i + 1); [r[i], r[j]] = [r[j], r[i]]; } return r; } });
  for (let i = 0; i < N; i++) { M.pl.forEach((p, z) => { p.jail = z === 1 ? 1 : 0; p.pow = z ? 1 : 0; }); M.sorp = { t: 0, k: antes, r: null }; M.tmp = { lin: [] }; porReloj(M, x, 1e12); const e = M.tmp.lin.at(-1).e; van[e.k] = (van[e.k] || 0) + 1; if (e.k === antes) repite++; antes = e.k; if (toca[e.k]) for (const id of e.ids) toca[e.k][id] = (toca[e.k][id] || 0) + 1; }
  assert.equal(Object.keys(van).length, EVENTOS.length); let rep = 0; for (const [z, w] of TIPOS) { const l = EVENTOS.map((e) => e[0]).filter((k) => tipoEv(k) === z), es = (N * w) / 100 / l.length; rep += (l.length * es * es) / N; for (const k of l) assert.ok(Math.abs(van[k] / es - 1) < 0.14, k + ' ' + van[k] + ' de ' + es); } assert.ok(Math.abs(repite / rep - 1) < 0.12, 'también se puede repetir');
  for (const [k, o] of Object.entries(toca)) { const l = Object.values(o), m = l.reduce((a, b) => a + b, 0) / l.length; assert.equal(l.length, 4, k); for (const n of l) assert.ok(Math.abs(n / m - 1) < 0.2, k + ' ' + l); }
});
test('Dos eventos nunca se enciman: empieza uno solo cuando ya acabó el anterior y pasó un rato', () => {
  const { M } = mesa(['m-clasico'], 4); M.orden = M.pl.map((p) => p.id); M.tiro = { p: M.pl[0].id, n: 1, d: 0 }; let t = Date.now(), fin = 0, n = 0;
  for (let i = 0; i < 60000; i++) {
    t += 1000; const en = !!M.sorp?.r, sub = !!M.sub, antes = M.ev?.id; reloj(M, t);
    if (M.ev && M.ev.id !== antes) { const e = M.ev.lin.find((z) => z.k === 'evento').e; if (tono(e.k) !== 'reto' || e.fase === 'reto') { n++; assert.ok(!en && !sub, 'había otro en curso'); if (fin) assert.ok(t - fin >= AIRE * 1000, 'pegado: ' + (t - fin)); } M.hasta = t + 1300 + M.ev.d; if (M.sorp.r?.dd || M.sorp.r?.van) assert.ok(M.sorp.r.fin > t + M.ev.d); }
    if (M.sorp?.r || M.sub || M.hasta > t) fin = Math.max(t, M.hasta); if (M.sub && M.hasta < t && i % 40 === 0) { M.sub = null; respira(M, t, 1); }
  }
  assert.ok(n > 100, 'salieron ' + n);
});
test('Si tocaba evento a media subasta, no sale pegado: espera un rato después de que acaba', () => {
  const { M, tk } = mesa(['m-clasico'], 3); M.orden = M.pl.map((p) => p.id); M.tiro = { p: M.pl[0].id, n: 1, d: 0 }; M.rel = { t: Date.now(), n: 0 }; const a = Date.now(); M.sorp = { t: a - 5000, k: '', r: null }; M.sub = { id: 'u1', b: 't0', i: 1, prop: '', n: 'Prueba', col: '', price: 1000, mort: 0, de: '', c: 0, p: '', min: 100, paso: 100, fin: a - 1, mul: 1000 }; M.sub.de = M.pl[2].id;
  assert.notEqual(reloj(M, a), 2, 'durante la subasta no sale'); operar(M, tk[0], { t: 'cerrar' }, 'c'); assert.equal(M.sub, null); assert.ok(M.sorp.t >= a + AIRE * 1000); M.hasta = 0; assert.notEqual(reloj(M, a + 30000), 2); assert.equal(reloj(M, a + AIRE * 1000 + 2000), 2);
});

test('Los eventos nuevos hacen lo que dicen y nunca crean dinero de más', () => {
  const corre = (k, prep) => { const { M } = mesa(['m-clasico']); prep?.(M); const c = solo(M, k), b = M.pl.map((p) => p.bal), r = c.sale(); return { M, r, d: M.pl.map((p, i) => p.bal - b[i]) }; };
  { const { M, d } = corre('amnistia'); assert.equal(M.pl[1].jail, 0); assert.ok(d.every((z) => !z)); } { const { d } = corre('alivio'); assert.ok(d.every((z) => !z)); } { const { M } = corre('redada'); assert.equal(M.pl[0].jail, 1); } { const { M } = corre('dormido'); assert.equal(M.pl[0].pierde, 1); } { const { M } = corre('apagon'); assert.ok(M.pl.every((p) => !p.pow)); } for (const k of ['gema', 'rompe']) { const { r } = corre(k); assert.equal(r.e.xs[r.e.ids[0]], 'Gema'); assert.equal(r.e.so, 1, 'primero gira la ruleta'); } { const { d } = corre('cartera'); assert.ok(d.some((z) => z > 0) && d.every((z) => z >= 0)); } { const { d } = corre('cuenta'); assert.ok(d.some((z) => z < 0) && d.every((z) => z <= 0)); }
});
test('Retos nuevos de dados y de botón', () => {
  const j = (k, dados, num) => { const { M } = mesa(['m-clasico']), c = solo(M, k); c.sale(num ? [num] : []); const b = M.pl.map((p) => p.bal); let l; M.pl.forEach((p, i) => { l = c.tira(p, dados[i]); }); assert.equal(M.sorp.r, null); return [M.pl.map((p, i) => Math.sign(p.bal - b[i])), l]; };
  assert.deepEqual(j('bajo', [[1, 1], [3, 3], [6, 6], [2, 3]])[0], [1, 0, -1, 0]); assert.deepEqual(j('dobles', [[1, 1], [3, 4], [6, 6], [2, 3]])[0], [1, -1, 1, -1]); assert.deepEqual(j('bajo', [[2, 2], [2, 2], [2, 2], [2, 2]])[0], [1, 1, 1, 1], 'empate: todos cobran');
  { const { M } = mesa(['m-clasico']), c = solo(M, 'cerca'); c.sale(); M.sorp.r.num = 7; const b = M.pl.map((p) => p.bal); M.pl.slice(0, 3).forEach((p, i) => c.tira(p, [[3, 4], [1, 1], [4, 4]][i])); c.vence(); assert.deepEqual(M.pl.map((p, i) => Math.sign(p.bal - b[i])), [1, -1, 0, -1], 'quien no tira paga'); }
  { const { M } = mesa(['m-clasico']), c = solo(M, 'ultimo'); c.sale(); const b = M.pl.map((p) => p.bal); M.pl.forEach((p, i) => { M.sorp.r.van.push(p.id); const l = c.tira(p, null, { t: 'toca' }); assert.equal(l.length > 0, i === 3); }); assert.deepEqual(M.pl.map((p, i) => Math.sign(p.bal - b[i])), [1, 1, 1, -1]); }
  { const { M } = mesa(['m-clasico']), c = solo(M, 'ultimo'); c.sale(); const b = M.pl.map((p) => p.bal); M.sorp.r.van.push(M.pl[0].id); c.vence(); assert.deepEqual(M.pl.map((p, i) => Math.sign(p.bal - b[i])), [1, -1, -1, -1]); }
});
test('Retos de escoger: en secreto, una sola vez, y quien no escoge paga', () => {
  const j = (k, v) => { const { M } = mesa(['m-clasico']), c = solo(M, k), r = c.sale(); assert.equal(r.e.fase, 'reto'); const b = M.pl.map((p) => p.bal); M.pl.forEach((p, i) => { if (v[i] !== null) assert.equal(eligeReto(M, p.id, v[i], 1e12), undefined); }); const l = c.vence(); assert.ok(l.length, k); return M.pl.map((p, i) => Math.sign(p.bal - b[i])); };
  assert.deepEqual(j('cofres', [0, 1, 2, null]), [1, -1, 0, -1]); assert.deepEqual(j('cofres', [2, 2, 2, 2]), [0, 0, 0, 0]); assert.deepEqual(j('cable', [0, 1, 2, 3]), [-1, 1, 1, 1]); assert.deepEqual(j('unico', [0, 0, 1, 3]), [-1, -1, 1, 1]); assert.deepEqual(j('robar', [0, 0, 0, 0]), [1, 1, 1, 1]); assert.deepEqual(j('robar', [0, 1, 0, 0]), [-1, 1, -1, -1]); assert.deepEqual(j('robar', [1, 1, 0, 0]), [-1, -1, -1, -1]); for (const k of Object.keys(ELIGE)) assert.deepEqual(j(k, [null, null, null, null]), [-1, -1, -1, -1], k);
  const { M, tk } = mesa(['m-clasico'], 3), v = M.pl; M.orden = v.map((p) => p.id); M.tiro = { p: v[0].id, n: 1, d: 0 }; M.sorp = { t: 9e15, k: 'robar', r: { id: 1, k: 'robar', c: 9000, pena: 4000, op: ELIGE.robar(3), el: {}, fin: Date.now() + 3e4, faltan: v.map((p) => p.id), va: v.map((p) => p.id), pts: {} } };
  assert.throws(() => operar(M, tk[0], { t: 'elige', v: 7 }, 'a'), /Escoge/); operar(M, tk[1], { t: 'elige', v: 1 }, 'b'); assert.throws(() => operar(M, tk[1], { t: 'elige', v: 0 }, 'c'), /Ya escogiste/); assert.deepEqual(ver(M, tk[0]).sorp.r.el, {}, 'nadie ve lo de otro'); assert.deepEqual(ver(M, tk[1]).sorp.r.el, { [v[1].id]: 1 }); assert.equal(M.sorp.r.el[v[1].id], 1); assert.throws(() => operar(M, tk[0], { t: 'tirar' }, 'd'), /terminen el reto/); assert.throws(() => operar(M, tk[0], { t: 'dado' }, 'e'), /terminó/);
  operar(M, tk[0], { t: 'elige', v: 0 }, 'f'); operar(M, tk[2], { t: 'elige', v: 0 }, 'g'); assert.equal(reloj(M, Date.now() + 1600), 2); assert.deepEqual(M.ev.lin.map((l) => l.e.fase), ['gana', 'pierde']); assert.equal(M.ev.lin[0].c, 2 * Math.round((M.inicio * 4) / 100 / 1000) * 1000);
});
test('En una mesa de verdad salen los 72 eventos sin fallas', () => {
  const { M, tk } = mesa(['m-clasico', 't-marvel3'], 5); M.orden = M.pl.map((p) => p.id); M.tiro = { p: M.pl[0].id, n: 1, d: 0 }; let t = Date.now(); const van = {}; reloj(M, t);
  for (let i = 0; i < 12000 && Object.keys(van).length < 72; i++) {
    M.pl.forEach((p, z) => { p.bal = 2e6; p.tab = z % 2 ? 't1' : 't0'; p.pow = z ? 1 : 0; p.pend = null; p.jail = z === 4 ? 1 : 0; p.pierde = 0; p.gratis = 0; p.inv = { espacio: { v: 2, c: 1000 } }; }); if (M.props.length < 5) for (let z = 0; z < 5; z++) { const e = M.tab[0].cat.filter((c) => c.k === 'c')[z]; M.props.push({ id: 'z' + i + z, i: M.tab[0].cat.indexOf(e), b: 't0', n: e.n, col: e.col, k: 'c', price: e.price, rent: e.rs[0], rs: [...e.rs], hc: e.hc, hm: 5, g: e.g, h: z === 0 ? 2 : 0, mort: z === 1 ? 1 : 0, o: M.pl[z].id }); } if (!M.props.some((q) => q.mort)) M.props.find((q) => !q.h && q.o === M.pl[1].id && !q.s && (q.mort = 1));
    M.sub = null; M.hasta = 0; if (M.sorp?.r) M.sorp.r.fin = 0; else M.sorp = { t: 0, k: '', r: null }; const antes = M.ev?.id; reloj(M, t); if (M.ev && M.ev.id !== antes) for (const l of M.ev.lin) if (l.k === 'evento') { van[l.e.k] = 1; assert.ok(!/undefined|NaN|null/.test(l.m), l.m); assert.equal(M.ev.lin.filter((z) => z.k !== 'evento').length, 0, l.e.k + ' trae otra pantalla: ' + JSON.stringify(M.ev.lin)); } for (const x of tk) assert.ok(JSON.stringify(ver(M, x)));
  }
  assert.deepEqual(EVENTOS.map((e) => e[0]).filter((k) => !van[k]), []);
});

test('Subastas normales: no se abren a medio reto y muchas seguidas no dejan a la mesa sin eventos', () => {
  const { M, tk } = mesa(['m-clasico'], 3); M.orden = M.pl.map((p) => p.id); M.tiro = { p: M.pl[0].id, n: 1, d: 0 }; const v = M.pl.map((p) => p.id); M.sorp = { t: 9e15, k: 'mayor', r: { id: 1, k: 'mayor', c: 9, pena: 4, fin: Date.now() + 3e4, faltan: [...v], va: v, pts: {}, dd: {} } }; M.pl[0].compra = 1;
  assert.throws(() => operar(M, tk[0], { t: 'subasta', i: 5 }, 'a'), /terminen el reto/); const t = 1e12; M.sorp = { t, k: '', r: null }; respira(M, t); assert.equal(M.sorp.t, t + 20000); respira(M, t + 15000); respira(M, t + 19000); assert.equal(M.sorp.t, t + 20000, 'solo aplaza una vez');
});
test('La misión que toca no depende de cuánto dinero tiene esa persona', () => {
  const { M } = mesa(['m-clasico']), c = solo(M, 'mision'); M.pl[3].bal = 1; const m = {}; for (let i = 0; i < 40; i++) { M.sorp = { t: 0, k: '', r: null }; c.sale([i]); m[M.sorp.r.m] = 1; } assert.deepEqual(Object.keys(m), ['tiro']);
});
test('Un evento no se mete a medio tiro, y si ya toca sale antes del siguiente tiro', () => {
  const { M, tk } = mesa(['m-clasico'], 3); M.orden = M.pl.map((p) => p.id); const [a, b] = M.pl, t = Date.now(), n = M.tab[0].cas.findIndex((c) => typeof c === 'number'); reloj(M, t); M.tiro = { p: a.id, n: 1, d: 0 }; M.pl.forEach((p) => { p.sal = 0; p.jail = 0; p.tab = 't0'; }); a.pos = n; a.usa = 1; a.ubica = 0; M.hasta = t - 1000;
  const toca = () => { M.sorp = { t: t - 5, k: '', r: null }; }; toca(); assert.notEqual(reloj(M, t), 2, 'está decidiendo si compra'); assert.throws(() => operar(M, tk[1], { t: 'tirar' }, 'a'), /viene un evento/);
  a.carta = { id: 1 }; assert.notEqual(reloj(M, t + 50000), 2, 'debe su carta'); a.carta = null; M.hasta = t - 1000; toca(); assert.equal(reloj(M, t + 12000), 2, 'ya pasó su ratito'); assert.equal(M.ev.lin[0].k, 'evento');
  M.hasta = 0; M.sorp = { t: 9e15, k: 'mision', r: { id: 1, k: 'mision', a: a.id, m: 'tiro', c: 9, pena: 4, fin: Date.now() + 3e4, faltan: [a.id], pts: {}, dd: {} } }; assert.throws(() => operar(M, tk[1], { t: 'tirar' }, 'b'), /terminen el reto/); assert.throws(() => operar(M, tk[1], { t: 'dado' }, 'c'), /no es para ti/);
});
test('Cambiar de tablero lleva su portal: de dónde, a dónde y con cuál entrada', () => {
  const { M, tk } = mesa(['m-clasico', 't-marvel3'], 3), p = M.pl[0]; M.orden = M.pl.map((q) => q.id); const v = new Set();
  for (let i = 0; i < 40; i++) { M.hasta = 0; M.sub = null; M.sorp = null; p.tab = 't0'; p.sal = 1; p.jail = 0; operar(M, tk[0], { t: 'salida', tab: 't1' }, 's' + i); const l = M.ev.lin.find((x) => x.ir); assert.deepEqual(l.ir.slice(0, 2), ['t0', 't1']); assert.ok(l.c > 0); v.add(l.ir[2]); assert.ok(M.ev.d >= 5000, String(M.ev.d)); } assert.deepEqual([...v].sort(), [0, 1]);
  M.hasta = 0; M.fija = 0; p.tab = 't0'; p.sal = 1; operar(M, tk[0], { t: 'salida', tab: 't0' }, 'z'); assert.ok(!M.ev.lin.some((x) => x.ir), 'mismo tablero, sin portal');
  M.hasta = 0; operar(M, tk[0], { t: 'mover', tab: 't1' }, 'y'); assert.deepEqual(M.ev.lin[0].ir.slice(0, 2), ['t0', 't1']);
});
test('Lo que hallaron los revisores: montos reales, privacidad, subasta de evento, cartas y plazos', () => {
  const { M, tk } = mesa(['m-clasico', 't-marvel3'], 3), [a, b, c] = M.pl, t = Date.now(); M.orden = M.pl.map((p) => p.id); M.pl.forEach((p) => { p.tab = 't0'; p.sal = 0; p.jail = 0; }); M.tiro = { p: a.id, n: 1, d: 0, libre: 1 }; reloj(M, t);
  const reto = (r) => { M.sub = null; M.hasta = 0; M.sorp = { t: 9e15, k: r.k, r: { id: 1, c: 9000, pena: 6000, fin: 0, faltan: [], va: M.pl.map((p) => p.id), pts: {}, ...r } }; };
  const div = { ...b.div }, bal = b.bal; b.bal = 1000; b.div = { t0: 1000 }; reto({ k: 'cofres', op: ELIGE.cofres(3), el: {} }); assert.equal(reloj(M, t), 2); const l = M.ev.lin.find((x) => x.e?.fase === 'pierde'); assert.equal(l.e.cs[b.id], -1000, 'dice lo que sí pagó'); assert.equal(b.bal, 0); b.bal = bal; b.div = div;
  M.ev = { id: 1, t, d: 5000, lin: [{ k: 'evento', m: 'x', c: 0, e: { k: 'reparto', fase: 'ya', ids: M.orden, cs: { [a.id]: 1, [b.id]: 2, [c.id]: 3 } } }], cartas: [] }; M.hasta = Date.now() + 5000; assert.deepEqual(ver(M, tk[1]).ev.lin[0].e.cs, { [b.id]: 2 }); assert.equal(Object.keys(M.ev.lin[0].e.cs).length, 3);
  M.hasta = 0; M.tiro = { p: a.id, n: 1, d: 0 }; M.sorp = { t: 9e15, k: '', r: null }; M.sub = { id: 's', p: '', b: 't0', i: 5, x: 0, min: 1, paso: 1, fin: Date.now() + 9e4, mul: 1000, de: c.id }; assert.throws(() => operar(M, tk[1], { t: 'tirar' }, 'q1'), /subasta del evento/); M.sub = null;
  M.sorp = { t: 9e15, k: 'mayor', r: { id: 1, k: 'mayor', c: 9, pena: 4, fin: Date.now() + 3e4, faltan: [...M.orden], va: [...M.orden], pts: {}, dd: {} } }; for (const op of ['poder', 'listo', 'tirar']) assert.throws(() => operar(M, tk[1], { t: op }, 'w' + op), /terminen el reto/);
  const cas = M.tab[0].cas; a.pos = cas.indexOf('F'); a.usa = 1; a.hecho = 0; a.ubica = 0; M.tiro = { p: a.id, n: 2, d: 0, fin: t }; M.sorp = { t: t - 5, k: '', r: null }; assert.notEqual(reloj(M, t + 3000), 2, 'falta sacar su carta'); M.hasta = t + 12000; assert.equal(reloj(M, t + 12500), 2, 'otras pantallas no alargan su plazo');
});
test('El portal sale en todos los caminos que cambian de tablero', () => {
  const { M, tk } = mesa(['m-clasico', 't-marvel3'], 3), [a, b] = M.pl; M.orden = M.pl.map((p) => p.id); const ir = () => M.ev?.lin.find((x) => x.ir)?.ir.slice(0, 2), listo = () => { M.hasta = 0; M.ev = null; M.sorp = null; M.sub = null; M.req = []; M.tiro = { p: b.id, n: 1, d: 0 }; M.pl.forEach((p) => { p.tab = 't0'; p.sal = 0; p.jail = 0; p.ubica = 0; p.carta = null; p.rul = []; p.pend = null; p.imp = 0; }); };
  listo(); operar(M, tk[0], { t: 'colocar', a: b.id, tab: 't1', pos: 3 }, 'a'); assert.deepEqual(ir(), ['t0', 't1']); listo(); operar(M, tk[0], { t: 'colocar', a: b.id, tab: 't0', pos: 3 }, 'b'); assert.equal(M.ev, null, 'en el mismo tablero no hay pantalla');
  listo(); M.tiro = { p: a.id, n: 1, d: 0 }; operar(M, tk[0], { t: 'aqui', tab: 't1', pos: M.tab[1].cas.findIndex((c) => typeof c === 'number') }, 'c'); assert.deepEqual(ir(), ['t0', 't1']);
  listo(); a.h = 'marvel'; a.pow = 1; a.vuelta = 1; M.tiro = { p: M.pl[2].id, n: 1, d: 0 }; operar(M, tk[0], { t: 'poder', tab: 't1' }, 'd'); assert.deepEqual(ir(), ['t0', 't1']);
});
test('Los dados son puro azar: cada cara sale igual, en los tiros y en los retos', () => {
  const { M, tk } = mesa(['m-clasico'], 3), p = M.pl[0], N = 9000, tiro = {}, reto = {}; M.orden = M.pl.map((q) => q.id);
  for (let i = 0; i < N / 2; i++) {
    M.hasta = 0; M.ev = null; M.sorp = { t: 9e15, k: 'mayor', r: { id: 1, k: 'mayor', c: 9, pena: 4, fin: 9e15, faltan: [p.id, M.pl[1].id], va: M.orden, pts: {}, dd: {} } }; operar(M, tk[0], { t: 'dado' }, 'r' + i); for (const d of M.sorp.r.dd[p.id]) reto[d] = (reto[d] || 0) + 1;
    M.hasta = 0; M.ev = null; M.sorp = null; M.sub = null; M.cola = []; M.req = []; M.tiro = { p: M.pl[2].id, n: 1, d: 0 }; Object.assign(p, { jail: 0, sal: 0, carta: null, rul: [], imp: 0, pend: null, ubica: 0, pierde: 0, bal: 1e6, div: { t0: 1e6 }, pos: 10, usa: 0, hecho: 0, dob: 0, mas: 0, quieta: 0, fort: 0 }); operar(M, tk[0], { t: 'tirar' }, 't' + i); for (const d of p.dado) tiro[Math.abs(d)] = (tiro[Math.abs(d)] || 0) + 1;
  }
  for (const [n, o] of [['tiro', tiro], ['reto', reto]]) { assert.deepEqual(Object.keys(o), ['1', '2', '3', '4', '5', '6']); for (const v of Object.values(o)) assert.ok(Math.abs(v / (N / 6) - 1) < 0.14, n + ' ' + JSON.stringify(o)); }
});
test('Las ruletas son puro azar: cada pedazo sale según su tamaño y ninguno es imposible', async () => {
  const { RUEDAS } = await import('../public/escrituras.mjs'); const { M, tk } = mesa(['m-clasico'], 3), p = M.pl[0], N = 5000; M.orden = M.pl.map((q) => q.id); M.tiro = { p: p.id, n: 1, d: 0 };
  for (const [k, ofe, bon] of [...Object.keys(RUEDAS).map((k) => [k, [], []]), ['venta', ['f04'], []], ['parada', [], ['g05']]]) {
    const van = {}; let w; for (let i = 0; i < N; i++) { M.hasta = 0; M.ev = null; M.sorp = null; M.sub = null; M.req = []; M.pozo = 1000; M.bote = 1000; Object.assign(p, { jail: 0, sal: 0, carta: null, rul: [k], bal: 1e6, div: { t0: 1e6 }, held: [], corr: [], most: [], ofe: [...ofe], bon: [...bon], obra: 0, gratis: 0, compra: 0, imp: 0, pend: null }); if (!i) assert.ok(ver(M, tk[0]).ruedas[k].every((x) => x > 0), k); operar(M, tk[0], { t: 'girar' }, k + ofe + bon + i); w = M.ev.rueda.w; van[M.ev.rueda.i] = (van[M.ev.rueda.i] || 0) + 1; }
    const s = w.reduce((a, b) => a + b, 0); w.forEach((x, i) => { const e = (N * x) / s, z = (van[i] || 0) - e; assert.ok(van[i] > 0, k + ': nunca salió ' + i); assert.ok(Math.abs(z) < 5 * Math.sqrt(e) + 1, k + ' ' + i + ': ' + van[i] + ' de ' + e); });
  }
});

test('Las cartas de ruleta no mueven el resultado: encogen pedazos o consuelan', () => {
  const { M, tk } = mesa(['m-clasico'], 3), p = M.pl[0]; M.orden = M.pl.map((q) => q.id); M.tiro = { p: p.id, n: 1, d: 0 }; let auto = 0;
  const gira = (bon, i) => { M.hasta = 0; M.ev = null; M.sorp = null; M.sub = null; M.req = []; M.pozo = 0; M.auto = ''; Object.assign(p, { jail: 0, carta: null, rul: ['parada'], bal: 1e6, div: { t0: 1e6 }, bon, obra: 0, compra: 0, imp: 0, pend: null }); operar(M, tk[0], { t: 'girar' }, 'v' + i); return M.ev.rueda; };
  const w = gira(['g05'], 'x').w; assert.deepEqual(w, [4.4, 14, 3.6, 12, 2.6, 8, 1.8, 4]); assert.equal(p.bon.filter((x) => x === 'g05').length <= 1, true);
  for (let i = 0; i < 600; i++) { const r = gira(['g04'], i); if (r.i === 7) { auto++; assert.equal(M.auto, p.id, 'pozo vacío: consuela con el auto y la flecha se queda en el pozo'); } } assert.ok(auto > 0);
});
