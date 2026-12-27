import test from 'node:test';
import assert from 'node:assert/strict';
import { mesa } from './mesa.mjs';
const L = [{ ed: 'm-clasico', n: 'Clásico', sim: 'M', ini: 1500, sal: 200 }];
// Tú 10, otro 20, otro 70: el caso que pidió el jugador.
const arma = (n = 3) => { const S = mesa(n, {}, L); S.M.pl.forEach((p) => { p.vuelta = 1; p.bal = 500000; }); S.op(0, { t: 'comprar', i: 5 }); const q = S.M.props[0]; q.s = { [S.p(0).id]: 10, [S.p(1).id]: 20, [S.p(2).id]: 70 }; q.o = S.p(2).id; S.M.pedidos = []; return { S, q: () => S.M.props.find((x) => x.id === q.id), id: q.id, v: () => S.ver(0).mercado.find((x) => x.id === q.id).v, total: () => S.M.pl.reduce((a, p) => a + p.bal, 0) }; };

test('pedir partes: le compras 10 % a cada uno, y cada quien contesta por su cuenta', () => {
  const { S, q, id, v, total } = arma(), t = total(), c = Math.ceil(v() / 10), b = S.p(0).bal, b1 = S.p(1).bal;
  S.op(0, { t: 'pideparte', id, mul: 100, l: { [S.p(1).id]: 10, [S.p(2).id]: 10 } });
  assert.equal(S.p(0).bal, b, 'nada se paga hasta que aceptan'); assert.equal(S.ver(0).pedidos.length, 2); assert.equal(S.ver(1).pedidos.length, 1); assert.equal(S.ver(2).pedidos.length, 1);
  S.op(1, { t: 'cierraparte', id: S.ver(1).pedidos[0].id, ok: 1 }); assert.deepEqual(q().s, { [S.p(0).id]: 20, [S.p(1).id]: 10, [S.p(2).id]: 70 }); assert.equal(S.p(0).bal, b - c); assert.equal(S.p(1).bal, b1 + c);
  S.op(2, { t: 'cierraparte', id: S.ver(2).pedidos[0].id }); assert.equal(q().s[S.p(2).id], 70); assert.equal(S.p(0).bal, b - c); assert.equal(S.M.pedidos.length, 0); assert.equal(total(), t);
});

test('pedir partes: si todos venden todo, te quedas con el 100 % y ya no es vaquita', () => {
  const { S, q, id, v, total } = arma(), t = total(), b = S.p(0).bal, x = v(); S.op(0, { t: 'pideparte', id, mul: 150, l: { [S.p(1).id]: 20, [S.p(2).id]: 70 } });
  for (const i of [2, 1]) S.op(i, { t: 'cierraparte', id: S.ver(i).pedidos[0].id, ok: 1 }); assert.equal(q().s, undefined); assert.equal(q().o, S.p(0).id); assert.equal(total(), t); assert.ok(Math.abs(b - S.p(0).bal - x * 0.9 * 1.5) <= 2);
});

test('pedir partes: también a quien la tiene completa, y el que tiene más manda', () => {
  const S = mesa(2, {}, L); S.M.pl.forEach((p) => { p.vuelta = 1; p.bal = 500000; }); S.op(0, { t: 'comprar', i: 5 }); const id = S.M.props[0].id; S.op(1, { t: 'pideparte', id, mul: 200, l: { [S.p(0).id]: 60 } }); S.op(0, { t: 'cierraparte', id: S.M.pedidos[0].id, ok: 1 });
  assert.deepEqual(S.M.props[0].s, { [S.p(0).id]: 40, [S.p(1).id]: 60 }); assert.equal(S.M.props[0].o, S.p(1).id);
});

test('pedir partes: no deja hacer trampas', () => {
  const { S, q, id } = arma(4), a = S.p(1).id, pide = (l, m = 100) => ({ t: 'pideparte', id, mul: m, l });
  S.no(0, pide({}), /a quién/); S.no(0, pide({ [a]: 30 }), /no tiene tanto/); S.no(0, pide({ [a]: 2.5 }), /de 1 a 100/); S.no(0, pide({ [a]: -10 }), /de 1 a 100/); S.no(0, pide({ [S.p(0).id]: 10 }), /rival/); S.no(0, pide({ [a]: 10 }, 1), /ofreces/); S.no(0, pide({ [a]: 10 }, 0), /ofreces/); S.no(0, pide({ [S.p(3).id]: 10 }), /no tiene tanto/); S.no(0, { ...pide({ [a]: 10 }), id: 'nada' }, /ya no existe/);
  S.op(0, pide({ [a]: 20 })); S.op(0, pide({ [a]: 10 })); assert.equal(S.M.pedidos.length, 1, 'la nueva cambia a la anterior'); const r = S.M.pedidos[0].id;
  S.no(2, { t: 'cierraparte', id: r, ok: 1 }, /no es para ti/); S.no(0, { t: 'cierraparte', id: r, ok: 1 }, /no es para ti/); S.p(0).bal = 0; S.no(1, { t: 'cierraparte', id: r, ok: 1 }, /ya no le alcanza/); assert.equal(q().s[a], 20);
  S.no(0, pide({ [a]: 10 }), /No te alcanza/); S.op(0, { t: 'cierraparte', id: r }); assert.equal(S.M.pedidos.length, 0);
});

test('pedir partes: si el dueño vende antes por otro lado, la propuesta se borra sola', () => {
  const { S, id } = arma(4), a = S.p(1).id; S.op(0, { t: 'pideparte', id, mul: 100, l: { [a]: 20 } }); S.op(3, { t: 'pideparte', id, mul: 125, l: { [a]: 10 } }); const z = S.ver(3).pedidos[0].id; S.op(1, { t: 'cierraparte', id: z, ok: 1 }); assert.equal(S.M.pedidos.length, 0);
});

test('pedir partes: una propuesta pendiente no impide salir por bancarrota', () => {
  for (const sale of [0, 1]) { const { S, id } = arma(4); S.op(0, { t: 'pideparte', id, mul: 100, l: { [S.p(1).id]: 20 } }); S.op(sale, { t: 'bancarrota' }); assert.equal(S.M.pedidos.length, 0); }
});

test('pedir partes: si la propiedad cambia de valor, la propuesta se borra', () => {
  const S = mesa(2, {}, L); S.M.pl.forEach((p) => { p.vuelta = 1; p.bal = 500000; }); S.op(0, { t: 'comprar', i: 5 }); const id = S.M.props[0].id; S.op(1, { t: 'pideparte', id, mul: 100, l: { [S.p(0).id]: 100 } }); assert.equal(S.M.pedidos.length, 1);
  S.op(0, { t: 'hipoteca', id }); assert.equal(S.M.pedidos.length, 0); const c = S.p(1).bal; S.op(1, { t: 'pideparte', id, mul: 100, l: { [S.p(0).id]: 100 } }); const r = S.M.pedidos[0]; S.op(0, { t: 'cierraparte', id: r.id, ok: 1 }); assert.equal(S.M.props[0].o, S.p(1).id); assert.ok(c - S.p(1).bal > r.c, 'al recibirla hipotecada se paga el traspaso');
});