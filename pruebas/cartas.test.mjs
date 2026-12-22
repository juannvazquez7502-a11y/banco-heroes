import test from 'node:test';
import assert from 'node:assert/strict';
import { operar, renta } from '../src/juego.mjs';
import { mesa } from './mesa.mjs';
import { EDICIONES } from '../public/catalogo.mjs';
import { catalogo, billetes, CORRUPCION, SUPERC, BONO, RUEDAS, OFERTAS } from '../public/escrituras.mjs';
import { MAZOS } from '../public/especiales.mjs';

test('cada carta de expansión se puede jugar y la privada no sale en la pantalla de todos', () => {
  for (const c of BONO.concat(CORRUPCION, SUPERC, OFERTAS)) {
    const S = mesa(3, { carcel: 1, parada: 1, venta: 1 }), l = { g: 'bon', k: 'corr', s: 'sup', f: 'ofe' }[c[0][0]]; for (const p of S.M.pl) { p.corr = []; p.bon = []; }
    for (const i of [0, 4]) S.op(0, { t: 'comprar', i }); S.p(2).tab = 't1'; S.op(2, { t: 'comprar', i: 22 }); for (const i of [8, 6, 2].concat(c[5] === 'color' ? 3 : [])) S.op(1, { t: 'comprar', i });
    const [a, b, , d, e, f] = S.M.props.map((q) => q.id); S.M.pozo = 30000; S.p(0)[l] = [c[0]]; const suma = () => S.M.pl.reduce((x, p) => x + p.bal, 0);
    if (c[5] === 'hotel') { const q = S.M.props[0]; q.hc = 50; q.rs = [1, 2, 3, 4, 5, 6]; }
    if (c[7] && c[7] !== 'u') { S.no(0, { t: 'corrupta', id: c[0] }, /No tienes/); continue; } if (c[3] === 'auto') { S.no(0, { t: 'corrupta', id: c[0] }, /sola/); continue; }
    if (c[3] === 'renta') { S.op(1, { t: 'cobrar', a: S.p(0).id, prop: d }); const z = S.p(0).bal; S.op(0, { t: 'responder', id: S.M.req[0].id, ok: 1, modo: 'corr', carta: c[0] }); assert.ok(c[5] === 'paga' ? S.p(0).bal > z : S.p(0).bal === z && S.p(1).cel); continue; }
    if (c[5] === 'presos') S.p(1).jail = 1; const z = suma(), n = S.M.props.filter((q) => q.o === S.p(0).id).length;
    S.op(0, { t: 'corrupta', id: c[0], a: S.p(1).id, mia: a, suya: c[5] === 'color' ? f : d, libre: 12, pos: 21, mias: [a, b], suyas: [d, e], col: 4 });
    assert.ok(S.M.ev.lin.length && S.M.ev.cartas.length, c[0]); assert.ok(!S.p(0)[l].includes(c[0]) || ['limpia', 'atajo'].includes(c[5]), c[0]); assert.ok(S.M.pl.every((p) => Number.isInteger(p.bal)), c[0]);
    if (['toma', 'mitad', 'lavado', 'falsa', 'hurto', 'roba', 'uno', 'presos'].includes(c[5])) assert.equal(S.M.props.filter((q) => q.o === S.p(0).id).length, n + 1, c[0]); if (['identidad', 'billete', 'cincuentas', 'chantaje', 'soborno'].includes(c[5])) assert.equal(suma(), z, c[0]);
  }
  const S = mesa(2, { carcel: 1 }); S.p(0).jail = 1; S.op(0, { t: 'celda', q: 'carta' }); assert.equal(S.p(0).most.length, 1); assert.equal(S.ver(1).ev.cartas.length, 0); assert.ok(!JSON.stringify(S.ver(1)).includes(S.p(0).corr.at(-1)) || S.p(1).corr.includes(S.p(0).corr.at(-1)));
  assert.deepEqual([BONO, CORRUPCION, SUPERC, OFERTAS].map((l) => l.length), [14, 19, 12, 20]);
});

