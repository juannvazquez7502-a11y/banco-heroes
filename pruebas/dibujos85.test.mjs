// Basta con que un celular de la mesa tenga los dibujos: el banco los pone para todos.
import test from 'node:test'; import assert from 'node:assert/strict'; import { atender } from '../src/api.mjs';
const k = 'abcdefghij0123456789abcd', J = (x) => 'data:image/jpeg;base64,' + x, pack = { caja: 't-marvel3', fotos: { 0: J('AAAA'), 1: J('BBBB'), 99: J('CCCC'), 2: 'javascript:x' } };
const arma = async (eds = ['m-super', 't-marvel3']) => { const G = new Map(), F = new Map(), al = { leer: async (c) => (G.has(c) ? { M: structuredClone(G.get(c)), marca: G.get(c).v } : null), guardar: async (c, M, m) => { if ((G.get(c)?.v ?? null) !== m) return false; G.set(c, structuredClone(M)); return true; }, leeFoto: async (c) => F.get(c) || '', ponFoto: async (c, x) => { F.set(c, x); }, leePaquete: async (q) => (q === k ? pack : null) }; const api = (d) => atender(al, d);
  const a = (await api({ a: 'crear', h: 'spider', n: 'Leo', exp: { eq: 1 }, tableros: eds.map((ed) => ({ ed, n: ed, sim: 'M', ini: 1500, sal: 200 })) }))[1], b = (await api({ a: 'unir', code: a.code, h: 'coche', n: 'Mia' }))[1]; return { api, a, b, F, M: () => G.get(a.code) }; };
test('quien no creó la mesa también pone los dibujos, y todos los ven', async () => {
  const S = await arma(), r = await S.api({ a: 'dibujos', code: S.a.code, tok: S.b.tok, k }); assert.equal(r[0], 200); assert.deepEqual(Object.keys(r[1].vista.fotos), ['t1_0', 't1_1']); assert.equal(S.F.size, 2);
  const v = (await S.api({ a: 'ver', code: S.a.code, tok: S.a.tok }))[1]; assert.deepEqual(v.dib, { k, c: 't-marvel3' }); assert.equal((await S.api({ a: 'foto', code: S.a.code, tok: S.a.tok, id: 't1_0' }))[1].img, J('AAAA'));
});
test('no cambia una foto que ya puso el administrador ni se repite', async () => {
  const S = await arma(); await S.api({ a: 'foto', code: S.a.code, tok: S.a.tok, id: 't1_0', img: J('ZZZZ') }); await S.api({ a: 'dibujos', code: S.a.code, tok: S.b.tok, k }); assert.equal((await S.api({ a: 'foto', code: S.a.code, tok: S.b.tok, id: 't1_0' }))[1].img, J('ZZZZ')); const v = S.M().v; await S.api({ a: 'dibujos', code: S.a.code, tok: S.b.tok, k }); assert.equal(S.M().v, v);
});
test('sin clave buena, sin estar en la mesa o sin ese juego, no hace nada', async () => {
  const S = await arma(); for (const d of [{ tok: S.b.tok, k: 'x' }, { tok: S.b.tok, k: k.replace('a', 'b') }, { tok: 'otro', k }, { k }]) assert.ok((await S.api({ a: 'dibujos', code: S.a.code, ...d }))[0] >= 400); assert.deepEqual(S.M().fotos, {}); assert.equal(S.M().dib, undefined); const Z = await arma(['m-super']); assert.equal((await Z.api({ a: 'dibujos', code: Z.a.code, tok: Z.b.tok, k }))[0], 200); assert.deepEqual(Z.M().fotos, {}); assert.deepEqual(Z.M().dib, { k, c: 't-marvel3' }, 'sin esa caja solo guarda la clave, para los personajes a color');
});
