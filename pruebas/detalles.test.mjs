import { test } from 'node:test'; import assert from 'node:assert/strict';
import { crear, unir, operar, ver } from '../src/juego.mjs'; import { EDICIONES, aComun, monto } from '../public/catalogo.mjs'; import { deCaja, deCajaEn, adapta } from '../public/adapta.mjs'; import { reglaDe } from '../public/cajas.mjs';
const caja = (id) => { const e = EDICIONES.find((x) => x.id === id); return { ed: id, n: e.n, ini: e.ini, sal: e.sal, sim: e.sim }; };
const suma = (d) => Object.values(d).reduce((a, x) => a + x, 0); let k = 0;
const mesa = (l = ['m-super', 't-marvel3', 't-mex']) => { const M = crear('ABCDE', l.map(caja), { eq: 1 }), tk = ['spider', 'coche', 'iron'].map((h, i) => unir(M, { h, n: 'J' + i, pin: '1111' }).tok); M.orden = M.pl.map((p) => p.id); M.tiro = { p: M.pl[0].id, n: 1, d: 0, salto: 1 }; M.pl.forEach((p) => { p.tab = 't0'; p.div = Object.fromEntries(M.tab.map((t) => [t.id, 1e6])); p.bal = 1e6 * M.tab.length; }); return { M, tk, id: M.pl.map((p) => p.id), op: (i, o) => { M.hasta = 0; const r = operar(M, tk[i], o, 'd' + k++); for (const p of M.pl) if (!p.out) assert.equal(suma(p.div), p.bal); return r; } }; };
const evento = (S, r) => { S.M.sorp = { t: 9e15, k: r.k, r: { id: S.M.seq++, j: 1, c: 9000, pena: 6000, fase: 1, ap: {}, fin: Date.now() + 3e4, faltan: [...S.id], va: [...S.id], pts: {}, ...r } }; };
test('Quien quiebra con una apuesta puesta la recupera en la misma moneda', () => {
  const S = mesa(); evento(S, { k: 'gallos', pe: ['giro', 'oro'] }); S.op(0, { t: 'juego', q: 'apuesta', v: 0, m: 10, con: 't1' }); S.M.tab[1].fx = 1.2; const c = S.M.sorp.r.ap[S.id[0]].c; S.op(0, { t: 'bancarrota' });
  const x = S.M.tx.find((z) => z.por === 'Apuesta devuelta'); assert.equal(x.tb, 't1'); assert.ok(Math.abs(x.c - c * 1.2) <= 2);
});
test('Nadie ve de qué tarjetas salió la apuesta de otra persona', () => {
  const S = mesa(); evento(S, { k: 'gallos', pe: ['giro', 'oro'] }); S.op(0, { t: 'juego', q: 'apuesta', v: 0, m: 5, con: 't1' }); const a = ver(S.M, S.tk[0]).sorp.r.ap[S.id[0]], b = ver(S.M, S.tk[1]).sorp.r.ap[S.id[0]]; assert.ok(a.d.t1); assert.equal(b.d, undefined); assert.equal(b.c, a.c); assert.ok(S.M.sorp.r.ap[S.id[0]].d.t1);
});
test('Si no llegas a la apuesta mínima de esa moneda, apuestas en la tuya; y si tampoco llegas ahí, pone la casa', () => {
  const S = mesa(); S.M.tab[1].fx = 1.3; const uno = monto(S.M.tab[1], S.M.inicio, 1); S.M.pl[0].div = { t1: uno - 100 }; S.M.pl[0].bal = uno - 100; evento(S, { k: 'gallos', pe: ['giro', 'oro'] }); S.op(0, { t: 'juego', q: 'apuesta', v: 0, m: 1, con: 't1' }); assert.ok(!S.M.sorp.r.ap[S.id[0]].casa); assert.equal(S.M.pl[0].bal, uno - 100 - monto(S.M.tab[0], S.M.inicio, 1)); S.M.pl[1].div = { t1: 100 }; S.M.pl[1].bal = 100; S.op(1, { t: 'juego', q: 'apuesta', v: 0, m: 1, con: 't1' }); assert.equal(S.M.sorp.r.ap[S.id[1]].casa, 1); assert.equal(S.M.pl[1].bal, 100);
});
test('Cambiar con qué pagaste aguanta un centavo de redondeo, y el comprobante dice en qué llegó', () => {
  const S = mesa(), [a, b] = S.M.pl; S.op(0, { t: 'pagar', a: b.id, x: 100, tab: 't1' }); const t = S.M.tx[0], c = t.c; b.div.t1 = c - 1; b.bal = suma(b.div); a.paga = { id: 7, fin: Date.now() + 2e4, l: [{ b: b.id, f: t.f, d: { t1: c } }] };
  S.op(0, { t: 'cambiaPago', con: 't2' }); assert.equal(b.div.t1 || 0, 0); assert.ok(b.div.t2 > 1e6); const v = ver(S.M, S.tk[1]).tx.find((z) => z.f === t.f); assert.equal(v.uso[0][0], 't2');
  S.M.tx.unshift({ f: 'viejo', t: 1, a: a.id, b: b.id, ta: 't0', tb: 't0', c: 10, por: 'Renta', uso: [['t0', 3], ['t1', 7]] }); assert.equal(ver(S.M, S.tk[1]).tx[0].uso, undefined); assert.equal(ver(S.M, S.tk[0]).tx[0].uso.length, 2);
});
test('La Salida de Millonario rinde como las demás, y lo escrito es lo que paga', () => {
  const M = crear('ABCDE', [caja('m-millonario'), caja('m-clasico')], { eq: 1 }), t = M.tab[0], r = reglaDe(t), v = r.estrellas.map((x) => aComun(t, x) / 100); assert.ok(v[0] > 180 && v[0] < 230 && v[2] < 360, v.join()); assert.deepEqual(reglaDe(deCaja('m-millonario')).estrellas, r.estrellas); assert.equal(reglaDe({ ed: 'm-millonario' }).estrellas[0], 150000);
});
test('Otro juego con billetes de otro tamaño: los textos usan ese tamaño', () => {
  assert.equal(deCajaEn('otra', 150000).sal, 20000); assert.equal(deCaja('otra').sal, 200); assert.deepEqual(['otra', 't-mex'].map(deCaja).map((t) => t.ini), [1500, 150000]); assert.match(adapta(deCajaEn('otra', 150000)).flat().join(' '), /20,000/);
});
