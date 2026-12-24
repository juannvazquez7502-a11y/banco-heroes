// Reglas propias de cada caja y sinergias entre cajas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { renta, crear } from '../src/juego.mjs';
import { mesa } from './mesa.mjs';
import { EDICIONES } from '../public/catalogo.mjs';
import { catalogo } from '../public/escrituras.mjs';
import { MAZOS } from '../public/especiales.mjs';
import { CAJA } from '../public/cajas.mjs';
import { SINERGIAS, activas, MULTIVERSO, TAJADA, TESORO, personaje, aerolinea, esPais } from '../public/sinergias.mjs';
import { adapta, deCaja } from '../public/adapta.mjs';

const caja = (id) => { const e = EDICIONES.find((x) => x.id === id); return { ed: id, n: e.n, sim: e.sim, ini: e.ini || 150000, sal: e.sal }; };
const M1 = (id, n = 2, exp = {}) => mesa(n, exp, [caja(id)]), cat = (S, t = 0) => S.M.tab[t].cat, busca = (S, n, t = 0) => cat(S, t).findIndex((q) => q.n === n);
// Le da una propiedad a alguien sin pasar por la compra.
const dale = (S, i, x, t = 0) => { const e = cat(S, t)[x]; S.M.props.push({ id: 'd' + t + '_' + x, i: x, b: 't' + t, n: e.n, col: e.col, k: e.k, price: e.price, rent: e.rs[0], rs: [...e.rs], hc: e.hc, h: 0, mort: 0, o: S.p(i).id, ...(e.hm ? { hm: e.hm } : {}), ...(e.g ? { g: e.g } : {}), ...(e.ab ? { ab: e.ab } : {}) }); return S.M.props.at(-1); };
// Tira hasta que los dados cumplan algo. Cada intento parte del mismo estado.
const tira = (S, i, ok, pon) => { for (let k = 0; k < 600; k++) { pon(S.p(i)); S.op(i, { t: 'tirar' }); if (ok(S.p(i).dado.map(Math.abs))) return; } assert.fail('no salieron esos dados'); };
const par = ([a, b]) => a === b, non = ([a, b]) => a !== b && a !== 6 && b !== 6;
const preso = (x = {}) => (p) => Object.assign(p, { jail: 1, noches: 0, usa: 0, sal: 0, dob: 0, carta: null, imp: 0, rul: [], bal: 1e6, pos: 10, sitio: '', ...x });

test('con mapa, Salida y compras solo donde está la ficha; nada a mano', () => {
  const S = M1('m-super'); assert.throws(() => S.crudo(0, { t: 'salida', tab: 't0' }), /pasa por Salida/); assert.throws(() => S.crudo(0, { t: 'comprar', i: 0 }), /tira los dados/);
  S.anda(0, 1); S.no(0, { t: 'comprar', i: 9 }, /donde está tu ficha/); S.no(0, { t: 'comprar', n: 'Inventada', price: 1, rent: 900, hc: 0, col: 1 }, /solo compras donde cae/); S.op(0, { t: 'comprar', i: 0 }); assert.equal(S.M.props.length, 1);
});

test('si nadie la compra, sale a subasta sola, con el mínimo de su caja', () => {
  const S = M1('m-super', 3); S.anda(0, 1); assert.equal(S.p(0).pend.i, 0); Object.assign(S.p(0), { imp: 0 }); S.op(0, { t: 'tirar' }); assert.equal(S.M.sub.i, 0); assert.equal(S.M.sub.min, 1000);
  S.no(1, { t: 'puja', id: S.M.sub.id, c: 900 }, /empieza en/); S.op(1, { t: 'puja', id: S.M.sub.id, c: 1000 }); S.no(2, { t: 'puja', id: S.M.sub.id, c: 1500 }, /ofreció más/); S.op(2, { t: 'puja', id: S.M.sub.id, c: 2000 });
  S.M.sub.fin = 0; S.op(0, { t: 'cerrar' }); assert.equal(S.M.props[0].o, S.p(2).id);
  for (const [id, min] of [['m-ultimate', 2000], ['m-hoy', 2000], ['m-banco15', 1000], ['m-empire', 7500], ['m-mario', 0]]) { const Z = M1(id, 3), l = Z.M.tab[0].cas; if (l) Z.anda(0, l.indexOf(0)); else { Z.p(0).usa = 1; Z.op(0, { t: 'caigo', tab: 't0', i: 0 }); } Z.p(0).rul = []; Z.p(0).imp = 0; Z.op(0, { t: 'tirar' }); if (min) assert.equal(Z.M.sub.min, min, id); assert.ok(Z.M.sub, id); }
  const F = M1('t-marvel', 3); F.anda(0, 1); assert.equal(F.p(0).pend, null);
});

