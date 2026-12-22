import { atender } from '../src/api.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { mesa } from './mesa.mjs';
import { FONDOS, GEMAS } from '../public/economia.mjs';
import { RUEDAS } from '../public/escrituras.mjs';

test('divisas: convertir no crea dinero, se paga desde la moneda elegida y lo que falta se cambia solo', () => {
  const S = mesa(2), b = S.p(0).bal; assert.deepEqual(S.p(0).div, { t0: b });
  S.op(0, { t: 'cambiar', de: 't0', a: 'int', x: 400 }); S.op(0, { t: 'cambiar', de: 't0', a: 't1', x: 100 }); assert.deepEqual(S.p(0).div, { t0: b - 50000, int: 40000, t1: 10000 }); assert.equal(S.p(0).bal, b);
  S.no(0, { t: 'cambiar', de: 't1', a: 'int', x: 5e6 }, /solo tienes 1 millón/); S.no(0, { t: 'cambiar', de: 't2', a: 'int', todo: 1 }, /No tienes/); S.no(0, { t: 'cambiar', de: 't0', a: 't0', x: 1 }, /distintas/); S.no(0, { t: 'cambiar', de: 't0', a: 'int', x: -5 }, /Revisa/);
  S.op(0, { t: 'pagar', a: S.p(1).id, x: 100, tab: 'int' }); assert.equal(S.p(0).div.int, 30000); assert.equal(S.p(1).div.int, 10000);
  assert.deepEqual(S.ver(0).tx[0].uso, [['int', 10000]]); assert.ok(!('uso' in S.ver(1).tx[0]), 'quien recibe no ve tus monedas');
  const resto = S.p(0).bal; S.op(0, { t: 'pagar', a: S.p(1).id, x: resto / 100 - 50 }); assert.equal(S.p(0).bal, 5000); assert.equal(Object.values(S.p(0).div).reduce((a, x) => a + x, 0), 5000);
  S.op(0, { t: 'cambiar', de: Object.keys(S.p(0).div)[0], a: 't2', todo: 1 }); assert.deepEqual(S.p(0).div, { t2: 5000 });
});

test('inversiones: privadas, con tope, comisión al retirar y no alimentan el pozo', () => {
  const S = mesa(2, { parada: 1 }), b = S.p(0).bal; S.op(0, { t: 'invertir', f: 'casas', x: 500 }); S.op(0, { t: 'invertir', f: 'ahorro', x: 100 }); assert.equal(S.M.pozo, 0); assert.equal(S.p(0).bal, b - 60000); assert.equal(S.ver(0).enInv, 60166, "comprar 500 sube el fondo 0.33 %");
  assert.ok(!JSON.stringify(S.ver(1)).includes('"ahorro"')); S.no(0, { t: 'invertir', f: 'hoteles', x: 1e5 }, /Te faltan/); S.no(1, { t: 'retirar', f: 'casas', k: 1 }, /No tienes/); S.no(0, { t: 'retirar', f: 'casas', k: 3 }, /Elige/);
  S.op(0, { t: 'salida', tab: 't0' }); assert.equal(S.p(0).inv.ahorro.v, 10300); const c = S.p(0).bal; S.M.inv.casas.p = 200; S.op(0, { t: 'retirar', f: 'casas', k: 0.5 }); assert.equal(S.p(0).bal, c + 49000); assert.ok(S.M.inv.casas.p < 200, 'vender baja el precio'); S.M.inv.casas.p = 200; S.op(0, { t: 'retirar', f: 'casas', k: 1 }); assert.equal(S.p(0).bal, c + 98000); assert.ok(!S.p(0).inv.casas);
  S.p(0).ofe.push('f03'); const d = S.p(0).bal; S.op(0, { t: 'invertir', f: 'ahorro', x: 100 }); assert.equal(S.p(0).bal, d - 10000, 'El banco no paga tus inversiones');
});

test('la bolsa se mueve sola, no se dispara y en promedio no regala dinero', () => {
  const S = mesa(1, {}, [{ ed: 't-fm', n: 'x', sim: '$', ini: 1500, sal: 200 }]), bases = Object.fromEntries(FONDOS.filter((x) => x[4]).map((x) => [x[0], 100]).concat(GEMAS.map((x) => [x[0], x[2]]))), fin = Object.fromEntries(Object.keys(bases).map((k) => [k, []]));
  for (let j = 0; j < 60; j++) { for (const f of Object.keys(fin)) S.M.inv[f] = { p: bases[f], h: [bases[f]] }; for (let i = 0; i < 80; i++) { Object.assign(S.p(0), { rul: [], jail: 0, sal: 0, carta: null, dob: 0, noches: 0 }); S.op(0, { t: 'tirar' }); } for (const f of Object.keys(fin)) { fin[f].push(S.M.inv[f].p / bases[f]); assert.ok(S.M.inv[f].p >= bases[f] * 0.4 && S.M.inv[f].p <= bases[f] * 4 && S.M.inv[f].h.length <= 40); } }
  for (const f of Object.keys(fin)) { const m = fin[f].reduce((a, x) => a + x, 0) / 60; assert.ok(m > 0.65 && m < 1.75, f + ' ' + m); }
});

