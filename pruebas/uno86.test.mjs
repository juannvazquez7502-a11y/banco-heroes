// Un solo dinero, intercambio de porcentajes en privado y que el dinero siempre cuadre.
import test from 'node:test'; import assert from 'node:assert/strict';
import { crear, unir, operar, ver, precios, reloj } from '../src/juego.mjs'; import { dinero, aComun } from '../public/catalogo.mjs'; import { reglaDe } from '../public/cajas.mjs'; import { HEROES } from '../public/catalogo.mjs';
const CAJAS = { super: { ed: 'm-super', n: 'Súper', sim: 'M', ini: 1500, sal: 200 }, marvel: { ed: 't-marvel3', n: 'Marvel', sim: 'C', ini: 1500, sal: 200 }, mex: { ed: 't-mex', n: 'México', sim: '$', ini: 150000, sal: 20000 } };
let k = 0; const arma = (n = 3, l = ['super', 'marvel', 'mex'], exp = {}) => { const M = crear('ABCDE', l.map((x) => CAJAS[x]), { eq: 1, uni: 1, casas: 'color', ...exp }), tk = Object.keys(HEROES).slice(0, n).map((h, i) => unir(M, { h, n: 'J' + i }).tok); M.hasta = 0; return { M, tk, op: (i, o) => { M.hasta = 0; return operar(M, tk[i], o, 'u' + k++); } }; };
const da = (M, b, i, p, h = 0) => { const e = M.tab.find((t) => t.id === b).cat[i]; const q = { id: 'z' + M.seq++, i, b, n: e.n, col: e.col, k: e.k, price: e.price, rent: e.rs[0], rs: [...e.rs], hc: e.hc, h, mort: 0, o: M.pl[p].id, ...(e.hm ? { hm: e.hm } : {}), ...(e.g ? { g: e.g } : {}) }; M.props.push(q); return q; };

