// Bolsa con causas y sorteo de turnos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mesa } from './mesa.mjs';
import { FONDOS, GEMAS, truena } from '../public/economia.mjs';
const L = [{ ed: 't-fm', n: 'x', sim: '$', ini: 1500, sal: 200 }], B = Object.fromEntries(FONDOS.filter((x) => x[4]).map((x) => [x[0], 100]).concat(GEMAS.map((x) => [x[0], x[2]])));
const tira = (S) => { Object.assign(S.p(0), { rul: [], jail: 0, sal: 0, carta: null, dob: 0, noches: 0 }); S.crudo(0, { t: 'tirar' }); };
test('comprar sube el precio, vender lo baja y la vuelta completa no deja ganancia', () => {
  const S = mesa(2), b = S.p(0).bal, p = S.M.inv.alma.p; S.op(0, { t: 'gema', f: 'alma', n: 1 }); assert.ok(S.M.inv.alma.p > p && S.M.inv.alma.f > 0); assert.equal(S.M.inv.alma.n[0].t, 'Alguien compró'); S.op(0, { t: 'gema', f: 'alma', n: 1, vende: 1 }); assert.ok(S.p(0).bal <= b); assert.ok(Math.abs(S.M.inv.alma.p - p) < 1);
  let c = S.p(0).bal; for (let i = 0; i < 5; i++) S.op(0, { t: 'invertir', f: 'hoteles', x: 300 }); S.op(0, { t: 'retirar', f: 'hoteles', k: 1 }); assert.ok(S.p(0).bal <= c, 'en partes tampoco conviene'); assert.ok(!JSON.stringify(S.ver(1).inv).includes('J0'));
});
test('más fiebre, más riesgo; y ni la burbuja ni el pánico regalan dinero', () => {
  assert.ok(truena(1, 22).p > truena(0.3, 22).p && truena(1, 22).x > truena(0.3, 22).x);
  const S = mesa(1, {}, L);
  for (const fie of [0.9, -0.9, 0]) { const r = []; for (let i = 0; i < 1500; i++) { for (const f of Object.keys(B)) S.M.inv[f] = { p: B[f] * 1.6, h: [B[f]], f: fie, n: [] }; tira(S); for (const [g] of GEMAS) r.push(S.M.inv[g].p / (B[g] * 1.6)); } const m = r.reduce((a, x) => a + x, 0) / r.length; assert.ok(Math.abs(m - 1) < 0.02, `fiebre ${fie}: ${m}`); if (fie > 0) assert.ok(r.filter((x) => x < 0.75).length > r.length * 0.05); if (fie < 0) assert.ok(r.some((x) => x > 1.25)); }
});
test('cada movimiento fuerte trae su motivo', () => {
  const S = mesa(1, {}, L); for (let i = 0; i < 150; i++) tira(S); for (const f of Object.keys(B)) { const q = S.M.inv[f]; assert.ok(q.n.length > 0 && q.n.length <= 5, f); assert.ok(q.n.every((x) => x.t && Number.isFinite(x.x))); assert.ok(q.f >= -1 && q.f <= 1); }
});
test('sorteo: solo el administrador, antes de tirar, y manda en los turnos', () => {
  const S = mesa(5, {}, L); S.no(1, { t: 'sorteo' }, /administrador/); assert.equal(S.ver(0).sorteo, 0); S.op(0, { t: 'sorteo' }); const v = S.ver(2); assert.equal(v.sorteo, 1); assert.equal(new Set(v.orden).size, 5); assert.equal(v.toca, v.orden[0]);
  const t = S.M.ev.lin.map((x) => Number(/sacó (\d+)/.exec(x.m)[1])); assert.deepEqual(t, [...t].sort((a, b) => b - a)); const i = S.M.pl.findIndex((p) => p.id === v.toca); S.crudo(i, { t: 'tirar' }); const d = S.p(i).dado.map(Math.abs); assert.equal(S.ver(0).toca, d[0] === d[1] ? v.orden[0] : v.orden[1]); S.no(0, { t: 'sorteo' }, /Ya empezaron/);
  const U = mesa(1, {}, L); U.no(0, { t: 'sorteo' }, /Faltan jugadores/);
});
