// Trampas que ya no se pueden hacer con Negocios, la Bolsa y la lotería.
import test from 'node:test'; import assert from 'node:assert/strict'; import { mesa } from './mesa.mjs';
import { ver, precios } from '../src/juego.mjs'; import { sorteoUI } from '../public/sorteo.mjs'; import { reglas } from '../public/reglas.mjs';
const TODO = { eq: 1, neg: { emp: 1, cre: 1, aho: 1, bar: 1 } }, tab = (ed) => [{ ed, n: ed, sim: 'M', ini: ed === 't-mex' ? 200000 : 1500 }];
const nueva = (n = 3, ed = 't-marvel3', exp = TODO) => { const S = mesa(n, exp, tab(ed)); for (const p of S.M.pl) p.vuelta = 1; return S; };
const casa = (S, k = 0) => S.M.tab[0].cat.map((q, i) => [q, i]).filter(([q]) => 'cdn'.includes(q.k || '-'))[k][1], pisa = (S, j, i) => { const p = S.p(j), t = S.M.tab[0]; S.M.hasta = 0; p.usa = 1; p.hecho = 0; if (t.cas) p.pos = t.cas.indexOf(i); };
const suma = (S) => S.M.pl.reduce((a, p) => a + p.bal, 0), barrio = (S, i, x) => { S.M.neg.ba.t0[S.M.tab[0].cat[i].col].x = x; };
const intenta = (S, j, o) => { S.M.hasta = 0; try { S.op(j, o); return 1; } catch (e) { if (e.constructor.name !== 'Falla') throw e; return 0; } };

