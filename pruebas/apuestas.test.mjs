// Las apuestas mexicanas: caballos, ajolotes, bolita, cartas, piñata, jaripeo, moneda, dados y palo encebado.
import test from 'node:test'; import assert from 'node:assert/strict';
import { crear, unir, operar, ver, reloj } from '../src/juego.mjs'; import { EDICIONES } from '../public/catalogo.mjs';
import { momios, nLados, nomLado, FERIA, VUELA, CONAPUESTA, tarda, sube, LUNA } from '../public/juegos.mjs'; import { evento } from '../public/eventos.mjs';
const caja = (id) => { const e = EDICIONES.find((x) => x.id === id); return { ed: id, n: e.n, ini: e.ini, sal: e.sal, sim: e.sim }; }, HS = ['spider', 'coche', 'iron', 'maleta'], real = Date.now; let T = real(); Date.now = () => T; test.after(() => { Date.now = real; });
const mesa = (n = 4) => { const M = crear('ABCDE', ['m-clasico'].map(caja), { ruta: 0, eq: 1 }), tk = HS.slice(0, n).map((h, i) => unir(M, { h, n: 'J' + i, pin: '1111' }).tok); M.orden = M.pl.map((p) => p.id); M.tiro = { p: M.pl[0].id, n: 1, d: 0 }; return { M, tk, id: M.pl.map((p) => p.id) }; };
const suelta = (M, k) => { for (let i = 0; i < 20000; i++) { M.sub = null; M.hasta = 0; M.pl.forEach((p) => { p.bal = 2e6; p.div = {}; p.jail = 0; p.rul = []; p.pierde = 0; p.gratis = 0; }); M.sorp = { t: 0, k: '', r: null }; reloj(M, T); if (M.sorp.r?.k === k) { T = M.hasta + 1; return M.sorp.r; } } throw Error('no salió ' + k); };
let kk = 0; const op = (M, t, o) => operar(M, t, { t: 'juego', ...o }, 'k' + kk++), sal = (M) => M.pl.map((p) => p.bal), vence = (M) => { T = M.sorp.r.fin; return reloj(M, T); };

