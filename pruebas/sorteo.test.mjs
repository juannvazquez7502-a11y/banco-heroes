// La lotería de boletos y la Bolsa Mexicana.
import test from 'node:test'; import assert from 'node:assert/strict'; import { mesa } from './mesa.mjs';
import { BOLETO, MAYOR, TOPEMAYOR, PAGA, MAXB, CADA, premioDe } from '../public/sorteo.mjs'; import { FONDOS, ACCIONES, NOTAS } from '../public/economia.mjs';
const C = BOLETO * 100, T1 = [{ ed: 't-marvel3', n: 'Marvel', sim: 'C', ini: 3000 }];
const nueva = (n = 3) => { const S = mesa(n, { eq: 1 }, T1); for (const p of S.M.pl) p.vuelta = 1; S.tira = () => { const p = S.M.pl.find((x) => x.id === S.ver(0).toca); S.M.hasta = 0; S.M.sorp = null; S.M.sub = null; for (const z of S.M.pl) { z.sal = 0; z.jail = 0; z.carta = null; z.rul = []; z.imp = 0; z.pos = 0; } S.M.req = []; const b = S.M.pl.map((x) => x.bal); S.op(S.M.pl.indexOf(p), { t: 'tirar' }); return b; }; S.sortea = () => { const n = S.M.rifa.n; let b; for (let i = 0; i < 60 && S.M.rifa.n === n; i++) b = S.tira(); assert.equal(S.M.rifa.n, n + 1); return b; }; return S; };

