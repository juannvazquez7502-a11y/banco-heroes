// La caminata de la ficha: empieza donde estaba, termina donde quedó y dura lo mismo para el banco y para los celulares.
import test from 'node:test'; import assert from 'node:assert/strict'; import { crear, unir, operar, anda } from '../src/juego.mjs'; import { duraPaseo, duraVa, junta, tramos, paso, LLEGA, QUEDA } from '../public/pasos.mjs';
const T2 = [{ ed: 't-mex', n: 'Turista Mexicano', sim: '$', ini: 150000, sal: 20000 }, { ed: 'm-super', n: 'Banco Electrónico', sim: 'M', ini: 1500, sal: 200 }];
const mesa = (t = T2, exp = {}) => { const M = crear('ABCDE', t, { eq: 1, ruta: 1, ...exp }); unir(M, { h: 'spider', n: 'Leo', pin: '1111' }); const p = M.pl[0]; unir(M, { h: 'coche', n: 'Mia', pin: '2222' }); let k = 0; return { M, p, op: (o) => { M.hasta = 0; M.sub = null; M.sorp = null; M.ev = null; return operar(M, p.tok, o, 'k' + k++); } }; };
const fin = (v) => v.s.at(-1), ve = (p) => (p.sal ? 0 : p.pos);
test('caminata: sin moverse no hay nada', () => { const x = { t: 'a', a: 3, sal: 0 }; assert.deepEqual(junta([], x, x), []); assert.equal(duraPaseo([]), 0); assert.equal(duraVa(undefined), 0); });
test('caminata: lo que dura es la suma de sus partes y nunca se hace eterna', () => { for (let k = -40; k <= 40; k++) if (k) { const d = duraPaseo([{ t: 'a', de: 0, k, a: 0 }]); assert.equal(d, LLEGA + QUEDA + Math.abs(k) * paso(k)); assert.ok(d <= 5200, `${k}: ${d}`); } });
test('caminata: en Salida espera y luego sigue por el tablero que escogió', () => {
  assert.deepEqual(junta([], { t: 'a', a: 0, sal: 1 }, { t: 'a', a: 4 }), [{ c: 0, s: [{ t: 'a', de: 0, k: 4, a: 4 }] }]);
  const v = junta([], { t: 'a', a: 0, sal: 1 }, { t: 'b', a: 4 }); assert.deepEqual(tramos(v[0].s).map((x) => x.que), ['cruza', 'anda']); assert.deepEqual(tramos(junta([], { t: 'a', a: 9 }, { t: 'b', a: 5 })[0].s).map((x) => x.que), ['cruza']); assert.deepEqual(tramos(junta([], { t: 'a', a: 9 }, { t: 'a', a: 30 })[0].s).map((x) => x.que), ['brinca']);
});
test('caminata: al tirar empieza donde estaba y termina donde quedó', () => {
  let n = 0, pasa = 0; for (let i = 0; i < 160; i++) { const { M, p, op } = mesa(); p.pos = i % 40 % M.tab[0].cas.length; p.vuelta = 2; const de = p.pos; op({ t: 'tirar' }); const v = M.ev?.va; if (!v?.length) { assert.ok(ve(p) === de || p.jail, 'se movió y no se ve'); continue; } n++; assert.equal(v[0].s[0].de, de); assert.equal(v[0].s[0].t, M.tab[0].id); assert.equal(fin(v.at(-1)).a, ve(p)); assert.equal(fin(v.at(-1)).t, p.tab); if (p.sal) { pasa++; assert.equal(ve(p), 0); }
    for (const g of v) for (const s of g.s) { const L = M.tab.find((t) => t.id === s.t).cas.length; assert.equal((((s.de + s.k) % L) + L) % L, s.a); } assert.ok(M.ev.d >= duraVa(v) + 3200, 'le da tiempo'); assert.equal(M.hasta, M.ev.t + M.ev.d); }
  assert.ok(n > 100 && pasa > 3, `${n} ${pasa}`);
});
test('caminata: al cobrar Salida cruza el portal y camina lo que faltaba', () => {
  const { M, p, op } = mesa(); p.sal = 1; p.pos = 5; p.usa = 1; op({ t: 'salida', tab: M.tab[1].id }); assert.equal(p.tab, M.tab[1].id); const v = M.ev.va; assert.deepEqual(tramos(v[0].s).map((x) => x.que).slice(0, 2), ['cruza', 'anda']); assert.equal(v[0].s[1].k, 5); assert.ok(M.ev.lin.some((l) => l.ir && l.v3), 'ya no sale el portal plano');
});
test('caminata: un aviso sin movimiento queda igual que antes', () => { const { M, p, op } = mesa(); p.pos = 0; op({ t: 'ruta', l: M.tab.map((t) => t.id), fija: 1 }); assert.equal(M.ev?.va, undefined); assert.equal(typeof anda, 'function'); });
test('caminata: si alguien mueve a otro, no camina quien jugó', () => { const { M, p, op } = mesa(); const q = M.pl[1]; p.pos = 9; q.pos = 19; p.ofe.push('f06'); M.siete = q.id; op({ t: 'siete', pos: 12 }); assert.equal(q.pos, 12); assert.equal(p.pos, 9); assert.ok(!M.ev?.va?.length); });
test('caminata: con más de 12 de sobra también sigue a pie desde Salida', () => { const l = [{ c: 0, t: 'a', de: 0, k: 14, a: 14 }]; const r = junta(l, { t: 'a', a: 0, sal: 1 }, { t: 'a', a: 14, sal: 0 }, 0); assert.equal(r.at(-1).s.at(-1).a, 14); });