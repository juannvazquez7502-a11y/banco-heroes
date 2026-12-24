// Turista Mexicano junto con los otros tableros: cambio de moneda y ayudas entre juegos.
import test from 'node:test'; import assert from 'node:assert/strict';
import { renta } from '../src/juego.mjs'; import { mesa } from './mesa.mjs';
import { EDICIONES, aComun, deComun } from '../public/catalogo.mjs'; import { catalogo } from '../public/escrituras.mjs'; import { deCaja } from '../public/adapta.mjs';
import { activas, HERMANOS, MULTIVERSO, MANDO, TAJADA, HACIENDA, TURISMO, mandoDe, aerolinea } from '../public/sinergias.mjs';
const caja = (id) => { const e = EDICIONES.find((x) => x.id === id); return { ed: id, n: e.n, sim: e.sim, ini: e.ini, sal: e.sal }; };
const TRES = ['m-super', 't-marvel3', 't-mex'], CUATRO = ['m-super', 't-marvel3', 't-mex', 't-fm'];
const nueva = (l = TRES, n = 3) => { const S = mesa(n, {}, l.map(caja)); S.M.pl.forEach((p, i) => { p.h = ['zapato', 'gato', 'sombrero', 'maleta'][i]; p.pow = 0; p.vuelta = 1; }); return S; };
const cat = (S, t) => S.M.tab[t].cat, nom = (S, t, n) => cat(S, t).findIndex((q) => q.n === n);
const dale = (S, i, t, x) => { const e = cat(S, t)[x]; S.M.props.push({ id: `d${t}_${x}`, i: x, b: 't' + t, n: e.n, col: e.col, k: e.k, price: e.price, rs: [...e.rs], hc: e.hc, h: 0, mort: 0, o: S.p(i).id, ...(e.g ? { g: e.g } : {}), ...(e.ab ? { ab: e.ab } : {}) }); return S.M.props.at(-1); };
const color = (S, t, col) => cat(S, t).findIndex((q) => q.col === col && 'cdn'.includes(q.k));
const va = (S, i, t, x) => { Object.assign(S.p(i), { tab: 't' + t, pos: 0, sal: 0, jail: 0, carta: null, rul: [], imp: 0 }); S.anda(i, S.M.tab[t].cas.indexOf(x)); };
const suma = (p) => Object.values(p.div).reduce((a, b) => a + b, 0);

