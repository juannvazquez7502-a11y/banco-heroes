// Reglas del instructivo de Turista Marvel holográfico: primera vuelta, artefactos y quién gana.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mesa } from './mesa.mjs';
import { renta } from '../src/juego.mjs';
const M3 = { ed: 't-marvel3', n: 'Marvel', sim: 'C', ini: 1500, sal: 200 }, SU = { ed: 'm-super', n: 'Súper', ini: 1500, sal: 200 };
const nueva = (l = [M3], n = 3, v = 1) => { const S = mesa(n, {}, l); S.M.pl.forEach((p, i) => { p.h = ['hulk', 'panther', 'cap'][i]; p.bal = 150000; p.vuelta = v; }); return S; };
const C = (S, n, b = 0) => S.M.tab[b].cat.findIndex((q) => q.n === n), va = (S, j, n) => S.crudo(j, { t: 'aqui', tab: 't0', i: C(S, n) }), toma = (S, j, n) => { va(S, j, n); S.crudo(j, { t: 'comprar', i: C(S, n) }); return S.M.props.at(-1); };
const da = (S, k, j) => { S.M.art[k] = { o: S.p(j).id }; }, usa = (S, j, o) => S.crudo(j, { t: 'artefacto', ...o }), vivo = (S, q) => S.M.props.find((x) => x.id === q.id), R = (S, q) => renta(S.M, vivo(S, q)), total = (S) => S.M.pl.reduce((a, p) => a + p.bal, 0);