test('casas y hoteles: color completo, parejo, piezas del banco y todo un color de una vez', () => {
  const S = mesa(2, {}, [{ ed: 'm-clasico', n: 'S', sim: 'M', ini: 1500, sal: 200 }]); S.p(0).bal = 9e6; S.op(0, { t: 'comprar', i: 0 }); S.no(0, { t: 'casas', b: 't0', col: S.M.props[0].col }, /completa/); S.op(0, { t: 'comprar', i: 1 });
  const [a, b] = S.M.props.map((q) => q.id), col = S.M.props[0].col; S.op(0, { t: 'casa', id: a }); S.no(0, { t: 'casa', id: a }, /parejo: primero en/); assert.equal(S.M.ev.cartas[0].h, 1);
  S.op(0, { t: 'casa', id: b }); for (let i = 0; i < 4; i++) S.op(0, { t: 'casas', b: 't0', col }); assert.deepEqual(S.M.props.map((q) => q.h), [5, 5]); assert.deepEqual(S.ver(1).reserva.t0, [32, 10]); assert.match(S.M.news[0].m, /puso un hotel/); S.no(0, { t: 'casas', b: 't0', col }, /no se puede/);
  S.op(0, { t: 'casa', id: a, vende: 1 }); S.no(0, { t: 'casa', id: a, vende: 1 }, /Vende parejo/); S.op(0, { t: 'casas', b: 't0', col, vende: 1 }); assert.deepEqual(S.M.props.map((q) => q.h), [4, 4]);
  const z = S.M.props[0]; S.M.props.push({ ...z, id: 'zz', i: 9, h: 24, o: S.p(1).id, col: 77 }); S.M.props.at(-1).h = 4; for (let i = 0; i < 6; i++) S.M.props.push({ ...S.M.props.at(-1), id: 'y' + i, i: 20 + i }); S.M.props[0].h = 0; S.M.props[1].h = 4; S.no(0, { t: 'casa', id: a }, /sin casas/);
});

test('gemas y Lotería: un giro por tiro, la casa gana en promedio y el bote crece', () => {
  const S = mesa(2), g = (f) => S.p(0).inv[f]?.v || 0; S.op(0, { t: 'cambiar', de: 't0', a: 'int', todo: 1 }); const b = S.p(0).bal; S.no(0, { t: 'gema', f: 'espacio', n: 2 }, /una gema de cada color/); S.op(0, { t: 'gema', f: 'espacio', n: 1 }); S.no(0, { t: 'gema', f: 'espacio', n: 1 }, /una gema de cada color/); assert.equal(g('espacio'), 1); assert.equal(S.p(0).bal, b - 25000); assert.equal(S.ver(0).enInv, Math.floor(S.M.inv.espacio.p * 100));
  S.no(0, { t: 'loteria', f: 'alma' }, /No tienes esa gema/); const bote = S.M.bote; S.op(0, { t: 'loteria', f: 'espacio' }); assert.equal(S.M.ev.rueda.k, 'loteria'); assert.ok(S.M.bote > bote || S.M.ev.rueda.i === 7); assert.equal(g('espacio'), 0); S.p(0).inv.espacio = { v: 1, c: 0 }; S.no(0, { t: 'loteria', f: 'espacio' }, /Ya jugaste/);
  const c = S.p(0).bal, n = Object.values(S.M.inv).length; S.op(0, { t: 'gema', f: 'espacio', n: 1, vende: 1 }); assert.ok(S.p(0).bal > c && n === 9); S.no(0, { t: 'gema', f: 'espacio', n: 1, vende: 1 }, /tantas/);
  let suma = 0; const N = 4000; for (let i = 0; i < N; i++) { Object.assign(S.p(0), { inv: { espacio: { v: 1, c: 0 } }, lot: 0, bal: 1e8, obra: 0, gratis: 0 }); S.M.sale = {}; S.M.bote = 200000; S.op(0, { t: 'loteria', f: 'espacio' }); suma += S.p(0).bal - 1e8 + S.p(0).obra * 10000 + S.p(0).gratis * 22000; } assert.ok(suma / N / 100 < 190 && suma / N / 100 > 50, 'un giro regresa ' + suma / N / 100);
  assert.equal(RUEDAS.loteria.s.length, 8);
});

