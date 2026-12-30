// Casas en Súper Banco, intercambio forzado sin límites y vuelos entre tableros.
import test from 'node:test'; import assert from 'node:assert/strict'; import { mesa } from './mesa.mjs'; import { deCaja } from '../public/adapta.mjs';
const caja = (ed, n, sim = 'M') => { const c = deCaja(ed); return { ed, n, sim, ini: c.ini, sal: c.sal }; };
const T = [caja('m-super', 'Súper'), caja('t-marvel3', 'Marvel', 'C'), caja('t-fm', 'Mundial', '$')], nueva = (exp = {}, n = 3) => { const S = mesa(n, { eq: 1, casas: 'color', ...exp }, T); S.M.pl.forEach((p, i) => { p.bal = 1e7; p.div = { t0: 1e7 }; p.vuelta = 1; p.h = ['coche', 'dedal', 'maleta'][i]; }); return S; };
const dale = (S, o, b, i, x = {}) => { const e = S.M.tab.find((t) => t.id === b).cat[i], q = { id: `z${b}${i}`, i, b, n: e.n, col: e.col, k: e.k, price: e.price, rent: e.rs[0], rs: [...e.rs], hc: e.hc, h: 0, mort: 0, o: S.p(o).id, ...(e.hm ? { hm: e.hm } : {}), ...(e.g ? { g: e.g } : {}), ...x }; S.M.props.push(q); return q.id; };
const q = (S, id) => S.M.props.find((x) => x.id === id), pon = (S, i, c) => Object.assign(S.p(i), { tab: 't0', pos: S.M.tab[0].cas.indexOf(c), usa: 1, hecho: 0, sal: 0, rul: [], imp: 0 });
test('Súper Banco: con el par completo se ponen 4 casas y hotel, y cada una sube la renta', () => {
  const S = nueva(), [a, b] = [dale(S, 0, 't0', 14), dale(S, 0, 't0', 15)]; let r = S.ver(0).props.find((x) => x.id === b).renta;
  for (let h = 1; h <= 5; h++) { S.op(0, { t: 'casa', id: a }); assert.deepEqual([q(S, a).h, q(S, b).h], [h, h - 1], 'solo en la que escogió'); S.op(0, { t: 'casa', id: b }); assert.deepEqual([q(S, a).h, q(S, b).h], [h, h]); const n = S.ver(0).props.find((x) => x.id === b).renta; assert.ok(n > r, `${h}: ${n} contra ${r}`); r = n; }
  S.no(0, { t: 'casas', b: 't0', col: 7 }, /Ya no se puede/); S.op(0, { t: 'casa', id: a, vende: 1 }); assert.equal(q(S, a).h, 4);
});
test('Súper Banco: sin el par no se construye si la mesa pide el color', () => { const S = nueva(); S.no(0, { t: 'casa', id: dale(S, 0, 't0', 14) }, /Primero completa/); });
test('una mesa vieja recibe las casas sin cambiar la renta sola', () => {
  const S = nueva(), a = dale(S, 0, 't0', 0), b = dale(S, 0, 't0', 1); for (const x of [...S.M.tab[0].cat, q(S, a), q(S, b)]) { x.hc = 0; x.rs = [40]; } S.op(0, { t: 'casas', b: 't0', col: 0 }); assert.equal(q(S, a).h, 1); assert.equal(q(S, a).rs[0], 40); assert.equal(S.M.tab[0].cat[5].rs.length, 6); assert.ok(q(S, a).hc > 0);
});
test('intercambio forzado: color completo, con casas y de otro tablero', () => {
  const S = nueva(), mia = dale(S, 0, 't0', 0), x = dale(S, 1, 't0', 14), y = dale(S, 1, 't0', 15); S.op(1, { t: 'casa', id: x }); S.op(1, { t: 'casa', id: y }); const b = S.p(1).bal, a = S.p(0).bal; pon(S, 0, 'X'); S.op(0, { t: 'forzar', mia, suya: y });
  assert.equal(q(S, y).o, S.p(0).id); assert.equal(q(S, mia).o, S.p(1).id); assert.deepEqual([q(S, x).h, q(S, y).h], [1, 0], 'las de la otra se quedan'); assert.ok(S.p(1).bal > b); assert.equal(S.p(0).bal, a);
  const Z = nueva(), n = dale(Z, 0, 't0', 0), c = Z.M.tab[1].cat, l = c.map((e, i) => i).filter((i) => c[i].col === 5).map((i) => dale(Z, 1, 't1', i)); pon(Z, 0, 'X'); Z.op(0, { t: 'forzar', mia: n, suya: l[0] }); assert.equal(q(Z, l[0]).o, Z.p(0).id);
});
test('intercambio forzado: las casas pagadas se regresan completas y las gratis no', () => {
  const S = nueva(), mia = dale(S, 0, 't0', 0), x = dale(S, 1, 't0', 14); dale(S, 1, 't0', 15); S.op(1, { t: 'casas', b: 't0', col: 7 }); const antes = S.M.tx.filter((z) => /^Construir/.test(z.por)).reduce((a, z) => a + z.c, 0); pon(S, 0, 'X'); S.op(0, { t: 'forzar', mia, suya: x }); assert.equal(S.M.tx.filter((z) => /^Casas de/.test(z.por)).reduce((a, z) => a + z.c, 0), antes);
  const Z = nueva(), m = dale(Z, 0, 't0', 0), g = dale(Z, 1, 't0', 14, { h: 1, gr: 1 }); pon(Z, 0, 'X'); Z.op(0, { t: 'forzar', mia: m, suya: g }); assert.ok(!Z.M.tx.some((z) => /^Casas de/.test(z.por))); assert.equal(q(Z, g).h, 0);
});
test('intercambio forzado: no toca lo que tiene varios dueños', () => { const S = nueva(), m = dale(S, 0, 't0', 0), v = dale(S, 1, 't0', 14); q(S, v).s = { [S.p(1).id]: 60, [S.p(2).id]: 40 }; pon(S, 0, 'X'); S.no(0, { t: 'forzar', mia: m, suya: v }, /vaquita/); });
test('vuelo a otro tablero: llega, puede comprar, no cobra Salida y no repite', () => {
  for (const [tab, i] of [['t1', 0], ['t2', 3]]) { const S = nueva(); pon(S, 0, 'V'); const v = S.p(0).vuelta; S.op(0, { t: 'volar', tab, i }); const p = S.p(0); assert.equal(p.tab, tab); assert.equal(p.sal, 0); assert.equal(p.vuelta, v); assert.ok(!S.M.tx.some((x) => /^Salida/.test(x.por))); S.crudo(0, { t: 'comprar', i }); assert.equal(S.M.props[0].b, tab); assert.equal(S.M.props[0].o, S.p(0).id); S.no(0, { t: 'volar', tab: 't0', i: 0 }, /no tiene vuelos/); }
});
test('vuelo: si la de allá tiene dueño, paga renta; con datos raros no se mueve', () => {
  const S = nueva(); dale(S, 1, 't1', 0); pon(S, 0, 'V'); for (const o of [{ tab: 't1', i: 99 }, { tab: 't1', i: 'x0' }, { tab: 't9', i: 0 }, { tab: 't2', i: -1 }, { tab: 't1', i: 1.5 }]) assert.throws(() => S.op(0, { t: 'volar', ...o })); assert.equal(S.p(0).tab, 't0'); S.op(0, { t: 'volar', tab: 't1', i: 0 }); assert.equal(S.M.req.length, 1); assert.equal(S.M.req[0].a, S.p(0).id);
});
test('vuelo en el mismo tablero sigue igual', () => { const S = nueva(); pon(S, 0, 'V'); S.op(0, { t: 'volar', i: 0 }); assert.equal(S.p(0).tab, 't0'); assert.equal(S.p(0).sal, 0); });
