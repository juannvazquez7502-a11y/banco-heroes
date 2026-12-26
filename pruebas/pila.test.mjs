// Que ningún adorno se quede moviéndose sin descanso.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const crudo = (n) => readFileSync(new URL(`../public/${n}`, import.meta.url), 'utf8'), lee = (n) => crudo(n).replace(/\/\*[\s\S]*?\*\//g, '');
test('los adornos que no terminan descansan cuando nadie toca', () => {
  const todo = lee('sorteo.css'), lista = /([^{}]+)\{animation-play-state:paused!important\}/.exec(todo.slice(todo.indexOf('\n:root.calma')))?.[1] || '', quietos = new Set(lista.split(',\n').map((x) => x.trim())), libres = /^\.em-c |toque3|btn4|nav button(?!.*\.bov::before)|\.portal|\.conf6/; let n = 0;
  for (const c of ['banco', 'estilo', 'estilos', 'temas', 'fondos', 'tarjetas', 'negocios', 'sorteo']) for (const m of lee(c + '.css').matchAll(/([^{}]+)\{([^{}]*animation:[^{}]*\binfinite\b[^{}]*)\}/g)) { const s = m[1].trim(); if (libres.test(s) || s.includes(',')) continue; n++; assert.ok(quietos.has(s.startsWith('[data-tema') ? ':root.calma' + s : ':root.calma ' + s), c + ': ' + s); }
  assert.ok(n > 30); for (const s of ['.debajo #olas>i', '.tb:not(.aqui)::after', '.tb:not(.aqui) .tj-o1']) assert.ok(quietos.has(s), s); assert.ok(!todo.includes('--brisa'));
});
test('nada escribe tiempos en la raíz de la página', () => assert.ok(!/documentElement\??\.style/.test(crudo('app.mjs'))));
test('la página pide de una vez todas las piezas que usa', () => { const h = crudo('index.html'); for (const m of crudo('app.mjs').matchAll(/^import [^;]*'\.\/([\w-]+\.mjs)'/gm)) assert.ok(h.includes(`rel="modulepreload" href="${m[1]}"`), m[1]); });
test('se puede cargar sin pantalla', async () => { const b = await import('../public/brisa.mjs'); assert.equal(typeof b.sinTocar(), 'number'); b.mueve(); assert.ok(b.sinTocar() < 1000); });
