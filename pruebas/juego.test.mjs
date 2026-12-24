import test from 'node:test';
import assert from 'node:assert/strict';
import { atender } from '../src/api.mjs';
import { FISICAS } from '../public/poderes.mjs';
import { EDICIONES, CARTAS, aComun, deComun, dinero } from '../public/catalogo.mjs';

const nuevo = () => { const m = new Map(); return { m,
  leer: async (c) => (m.has(c) ? { M: structuredClone(m.get(c)), marca: m.get(c).v } : null),
  guardar: async (c, M, k) => { M.hasta = 0; if ((m.get(c)?.v ?? null) !== k) return false; m.set(c, structuredClone(M)); return true; } }; };
const T = [{ n: 'Súper', sim: 'M', ini: 1500, sal: 200 }, { n: 'Millones', sim: 'M', ini: 15e6, sal: 2e6 }, { n: 'Junior', sim: '$', ini: 20, sal: 2 }];
let k = 0;
const mesa = async (n = 3) => {
  const S = nuevo(), hs = FISICAS, J = [];
  const [, c] = await atender(S, { a: 'crear', tableros: T, n: 'J0', h: hs[0], pin: '1111' });
  J.push(c.tok);
  for (let i = 1; i < n; i++) J.push((await atender(S, { a: 'unir', code: c.code, n: 'J' + i, h: hs[i], pin: '1111' }))[1].tok);
  const op = (i, o, key = 'k' + k++) => atender(S, { a: 'op', code: c.code, tok: J[i], op: o, k: key });
  const M = () => S.m.get(c.code), ver = async (i) => (await atender(S, { a: 'ver', code: c.code, tok: J[i] }))[1];
  return { S, J, op, M, ver, code: c.code };
};

test('convierte entre denominaciones y de regreso', () => {
  assert.equal(deComun(T[1], aComun(T[0], 100)), 1e6);
  assert.equal(deComun(T[2], aComun(T[0], 75)), 1);
  assert.equal(dinero(T[1], aComun(T[0], 200)), '2 millones');
  assert.equal(dinero(T[1], aComun(T[0], 50)), '500 mil');
  for (const e of EDICIONES.filter((x) => x.ini)) for (const a of [1, 7, 60, 400]) {
    const x = (a * e.ini) / 1500; assert.ok(Math.abs(deComun(e, aComun(e, x)) - x) <= e.ini / 3e5 + 1e-9, e.id);
  }
});

test('transferencia entre tableros distintos: mismo valor, un comprobante para los dos', async () => {
  const { op, M, ver } = await mesa();
  await op(1, { t: 'salida', tab: 't1' });
  const [a, b] = M().pl.map((p) => p.bal);
  const [s, r] = await op(0, { t: 'pagar', a: M().pl[1].id, x: 100, por: 'Prueba' });
  assert.equal(s, 200);
  assert.equal(M().pl[0].bal, a - 10000); assert.equal(M().pl[1].bal, b + 10000);
  assert.equal((await ver(1)).tx[0].f, r.folio);
  assert.equal(dinero(T[1], (await ver(1)).tx[0].c), '1 millón');
  assert.ok(!(await ver(2)).tx.some((t) => t.f === r.folio));
});

test('nadie recibe saldos, propiedades, PIN ni llaves de otros', async () => {
  const { op, ver, M, J } = await mesa();
  await op(1, { t: 'comprar', n: 'Wakanda', price: 100, rent: 10, hc: 50 });
  const s = JSON.stringify(await ver(0));
  assert.ok(!s.includes(J[1]) && !s.includes(M().pl[1].pin) && !s.includes(M().pl[0].pin) && !s.includes('"bal":' + M().pl[1].bal));
  assert.equal((await ver(0)).props.length, 0); assert.equal((await ver(1)).props.length, 1);
});

