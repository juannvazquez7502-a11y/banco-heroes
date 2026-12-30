import test from 'node:test';
import assert from 'node:assert/strict';
import { mesa } from './mesa.mjs';
import { COLCHON } from '../public/equilibrio.mjs';
const L = [{ ed: 'm-clasico', n: 'Clásico', sim: 'M', ini: 1500, sal: 200 }];
// Tres jugadores y un color de tres propiedades. partes: por propiedad, [quién manda, { jugador: % }] o solo quién la tiene completa.
const color = (l, ed = L) => { const S = mesa(3, {}, ed), t = S.M.tab[0], c = t.cat.find((q) => q.k === 'c' && q.hc > 0 && t.cat.filter((x) => x.col === q.col && x.k === 'c').length === l.length).col, id = (i) => S.p(i).id; S.M.pl.forEach((p) => { p.bal = 1e6; p.vuelta = 1; });
  t.cat.map((q, i) => [q, i]).filter(([q]) => q.col === c && q.k === 'c').forEach(([q, i], n) => { if (l[n] === null) return; const [o, s] = Array.isArray(l[n]) ? l[n] : [l[n]]; S.M.props.push({ id: 'q9' + n, i, b: t.id, n: q.n, col: q.col, k: q.k, price: q.price, rent: q.rs[0], rs: [...q.rs], hc: q.hc, h: 0, mort: 0, o: id(o), ...(q.hm ? { hm: q.hm } : {}), ...(q.g ? { g: q.g } : {}), ...(s ? { s: Object.fromEntries(Object.entries(s).map(([k, x]) => [id(k), x])) } : {}) }); });
  return { S, c, q: (n) => S.M.props.find((x) => x.id === 'q9' + n), id, k: S.M.props[0].hc * 100, tiro: () => { S.M.tiro = { ...(S.M.tiro || { p: '', d: 0 }), n: (S.M.tiro?.n || 0) + 1 }; } }; };
const casa = (n, vende) => ({ t: 'casa', id: 'q9' + n, ...(vende ? { vende: 1 } : {}) });

