import { test } from 'node:test'; import assert from 'node:assert/strict';
import { crear, unir } from '../src/juego.mjs'; import { EDICIONES, dinero, limpia, aComun, deComun, monto } from '../public/catalogo.mjs'; import { deCaja } from '../public/adapta.mjs';
const caja = (id) => { const e = EDICIONES.find((x) => x.id === id); return { ed: id, n: e.n, ini: e.ini, sal: e.sal, sim: e.sim }; };
const mesa = (l, n = 3) => { const M = crear('ABCDE', l.map(caja), { eq: 1, ruta: l.length > 1 ? 1 : 0 }); ['spider', 'coche', 'iron', 'maleta'].slice(0, n).forEach((h, i) => unir(M, { h, n: 'J' + i, pin: '1111' })); return M; };
const precio = (t) => { const l = t.cat.filter((q) => q.price > 0 && 'cdfn'.includes(q.k)); return l.reduce((a, q) => a + aComun(t, q.price), 0) / l.length; };
const reales = EDICIONES.filter((e) => e.ini).map((e) => e.id).filter((id) => { const t = crear('ABCDE', [caja(id)], { eq: 1 }).tab[0]; return !t.mesa && id !== 'otra' && t.cat?.filter((q) => q.price > 0 && 'cdfn'.includes(q.k)).length > 8; });
test('Al empezar, cada tarjeta compra casi lo mismo en su tablero, con cualquier caja', () => {
  for (const id of reales) { const x = precio(crear('ABCDE', [caja(id)], { eq: 1 }).tab[0]) / 100; assert.ok(x > 204 * 0.88 && x < 204 * 1.12, `${id} ${x}`); }
  const M = mesa(['m-super', 't-marvel3', 't-mex', 't-fm']); for (const p of M.pl) { const c = M.tab.map((t) => p.div[t.id] / precio(t)); assert.ok(Math.max(...c) / Math.min(...c) < 1.12, c.join()); assert.equal(Object.values(p.div).reduce((a, x) => a + x, 0), p.bal); }
});
test('La Salida rinde parecido, y los precios impresos no cambian', () => {
  const M = mesa(['m-super', 't-marvel3', 't-mex', 't-fm']), v = M.tab.map((t) => aComun(t, t.sal)); assert.ok(Math.max(...v) / Math.min(...v) < 1.06, v.join());
  const a = mesa(['t-marvel3']).tab[0], b = crear('ABCDE', [caja('t-marvel3')], {}).tab[0]; assert.deepEqual(a.cat.map((q) => q.price), b.cat.map((q) => q.price)); assert.ok(a.pod > 1.4); assert.equal(b.pod, undefined);
});
test('Ida y vuelta entre billetes y valor, y las apuestas salen en billetes redondos', () => {
  const M = mesa(['m-super', 't-marvel3', 't-mex']); for (const t of M.tab) { for (const x of [50, 730, 12345]) assert.ok(Math.abs(deComun(t, aComun(t, (x * t.ini) / 1500)) - (x * t.ini) / 1500) < t.ini / 1e4);
    for (const n of [1, 3, 5, 10]) { const b = deComun(t, monto(t, M.inicio, n)), u = t.ini / 150; assert.ok(Math.abs(b / u - Math.round(b / u)) < 1e-2, `${t.ed} ${n} ${b}`); const c = monto(t, M.inicio, n) / ((M.inicio * n) / 100); assert.ok(c > 0.6 && c < 1.4, `${t.ed} ${n} ${c}`); } }
});
test('Con la moneda subiendo y bajando sigue cuadrando, y una partida de antes no cambia', () => {
  const M = mesa(['m-super', 't-marvel3']), t = M.tab[1], c = aComun(t, 100); t.fx = 1.5; assert.ok(Math.abs(aComun(t, 100) / c - 1.5) < 0.01); t.fx = 1; delete t.pod; assert.equal(aComun(t, 1500), 150000);
});
test('Lo que se lee al crear la mesa es lo que se reparte', () => { for (const id of ['t-marvel3', 't-mex', 't-fm', 'm-super', 'm-spider']) { const t = crear('ABCDE', [caja(id)], { eq: 1 }).tab[0], d = deCaja(id); assert.equal(d.pod, t.pod); assert.equal(d.sal, t.sal); } });
test('Las cantidades redondas se leen redondas, y nunca se enseña algo que valga distinto', () => {
  const M = mesa(['m-super', 't-marvel3', 't-mex']), t = M.tab[2]; for (const x of [3000, 9000, 29000, 6000]) assert.match(dinero(t, aComun(t, x)), new RegExp(x.toLocaleString('es-MX') + '$'));
  for (const t of M.tab) for (const fx of [1, 0.87, 1.31]) { t.fx = fx; for (let c = 1; c < 9000; c += 37) { assert.ok(Math.abs(aComun(t, limpia(t, c)) - c) <= 0.5, t.ed + ' ' + c); assert.ok(Math.abs(limpia(t, c) - deComun(t, c)) <= t.ini / 1500 * 0.02 + 1e-9); } }
});
