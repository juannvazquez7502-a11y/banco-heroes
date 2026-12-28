import test from 'node:test';
import assert from 'node:assert/strict';
import { atender } from '../src/api.mjs';
import { emote, emotes } from '../src/juego.mjs';
import { EMOTES, EMO_ESPERA, EMO_SALE } from '../public/emotes.mjs';
import { SONIDOS } from '../public/sonidos.mjs';
const nueva = async () => {
  const G = new Map(), al = { leer: async (c) => (G.has(c) ? { M: structuredClone(G.get(c)), marca: G.get(c).v } : null), guardar: async (c, M, m) => { if (m !== null && G.get(c)?.v !== m) return false; G.set(c, structuredClone(M)); return true; } };
  const pide = async (d) => (await atender(al, d)), a = (await pide({ a: 'crear', h: 'spider', n: 'Leo', pin: '1111', exp: {}, tableros: [{ ed: 'm-clasico', n: 'Clásico', sim: 'M', ini: 1500, sal: 200 }] }))[1], b = (await pide({ a: 'unir', code: a.code, h: 'panther', n: 'Mía', pin: '1111' }))[1];
  return { G, pide, a, b, code: a.code };
};
test('emotes: ocho, sin repetir, cada uno con dibujo y sonido', () => {
  assert.equal(EMOTES.length, 8); assert.equal(new Set(EMOTES.map((e) => e[0])).size, 8); for (const [k, n, s] of EMOTES) { assert.ok(n && s.length > 200, k); assert.ok(SONIDOS.includes('em-' + k), k); assert.ok(!/undefined|NaN/.test(s), k); }
});
test('emotes: llegan a los demás sin contar como jugada ni mover dinero', async () => {
  const { G, pide, a, b, code } = await nueva(), M = G.get(code), v = M.v, bal = M.pl.map((p) => p.bal), tx = M.tx.length; M.hasta = Date.now() + 60000;
  const V = (await pide({ a: 'ver', code, tok: b.tok }))[1]; assert.equal((await pide({ a: 'emote', code, tok: a.tok, k: 'risa' }))[0], 200);
  const r = (await pide({ a: 'ver', code, tok: b.tok, v: V.v }))[1]; assert.equal(r.igual, 1); assert.deepEqual(r.em.map((x) => [x.k, x.p]), [['risa', M.pl[0].id]]); assert.ok(r.em[0].en > 900 && r.em[0].en <= EMO_SALE); assert.ok(!('t' in r.em[0]) && !JSON.stringify(r.em).includes(a.tok));
  const N = G.get(code); assert.equal(N.v, v); assert.deepEqual(N.pl.map((p) => p.bal), bal); assert.equal(N.tx.length, tx);
});
test('emotes: hay que esperar un ratito y no se guardan de más', async () => {
  const { G, code, a, b } = await nueva(), M = G.get(code), t = 1e12; assert.equal(emote(M, a.tok, 'risa', t), 1); assert.equal(emote(M, a.tok, 'llora', t + 300), 0); assert.equal(emote(M, b.tok, 'llora', t + 300), 1); assert.equal(emote(M, a.tok, 'enojo', t + EMO_ESPERA), 1);
  assert.deepEqual(emotes(M, t + EMO_ESPERA).map((x) => x.k), ['llora', 'enojo']); assert.deepEqual(emotes(M, t + 20000), []); for (let i = 1; i < 60; i++) emote(M, i % 2 ? a.tok : b.tok, 'risa', t + i * 3000); assert.ok(M.em.length <= 2);
});
test('emotes: solo de quien está en la mesa y solo los que existen', async () => {
  const { pide, a, code } = await nueva(); assert.equal((await pide({ a: 'emote', code, tok: 'x', k: 'risa' }))[0], 400); for (const k of ['nada', '__proto__', undefined, { a: 1 }]) assert.equal((await pide({ a: 'emote', code, tok: a.tok, k }))[0], 400);
});
test('emotes: con señal dispareja el segundo también llega', async () => {
  const { G, code, a } = await nueva(), M = G.get(code), t = 1e12; assert.equal(emote(M, a.tok, 'risa', t), 1); assert.equal(emote(M, a.tok, 'llora', t + 1300), 1);
});
test('emotes: a todos les falta lo mismo para que salga, también a quien lo manda', async () => {
  const { G, code, a } = await nueva(), M = G.get(code), t = 1e12; emote(M, a.tok, 'risa', t); assert.equal(emotes(M, t)[0].en, EMO_SALE); assert.equal(emotes(M, t + 900)[0].en, EMO_SALE - 900); assert.ok(emotes(M, t + 2500)[0].en < 0);
});