test('la renta no se rechaza, el dueño sí la cancela y con deudas no se tira', () => {
  const S = M1('m-clasico'); S.op(1, { t: 'comprar', i: 0 }); S.anda(0, 1); const id = S.M.req[0].id; S.no(0, { t: 'responder', id }, /no se rechaza/); S.no(0, { t: 'tirar' }, /paga la renta/); S.op(1, { t: 'responder', id }); assert.equal(S.M.req.length, 0); S.op(0, { t: 'tirar' });
  const I = M1('m-clasico'); I.anda(0, 4); assert.equal(I.p(0).imp, 1); I.no(0, { t: 'tirar' }, /lo que pide tu casilla/); I.op(0, { t: 'impuesto' }); assert.equal(I.p(0).imp, 0); I.op(0, { t: 'tirar' });
  const D = M1('m-clasico'); dale(D, 0, 0); D.p(0).bal = -100; D.no(0, { t: 'tirar' }, /En deuda|deuda/i); D.M.props = []; D.op(0, { t: 'tirar' });
});

test('el pozo no junta compras, subastas ni construcciones', () => {
  const S = M1('m-clasico', 2, { parada: 1 }); S.op(0, { t: 'comprar', i: 0 }); S.op(0, { t: 'comprar', i: 1 }); S.op(0, { t: 'casa', id: S.M.props[0].id }); assert.equal(S.M.pozo, 0); S.p(0).rul = []; S.p(0).giros = 0; S.anda(0, 4); S.op(0, { t: 'impuesto' }); assert.equal(S.M.pozo, 20000);
});

test('cárcel: el último turno cobra y avanza, sale gratis o vuelve a tirar, según la caja', () => {
  for (const [id, sale, cobra] of [['m-clasico', 0, 5000], ['m-super', 0, 10000], ['m-empire', 0, 7500], ['t-fm150', 0, 5000]]) { const S = M1(id); tira(S, 0, non, preso({ noches: 2 })); assert.equal(S.p(0).jail, sale, id); assert.ok(S.M.tx.some((x) => x.por === 'Salir de la cárcel' && x.c === cobra), id + JSON.stringify(S.M.tx.slice(0, 4))); }
  for (const id of ['t-monte', 't-mex', 't-dbz']) { const S = M1(id); tira(S, 0, non, preso({ noches: 2 })); assert.equal(S.p(0).jail, 0, id); assert.ok(!S.M.tx.some((x) => x.por === 'Salir de la cárcel'), id); }
  const E = M1('m-spider'); tira(E, 0, non, preso({ noches: 2, pos: 8 })); assert.equal(E.p(0).jail, 0); assert.equal(E.p(0).pos, 8); assert.ok(E.M.tx.some((x) => x.por === 'Salir de la cárcel'));
  const J = M1('m-junior'); tira(J, 0, par, preso()); assert.equal(J.M.tx.some((x) => x.por === 'Salir de la cárcel'), true);
});