test('ruletas: los porcentajes suman 100, se respetan y los premios bajan al salir', () => {
  for (const [k, r] of Object.entries(RUEDAS)) assert.equal(r.s.reduce((a, x) => a + x[4], 0), 100, k);
  const S = mesa(2, { carcel: 1 }), n = [0, 0, 0, 0, 0];
  for (let i = 0; i < 3000; i++) { const p = S.p(0); Object.assign(p, { rul: ['robo'], jail: 0, corr: [], bal: 1e6 }); S.M.sale = {}; S.op(0, { t: 'girar' }); n[S.M.ev.rueda.i]++; }
  RUEDAS.robo.s.forEach((x, i) => assert.ok(Math.abs(n[i] / 30 - x[4]) < 5, x[0] + ' ' + n[i] / 30)); assert.ok(n[0] > n[2] && n[2] > n[4]);
  S.M.sale = { robo: { 4: 3 } }; assert.equal(S.ver(1).ruedas.robo[4], 1); assert.equal(S.ver(1).ruedas.robo[0], 36);
});

test('cartas que se activan solas y tienda sin escoger', () => {
  const S = mesa(3, { carcel: 1, venta: 1 }); for (const p of S.M.pl) p.corr = []; S.p(0).corr = ['k15']; S.p(1).corr = ['k04']; S.op(0, { t: 'corrupta', id: 'k15', a: S.p(1).id }); assert.equal(S.p(1).jail, 0); assert.equal(S.p(0).cel, S.p(1).id);
  S.p(1).corr = ['k09']; const v = S.p(1).bal; S.op(0, { t: 'celda', q: 'pagar' }); assert.equal(S.p(1).bal, v + 45000);
  S.p(0).pos = 23; S.p(0).corr = ['k07']; S.p(0).rul = ['escape']; for (let i = 0; i < 200 && !S.M.pl.some((p) => p.jail); i++) { S.p(0).rul = ['escape']; S.p(0).corr = ['k07']; S.op(0, { t: 'girar' }); } assert.equal(S.p(0).jail, 0); assert.ok(S.p(1).jail || S.p(2).jail);
  for (let i = 0; i < 300; i++) { S.p(0).rul = ['venta']; S.p(0).bal = 1e7; S.M.fin = 0; S.p(0).vuelta = 0; S.op(0, { t: 'girar' }); assert.ok(S.p(0).ofe.length < 4); }
  S.anda(0, 1); S.p(0).rul = []; S.p(0).sal = 0; S.p(0).compra = 0; S.p(0).gratis = 0; S.p(0).pos = 1; S.no(0, { t: 'comprar', i: 9 }, /donde está tu ficha/);
});

test('cartas propias de cada edición: todas se aplican sin error', () => {
  for (const [ed, ms] of Object.entries(MAZOS)) for (const m of ms) {
    assert.ok(EDICIONES.some((e) => e.id === ed), ed); const e = EDICIONES.find((x) => x.id === ed), S = mesa(3, {}, [{ ed, n: ed, sim: '$', ini: e.ini || 1500 }]);
    for (let i = 0; i < m.cartas.length; i++) {
      const p = S.p(i % 3); if (p.jail) Object.assign(p, { jail: 0 }); p.sal = 0; p.usa = 0; S.op(i % 3, { t: 'especial', m: m.id });
      const v = S.ver(i % 3), c = v.cartas.find((x) => x[0] === v.yo.carta); assert.ok(c && c[1] && c[2] && 'meprhtjvnkqX'.includes(c[3]), ed + m.id + i); S.op(i % 3, { t: 'jugar', ...(c[3] === 'X' && c[4] ? { modo: 'nada' } : {}) });
    }
  }
});