test('todos ven el mismo precio, sin importar en qué tablero estén', () => {
  const { M, tk } = arma(); assert.equal(M.uni, 1); M.pl[1].tab = 't1'; M.pl[2].tab = 't2'; da(M, 't2', 0, 0); da(M, 't1', 4, 1);
  const V = tk.map((t) => ver(M, t)), pinta = (v, c) => dinero(v.tab.find((t) => t.id === v.yo.tab), c);
  for (const c of [100, 12345, 50000, 320000]) assert.equal(new Set(V.map((v) => pinta(v, c))).size, 1);
  for (const x of V[0].mercado) assert.equal(new Set(V.map((v) => pinta(v, v.mercado.find((z) => z.id === x.id).v))).size, 1);
  assert.equal(new Set(V.map((v) => v.yo.bal)).size, 1); for (const v of V) assert.deepEqual(v.yo.div, { [v.yo.tab]: v.yo.bal });
});
test('los precios son los impresos en la caja; en México sin dos ceros', () => {
  const { M } = arma(); for (const t of M.tab) for (const e of t.cat) if (e.price > 0) assert.equal(dinero(t, aComun(t, e.price)), '$' + Math.round((e.price * 1500) / t.ini).toLocaleString('es-MX'));
  assert.equal(new Set(M.tab.map((t) => aComun(t, t.sal))).size, 1, 'la Salida paga igual en todos'); assert.ok(M.tab.every((t) => !t.pod && !t.fx));
});
test('el valor del dinero ya no sube ni baja, y no se cambia', () => {
  const { M, op } = arma(); M.tiro = { p: M.pl[0].id, n: 3, d: 0 }; let T = Date.now(); reloj(M, T); for (let i = 0; i < 30; i++) reloj(M, T += 10000); assert.ok(M.tab.every((t) => (t.fx || 1) === 1));
  M.sorp = null; assert.throws(() => op(0, { t: 'cambiar', de: 't0', a: 't1', x: 10 }), /mismo dinero/);
});
test('una mesa de un solo tablero sigue con el dinero de su caja, y una mesa vieja no cambia', () => {
  const a = arma(2, ['mex']).M; assert.ok(!a.uni); assert.match(dinero(a.tab[0], 100000), /000$/); const b = crear('ABCDE', Object.values(CAJAS), { eq: 1 }); assert.ok(!b.uni && b.tab.every((t) => !t.u));
});
test('49 % por 49 %: los dos quedan con parte y los dos ponen casas', () => {
  const { M, tk, op } = arma(), a = da(M, 't0', 14, 0), b = da(M, 't0', 15, 1), n = M.news[0].id, B = M.pl.map((p) => p.bal);
  assert.throws(() => op(0, { t: 'casa', id: a.id }), /color|parte/);
  op(0, { t: 'trato', a: M.pl[1].id, doy: [a.id], pido: [b.id], pd: { [a.id]: 49 }, pp: { [b.id]: 49 } });
  assert.equal(ver(M, tk[1]).tratos.length, 1); assert.equal(ver(M, tk[2]).tratos.length, 0, 'nadie más la ve'); assert.equal(M.news[0].id, n, 'proponer no avisa a nadie');
  op(1, { t: 'cierre', id: M.tratos[0].id, ok: 1 });
  assert.deepEqual(a.s, { [M.pl[0].id]: 51, [M.pl[1].id]: 49 }); assert.deepEqual(b.s, { [M.pl[1].id]: 51, [M.pl[0].id]: 49 }); assert.equal(a.o, M.pl[0].id); assert.equal(b.o, M.pl[1].id); assert.deepEqual(M.pl.map((p) => p.bal), B);
  assert.match(ver(M, tk[0]).news[0].m, /intercambio/); assert.ok(ver(M, tk[1]).ev); assert.ok(!ver(M, tk[2]).news.some((x) => /intercambio/.test(x.m)), 'tampoco al cerrar'); assert.equal(ver(M, tk[2]).ev, null);
  operar(M, tk[2], { t: 'cobrar', a: M.pl[0].id, x: 10, por: 'x' }, 'zz' + k++); // a quien no participa no lo detiene
  op(0, { t: 'casa', id: a.id }); op(1, { t: 'casa', id: b.id }); assert.equal(a.h, 1); assert.equal(b.h, 1);
  const tot = B.reduce((x, y) => x + y, 0) - M.pl.reduce((x, p) => x + p.bal, 0); assert.equal(tot, 2 * aComun(M.tab[0], a.hc), 'las casas cuestan lo que dicen'); assert.ok(M.pl.every((p) => p.bal % 100 === 0));
});
test('se puede dar una parte por dinero, y no más de lo que tienes', () => {
  const { M, op } = arma(), a = da(M, 't2', 0, 0), B = M.pl.map((p) => p.bal), x = { t: 'trato', a: M.pl[1].id, doy: [a.id], pido: [] };
  op(0, { ...x, pd: { [a.id]: 30 }, px: 80 }); op(1, { t: 'cierre', id: M.tratos[0].id, ok: 1 }); assert.equal(M.pl[0].bal, B[0] + 8000); assert.equal(M.pl[1].bal, B[1] - 8000); assert.equal(a.s[M.pl[1].id], 30);
  assert.throws(() => op(0, { ...x, pd: { [a.id]: 71 } }), /no tiene 71/); for (const n of [0, -5, 1.5, '20', null]) assert.throws(() => op(0, { ...x, pd: { [a.id]: n } }), /parte de 1 a 100/);
  assert.throws(() => op(0, { ...x, pido: [a.id], pd: { [a.id]: 10 }, pp: { [a.id]: 10 } }), /misma/); assert.throws(() => op(0, x), /vaquita/);
  op(0, { ...x, pd: { [a.id]: 70 } }); op(1, { t: 'cierre', id: M.tratos[0].id, ok: 1 }); assert.equal(a.o, M.pl[1].id); assert.ok(!a.s, 'quedó completa');
});
test('si la propuesta ya no se puede cumplir, no se mueve nada', () => {
  const { M, op } = arma(), a = da(M, 't0', 0, 0), b = da(M, 't0', 1, 1); op(0, { t: 'trato', a: M.pl[1].id, doy: [a.id], pido: [b.id], pd: { [a.id]: 60 }, pp: { [b.id]: 60 } });
  a.s = { [M.pl[0].id]: 50, [M.pl[2].id]: 50 }; assert.throws(() => op(1, { t: 'cierre', id: M.tratos[0].id, ok: 1 }), /no tiene 60/); assert.ok(!b.s); assert.equal(b.o, M.pl[1].id);
});
test('se compra al precio que se vio', () => {
  const { M, op } = arma(), p = M.pl[0], t = M.tab[0], i = 3; p.usa = 1; p.pos = t.cas.indexOf(i); p.vuelta = 1; const c = aComun(t, t.cat[i].price), y = p.bal;
  const real = ver(M, p.tok).tab[0].cat[i].price, cr = aComun(t, real); assert.throws(() => op(0, { t: 'comprar', i, vi: cr + 5000 }), /cambiar/); op(0, { t: 'comprar', i, vi: cr }); assert.equal(p.bal, y - cr); assert.ok(c > 0);
});
test('partida al azar: cada saldo es la suma de sus movimientos y siempre en pesos enteros', () => {
  const az = (l) => l[Math.floor(Math.random() * l.length)]; let hechos = 0, partes = 0;
  for (let g = 0; g < 6; g++) {
    const { M, tk } = arma(4, ['super', 'marvel', 'mex'], { turnos: 0, rojos: 0, neg: {} }); let T = Date.now();
    for (let n = 0; n < 500 && !M.fin; n++) {
      const j = Math.floor(Math.random() * 4), p = M.pl[j], v = ver(M, tk[j]), mias = v.duenos.filter((q) => (q.s || { [q.o]: 100 })[p.id] && !q.e), r = az(M.pl.filter((q) => q !== p)), suyas = v.duenos.filter((q) => (q.s || { [q.o]: 100 })[r.id] && !q.e), a = az(mias), b = az(suyas), libre = (t) => t.cat.map((_, i) => i).filter((i) => !M.props.some((q) => q.b === t.id && q.i === i)), t = M.tab.find((x) => x.id === p.tab), pc = (q, id) => { const m = (q.s || { [q.o]: 100 })[id]; return 1 + Math.floor(Math.random() * m); };
      const l = [{ t: 'tirar' }, { t: 'tirar' }, { t: 'tirar' }, { t: 'salida', tab: az(M.tab).id }, { t: 'comprar', i: t.cas?.[p.pos] }, { t: 'comprar', i: t.cas?.[p.pos], pct: 30 }, { t: 'pagar', a: r.id, x: 1 + Math.floor(Math.random() * 90) }, { t: 'invertir', f: 'ahorro', x: 37 }, { t: 'retirar', f: 'ahorro', k: 0.25 }, { t: 'impuesto' }, { t: 'terminar1' }];
      if (a) l.push({ t: 'casa', id: a.id }, { t: 'vendeparte', id: a.id, pct: 13 }, { t: 'hipotecar', id: a.id }, { t: 'subasta', prop: a.id }); if (b) l.push({ t: 'entrarle', id: b.id, pct: 7 }, { t: 'pideparte', id: b.id, mul: 125, l: { [r.id]: 3 } });
      if (a && b) l.push({ t: 'trato', a: r.id, doy: [a.id], pido: [b.id], pd: { [a.id]: pc(a, p.id) }, pp: { [b.id]: pc(b, r.id) }, dx: 11 });
      for (const x of M.tratos.filter((x) => x.a === p.id)) l.push({ t: 'cierre', id: x.id, ok: 1 }, { t: 'cierre', id: x.id, ok: 1 }); for (const x of M.pedidos.filter((x) => x.a === p.id)) l.push({ t: 'cierraparte', id: x.id, ok: 1 }); for (const x of M.req.filter((x) => x.a === p.id)) l.push({ t: 'responder', id: x.id, ok: 1 }); if (M.sub) l.push({ t: 'puja', id: M.sub.id, c: (M.sub.c || M.sub.min) + M.sub.paso });
      const o = az(l), antes = structuredClone(M); M.hasta = 0; M.sorp = null; if (M.sub && Math.random() < 0.3) M.sub.fin = 0;
      try { operar(M, tk[j], o, 'r' + k++); hechos++; if (o.t === 'cierre') partes++; } catch (e) { if (e.constructor.name !== 'Falla') throw e; for (const z of Object.keys(M)) delete M[z]; Object.assign(M, antes); }
      if (n % 7 === 0) reloj(M, T += 10000);
      for (const q of M.pl) { const s = M.tx.reduce((z, x) => z + (x.b === q.id ? x.c : 0) - (x.a === q.id ? x.c : 0), 0); assert.equal(q.bal, s, `${o.t}: ${q.n} tiene ${q.bal} y sus movimientos suman ${s}`); assert.equal(q.bal % 100, 0, `${o.t} dejó centavos: ${q.bal}`); }
      for (const q of M.props) if (q.s) { const s = Object.values(q.s).reduce((x, y) => x + y, 0); assert.ok(s > 0 && s <= 100 && Object.values(q.s).every((x) => Number.isInteger(x) && x > 0)); }
      for (const t of tk) JSON.stringify([ver(M, t), precios(M, t)]);
    }
  }
  assert.ok(hechos > 600, 'jugadas ' + hechos); assert.ok(partes > 3, 'intercambios ' + partes);
});
test('las casas gratis no se pagan en el intercambio forzado', () => {
  const { M, op } = arma(), a = da(M, 't0', 14, 1), b = da(M, 't0', 15, 1), c = da(M, 't0', 0, 0); M.pl[1].obra = 1; op(1, { t: 'casa', id: a.id }); assert.equal(a.h, 1); const x = M.pl[1].bal;
  const t = M.tab[0]; M.pl[0].usa = 1; M.pl[0].pos = t.cas.indexOf('X'); op(0, { t: 'forzar', mia: c.id, suya: b.id }); assert.equal(M.pl[1].bal, x); assert.ok(!/regresó/.test(M.news.map((z) => z.m).slice(0, 3).join())); assert.equal(a.h, 0);
});
// --- casos de los revisores
const cuadran = (M) => { for (const q of M.pl) { const s = M.tx.reduce((z, x) => z + (x.b === q.id ? x.c : 0) - (x.a === q.id ? x.c : 0), 0); assert.equal(q.bal, s, q.n); assert.equal(q.bal % 100, 0, q.n + ' ' + q.bal); } };
test('dar 60 % cambia quién manda, y tampoco se entera nadie más', () => {
  const { M, tk, op } = arma(), a = da(M, 't0', 14, 0); op(0, { t: 'trato', a: M.pl[1].id, doy: [a.id], pido: [], pd: { [a.id]: 60 }, px: 50 }); op(1, { t: 'cierre', id: M.tratos[0].id, ok: 1 }); assert.equal(a.o, M.pl[1].id);
  assert.ok(!ver(M, tk[2]).news.some((x) => /manda|intercambio/.test(x.m))); assert.equal(ver(M, tk[2]).ev, null); assert.ok(ver(M, tk[1]).news.some((x) => /manda/.test(x.m)));
});
test('agregar un tablero a media partida: precios de la caja, la misma Salida y todo cuadra', () => {
  for (const [uno, otro] of [['marvel', 'mex'], ['mex', 'super'], ['super', 'marvel']]) { const { M, op } = arma(3, [uno]); op(0, { t: 'pagar', a: M.pl[1].id, x: uno === 'mex' ? 1234 : 7.5 }); const b = M.pl.map((p) => p.bal); op(0, { t: 'tablero', ...CAJAS[otro] }); assert.equal(M.uni, 1); assert.ok(M.tab.every((t) => t.u && !t.pod)); cuadran(M); assert.ok(M.pl.every((p, i) => p.bal >= b[i])); assert.equal(new Set(M.tab.map((t) => aComun(t, t.sal))).size, 1);
    for (const t of M.tab) for (const e of t.cat) if (e.price > 0) assert.equal(aComun(t, e.price), Math.round((e.price * 1500) / t.ini) * 100); op(0, { t: 'tablero', ed: 'm-millonario', n: 'Mi', sim: '$', ini: 1500000, sal: 800000 }); assert.equal(new Set(M.tab.map((t) => aComun(t, t.sal))).size, 1); cuadran(M); }
});
test('una carta inventada paga lo que dice, en cualquier tablero', () => { for (const b of ['t0', 't1', 't2']) { const { M, op } = arma(), p = M.pl[0]; p.tab = b; op(0, { t: 'inventar', n: 'Mi carta', d: 'x', k: 'm', x: 100 }); p.carta = M.cust[0][0]; const y = p.bal; op(0, { t: 'jugar' }); assert.equal(p.bal - y, 10000, b); } });
test('no hay compras gratis ni pagos de cero', () => {
  const { M, op } = arma(); assert.throws(() => op(0, { t: 'pagar', a: M.pl[1].id, x: 0.4 }), /cantidad/); assert.throws(() => op(0, { t: 'invertir', f: 'ahorro', x: 0.49 }), /cantidad/);
  const q = da(M, 't0', 0, 1); q.mort = 1; q.s = { [M.pl[1].id]: 50 }; const y = M.pl[0].bal; assert.throws(() => op(0, { t: 'entrarle', id: q.id, pct: 1 }), /10 en 10/); op(0, { t: 'entrarle', id: q.id, pct: 10 }); assert.ok(y - M.pl[0].bal >= 100 && (y - M.pl[0].bal) % 100 === 0);
});
test('un préstamo que vence se paga con el Guardadito sin trabar el turno', () => {
  for (const pct of [0, 10, 20, 50]) { const { M, op } = arma(3), [a, b] = M.pl; try { op(0, { t: 'presta', a: b.id, x: 13, pct, n: 1 }); } catch { continue; } const r = M.pres[0]; assert.equal(r.t % 100, 0); op(1, { t: 'prestado', id: r.id, ok: 1 }); b.inv.ahorro = { v: 150, c: 100 }; r.en = 0; b.nt = 5; b.bal = r.t - 100; M.tiro = { p: a.id, n: 3, d: 0 }; op(1, { t: 'tirar' }); }
});
test('una hipoteca que llega completa se revisa antes de cerrar', () => {
  const { M, op } = arma(3, ['super', 'mex']), a = da(M, 't0', 14, 0); a.mort = 1; a.s = { [M.pl[0].id]: 49, [M.pl[1].id]: 51 }; a.o = M.pl[1].id; M.pl[1].bal = 0; op(0, { t: 'trato', a: M.pl[1].id, doy: [a.id], pido: [], pd: { [a.id]: 49 } }); try { op(1, { t: 'cierre', id: M.tratos[0].id, ok: 1 }); } catch (e) { assert.match(e.message, /alcanza/); } assert.ok(M.pl[1].bal >= 0);
});
// --- revisión 88
test('no se mandan pagos, cobros ni tratos de cero', () => {
  const { M, op } = arma(2), a = M.pl[1].id, q = da(M, 't0', 14, 0); for (const o of [{ t: 'pagar', a, x: 0.4, tab: 't0', por: 'x' }, { t: 'cobrar', a, x: 0.4, tab: 't0' }, { t: 'trato', a, doy: [q.id], pido: [], px: 0.4 }]) assert.throws(() => op(0, o), /Escribe una cantidad/); assert.equal(M.req.length + M.tratos.length, 0);
});
test('con Millonario en la mesa, su primera Salida paga igual que las demás', () => {
  const M = crear('ABCDE', [CAJAS.super, { ed: 'm-millonario', n: 'Millonario', sim: 'M', ini: 372000, sal: 40000 }], { eq: 1, uni: 1 }), [a, b] = M.tab, R = reglaDe(b); assert.equal(M.uni, 1); assert.equal(Math.round(aComun(b, R.estrellas[0])), Math.round(aComun(a, a.sal))); assert.ok(R.estrellas[1] > R.estrellas[0] && R.estrellas[2] > R.estrellas[1] && R.subir > 0);
});
test('una carta inventada vale lo mismo después de agregar un tablero', () => {
  const { M, op } = arma(2, ['mex']); op(0, { t: 'inventar', n: 'Uno', d: 'Dos', k: 'm', x: 10000 }); const id = Object.keys(M.cx || {})[0]; assert.ok(id); const antes = aComun(M.tab[0], M.cx[id][1]); op(0, { t: 'tablero', ...CAJAS.super }); assert.equal(M.uni, 1); assert.equal(M.cx[id][1], Math.round(antes / 100));
});
test('traspasar hipotecas nunca deja a nadie debiendo por redondeo', () => {
  const M = crear('ABCDE', [{ ed: 'm-clasico', n: 'Clásico', sim: 'M', ini: 1500, sal: 200 }, CAJAS.super], { eq: 1, uni: 1 }), tk = Object.keys(HEROES).slice(0, 2).map((h, i) => unir(M, { h, n: 'J' + i }).tok), z = (i, o) => { M.hasta = 0; return operar(M, tk[i], o, 'w' + k++); };
  const l = M.tab[0].cat.map((e, i) => [e, i]).filter(([e]) => e.price === 350 || e.price === 150).slice(0, 2).map(([, i]) => da(M, 't0', i, 0)); assert.equal(l.length, 2); for (const q of l) q.mort = 1; const p = M.pl[1]; p.bal = 2500; p.div = { [p.tab]: 2500 }; z(0, { t: 'trato', a: p.id, doy: l.map((q) => q.id), pido: [] }); assert.throws(() => z(1, { t: 'cierre', id: M.tratos[0].id, ok: 1 })); assert.equal(p.bal, 2500);
});
test('arreglar un barrio siempre cuesta por lo menos un peso', () => {
  const { M, op } = arma(2, ['super', 'mex'], { neg: { bar: 1 } }), q = da(M, 't0', 0, 0); q.s = { [M.pl[0].id]: 10 }; const a = M.pl[0].bal; op(0, { t: 'barrio', q: 'arregla', b: 't0', col: q.col }); assert.ok(M.pl[0].bal <= a - 100);
});
test('incursión: cada quien recibe lo que tenía antes, y solo la primera vez da dinero el banco', () => {
  const { M, op } = arma(3, ['mex']); op(0, { t: 'pagar', a: M.pl[1].id, x: 60000 }); const b = M.pl.map((q) => q.bal); op(0, { t: 'tablero', ...CAJAS.super }); assert.equal(M.uni, 1); assert.match(M.pl[0].antes9, /180,000/); assert.match(M.pl[1].antes9, /300,000/); assert.ok(M.pl.every((q, i) => q.bal >= b[i] && q.bal % 100 === 0));
  const c = M.pl.map((q) => q.bal); op(0, { t: 'tablero', ...CAJAS.marvel }); assert.deepEqual(M.pl.map((q) => q.bal), c); assert.ok(!M.news[0].c);
});
test('quién sigue: el que va después, y salta a quien pierde turno', () => {
  const { M, tk } = arma(3, ['mex']), id = M.pl.map((q) => q.id); M.orden = [...id]; M.turnos = 0; M.tiro = { p: id[2], n: 9, d: 0 }; const v = () => { const x = ver(M, tk[0]); return [x.espera || x.toca, x.sigue].map((z) => id.indexOf(z)).join(); };
  assert.equal(v(), '0,1'); M.pl[1].pierde = 1; assert.equal(v(), '0,2'); M.pl[1].pierde = 0; M.pl[1].out = 1; assert.equal(v(), '0,2'); M.pl[1].out = 0; M.tiro = { p: id[0], n: 10, d: 1 }; assert.equal(v(), '0,1'); M.pl[2].out = 1; M.pl[1].pierde = 1; M.tiro = { p: id[0], n: 11, d: 0 }; assert.equal(v(), '0,1');
});