test('dobles: no sacan de Groenlandia ni de Detenido; Novelty paga y Turista Marvel encierra al segundo', () => {
  for (const id of ['t-monte', 't-fm', 't-mex']) { const S = M1(id); tira(S, 0, par, preso()); assert.equal(S.p(0).jail, 1, id); } const C = M1('m-clasico'); tira(C, 0, par, preso()); assert.equal(C.p(0).jail, 0);
  const libre = (dob) => (p) => Object.assign(p, { jail: 0, sal: 0, dob, carta: null, imp: 0, rul: [], pos: 12, usa: 0, bal: 1e6 });
  const V = M1('t-marvel'); tira(V, 0, par, libre(1)); assert.equal(V.p(0).jail, 1); assert.equal(V.p(0).pos, 8); const K = M1('m-clasico'); tira(K, 0, par, libre(2)); assert.equal(K.p(0).jail, 1);
  const N = M1('t-novelty'); tira(N, 0, par, libre(2)); assert.ok(N.M.tx.some((x) => x.por === 'Tres dobles seguidos' && x.c === 50000));
});

test('no se sale gratis de la cárcel, salvo con la carta de tu caja', () => {
  for (const id of ['m-super', 't-marvel', 't-fm150']) { const S = M1(id); S.p(0).jail = 1; S.no(0, { t: 'carcel' }, /No puedes salir así/); } const S = M1('t-fm'); S.p(0).jail = 1; S.op(0, { t: 'carcel' }); assert.equal(S.p(0).jail, 0);
  const V = M1('t-marvel'); V.p(0).jail = 1; V.no(0, { t: 'celda', q: 'pagar' }, /no se sale pagando/);
});

test('preso no cobra ni puja donde la caja lo dice', () => {
  for (const [id, cobra, puja] of [['m-super', 0, 0], ['m-ultimate', 0, 0], ['m-hoy', 0, 0], ['t-marvel', 0, 1], ['m-clasico', 1, 1], ['t-fm150', 1, 1]]) { const S = M1(id, 3); dale(S, 1, 0); S.p(1).jail = 1; S.anda(0, S.M.tab[0].cas.indexOf(0)); assert.equal(S.M.req.length, cobra, id);
    S.M.req = []; Object.assign(S.p(0), { rul: [], imp: 0 }); S.op(0, { t: 'subasta', i: 2 + (id === 'm-hoy' ? 1 : 0) , ...(S.p(0).usa = 0, {}) }); const o = { t: 'puja', id: S.M.sub.id, c: S.M.sub.min }; if (puja) S.op(1, o); else S.no(1, o, /En la cárcel no puedes ofrecer/); }
});

test('hipotecas: 10 % al recibir, sin hipoteca donde no hay y se vende al banco', () => {
  const S = M1('t-fm150'), q = dale(S, 0, 0), v = S.p(1).bal; q.mort = 1; S.op(0, { t: 'trato', a: S.p(1).id, doy: [q.id] }); S.op(1, { t: 'cierre', id: S.M.tratos[0].id, ok: 1 }); assert.equal(v - S.p(1).bal, Math.round(q.price * 0.05));
  for (const id of ['m-super', 't-marvel', 'm-mario']) { const Z = M1(id), z = dale(Z, 0, 0); Z.no(0, { t: 'hipoteca', id: z.id }, /no hay hipotecas/); const b = Z.p(0).bal; Z.op(0, { t: 'alBanco', id: z.id }); assert.ok(Z.p(0).bal > b, id); assert.equal(Z.M.props.length, 0); }
  const F = M1('t-fm'), f = dale(F, 0, 0), b = F.p(0).bal; f.mort = 1; F.op(0, { t: 'alBanco', id: f.id }); assert.equal(F.p(0).bal - b, f.price * 50); const C = M1('m-clasico'); C.no(0, { t: 'alBanco', id: dale(C, 0, 0).id }, /hipotécala/);
});

