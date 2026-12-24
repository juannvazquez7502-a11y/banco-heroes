import test from 'node:test';
import assert from 'node:assert/strict';
import { atender } from '../src/api.mjs';
const nueva = async () => {
  const G = new Map(), al = { leer: async (c) => (G.has(c) ? { M: structuredClone(G.get(c)), marca: G.get(c).v } : null), guardar: async (c, M, m) => { if ((G.get(c)?.v ?? null) !== m) return false; G.set(c, structuredClone(M)); return true; }, borrar: async (c) => { G.delete(c); } };
  const pide = (d) => atender(al, d), crea = async () => (await pide({ a: 'crear', h: 'spider', n: 'Leo', pin: '1111', exp: {}, tableros: [{ ed: 'm-clasico', n: 'Clásico', sim: 'M', ini: 1500, sal: 200 }] }))[1], a = await crea(), b = (await pide({ a: 'unir', code: a.code, h: 'panther', n: 'Mía', pin: '1111' }))[1];
  return { G, pide, crea, a, b };
};
test('borrar: solo el administrador, y solo su mesa', async () => {
  const { G, pide, crea, a, b } = await nueva(), z = await crea();
  for (const tok of [b.tok, z.tok, 'x', undefined, null, { a: 1 }]) assert.equal((await pide({ a: 'borrar', code: a.code, tok }))[0], 400);
  assert.equal(G.size, 2); assert.deepEqual(await pide({ a: 'borrar', code: a.code, tok: a.tok }), [200, { ok: 1 }]); assert.deepEqual([...G.keys()], [z.code]);
});
test('borrar: después nadie puede ver ni jugar, y no revive', async () => {
  const { G, pide, a, b } = await nueva(); await pide({ a: 'borrar', code: a.code, tok: a.tok });
  for (const d of [{ a: 'ver', tok: b.tok }, { a: 'op', tok: b.tok, op: { t: 'tirar' }, k: '1' }, { a: 'emote', tok: b.tok, k: 'risa' }, { a: 'unir', h: 'panther', n: 'Mía', pin: '1111' }, { a: 'borrar', tok: a.tok }]) assert.equal((await pide({ ...d, code: a.code }))[0], 404);
  assert.equal(G.size, 0);
});
test('borrar: también sirve con la partida terminada', async () => {
  const { G, pide, a } = await nueva(); G.get(a.code).fin = 1; assert.equal((await pide({ a: 'borrar', code: a.code, tok: a.tok }))[0], 200); assert.equal(G.size, 0);
});