test('doble toque no cobra dos veces y pagos simultáneos no se pierden', async () => {
  const { op, M } = await mesa();
  const z = M().pl[0].bal;
  await op(0, { t: 'salida', tab: 't0' }, 'igual'); await op(0, { t: 'salida', tab: 't0' }, 'igual');
  assert.equal(M().pl[0].bal, z + 20000);
  const total = M().pl.reduce((a, p) => a + p.bal, 0), id = M().pl[2].id, antes = M().pl[2].bal;
  const rs = []; for (const z of [[0, 1], [0, 1]]) rs.push(...await Promise.all(z.map((i) => op(i, { t: 'pagar', a: id, x: 10 }))));
  const bien = rs.filter((r) => r[0] === 200).length;
  assert.equal(bien, 4); assert.equal(M().pl[2].bal, antes + 4000);
  assert.equal(M().pl.reduce((a, p) => a + p.bal, 0), total);
});

test('renta con mitad y escudo, venta, saldo insuficiente y cantidades inválidas', async () => {
  const { op, M, ver } = await mesa();
  const [p0, p1] = M().pl.map((p) => p.id);
  await op(0, { t: 'comprar', n: 'Francia', price: 300, rent: 51, hc: 100 });
  assert.match((await op(1, { t: 'comprar', n: 'fráncia ', price: 300, rent: 5, hc: 1 }))[1].error, /ya es de J0/);
  const q = M().props[0].id;
  await op(0, { t: 'cobrar', a: p1, prop: q, x: 51 });
  const b = M().pl[1].bal;
  assert.equal((await op(2, { t: 'responder', id: M().req[0].id, ok: 1 }))[0], 400);
  assert.equal((await op(1, { t: 'responder', id: M().req[0].id, ok: 1, modo: 'iron' }))[0], 200);
  assert.equal(M().pl[1].bal, b - 2550); assert.equal(M().pl[1].pow, 0);
  await op(0, { t: 'cobrar', a: p1, prop: q, x: 51 });
  assert.equal((await op(1, { t: 'responder', id: M().req[0].id, ok: 1, modo: 'escudo' }))[0], 400);
  M().pl[1].held.push('b18');
  await op(1, { t: 'responder', id: M().req[0].id, ok: 1, modo: 'escudo' });
  assert.equal(M().pl[1].bal, b - 2550); assert.equal(M().req.length, 0);
  assert.match((await op(1, { t: 'corregir', id: q, rent: 1, hc: 1 }))[1].error, /administrador/);
  await op(0, { t: 'cobrar', a: p1, prop: q, x: 400, venta: 1 });
  await op(1, { t: 'responder', id: M().req[0].id, ok: 1 });
  assert.equal((await ver(1)).props[0].n, 'Francia');
  assert.equal((await op(0, { t: 'casa', id: q }))[0], 400);
  assert.match((await op(0, { t: 'pagar', a: p1, x: 1e6 }))[1].error, /Te faltan/);
  for (const x of [-5, 0, NaN, '10', null, Infinity]) assert.equal((await op(0, { t: 'pagar', a: p1, x }))[0], 400);
  assert.equal((await op(0, { t: 'constructor' }))[0], 400);
  assert.equal((await op(0, { t: 'pagar', a: p0, x: 5 }))[0], 400);
});

test('las 24 cartas se pueden jugar y ninguna se pierde', async () => {
  const { op, M } = await mesa();
  for (let i = 0; i < 80; i++) { if (!M().deck.length) break; assert.equal((await op(i % 3, { t: 'carta' }))[0], 200); assert.equal((await op(i % 3, { t: 'jugar', tab: 't1' }))[0], 200); }
  assert.equal(M().deck.length + M().pl.flatMap((p) => p.held).length, CARTAS.length);
});

test('regresar con PIN, bloqueo por intentos y final con fortunas', async () => {
  const { S, J, op, M, ver, code } = await mesa();
  const e = (pin) => atender(S, { a: 'unir', code, h: 'iron', n: 'x', pin });
  assert.equal((await e('1111'))[1].tok, J[1]);
  for (let i = 0; i < 5; i++) assert.equal((await e('9999'))[0], 400);
  assert.match((await e('1111'))[1].error, /Demasiados/);
  assert.equal((await op(1, { t: 'terminar' }))[0], 400);
  await op(2, { t: 'bancarrota' }); await op(0, { t: 'terminar' });
  assert.equal((await ver(1)).ranking.length, 3);
  assert.equal((await op(0, { t: 'carcel' }))[0], 400); assert.ok(M().fin);
});
