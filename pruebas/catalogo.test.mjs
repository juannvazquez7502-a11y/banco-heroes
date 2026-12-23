// Catálogo a mano: comprar sin QR ni dados de la app, sin que la app pierda la casilla.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mesa } from './mesa.mjs';
const L = [{ ed: 'm-super', n: 'Súper', ini: 1500, sal: 200 }, { ed: 't-marvel', n: 'Marvel', ini: 1500, sal: 200 }, { ed: 't-fm', n: 'Mundial', ini: 1500, sal: 200 }];
test('Escoge su casilla sin tirar, compra, y la app sigue contando desde ahí', () => {
  const S = mesa(3, {}, L), c = S.M.tab[0].cas, x = c.indexOf(6); assert.throws(() => S.crudo(0, { t: 'comprar', i: 6 }), /tira los dados/);
  S.crudo(0, { t: 'aqui', tab: 't0', i: 6 }); assert.equal(S.p(0).pos, x); S.crudo(0, { t: 'comprar', i: 6 }); assert.equal(S.M.props[0].o, S.p(0).id); S.anda(0, 3); assert.equal(S.p(0).pos, x + 3);
});
test('Corrige una casilla equivocada y no deja subasta de la anterior', () => {
  const S = mesa(3, {}, L), c = S.M.tab[0].cas; S.anda(0, c.indexOf(0)); assert.equal(S.p(0).pend?.i, 0); S.crudo(0, { t: 'aqui', tab: 't0', i: 3 }); assert.equal(S.p(0).pend?.i, 3); assert.equal(S.p(0).pos, c.indexOf(3)); assert.throws(() => S.crudo(0, { t: 'comprar', i: 0 }), /donde está tu ficha/);
});
test('Pasa a otro juego y avisa a todos; en tableros sin mapa también compra', () => {
  const S = mesa(3, {}, L); S.crudo(0, { t: 'aqui', tab: 't1', i: 5 }); assert.equal(S.p(0).tab, 't1'); assert.equal(S.p(0).pos, S.M.tab[1].cas.indexOf(5)); assert.match(JSON.stringify(S.ver(1)), /a mano/); S.crudo(0, { t: 'comprar', i: 5 });
  S.crudo(0, { t: 'aqui', tab: 't2', i: 4 }); S.crudo(0, { t: 'comprar', i: 4 }); assert.equal(S.M.props.length, 2); S.crudo(1, { t: 'aqui', tab: 't2', i: 4 }); assert.equal(S.M.req.length, 1);
});
test('Si tiene dueño paga una sola vez, y no sirve para escaparse', () => {
  const S = mesa(3, {}, L); S.crudo(0, { t: 'aqui', tab: 't0', i: 6 }); S.crudo(0, { t: 'comprar', i: 6 }); S.crudo(1, { t: 'aqui', tab: 't0', i: 6 }); assert.equal(S.M.req.length, 1);
  assert.throws(() => S.crudo(1, { t: 'aqui', tab: 't0', i: 2 }), /renta que debes/); S.crudo(1, { t: 'responder', id: S.M.req[0].id, ok: 1 }); S.crudo(1, { t: 'aqui', tab: 't0', i: 6 }); assert.equal(S.M.req.length, 0);
  S.p(1).sal = 1; assert.throws(() => S.crudo(1, { t: 'aqui', tab: 't0', i: 2 }), /Salida/); S.p(1).sal = 0; S.p(1).jail = 1; assert.throws(() => S.crudo(1, { t: 'aqui', tab: 't0', i: 2 }), /cárcel/);
  for (const o of [{ i: 99 }, { i: 'x9' }, { pos: 99 }, { pos: -1 }, {}, { i: '6' }]) assert.throws(() => S.crudo(2, { t: 'aqui', tab: 't0', ...o }), /no está en este tablero/);
});
test('Todas las tarjetas de todas las cajas se alcanzan por color', async () => {
  const { EDICIONES } = await import('../public/catalogo.mjs'); let n = 0;
  for (const e of EDICIONES) { const S = mesa(2, {}, [{ ed: e.id, n: e.n, ini: 1500, sal: 200 }]), t = S.M.tab[0]; for (let i = 0; i < t.cat.length; i++) { const N = structuredClone(S.M); if (t.cas) assert.ok(t.cas.includes(i), `${e.id} ${i}`); assert.ok(t.cat[i].col >= 0 && t.cat[i].col < 12); n++; if (i % 5 === 0) { const Z = mesa(2, {}, [{ ed: e.id, n: e.n, ini: 1500, sal: 200 }]); Z.crudo(0, { t: 'aqui', tab: 't0', i }); if (t.cas) assert.equal(Z.p(0).pos, t.cas.indexOf(i)); } } } assert.ok(n > 500);
});
test('Turista Marvel holográfico: mapa, rentas, artefactos, Portal y sinergias', async () => {
  const { EDICIONES } = await import('../public/catalogo.mjs'), { renta } = await import('../src/juego.mjs'), { activas, personaje } = await import('../public/sinergias.mjs'), e = EDICIONES.find((x) => x.id === 't-marvel3');
  const S = mesa(2, {}, [{ ed: e.id, n: e.n, sim: e.sim, ini: e.ini, sal: e.sal }]), t = S.M.tab[0], C = (n) => t.cat.findIndex((q) => q.n === n); S.M.pl.forEach((p, i) => { p.h = ['hulk', 'panther'][i]; p.bal = 1e8; p.vuelta = 1; });
  assert.equal(t.cas.length, 32); assert.deepEqual([1, 9, 14, 28, 29, 31].map((i) => t.cat[t.cas[i]].n), ['Gamora', 'Ms. Marvel', 'Cyclops', 'Asgard', 'Thor', 'Capitán América']); assert.equal(t.cat.filter((q) => q.k === 'c').length, 20);
  const en = (n) => S.M.props.find((q) => q.i === C(n)), toma = (n) => { S.crudo(0, { t: 'aqui', tab: 't0', i: C(n) }); S.crudo(0, { t: 'comprar', i: C(n) }); };
  toma('Capitana Marvel'); assert.equal(renta(S.M, en('Capitana Marvel')), 70); toma('Ms. Marvel'); assert.equal(renta(S.M, en('Capitana Marvel')), 140);
  S.crudo(0, { t: 'casa', id: en('Capitana Marvel').id }); assert.equal(renta(S.M, en('Capitana Marvel')), 700);
  for (let k = 0; k < 20; k++) { S.p(1).pos = 4; S.p(1).usa = 1; S.crudo(1, { t: 'aqui', tab: 't0', pos: 5 }); assert.match(JSON.stringify(S.ver(0)), /le tocó /); assert.ok(!S.p(1).inv.espacio); } S.M.art = {};
  S.crudo(1, { t: 'aqui', tab: 't0', pos: 11 }); S.crudo(1, { t: 'aqui', tab: 't0', pos: 24 }); assert.equal(S.p(1).pos, 0);
  const k = activas([t]).map((x) => x[0]); assert.ok(k.includes('multiverso') && k.includes('recarga') && !k.includes('gemas')); assert.equal(personaje('t-marvel3', 'Ms. Marvel'), undefined); assert.equal(personaje('t-marvel3', 'Thor'), 'thor');
});