test('no se vende, cambia ni hipoteca si otra del color tiene casas; el hotel se vende aunque no haya 4 casas', () => {
  const S = M1('m-clasico'), a = dale(S, 0, 0), b = dale(S, 0, 1); a.h = 1; S.no(0, { t: 'hipoteca', id: b.id }, /construcciones de/); S.no(0, { t: 'subasta', prop: b.id }, /construcciones de/); S.no(0, { t: 'trato', a: S.p(1).id, doy: [b.id] }, /construcciones de/);
  a.h = 5; b.h = 5; let k = 0; for (const i of [2, 3, 4, 5, 6, 7, 8]) { const z = dale(S, 1, i); if (z.k === 'c' && k < 30) { z.h = Math.min(4, 30 - k); k += z.h; } } for (const i of [9, 10, 11, 12]) { const z = dale(S, 1, i); if (z.k === 'c' && k < 30) { z.h = Math.min(4, 30 - k); k += z.h; } } assert.equal(S.ver(0).reserva.t0[0], 2);
  const v = S.p(0).bal; S.op(0, { t: 'casa', id: a.id, vende: 1 }); assert.equal(S.M.props[0].h, 2); assert.equal(S.ver(0).reserva.t0[0], 0); assert.equal(S.p(0).bal - v, 3 * a.hc * 50);
});

test('liberar una vaquita incompleta solo cobra lo que tiene dueño', () => {
  const S = M1('m-clasico'), q = dale(S, 0, 21); q.s = { [S.p(0).id]: 60 }; q.mort = 1; const b = S.p(0).bal; S.op(0, { t: 'hipoteca', id: q.id }); assert.equal(b - S.p(0).bal, Math.round(q.price * 55 * 0.6));
});

test('en cajas sin hipotecas, el único socio de una vaquita se la puede dejar al banco', () => {
  const S = M1('m-super'), q = dale(S, 0, 0); q.s = { [S.p(0).id]: 40 }; S.p(0).bal = -100; S.no(0, { t: 'tirar' }, /deuda/); S.op(0, { t: 'salirse', id: q.id }); assert.equal(S.M.props.length, 0); assert.equal(S.M.vaca, null); assert.ok(S.p(0).bal > 0);
});

test('si no alcanza para el impuesto o la renta, se le vende al banco y se sigue jugando', () => {
  const S = M1('m-hoy'), q = dale(S, 0, cat(S).reduce((a, e, k, l) => (e.price > l[a].price ? k : a), 0)), p = S.p(0), pos = S.M.tab[0].cas.findIndex((x) => x === 'I' || x === 'L'); S.no(0, { t: 'alBanco', id: q.id }, /no te alcanza/);
  p.pos = pos; p.hecho = 0; p.imp = 1; p.bal = 100; S.no(0, { t: 'tirar' }, /Primero paga/); S.no(0, { t: 'impuesto' }, /faltan/); assert.equal(S.ver(0).yo.apu, 1); S.op(0, { t: 'alBanco', id: q.id }); S.op(0, { t: 'impuesto' }); assert.equal(S.p(0).imp, 0); assert.ok(S.p(0).bal >= 0); assert.equal(S.ver(0).yo.apu, 0);
  const R = M1('m-hoy'), a = dale(R, 0, 0), b = dale(R, 1, 1); R.p(0).bal = 100; R.M.req.push({ id: 'z', a: R.p(0).id, de: R.p(1).id, c: 5000, por: 'Renta', prop: b.id, auto: 1 }); R.no(0, { t: 'responder', id: 'z', ok: 1 }, /faltan/); R.op(0, { t: 'alBanco', id: a.id }); R.op(0, { t: 'responder', id: 'z', ok: 1 }); assert.equal(R.M.req.length, 0);
  const J = M1('m-hoy'), h = dale(J, 0, 0); J.p(0).jail = 1; J.p(0).bal = 5000; assert.equal(J.ver(0).yo.apu, 1); J.op(0, { t: 'alBanco', id: h.id }); J.op(0, { t: 'celda', q: 'pagar' }); assert.equal(J.p(0).jail, 0);
  const L = M1('m-hoy'), z = L.p(0); z.imp = 1; z.pos = 0; z.usa = 1; z.hecho = 1; L.op(0, { t: 'tirar' }); // si algo te movió de la casilla, ya no debes ese impuesto
});

