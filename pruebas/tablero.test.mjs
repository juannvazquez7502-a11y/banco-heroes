import test from 'node:test';
import assert from 'node:assert/strict';
import { operar, renta } from '../src/juego.mjs';
import { mesa } from './mesa.mjs';
import { EDICIONES } from '../public/catalogo.mjs';
import { catalogo, billetes, CORRUPCION, SUPERC, BONO, RUEDAS, OFERTAS } from '../public/escrituras.mjs';
import { MAZOS } from '../public/especiales.mjs';

test('cada edición trae escrituras completas', () => {
  for (const e of EDICIONES) {
    const c = catalogo(e.id, e.ini || 1500);
    if (e.id === 't-suerte') { assert.equal(c.cat.length, 0); continue; } // su instructivo no tiene propiedades
    assert.ok(c.cat.length >= 16, e.id); for (const q of c.cat) assert.ok(q.n && q.price > 0 && q.rs.length && (q.k === 'm' || q.rs.every((r) => r > 0)), e.id + q.n);
    if (c.cas) assert.deepEqual(c.cas.filter((x) => typeof x === 'number').sort((a, b) => a - b), c.cat.map((_, i) => i), e.id);
  }
  assert.equal(catalogo('m-super', 1500).cas.length, 32); assert.equal(catalogo('m-clasico', 1500).cas.length, 40);
  assert.equal(catalogo('m-banco15', 15e6).cat[21].price, 4e6);
});

test('comprar del catálogo, renta sola y con grupo, casas', () => {
  const S = mesa(2, {}, [{ ed: 'm-clasico', n: 'C', sim: '$', ini: 1500, sal: 200 }]);
  S.op(0, { t: 'comprar', i: 0 }); S.no(1, { t: 'comprar', i: 0 }, /ya es de J0/); S.no(1, { t: 'comprar', i: 99 }, /donde está tu ficha/);
  assert.equal(S.p(0).bal, 144000); const q = S.M.props[0]; assert.equal(renta(S.M, q), 2);
  S.no(0, { t: 'casa', id: q.id }, /todo el color/); S.op(0, { t: 'comprar', i: 1 });
  assert.equal(renta(S.M, S.M.props[0]), 4); S.op(0, { t: 'casa', id: q.id }); assert.equal(renta(S.M, S.M.props[0]), 10);
  for (const i of [22, 23, 24]) S.op(1, { t: 'comprar', i }); assert.equal(renta(S.M, S.M.props.at(-1)), 100);
  S.op(1, { t: 'comprar', i: 26 }); S.p(0).dado = [3, 4]; assert.equal(renta(S.M, S.M.props.at(-1), S.p(0)), 28);
});

test('ficha: avanza, retrocede, cobra renta sola y pide tablero en Salida', () => {
  const S = mesa(2);
  S.op(1, { t: 'comprar', i: 0 }); S.anda(0, 1);
  assert.equal(S.M.req.length, 1); assert.equal(S.M.req[0].c, 3000);
  S.op(0, { t: 'responder', id: S.M.req[0].id, ok: 1 }); S.anda(0, -3); assert.equal(S.p(0).pos, 30); assert.equal(S.p(0).sal, 0);
  S.anda(0, 4); assert.equal(S.p(0).sal, 0); S.no(0, { t: 'salida', tab: 't1' }, /pasa por Salida/); S.anda(0, 32); assert.equal(S.p(0).sal, 1); S.no(0, { t: 'tirar' }, /Salida/);
  const b = S.p(0).bal; S.op(0, { t: 'salida', tab: 't1' }); assert.equal(S.p(0).bal, b + 20000 + 3500); /* 35 por no haber usado su poder */ assert.equal(S.p(0).pos, 2); assert.equal(S.p(0).tab, 't1');
  S.op(0, { t: 'colocar', pos: 25 }); S.anda(0, 5); assert.equal(S.p(0).jail, 1); assert.equal(S.p(0).pos, 10);
  S.op(0, { t: 'celda', q: 'pagar' }); assert.equal(S.p(0).jail, 0); S.no(0, { t: 'avanzar', n: 3 }, /desconocida/); S.no(0, { t: 'colocar', pos: 'length' });
});

