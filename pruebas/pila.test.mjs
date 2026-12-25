// Que ningún adorno se quede moviéndose sin descanso.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const lee = (n) => readFileSync(new URL(`../public/${n}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
test('los adornos que no terminan obedecen a --brisa', () => {
  const todo = lee('sorteo.css'), libres = /^\.em-c |toque3|btn4|nav button(?!.*\.bov::before)|\.portal|\.conf6/; let n = 0;
  for (const c of ['banco', 'estilo', 'estilos', 'temas', 'fondos', 'tarjetas', 'negocios', 'sorteo']) for (const m of lee(c + '.css').matchAll(/([^{}]+)\{([^{}]*animation:[^{}]*\binfinite\b[^{}]*)\}/g)) { const s = m[1].trim(); if (libres.test(s) || s.includes(',')) continue; n++; assert.ok(todo.includes(`\n${s}{animation-play-state:var(--brisa)!important}`), c + ': ' + s); }
  assert.ok(n > 30); assert.match(todo, /:root\.calma,\.debajo :is\(#app,#nav,#olas\),\.tb:not\(\.aqui\)\{--brisa:paused\}/);
});
test('se puede cargar sin pantalla', async () => { const b = await import('../public/brisa.mjs'); assert.equal(typeof b.sinTocar(), 'number'); b.mueve(); assert.ok(b.sinTocar() < 1000); });
