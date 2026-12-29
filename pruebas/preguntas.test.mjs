// Las preguntas: quién es el personaje y qué sabes de México.
import test from 'node:test'; import { existsSync } from 'node:fs'; import assert from 'node:assert/strict';
import { crear, unir, operar, ver, reloj } from '../src/juego.mjs'; import { EDICIONES } from '../public/catalogo.mjs'; import { evento } from '../public/eventos.mjs'; import { PATIO, SABER } from '../public/patio.mjs'; import { FAMOSOS, SILUETAS, MEXICO, HISTORIA, pregunta } from '../src/preguntas.mjs';
const caja = (id) => { const e = EDICIONES.find((x) => x.id === id); return { ed: id, n: e.n, ini: e.ini, sal: e.sal, sim: e.sim }; }, HS = ['spider', 'coche', 'iron', 'maleta'], real = Date.now; let T = real(); Date.now = () => T; test.after(() => { Date.now = real; });
const mesa = (n = 3) => { const M = crear('ABCDE', ['m-clasico'].map(caja), { ruta: 0, eq: 1 }), tk = HS.slice(0, n).map((h, i) => unir(M, { h, n: 'J' + i, pin: '1111' }).tok); M.orden = M.pl.map((p) => p.id); M.tiro = { p: M.pl[0].id, n: 1, d: 0 }; return { M, tk }; };
const suelta = (M, k) => { for (let i = 0; i < 40000; i++) { M.sub = null; M.hasta = 0; M.pl.forEach((p) => { p.bal = 2e6; p.div = {}; p.jail = 0; p.rul = []; p.pierde = 0; p.gratis = 0; }); M.sorp = { t: 0, k: '', r: null }; reloj(M, T); if (M.sorp.r?.k === k) { T = M.sorp.r.ini + 10; return M.sorp.r; } } throw Error('no salió ' + k); };
let kk = 0; const di = (M, t, v) => operar(M, t, { t: 'juego', q: 'sabe', v }, 's' + kk++), vence = (M) => { T = M.sorp.r.fin; reloj(M, T); };

