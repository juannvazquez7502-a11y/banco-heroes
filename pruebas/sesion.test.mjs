// Entrar sin clave, volver con permiso, tarjetas al azar por nivel y con qué se pagó.
import test from 'node:test';
import assert from 'node:assert/strict';
import { atender } from '../src/api.mjs';
import { BANCOS, bancosDe, plasticoDe, PLASTICOS } from '../public/negocios.mjs';

const T = [{ ed: 'm-super', n: 'Banco', sim: 'M', ini: 1500, sal: 200 }], HS = ['spider', 'iron', 'panther', 'coche', 'dedal', 'maleta'];
let q = 0;
const mesa = async (n = 3) => {
  const m = new Map(), S = { leer: async (c) => (m.has(c) ? { M: structuredClone(m.get(c)), marca: m.get(c).v } : null), guardar: async (c, M, k) => { if ((m.get(c)?.v ?? null) !== k) return false; m.set(c, structuredClone(M)); return true; } };
  const [s, c] = await atender(S, { a: 'crear', tableros: T, n: 'J0', h: HS[0], exp: { eq: 1, neg: { cre: 1, emp: 1 } } }); assert.equal(s, 200, c.error);
  const J = [c.tok]; for (let i = 1; i < n; i++) { const [z, r] = await atender(S, { a: 'unir', code: c.code, n: 'J' + i, h: HS[i] }); assert.equal(z, 200, r.error); J.push(r.tok); }
  const pide = (d) => atender(S, { code: c.code, ...d }), M = () => m.get(c.code), cambia = (f) => { const x = structuredClone(M()); f(x); x.v++; m.set(c.code, x); };
  const op = async (i, o) => { cambia((x) => { x.hasta = 0; x.ev = null; x.tiro = { p: x.pl[i].id, n: 3, d: 0 }; }); return pide({ a: 'op', tok: J[i], op: o, k: 'q' + q++ }); };
  return { J, pide, M, cambia, op, ver: async (i) => (await pide({ a: 'ver', tok: J[i] }))[1] };
};
const LL = 'a1'.repeat(12), LX = 'b2'.repeat(12);

test('volver desde otro celular: solo con permiso, y solo para quien lo pidió', async () => {
  const { J, pide, ver } = await mesa();
  assert.equal((await pide({ a: 'unir', h: 'iron', n: 'x', pin: '1111' }))[0], 400);
  const [s, r] = await pide({ a: 'unir', h: 'iron', n: 'x', ll: LL }); assert.equal(s, 200); assert.equal(r.espera, 1); assert.equal(r.tok, undefined);
  assert.deepEqual((await pide({ a: 'vuelvo', ll: LL }))[1], { espera: 1 });
  assert.equal((await ver(0)).vuelve.length, 1); assert.equal((await ver(1)).vuelve.length, 1); assert.equal((await ver(2)).vuelve.length, 0);
  const i = (await ver(0)).vuelve[0].i; assert.ok(!JSON.stringify(await ver(0)).includes(LL));
  assert.equal((await pide({ a: 'deja', tok: J[2], i, si: 1 }))[0], 400); assert.equal((await pide({ a: 'deja', tok: 'no', i, si: 1 }))[0], 400);
  assert.equal((await pide({ a: 'deja', tok: J[0], i, si: 1 }))[0], 200);
  assert.equal((await pide({ a: 'vuelvo', ll: LL }))[1].tok, J[1]); assert.equal((await pide({ a: 'vuelvo', ll: LX }))[0], 400); assert.equal((await pide({ a: 'vuelvo' }))[0], 400);
  assert.equal((await ver(0)).vuelve.length, 0);
});

test('si dicen que no, no entra; y otra petición no hereda el permiso', async () => {
  const { J, pide, ver, cambia } = await mesa();
  await pide({ a: 'unir', h: 'iron', ll: LL }); const i = (await ver(0)).vuelve[0].i; assert.equal((await pide({ a: 'unir', h: 'iron', ll: LX }))[0], 400); cambia((M) => { M.vuelve[0].t -= 20000; }); await pide({ a: 'unir', h: 'iron', ll: LX });
  assert.equal((await pide({ a: 'deja', tok: J[0], i, si: 1 }))[0], 400); assert.equal((await pide({ a: 'vuelvo', ll: LX }))[1].tok, undefined);
  await pide({ a: 'deja', tok: J[0], i: (await ver(0)).vuelve[0].i, si: 0 }); assert.match((await pide({ a: 'vuelvo', ll: LX }))[1].error, /dijeron que no/);
  assert.match((await pide({ a: 'unir', h: 'iron', ll: LL }))[1].error, /Espera un minuto/);
});

test('si vuelve el administrador, lo dejan pasar dos personas; el permiso caduca', async () => {
  const { J, pide, ver, cambia } = await mesa();
  await pide({ a: 'unir', h: 'spider', ll: LL }); const [x] = (await ver(2)).vuelve; assert.ok(x);
  assert.equal(x.dos, 1); assert.equal((await pide({ a: 'deja', tok: J[2], i: x.i, si: 1 }))[1].falta, 1); await pide({ a: 'deja', tok: J[2], i: x.i, si: 1 }); assert.deepEqual((await pide({ a: 'vuelvo', ll: LL }))[1], { espera: 1 }); assert.equal((await ver(2)).vuelve.length, 0);
  assert.equal((await pide({ a: 'deja', tok: J[1], i: x.i, si: 1 }))[1].falta, 0); assert.equal((await pide({ a: 'vuelvo', ll: LL }))[1].tok, J[0]);
  cambia((M) => { M.vuelve[0].t -= 11 * 60000; }); assert.equal((await pide({ a: 'vuelvo', ll: LL }))[0], 400);
});