test('chasquido: gasta las seis gemas y cada rival da el 10 %', () => {
  const S = mesa(3); S.no(0, { t: 'chasquido' }, /junta las seis/); for (const [f] of GEMAS) S.p(0).inv[f] = { v: 1, c: 100 }; const [a, b, c] = S.M.pl.map((p) => p.bal); S.op(0, { t: 'chasquido' }); assert.deepEqual(S.M.pl.map((p) => p.bal), [a + Math.floor(b / 10) + Math.floor(c / 10), b - Math.floor(b / 10), c - Math.floor(c / 10)]); assert.deepEqual(S.p(0).inv, {});
});

const CL = [{ ed: 'm-clasico', n: 'S', sim: 'M', ini: 1500, sal: 200 }];
test('vaquita: renta por partes, el socio también paga, el banco cobra lo suyo y al juntar 100 ya no pagas', () => {
  const S = mesa(3, {}, CL), id = () => S.M.props[0].id, P = S.M.tab[0].cat[21].price * 100; let b = S.p(0).bal; S.op(0, { t: 'comprar', i: 21, pct: 40 }); assert.equal(S.p(0).bal, b - P * 0.4); assert.ok(S.ver(1).vaca); assert.equal(S.ver(1).mercado[0].hay, 60);
  S.no(1, { t: 'entrarle', id: id(), pct: 70 }, /solo queda 60/); S.no(1, { t: 'entrarle', id: id(), pct: 15 }, /10 en 10/); S.op(1, { t: 'entrarle', id: id(), pct: 30 }); assert.deepEqual(Object.values(S.M.props[0].s), [40, 30]);
  S.op(2, { t: 'caigo', tab: 't0', i: 21 }); let r = S.M.req[0], c = S.M.pl.map((p) => p.bal); S.op(2, { t: 'responder', id: r.id, ok: 1 }); assert.deepEqual(S.M.pl.map((p, i) => p.bal - c[i]), [r.c * 0.4, r.c * 0.3, -r.c]);
  S.op(0, { t: 'caigo', tab: 't0', i: 21 }); r = S.M.req[0]; assert.equal(r.de, S.p(1).id); c = S.M.pl.map((p) => p.bal); S.op(0, { t: 'responder', id: r.id, ok: 1 }); assert.deepEqual(S.M.pl.map((p, i) => p.bal - c[i]), [-r.c * 0.6, r.c * 0.3, 0]);
  S.op(1, { t: 'entrarle', id: id(), pct: 30 }); assert.equal(S.M.props[0].o, S.p(1).id); assert.equal(S.ver(2).mercado[0].hay, 0); S.no(2, { t: 'entrarle', id: id(), pct: 10 }, /Te ganaron/); assert.equal(S.M.vaca, null);
  S.no(1, { t: 'subasta', prop: id() }, /vaquita/); S.op(0, { t: 'vendeparte', id: id(), pct: 40 }); b = S.p(0).bal; S.op(1, { t: 'entrarle', id: id(), pct: 40 }); assert.equal(S.p(0).bal, b + P * 0.4); assert.equal(S.M.props[0].s, undefined); const n = S.M.req.length; S.op(1, { t: 'caigo', tab: 't0', i: 21 }); assert.equal(S.M.req.length, n);
});

test('vaquita: el único socio que cae le paga al banco lo que no es suyo; la hipoteca, las casas y la quiebra se reparten', () => {
  const S = mesa(3, {}, CL); for (const p of S.M.pl) p.bal = 1e7; S.op(0, { t: 'comprar', i: 20 }); S.op(0, { t: 'comprar', i: 21, pct: 60 }); const q = S.M.props[1]; let b = S.p(0).bal; S.op(0, { t: 'caigo', tab: 't0', i: 21 }); assert.ok(S.p(0).bal < b); assert.equal(S.M.req.length, 0);
  S.op(1, { t: 'entrarle', id: q.id, pct: 40 }); const c = S.M.pl.map((p) => p.bal), k = S.M.tab[0].cat[21].hc * 100; S.op(0, { t: 'casa', id: q.id }); assert.deepEqual(S.M.pl.map((p, i) => p.bal - c[i]), [-k * 0.6, -k * 0.4, 0]); S.op(0, { t: 'casa', id: q.id, vende: 1 }); assert.deepEqual(S.M.pl.map((p, i) => p.bal - c[i]), [-k * 0.3, -k * 0.2, 0]);
  b = S.p(1).bal; S.op(0, { t: 'hipoteca', id: q.id }); assert.ok(S.p(1).bal > b); S.op(0, { t: 'bancarrota' }); const w = S.M.props.find((x) => x.id === q.id); assert.equal(w.o, S.p(1).id); assert.deepEqual(w.s, { [S.p(1).id]: 40 }); S.no(1, { t: 'salirse', id: q.id }, /único socio/);
});

