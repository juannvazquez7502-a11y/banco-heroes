// Los temas por tablero: cada caja cae en el suyo, se leen bien y no piden nada de fuera.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { temaDe, TEMAS, dibujos, adorno, tematiza, PREMIO, REVELA } from '../public/temas.mjs'; import { EDICIONES } from '../public/catalogo.mjs'; import { POR_TEMA } from '../public/sonidos.mjs';
const css = readFileSync(new URL('../public/temas.css', import.meta.url), 'utf8'), src = readFileSync(new URL('../public/temas.mjs', import.meta.url), 'utf8');
const luz = (c) => { const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }, dif = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test('cada caja del catálogo tiene su tema', () => {
  for (const e of EDICIONES) { const k = temaDe(e.id); assert.ok(k === '' || TEMAS[k], e.id); if (e.marca === 'Turista') assert.ok(k, e.id); }
  assert.deepEqual(['t-mex', 'm-super', 't-marvel3', 't-fm', 'm-clasico', 'otra', undefined].map(temaDe), ['mex', 'fut', 'com', 'via', '', '', '']);
});
test('las letras se leen de día y de noche en los cuatro temas', () => {
  for (const [k, t] of Object.entries(TEMAS)) { for (const c of [...t.barra, t.ac, t.acn]) assert.ok(dif(c, '#ffffff') >= 4.5, `${k} ${c} con blanco ${dif(c, '#ffffff').toFixed(2)}`); for (const [i, x] of [t.tx, t.txn].entries()) for (const f of [t.bg[i], t.card[i]]) assert.ok(dif(x, f) >= 4.5, `${k} ${x} en ${f}`); }
});
test('la hoja de estilos usa los mismos colores', () => { for (const [k, t] of Object.entries(TEMAS)) for (const c of [...t.barra, t.ac, t.acn, t.tx, t.txn, ...t.bg, ...t.card]) assert.ok(css.includes(c), `${k} ${c}`); });
test('todo está dibujado aquí: ninguna dirección de fuera ni imagen', () => {
  for (const x of [css, src, ...Object.values(dibujos()).map(decodeURIComponent), ...Object.keys(TEMAS).map((k) => adorno(k))]) assert.doesNotMatch(x.replaceAll('http://www.w3.org/2000/svg', ''), /https?:|\/\/[a-z]|@import|\.(png|webp|jpe?g)/i);
  for (const d of [...Object.values(dibujos()), ...Object.keys(TEMAS).map((k) => adorno(k))]) assert.doesNotMatch(d, /undefined|NaN/);
});
test('cada tema trae su premio, su llegada y sus sonidos', () => { for (const k of Object.keys(TEMAS)) { assert.equal(typeof PREMIO[k], 'function'); assert.equal(typeof REVELA[k], 'function'); assert.deepEqual(POR_TEMA[k], ['entra', 'sale', 'llega']); assert.ok(adorno(k).length > 20); } });
test('solo se anima lo que no pesa y nada detiene un toque', () => { for (const m of css.matchAll(/@keyframes [^{]+\{((?:[^{}]*\{[^}]*\})+)\}/g)) for (const p of m[1].matchAll(/([a-z-]+):/g)) assert.ok(['transform', 'opacity'].includes(p[1]), p[1]); assert.match(css, /#tfx,#tfx \*\{pointer-events:none\}/); assert.match(css, /prefers-reduced-motion:reduce/); });
test('sin pantalla de verdad no truena', () => { const d = globalThis.document; globalThis.document = { getElementById: () => null }; tematiza({ ed: 't-mex', tab: 't0', bal: 1, h: 'spider', code: 'A' }); tematiza(null); globalThis.document = d; });
