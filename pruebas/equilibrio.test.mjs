import { test } from 'node:test'; import assert from 'node:assert/strict';
import { crear, unir, operar, ver, renta, calor } from '../src/juego.mjs';
import { EDICIONES } from '../public/catalogo.mjs'; import { suaviza, arranque, ARRANQUE, TOPE, calorDe } from '../public/equilibrio.mjs';
const caja = (id) => { const e = EDICIONES.find((x) => x.id === id); return { ed: id, n: e.n, ini: e.ini, sal: e.sal, sim: e.sim }; };
const mesa = (l, eq = 1, n = 3) => { const M = crear('ABCDE', l.map(caja), { ruta: l.length > 1 ? 1 : 0, eq }), tk = ['spider', 'thor', 'iron', 'hulk', 'cap', 'panther'].slice(0, n).map((h, i) => unir(M, { h, n: 'J' + i, pin: '1111' }).tok); return { M, tk }; };
const suma = (p) => Object.values(p.div).reduce((a, b) => a + b, 0);
test('Cada tablero tiene su tarjeta con lo mismo, y el total cuadra', () => {
  for (const l of [['m-super'], ['t-marvel3', 'm-super'], ['t-marvel3', 'm-super', 't-fm'], ['m-banco15', 't-mex', 'm-junior', 'm-clasico', 't-fm']]) { const { M } = mesa(l); assert.equal(M.inicio, arranque(M.tab) * 100); assert.ok(M.inicio >= ARRANQUE[Math.min(l.length, 4) - 1] * 100); for (const p of M.pl) { assert.equal(suma(p), p.bal); assert.equal(p.bal, M.inicio); const v = M.tab.map((t) => p.div[t.id]); assert.ok(Math.max(...v) - Math.min(...v) < 500, v.join()); } }
});
test('Todas las cajas rinden parecido y ninguna renta baja al construir', () => {
  for (const e of EDICIONES.filter((x) => x.ini > 0)) { const { M } = mesa([e.id]), t = M.tab[0], l = t.cat.filter((q) => 'cdfn'.includes(q.k) && q.rs?.[0] > 0); if (!l.length || t.mesa) continue;
    for (const q of l) { for (let i = 1; i < q.rs.length; i++) assert.ok(q.rs[i] >= q.rs[i - 1], `${e.id} ${q.n} ${q.rs}`); assert.ok(q.rs.every((r) => r > 0 && Number.isFinite(r))); if (q.g) assert.ok(q.g >= q.rs[0], `${e.id} ${q.n}`); } }
});
test('Las rentas suben con las Salidas, igual en la pantalla y en el cobro, con tope', () => {
  assert.equal(calorDe(0, 4), 1); assert.equal(calorDe(999, 4), TOPE); const { M, tk } = mesa(['t-marvel3']), t = M.tab[0], i = t.cat.findIndex((q) => q.k === 'c'), e = t.cat[i];
  M.props.push({ id: 'z1', i, b: t.id, n: e.n, col: e.col, k: e.k, price: e.price, rs: [...e.rs], g: e.g, hc: e.hc, hm: e.hm, h: 0, mort: 0, o: M.pl[0].id }); const q = M.props[0], base = renta(M, q);
  M.pl.forEach((p) => { p.vuelta = 3; }); assert.ok(calor(M) > 1); assert.equal(renta(M, q), base * calor(M)); assert.equal(ver(M, tk[0]).props[0].renta, base * calor(M)); assert.equal(ver(M, tk[0]).calor, calor(M));
  M.pl[1].bal = 100; assert.equal(renta(M, q, M.pl[1]), base, 'el último paga sin la subida'); assert.equal(renta(M, q, M.pl[2]), base * calor(M));
});
test('Quien va en último lugar cobra doble su Salida, y el dinero cuadra', () => {
  const { M, tk } = mesa(['m-clasico']); M.pl.forEach((p) => { p.vuelta = 1; }); const cobra = (i) => { const p = M.pl[i], a = p.bal; p.sal = 1; M.hasta = 0; operar(M, tk[i], { t: 'salida', tab: 't0' }, 'k' + i); assert.equal(suma(M.pl[i]), M.pl[i].bal); assert.ok(M.pl[i].bal > a); return M.tx.find((x) => x.por.startsWith('Salida') && x.b === M.pl[i].id).c; };
  M.pl[1].bal -= 50000; M.pl[1].div.t0 -= 50000; assert.equal(cobra(0), 20000); assert.equal(cobra(1), 40000);
});
test('Una mesa creada antes sigue con las reglas de antes', () => { const { M } = mesa(['t-marvel3', 'm-super'], 0); assert.equal(M.inicio, 225000); M.pl.forEach((p) => { p.vuelta = 9; }); assert.equal(calor(M), 1); assert.deepEqual(M.pl[0].div, { t0: 225000 }); });

test('Con 6 jugadores la ayuda es para los dos últimos, y con 4 solo para uno', () => { for (const [n, k] of [[4, 1], [6, 2]]) { const { M } = mesa(['m-clasico'], 1, n), q = { q: 1 }; M.pl.forEach((p, i) => { p.vuelta = 3; p.bal = 100000 + i * 10000; }); const e = M.tab[0].cat[0]; M.props.push({ id: 'z1', i: 0, b: 't0', n: e.n, col: e.col, k: e.k, price: 0, rs: [...e.rs], g: e.g, hc: e.hc, h: 0, mort: 0, o: M.pl.at(-1).id }); const w = M.props[0], sola = renta(M, w) / calor(M); assert.deepEqual(M.pl.map((p) => renta(M, w, p) === sola), M.pl.map((_, i) => i < k)); } });
test('Ninguna renta llega a la mitad del dinero inicial, y cada casa siempre suma', () => {
  for (const e of EDICIONES.filter((x) => x.ini > 0)) { const { M } = mesa([e.id]), t = M.tab[0], mitad = (M.inicio / 1e5) * t.ini * (t.pod || 1) / 3; if (t.mesa) continue; for (const v of [0, 1, 99]) { M.pl.forEach((p) => { p.vuelta = v; }); t.cat.forEach((q, i) => { if (!'cdfn'.includes(q.k) || !(q.rs?.[0] > 0)) return; const l = q.rs.map((x) => suaviza(x * calor(M), M.inicio, t)); assert.ok(l.every((x) => x > 0 && x < mitad + 1e-6), `${e.id} ${q.n} ${l}`); if (q.rs.length > 2 && 'cd'.includes(q.k)) for (let j = 1; j < l.length; j++) assert.ok(l[j] > l[j - 1], `${e.id} ${q.n} x${calor(M)} ${l}`);
    M.props = [{ id: 'z1', i, b: t.id, n: q.n, col: q.col, k: q.k, price: q.price, rs: [...q.rs], g: q.g, hc: q.hc, hm: q.hm, h: 0, mort: 0, o: M.pl[0].id }]; assert.ok(renta(M, M.props[0]) <= mitad + 1e-6); }); } }
});