test('obras: quien manda en todo el color llega al hotel, aunque tenga socios, y cada quien paga su parte', () => {
  const { S, c, q, k, tiro } = color([0, [0, { 0: 60, 1: 40 }], 0]); for (let v = 1; v <= 5; v++) { const b = S.M.pl.map((p) => p.bal); for (const n of [0, 1, 2]) S.op(0, casa(n)); assert.deepEqual([0, 1, 2].map((n) => q(n).h), [v, v, v]); assert.deepEqual(S.M.pl.map((p, i) => p.bal - b[i]), [-k * 2.6, -k * 0.4, 0]); tiro(); }
});
test('obras: con el resto completo y solo una parte de la última, llegas a 2 casas y nada más', () => {
  const { S, c, q, tiro } = color([0, 0, [1, { 1: 90, 0: 10 }]]); assert.equal(S.ver(0).props.find((x) => x.id === 'q90').tc, 2);
  for (const v of [1, 2]) { for (const n of [0, 1]) S.op(0, casa(n)); assert.deepEqual([0, 1, 2].map((n) => q(n).h), [v, v, 0]); tiro(); }
  S.no(0, { t: 'casas', b: 't0', col: c }, /mandar en todo/); S.no(0, casa(0), /mandar en todo/); S.no(0, casa(2), /no es tuya/); S.no(1, casa(2), /una parte de las que faltan/);
  S.op(0, casa(1, 1)); S.op(0, casa(1, 1)); assert.deepEqual([q(0).h, q(1).h], [2, 0]); S.op(0, casa(1)); S.op(0, casa(1)); assert.equal(q(1).h, 2);
});
test('obras: si no tienes nada de una del color, no construyes', () => {
  for (const falta of [null, 1]) { const { S, c } = color([0, 0, falta]); S.no(0, casa(0), /una parte de las que faltan/); S.no(0, { t: 'casas', b: 't0', col: c }, /una parte de las que faltan/); }
});
test('obras: mitad y mitad, cada quien construye donde manda', () => {
  const { S, q, tiro } = color([[0, { 0: 50, 1: 50 }], [1, { 0: 50, 1: 50 }], [0, { 0: 50, 1: 50 }]]); S.op(1, casa(1)); tiro(); S.op(1, casa(1)); S.no(1, casa(0), /no es tuya/); S.op(0, casa(0)); S.no(0, casa(0), /un nivel por tiro/); S.op(0, casa(2)); assert.deepEqual([0, 1, 2].map((n) => q(n).h), [1, 2, 1]);
});
test('obras: con socios sube un nivel por tiro; sin socios, los que quieras', () => {
  const { S, q, tiro } = color([[0, { 0: 70, 2: 30 }], 0, 0]); S.op(0, casa(0)); S.op(0, casa(1)); S.op(0, casa(2)); S.no(0, casa(0), /un nivel por tiro/); S.op(0, casa(1)); S.op(0, casa(2)); tiro(); S.op(0, casa(0)); assert.equal(q(0).h, 2);
});
test('obras: a un socio con poco dinero no se le cobra, y lo pone quien manda', () => {
  const { S, k } = color([[0, { 0: 60, 1: 40 }], 0, 0]), piso = (S.M.inicio * COLCHON) / 100; S.p(1).bal = piso + k * 0.4 - 1; let b = S.M.pl.map((p) => p.bal); S.op(0, casa(0)); assert.deepEqual(S.M.pl.map((p, i) => p.bal - b[i]), [-k, 0, 0]);
});
test('obras: lo que nadie ha comprado lo paga quien manda', () => {
  const { S, k } = color([[0, { 0: 40, 1: 30 }], 0, 0]), b = S.M.pl.map((p) => p.bal); S.op(0, casa(0)); assert.deepEqual(S.M.pl.map((p, i) => p.bal - b[i]), [-k * 0.7, -k * 0.3, 0]);
});
test('obras: si cambia quien manda, las casas se quedan y decide el nuevo', () => {
  const { S, q, tiro, id } = color([[0, { 0: 60, 1: 40 }], [0, { 0: 90, 1: 10 }], [0, { 0: 90, 1: 10 }]]); for (const n of [0, 1, 2]) S.op(0, casa(n)); S.op(1, { t: 'pideparte', id: 'q90', mul: 100, l: { [id(0)]: 20 } }); S.op(0, { t: 'cierraparte', id: S.M.pedidos[0].id, ok: 1 });
  assert.equal(q(0).o, id(1)); assert.equal(q(0).h, 1); S.no(0, casa(0), /no es tuya/); S.no(1, casa(0), /un nivel por tiro/); tiro(); S.op(1, casa(0)); assert.equal(q(0).h, 2); tiro(); S.no(1, casa(0), /mandar en todo/); S.op(0, casa(1)); assert.equal(q(1).h, 2);
});
test('obras: una hipotecada detiene todo el color, sea de quien sea', () => {
  const { S, q } = color([0, 0, [1, { 1: 90, 0: 10 }]]); S.op(1, { t: 'hipoteca', id: 'q92' }); S.no(0, casa(0), /hipotecada\. Nadie construye/); S.op(1, { t: 'hipoteca', id: 'q92' }); S.op(0, casa(0)); assert.equal(q(0).h, 1);
});
test('obras: en cajas de una sola mejora, basta con mandar en una y tener parte de las demás', () => {
  const S = mesa(3, {}, [{ ed: 't-marvel3', n: 'Marvel', sim: 'C', ini: 1500, sal: 200 }]), t = S.M.tab[0], e = t.cat.find((q) => q.hm === 1 && q.hc > 0 && q.k === 'c'), l = t.cat.map((q, i) => [q, i]).filter(([q]) => q.col === e.col && 'cdn'.includes(q.k)); S.M.pl.forEach((p) => { p.bal = 1e6; p.vuelta = 1; });
  l.forEach(([q, i], n) => S.M.props.push({ id: 'q9' + n, i, b: 't0', n: q.n, col: q.col, k: q.k, price: q.price, rent: q.rs[0], rs: [...q.rs], hc: q.hc, hm: q.hm, g: q.g, h: 0, mort: 0, o: S.p(n ? 1 : 0).id })); S.no(0, casa(0), /una parte de las que faltan/); l.forEach((_, n) => { if (n) S.M.props[n].s = { [S.p(1).id]: 90, [S.p(0).id]: 10 }; }); S.op(0, casa(0)); assert.equal(S.M.props[0].h, 1);
});
