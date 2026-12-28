// La Catafixia: tres preguntas, tres cortinas y un peso para quien no pasa.
import test from 'node:test'; import { existsSync } from 'node:fs'; import assert from 'node:assert/strict';
import { crear, unir, operar, ver, reloj } from '../src/juego.mjs'; import { EDICIONES, dinero } from '../public/catalogo.mjs'; import { evento } from '../public/eventos.mjs'; import { CATA, PREMIO } from '../public/patio.mjs'; import { MATE, CULTURA, ACERTIJO, PREMIOS } from '../src/catafixia.mjs'; import { pregunta } from '../src/preguntas.mjs';
const caja = (id) => { const e = EDICIONES.find((x) => x.id === id); return { ed: id, n: e.n, ini: e.ini, sal: e.sal, sim: e.sim }; }, HS = ['spider', 'coche', 'iron', 'maleta'], real = Date.now; let T = real(); Date.now = () => T; test.after(() => { Date.now = real; });
const mesa = (n = 3, eds = ['m-clasico'], exp = {}) => { const M = crear('ABCDE', eds.map(caja), { ruta: 0, eq: 1, ...exp }), tk = HS.slice(0, n).map((h, i) => unir(M, { h, n: 'J' + i, pin: '1111' }).tok); M.orden = M.pl.map((p) => p.id); M.tiro = { p: M.pl[0].id, n: 1, d: 0 }; return { M, tk }; };
const suelta = (M) => { for (let i = 0; i < 60000; i++) { M.sub = null; M.hasta = 0; M.pl.forEach((p) => { p.bal = 2e6; p.div = {}; p.jail = 0; p.rul = []; p.pierde = 0; p.gratis = 0; }); M.sorp = { t: 0, k: '', r: null }; reloj(M, T); if (M.sorp.r?.k === 'catafixia') { T = M.sorp.r.ini + 10; return M.sorp.r; } } throw Error('no salió'); };
let kk = 0; const di = (M, t, v, q = 'sabe') => operar(M, t, { t: 'juego', q, v }, 'c' + kk++), vence = (M) => { T = M.sorp.r.fin; reloj(M, T); };
// contesta las tres: buenas[i] = cuántas le salen bien a la persona i
const contesta = (M, tk, buenas) => { for (let q = 0; q < 3; q++) { const r = M.sorp.r; assert.equal(r.nq, q); T = r.ini + 20; tk.forEach((t, i) => { if (buenas[i] !== null) di(M, t, q < buenas[i] ? r.bien : (r.bien + 1) % 3); }); vence(M); assert.equal(M.sorp.r.ver, 1); vence(M); } };

