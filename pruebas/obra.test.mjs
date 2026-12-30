// Proponer casas y hoteles entre socios: cada quien paga su parte y solo se hace si todos aceptan.
import test from 'node:test'; import assert from 'node:assert/strict'; import { mesa } from './mesa.mjs';
const L = [{ ed: 'm-clasico', n: 'Clásico', sim: 'M', ini: 1500, sal: 200 }];
const color = (l) => { const S = mesa(4, {}, L), t = S.M.tab[0], c = t.cat.find((q) => q.k === 'c' && q.hc > 0 && t.cat.filter((x) => x.col === q.col && x.k === 'c').length === l.length).col, id = (i) => S.p(i).id; S.M.pl.forEach((p) => { p.bal = 1e6; p.vuelta = 1; });
  t.cat.map((q, i) => [q, i]).filter(([q]) => q.col === c && q.k === 'c').forEach(([q, i], n) => { if (l[n] === null) return; const [o, s] = Array.isArray(l[n]) ? l[n] : [l[n]]; S.M.props.push({ id: 'q9' + n, i, b: t.id, n: q.n, col: q.col, k: q.k, price: q.price, rent: q.rs[0], rs: [...q.rs], hc: q.hc, h: 0, mort: 0, o: id(o), ...(q.g ? { g: q.g } : {}), ...(s ? { s: Object.fromEntries(Object.entries(s).map(([k, x]) => [id(k), x])) } : {}) }); });
  const k = S.M.props[0].hc * 100; return { S, c, k, id, q: (n) => S.M.props.find((x) => x.id === 'q9' + n), pide: (i, h) => S.op(i, { t: 'obra', q: 'pide', b: 't0', col: c, h }), si: (i) => S.op(i, { t: 'obra', q: 'si', id: S.M.obras[0].id }), saldo: () => S.M.pl.map((p) => p.bal) }; };
const MIX = [[0, { 0: 60, 1: 40 }], [1, { 1: 70, 2: 30 }], 0];

