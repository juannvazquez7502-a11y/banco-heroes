// Mercado de divisas, pagar con cualquier dinero y casas sin límite.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mesa } from './mesa.mjs';
import { reloj, precios, renta } from '../src/juego.mjs';
import { aComun, deComun, dinero } from '../public/catalogo.mjs';
import { FX, CUOTA } from '../public/economia.mjs';

const T = [{ ed: 't-mex', n: 'Mexicano', sim: '$', ini: 150000, sal: 20000 }, { ed: 'm-super', n: 'Súper', sim: 'M', ini: 1500, sal: 200 }, { ed: 't-marvel3', n: 'Marvel', sim: 'C', ini: 1500, sal: 200 }];
const nueva = (n = 3) => { const S = mesa(n, { eq: 1 }, T); S.M.tiro = { p: S.p(0).id, n: 1, d: 0 }; return S; };
const suma = (p) => Object.values(p.div).reduce((a, b) => a + b, 0);
const corre = (S, n) => { let t = S.M.rel?.t ?? Date.now(); reloj(S.M, t); for (let i = 0; i < n; i++) { t += 10000; if (S.M.sorp) S.M.sorp.t = t + 1e9; reloj(S.M, t); } };

test('las monedas suben y bajan solas, con límites, y el total siempre es la suma', () => {
  const S = nueva(), un = S.p(0).div.t0; let cambio = 0, min = 9, max = 0;
  for (let k = 0; k < 40; k++) { corre(S, 10); for (const t of S.M.tab) { cambio += t.fx !== 1; min = Math.min(min, t.fx); max = Math.max(max, t.fx); assert.ok(t.fx >= FX.piso && t.fx <= FX.techo); } for (const p of S.M.pl) { assert.equal(suma(p), p.bal); assert.ok(Object.values(p.div).every((x) => Number.isInteger(x) && x > 0)); } }
  assert.ok(cambio > 100 && max > 1.03 && min < 0.97, [min, max].join()); assert.ok(S.M.fx.t0.h.length <= 60);
  const p = S.p(0), [a, b, c] = p.fa.t0; assert.equal(c, p.div.t0); assert.equal(Math.round(deComun({ ...S.M.tab[0], fx: 1 }, a / b)), Math.round(deComun({ ...S.M.tab[0], fx: 1 }, un)), 'los billetes que tienes no cambian');
});

test('a la larga ninguna moneda se va a un lado: en promedio vale lo de siempre', () => {
  let s = 0, n = 0; for (let k = 0; k < 12; k++) { const S = nueva(2); corre(S, 1500); for (const t of S.M.tab) for (const x of S.M.fx[t.id].h) { s += x; n++; } } assert.ok(Math.abs(s / n - 1) < 0.12, String(s / n));
});

test('no se mueve antes del primer tiro, ni con un solo tablero, ni durante una subasta', () => {
  const S = mesa(2, { eq: 1 }, T); corre(S, 20); assert.ok(S.M.tab.every((t) => !t.fx));
  const U = mesa(2, { eq: 1 }, [T[0]]); U.M.tiro = { p: U.p(0).id, n: 1, d: 0 }; corre(U, 20); assert.ok(!U.M.tab[0].fx);
  const W = nueva(); corre(W, 3); const f = W.M.tab.map((t) => t.fx); W.M.sub = { id: 'u1', b: 't0', i: 3, c: 0, p: '', fin: Date.now() + 1e9, paso: 1, min: 1, n: 'x' }; corre(W, 5); assert.deepEqual(W.M.tab.map((t) => t.fx), f);
});

test('un precio se queda igual en su moneda; con otra moneda cuesta según el valor de hoy', () => {
  const S = nueva(), t = S.M.tab[0]; t.fx = 1.25; S.M.tab[1].fx = 0.8; assert.equal(dinero(t, aComun(t, 12000)), dinero({ ...t, fx: 1 }, aComun({ ...t, fx: 1 }, 12000)));
  assert.equal(Math.round(deComun(S.M.tab[1], aComun(t, 12000))), Math.round(((120 * 1.25) / 0.8 / (t.pod || 1)) * (S.M.tab[1].pod || 1)));
});

test('se paga con la moneda que escoges; si no alcanza, junta de las demás', () => {
  const S = nueva(); S.p(0).tab = 't0'; const antes = { ...S.p(0).div }, c = aComun(S.M.tab[0], S.M.tab[0].cat[0].price);
  S.op(0, { t: 'comprar', i: 0, con: 't1' }); const d = S.p(0).div; assert.equal(d.t0, antes.t0); assert.equal(d.t2, antes.t2); assert.equal(d.t1, antes.t1 - c + 0 || d.t1); assert.ok(d.t1 < antes.t1); assert.equal(suma(S.p(0)), S.p(0).bal);
  S.op(0, { t: 'gema', f: 'espacio', n: 1, con: 't2' }); assert.equal(S.p(0).div.t2, antes.t2 - 25000);
  S.p(0).div = { t0: 5000, t1: 90000 }; S.p(0).bal = 95000; S.op(0, { t: 'gema', f: 'mente', n: 1, con: 't0' }); assert.ok(!S.p(0).div.t0); assert.equal(suma(S.p(0)), S.p(0).bal); assert.equal(S.M.tx[0].uso.length, 2);
  S.no(0, { t: 'loteria', con: 'int' }, /no existe/); S.no(0, { t: 'loteria', con: '__proto__' }, /no existe/); assert.ok(!S.M.ev || !('con' in S.M.ev) && !('yo' in S.M.ev));
});