test('intercambio entre tableros y con dinero; no se acepta si algo cambió', () => {
  const S = mesa(3); S.op(1, { t: 'salida', tab: 't1' }); S.op(0, { t: 'comprar', i: 5 }); S.op(1, { t: 'comprar', i: 20 });
  const [a, b] = S.M.props.map((q) => q.id), ids = S.M.pl.map((p) => p.id); S.no(0, { t: 'trato', a: ids[1], doy: [b] }, /no es tuya/);
  S.op(0, { t: 'trato', a: ids[1], doy: [a], pido: [b], dx: 100 }); const id = S.M.tratos[0].id;
  assert.equal(S.ver(2).tratos.length, 0); S.no(2, { t: 'cierre', id, ok: 1 }, /no es para ti/);
  const x = S.p(0).bal, y = S.p(1).bal; S.op(1, { t: 'cierre', id, ok: 1 });
  assert.equal(S.p(0).bal, x - 10000); assert.equal(S.p(1).bal, y + 10000); assert.equal(S.M.props[0].o, ids[1]); assert.equal(S.M.props[1].o, ids[0]);
  S.op(1, { t: 'trato', a: ids[2], doy: [a] }); S.op(1, { t: 'trato', a: ids[0], doy: [a] }); S.op(2, { t: 'cierre', id: S.M.tratos[0].id, ok: 1 }); assert.equal(S.M.tratos.length, 0);
});

test('subasta: solo sube, cobra una vez y también vende lo propio', () => {
  const S = mesa(3); S.op(0, { t: 'subasta', i: 3 }); const id = S.M.sub.id;
  S.op(1, { t: 'puja', id, c: 1000 }); S.no(2, { t: 'puja', id, c: 1000 }, /ofreció más/); S.no(2, { t: 'puja', id, c: 1e9 }, /Te faltan/); S.op(2, { t: 'puja', id, c: 5000 }); S.no(0, { t: 'comprar', i: 3 }, /subastando/);
  const b = S.p(2).bal; S.M.sub.fin = 0; S.op(0, { t: 'cerrar' }); S.op(1, { t: 'cerrar' });
  assert.equal(S.p(2).bal, b - 5000); assert.equal(S.M.props[0].o, S.p(2).id); assert.equal(S.M.props.length, 1);
  S.op(2, { t: 'subasta', prop: S.M.props[0].id }); S.no(2, { t: 'puja', id: S.M.sub.id, c: 9000 }, /lo tuyo/); S.op(0, { t: 'puja', id: S.M.sub.id, c: 9000 });
  const v = S.p(2).bal; S.M.sub.fin = 0; S.op(1, { t: 'cerrar' }); assert.equal(S.p(2).bal, v + 9000); assert.equal(S.M.props[0].o, S.p(0).id);
});

test('expansiones: pozo, auto, Súper Cárcel y escrituras en venta', () => {
  const S = mesa(3, { parada: 1, carcel: 1, venta: 1 }); assert.equal(S.p(0).giros, 2); assert.equal(S.p(0).corr.length, 2); assert.equal(S.p(0).bon.length, 2); assert.equal(S.p(0).bal, 430000); for (const p of S.M.pl) { p.corr = []; p.bon = []; p.vuelta = 3; }
  S.op(0, { t: 'comprar', i: 'e2' }); assert.equal(S.M.pozo, 0); S.M.pozo = 12500; // lo que compras no va al pozo
  S.no(1, { t: 'colocar', pos: 15 }, /administrador/); S.op(0, { t: 'colocar', a: S.p(1).id, pos: 15 }); S.anda(1, 1); assert.equal(S.M.pozo, 0); assert.ok(S.M.tx.some((x) => x.b === S.p(1).id && x.c === 12500)); assert.deepEqual(S.p(1).rul, ['parada']);
  S.p(1).rul = []; S.p(1).sal = 0; S.M.auto = S.p(1).id; const b = S.p(1).bal; S.p(1).usa = 0; S.op(1, { t: 'comprar', i: 15 }); assert.equal(S.p(1).bal, b);
  S.p(0).corr = ['k15']; S.op(0, { t: 'corrupta', id: 'k15', a: S.p(1).id }); assert.equal(S.M.auto, ''); assert.equal(S.p(1).cel, S.p(0).id);
  const [x, y] = [S.p(0).bal, S.p(1).bal]; S.op(1, { t: 'celda', q: 'pagar' }); assert.equal(S.p(0).bal, x + 30000); assert.equal(S.p(1).bal, y - 30000);
  S.p(2).ofe = ['f18']; for (const [i, k] of [[22, 'f'], [26, 's'], ['x0', 'x']]) S.M.props.push({ id: 'z' + i, i, b: 't1', n: 'P' + i, col: 8, k, price: 1, rent: 1, rs: [1, 2, 3, 4], hc: 0, h: 0, mort: 0, o: S.p(2).id });
  S.op(2, { t: 'cerrar' }); assert.equal(S.M.gano, ''); S.M.props.find((q) => q.i === 'e2').o = S.p(2).id; S.op(2, { t: 'cerrar' }); assert.equal(S.M.gano, S.p(2).id); assert.equal(S.ver(0).ranking[0].id, S.p(2).id);
});

