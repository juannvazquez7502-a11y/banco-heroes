// Escoger con qué dinero se apuesta y se paga, y que quien cobra reciba ese mismo dinero.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { crear, unir, operar, reloj, ver } from '../src/juego.mjs'; import { EDICIONES, monto, aComun } from '../public/catalogo.mjs'; import { conviene } from '../public/economia.mjs';
const caja = (id) => { const e = EDICIONES.find((x) => x.id === id); return { ed: id, n: e.n, ini: e.ini, sal: e.sal, sim: e.sim }; };
let k = 0; const suma = (d) => Object.values(d).reduce((a, x) => a + x, 0), cerca = (a, b, m = '') => assert.ok(Math.abs(a - b) <= 2, `${m} ${a} ${b}`);
const mesa = (n, l = ['m-super', 't-marvel3', 't-mex'], fx = [1, 1, 1]) => { const M = crear('ABCDE', l.map(caja), { eq: 1 }), H = ['spider', 'coche', 'iron', 'maleta', 'wanda'], tk = []; for (let i = 0; i < n; i++) tk.push(unir(M, { h: H[i], n: 'J' + i, pin: '1111' }).tok); M.orden = M.pl.map((p) => p.id); M.tiro = { p: M.pl[0].id, n: 1, d: 0, salto: 1 }; M.tab.forEach((t, i) => { t.fx = fx[i] || 1; }); M.pl.forEach((p) => { p.tab = 't0'; p.div = Object.fromEntries(M.tab.map((t) => [t.id, 1e6])); p.bal = 1e6 * M.tab.length; p.fa = {}; }); return { M, tk, id: M.pl.map((p) => p.id), op: (i, o) => { M.hasta = 0; const r = operar(M, tk[i], o, 'k' + k++); for (const p of M.pl) assert.equal(suma(p.div), p.bal, JSON.stringify(o)); return r; } }; };
const evento = (S, r) => { S.M.hasta = 0; S.M.sub = null; S.M.sorp = { t: 9e15, k: r.k, r: { id: S.M.seq++, c: 9000, pena: 6000, fin: Date.now() + 3e4, faltan: [...S.id], va: [...S.id], pts: {}, ...r } }; }, vence = (S) => { S.M.hasta = 0; const t = Math.max(Date.now(), S.M.sorp.r.fin) + 1; const B = S.M.rel; if (B) B.t = t; reloj(S.M, t); for (const p of S.M.pl) assert.equal(suma(p.div), p.bal); };
const apuesta = (S, i, o) => S.op(i, { t: 'juego', q: 'apuesta', ...o });