test('El dinero mexicano vale lo mismo: 100 dolaramas son 1 de los otros tableros', () => {
  const m = caja('t-mex'), s = caja('m-super'); assert.equal(aComun(m, 150000), aComun(s, 1500)); assert.equal(deComun(m, aComun(s, 1)), 100); assert.equal(aComun(m, m.sal), aComun(s, s.sal));
  const c = catalogo('t-mex', 150000).cat, p = (n) => c.find((q) => q.n === n).price; assert.deepEqual([p('Durango'), p('Aguascalientes / Zacatecas')], [12000, 18000]); assert.equal(c.length, 30);
});
test('Con el Mexicano se activan las ayudas que tocan', () => {
  const k = (l) => activas(l.map(deCaja)).map((s) => s[0]); for (const x of ['tablero', 'hermanos', 'secretarias', 'aerolinea', 'multiverso', 'mundo']) assert.ok(k(TRES).includes(x), x); assert.ok(!k(TRES).includes('tajada')); assert.ok(k(['t-fm', 't-mex']).includes('tajada'));
  assert.deepEqual(k(['t-mex']), ['digno']); assert.deepEqual(CUATRO.map(mandoDe), ['M', 'V', 'X', 'T']); assert.equal(deCaja('t-mex').cat.filter((q) => aerolinea('t-mex', q)).length, 4);
});
test('Colores hermanos: 20 % con dos tableros, 40 % con tres, y no se suma con Multiverso', () => {
  const S = nueva(), col = [3, 4, 5, 6, 7].find((c) => [0, 1, 2].every((t) => color(S, t, c) >= 0)), a = dale(S, 0, 0, color(S, 0, col)), solo = renta(S.M, a);
  const b = dale(S, 0, 1, color(S, 1, col)); assert.equal(renta(S.M, a), Math.round((solo * (100 + HERMANOS[1])) / 100)); const c = dale(S, 0, 2, color(S, 2, col)); assert.equal(renta(S.M, a), Math.round((solo * (100 + HERMANOS[2])) / 100)); assert.equal(S.ver(0).props[0].her, 40);
  b.mort = 1; assert.equal(renta(S.M, a), Math.round((solo * 120) / 100)); c.o = S.p(1).id; assert.equal(renta(S.M, a), solo); b.mort = 0; b.s = { [S.p(0).id]: 50 }; assert.equal(renta(S.M, a), solo); S.M.sin = 0; c.o = S.p(0).id; assert.equal(renta(S.M, a), solo);
  const Z = nueva(), t = nom(Z, 1, 'Thor'), q = dale(Z, 0, 1, t), base = renta(Z.M, q); dale(Z, 0, 2, color(Z, 2, q.col)); Z.p(0).h = 'thor'; assert.equal(renta(Z.M, q), Math.round((base * (100 + MULTIVERSO)) / 100));
});
test('Poder del tablero: pide 2, sin empate, y cambia de dueño', () => {
  const S = nueva(), de = () => S.ver(1).mando.find((x) => x[0] === 't2')[1]; dale(S, 0, 2, 0); assert.equal(de(), ''); dale(S, 0, 2, 1); assert.equal(de(), S.p(0).id); dale(S, 1, 2, 3); dale(S, 1, 2, 5); assert.equal(de(), ''); dale(S, 1, 2, 6); assert.equal(de(), S.p(1).id); assert.deepEqual(mesa(2, {}, [caja('t-mex')]).ver(0).mando, []);
});
// Paga una renta en el tablero 0 con esos poderes y dice cuánto ganó o perdió cada quien.
const cobro = (pon) => { const S = nueva(); const q = dale(S, 1, 0, 0); pon(S); va(S, 0, 0, 0); const r = S.M.req[0], b = S.M.pl.map((p) => p.bal), g = S.op(0, { t: 'responder', id: r.id, ok: 1 }); S.M.pl.forEach((p) => assert.equal(suma(p), p.bal)); assert.equal(S.M.tx.find((x) => x.f === g.folio).c, r.c); assert.ok(q); return [r.c, ...S.M.pl.map((p, i) => p.bal - b[i])]; };
test('Campo de fuerza le regresa 10 % a quien paga y Fiesta mexicana da 10 % más a quien cobra', () => {
  let [c, a, b] = cobro(() => {}); assert.deepEqual([a, b], [-c, c]);
  [c, a, b] = cobro((S) => { dale(S, 0, 1, 0); dale(S, 0, 1, 1); }); assert.deepEqual([a, b], [-c + Math.floor((c * MANDO.V[1]) / 100), c]);
  [c, a, b] = cobro((S) => { const l = cat(S, 2).map((q, i) => i).filter((i) => cat(S, 2)[i].k === 'f'); dale(S, 1, 2, l[0]); dale(S, 1, 2, l[1]); }); assert.deepEqual([a, b], [-c, c + Math.floor((c * MANDO.X[1]) / 100)]);
});
test('El poder de un tablero no sirve en ese mismo tablero', () => {
  const S = nueva(); dale(S, 1, 2, 0); dale(S, 1, 2, 1); va(S, 0, 2, 0); const r = S.M.req[0], b = S.p(1).bal; S.op(0, { t: 'responder', id: r.id, ok: 1 }); assert.equal(S.p(1).bal - b, r.c);
});
test('Socio del banco regresa 10 % de lo que compras en otro tablero, y el recibo es el de la compra', () => {
  const S = nueva(); dale(S, 0, 0, 0); dale(S, 0, 0, 2); const x = nom(S, 2, 'Sonora'); va(S, 0, 2, x); const b = S.p(0).bal, c = aComun(S.M.tab[2], cat(S, 2)[x].price), g = S.op(0, { t: 'comprar', i: x }); assert.equal(b - S.p(0).bal, c - Math.floor((c * MANDO.M[1]) / 100)); assert.match(S.M.tx.find((z) => z.f === g.folio).por, /^Compra de Sonora/);
});
test('Viajero frecuente: 20 % más al cobrar Salida en otro tablero', () => {
  const sale = (con) => { const S = nueva(CUATRO); if (con) { dale(S, 0, 3, 0); dale(S, 0, 3, 1); } S.M.pl.forEach((p) => { p.vuelta = 0; }); Object.assign(S.p(0), { tab: 't0', pos: 0, sal: 1, usa: 1, rul: [], imp: 0, pow: 0 }); const b = S.p(0).bal; S.op(0, { t: 'salida', tab: 't0' }); return S.p(0).bal - b; }; assert.equal(sale(1) - sale(0), Math.floor((20000 * MANDO.T[1]) / 100));
});
test('Secretaría de Turismo cobra cuando llega un rival, y no cuando llega su dueño', () => {
  for (const [i, x] of [[0, 1], [1, 0]]) { const S = nueva(); dale(S, 1, 2, nom(S, 2, 'Secretaría de Turismo')); Object.assign(S.p(i), { tab: 't0', pos: 0, sal: 1, usa: 1, rul: [], imp: 0 }); S.op(i, { t: 'salida', tab: 't2' }); const l = S.M.tx.filter((z) => z.por === 'Secretaría de Turismo'); assert.equal(l.length, x); if (x) { assert.equal(l[0].b, S.p(1).id); assert.ok(l[0].c >= TURISMO * 100); } }
});
test('Secretaría de Hacienda recibe la mitad de la fianza de un rival en otro tablero', () => {
  const S = nueva(); dale(S, 1, 2, nom(S, 2, 'Secretaría de Hacienda')); Object.assign(S.p(0), { tab: 't0', jail: 1, noches: 0, pos: S.M.tab[0].cas.indexOf('C'), sal: 0, rul: [], imp: 0 }); const a = S.p(0).bal, b = S.p(1).bal; S.op(0, { t: 'celda', q: 'pagar' }); const c = a - S.p(0).bal; assert.ok(c > 0); assert.equal(S.p(1).bal - b, Math.floor((c * HACIENDA) / 100));
});
test('Los autobuses mexicanos cobran los vuelos de Monopoly', () => {
  const S = nueva(); dale(S, 1, 2, nom(S, 2, 'Autobuses del Norte')); const v = S.M.tab[0].cas.indexOf('V'); Object.assign(S.p(0), { tab: 't0', pos: v - 1, sal: 0, rul: [], imp: 0 }); S.anda(0, 1); const a = S.p(0).bal, b = S.p(1).bal; S.op(0, { t: 'volar', i: 0 }); assert.ok(S.p(1).bal > b); assert.equal(a - S.p(0).bal, S.p(1).bal - b);
});
test('Quien tiene México en el Mundial recibe 10 % de la renta de los estados', () => {
  const S = nueva(CUATRO); dale(S, 2, 3, nom(S, 3, 'México')); dale(S, 1, 2, 0); va(S, 0, 2, 0); const r = S.M.req[0], b = S.M.pl.map((p) => p.bal), z = Math.floor((r.c * TAJADA) / 100); S.op(0, { t: 'responder', id: r.id, ok: 1 }); assert.deepEqual(S.M.pl.map((p, k) => p.bal - b[k]), [-r.c, r.c - z, z]);
});
test('Una mesa que ya existía sigue abriendo y se puede jugar', () => { const S = nueva(); delete S.M.mando; for (const p of S.M.pl) delete p.pt; S.M.pl.forEach((p) => { p.rul = []; p.imp = 0; }); S.op(0, { t: 'tirar' }); assert.equal(S.ver(0).mando.length, 3); });
