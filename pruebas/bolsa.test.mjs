// Bolsa con causas y sorteo de turnos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mesa } from './mesa.mjs';
import { FONDOS, GEMAS, PISO, TECHO, PULSO, LOTE } from '../public/economia.mjs'; import { reloj } from '../src/juego.mjs'; import { RUEDAS } from '../public/escrituras.mjs';
const corre = (S, n) => { const M = S.M; let t = M.rel?.t || Date.now(); M.rel ??= { t, n: 0 }; for (let i = 0; i < n; i++) reloj(M, (t += PULSO * 1000), 1); };
const L = [{ ed: 't-fm', n: 'x', sim: '$', ini: 1500, sal: 200 }], B = Object.fromEntries(FONDOS.filter((x) => x[4]).map((x) => [x[0], 100]).concat(GEMAS.map((x) => [x[0], x[2]])));
const tira = (S) => { Object.assign(S.p(0), { rul: [], jail: 0, sal: 0, carta: null, dob: 0, noches: 0 }); S.crudo(0, { t: 'tirar' }); };
test('comprar sube el precio, vender lo baja y la vuelta completa no deja ganancia', () => {
  const S = mesa(2), b = S.p(0).bal, p = S.M.inv.alma.p; S.op(0, { t: 'gema', f: 'alma', n: 1 }); assert.ok(S.M.inv.alma.p > p && S.M.inv.alma.f > 0); assert.equal(S.M.inv.alma.n[0].t, 'Alguien compró'); S.op(0, { t: 'gema', f: 'alma', n: 1, vende: 1 }); assert.ok(S.p(0).bal <= b); assert.ok(Math.abs(S.M.inv.alma.p - p) < 1);
  let c = S.p(0).bal; for (let i = 0; i < 5; i++) S.op(0, { t: 'invertir', f: 'hoteles', x: 300 }); S.op(0, { t: 'retirar', f: 'hoteles', k: 1 }); assert.ok(S.p(0).bal <= c, 'en partes tampoco conviene'); assert.ok(!JSON.stringify(S.ver(1).inv).includes('J0'));
});
test('comprar muchas gemas de una vez o de una en una cuesta igual, y revender no deja ganancia', () => {
  const A = mesa(1, {}, L), B2 = mesa(1, {}, L), b = A.p(0).bal; A.op(0, { t: 'gema', f: 'espacio', n: 4 }); for (let i = 0; i < 4; i++) B2.op(0, { t: 'gema', f: 'espacio', n: 1 }); assert.equal(A.p(0).inv.espacio.v, 4); assert.ok(Math.abs(A.p(0).bal - B2.p(0).bal) <= 400); assert.ok(Math.abs(A.M.inv.espacio.p - B2.M.inv.espacio.p) < 0.01);
  A.op(0, { t: 'gema', f: 'espacio', n: 3, vende: 1 }); A.op(0, { t: 'gema', f: 'espacio', n: 1, vende: 1 }); assert.ok(A.p(0).bal <= b); assert.equal(A.p(0).inv.espacio, undefined); A.no(0, { t: 'gema', f: 'alma', n: 0 }, /Elige/); A.no(0, { t: 'gema', f: 'alma', n: 99 }, /alcanza|faltan/); const p = A.M.inv.alma.p; A.no(0, { t: 'gema', f: 'alma', n: 1, p: p * 0.7 }, /cambiar mucho/); A.op(0, { t: 'gema', f: 'alma', n: 1, p: p * 0.95 });
});
test('la bolsa va con el reloj: tirar no la mueve y el tiempo sí', () => {
  const S = mesa(1, {}, L), a = JSON.stringify(S.M.inv); for (let i = 0; i < 10; i++) tira(S); const q = JSON.parse(a); for (const [g] of GEMAS) assert.equal(S.M.inv[g].p, q[g].p); corre(S, 1); assert.ok(GEMAS.every(([g]) => S.M.inv[g].p !== q[g].p));
});
test('seguir una racha no regala dinero, ni de subida ni de bajada; hay picos para los dos lados', () => {
  for (const m of ['sube', 'baja', 'calma']) { const S = mesa(1, {}, L), r = []; for (let i = 0; i < 6000; i++) { for (const f of Object.keys(B)) S.M.inv[f] = { p: B[f] * 1.5, h: [B[f]], f: 0, n: [], m, k: 9 }; corre(S, 1); for (const [g] of GEMAS) r.push(S.M.inv[g].p / (B[g] * 1.5)); } const x = r.reduce((a, z) => a + z, 0) / r.length; assert.ok(Math.abs(x - 1) < 0.006, m + ' ' + x); if (m === 'sube') assert.ok(r.filter((z) => z < 0.8).length > 200); if (m === 'baja') assert.ok(r.filter((z) => z > 1.2).length > 200); }
});
test('sube, se mantiene y baja, dentro de sus límites y con motivo; la gema siempre cuesta más que el boleto', () => {
  const S = mesa(1, {}, L), v = new Set(); let baja = 0, alza = 0; for (let i = 0; i < 4000; i++) { corre(S, 1); for (const f of Object.keys(B)) { const q = S.M.inv[f]; v.add(q.m); assert.ok(q.p >= B[f] * PISO - 1e-9 && q.p <= B[f] * TECHO + 1e-9 && q.h.length <= 60 && q.n.length <= 5); if (q.p < B[f] * 0.75) baja++; if (q.p > B[f] * 1.3) alza++; } } assert.equal(v.size, 3); assert.ok(baja > 1000 && alza > 1000); assert.ok(GEMAS.every((g) => g[2] * PISO > LOTE)); assert.ok(S.M.inv.alma.n.every((x) => x.t && Number.isFinite(x.x)));
});
test('dados y ruletas: las mismas probabilidades en la primera vuelta y al final', () => {
  for (const vuelta of [0, 9]) { const S = mesa(1, {}, [{ ed: 't-marvel3', n: 'x', sim: '$', ini: 1500, sal: 200 }]), c = {}; let rojos = 0, n = 0; for (let i = 0; i < 3000; i++) { S.M.pl[0].vuelta = vuelta; S.M.pl[0].inv = {}; S.M.pl[0].bal = 1e6; S.M.pl[0].div = null; tira(S); for (const d of S.p(0).dado) { n++; c[Math.abs(d)] = (c[Math.abs(d)] || 0) + 1; if (d < 0) rojos++; } } assert.ok(Math.abs(rojos / n - 0.25) < 0.03, vuelta + ' ' + rojos / n); for (let k = 1; k < 7; k++) assert.ok(Math.abs(c[k] / n - 1 / 6) < 0.025, k + ' ' + c[k] / n); }
  const S = mesa(1), w = JSON.stringify(S.ver(0).ruedas); for (let i = 0; i < 200; i++) { Object.assign(S.p(0), { lot: 0, bal: 1e8, div: null, obra: 0, gratis: 0 }); S.op(0, { t: 'loteria' }); } assert.equal(JSON.stringify(S.ver(0).ruedas), w); assert.equal(RUEDAS.loteria.s.reduce((a, x) => a + x[4], 0), 100);
});
test('sorteo: solo el administrador, antes de tirar, y manda en los turnos', () => {
  const S = mesa(5, {}, L); S.no(1, { t: 'sorteo' }, /administrador/); assert.equal(S.ver(0).sorteo, 0); S.op(0, { t: 'sorteo' }); const v = S.ver(2); assert.equal(v.sorteo, 1); assert.equal(new Set(v.orden).size, 5); assert.equal(v.toca, v.orden[0]);
  const t = S.M.ev.lin.map((x) => Number(/sacó (\d+)/.exec(x.m)[1])); assert.deepEqual(t, [...t].sort((a, b) => b - a)); const i = S.M.pl.findIndex((p) => p.id === v.toca); S.crudo(i, { t: 'tirar' }); const d = S.p(i).dado.map(Math.abs); assert.equal(S.ver(0).toca, d[0] === d[1] ? v.orden[0] : v.orden[1]); S.no(0, { t: 'sorteo' }, /Ya empezaron/);
  const U = mesa(1, {}, L); U.no(0, { t: 'sorteo' }, /Faltan jugadores/);
});