test('Quien cobra recibe la misma moneda, y si se juntaron varias, recibe de cada una', () => {
  const S = mesa(2); S.op(0, { t: 'pagar', a: S.id[1], x: 100, con: 't2' }); const c = S.M.tx[0].c, [a, b] = S.M.pl; assert.equal(a.div.t2, 1e6 - c); assert.equal(b.div.t2, 1e6 + c); assert.equal(b.div.t0, 1e6); assert.equal(S.M.tx[0].tb, 't2');
  a.div = { t0: 3000, t1: 90000 }; a.bal = 93000; const antes = { ...b.div }; S.op(0, { t: 'pagar', a: S.id[1], x: 100, con: 't0' }); assert.equal(b.div.t0, antes.t0 + 3000); assert.equal(b.div.t1, antes.t1 + 7000);
});
test('Una renta pagada con otra moneda le llega en esa moneda al dueño', () => {
  const S = mesa(2); S.M.pl[0].vuelta = 3; S.M.props.push({ ...structuredClone(S.M.tab[0].cat[0]), id: 'z', b: 't0', i: 0, o: S.id[1], h: 0, mort: 0, hm: 5 }); S.M.req.push({ id: 'r1', de: S.id[1], a: S.id[0], c: 8000, por: 'Renta de X', prop: 'z', venta: 0, auto: 1, t: Date.now() });
  S.op(0, { t: 'responder', id: 'r1', ok: 1, con: 't1' }); assert.ok(S.M.pl[1].div.t1 > 1e6); assert.equal(S.M.pl[1].div.t0, 1e6);
});
test('Apostar en la moneda que escoges: la cantidad es redonda en ella y todo regresa en ella', () => {
  for (const kk of ['gallos', 'cohete']) for (let v = 0; v < 6; v++) {
    const S = mesa(3, undefined, [1, 1.3, 0.8]); evento(S, { k: kk, j: 1, ap: {}, fase: 1, ...(kk === 'gallos' ? { pe: ['giro', 'oro'] } : {}) }); const c = monto(S.M.tab[2], S.M.inicio, 5);
    apuesta(S, 0, { v: 0, m: 5, con: 't2' }); apuesta(S, 1, { v: 1, x: 100, con: 't1' }); apuesta(S, 2, { v: 0, m: 1, con: 't0' }); assert.equal(S.M.pl[0].div.t2, 1e6 - c); assert.equal(S.M.pl[0].div.t0, 1e6); assert.equal(S.M.pl[1].div.t1, 1e6 - aComun(S.M.tab[1], 100)); const r = S.M.sorp.r;
    vence(S); if (kk === 'cohete') { S.M.pl.forEach((_, i) => { r.ap[S.id[i]].m = 2; }); } vence(S); const e = S.M.ev.lin.find((x) => x.e?.fase === 'gana')?.e, p = S.M.pl[0], g = kk === 'cohete' ? 2 : r.gan === 0 ? r.mo[0] : 0; assert.equal(S.M.sorp.r, null);
    cerca(p.div.t2, 1e6 - c + Math.round(c * g), kk); assert.equal(p.div.t0, 1e6); assert.equal(p.div.t1, 1e6); assert.equal(S.M.pl[1].div.t0, 1e6); assert.equal(S.M.pl[1].div.t2, 1e6); if (g && e) assert.equal(e.ck[S.id[0]], 't2');
  }
});
test('Si la moneda cambia de valor mientras apuestas, te regresan los mismos billetes', () => {
  const S = mesa(3); evento(S, { k: 'gallos', j: 1, ap: {}, fase: 1, pe: ['giro', 'oro'] }); apuesta(S, 0, { v: 0, m: 10, con: 't1' }); const c = S.M.sorp.r.ap[S.id[0]].c; S.M.tab[1].fx = 1.2; const b = S.M.pl[0].div.t1; S.op(0, { t: 'terminar' }); assert.equal(S.M.pl[0].div.t1, b + Math.round(c * 1.2));
});
test('Penales: quien gana el duelo recupera lo suyo y se lleva lo del otro, cada parte en su moneda', () => {
  const vio = new Set(); for (let v = 0; v < 60 && vio.size < 2; v++) {
    const S = mesa(3, undefined, [1, 1, 1]); evento(S, { k: 'penales', j: 1, ap: {}, fase: 1, tira: S.id[0], para: S.id[1] }); apuesta(S, 0, { l: 0, m: 10, con: 't1' }); apuesta(S, 1, { l: v % 2 ? 0 : 1, m: 5, con: 't2' }); apuesta(S, 2, { v: 0, m: 1, con: 't0' });
    const [a, b] = [S.M.sorp.r.ap[S.id[0]].c, S.M.sorp.r.ap[S.id[1]].c], n = Math.min(b, Math.floor(a / 2)); vence(S); const g = S.M.sorp.r.gan; vence(S); const [p, q] = S.M.pl; vio.add(g);
    if (g === 0) { cerca(p.div.t1, 1e6); cerca(p.div.t2, 1e6 + n); cerca(q.div.t2, 1e6 - n); assert.equal(q.div.t1, 1e6); } else { cerca(q.div.t2, 1e6); cerca(q.div.t1, 1e6 + 2 * n); cerca(p.div.t1, 1e6 - 2 * n); assert.equal(p.div.t2, 1e6); }
  } assert.equal(vio.size, 2);
});
test('Quien no trae ni para lo mínimo juega con dinero de la casa y solo cobra la ganancia', () => {
  const S = mesa(2); S.M.pl[0].div = { t0: 100 }; S.M.pl[0].bal = 100; evento(S, { k: 'cohete', j: 1, ap: {}, fase: 1 }); apuesta(S, 0, { v: 0, m: 5, con: 't1' }); const a = S.M.sorp.r.ap[S.id[0]]; assert.equal(a.casa, 1); assert.equal(S.M.pl[0].bal, 100); vence(S); a.m = 3; S.M.sorp.r.ap[S.id[1]].m = 1; vence(S); assert.equal(S.M.pl[0].bal, 100 + a.c * 2); assert.equal(S.M.pl[1].bal, 3e6);
});
test('Sin escoger a tiempo se apuesta lo mínimo con la moneda que conviene', () => {
  const S = mesa(2, undefined, [1, 1.4, 1]); evento(S, { k: 'cohete', j: 1, ap: {}, fase: 1 }); vence(S); const a = S.M.sorp.r.ap[S.id[0]]; assert.deepEqual(Object.keys(a.d), ['t1']); assert.equal(a.c, monto(S.M.tab[1], S.M.inicio, 1)); assert.equal(conviene(['a', 'b'], { a: 5, b: 50 }, (z) => (z === 'a' ? 2 : 1), 'a', 10), 'b');
});
test('Una apuesta de una mesa de antes, sin moneda guardada, todavía se paga', () => {
  const S = mesa(2); evento(S, { k: 'gallos', j: 1, fase: 2, ini: 1, sem: 1, gan: 0, mo: [2, 2], pe: ['giro', 'oro'], ap: { [S.id[0]]: { v: 0, c: 5000 }, [S.id[1]]: { v: 1, c: 5000 } } }); vence(S); assert.equal(S.M.pl[0].bal, 3e6 + 10000); assert.equal(S.M.pl[1].bal, 3e6);
});
test('Lo que cobra un evento se puede cambiar de moneda, solo un ratito y sin que cambie el total', () => {
  const S = mesa(3); evento(S, { k: 'papa', pa: S.id[0], de: '', n: 0, du: 1, faltan: [] }); vence(S); const p = S.M.pl[0], c = 3e6 - p.bal; assert.ok(c > 0); assert.equal(p.div.t0, 1e6 - c); const g = ver(S.M, S.tk[0]).yo.paga; assert.ok(g.resta > 30000); assert.equal(ver(S.M, S.tk[1]).yo.paga, null);
  operar(S.M, S.tk[0], { t: 'cambiaPago', con: 't2' }, 'z' + k++); assert.ok(S.M.ev && S.M.hasta > Date.now(), 'no quita la pantalla de los demás'); assert.equal(p.bal, 3e6 - c); assert.equal(p.div.t0, 1e6); assert.equal(p.div.t2, 1e6 - c); assert.deepEqual(S.M.tx[0].uso, [['t2', c]]);
  assert.throws(() => S.op(1, { t: 'cambiaPago', con: 't2' }), /Ya pasó/); assert.throws(() => S.op(0, { t: 'cambiaPago' }), /Escoge/); p.paga.fin = Date.now() - 5000; assert.throws(() => S.op(0, { t: 'cambiaPago', con: 't1' }), /Ya pasó/); assert.equal(ver(S.M, S.tk[0]).yo.paga, null);
});
test('En el cumpleaños, si cambias de moneda también le cambia a quien cobró', () => {
  for (let i = 0; i < 4000; i++) {
    const S = mesa(3); S.M.sorp = { t: 0, k: '', r: null }; reloj(S.M, Date.now()); const l = S.M.ev?.lin.find((x) => ['cumple', 'invita'].includes(x.e?.k)); if (!l) continue; const f = l.e.ids[0], fest = S.M.pl.find((p) => p.id === f), otro = S.M.pl.findIndex((p) => (l.e.k === 'cumple' ? p.id !== f : p.id === f)), cobra = l.e.k === 'cumple' ? fest : S.M.pl.find((p) => p.id !== f), paga = S.M.pl[otro], total = S.M.pl.map((p) => p.bal);
    operar(S.M, S.tk[otro], { t: 'cambiaPago', con: 't1' }, 'c' + k++); assert.deepEqual(S.M.pl.map((p) => p.bal), total); assert.equal(paga.div.t0, 1e6); assert.ok(paga.div.t1 < 1e6); assert.ok(cobra.div.t1 > 1e6);
    cobra.div = { t0: cobra.bal }; const d = JSON.stringify(paga.div); if (l.e.k === 'cumple') { assert.throws(() => S.op(otro, { t: 'cambiaPago', con: 't2' }), /Ya se gastaron/); assert.equal(JSON.stringify(paga.div), d); } if (l.e.k === 'cumple') return;
  } assert.fail('no salió');
});
test('Votación: lo que ofreces le llega a la otra persona en la moneda que escogiste', () => {
  const S = mesa(3, undefined, [1, 1, 0.9]); evento(S, { k: 'votacion', c: 0, pena: 0, vo: { [S.id[0]]: 1, [S.id[1]]: 0, [S.id[2]]: 1 }, si: {}, of: [], fase: 2, faltan: [], q: { b: 't0', i: 0, n: S.M.tab[0].cat[0].n } }); S.op(0, { t: 'vota', q: 'ofrece', a: S.id[1], m: 5, con: 't2' }); S.op(2, { t: 'vota', q: 'ofrece', a: S.id[1], x: 40, con: 't1' }); const c = monto(S.M.tab[2], S.M.inicio, 5);
  assert.equal(S.M.sorp.r.of[0].c, c); S.op(1, { t: 'vota', q: 'acepta', vio: c + aComun(S.M.tab[1], 40), vg: 0 }); vence(S); const [a, b, d] = S.M.pl; assert.equal(a.div.t2, 1e6 - c); assert.equal(b.div.t2, 1e6 + c); assert.equal(b.div.t1, 1e6 + aComun(S.M.tab[1], 40)); assert.equal(d.div.t1, 1e6 - aComun(S.M.tab[1], 40)); assert.ok(S.M.sub?.ev); assert.ok(!S.M.pl.some((p) => p.paga), 'ya había escogido: no se le vuelve a preguntar');
});
test('Subasta: se paga con la moneda de tu oferta y así la recibe quien vende', () => {
  const S = mesa(2); S.M.props.push({ ...structuredClone(S.M.tab[0].cat[0]), id: 'z', b: 't0', i: 0, o: S.id[0], h: 0, mort: 0, hm: 5 }); S.M.pl.forEach((p) => { p.vuelta = 3; }); S.op(0, { t: 'subasta', prop: 'z' }); const s = S.M.sub; S.op(1, { t: 'puja', id: s.id, c: 9000, con: 't2' }); S.M.sub.fin = 0; S.op(0, { t: 'cerrar' }); assert.equal(S.M.props[0].o, S.id[1]); assert.equal(S.M.pl[1].div.t2, 1e6 - 9000); assert.equal(S.M.pl[0].div.t2, 1e6 + 9000);
});
test('Apuesta a los dados: se quita y regresa en la misma moneda', () => {
  const S = mesa(2, undefined, [1, 1.1, 1]); S.op(0, { t: 'apuesta', a: S.id[1], k: 'avanza', m: 1, con: 't1' }); assert.ok(S.M.pl[0].div.t1 < 1e6); assert.equal(S.M.pl[0].div.t0, 1e6); S.op(0, { t: 'noapuesta' }); assert.equal(S.M.pl[0].div.t1, 1e6);
});
test('Con un solo tablero no hay nada que escoger', () => {
  const S = mesa(3, ['m-super']); evento(S, { k: 'papa', pa: S.id[0], de: '', n: 0, du: 1, faltan: [] }); vence(S); assert.equal(ver(S.M, S.tk[0]).yo.paga, null); assert.deepEqual(Object.keys(S.M.pl[0].div), ['t0']);
});