test('bancarrota: si debes renta, todo es de quien le debes; si no, vuelve al banco', () => {
  const S = M1('m-clasico', 3), a = dale(S, 0, 0); dale(S, 1, 21); a.h = 2; S.p(0).held = ['b17']; S.M.deck = S.M.deck.filter((x) => x !== 'b17'); S.M.req.push({ id: 'rz', de: S.p(1).id, a: S.p(0).id, c: 9e6, por: 'Renta', prop: S.M.props[1].id, venta: 0, auto: 1, t: 1 }); const [x, y] = [S.p(0).bal, S.p(1).bal];
  S.op(0, { t: 'bancarrota' }); assert.equal(S.p(1).bal, y + x + a.hc * 100); assert.equal(S.M.props[0].o, S.p(1).id); assert.equal(S.M.props[0].h, 0); assert.deepEqual(S.p(1).held, ['b17']);
  const Z = M1('m-clasico', 3); dale(Z, 0, 0); Z.op(0, { t: 'bancarrota' }); assert.equal(Z.M.props.length, 0);
});

test('Turista Marvel, segunda edición: Inicio, Portal, BANG, gemas, lugares y tarjetas', () => {
  const S = M1('t-marvel', 3), t = S.M.tab[0]; assert.deepEqual([t.ini, t.sal], [1500, 200]);
  S.p(0).pow = 0; S.p(0).pos = 30; S.anda(0, 2); assert.equal(S.p(0).sal, 2); let b = S.p(0).bal; S.op(0, { t: 'salida', tab: 't0' }); assert.equal(S.p(0).bal, b + 40000); S.p(0).pow = 0; S.p(0).pos = 31; S.anda(0, 2); b = S.p(0).bal; S.op(0, { t: 'salida', tab: 't0' }); assert.equal(S.p(0).bal, b + 20000);
  S.p(0).pos = 23; b = S.p(0).bal; S.anda(0, 1); assert.deepEqual([S.p(0).pos, S.p(0).sal, b - S.p(0).bal], [0, 0, 20000]);
  S.p(1).pos = 10; S.anda(1, 1); S.op(1, { t: 'banco', x: 80, por: 'Perdí la pelea' }); assert.equal(S.M.bang, 8000); S.p(0).pos = 15; b = S.p(0).bal; S.anda(0, 1); assert.equal(S.p(0).bal, b + 8000); assert.equal(S.M.bang, 0);
  S.p(0).pos = 7; S.anda(0, 1); assert.equal(S.p(0).jail, 1);
  const l = t.cat.map((q, i) => i).filter((i) => t.cat[i].k === 'f'); assert.equal(l.length, 4); l.forEach((i, k) => { const q = dale(S, 1, i); assert.equal(renta(S.M, q), [20, 50, 100, 150][k]); });
  for (const [n, r] of [['Hawkeye', [60, 180, 600, 370]], ['Winter Soldier', [40, 80, 400, 290]], ['Vision', [50, 100, 500, 320]], ['Rocket Raccoon', [20, 60, 200, 220]], ['Iron Man', [70, 140, 700, 550]]]) { const q = t.cat[busca(S, n)]; assert.deepEqual([q.rs[0], q.g, q.rs[1], q.price], r, n); }
});

