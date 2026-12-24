// Fallas que encontró la revisión del 24 de diciembre. Que no regresen.
import test from 'node:test'; import assert from 'node:assert/strict';
import { crear, unir, operar, ver, reloj } from '../src/juego.mjs'; import { EDICIONES, monto, deComun } from '../public/catalogo.mjs'; import { DUELO } from '../public/juegos.mjs';
const caja = (id) => { const e = EDICIONES.find((x) => x.id === id); return { ed: id, n: e.n, ini: e.ini, sal: e.sal, sim: e.sim }; };
const HS = ['spider', 'coche', 'iron', 'maleta', 'wanda', 'panther', 'avion', 'camara'], real = Date.now; let T = real(), kk = 0; Date.now = () => T; test.after(() => { Date.now = real; });
const mesa = (n = 4, l = ['m-clasico']) => { const M = crear('ABCDE', l.map(caja), { ruta: 0, eq: 1 }), tk = HS.slice(0, n).map((h, i) => unir(M, { h, n: 'J' + i, pin: '1111' }).tok); M.orden = M.pl.map((p) => p.id); M.tiro = { p: M.pl[0].id, n: 1, d: 0 }; return { M, tk, id: M.pl.map((p) => p.id) }; };
const op = (M, t, o) => { M.hasta = 0; return operar(M, t, o, 'a' + kk++); }, bal = (M) => M.pl.map((p) => p.bal);
const suelta = (M, k) => { for (let i = 0; i < 20000; i++) { M.sub = null; M.hasta = 0; M.pl.forEach((p) => { p.bal = 2e6; p.div = {}; p.jail = 0; p.rul = []; p.pierde = 0; p.gratis = 0; }); M.sorp = { t: 0, k: '', r: null }; reloj(M, T); if (M.sorp.r?.k === k) { T = M.hasta + 1; return M.sorp.r; } } throw Error('no salió ' + k); }, vence = (M) => { T = M.sorp.r.fin; return reloj(M, T); };

test('Penales: ponerse de acuerdo no le saca dinero a nadie', () => {
  for (const n of [2, 4, 8]) for (const [l, z] of [[0, 0], [0, 1]]) {
    const { M, tk, id } = mesa(n), r = suelta(M, 'penales'), b = bal(M), t = id.indexOf(r.tira), p = id.indexOf(r.para);
    op(M, tk[t], { t: 'juego', q: 'apuesta', l, m: 1 }); op(M, tk[p], { t: 'juego', q: 'apuesta', l: z, m: 10 }); id.forEach((_, i) => { if (i !== t && i !== p) op(M, tk[i], { t: 'juego', q: 'apuesta', v: 0, m: 10 }); });
    vence(M); assert.equal(r.ap[r.tira].c, 2 * r.ap[r.para].c); assert.equal(r.ap[r.tira].mo, DUELO[0]); vence(M); const d = bal(M).map((x, i) => x - b[i]); assert.equal(d[t] + d[p], 0, 'lo que gana una persona lo pierde la otra'); assert.ok(l === z ? d[p] > 0 : d[t] > 0);
  }
});
test('Terminar la partida con la pelea ya decidida paga igual que dejarla acabar', () => {
  for (const k of ['gallos', 'lucha', 'penales']) { const { M, tk, id } = mesa(4), r = suelta(M, k); id.forEach((q, i) => op(M, tk[i], { t: 'juego', q: 'apuesta', v: i % 2, l: i % 3, m: 5 })); vence(M); const N = structuredClone(M); vence(M); op(N, tk[0], { t: 'terminar' }); assert.ok(N.fin); assert.deepEqual(bal(N), bal(M), k); assert.equal(N.sorp.r, null); }
});
test('Terminar mientras apuestan: primero regresa la apuesta y luego se paga el préstamo', () => {
  const { M, tk, id } = mesa(3); suelta(M, 'gallos'); M.pl[1].bal = 30000; M.pl[1].div = {}; M.pres = [{ id: 'd1', de: id[0], a: id[1], por: id[0], c: 30000, t: 30000, pct: 0, n: 9, k: M.pl[0].tab, ok: 1, en: 99 }]; const b = M.pl[0].bal; op(M, tk[1], { t: 'juego', q: 'apuesta', v: 0, m: 5 }); assert.ok(M.pl[1].bal < 30000); op(M, tk[0], { t: 'terminar' }); assert.equal(M.pl[0].bal - b, 30000); assert.equal(M.pl[1].bal, 0);
});
test('Subasta: si quien ganó ya no tiene el dinero, compra la siguiente oferta', () => {
  const { M, tk } = mesa(3), t = M.tab[0]; M.pl.forEach((p) => { p.bal = 300000; p.div = {}; p.gratis = 1; p.vuelta = 3; }); M.sorp = { t: 9e15, k: '', r: null }; M.pl[0].usa = 1; op(M, tk[0], { t: 'subasta', i: 0 }); const s = M.sub; op(M, tk[2], { t: 'puja', id: s.id, c: s.min }); op(M, tk[1], { t: 'puja', id: s.id, c: 250000 });
  assert.throws(() => op(M, tk[1], { t: 'apuesta', a: M.pl[0].id, k: 'seis', m: 5 }) && op(M, tk[1], { t: 'pagar', a: M.pl[0].id, x: deComun(t, 200000) }), /apartado/); assert.equal(M.sub.p, M.pl[1].id);
  M.pl[1].bal = 1000; M.pl[1].div = {}; T = M.sub.fin + 1; op(M, tk[0], { t: 'cerrar' }); assert.equal(M.props.length, 1); assert.equal(M.props[0].o, M.pl[2].id); assert.equal(M.sub, null); assert.equal(M.vend, 1);
});
test('Las cantidades de los botones se ven redondas aunque la moneda cambie', () => {
  for (const id of ['m-super', 't-marvel3', 't-mex', 't-fm']) { const t = caja(id), en = (fx, n) => deComun({ ...t, fx }, monto({ ...t, fx }, 190000, n)); for (const n of [1, 3, 5, 10]) for (const fx of [0.8, 1.0053, 1.3]) assert.ok(Math.abs(en(fx, n) / en(1, n) - 1) < 0.001, `${id} ${fx} ${n}`); }
  const u = caja('m-clasico'); assert.equal(monto(u, 190000, 3), 6000);
});
test('Resumen: la tajada no se cuenta dos veces y el tiempo es el que de verdad jugaron', () => {
  const { M, tk } = mesa(2); M.creada = T - 26 * 36e5; reloj(M, T); for (let i = 0; i < 30; i++) { T += 10000; M.sorp = { t: 9e15, k: '', r: null }; reloj(M, T); } op(M, tk[0], { t: 'terminar' }); const v = ver(M, tk[0]).res; assert.ok(v.min >= 4 && v.min <= 7, String(v.min));
});
