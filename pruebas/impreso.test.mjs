import { test } from 'node:test'; import assert from 'node:assert/strict';
import { crear, unir, operar, ver } from '../src/juego.mjs'; import { EDICIONES, aComun, deComun } from '../public/catalogo.mjs'; import { deCajaEn, adapta } from '../public/adapta.mjs'; import { MAZOS } from '../public/especiales.mjs'; import { reglaDe } from '../public/cajas.mjs';
const caja = (id) => { const e = EDICIONES.find((x) => x.id === id); return { ed: id, n: e.n, ini: e.ini, sal: e.sal, sim: e.sim }; };
let k = 0;
const juega = (ed, nombre, o, eq = 1) => {
  const M = crear('ABCDE', [caja(ed)], eq ? { eq: 1 } : {}), tk = ['spider', 'coche', 'iron'].map((h, i) => unir(M, { h, n: 'J' + i, pin: '1111' }).tok), t = M.tab[0], p = M.pl[0]; M.orden = M.pl.map((q) => q.id); M.tiro = { p: p.id, n: 1, d: 0, salto: 1 };
  M.pl.forEach((q) => { q.tab = 't0'; q.div = { t0: 1e6 }; q.bal = 1e6; }); const m = MAZOS[ed].find((z) => z.cartas.some((c) => c[0] === nombre)); p.carta = `t0/${m.id}/${m.cartas.findIndex((c) => c[0] === nombre)}`; const a = p.bal; M.hasta = 0; operar(M, tk[0], { t: 'jugar', ...o(M) }, 'i' + k++); return Math.abs(deComun(t, p.bal - a));
};
test('Las cartas impresas cobran justo lo que traen escrito', () => {
  for (const eq of [0, 1]) { assert.equal(Math.round(juega('t-mex', 'Clavado en la Quebrada', () => ({ si: 1 }), eq)), 10000); const g = juega('m-millonario', 'Te sientes generoso', (M) => ({ a: M.pl[1].id }), eq); assert.ok(Math.abs(g - 50000) <= 10, String(g)); }
});
test('Avanza a Salida, cobra doble: el extra es otra Salida', () => { const c = MAZOS['t-mex'].flatMap((m) => m.cartas).find((z) => z[0] === 'Se descompuso el camión'); assert.equal(c[4], 'sal'); for (const e of [{ eq: 1 }, {}]) { const M = crear('ABCDE', [caja('t-mex')], e), tk = unir(M, { h: 'coche', n: 'J', pin: '1111' }).tok, m = MAZOS['t-mex'].find((z) => z.cartas.includes(c)); M.pl[0].carta = `t0/${m.id}/${m.cartas.indexOf(c)}`; const v = JSON.stringify(ver(M, tk)); assert.ok(!v.includes('null,"sal"') && !v.includes('NaN')); } });
test('Los precios que ustedes corrigen también cuentan para repartir, y la pantalla dice lo mismo', () => {
  const b = crear('ABCDE', [caja('t-fm')], { eq: 1 }).tab[0], mias = {}; b.cat.forEach((q, i) => { if (q.price > 0) mias[i] = { n: q.n, price: Math.round(q.price * 1.5), rent: q.rs?.[0] || 1 }; });
  const t = crear('ABCDE', [{ ...caja('t-fm'), mias }], { eq: 1 }).tab[0]; assert.ok(t.pod > b.pod, `${t.pod} ${b.pod}`); assert.equal(deCajaEn('t-fm', b.ini, mias).pod, t.pod);
});
test('Millonario: la meta queda lejos de lo que se reparte, y el texto dice la misma', () => {
  const M = crear('ABCDE', [caja('m-millonario')], { eq: 1 }), t = M.tab[0]; assert.ok(aComun(t, reglaDe(t).meta) > M.inicio * 2); assert.match(adapta(t).flat().join(' '), /2,000,000/); assert.equal(reglaDe({ ed: 'm-millonario' }).meta, 1000000);
});
