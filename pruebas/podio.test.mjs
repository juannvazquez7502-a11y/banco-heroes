import { test } from 'node:test'; import assert from 'node:assert/strict';
import { crear, unir, operar, ver, renta, calor } from '../src/juego.mjs';
import { EDICIONES } from '../public/catalogo.mjs'; import { deCaja } from '../public/adapta.mjs'; import { lugares } from '../public/podio.mjs';
const caja = (id) => { const e = EDICIONES.find((x) => x.id === id); return { ed: id, n: e.n, ini: e.ini, sal: e.sal, sim: e.sim }; };
const mesa = (l) => { const M = crear('ABCDE', l.map(caja), { ruta: l.length > 1 ? 1 : 0, eq: 1 }), tk = ['spider', 'thor', 'iron'].map((h, i) => unir(M, { h, n: 'J' + i, pin: '1111' }).tok); return { M, tk }; };
const suma = (M, p, c) => { p.bal = c; p.div = Object.fromEntries(M.tab.map((t, i) => [t.id, i ? 0 : c])); };
const prop = (M, b, k, o, s) => { const t = M.tab.find((x) => x.id === b), e = t.cat[k], q = { id: 'z' + M.props.length, i: k, b, n: e.n, col: e.col, k: e.k, price: e.price, rs: [...e.rs], g: e.g, hc: e.hc || 0, hm: e.hm, h: 0, mort: 0, o, ...(s ? { s } : {}) }; M.props.push(q); return q; };

test('Cada casa que pagas sube la renta, en todas las cajas', () => {
  for (const e of EDICIONES) for (const q of deCaja(e.id).cat) if ('cd'.includes(q.k) && q.rs?.length > 2 && q.rs[0] > 0) for (let i = 1; i < q.rs.length; i++) assert.ok(q.rs[i] > q.rs[i - 1], `${e.id} ${q.n} ${q.rs}`);
});
test('Final: dinero, más tu porcentaje de cada propiedad, más inversiones', () => {
  const { M, tk } = mesa(['t-marvel3', 'm-super']), [A, B, C] = M.pl, k = M.tab[1].cat.findIndex((q) => q.price > 0);
  suma(M, A, 100000); suma(M, B, 90000); suma(M, C, 80000); prop(M, 't1', k, B.id, { [B.id]: 60, [C.id]: 40 }); C.inv.ahorro = { v: 5000, c: 5000 };
  assert.equal(ver(M, tk[0]).ranking, null); M.hasta = 0; operar(M, tk[0], { t: 'terminar' }, 'fin');
  const r = ver(M, tk[2]).ranking, de = (p) => r.find((x) => x.id === p.id), todo = de(B).props + de(C).props;
  assert.ok(todo > 0); assert.equal(de(B).l[0].p, 60); assert.equal(de(C).l[0].p, 40); assert.ok(Math.abs(de(B).props - todo * 0.6) <= 1); assert.equal(de(A).props, 0); assert.equal(de(C).inv, 5000);
  const f = r.map((x) => x.bal + x.props + x.inv); assert.deepEqual(f, [...f].sort((a, b) => b - a)); assert.equal(de(B).l.reduce((a, q) => a + q.v, 0), de(B).props);
});
test('En la caja de Marvel sola también cuentan las propiedades', () => {
  const { M, tk } = mesa(['t-marvel3']), [A, B] = M.pl, k = M.tab[0].cat.findIndex((q) => q.k === 'c'); M.pl.forEach((p) => suma(M, p, 100000)); suma(M, B, 101000); prop(M, 't0', k, A.id); M.hasta = 0; operar(M, tk[0], { t: 'terminar' }, 'fin'); const v = ver(M, tk[0]); assert.equal(v.gana, 0); assert.equal(v.ranking[0].id, A.id);
});
test('Podio: solo tres, con empates y con carta de victoria', () => {
  const r = (id, bal, props = 0) => ({ id, bal, props, inv: 0 });
  assert.deepEqual(lugares([r('a', 5, 5), r('b', 10), r('c', 1), r('d', 0)], '').map((x) => [x.id, x.lugar]), [['a', 1], ['b', 1], ['c', 3]]); assert.deepEqual(lugares([r('a', 1), r('b', 9)], 'a').map((x) => x.lugar), [1, 2]); assert.deepEqual(lugares([r('a', 5), r('b', 5)], 'a').map((x) => x.lugar), [1, 2]);
});
test('Quien quiebra después queda arriba de quien quebró antes', () => {
  const { M, tk } = mesa(['m-clasico']); const op = (i, o) => { M.hasta = 0; operar(M, tk[i], o, 'k' + i + o.t); }; op(2, { t: 'bancarrota' }); op(1, { t: 'bancarrota' }); assert.ok(M.fin); assert.deepEqual(ver(M, tk[0]).ranking.map((x) => x.id), [M.pl[0].id, M.pl[1].id, M.pl[2].id]);
});
test('Último lugar: cuentan las inversiones, y quien llega tarde no baja las rentas', () => {
  const { M, tk } = mesa(['m-clasico']), [A] = M.pl; M.pl.forEach((p) => { p.vuelta = 3; suma(M, p, 150000); }); suma(M, A, 140000); assert.equal(ver(M, tk[0]).yo.zaga, 1); A.inv.ahorro = { v: 150000, c: 150000 }; assert.equal(ver(M, tk[0]).yo.zaga, 0);
  const antes = calor(M); assert.ok(antes > 1); unir(M, { h: 'gato', n: 'Tarde', pin: '1111' }); assert.equal(calor(M), antes);
});
test('Lo escrito a mano se cobra tal cual, y al corregir una tarjeta la renta sigue al precio', () => {
  const { M, tk } = mesa(['m-clasico']), [A] = M.pl; M.pl.forEach((p) => { p.vuelta = 3; }); assert.equal(renta(M, { id: 'x', b: 't0', n: 'Mano', o: A.id, k: 'c', price: 100, rent: 50, h: 0 }), renta({ ...M, eq: 0 }, { id: 'x', b: 't0', n: 'Mano', o: A.id, k: 'c', price: 100, rent: 50, h: 0 }));
  const k = M.tab[0].cat.findIndex((q) => q.k === 'c'), e = M.tab[0].cat[k], p = e.price, rs = [...e.rs]; M.hasta = 0; operar(M, tk[0], { t: 'renombrar', tab: 't0', i: k, n: 'Nueva', price: p * 2, rent: 1 }, 'r'); e.rs.forEach((x, i) => assert.ok(Math.abs(x - rs[i] * 2) <= 1, `${e.rs} ${rs}`));
});