test('Primera vuelta: nadie compra ni paga renta, las casillas especiales no hacen nada y los dados avanzan', () => {
  const S = nueva([M3], 3, 0); va(S, 0, 'Gamora'); assert.throws(() => S.crudo(0, { t: 'comprar', i: C(S, 'Gamora') }), /primera vuelta/); assert.throws(() => S.crudo(0, { t: 'subasta', i: C(S, 'Gamora') }), /primera vuelta/);
  const b = S.p(0).bal; for (const pos of [5, 8, 11, 16, 21, 24, 27]) { S.crudo(0, { t: 'aqui', tab: 't0', pos }); assert.equal(S.p(0).pos, pos); assert.equal(S.p(0).jail, 0); assert.equal(S.p(0).bal, b); } assert.deepEqual(S.M.art, {});
  S.p(1).vuelta = 1; toma(S, 1, 'Hawkeye'); va(S, 0, 'Hawkeye'); assert.equal(S.M.req.length, 0); S.p(2).vuelta = 1; va(S, 2, 'Hawkeye'); assert.equal(S.M.req.length, 1);
  for (let i = 0; i < 60; i++) { const Z = nueva([M3], 2, 0); Z.crudo(0, { t: 'tirar' }); assert.ok(Z.p(0).dado.every((x) => x > 0)); }
  let rojo = 0; for (let i = 0; i < 80; i++) { const Z = nueva([M3], 2, 1); Z.crudo(0, { t: 'tirar' }); rojo += Z.p(0).dado.some((x) => x < 0); } assert.ok(rojo > 5);
});
test('Hawkeye y X-Mansion como en la caja', () => {
  const S = nueva(), h = toma(S, 0, 'Hawkeye'); assert.equal(R(S, h), 40); toma(S, 0, 'Kate Bishop'); assert.equal(R(S, h), 80); S.crudo(0, { t: 'casa', id: h.id }); assert.equal(R(S, h), 400); assert.equal(S.M.tab[0].cat[S.M.tab[0].cas[12]].n, 'X-Mansion');
});
test('Los artefactos se toman del centro o se le quitan a quien los tenga', () => {
  const S = nueva(); const vistos = new Set(); for (let i = 0; i < 90; i++) { const j = i % 3; S.p(j).pos = 1; S.crudo(j, { t: 'aqui', tab: 't0', pos: 5 }); for (const k of Object.keys(S.M.art)) vistos.add(k); assert.ok(Object.values(S.M.art).some((y) => y.o === S.p(j).id)); } assert.equal(vistos.size, 6); assert.deepEqual(S.ver(0).art, S.M.art);
  assert.throws(() => usa(nueva(), 0, { k: 1 }), /No tienes/); for (const k of [0, 7, 'x', '__proto__', undefined]) assert.throws(() => usa(S, 0, { k }), /No tienes/);
});
test('Portal, Propulsor y Nave', () => {
  const S = nueva(); da(S, 1, 0); assert.throws(() => usa(S, 0, { k: 1 }), /Zona Negativa/); S.crudo(0, { t: 'aqui', tab: 't0', pos: 8 }); assert.equal(S.p(0).jail, 1); da(S, 4, 0); assert.throws(() => usa(S, 0, { k: 4 }), /cárcel/); usa(S, 0, { k: 1 }); assert.equal(S.p(0).jail, 0); assert.ok(!S.M.art[1]);
  const b = S.p(0).bal; usa(S, 0, { k: 4 }); const g = (S.p(0).bal - b) / 20000; assert.ok(Number.isInteger(g) && g > 0 && g < 7); assert.equal(S.p(0).pos, 0); assert.ok(!S.M.art[4]); assert.throws(() => usa(S, 0, { k: 4 }), /No tienes/); da(S, 3, 0); usa(S, 0, { k: 3 }); assert.ok(!S.M.art[3]);
  const Z = nueva([M3, SU]); Z.p(0).tab = 't1'; da(Z, 4, 0); assert.throws(() => usa(Z, 0, { k: 4 }), /tablero de Marvel/);
});
test('Lanza telaraña roba el billete más grande y no crea dinero', () => {
  for (const [bal, x] of [[150000, 500], [49000, 200], [1500, 10]]) { const S = nueva(); S.p(1).bal = bal; const t = total(S), a = S.p(0).bal; da(S, 2, 0); assert.throws(() => usa(S, 0, { k: 2, a: S.p(0).id }), /rival/); usa(S, 0, { k: 2, a: S.p(1).id }); assert.equal(S.p(0).bal - a, x * 100); assert.equal(total(S), t); assert.ok(!S.M.art[2]); }
  const S = nueva(); S.p(1).bal = 0; da(S, 2, 0); assert.throws(() => usa(S, 0, { k: 2, a: S.p(1).id }), /no tiene billetes/); assert.ok(S.M.art[2]);
});
test('Mjölnir: Poder Recargado gratis hasta que te lo quitan', () => {
  const S = nueva(), h = toma(S, 0, 'Hawkeye'), aj = toma(S, 1, 'Groot'); da(S, 5, 0); assert.throws(() => usa(S, 0, { k: 5, id: aj.id }), /no es tuya/); usa(S, 0, { k: 5, id: h.id }); assert.equal(R(S, h), 400); assert.equal(vivo(S, h).h, 0); assert.throws(() => usa(S, 0, { k: 5, id: h.id }), /ya está/);
  S.M.art[5] = { o: S.p(1).id }; assert.equal(R(S, h), 40); usa(S, 1, { k: 5, id: aj.id }); assert.equal(R(S, aj), 500); vivo(S, aj).o = S.p(2).id; assert.equal(R(S, aj), 50);
  const L = nueva(), k = toma(L, 0, 'Knowhere'); da(L, 5, 0); assert.throws(() => usa(L, 0, { k: 5, id: k.id }), /héroe/);
});
test('Escudo: no paga una renta, en cualquier tablero, y regresa al centro', () => {
  const S = nueva(); toma(S, 0, 'Hawkeye'); va(S, 1, 'Hawkeye'); const r = S.M.req[0], b = S.p(1).bal; assert.throws(() => S.crudo(1, { t: 'responder', id: r.id, ok: 1, modo: 'arte' }), /No tienes el Escudo/); da(S, 6, 1); assert.throws(() => usa(S, 1, { k: 6 }), /cobren una renta/); S.crudo(1, { t: 'responder', id: r.id, ok: 1, modo: 'arte' }); assert.equal(S.p(1).bal, b); assert.equal(S.M.req.length, 0); assert.ok(!S.M.art[6]);
});
test('Quien quiebra suelta sus artefactos, y solo en esta caja gana el dinero', () => {
  const S = nueva(); da(S, 6, 1); S.crudo(1, { t: 'bancarrota' }); assert.deepEqual(S.M.art, {}); toma(S, 0, 'Capitana Marvel'); S.p(0).bal = 140000; S.p(2).bal = 145000; S.crudo(0, { t: 'terminar' }); assert.equal(S.ver(0).ranking[0].id, S.p(2).id); assert.equal(S.ver(0).gana, 1);
  const Z = nueva([M3, SU]); toma(Z, 0, 'Capitana Marvel'); Z.p(0).bal = 140000; Z.p(1).bal = Z.p(2).bal = 145000; Z.crudo(0, { t: 'terminar' }); assert.equal(Z.ver(0).ranking[0].id, Z.p(0).id); assert.equal(Z.ver(0).gana, 0);
});