test('las cartas de cada edición se pueden jugar en su tablero', () => {
  for (const e of EDICIONES) for (const m of MAZOS[e.id] || []) for (const [n, c] of m.cartas.entries()) {
    const S = mesa(3, {}, [{ ed: e.id, n: e.n, sim: '$', ini: e.ini, sal: e.sal }]), t = S.M.tab[0], id = 't0/' + m.id + '/' + n;
    for (const i of [0, 3]) S.op(0, { t: 'comprar', i }); const col = t.cat[0].col, falta = t.cat.findIndex((q, i) => q.col === col && !S.M.props.some((w) => w.i === i));
    if (c[4] === 'bloque') t.cat.forEach((q, i) => { if (q.col === col && i !== falta && !S.M.props.some((w) => w.i === i)) S.op(0, { t: 'comprar', i }); });
    S.op(1, { t: 'comprar', i: 8 }); S.p(0).carta = id; const q = S.M.props, b = S.p(0).bal, mias = () => S.M.props.filter((w) => w.o === S.p(0).id).length, antes = mias(), libre = c[4] === 'bloque' ? falta : c[5]?.i ?? (c[5]?.c ? t.cat.findIndex((w, i) => c[5].c.includes(w.col) && !q.some((r) => r.i === i)) : 5);
    S.op(0, { t: 'jugar', a: S.p(1).id, mia: q[0].id, suya: c[4] === 'bloque' ? '' : q.at(-1).id, cual: q[0].id, libre, pos: t.cas?.indexOf(5), pasos: 1, si: 1 });
    assert.equal(S.p(0).carta, null, e.id + ' ' + c[0]); assert.ok(S.M.pl.every((x) => Number.isInteger(x.bal)), c[0]);
    if (c[2] === 'm') assert.ok(c[3] > 0 ? S.p(0).bal > b : S.p(0).bal < b, c[0]); if (c[2] === 'j' && c[4]) assert.ok(S.p(0).bal < b && S.p(0).jail, c[0]); if (['bloque', 'roba', 'aero'].includes(c[4])) assert.equal(mias(), antes + 1, c[0]);
  }
});

test('Banco Electrónico Ultimate: la renta sube de nivel con cada visita', () => {
  const S = mesa(2, {}, [{ ed: 'm-ultimate', n: 'U', sim: 'M', ini: 1500, sal: 200 }]); S.op(0, { t: 'comprar', i: 0 }); S.anda(1, 1); assert.equal(S.M.req[0].c, 7000); S.op(1, { t: 'responder', id: S.M.req[0].id, ok: 1 }); assert.equal(renta(S.M, S.M.props[0]), 130);
  S.p(1).pos = 0; S.p(1).baja = 1; S.anda(1, 1); assert.equal(S.M.req[0].c, 7000); S.op(0, { t: 'comprar', i: 1 }); assert.equal(renta(S.M, S.M.props[0]), 370); S.op(0, { t: 'subasta', prop: S.M.props[0].id });
});

test('Turista Marvel: Poder Recargado con el color completo, y casillas con nombre propio', () => {
  const S = mesa(2, {}, [{ ed: 't-marvel', n: 'TM', sim: 'C', ini: 3000 }]), i = S.M.tab[0].cat.findIndex((q) => q.n === 'Iron Man'); S.p(0).h = 'hulk'; S.p(1).h = 'cap'; S.op(0, { t: 'comprar', i }); const id = S.M.props[0].id; assert.equal(renta(S.M, S.M.props[0]), 70); S.no(0, { t: 'casa', id }, /todo el color/);
  const j = S.M.tab[0].cat.findIndex((q, k) => k !== i && q.col === S.M.props[0].col); S.op(0, { t: 'comprar', i: j }); assert.equal(renta(S.M, S.M.props[0]), 140); S.op(0, { t: 'casa', id }); assert.equal(renta(S.M, S.M.props[0]), 700); S.no(0, { t: 'casa', id }, /no se puede/); S.p(1).pos = 26; S.anda(1, 1); assert.ok(S.M.news.some((x) => /cayó en POW/.test(x.m))); S.op(1, { t: 'carcel' }); assert.equal(S.p(1).jail, 1); assert.equal(S.p(1).pos, 8);
});