test('obra: cualquier socio propone el hotel, cada quien paga su parte y se construye cuando aceptan todos', () => {
  const C = color(MIX), { S, k, q, id } = C, b = C.saldo(); const z = S.ver(2).propon[0]; assert.deepEqual(z.ops.map((o) => o.h), [1, 5]); assert.equal(z.ops[1].c, k * 5 * 0.3); assert.equal(S.ver(3).propon.length, 0, 'quien no tiene nada no propone');
  C.pide(2, 5); assert.deepEqual(C.saldo(), b, 'proponer no cobra'); assert.deepEqual(S.ver(0).obras[0].faltan.sort(), [id(0), id(1)].sort()); assert.equal(S.ver(3).obras.length, 0); assert.equal(S.ver(0).obras[0].cs[id(0)], k * 5 * 1.6);
  C.si(0); assert.equal(q(0).h, 0); assert.deepEqual(C.saldo(), b); assert.throws(() => C.si(0), /Ya aceptaste/); C.si(1); assert.deepEqual([0, 1, 2].map((n) => q(n).h), [5, 5, 5]); assert.deepEqual(C.saldo().map((x, i) => b[i] - x), [k * 8, k * 5.5, k * 1.5, 0]); assert.equal(S.M.obras.length, 0); assert.equal(S.ver(0).propon.length, 0, 'ya está completo');
});
test('obra: si alguien no quiere, no se construye y nadie paga; quien propuso la puede quitar', () => {
  const C = color(MIX), { S, q } = C, b = C.saldo(); C.pide(0, 1); assert.throws(() => C.pide(1, 5), /Ya hay una propuesta/); C.si(1); S.op(2, { t: 'obra', q: 'no', id: S.M.obras[0].id }); assert.equal(S.M.obras.length, 0); assert.deepEqual(C.saldo(), b); assert.equal(q(0).h, 0); assert.match(S.M.news[0].m, /no quiso/);
  C.pide(1, 5); const i = S.M.obras[0].id; assert.throws(() => S.op(3, { t: 'obra', q: 'no', id: i }), /no es para ti/); S.op(1, { t: 'obra', q: 'no', id: i }); assert.equal(S.M.obras.length, 0); assert.throws(() => S.op(0, { t: 'obra', q: 'si', id: i }), /ya no existe/);
});
test('obra: lo que nadie ha comprado lo paga quien propone', () => { const C = color([[0, { 0: 40, 1: 30 }], 0, 0]), b = C.saldo(); C.pide(1, 1); C.si(0); assert.deepEqual(C.saldo().map((x, i) => b[i] - x), [C.k * 2.4, C.k * 0.6, 0, 0]); });
test('obra: sin dinero no se acepta, y si a alguien ya no le alcanza al final no se cobra a nadie', () => {
  { const C = color(MIX), { S } = C; S.p(2).bal = 10; assert.throws(() => C.pide(2, 5), /No te alcanza/); C.pide(0, 5); C.si(1); assert.throws(() => C.si(2), /No te alcanza/); }
  { const C = color(MIX), { S, q, id } = C; C.pide(0, 5); C.si(1); S.p(1).bal = 50; S.p(1).div = null; const b = C.saldo(); C.si(2); assert.deepEqual(C.saldo(), b); assert.equal(q(0).h, 0); assert.deepEqual(S.ver(2).obras[0].faltan, [id(1)]); S.p(1).bal = 1e6; S.p(1).div = null; C.si(1); assert.equal(q(0).h, 5); }
});
test('obra: no se puede si falta dueño, si hay hipoteca, si todo es tuyo o con datos raros', () => {
  { const C = color([[0, { 0: 60, 1: 40 }], null, 0]); assert.equal(C.S.ver(0).propon.length, 0); assert.throws(() => C.pide(0, 1), /deben tener dueño/); } { const C = color([0, 0, 0]); assert.equal(C.S.ver(0).propon.length, 0, 'solo es tuyo: usa el botón normal'); assert.throws(() => C.pide(0, 1), /Para proponer/); }
  { const C = color(MIX); C.q(2).mort = 1; assert.ok(C.S.ver(1).propon[0].hip); assert.throws(() => C.pide(1, 1), /hipotecada/); } { const C = color(MIX); for (const h of [0, 3, 6, -1, 'x', null, undefined]) assert.throws(() => C.pide(0, h), /Escoge/); assert.throws(() => C.pide(3, 1), /Para proponer/); }
});
test('obra: si algo cambia en ese color, la propuesta se cierra sola', () => {
  const C = color(MIX), { S } = C; C.pide(0, 5); S.op(1, { t: 'salirse', id: 'q91' }); assert.equal(S.M.obras.length, 0);
  const E = color(MIX); E.pide(0, 5); E.S.op(0, { t: 'hipoteca', id: 'q92' }); assert.equal(E.S.M.obras.length, 0); const F = color(MIX); F.pide(1, 1); F.S.op(2, { t: 'bancarrota' }); assert.equal(F.S.M.obras.length, 0);
});
test('obra: después de construir juntos, vender reparte el dinero y nadie gana de más', () => { const C = color(MIX), { S, q } = C, b = C.saldo(); C.pide(0, 5); C.si(1); C.si(2); S.op(0, { t: 'casa', id: 'q90', vende: 1 }); assert.equal(q(0).h, 4); assert.ok(C.saldo().every((x, i) => x <= b[i])); });
test('obra: la propuesta es de una sola propiedad; paga quien tiene parte en ella y aceptan los del color', () => {
  const C = color(MIX), { S, k, q, id } = C, b = C.saldo(), i = q(1).i, z = S.ver(2).propon[0].uno; assert.equal(z.length, 3); assert.deepEqual(z.find((x) => x.i === i).ops.map((o) => [o.h, o.c]), [[1, k * 0.3], [5, k * 1.5]]);
  S.op(2, { t: 'obra', q: 'pide', b: 't0', col: C.c, h: 5, i }); assert.equal(S.ver(0).obras[0].n, q(1).n); assert.equal(S.ver(0).obras[0].cs[id(0)], 0); C.si(0); C.si(1);
  assert.deepEqual([0, 1, 2].map((n) => q(n).h), [0, 5, 0]); assert.deepEqual(C.saldo().map((x, n) => b[n] - x), [0, k * 3.5, k * 1.5, 0]); assert.throws(() => S.op(2, { t: 'obra', q: 'pide', b: 't0', col: C.c, h: 5, i }), /no puede llevar más/); assert.throws(() => S.op(2, { t: 'obra', q: 'pide', b: 't0', col: C.c, h: 5, i: 'x' }), /no puede llevar más/);
});
test('una propuesta para una propiedad sigue viva si construyen en otra del color', () => { const C = color([0, 0, 0]), { S } = C, M = S.M, k = M.props[0]; for (const q of M.props) q.s = { [S.p(0).id]: 60, [S.p(1).id]: 40 }; S.op(1, { t: 'obra', q: 'pide', b: k.b, col: k.col, h: 1, i: k.i }); assert.equal(S.M.obras.length, 1); S.op(0, { t: 'casa', id: S.M.props[1].id }); assert.equal(S.M.obras.length, 1); S.op(0, { t: 'casa', id: S.M.props[0].id }); assert.equal(S.M.obras.length, 0, 'si cambia esa, ya no'); });
test('hipoteca e intercambio: solo estorban las casas de esa propiedad', () => { const C = color([0, 0, 0]), { S, q } = C; S.op(0, { t: 'casa', id: 'q90' }); assert.throws(() => S.op(0, { t: 'hipoteca', id: 'q90' }), /Vende primero/); S.op(0, { t: 'hipoteca', id: 'q91' }); assert.equal(q(1).mort, 1); assert.equal(q(0).h, 1); });