test('gemas del tablero: el dado decide y cada una hace lo suyo', () => {
  const vistas = new Set(); for (let k = 0; k < 300 && vistas.size < 6; k++) {
    const S = mesa(3, {}, [caja('t-marvel')]), [a, b] = [S.p(0).bal, S.p(1).bal]; S.p(0).pos = 4; S.M.tmp = { lin: [], cartas: [] }; S.anda(0, 1); const n = S.M.tmp.cartas[0].t; vistas.add(n); const p = S.p(0);
    if (/Espacio/.test(n)) { assert.equal(p.inv.espacio.v, 1); delete S.M.tmp; p.jail = 1; S.op(0, { t: 'celda', q: 'gema' }); assert.equal(S.p(0).jail, 0); assert.equal(S.p(0).inv.espacio, undefined); } if (/Realidad/.test(n)) assert.equal(p.inv.realidad.v, 1);
    if (/Alma/.test(n)) assert.equal(p.gratis, 1); if (/Poder/.test(n)) { assert.equal(p.obra, 1); delete S.M.tmp; const q = dale(S, 0, 0); S.op(0, { t: 'casa', id: q.id }); assert.equal(S.M.props[0].h, 1); assert.equal(S.p(0).obra, 0); } if (/Tiempo/.test(n)) { assert.equal(p.pos, 0); assert.ok((p.bal - a) % 20000 === 0 && p.bal > a); } if (/Mente/.test(n)) assert.deepEqual([p.bal - a, b - S.p(1).bal], [10000, 5000]);
  } assert.equal(vistas.size, 6);
});

test('casillas y datos propios de otras cajas', () => {
  const E = M1('m-empire'); assert.ok(cat(E).every((q) => q.price >= 1000)); const b = E.p(0).bal; E.p(0).pow = 0; E.p(0).sal = 1; E.op(0, { t: 'salida', tab: 't0', torre: 200000 }); assert.equal(E.p(0).bal - b, 30000);
  const H = M1('m-hoy15'); H.p(0).pos = 3; H.anda(0, 1); let x = H.p(0).bal; H.op(0, { t: 'impuesto', diez: 1 }); assert.equal(x - H.p(0).bal, Math.round(x / 10));
  const J = M1('m-junior'); J.anda(0, J.M.tab[0].cas.indexOf(0)); assert.equal(J.M.props[0].o, J.p(0).id);
  const X = M1('t-mex'), pos = X.M.tab[0].cas.indexOf('C'); X.p(0).pos = pos - 1; X.anda(0, 1); assert.equal(X.p(0).jail, 1); X.op(0, { t: 'celda', q: 'pagar' }); assert.deepEqual([X.p(0).pos, X.p(0).sal], [0, 0]); X.p(0).pos = 29; x = X.p(0).bal; X.anda(0, 1); assert.deepEqual([X.p(0).sitio, x - X.p(0).bal], ['marias', 10000]); X.no(0, { t: 'subasta', i: 0 }, /Islas Marías/);
  const W = M1('m-wakanda'); W.p(0).pos = 3; W.anda(0, 1); W.no(0, { t: 'tramo', n: 8 }, /1 a 7/); W.op(0, { t: 'tramo', n: 2 }); assert.equal(W.p(0).pos, 6);
  const K = M1('m-spider'), v = K.M.tab[0].cas.indexOf('V'); K.p(0).pos = v - 1; K.anda(0, 1); x = K.p(0).bal; K.op(0, { t: 'volar', i: 0 }); assert.equal(K.p(0).bal, x);
  const L = M1('m-millonario'); L.p(0).sal = 1; L.op(0, { t: 'salida', tab: 't0', sube: 1 }); assert.equal(L.p(0).est, 1); assert.equal(catalogo('t-suerte', 5e7).cat.length, 0); assert.equal(catalogo('m-tramposos', 1500).cat.length, 22); assert.deepEqual(MAZOS['t-fm150'].map((m) => m.n), ['FAX', 'E-MAIL']);
  for (const id of Object.keys(CAJA)) assert.ok(EDICIONES.some((e) => e.id === id), id);
});