test('cada quien recibe una tarjeta de su nivel, al azar y sin repetir mientras haya', async () => {
  for (const [k] of PLASTICOS) assert.equal(bancosDe(k).length, 3); const vio = new Set();
  for (let i = 0; i < 40; i++) { const { M } = await mesa(4), t = M().pl.map((p) => p.ne.tj); for (const x of t) assert.equal(BANCOS[x][1], 'verde'); assert.equal(new Set(t.slice(0, 3)).size, 3); vio.add(t[0]); }
  assert.equal(vio.size, 3);
});

test('la compra dice con qué se pagó: tarjeta, meses o dinero', async () => {
  const { op, M, cambia } = await mesa(); cambia((m) => { m.pl.forEach((p, k) => Object.assign(p, { usa: 1, vuelta: 3, hecho: 0, pos: m.tab[0].cas.indexOf(k ? k - 1 : 5) })); });
  const lin = () => M().ev.lin.find((x) => x.k === 'compra');
  let r = await op(1, { t: 'comprar', i: 0, tc: 1 }); assert.equal(r[0], 200, r[1].error); assert.deepEqual(lin().pg, { b: M().pl[1].ne.tj, m: 1 }); assert.equal(M().pl[1].ne.hs[0].q[2], M().pl[1].ne.tj);
  r = await op(2, { t: 'comprar', i: 1 }); assert.equal(r[0], 200, r[1].error); assert.deepEqual(lin().pg, { l: [M().tab[0].id] });
  assert.ok(!('pg' in M().ev) && !('tj' in M().ev));
});

test('al cambiar de nivel toca otra tarjeta, y se avisa', async () => {
  const { M, cambia } = await mesa(); const { motorNegocios } = await import('../src/negocios.mjs'); assert.ok(motorNegocios);
  cambia((m) => { m.pl[1].ne.s = 95; m.pl[1].ne.tj = ''; }); const { sana } = await import('../src/juego.mjs').then((x) => ({ sana: x.ver })); const m = M(); sana(m, m.pl[1].tok);
  assert.equal(BANCOS[m.pl[1].ne.tj][1], plasticoDe(95)[0]);
});

test('quien ya quebró también puede volver, aunque sea el administrador', async () => {
  for (const k of [1, 0]) { const { J, pide, ver, cambia } = await mesa(); cambia((M) => { M.pl[k].out = 1; }); await pide({ a: 'unir', h: HS[k], ll: LL });
    for (const j of k ? [0] : [1, 2]) assert.equal((await pide({ a: 'deja', tok: J[j], i: (await ver(j)).vuelve[0].i, si: 1 }))[0], 200); assert.equal((await pide({ a: 'vuelvo', ll: LL }))[1].tok, J[k]); }
});

test('si se corta el internet al entrar, el mismo celular recupera su lugar; otro no', async () => {
  const { pide, ver } = await mesa(); const [, a] = await pide({ a: 'unir', h: 'coche', n: 'N', ll: LL }); assert.ok(a.tok);
  assert.equal((await pide({ a: 'unir', h: 'coche', n: 'N', ll: LL }))[1].tok, a.tok); assert.equal((await pide({ a: 'unir', h: 'coche', n: 'N', ll: LX }))[1].tok, undefined); assert.ok(!JSON.stringify(await ver(0)).includes('entro'));
  const b = (await pide({ a: 'unir', h: 'iron', ll: LL }))[1]; assert.deepEqual((await pide({ a: 'unir', h: 'iron', ll: LL }))[1], b); assert.equal((await ver(0)).vuelve.find((x) => x.n === b.n)?.n, b.n);
});

test('abrir una empresa dice con qué se pagó', async () => {
  const { op, M } = await mesa(); const r = await op(1, { t: 'empresa', q: 'abre', m: 'bimbo', c: 20 }); if (r[0] !== 200) return assert.fail(r[1].error);
  assert.deepEqual(M().ev.lin.find((x) => x.k === 'compra').pg, { l: [M().tab[0].id] });
});
test('el lugar del administrador: no cuenta quien recién entró, y nadie se queda atorado', async () => {
  { const { J, pide, ver, cambia } = await mesa(); cambia((M) => { M.pl.forEach((p) => { p.ent -= 60 * 60000; }); });
    const [, x] = await pide({ a: 'unir', h: 'coche', n: 'Falso', ll: LX }); await pide({ a: 'unir', h: 'spider', ll: LL }); assert.equal((await pide({ a: 'ver', tok: x.tok }))[1].vuelve.length, 0);
    const i = (await ver(2)).vuelve[0].i; assert.equal((await pide({ a: 'deja', tok: x.tok, i, si: 1 }))[0], 400); assert.equal((await pide({ a: 'deja', tok: J[2], i, si: 1 }))[1].falta, 1); assert.deepEqual((await pide({ a: 'vuelvo', ll: LL }))[1], { espera: 1 });
    cambia((M) => { M.vuelve[0].ts -= 61000; }); assert.equal((await pide({ a: 'vuelvo', ll: LL }))[1].tok, J[0]); }
  { const { J, pide, ver } = await mesa(); await pide({ a: 'unir', h: 'iron', ll: LX }); await pide({ a: 'unir', h: 'spider', ll: LL }); const i = (await ver(2)).vuelve[0].i; assert.equal((await pide({ a: 'deja', tok: J[2], i, si: 1 }))[1].falta, 0); assert.equal((await pide({ a: 'vuelvo', ll: LL }))[1].tok, J[0]); }
});