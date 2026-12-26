// Solo se escogen fichas que vienen en las cajas, y todas tienen su imagen.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs';
import { atender } from '../src/api.mjs'; import { PODERES, FISICAS } from '../public/poderes.mjs';
const G = new Map(), al = { leer: async (c) => (G.has(c) ? { M: structuredClone(G.get(c)), marca: G.get(c).v } : null), guardar: async (c, M, m) => { if ((G.get(c)?.v ?? null) !== m) return false; G.set(c, structuredClone(M)); return true; }, borrar: async () => {}, leeFoto: async () => '', ponFoto: async () => {} }, T = [{ ed: 'm-super', n: 'Banco', sim: 'M', ini: 1500, sal: 200 }], pide = (d) => atender(al, d);
test('son 16: ocho de Marvel, cuatro del Monopoly Súper y cuatro aviones', () => {
  const n = (f) => FISICAS.filter((k) => PODERES[k].f === f).length; assert.deepEqual([n('V'), n('M'), n('T')], [8, 4, 4]); assert.equal(new Set(FISICAS.map((k) => PODERES[k].n)).size, 16); assert.equal(new Set(FISICAS.map((k) => PODERES[k].c)).size, 16);
  const l = readdirSync(new URL('../public/ic', import.meta.url)); for (const k of FISICAS) assert.ok(l.includes(`f-${k}.webp`), k); assert.ok(!l.includes('mascota.webp'));
  for (const f of ['app.mjs', 'manual.mjs', 'iconos.mjs']) assert.ok(!readFileSync(new URL('../public/' + f, import.meta.url), 'utf8').includes('mascota'), f);
});
test('nadie entra con una ficha que no viene en las cajas, pero quien ya la tenía puede volver', async () => {
  assert.equal((await pide({ a: 'crear', h: 'hulk', n: 'A', pin: '1111', tableros: T, exp: {} }))[0], 400); const [, a] = await pide({ a: 'crear', h: 'coche', n: 'A', pin: '1111', tableros: T, exp: {} }); assert.ok(a.tok);
  assert.notEqual((await pide({ a: 'unir', code: a.code, h: 'thor', n: 'B', pin: '1111' }))[0], 200); assert.equal((await pide({ a: 'unir', code: a.code, h: 'maleta', n: 'B', pin: '1111' }))[0], 200);
  const M = G.get(a.code); M.pl[1].h = 'thor'; const [, w] = await pide({ a: 'unir', code: a.code, h: 'thor', n: 'B', ll: 'b2'.repeat(12) }); assert.equal(w.espera, 1); assert.equal(w.tok, undefined);
});
test('ningún archivo de la página está mal escrito y las fotos llevan su crédito', async () => {
  const { readdirSync, readFileSync } = await import('node:fs'), { join } = await import('node:path'), D = join(import.meta.dirname, '../public');
  const { execFile } = await import('node:child_process'); await Promise.all(readdirSync(D).filter((x) => x.endsWith('.mjs')).map((x) => new Promise((ok, no) => execFile(process.execPath, ['--check', join(D, x)], (e) => (e ? no(new Error('mal escrito: ' + x)) : ok())))));
  const m = readFileSync(join(D, 'manual.mjs'), 'utf8'); for (const x of ['hechas por el autor con Gemini']) assert.ok(m.includes(x), x);
});