test('la ruleta sale sola al caer, frena lo demás y nadie escoge', () => {
  const S = mesa(2, { carcel: 1 }); S.anda(0, 2); assert.deepEqual(S.p(0).rul, ['escape']); S.no(0, { t: 'tirar' }, /gira la ruleta/); S.no(1, { t: 'girar' }, /No te toca/);
  const r = S.op(0, { t: 'girar', i: 0, k: 'robo' }); assert.equal(S.M.ev.rueda.k, 'escape'); assert.equal(S.p(0).rul.length, 0); assert.ok(r);
  const G = mesa(2, { carcel: 1 }); G.p(0).corr = []; G.p(0).pos = 23; G.anda(0, 1); assert.equal(G.p(0).jail, 0); assert.deepEqual(G.p(0).rul, ['escape']);
  const P = mesa(2, { parada: 1 }); P.op(0, { t: 'comprar', i: 0 }); P.anda(0, 1); assert.deepEqual(P.p(0).rul, ['parada']);
  P.p(0).rul = []; P.no(0, { t: 'cai', c: 'F' }, /sale sola/); P.op(1, { t: 'cai', c: 'A' }); assert.deepEqual(P.p(1).rul, ['parada']);
});

test('una pantalla para todos a la vez, que bloquea a la mesa', () => {
  const S = mesa(3), N = S.M; S.op(0, { t: 'tirar' }); const [a, b] = [S.ver(0).ev, S.ver(2).ev]; assert.equal(a.id, b.id); assert.deepEqual(a.dados, b.dados); assert.ok(a.falta > 0 && a.lin.length); assert.ok(!('tmp' in S.M));
  const t = S.M.pl[1].tok; assert.throws(() => operar(structuredClone(S.M), t, { t: 'comprar', i: 0 }, 'z1'), /Espera a que termine/);
  S.M.hasta = 0; assert.equal(S.ver(1).ev, null); assert.ok(N);
});

test('dados: dos, independientes y con signo; retroceden de verdad', () => {
  let neg = 0, mix = 0, atras = 0;
  for (let i = 0; i < 400; i++) { const S = mesa(1); S.p(0).pos = 13; S.p(0).usa = 1; S.op(0, { t: 'tirar' }); const [a, b] = S.p(0).dado; assert.ok([a, b].every((x) => Number.isInteger(x) && x && Math.abs(x) < 7)); neg += (a < 0) + (b < 0); mix += a * b < 0; if (a + b < 0) atras++; if (!S.p(0).jail) assert.equal(S.p(0).pos, 13 + a + b); }
  assert.ok(neg > 120 && neg < 290, 'negativos ' + neg); assert.ok(mix > 50 && atras > 20);
});

test('solo el administrador corrige y nadie escribe una renta inventada', () => {
  const S = mesa(3); S.op(1, { t: 'comprar', i: 15 }); const q = S.M.props[0].id, d = { t: 'renombrar', tab: 't0', i: 15, n: 'Muelle', price: 400, rent: 210 };
  S.no(1, d, /administrador/); S.no(1, { t: 'mover', tab: 't1' }, /administrador/); assert.equal(S.ver(1).manual.length, 0);
  S.op(1, { t: 'cobrar', a: S.p(2).id, prop: q, x: 9999 }); assert.equal(S.M.req[0].c, 20000);
  S.op(0, d); assert.equal(S.M.props[0].rs[0], 210); assert.equal(S.M.props[0].n, 'Muelle');
});

test('Tramposos: la app es solo banco para que se pueda hacer trampa', () => {
  const S = mesa(2, {}, [{ ed: 'm-tramposos', n: 'T', sim: '$', ini: 1500, sal: 200 }]); S.op(0, { t: 'comprar', i: 0 }); const caidas = () => S.M.news.filter((x) => /cayó|pagar/.test(x.m)).length, n = caidas(); // la bolsa puede avisar sola
  S.no(1, { t: 'tirar' }, /en la mesa/); S.op(1, { t: 'caigo', tab: 't0', i: 0 }); assert.equal(S.M.req.length, 0); assert.equal(caidas(), n);
  S.op(0, { t: 'cobrar', a: S.p(1).id, prop: S.M.props[0].id, x: 77 }); assert.equal(S.M.req[0].c, 7700);
});

test('billetes suman el saldo', () => {
  assert.deepEqual(billetes({ ini: 1500, ed: 'm-clasico' }, 1500).l.map((x) => x[1]), [2, 4, 1, 1, 2, 1, 5]);
  for (const [ini, ed, x] of [[1500, 'm-clasico', 1787], [15e6, 'm-banco15', 12340000], [150000, 't-fm150', 87500]]) { const b = billetes({ ini, ed }, x); assert.equal(b.l.reduce((a, [d, n]) => a + d * n, b.r), x); }
});