for (const ed of ['m-mexico', 't-fm', 'm-super', 't-marvel3', 't-mex', 'm-clasico']) test(`${ed}: comprar y venderle al banco nunca deja ganancia, ni hipotecando, ni arreglando`, () => {
  let ventas = 0;
  for (const x of [0.6, 0.75, 0.9, 1, 1.4, 1.7]) for (const modo of ['', 'hipoteca', 'arregla']) {
    const S = nueva(2, ed), i = casa(S); barrio(S, i, x); const b = S.p(0).bal; pisa(S, 0, i); if (!intenta(S, 0, { t: 'comprar', i })) continue; const id = S.M.props[0].id;
    if (modo === 'hipoteca') intenta(S, 0, { t: 'hipoteca', id }); if (modo === 'arregla') for (let k = 0; k < 3; k++) intenta(S, 0, { t: 'barrio', q: 'arregla', b: 't0', col: S.M.tab[0].cat[i].col });
    if (intenta(S, 0, { t: 'alBanco', id })) { ventas++; assert.ok(S.p(0).bal <= b + 2, `${ed} x${x} ${modo}: +${S.p(0).bal - b}`); }
  }
  assert.ok(ventas > 8, 'pocas ventas ' + ventas);
});
test('ganar una subasta barata y venderle al banco no regala dinero', () => {
  for (const ed of ['m-mexico', 'm-super', 't-marvel3', 't-marvel', 't-fm', 't-mex', 'm-clasico']) for (const exp of [{}, { eq: 1 }, TODO]) for (const modo of ['banco', 'hipoteca', 'salirse']) { const S = nueva(2, ed, exp), i = casa(S), b = suma(S); pisa(S, 0, i); S.op(0, { t: 'subasta', i }); const s = S.M.sub; S.M.hasta = 0; S.op(1, { t: 'puja', id: s.id, c: s.min }); S.M.sub.fin = 0; S.M.hasta = 0; S.op(1, { t: 'cerrar' }); const q = S.M.props[0]; assert.equal(q.o, S.p(1).id); if (modo === 'hipoteca') intenta(S, 1, { t: 'hipoteca', id: q.id }); if (modo === 'salirse') { intenta(S, 1, { t: 'vendeparte', id: q.id, pct: 10 }); intenta(S, 0, { t: 'entrarle', id: q.id, pct: 10 }); intenta(S, 1, { t: 'salirse', id: q.id }); intenta(S, 0, { t: 'salirse', id: q.id }); } else intenta(S, 1, { t: 'alBanco', id: q.id }); assert.ok(suma(S) <= b + 2, `${ed} ${modo} ${JSON.stringify(exp)}: +${suma(S) - b}`); }
});
test('pasarse partes entre dos no mueve la Bolsa', () => {
  const S = nueva(2), i = casa(S); pisa(S, 1, i); S.op(1, { t: 'comprar', i }); const a = S.M.inv.wal.p, id = S.M.props[0].id; for (let k = 0; k < 3; k++) { S.M.tiros = (S.M.tiros || 0) + 1; intenta(S, 1, { t: 'vendeparte', id, pct: 10 }); intenta(S, 0, { t: 'entrarle', id, pct: 10 }); } assert.equal(S.M.inv.wal.p, a);
  const n = S.M.inv.nor.p; S.M.tiros++; if (intenta(S, 1, { t: 'hipoteca', id })) { const m = S.M.inv.nor.p; assert.ok(m >= n); S.M.tiros++; intenta(S, 1, { t: 'hipoteca', id }); S.M.tiros++; intenta(S, 1, { t: 'hipoteca', id }); assert.equal(S.M.inv.nor.p, m); }
});
test('quien ya cobró la tanda la devuelve al terminar aunque se quede sin efectivo', () => {
  const S = nueva(3), b = S.M.pl.map((p) => p.bal), [x, y, z] = S.M.pl, c = 10000; S.M.neg.td = { id: 'z1', de: x.id, c, l: [x.id, y.id, z.id], va: 1, i: 1, pu: { [x.id]: c, [y.id]: c, [z.id]: c }, re: { [x.id]: 3 * c }, v: null }; x.bal += 2 * c; y.bal -= c; z.bal -= c; for (const p of S.M.pl) p.div = { t0: p.bal };
  S.op(0, { t: 'guardadito', x: 500, n: 3 }); const m = S.p(0); m.ne.gd[0].c += m.bal; m.bal = 0; m.div = {}; S.op(0, { t: 'terminar' }); S.M.pl.forEach((p, i) => assert.equal(p.bal, b[i]));
});
test('la caja de la empresa: gastarla en propiedades no cambia lo que vale', () => { const S = nueva(2); S.op(0, { t: 'empresa', q: 'abre', m: 'telcel', c: 30 }); S.M.neg.e[0].x = 0.4; const v = () => S.ver(0).neg.e[0].p, a = v(), i = casa(S); pisa(S, 0, i); S.op(0, { t: 'comprar', i, emp: S.M.neg.e[0].id }); assert.ok(Math.abs(v() - a) <= 2); });
test('una empresa en quiebra ya no presume su fama', () => { const S = nueva(2); S.op(0, { t: 'empresa', q: 'abre', m: 'telcel', c: 30 }); const e = S.M.neg.e[0]; e.x = 2.8; e.b = -500; e.q = 1; assert.equal(S.ver(0).neg.e[0].p, 0); });
test('la tarjeta no se vuelve efectivo y quebrar paga primero lo que debes', () => {
  const S = nueva(2), i = casa(S); pisa(S, 1, i); S.op(1, { t: 'comprar', i }); const id = S.M.props[0].id; S.M.hasta = 0; S.op(1, { t: 'vendeparte', id, pct: 50 }); S.M.hasta = 0; S.no(0, { t: 'entrarle', id, pct: 50, tc: 1 }, /vende el banco/);
  const j = casa(S, 1); pisa(S, 0, j); S.op(0, { t: 'comprar', i: j, tc: 1 }); const d = S.p(0).ne.d; assert.ok(d > 0); S.M.hasta = 0; S.op(0, { t: 'bancarrota' }); assert.ok(S.M.tx.some((x) => x.por === 'Lo que debías' && x.c === d));
});
test('con saldo en contra no se compra a crédito ni con la empresa', () => { const S = nueva(2), i = casa(S); S.op(0, { t: 'empresa', q: 'abre', m: 'telcel', c: 30 }); pisa(S, 0, i); S.p(0).bal = -500; S.no(0, { t: 'comprar', i, tc: 1 }, /en contra|deuda|debes|saldo/i); });
test('las cartas no se llevan lo que es de una empresa', () => { const S = nueva(3), i = casa(S); S.op(0, { t: 'empresa', q: 'abre', m: 'telcel', c: 30 }); pisa(S, 0, i); S.op(0, { t: 'comprar', i, emp: S.M.neg.e[0].id }); S.p(1).ofe.push('f09'); intenta(S, 1, { t: 'especial', c: 'f09' }); intenta(S, 1, { t: 'poder', c: 'f09' }); assert.equal(S.M.props[0].e, S.M.neg.e[0].id); });
test('una acción metida en una lista no se salta el turno ni las marcas repetidas', () => {
  const S = nueva(2), toca = S.M.pl.findIndex((p) => p.id === S.ver(0).toca), otro = 1 - toca, b = S.p(otro).bal; S.no(otro, { t: ['tirar'] }, /desconocida/); S.no(otro, { t: ['boleto'] }, /desconocida/); assert.equal(S.p(otro).bal, b);
  S.op(0, { t: 'empresa', q: 'abre', m: 'telcel', c: 10 }); S.no(1, { t: 'empresa', q: 'abre', m: ['telcel'], c: 10, n: 'Otra' }, /desconocida|Elige/); for (const o of [{ t: { a: 1 } }, { t: '__proto__' }, { t: 'constructor' }, null, {}]) S.no(0, o, /./);
});
test('la Bolsa no delata a quien paga con tarjeta', () => { const S = nueva(2), i = casa(S); pisa(S, 0, i); S.op(0, { t: 'comprar', i, tc: 1 }); assert.equal(S.ver(1).inv.nor.n.length, 0); assert.ok(!JSON.stringify(S.ver(1).neg).includes('"adeuda":' + S.p(0).ne.d)); assert.equal(S.ver(0).neg.adeuda, S.p(0).ne.d); });
test('un preso que no puede comprar tampoco compra por una oferta vieja', () => { const S = nueva(2, 't-mex'); S.op(0, { t: 'empresa', q: 'abre', m: 'telcel', c: 10 }); S.op(1, { t: 'empresa', q: 'propone', id: S.M.neg.e[0].id, a: S.p(0).id, pct: 10, mul: 100 }); S.p(1).jail = 1; S.p(1).sitio = 'marias'; S.no(0, { t: 'empresa', q: 'contesta', id: S.M.neg.of[0].id, ok: 1 }, /preso/); });
test('las ofertas respetan el precio que viste', () => { const S = nueva(2); S.op(0, { t: 'empresa', q: 'abre', m: 'telcel', c: 20 }); const e = S.M.neg.e[0], v = S.ver(1).neg.e[0].p; e.x = 1.5; S.no(1, { t: 'empresa', q: 'propone', id: e.id, a: S.p(0).id, pct: 10, mul: 100, v }, /cambiar mucho/); });
test('un motivo escrito a mano no saca la pantalla del Premio Mayor', () => { const U = sorteoUI({ V: () => null, esc: (x) => x, dib: () => '' }); assert.equal(U.escena('Ana cobró del banco M5: ganó el Premio Mayor de la rifa'), ''); assert.ok(U.escena('¡Ana ganó el Premio Mayor de M400!').includes('conf6')); assert.ok(U.escena('Sorteo de la Lotería: cayó el 047').split('bola6').length > 3); });
test('las reglas abren aunque no haya mesa', () => { assert.ok(/Premio Mayor/.test(reglas(undefined, { tab: null, monto: (x) => 'M' + x, texto: (x) => x }))); });
test('si quiebra alguien de la tanda, todos quedan a mano', () => {
  for (const quien of [0, 1, 2]) { const S = nueva(3), ids = S.M.pl.map((p) => p.id), c = 10000, b = S.M.pl.map((p) => p.bal); S.M.neg.td = { id: 'z1', de: ids[0], c, l: [...ids], va: 1, i: 1, pu: Object.fromEntries(ids.map((x) => [x, c])), re: { [ids[0]]: 3 * c }, v: null }; S.M.pl.forEach((p, i) => { p.bal += i ? -c : 2 * c; p.div = { t0: p.bal }; }); S.op(quien, { t: 'bancarrota' }); assert.equal(S.M.neg.td, null); S.M.pl.forEach((p, i) => { if (i !== quien && !p.out) assert.equal(p.bal + p.ne.d * -1, b[i], 'quien ' + quien + ' y ' + i); }); }
});
test('una hipoteca de algo comprado barato no deja a nadie atorado', () => { const S = nueva(2, 't-fm'), i = casa(S); pisa(S, 0, i); S.op(0, { t: 'subasta', i }); const s = S.M.sub; S.M.hasta = 0; S.op(1, { t: 'puja', id: s.id, c: s.min }); S.M.sub.fin = 0; S.M.hasta = 0; S.op(1, { t: 'cerrar' }); const id = S.M.props[0].id; intenta(S, 1, { t: 'hipoteca', id }); S.p(1).bal = -100; S.p(1).div = {}; const v = S.ver(1); assert.ok(!v.yo.rem || v.props[0].ab > 0); });
test('los precios de los barrios llegan sin que nadie juegue, y no se vende a un precio viejo', () => {
  const S = nueva(2, 'm-mexico'), i = casa(S); pisa(S, 0, i); S.op(0, { t: 'comprar', i }); const id = S.M.props[0].id, a = S.ver(0).props[0].ab; barrio(S, i, 0.6); const r = precios(S.M, S.M.pl[0].tok), v = S.ver(0); assert.equal(r.ab[id], v.props[0].ab); assert.equal(r.enProps, v.enProps); assert.ok(r.ab[id] < a); assert.ok(!precios(S.M, S.M.pl[1].tok).ab[id]); S.M.hasta = 0; S.no(0, { t: 'alBanco', id, v: a }, /bajar/); S.op(0, { t: 'alBanco', id, v: r.ab[id] });
});
test('en un tablero sin catálogo cada compra distinta cuenta para las tiendas', () => { const S = nueva(2, 'otra'); for (const n of ['A', 'B', 'C']) { S.M.hasta = 0; S.M.tiro = { ...(S.M.tiro || { p: S.p(0).id, d: 0 }), n: (S.M.tiro?.n || 0) + 1 }; S.op(0, { t: 'comprar', n, price: 60, rent: 5, hc: 50 }); } assert.equal(S.M.neg.ct.com, 3); });
