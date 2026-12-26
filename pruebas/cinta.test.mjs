// Las animaciones grabadas: que estén completas y que el momento de explotar sea al azar.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { randomInt } from 'node:crypto';
import { abre, GRABADAS } from '../public/cinta.mjs'; import { VUELA, sorteaBum, tarda, LUNA } from '../public/juegos.mjs';
const lee = (n) => abre(new Uint8Array(readFileSync(new URL(`../public/ic/mov-${n}.webp`, import.meta.url))));
test('Cada apuesta que sube tiene su grabación completa', () => {
  assert.deepEqual([...GRABADAS].sort(), [...VUELA].sort());
  for (const k of VUELA) for (const [p, n] of [['a', 96], ['b', 96], ['c', 86], ['pum', 104]]) {
    const z = lee(`${k}-${p}`); assert.equal(z.l.length, n, k + p); assert.equal(z.W, 510); assert.equal(z.H, 344);
    const llaves = p === 'pum' ? [0, 20, 40, 60, 80] : Array.from({ length: Math.ceil(n / 12) }, (_, i) => i * 12);
    for (const i of llaves) { const q = z.l[i], d = q.b[1]; assert.equal(q.x + q.y, 0); assert.equal((d[14] | (d[15] << 8)) & 0x3fff, 510, `${k}-${p} ${i}`); assert.equal((d[16] | (d[17] << 8)) & 0x3fff, 344); }
  }
});
test('Un archivo dañado se rechaza', () => { assert.throws(() => abre(new Uint8Array(40))); });
test('El momento de explotar sale al azar cada vez', () => {
  const n = 40000, l = Array.from({ length: n }, () => Math.min(sorteaBum({ azar: (k) => randomInt(k) }), tarda(LUNA))).sort((a, b) => a - b), en = (q) => l[Math.floor(q * n)];
  assert.ok(en(0.25) > 2000 && en(0.25) < 3200, String(en(0.25))); assert.ok(en(0.5) > 6000 && en(0.5) < 7300, String(en(0.5))); assert.ok(en(0.75) > 12500 && en(0.75) < 14700, String(en(0.75)));
  // Se reparte por todo el camino: no hay un segundo favorito. Y te bajes cuando te bajes, a la larga da lo mismo.
  for (let z = 1; z < 22; z++) assert.ok(l.filter((b) => b >= z * 1000 && b < z * 1000 + 1000).length > n * 0.005, 'segundo ' + z);
  for (const m of [1.5, 2, 4, 8]) { const g = (l.filter((b) => b > tarda(m)).length / n) * m; assert.ok(g > 0.88 && g < 1.06, m + ' ' + g); }
});