test('lo escrito coincide con lo que cobra el banco', () => {
  const de = (id) => adapta(deCaja(id)).map((x) => x.join(' ')).join(' '); assert.match(de('t-marvel'), /C400 si caes justo/); assert.match(de('t-marvel'), /dos dobles seguidos/); { const N = crear('ABCDE', [caja('t-marvel')], { eq: 1 }), r = N.tab[0].cat.find((q) => q.k === 'f').rs.map((x) => 'C' + x.toLocaleString('es-MX')); assert.ok(de('t-marvel').includes(`${r.slice(0, -1).join(', ')} y ${r.at(-1)}`), r.join()); } assert.doesNotMatch(de('t-marvel'), /aunque no tengas todo el color/); assert.match(de('m-super'), /subasta sola desde M10/); assert.match(de('m-super'), /no hay hipotecas/); assert.match(de('t-fm'), /quedas libre sin pagar/); for (const e of EDICIONES) assert.doesNotMatch(de(e.id), /undefined|NaN/, e.id);
});

// --- Sinergias. Mesa del dueño: Súper Banco, Turista Marvel y Fotorama de 150,000.
const DUEÑO = ['m-super', 't-marvel', 't-fm150'].map(caja), tres = (n = 3) => mesa(n, {}, DUEÑO), limpia = (S) => S.M.pl.forEach((p, i) => { p.h = ['hulk', 'panther', 'strange', 'thor'][i]; });

test('sinergias: qué se activa en cada mesa', () => {
  assert.ok(SINERGIAS.length >= 6 && SINERGIAS.length <= 8); const k = (l) => activas(l.map((ed) => deCaja(ed))).map((s) => s[0]);
  for (const f of ['t-fm', 't-fm150']) assert.ok(k(['m-super', 't-marvel', f]).length >= 6, f); assert.ok(!k(['m-clasico']).includes('gemas')); assert.ok(!k(['m-empire', 't-fm150']).includes('aerolinea'));
  for (const h of ['cap', 'spider', 'thor', 'strange', 'iron']) assert.ok(deCaja('t-marvel').cat.some((q) => personaje('t-marvel', q.n) === h), h); for (const id of ['t-fm', 't-fm150', 't-monte']) assert.ok(deCaja(id).cat.some((q) => aerolinea(id, q)) && deCaja(id).cat.some((q) => esPais(id, q.n, 'Estados Unidos')), id);
});

test('Multiverso: tu héroe y su tarjeta suben la renta 50 %, sin acumular, y el cobro usa lo mismo', () => {
  const S = tres(), q = dale(S, 0, busca(S, 'Thor', 1), 1); limpia(S); assert.equal(renta(S.M, q), 60); S.p(0).h = 'thor'; assert.equal(renta(S.M, q), 60 * (1 + MULTIVERSO / 100)); assert.equal(S.ver(0).props[0].multi, 1);
  S.p(1).tab = 't1'; S.anda(1, S.M.tab[1].cas.indexOf(q.i)); assert.equal(S.M.req[0].c, 9000); q.mort = 1; assert.equal(renta(S.M, q), 60); q.mort = 0; q.s = { [S.p(0).id]: 50 }; assert.equal(renta(S.M, q), 60); delete q.s; S.M.sin = 0; assert.equal(renta(S.M, q), 60);
  const D = mesa(2, {}, [caja('t-marvel'), caja('m-avengers')]); limpia(D); const a = dale(D, 0, busca(D, 'Thor'), 0), i = cat(D, 1).findIndex((e) => personaje('m-avengers', e.n) === 'thor'); if (i >= 0) { dale(D, 0, i, 1); assert.equal(renta(D.M, a), 90); }
});

test('Doble recarga: poner Poder Recargado recarga el poder del héroe, una vez por vuelta', () => {
  const S = tres(); limpia(S); const col = cat(S, 1)[0].col, l = cat(S, 1).map((q, i) => i).filter((i) => cat(S, 1)[i].col === col && cat(S, 1)[i].k === 'c'), q = l.map((i) => dale(S, 0, i, 1)); S.p(0).pow = 0; S.op(0, { t: 'casa', id: q[0].id }); assert.equal(S.p(0).pow, 1); S.p(0).pow = 0; S.op(0, { t: 'casa', id: q[1].id }); assert.equal(S.p(0).pow, 0);
  const id = q[0].id; S.p(0).vuelta++; S.op(0, { t: 'casa', id, vende: 1 }); S.op(0, { t: 'casa', id }); assert.equal(S.p(0).pow, 0, 'vender y volver a comprar no recarga');
});

