import test from 'node:test';
import assert from 'node:assert/strict';
import { PODERES } from '../public/poderes.mjs';
import { BASE, ALTO, TRAMO, color, curva, forma, mascara, noche } from '../public/olas.mjs';
const H = Object.keys(PODERES), luz = (c) => { const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
test('olas: cada héroe tiene las suyas', () => { assert.equal(new Set(H.map((h) => JSON.stringify(forma(h)))).size, H.length); assert.equal(new Set(H.map((h) => color(h) + mascara(h))).size, H.length); });
test('olas: las letras blancas se leen sobre el color de cualquier héroe', () => { for (const c of [BASE, ...H.map(color)]) { assert.match(c, /^#[0-9a-f]{6}$/i); assert.ok(1.05 / (luz(c) + 0.05) >= 4.5, c); } });
test('olas: se repiten sin cortes y no se salen', () => { for (const h of [undefined, ...H]) { const c = curva(h); assert.equal(c[0][1], c.at(-1)[1]); assert.deepEqual([c[0][0], c.at(-1)[0]], [0, TRAMO]); for (const [, y] of c) assert.ok(y >= 0 && y <= ALTO, `${h} ${y}`); } });
test('olas: de noche el color se distingue del fondo y las letras blancas se leen', () => { for (const h of [undefined, ...H]) { const l = luz(noche(h)); assert.ok(1.05 / (l + 0.05) >= 4.5, h + noche(h)); assert.ok((l + 0.05) / (luz('#1b1c26') + 0.05) >= 2.5, h + noche(h)); } });
