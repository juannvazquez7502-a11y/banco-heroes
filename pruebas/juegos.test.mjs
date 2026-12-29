// Los eventos en vivo: gallos, lucha, cohete, penales, cuerda y sillas.
import test from 'node:test'; import assert from 'node:assert/strict';
import { crear, unir, operar, ver, reloj, jalon } from '../src/juego.mjs'; import { atender } from '../src/api.mjs'; import { EDICIONES } from '../public/catalogo.mjs';
import { GALLOS, LUCHAS, momios, sube, tarda, tira3, JALA, LUNA, FICHAS, TOPE, CONAPUESTA, JUEGOS, enVivoJ } from '../public/juegos.mjs';
const caja = (id) => { const e = EDICIONES.find((x) => x.id === id); return { ed: id, n: e.n, ini: e.ini, sal: e.sal, sim: e.sim }; };
const HS = ['spider', 'coche', 'iron', 'maleta', 'wanda', 'panther', 'avion', 'camara'], real = Date.now; let T = real(); Date.now = () => T; test.after(() => { Date.now = real; });
const mesa = (n = 4) => { const M = crear('ABCDE', ['m-clasico'].map(caja), { ruta: 0, eq: 1 }), tk = HS.slice(0, n).map((h, i) => unir(M, { h, n: 'J' + i, pin: '1111' }).tok); M.orden = M.pl.map((p) => p.id); M.tiro = { p: M.pl[0].id, n: 1, d: 0 }; return { M, tk, id: M.pl.map((p) => p.id) }; };
const suelta = (M, k) => { for (let i = 0; i < 20000; i++) { M.sub = null; M.hasta = 0; M.pl.forEach((p) => { p.bal = 2e6; p.div = {}; p.jail = 0; p.rul = []; p.pierde = 0; p.gratis = 0; }); M.sorp = { t: 0, k: '', r: null }; reloj(M, T); if (M.sorp.r?.k === k) { T = M.hasta + 1; return M.sorp.r; } } throw Error('no salió ' + k); };
let kk = 0; const op = (M, t, o) => operar(M, t, { t: 'juego', ...o }, 'k' + kk++), pc = (M, n) => Math.round((M.inicio * n) / 100 / 1000) * 1000, sal = (M) => M.pl.map((p) => p.bal), vence = (M) => { T = M.sorp.r.fin; return reloj(M, T); };