test('vaquita: ocho celulares compran el mismo 60 % al mismo instante y solo gana uno', async () => {
  let G = null; const alm = { leer: async () => { await new Promise((r) => setTimeout(r, Math.random() * 6)); return { M: structuredClone(G), marca: G.v }; }, guardar: async (c, M, m) => { await new Promise((r) => setTimeout(r, Math.random() * 6)); if ((G?.v ?? null) !== m) return false; G = M; return true; } };
  const H = ['spider', 'hulk', 'iron', 'thor', 'cap', 'strange', 'panther', 'widow'].slice(0, 8), pide = async (d) => (await atender(alm, d))[1], a = await pide({ a: 'crear', tableros: CL, exp: {}, n: 'J0', h: H[0], pin: '1111' }), t = [a.tok]; for (let i = 1; i < 6; i++) { const r = await pide({ a: 'unir', code: a.code, n: 'J' + i, h: H[i], pin: '1111' }); if (r.tok) t.push(r.tok); } assert.ok(t.length > 3);
  Object.assign(G.pl[0], { usa: 1, pos: G.tab[0].cas.indexOf(21) }); await pide({ a: 'op', code: a.code, tok: t[0], op: { t: 'comprar', i: 21, pct: 40 }, k: 'a' }); assert.equal(G.props.length, 1); G.hasta = 0; const antes = G.pl.map((p) => p.bal), rs = await Promise.all(t.slice(1).map((tok, i) => pide({ a: 'op', code: a.code, tok, op: { t: 'entrarle', id: G.props[0].id, pct: 60 }, k: 'z' + i })));
  const ok = rs.filter((r) => r.vista); assert.equal(ok.length, 1); assert.ok(rs.filter((r) => r.error).every((r) => /Te ganaron/.test(r.error)), JSON.stringify(rs.map((r) => r.error))); assert.deepEqual(Object.values(G.props[0].s), [40, 60]); assert.equal(G.pl.filter((p, i) => p.bal !== antes[i]).length, 1);
});

test('objetos: uno solo de cada uno, se arrebata pagando 30 % más y paga en cada Salida', () => {
  const S = mesa(2), b = S.p(0).bal; S.op(0, { t: 'joya', k: 'escudo' }); assert.equal(S.p(0).bal, b - 20000); S.no(0, { t: 'joya', k: 'escudo' }, /Ya es tuyo/); S.no(1, { t: 'joya', k: 'escudo' }, /siguiente tiro/); S.M.tiros++; const c = S.p(1).bal; S.op(1, { t: 'joya', k: 'escudo' }); assert.equal(S.p(0).bal, b + 6000); assert.equal(S.p(1).bal, c - 26000);
  S.op(1, { t: 'salida', tab: 't0' }); assert.ok(S.M.tx.some((x) => x.c === 2000 && /te paga/.test(x.por))); S.no(0, { t: 'joya', k: 'escudo', vende: 1 }, /no es tuyo/); const d = S.p(1).bal; S.op(1, { t: 'joya', k: 'escudo', vende: 1 }); assert.equal(S.p(1).bal, d + 12000); assert.ok(!S.M.joya.escudo);
});

test('fallas de la revisión: renta doble, deuda, casas gratis, preso y administrador en bancarrota', () => {
  const S = mesa(3, { venta: 1 }, [{ ed: 'm-clasico', n: 'S', sim: 'M', ini: 1500, sal: 200 }]); S.p(0).bal = 9e6; S.op(0, { t: 'comprar', i: 20 }); S.op(0, { t: 'comprar', i: 21 }); S.op(1, { t: 'caigo', tab: 't0', i: 21 }); const id = S.M.props[1].id; S.no(0, { t: 'cobrar', a: S.p(1).id, prop: id }, /ya tiene ese cobro/);
  S.p(0).ofe.push('f01'); const b = S.p(0).bal; S.op(0, { t: 'casa', id }); S.op(0, { t: 'casa', id, vende: 1 }); assert.equal(S.p(0).bal, b); S.p(0).ofe = [];
  S.p(0).bal = -50000; S.op(0, { t: 'trato', a: S.p(1).id, doy: [id], pido: [], px: 300 }); S.op(1, { t: 'cierre', id: S.M.tratos[0].id, ok: 1 }); assert.equal(S.p(0).bal, -20000);
  S.p(1).jail = 1; S.no(1, { t: 'caigo', tab: 't0', i: 3 }, /cárcel/); S.p(2).sal = 1; S.no(2, { t: 'comprar', i: 3 }, /cobra tu Salida/); S.op(0, { t: 'bancarrota' }); S.op(0, { t: 'colocar', a: S.p(1).id, pos: 4 }); S.no(0, { t: 'banco', cobra: 1, x: 1, por: 'x' }, /fuera/); S.op(1, { t: 'bancarrota' }); assert.ok(S.M.fin); assert.equal(S.ver(2).ranking[0].id, S.p(2).id);
});