test('apuestas: cada una se juega completa, paga lo que decía y no crea dinero de más', () => {
  for (const k of FERIA) for (let z = 0; z < 6; z++) {
    const { M, tk, id } = mesa(), r = suelta(M, k), b = sal(M), N = nLados(r); assert.ok([2, 3, 4].includes(N)); assert.equal(new Set(Array.from({ length: N }, (_, i) => nomLado(r, i))).size, N, k); assert.deepEqual(momios(M, r), Array(N).fill(N), 'sin apuestas paga parejo');
    for (const v of [N, -1, 1.5, '0', null]) assert.throws(() => op(M, tk[0], { q: 'apuesta', v, m: 1 }), /Escoge/, k + v); tk.slice(0, 3).forEach((t, i) => op(M, t, { q: 'apuesta', v: (i * (N - 1)) % N, m: [1, 5, 10][i] })); assert.ok(!('gan' in ver(M, tk[0]).sorp.r), 'nadie ve el resultado antes'); assert.throws(() => op(M, tk[0], { q: 'baja' }), /despega/);
    vence(M); assert.equal(r.fase, 2); assert.ok(r.ap[id[3]], 'quien no apostó juega con lo mínimo'); assert.ok(r.gan >= 0 && r.gan < N); if (k === 'pares') assert.equal((r.par[0] + r.par[1]) % 2, r.gan); if (k === 'pinata') assert.equal(Math.floor((r.gol - 1) / 2), r.gan);
    const ap = structuredClone(r.ap), mo = r.mo, gan = r.gan; vence(M); assert.equal(M.sorp.r, null); id.forEach((q, i) => assert.equal(M.pl[i].bal - b[i], ap[q].v === gan ? Math.round(ap[q].c * mo[gan]) - ap[q].c : -ap[q].c, k)); assert.ok(M.ev.lin.length && M.ev.lin.every((l) => !/undefined|NaN|null/.test(JSON.stringify(l))), k);
  }
});
test('apuestas: todos los lados salen igual de seguido', () => {
  const { M } = mesa(2); for (const k of FERIA) { const r0 = suelta(M, k), N = nLados(r0), van = Array(N).fill(0), V = 2400; for (let i = 0; i < V; i++) { M.hasta = 0; M.sub = null; M.pl.forEach((p) => { p.bal = 2e6; }); M.sorp = { t: 9e15, k, r: { ...structuredClone(r0), ap: {}, fase: 1, fin: T, faltan: [] } }; reloj(M, T); van[M.sorp.r.gan]++; } for (const x of van) assert.ok(Math.abs(x - V / N) < 5 * Math.sqrt(V / N), k + ' ' + van); }
});
test('apuestas: en promedio no regalan ni quitan, y entre menos le apuestan a un lado más paga', () => {
  const { M } = mesa(), c = M.inicio / 100, S = { 2: 'volado', 3: 'bolita', 4: 'corre' }; for (const N of [2, 3, 4]) for (let z = 0; z < 400; z++) {
    const ap = {}; for (let i = 0; i < 2 + (z % 7); i++) ap[i] = { v: Math.floor(Math.random() * N), c: c * [1, 3, 5, 10, 20][Math.floor(Math.random() * 5)] }; const r = { k: S[N], ...(N === 4 ? { pe: ['sol', 'luna', 'nopal', 'rosa'] } : {}), ap }, mo = momios(M, r), l = Object.values(ap), B = l.reduce((a, x) => a + x.c, 0), da = l.reduce((a, x) => a + x.c * mo[x.v], 0) / N; assert.ok(da <= B * 1.0001, `regala ${da / B}`); assert.ok(da > B * 0.8, `quita ${N} ${da / B}`);
    const en = Array.from({ length: N }, (_, v) => l.reduce((a, x) => a + (x.v === v ? x.c : 0), 0)); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (en[i] < en[j]) assert.ok(mo[i] >= mo[j]); assert.ok(mo.every((x) => x >= 1.1 && x <= { 2: 6, 3: 8, 4: 10 }[N]));
  }
});
test('el palo encebado se juega igual que el cohete', () => {
  assert.deepEqual(VUELA, ['cohete', 'palo']); const { M, tk, id } = mesa(3), r = suelta(M, 'palo'), b = sal(M); for (const t of tk) op(M, t, { q: 'apuesta', m: 5 }); vence(M); assert.throws(() => op(M, tk[0], { q: 'baja' }), /no empieza/); r.bum = 9000; r.fin = r.ini + 10300; const s = JSON.stringify(ver(M, tk[0]).sorp); assert.ok(!s.includes('bum') && !s.includes(String(r.fin))); assert.equal(ver(M, tk[0]).sorp.resta, 0);
  T = r.ini + 5000; op(M, tk[0], { q: 'baja', ms: 4800 }); assert.equal(r.ap[id[0]].m, sube(4800)); T = r.ini + 9950; assert.throws(() => op(M, tk[1], { q: 'baja' }), /resbalado/); vence(M); const d = sal(M).map((x, i) => x - b[i]); assert.ok(d[0] > 0 && d[1] < 0 && d[1] === d[2]); assert.match(M.ev.lin[0].e.res, /resbaló/);
  const q = suelta(M, 'palo'); for (const t of tk) op(M, t, { q: 'apuesta', m: 1 }); vence(M); q.bum = 9e9; q.fin = q.ini + tarda(LUNA) + 1300; vence(M); assert.match(M.ev.lin[0].e.res, /hasta arriba/);
});
test('una mesa que venía con un evento que ya no existe sigue jugando', () => {
  for (const k of ['moneda', 'pares', 'suerte']) { const { M, tk } = mesa(3), v = M.pl.map((p) => p.id); M.hasta = 0; M.sorp = { t: 9e15, k, r: { id: 1, k, c: 9, pena: 4, fin: T + 3e4, faltan: [...v], va: v, pts: {}, ...(k === 'moneda' ? { el: {}, op: ['Águila', 'Sol'] } : { dd: {} }) } }; assert.ok(ver(M, tk[0])); assert.equal(evento(k).length, 7); reloj(M, T); assert.equal(M.sorp.r, null); assert.ok(M.sorp.t > T); }
  assert.equal(evento('lluvia')[2], 'Evento sorpresa'); assert.ok(CONAPUESTA.every((k) => evento(k)[2] !== 'Evento sorpresa'));
});