const ESTILOS = ['mariachi', 'reggaeton', 'corrido', 'pop', 'balada', 'cumbia', 'estadio'], nombre = (q) => q[0][0], raiz = (z) => z.toLowerCase();
test('las preguntas están completas: tres respuestas distintas, nada repetido y con su dibujo', () => {
  for (const k of ['pa', 'vo', 'el', 'dd', 'van', 'eq', 'pi', 'si', 'op', 'em']) for (const j of SABER) assert.ok(!(k in pregunta({}, j, () => 0, (l) => l)), 'ese nombre ya lo usa otro evento: ' + k);
  assert.equal(FAMOSOS.length + SILUETAS.length, 272); assert.ok(SILUETAS.length >= 36); assert.ok(MEXICO.length >= 130 && HISTORIA.length >= 50);
  for (const [o, d] of [...FAMOSOS, ...SILUETAS, ...MEXICO, ...HISTORIA]) { assert.equal(new Set(o.map(raiz)).size, 3, o + ''); assert.ok(o.every((x) => x && x.length <= 34), o + ''); assert.ok(d && d.length <= 150, d); }
  for (const [o, , em, vo, g] of FAMOSOS) { assert.equal(em.length, 3, o[0]); assert.ok(vo && vo.length <= 80 && !raiz(vo).includes(raiz(o[0])), vo); assert.ok(!g || ESTILOS.includes(g), g); }
  for (const [o, , , , , ult] of SILUETAS) assert.ok(!ult || (ult.length <= 80 && !raiz(ult).includes(raiz(o[0]))), ult); assert.equal(new Set(SILUETAS.map((q) => q[2])).size, SILUETAS.length);
  for (const [o, , si, det, son, ult] of SILUETAS) assert.ok((!det || existsSync(new URL(`../public/ic/t-${si}.webp`, import.meta.url))) && (!son || (ESTILOS.includes(son) && ult && !raiz(ult).includes(raiz(o[0])))) && /^[a-z]{2,3}$/.test(si) && existsSync(new URL('../public/ic/s-' + si + '.webp', import.meta.url)), o[0]);
  for (const [o, , p, em] of MEXICO) { if (em) assert.equal(em.length, 3, p); assert.ok((p.endsWith('?') && p.includes('¿')) || /^Completa: «.*…/.test(p), p); assert.ok(p.length <= 120, p); }
  for (const [o, , pi] of HISTORIA) assert.ok(pi.length === 3 && pi.every((x) => x.length <= 100 && !raiz(x).includes(raiz(o[0]))), o[0]);
  const Q = [...FAMOSOS, ...SILUETAS].map(nombre); assert.equal(new Set(Q).size, 272, 'nadie sale dos veces'); assert.equal(new Set(MEXICO.map((q) => q[2] + (q[3] || ''))).size, MEXICO.length); assert.equal(new Set(HISTORIA.map(nombre)).size, HISTORIA.length);
});
test('no se repite una pregunta hasta que ya salieron casi todas, y la correcta cambia de lugar', () => {
  for (const [k, L] of [['quien', [...FAMOSOS, ...SILUETAS]], ['trivia', [...MEXICO, ...HISTORIA]]]) {
    const M = {}, v = [], lu = [0, 0, 0]; let s = 7, sil = 0; const az = (n) => (s = (s * 16807) % 2147483647) % n, me = (l) => { const r = [...l]; for (let i = 2; i > 0; i--) { const j = az(i + 1), a = r[i]; r[i] = r[j]; r[j] = a; } return r; };
    for (let i = 0; i < L.length * 3; i++) { const q = pregunta(M, k, az, me); assert.ok(L.some((z) => nombre(z) === q.ops[q.bien])); lu[q.bien]++; if (q.sil) sil++; const c = JSON.stringify([q.sil, q.emo, q.pre, q.pis]); if (i < L.length - 10) assert.ok(!v.includes(c), 'repite pronto ' + c); assert.notEqual(v.at(-1), c); v.push(c); assert.ok(M.sab[k].length <= L.length); }
    assert.ok(Math.min(...lu) > L.length * 0.7, lu + ''); if (k === 'quien') assert.ok(sil > SILUETAS.length * 2, 'salen siluetas ' + sil);
  }
});
test('quien le atina cobra lo prometido; quien falla o no contesta paga; nadie ve la respuesta antes', () => {
  for (const k of SABER) {
    assert.ok(PATIO.includes(k)); assert.equal(evento(k)[0], k); const { M, tk } = mesa(3), r = suelta(M, k), b = M.pl.map((p) => p.bal), c = r.c, pe = r.pena, bien = r.bien, mal = (bien + 1) % 3; assert.ok(r.dur >= 15000 && r.fin - r.ini >= r.dur);
    const z = () => tk.map((t) => ver(M, t).sorp.r); for (const q of z()) { assert.equal(q.ops.length, 3); assert.ok(!('bien' in q) && !('dato' in q)); }
    assert.throws(() => di(M, tk[0], 7), /Escoge/); assert.throws(() => di(M, tk[0], '1'), /Escoge/); di(M, tk[0], bien); assert.ok(!('bien' in z()[1])); assert.deepEqual(z()[1].re[M.pl[0].id], { ya: 1 }); assert.throws(() => di(M, tk[0], mal)); di(M, tk[1], mal);
    vence(M); assert.equal(M.sorp.r.ver, 1); for (const q of z()) { assert.equal(q.bien, bien); assert.ok(q.dato); assert.equal(q.re[M.pl[1].id].v, mal); } assert.throws(() => di(M, tk[2], bien), /tiempo/); assert.deepEqual(M.pl.map((p) => p.bal), b);
    vence(M); assert.equal(M.sorp.r, null); assert.deepEqual(M.pl.map((p, i) => p.bal - b[i]), [c, -pe, -pe], k); assert.ok(c > 0 && pe > 0); const l = M.ev.lin; assert.ok(l.some((x) => x.e?.fase === 'gana') && l.some((x) => x.e?.fase === 'pierde')); assert.ok(!/undefined|NaN/.test(JSON.stringify(l)));
  }
});
test('si todos le atinan nadie paga, y al contestar todos no hay que esperar', () => {
  for (const k of SABER) { const { M, tk } = mesa(2), r = suelta(M, k), b = M.pl.map((p) => p.bal), fin = r.fin, c = r.c; di(M, tk[0], r.bien); di(M, tk[1], r.bien); assert.ok(M.sorp.r.fin < fin); vence(M); vence(M); assert.equal(M.sorp.r, null); assert.deepEqual(M.pl.map((p, i) => p.bal - b[i]), [c, c]); }
});