test('Eres digno: arrebatar cuesta 60 % en lugar de 30 %', () => {
  const S = tres(); limpia(S); S.M.joya.martillo = { o: S.p(0).id, p: 10000, t: -1 }; assert.equal(S.ver(1).joya.martillo.p, 13000); dale(S, 0, busca(S, 'Thor', 1), 1); assert.deepEqual([S.ver(1).joya.martillo.p, S.ver(1).joya.martillo.digno], [16000, 1]); const b = S.p(0).bal; S.op(1, { t: 'joya', k: 'martillo', p: 16000 }); assert.equal(S.p(0).bal, b + 16000);
});

test('Vuelas con mi aerolínea: le toca a quien tiene más; gratis si eres tú; con empate, al banco', () => {
  const S = tres(); limpia(S); const f = cat(S, 2).map((q, i) => i).filter((i) => aerolinea('t-fm150', cat(S, 2)[i])); dale(S, 1, f[0], 2); const v = S.M.tab[0].cas.indexOf('V'), cae = (i) => { Object.assign(S.p(i), { pos: v - 1, sal: 0, rul: [], imp: 0 }); S.anda(i, 1); };
  cae(0); let [a, b] = [S.p(0).bal, S.p(1).bal]; S.op(0, { t: 'volar', i: 0 }); assert.deepEqual([a - S.p(0).bal, S.p(1).bal - b], [10000, 10000]); cae(1); b = S.p(1).bal; S.op(1, { t: 'volar', i: 0 }); assert.equal(S.p(1).bal, b); dale(S, 2, f[1], 2); cae(0); b = S.p(1).bal; S.op(0, { t: 'volar', i: 0 }); assert.equal(S.p(1).bal, b);
});

test('Tajada del país: 10 % sale del dueño de la ciudad y nadie paga de más', () => {
  const S = tres(); limpia(S); const q = dale(S, 0, 0), i = cat(S, 2).findIndex((e) => esPais('t-fm150', e.n, 'Estados Unidos')); dale(S, 1, i, 2); S.anda(2, S.M.tab[0].cas.indexOf(0)); const r = S.M.req[0], b = S.M.pl.map((p) => p.bal), z = Math.floor((r.c * TAJADA) / 100), g = S.op(2, { t: 'responder', id: r.id, ok: 1 }); assert.deepEqual(S.M.pl.map((p, k) => p.bal - b[k]), [r.c - z, z, -r.c]); assert.equal(S.M.tx.find((x) => x.f === g.folio).c, r.c); assert.ok(q);
});

test('Vuelta al mundo: solo gana el primero que cobra Salida en todos los tableros', () => {
  const S = tres(); for (const i of [0, 1]) for (const t of ['t0', 't1', 't2']) { Object.assign(S.p(i), { tab: t, pos: 0, sal: 1, rul: [], imp: 0, usa: 1, jail: 0, carta: null }); S.op(i, { t: 'salida', tab: t }); } assert.equal(S.M.vm, S.p(0).id); assert.deepEqual([S.p(0).gratis, S.p(1).gratis], [1, 0]);
});

test('mesas viejas: siguen abriendo, sin sinergias hasta que el administrador las prende', () => {
  const S = tres(); delete S.M.sin; for (const k of ['bang', 'term', 'cola', 'fort', 'vm']) delete S.M[k]; for (const p of S.M.pl) for (const k of ['sitio', 'pend', 'imp', 'est', 'fort', 'rec', 'vm']) delete p[k]; assert.equal(S.ver(0).sin, 0); S.no(1, { t: 'expansion', id: 'sinergias' }, /quien creó/); S.op(0, { t: 'expansion', id: 'sinergias' }); assert.equal(S.ver(0).sin, 1); S.op(0, { t: 'tirar' });
});