test('cambiar cuesta 2 % y respeta el valor de hoy: ir y venir siempre pierde', () => {
  const S = nueva(); S.M.tab[0].fx = 1.3; S.M.tab[1].fx = 0.7; S.p(0).div = { t0: 100000 }; S.p(0).bal = 100000; S.op(0, { t: 'cambiar', de: 't0', a: 't1', todo: 1 }); assert.deepEqual(S.p(0).div, { t1: 98000 }); S.op(0, { t: 'cambiar', de: 't1', a: 't0', todo: 1 }); assert.deepEqual(S.p(0).div, { t0: 96040 }); assert.equal(S.p(0).bal, 96040); assert.equal(CUOTA, 2);
  S.p(0).div = { t0: 1 }; S.p(0).bal = 1; S.no(0, { t: 'cambiar', de: 't0', a: 't1', todo: 1 }, /muy poco/);
});

test('una renta pendiente no cambia en su moneda, y una propuesta sigue viva aunque cambie el valor', () => {
  const S = nueva(), t = S.M.tab[0]; S.p(1).tab = 't0'; S.op(1, { t: 'comprar', i: 0 }); const q = S.M.props[0], c = Math.round(aComun(t, renta(S.M, q))); S.M.req.push({ id: 'r9', de: S.p(1).id, a: S.p(0).id, c, por: 'Renta', prop: q.id, venta: 0, auto: 1, t: 0 }); const local = Math.round(deComun(t, c));
  S.op(2, { t: 'pideparte', id: q.id, l: { [S.p(1).id]: 20 }, mul: 150 }); assert.equal(S.M.pedidos.length, 1); const pc = deComun(t, S.M.pedidos[0].c);
  corre(S, 200); const z = S.M.tab[0]; assert.notEqual(z.fx, 1); assert.ok(Math.abs(deComun(z, S.M.req.find((r) => r.id === 'r9').c) - local) <= 2); assert.ok(Math.abs(deComun(z, S.M.pedidos[0].c) - pc) <= 2);
  S.op(2, { t: 'cerrar' }); assert.equal(S.M.pedidos.length, 1); S.op(1, { t: 'cierraparte', id: S.M.pedidos[0].id, ok: 1 }); assert.equal(S.M.props[0].s[S.p(2).id], 20);
});

test('el dinero internacional de mesas viejas se pasa a la tarjeta de tu tablero', () => {
  const S = nueva(), p = S.p(0); p.div = { t0: 1000, int: 5000 }; p.bal = 6000; S.op(1, { t: 'cerrar' }); assert.deepEqual(S.p(0).div, { [p.tab]: 6000 });
});

test('el comprobante guarda el valor de ese momento y cada pulso baja los precios nuevos', () => {
  const S = nueva(); S.M.tab[0].fx = 1.2; S.op(0, { t: 'pagar', a: S.p(1).id, x: 1000, tab: 't0' }); assert.equal(S.M.tx[0].r.t0, 1.2); assert.equal(S.M.tx[0].c, aComun(S.M.tab[0], 1000)); S.M.tab[0].fx = 0.9; assert.equal(S.ver(0).tx[0].r.t0, 1.2);
  corre(S, 2); const r = precios(S.M, S.p(0).tok); assert.equal(r.yo.bal, S.p(0).bal); assert.equal(r.fx.t0.h.at(-1), S.M.tab[0].fx); assert.ok(!JSON.stringify(r).includes(S.p(1).tok)); assert.ok(!JSON.stringify(r).includes('"pin"'));
});

test('casas y hoteles nunca se acaban', () => {
  const S = mesa(2, {}, [{ ed: 'm-clasico', n: 'S', sim: 'M', ini: 1500, sal: 200 }]); S.p(0).bal = 9e7; S.M.tab[0].cat.forEach((e, i) => { if (e.k === 'c') S.M.props.push({ ...structuredClone(e), id: 'z' + i, b: 't0', i, o: S.p(0).id, h: 0, mort: 0, hm: e.hm ?? 5 }); });
  for (let k = 0; k < 5; k++) for (const col of new Set(S.M.props.map((q) => q.col))) S.op(0, { t: 'casas', b: 't0', col }); assert.ok(S.M.props.length > 12 && S.M.props.every((q) => q.h === 5), 'más de 12 hoteles'); assert.ok(!('reserva' in S.ver(0)));
});
