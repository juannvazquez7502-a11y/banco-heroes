import test from 'node:test';
import assert from 'node:assert/strict';
import { atender } from '../src/api.mjs';
import { DADOS, RULETAS, GRUPOS, TEXTURAS, AURAS, CENTROS, visteDado, visteRuleta } from '../public/estilos.mjs';
import { dado3, disco } from '../public/escena.mjs';
import { RUEDAS } from '../public/escrituras.mjs';
const lin = (x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4), rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255), luz = (c) => { const v = rgb(c).map(lin); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const contraste = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
test('dados: 50 diseños además del clásico, todos distintos', () => {
  assert.equal(DADOS.length, 51); for (const i of [0, 1]) assert.equal(new Set(DADOS.map((x) => x[i])).size, 51);
  assert.equal(new Set(DADOS.map((x) => x.slice(3).join())).size, 51); assert.equal(new Set(DADOS.map((x) => [x[8], x[9], x[7]].join())).size, 51);
  for (const x of DADOS) { assert.equal(x.length, 12, x[0]); assert.ok(GRUPOS.some((g) => g[0] === x[2]) && TEXTURAS[x[8]] && AURAS[x[9]], x[0]); for (const c of x.slice(3, 8)) assert.match(c, /^#[0-9a-f]{6}$/); }
  for (const [g] of GRUPOS) assert.ok(DADOS.filter((x) => x[2] === g).length >= 8);
});
test('dados: los puntos se ven en las dos orillas de la cara', () => { for (const x of DADOS) for (const c of [x[3], x[4]]) assert.ok(contraste(x[6], c) >= 3, `${x[0]} ${c} ${contraste(x[6], c).toFixed(2)}`); });
test('dados: ningún diseño que avanza se confunde con el rojo que retrocede', () => { for (const x of DADOS) for (const c of [x[3], x[4]]) { const [r, g, b] = rgb(c), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, h = !d ? 180 : ((M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60); assert.ok(!((h < 15 || h > 340) && d / (M || 1) > 0.5 && M > 0.35), `${x[0]} ${c}`); } });
test('dados: el cubo queda cerrado por dentro', () => { const h = dado3(-3, 'rayod'); assert.equal(h.split('class="d3m n"').length - 1, 6); assert.equal(h.split('class="d3m"').length - 1, 6); assert.equal(h.split('class="d3f"').length - 1, 6); assert.match(h, /neg/); assert.match(h, /Retrocede 3/); });
test('ruletas: diseños distintos y las partes no cambian', () => {
  assert.equal(new Set(RULETAS.map((x) => x[0])).size, RULETAS.length); assert.ok(RULETAS.length >= 16); for (const x of RULETAS) { assert.equal(x.length, 9); assert.ok(CENTROS[x[6]] && AURAS[x[8]], x[0]); }
  for (const k of Object.keys(RUEDAS)) { const w = RUEDAS[k].s.map((_, i) => i + 1), partes = (e) => [...disco(k, w, (x) => String(x[0]), e).matchAll(/<path d="M0 0L[^"]*" fill="[^"]*"/g)].map((m) => m[0]).join(); assert.ok(partes('clasica').length > 50); for (const x of RULETAS) assert.equal(partes(x[0]), partes('clasica')); }
});
test('dados: el dibujo de la cara es una imagen válida', () => { for (const x of DADOS.filter((y) => y[8] !== 'liso')) { const u = visteDado(x[0]).v.match(/--t:url\(data:image\/svg\+xml,([^)]*)\)$/); assert.ok(u && !/['" (]/.test(u[1]), x[0]); const d = decodeURIComponent(u[1]); assert.ok(d.startsWith('<svg') && d.endsWith('</svg>') && !/undefined|NaN/.test(d), x[0]); } });
test('diseños: lo que va en style no rompe el HTML y lo desconocido usa el clásico', () => { for (const x of DADOS) assert.ok(!/["<>]/.test(visteDado(x[0]).v), x[0]); for (const x of RULETAS) assert.ok(!/["<>]/.test(visteRuleta(x[0]).v)); assert.equal(visteDado('nada').v, visteDado('clasico').v); assert.equal(visteDado(undefined).v, visteDado('clasico').v); });
test('diseños en la mesa: todos los ven, sin turno y sin mover dinero', async () => {
  let G = null; const al = { leer: async () => (G ? { M: structuredClone(G), marca: G.v } : null), guardar: async (c, M) => { G = structuredClone(M); return true; } };
  const a = (await atender(al, { a: 'crear', h: 'spider', n: 'Leo', pin: '1111', exp: { eq: 1 }, tableros: [{ ed: 'm-super', n: 'Banco', sim: 'M', ini: 1500, sal: 200 }] }))[1], b = (await atender(al, { a: 'unir', code: a.code, h: 'panther', n: 'Mía', pin: '2222' }))[1];
  const pide = (d) => atender(al, { code: a.code, ...d }), antes = (await pide({ a: 'ver', tok: a.tok }))[1];
  assert.deepEqual(await pide({ a: 'estilo', tok: b.tok, sd: 'rayod', sr: 'rdoom' }), [200, { ok: 1 }]); const v = (await pide({ a: 'ver', tok: a.tok, v: antes.v }))[1]; const m = v.pl.find((x) => x.n === 'Mía'); assert.deepEqual([m.sd, m.sr], ['rayod', 'rdoom']); assert.equal(v.yo.bal, antes.yo.bal); assert.equal(v.toca, antes.toca);
  const n = G.v; await pide({ a: 'estilo', tok: b.tok, sd: 'rayod' }); assert.equal(G.v, n);
  for (const x of [{ sd: 'otro' }, { sd: 'toString' }, { sd: ['rayod'] }, { sr: { a: 1 } }, { sr: '__proto__' }, { sd: null }]) assert.equal((await pide({ a: 'estilo', tok: b.tok, ...x }))[0], 400, JSON.stringify(x)); assert.equal((await pide({ a: 'estilo', tok: 'x', sd: 'oro' }))[0], 400);
});