test('las preguntas están completas, no se repiten y cada una tiene su audio', () => {
  assert.deepEqual([MATE.length, CULTURA.length, ACERTIJO.length], [40, 60, 20]); const L = [...MATE, ...CULTURA, ...ACERTIJO]; assert.equal(new Set(L.map((q) => q[2])).size, L.length);
  for (const [o, d, p] of L) { assert.equal(new Set(o.map((z) => z.toLowerCase())).size, 3, p); assert.ok(o.every((z) => z && z.length <= 24) && d.length <= 110 && p.length <= 95 && p.includes('¿'), p); }
  for (const [k, l] of [['m', MATE], ['c', CULTURA], ['a', ACERTIJO]]) l.forEach((_, i) => assert.ok(existsSync(new URL(`../public/voz/${k}${i}.mp3`, import.meta.url)), k + i));
  for (const z of ['cxhola', 'cxdos', 'cxtres', 'cxbien', 'cxmal', 'cxcual', 'cxabre', 'cxpeso', 'cxnadie', ...PREMIOS.flat().map((p) => 'px' + p[0])]) assert.ok(existsSync(new URL(`../public/voz/${z}.mp3`, import.meta.url)), z);
  assert.equal(PREMIOS.length, 3); assert.equal(new Set(PREMIOS.flat().map((p) => p[1])).size, 12);
});
test('las cuentas de matemáticas están bien', () => {
  let n = 0; for (const [o, , p] of MATE) { const z = o[0].replace(/[^\d]/g, ''); let m; const son = (v) => { n++; assert.equal(Number(z), v, p); };
    if ((m = /es (\d+) por (\d+)\?/.exec(p))) son(m[1] * m[2]); else if ((m = /es (\d+) más (\d+)\?/.exec(p))) son(+m[1] + +m[2]); else if ((m = /es (\d+) menos (\d+)\?/.exec(p))) son(m[1] - m[2]); else if ((m = /es (\d+) entre (\d+)\?/.exec(p))) son(m[1] / m[2]); else if ((m = /(mitad|doble|triple) de (\d+)/.exec(p))) son(m[2] * { mitad: 0.5, doble: 2, triple: 3 }[m[1]]);
    else if (p.startsWith('¿Qué número sigue?')) { const l = p.match(/\d+/g).map(Number), d = l[1] - l[0]; son(l[2] - l[1] === d ? l.at(-1) + d : l.at(-1) * 2); } }
  assert.ok(n >= 22, n + '');
});
test('siempre son una de mate, una de cultura y otra; los tres premios son distintos', () => {
  const M = {}; let s = 9; const az = (n) => (s = (s * 16807) % 2147483647) % n, me = (l) => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = az(i + 1); [r[i], r[j]] = [r[j], r[i]]; } return r; }, v = []; const lugar = [0, 0, 0];
  for (let i = 0; i < 300; i++) { const { qs, pz } = pregunta(M, 'catafixia', az, me), te = qs.map((q) => q.tema); assert.ok(te.includes('mate') && te.includes('cultura')); assert.equal(new Set(qs.map((q) => q.pre)).size, 3); assert.deepEqual(pz.map((z) => z[3]).sort(), [0, 1, 2]); lugar[pz.findIndex((z) => z[3] === 0)]++; if (i < 25) for (const q of qs) { if (q.tema !== 'acertijo') assert.ok(!v.includes(q.pre), 'repite ' + q.pre); v.push(q.pre); } }
  assert.ok(Math.min(...lugar) > 70, 'el premio grande cambia de lugar ' + lugar);
});
test('quien contesta bien dos escoge y cobra su premio; los demás reciben un peso; nadie paga', () => {
  assert.equal(evento('catafixia')[5], PREMIO[0]);
  for (const [eds, exp] of [[['m-clasico']], [['t-mex']], [['m-super', 't-mex', 't-marvel3']], [['m-super', 't-mex', 't-marvel3'], { uni: 1 }]]) { // con varias monedas el cambio se mueve solo: ahí se revisa lo que dice que pagó
    const fijo = eds.length < 2 || exp, { M, tk } = mesa(4, eds, exp), r = suelta(M), b = M.pl.map((p) => p.bal), z = () => tk.map((t) => ver(M, t).sorp.r);
    for (const q of z()) { assert.equal(q.ops.length, 3); for (const x of ['bien', 'dato', 'qs', 'pz']) assert.ok(!(x in q), x + ' se ve antes'); } assert.ok(r.fin - r.ini > CATA.pre);
    contesta(M, tk, [3, 2, 1, null]); let q = M.sorp.r; assert.equal(q.et, 'e'); assert.deepEqual(q.cl, [M.pl[0].id, M.pl[1].id]); for (const w of z()) assert.ok(!('pz' in w)); T += 20;
    assert.throws(() => di(M, tk[2], 0, 'cata'), /pasaron/); assert.throws(() => di(M, tk[0], 5, 'cata'), /Escoge/); assert.throws(() => di(M, tk[0], 1)); const g = q.pz.findIndex((p) => p[3] === 0), c = q.pz.findIndex((p) => p[3] === 2); di(M, tk[0], g, 'cata'); assert.throws(() => di(M, tk[0], c, 'cata'), /Ya/); assert.ok(M.sorp.r.fin > T + 5000); di(M, tk[1], c, 'cata'); assert.ok(M.sorp.r.fin <= T + 1300);
    vence(M); q = M.sorp.r; assert.equal(q.et, 'a'); for (const w of z()) assert.equal(w.pz.length, 3); if (fijo) assert.deepEqual(M.pl.map((p) => p.bal), b, 'se paga al final'); vence(M); assert.equal(M.sorp.r, null);
    const cs = Object.assign({}, ...M.ev.lin.map((y) => y.e?.cs)), d = M.pl.map((p) => cs[p.id]), vale = (n) => Math.round((M.inicio * n) / 100 / 1000) * 1000; assert.equal(d[0], vale(12)); assert.equal(d[1], vale(2)); if (fijo) assert.deepEqual(M.pl.map((p, i) => p.bal - b[i]), d);
    for (const i of [2, 3]) { const t = M.tab.find((y) => y.id === M.pl[i].tab); assert.match(dinero(t, d[i]), /^\D*1\D*$/, eds + ' ' + dinero(t, d[i])); }
    const l = M.ev.lin; assert.deepEqual(l.filter((y) => y.e).map((y) => y.e.fase), ['gana', 'gana']); assert.ok(!/undefined|NaN|\{\$\}.*\{\$\}/.test(JSON.stringify(tk.map((t) => ver(M, t).ev)))); assert.ok(l.some((y) => /un peso/.test(y.m)));
  }
});
test('si nadie pasa, un peso para cada quien; si no escogen, la app escoge', () => {
  { const { M, tk } = mesa(2); suelta(M); const b = M.pl.map((p) => p.bal); contesta(M, tk, [1, null]); assert.equal(M.sorp.r.et, 'a'); assert.deepEqual(M.sorp.r.cl, []); vence(M); assert.equal(M.sorp.r, null); const d = M.pl.map((p, i) => p.bal - b[i]); assert.ok(d[0] > 0 && d[0] === d[1]); }
  { const { M, tk } = mesa(2); suelta(M); const b = M.pl.map((p) => p.bal); contesta(M, tk, [3, 3]); assert.equal(M.sorp.r.et, 'e'); vence(M); assert.equal(M.sorp.r.et, 'a'); assert.ok(Object.values(M.sorp.r.esc).every((v) => [0, 1, 2].includes(v))); vence(M); assert.ok(M.pl.every((p, i) => p.bal > b[i])); assert.ok(!M.ev.lin.some((y) => /un peso/.test(y.m))); }
});
test('si alguien se sale mientras se abren las cortinas, no se corta la animación', () => {
  const { M, tk } = mesa(3); suelta(M); contesta(M, tk, [3, 2, 0]); vence(M); const fin = M.sorp.r.fin; M.pl[2].out = 1; T += 1000; reloj(M, T); assert.equal(M.sorp.r.fin, fin); vence(M); assert.equal(M.sorp.r, null);
});