test('cada número gana lo que dice la lista, y el 999 y el 000 están juntos', () => {
  assert.deepEqual([347, 346, 348, 947, 107, 301, 512].map((n) => premioDe(n, 347)), ['mayor', 'junto', 'junto', 'par', 'final', 'inicio', '']); assert.equal(premioDe(999, 0), 'junto'); assert.equal(premioDe(0, 999), 'junto');
  // En promedio el boleto regresa un poco menos de lo que cuesta, y con el premio más grande, casi lo mismo.
  const chico = [...Array(1000)].reduce((a, _, n) => a + (PAGA[premioDe(n, 347)] || 0), 0) / 1000; assert.ok((chico + MAYOR / 1000) / BOLETO > 0.7); assert.ok((chico + TOPEMAYOR / 1000) / BOLETO < 0.95);
});
test('comprar: escogido o al azar, sin repetir, sin pasarse y sin quedar a deber', () => {
  const S = nueva(), b = S.p(0).bal; S.op(0, { t: 'boleto', n: [7, 12] }); assert.equal(S.p(0).bal, b - 2 * C); assert.equal(S.M.rifa.b, MAYOR * 100 + C * 0.8); S.no(1, { t: 'boleto', n: [7] }, /Te ganaron el 007/); S.op(1, { t: 'boleto' }); assert.equal(S.M.rifa.t.length, 3);
  for (const n of [[], [1000], [-1], [1.5], ['3'], [4, 4], 'x', null, [1, 2, 3, 4, 5, 6]]) S.no(0, { t: 'boleto', n }, /número/); const lib = [...Array(1000).keys()].filter((x) => !S.M.rifa.t.some((z) => z[0] === x)).slice(0, 3); S.op(0, { t: 'boleto', n: lib }); S.no(0, { t: 'boleto' }, new RegExp(`Ya tienes ${MAXB}`)); S.p(2).bal = C - 1; S.no(2, { t: 'boleto' }, /alcanza/);
});
test('de los demás solo se ve qué números ya tienen dueño', () => { const S = nueva(); S.op(0, { t: 'boleto', n: [7] }); const v = S.ver(1).rifa; assert.deepEqual([v.v, v.mios], [[7], []]); assert.ok(!JSON.stringify(v).includes(S.p(0).id)); assert.deepEqual(S.ver(0).rifa.mios, [7]); });
test('el sorteo llega a las vueltas que dice, paga y vuelve a empezar', () => {
  let may = 0, nada = 0; for (let k = 0; k < 60; k++) { const S = nueva(2); S.p(0).bal = S.p(1).bal = 9e6; for (let i = 0; i < 2; i++) S.M.rifa.t = Array.from({ length: 500 }, (_, n) => [n, S.p(n % 2).id]); const bote = (S.M.rifa.b = 600000); let t = 0; while (S.M.rifa.n === 1) { S.tira(); t++; } assert.equal(t, CADA * 2); const u = S.M.rifa.u, g = u.g.reduce((a, x) => a + x[3], 0);
    const lin = S.M.tx.filter((x) => /^Lotería/.test(x.por)).reduce((a, x) => a + x.c, 0); if (S.M.tx.length < 100) assert.equal(lin, g); if (u.num < 500) { may++; assert.equal(S.M.rifa.b, MAYOR * 100); assert.ok(u.g.some((x) => x[2] === 'mayor' && x[3] === bote)); } else { nada++; assert.equal(S.M.rifa.b, bote); } assert.deepEqual(S.M.rifa.t, []); assert.ok(S.M.news.some((x) => /^Sorteo de la Lotería: cayó el \d\d\d$/.test(x.m))); }
  assert.ok(may > 12 && nada > 12);
});
test('si nadie compró, no hay sorteo ni aviso', () => { const S = nueva(2); for (let i = 0; i < 14; i++) S.tira(); assert.equal(S.M.rifa.n, 1); assert.ok(!S.M.news.some((x) => /Lotería/.test(x.m))); });
test('si la partida termina antes del sorteo, regresa lo que costó', () => { const S = nueva(2), b = S.p(1).bal; S.op(1, { t: 'boleto', n: [3, 4] }); S.op(0, { t: 'terminar' }); assert.equal(S.p(1).bal, b); assert.deepEqual(S.M.rifa.t, []); });
test('quien sale del juego ya no participa', () => { const S = nueva(3); S.op(1, { t: 'boleto', n: [3] }); S.p(1).out = 1; S.op(0, { t: 'boleto', n: [5] }); assert.deepEqual(S.M.rifa.t, [[5, S.p(0).id]]); });
test('una mesa vieja recibe la lotería y las acciones nuevas sin romperse', () => { const S = nueva(2); delete S.M.rifa; delete S.M.inv.wal; S.op(0, { t: 'boleto' }); assert.equal(S.M.rifa.t.length, 1); assert.equal(S.ver(0).inv.wal.p > 0, true); });
test('todas las acciones tienen clave, noticias y se pueden comprar y vender', () => {
  const S = nueva(2); for (const [f, , , , r] of FONDOS) { if (!r) continue; assert.ok(ACCIONES[f].clave && NOTAS[f][0].length && NOTAS[f][1].length, f); const b = S.p(0).bal; S.op(0, { t: 'invertir', f, x: 100 }); assert.ok(S.p(0).bal < b); S.op(0, { t: 'retirar', f, k: 1 }); assert.ok(S.p(0).bal <= b, f); }
});
test('lo que pasa en la mesa mueve a su empresa, pero no si quien lo hace tiene esas acciones', () => {
  const S = nueva(2), i = S.M.tab[0].cat.findIndex((q) => q.k === 'c'), cae = (p) => { p.usa = 1; p.pos = S.M.tab[0].cas.indexOf(i); p.hecho = 0; }, a = S.M.inv.wal.p; cae(S.p(0)); S.op(0, { t: 'comprar', i }); assert.ok(S.M.inv.wal.p > a);
  const Z = nueva(2); Z.op(0, { t: 'invertir', f: 'wal', x: 100 }); const c = Z.M.inv.wal.p; Z.p(0).usa = 1; Z.p(0).pos = Z.M.tab[0].cas.indexOf(i); Z.p(0).hecho = 0; Z.op(0, { t: 'comprar', i }); assert.equal(Z.M.inv.wal.p, c);
});