test('Gallos y lucha: apuestas mucho o poco, sale de tu cuenta y cobras lo que pagaba ese lado', () => {
  for (const k of ['gallos', 'lucha']) {
    const { M, tk, id } = mesa(), r = suelta(M, k), b = sal(M), L = (k === 'gallos' ? GALLOS : LUCHAS).map((x) => x[0]); assert.equal(new Set(r.pe).size, 2); assert.ok(r.pe.every((x) => L.includes(x)));
    op(M, tk[0], { q: 'apuesta', v: 0, m: 10 }); assert.equal(b[0] - M.pl[0].bal, pc(M, 10)); assert.throws(() => op(M, tk[0], { q: 'apuesta', v: 1, m: 1 }), /Ya apostaste/); assert.equal(M.hasta <= T, true, 'no tapa a los demás');
    assert.throws(() => op(M, tk[1], { q: 'apuesta', v: 2, m: 1 }), /a quién/); assert.throws(() => op(M, tk[1], { q: 'apuesta', v: 1 }), /cuánto/); assert.throws(() => op(M, tk[1], { q: 'apuesta', v: 1, m: 50 }), /cuánto/);
    op(M, tk[1], { q: 'apuesta', v: 1, m: 1 }); op(M, tk[2], { q: 'apuesta', v: 0, m: 5 }); assert.ok(momios(M, r)[1] > momios(M, r)[0], 'paga más el que tiene menos'); op(M, tk[3], { q: 'apuesta', v: 0, m: 3 });
    assert.ok(r.fin <= T + 900); assert.equal(vence(M), 2); assert.equal(r.fase, 2); assert.ok([0, 1].includes(r.gan)); assert.throws(() => op(M, tk[0], { q: 'apuesta', v: 1, m: 1 }), /Ya/); assert.throws(() => operar(M, tk[0], { t: 'pagar', a: id[1], x: 5 }, 'z' + kk++), /termine el evento/); const mo = r.mo, ap = structuredClone(r.ap), gan = r.gan;
    assert.equal(vence(M), 2); const d = M.pl.map((p, i) => p.bal - b[i]); id.forEach((q, i) => assert.equal(d[i], ap[q].v === gan ? Math.round(ap[q].c * mo[gan]) - ap[q].c : -ap[q].c)); assert.equal(M.sorp.r, null); assert.ok(M.ev.lin.every((l) => l.k === 'evento' && !/undefined|NaN/.test(JSON.stringify(l)))); assert.ok(M.pl.every((p) => p.st.apuesta !== 0));
  }
});
test('Entre menos le apuestan a un lado más paga, con tope, y los dos ganan igual de seguido', () => {
  const { M } = mesa(), s = pc(M, 5), r = (a, b) => momios(M, { k: 'gallos', ap: { a: { v: 0, c: a }, b: { v: 1, c: b } } }); assert.deepEqual(r(0, 0), [2, 2]); let y = 2; for (const x of [1, 2, 4, 8, 50]) { const [p, q] = r(x * s, 0); assert.ok(p <= y && p >= 1.1 && q <= 6 && q >= 2, `${p} ${q}`); y = p; } assert.equal(momios(M, { k: 'penales', ap: {} })[0], 1.5); assert.equal(momios(M, { k: 'penales', ap: {} })[1], 3);
  let g = 0; for (let i = 0; i < 1500; i++) { M.hasta = 0; M.sub = null; M.sorp = { t: 9e15, k: 'gallos', r: { id: 1, k: 'gallos', j: 1, ap: {}, fase: 1, pe: ['giro', 'oro'], fin: T, faltan: [], va: M.pl.map((p) => p.id), pts: {} } }; M.pl.forEach((p) => { p.bal = 2e6; }); reloj(M, T); g += M.sorp.r.gan; } assert.ok(Math.abs(g / 1500 - 0.5) < 0.06, String(g));
});
test('Cantidad escrita, límites, y sin dinero juega la casa', () => {
  const { M, tk } = mesa(3), r = suelta(M, 'gallos'), t0 = M.tab.find((t) => t.id === M.pl[0].tab), de = (c) => c / (M.inicio / t0.ini); const x = (n) => op(M, tk[0], { q: 'apuesta', v: 0, x: n });
  for (const n of [-5, 0, 'hola', NaN, Infinity]) assert.throws(() => x(n)); const uno = M.inicio / 100; void de; void uno;
  assert.throws(() => x(t0.ini * 5), /mucho/); x(t0.ini * 0.07); assert.ok(Math.abs(r.ap[M.pl[0].id].c / (1.5e5 * 0.07) - 1) < 0.02, String(r.ap[M.pl[0].id].c));
  M.pl[1].bal = 200; op(M, tk[1], { q: 'apuesta', v: 1, m: 1 }); assert.equal(M.pl[1].bal, 200); assert.equal(r.ap[M.pl[1].id].casa, 1); M.pl[2].bal = pc(M, 3); assert.throws(() => op(M, tk[2], { q: 'apuesta', v: 1, m: 5 }), /No te alcanza/); vence(M); assert.ok(r.ap[M.pl[2].id], 'quien no apuesta juega con lo mínimo'); assert.equal(r.ap[M.pl[2].id].c, pc(M, 1)); vence(M); assert.ok(M.pl[1].bal >= 200); assert.ok(M.pl.every((p) => p.bal >= 0));
});
test('El cohete: cobra lo que viste, y si explota pierdes', () => {
  const { M, tk, id } = mesa(3); let r = suelta(M, 'cohete'); const b = sal(M); for (const t of tk) op(M, t, { q: 'apuesta', m: 5 }); vence(M); assert.equal(r.fase, 2); assert.throws(() => op(M, tk[0], { q: 'baja', ms: 900 }), /no despega/); r.bum = 9000; r.fin = r.ini + 9000 + 1300; const ini = r.ini;
  const s = JSON.stringify(ver(M, tk[0]).sorp); assert.ok(!s.includes('bum') && !s.includes(String(r.fin)), 'nadie ve cuándo explota'); assert.equal(ver(M, tk[0]).sorp.resta, 0);
  T = ini + 5000; op(M, tk[0], { q: 'baja', ms: 4800 }); assert.equal(r.ap[id[0]].m, sube(4800)); assert.throws(() => op(M, tk[0], { q: 'baja', ms: 5000 }), /Ya te bajaste/); assert.equal(enVivoJ(M, T), undefined);
  T = ini + 9500; assert.equal(enVivoJ(M, T), undefined, 'todavía cuenta quien tocó antes'); op(M, tk[1], { q: 'baja', ms: 8900 }); assert.equal(r.ap[id[1]].m, sube(8900), 'tocó antes de la explosión aunque la señal tardó'); op(M, tk[2], { q: 'baja', ms: 9100 }); assert.ok(!r.ap[id[2]].m, 'tocó tarde'); assert.ok(!JSON.stringify(ver(M, tk[0]).sorp).includes('tar')); assert.throws(() => op(M, tk[2], { q: 'baja', ms: 0 }), /Ya tocaste/); T = ini + 9950; assert.deepEqual(enVivoJ(M, T), { pum: sube(9000), meta: 0 });
  vence(M); const c = pc(M, 5); assert.deepEqual(M.pl.map((p, i) => p.bal - b[i]), [Math.round(c * sube(4800)) - c, Math.round(c * sube(8900)) - c, -c]);
  r = suelta(M, 'cohete'); for (const t of tk) op(M, t, { q: 'apuesta', m: 1 }); vence(M); r.bum = 9e9; r.fin = r.ini + tarda(LUNA) + 1300; const v = sal(M); T = r.ini + 3000; assert.throws(() => op(M, tk[0], { q: 'nada' }), /desconocida/); vence(M); assert.deepEqual(M.pl.map((p, i) => p.bal - v[i]), [1, 1, 1].map(() => pc(M, 1) * 10)); assert.match(M.ev.lin[0].e.res, /luna/);
});
test('El cohete es puro azar: la mitad de las veces no llega a doble', () => { const { M } = mesa(2); let n = 0, l = 0; for (let i = 0; i < 3000; i++) { M.hasta = 0; M.sub = null; M.sorp = { t: 9e15, k: 'cohete', r: { id: 1, k: 'cohete', j: 1, ap: {}, fase: 1, fin: T, faltan: [], va: M.pl.map((p) => p.id), pts: {} } }; M.pl.forEach((p) => { p.bal = 2e6; }); reloj(M, T); if (M.sorp.r.bum >= tarda(2)) n++; if (M.sorp.r.bum > 1e9) l++; } assert.ok(Math.abs(n / 3000 - 0.485) < 0.04, String(n)); assert.ok(Math.abs(l / 3000 - 0.097) < 0.025, String(l)); });
test('Penales: los lados son secretos, y es gol si no escogen el mismo', () => {
  for (const [a, z, gan] of [[0, 0, 1], [2, 2, 1], [0, 1, 0], [1, 2, 0]]) {
    const { M, tk, id } = mesa(4), r = suelta(M, 'penales'), t = id.indexOf(r.tira), p = id.indexOf(r.para), o = id.map((_, i) => i).filter((i) => i !== t && i !== p); assert.notEqual(t, p); assert.throws(() => op(M, tk[t], { q: 'apuesta', m: 1 }), /qué lado/);
    op(M, tk[t], { q: 'apuesta', l: a, m: 5, v: 1 }); assert.equal(r.ap[r.tira].v, 0, 'quien tira siempre va a gol'); assert.equal(ver(M, tk[p]).sorp.r.ap[r.tira].l, undefined); assert.equal(ver(M, tk[t]).sorp.r.ap[r.tira].l, a); assert.ok(!('lt' in ver(M, tk[p]).sorp.r)); op(M, tk[p], { q: 'apuesta', l: z, m: 1 }); op(M, tk[o[0]], { q: 'apuesta', v: 0, m: 3 }); op(M, tk[o[1]], { q: 'apuesta', v: 1, m: 3 });
    vence(M); assert.equal(r.gan, gan); assert.equal(ver(M, tk[p]).sorp.r.lt, a); vence(M); assert.match(M.ev.lin[0].e.res, gan ? /paró/ : /Gol/);
  }
});
test('La cuerda: gana el promedio más alto, no se hace trampa y nadie paga', () => {
  const { M, tk, id } = mesa(3), r = suelta(M, 'cuerda'), b = sal(M), de = (q) => tk[id.indexOf(q)]; assert.equal(r.eq[0].length, 2); assert.equal(jalon(M, de(r.eq[0][0]), 5), 0, 'antes de empezar no cuenta'); T = r.ini + 5000; assert.ok(jalon(M, de(r.eq[0][0]), 30)); assert.ok(jalon(M, de(r.eq[1][0]), 5000)); assert.equal(r.ja[r.eq[1][0]], 73, 'nadie toca tan rápido'); assert.equal(jalon(M, de(r.eq[1][0]), 10), 0); assert.equal(jalon(M, de(r.eq[1][0]), 1.5), 0); assert.ok(tira3(r) > 0); assert.ok(enVivoJ(M, T).ja);
  assert.throws(() => operar(M, tk[0], { t: 'tirar' }, 'q' + kk++), /termine el evento/); vence(M); const d = M.pl.map((p, i) => p.bal - b[i]); id.forEach((q, i) => assert.equal(d[i], q === r.eq[1][0] ? pc(M, 5) : 0));
});
test('Las sillas: siempre falta una, quien se queda de pie sale y gana uno', () => {
  const { M, tk, id } = mesa(5), r = suelta(M, 'sillas'), b = sal(M), de = (q) => tk[id.indexOf(q)]; let n = 5, ult = []; while (M.sorp.r) {
    assert.equal(r.gente.length, n); assert.equal(r.pu.length, n - 1); for (const [i, s] of r.pu.entries()) for (const z of r.pu.slice(i + 1)) assert.ok(Math.abs(s.x - z.x) >= 0.2 || Math.abs(s.y - z.y) >= 0.2); T = r.ini + 100; const g = [...r.gente], ron = r.ron; if (T < r.ini + r.cal - 400) assert.throws(() => op(M, de(g[0]), { q: 'silla', v: 0, ron }), /música/); T = r.ini + r.cal + 50; op(M, de(g[0]), { q: 'silla', v: 0, ron }); assert.throws(() => op(M, de(g[0]), { q: 'silla', v: 1, ron }), /Ya estás|Esa ronda|terminó/); if (n > 2) { assert.throws(() => op(M, de(g[1]), { q: 'silla', v: 0, ron }), /ganaron/); assert.throws(() => op(M, de(g[1]), { q: 'silla', v: 1, ron: ron + 1 }), /ronda/); } for (let i = 1; i < n - 1; i++) op(M, de(g[i]), { q: 'silla', v: i, ron }); assert.ok(r.fin <= T + 1700); ult = g; vence(M); n--;
  }
  assert.equal(n, 1); const d = M.pl.map((p, i) => p.bal - b[i]), c = pc(M, 8); id.forEach((q, i) => assert.equal(d[i], q === ult[0] ? c : q === ult[1] ? Math.round(c / 2) : 0)); assert.deepEqual(M.pl.map((p) => p.rul.length), id.map((q) => (q === ult[0] ? 1 : 0)));
});
test('Si nadie juega o se van, el dinero regresa y la partida sigue', () => {
  for (const k of JUEGOS) { const { M, tk } = mesa(3); suelta(M, k); let v = 0; while (M.sorp.r && v++ < 24) { T = M.sorp.r.fin; reloj(M, T); } assert.equal(M.sorp.r, null, k); assert.ok(M.sorp.t > T); assert.ok(tk.every((t) => JSON.stringify(ver(M, t)))); }
  { const { M, tk } = mesa(3), r = suelta(M, 'gallos'), b = sal(M); op(M, tk[0], { q: 'apuesta', v: 0, m: 10 }); op(M, tk[1], { q: 'apuesta', v: 1, m: 5 }); operar(M, tk[0], { t: 'terminar' }, 'fin'); assert.ok(M.fin); assert.deepEqual(sal(M), b, 'al terminar se regresan las apuestas'); assert.equal(M.sorp.r, null); void r; }
  { const { M, tk, id } = mesa(4), r = suelta(M, 'penales'), b = sal(M), o = id.findIndex((q) => q !== r.tira && q !== r.para); op(M, tk[o], { q: 'apuesta', v: 0, m: 10 }); M.pl.find((p) => p.id === r.tira).out = 1; M.hasta = 0; vence(M); assert.equal(M.pl[o].bal, b[o]); assert.equal(M.sorp.r, null); }
});
test('En la mesa de verdad: el jalón viaja aparte y la consulta trae la cuenta', async () => {
  const { M, tk } = mesa(2), r = suelta(M, 'cuerda'); T = r.ini + 2000; M.v = 5; (await import('../src/juego.mjs')).anuncia(M); let G = structuredClone(M); const al = { leer: async () => ({ M: structuredClone(G), marca: G.v }), guardar: async (_, m, v) => { if (v !== G.v) return false; G = structuredClone(m); return true; } };
  assert.equal((await atender(al, { a: 'jala', code: 'ABCDE', tok: tk[0], n: 9 }))[0], 200); const [, j] = await atender(al, { a: 'ver', code: 'ABCDE', tok: tk[1], v: 5 }); assert.equal(j.igual, 1); assert.equal(j.viv.ja[M.pl[0].id], 9); assert.equal((await atender(al, { a: 'jala', code: 'ABCDE', tok: 'x', n: 9 }))[0], 400);
});
void JALA; void FICHAS; void TOPE; void CONAPUESTA;
