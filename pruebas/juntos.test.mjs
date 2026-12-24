// Subasta por votación, préstamos, apuestas y medallas.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { mesa } from './mesa.mjs'; import { reloj, precios, operar } from '../src/juego.mjs'; import { deComun, monto } from '../public/catalogo.mjs'; import { APUESTAS, atina, CONVENCE } from '../public/juntos.mjs'; import { jugables } from '../public/eventos.mjs';
const T = [['t-mex', 'Mexicano', '$', 150000, 20000], ['m-super', 'Súper', 'M', 1500, 200], ['t-marvel3', 'Marvel', 'C', 1500, 200]].map(([ed, n, sim, ini, sal]) => ({ ed, n, sim, ini, sal }));
const nueva = (n = 3) => { const S = mesa(n, { eq: 1 }, T); S.M.tiro = { p: S.p(0).id, n: 1, d: 0 }; return S; };
const bal = (S) => S.M.pl.map((p) => p.bal), suma = (p) => Object.values(p.div).reduce((a, x) => a + x, 0), cuadra = (S) => S.M.pl.forEach((p) => assert.equal(suma(p), p.bal));
const no = (g, r) => assert.throws(g, r), id = (S, i) => S.p(i).id;
// Deja lista una votación, sin esperar al reloj.
const vota = (S, i = 1) => { const M = S.M, v = M.pl.map((p) => p.id), t = M.tab.find((x) => x.ed === 'm-super'); M.hasta = 0; M.sub = null; M.sorp = { t: Date.now() + 1e9, k: 'votacion', r: { id: M.seq++, k: 'votacion', c: 0, pena: 0, fin: Date.now() + 30000, faltan: [...v], va: v, pts: {}, vo: {}, si: {}, of: [], fase: 1, q: { b: t.id, i, n: t.cat[i].n } } }; };
const vence = (S) => { const M = S.M; M.hasta = 0; M.rel = { t: M.sorp.r.fin, n: 0 }; return reloj(M, M.sorp.r.fin + 1); }, dice = (S, i, v) => S.crudo(i, { t: 'vota', q: 'voto', v });
const fin = (S) => S.M.ev.lin.at(-1);

test('votación: si todos quieren, sale a subasta y el dinero no cambia', () => { const S = nueva(); vota(S); const b = bal(S); for (const i of [0, 1, 2]) dice(S, i, 1); no(() => dice(S, 0, 0), /Ya votaste/); assert.ok(S.M.sorp.r.fin < Date.now() + 5000, 'no espera de más'); vence(S); assert.ok(S.M.sub?.ev); assert.equal(S.M.sorp.r, null); assert.deepEqual(bal(S), b); no(() => S.crudo(S.M.pl.findIndex((p) => p.id === S.ver(0).toca), { t: 'tirar' }), /subasta del evento/); S.crudo(1, { t: 'puja', id: S.M.sub.id, c: S.M.sub.min }); assert.equal(S.M.sub.p, id(S, 1)); });
test('votación: quien no contesta cuenta como sí', () => { const S = nueva(); vota(S); dice(S, 0, 1); vence(S); assert.ok(S.M.sub); });
test('votación: con uno que no quiera y no se convenza, no hay subasta ni se cobra nada', () => {
  for (const firme of [0, 1]) { const S = nueva(); vota(S); const b = bal(S); dice(S, 0, 1); dice(S, 1, 0); dice(S, 2, 1); vence(S); assert.equal(S.M.sorp.r.fase, 2); assert.equal(S.M.sub, null); S.crudo(0, { t: 'vota', q: 'ofrece', a: id(S, 1), m: 3 }); if (firme) S.crudo(1, { t: 'vota', q: 'firme' }); vence(S); assert.equal(S.M.sub, null); assert.equal(S.M.sorp.r, null); assert.deepEqual(bal(S), b); assert.equal(fin(S).e.fase, 'nada'); }
});
test('votación: si nadie quiere, se acaba ahí', () => { const S = nueva(); vota(S); for (const i of [0, 1, 2]) dice(S, i, 0); vence(S); assert.equal(S.M.sorp.r, null); assert.equal(S.M.sub, null); });
test('votación: convencer con dinero y con un giro', () => {
  const S = nueva(4); vota(S); const b = bal(S), u = S.M.inicio / 100; for (const [i, v] of [[0, 1], [1, 0], [2, 1], [3, 0]]) dice(S, i, v); vence(S);
  no(() => S.crudo(1, { t: 'vota', q: 'ofrece', a: id(S, 3), m: 1 }), /dijiste que no/); no(() => S.crudo(0, { t: 'vota', q: 'ofrece', a: id(S, 2), m: 1 }), /ya contestó/); no(() => S.crudo(0, { t: 'vota', q: 'ofrece', a: id(S, 1), m: 77 }), /Escoge/); no(() => S.crudo(0, { t: 'vota', q: 'acepta' }), /no te toca/);
  S.crudo(0, { t: 'vota', q: 'ofrece', a: id(S, 1), m: 1 }); S.crudo(0, { t: 'vota', q: 'ofrece', a: id(S, 1), m: 5 }); S.crudo(2, { t: 'vota', q: 'ofrece', a: id(S, 1), m: 3 }); S.crudo(2, { t: 'vota', q: 'ofrece', a: id(S, 3), g: 1 }); assert.equal(S.M.sorp.r.of.length, 3, 'la oferta nueva cambia a la anterior');
  S.crudo(1, { t: 'vota', q: 'acepta' }); assert.deepEqual(bal(S), b, 'nadie paga hasta que todos quieran'); S.crudo(3, { t: 'vota', q: 'acepta' }); vence(S); assert.ok(S.M.sub?.ev);
  const d = bal(S).map((x, i) => x - b[i]); assert.equal(d[0] + d[1] + d[2], d[3] - monto(S.M.tab.find((t) => t.id === S.p(2).tab), S.M.inicio, 4)); assert.equal(d[1], -d[0] + monto(S.M.tab.find((t) => t.id === S.p(2).tab), S.M.inicio, 3)); assert.deepEqual(S.p(3).rul, ['premio']); cuadra(S);
  const c = S.p(3).bal; S.crudo(3, { t: 'girar' }); assert.equal(S.p(3).rul.length, 0); assert.ok(S.p(3).bal >= c, 'la ruleta de premios nunca quita');
});
test('votación: se puede dar nada o la cantidad que uno escriba', () => {
  const S = nueva(); vota(S); for (const [i, v] of [[0, 1], [1, 0], [2, 1]]) dice(S, i, v); vence(S); const b = bal(S), of = (i, o) => S.crudo(i, { t: 'vota', q: 'ofrece', a: id(S, 1), ...o }), t = S.M.tab.find((x) => x.id === S.p(0).tab), cien = Math.round((t.ini / 100) * 1.7);
  of(0, { m: 3 }); of(0, { m: 0 }); assert.equal(S.M.sorp.r.of.length, 0, 'nada quita la oferta'); of(0, { x: cien }); assert.equal(S.M.sorp.r.of.length, 1); const c = S.M.sorp.r.of[0].c; assert.ok(Number.isInteger(c) && c > 0);
  for (const x of [-5, 0, NaN, 'hola', null, 1e12, {}, [7]]) { no(() => of(2, { x })); assert.equal(S.M.sorp.r.of.length, 1); } no(() => of(2, { c: 5 }), /Escoge cuánto/); no(() => of(2, {}), /Escoge cuánto/);
  S.crudo(1, { t: 'vota', q: 'acepta' }); vence(S); assert.ok(S.M.sub?.ev); assert.deepEqual(bal(S).map((x, i) => x - b[i]), [-c, c, 0]); cuadra(S);
});
test('votación: si nadie da nada, quien no quería puede aceptar gratis', () => { const S = nueva(); vota(S); const b = bal(S); for (const [i, v] of [[0, 1], [1, 0], [2, 1]]) dice(S, i, v); vence(S); S.crudo(0, { t: 'vota', q: 'ofrece', a: id(S, 1), m: 0 }); S.crudo(1, { t: 'vota', q: 'acepta' }); vence(S); assert.ok(S.M.sub?.ev); assert.deepEqual(bal(S), b); });
test('votación: nadie promete más de lo que tiene, y si ya no le alcanza no hay subasta', () => {
  const S = nueva(); vota(S); for (const [i, v] of [[0, 1], [1, 0], [2, 1]]) dice(S, i, v); vence(S); S.p(0).bal = 10; S.p(0).div = { [S.p(0).tab]: 10 }; no(() => S.crudo(0, { t: 'vota', q: 'ofrece', a: id(S, 1), m: 1 }), /No te alcanza/);
  S.crudo(2, { t: 'vota', q: 'ofrece', a: id(S, 1), m: 5 }); S.crudo(1, { t: 'vota', q: 'acepta' }); S.p(2).bal = 1; S.p(2).div = { [S.p(2).tab]: 1 }; const b = bal(S); vence(S); assert.equal(S.M.sub, null); assert.deepEqual(bal(S), b); assert.match(fin(S).m, /ya no le alcanza/);
});
test('votación: si alguien quiebra a media votación, sigue con los demás', () => { const S = nueva(); vota(S); dice(S, 0, 1); dice(S, 1, 0); S.crudo(1, { t: 'bancarrota' }); dice(S, 2, 1); vence(S); assert.ok(S.M.sub, 'quien se opuso ya no está'); });
test('votación: no hay tiros mientras votan y solo sale si queda algo libre', () => { const S = nueva(); vota(S); const i = S.M.pl.findIndex((p) => p.id === S.ver(0).toca); no(() => S.crudo(i, { t: 'tirar' }), /terminen el reto/); const x = { vivos: S.M.pl, props: () => 1, casas: () => 1, invertido: () => 0, gemas: () => 0, preso: () => 0, hipotecas: () => 0, encerrable: () => 0, tiene: () => 0, libres: 0, rifables: () => 0 }; assert.ok(!jugables(S.M, x).includes('votacion')); assert.ok(jugables(S.M, { ...x, rifables: () => 1 }).includes('votacion')); });

const presta = (S, de, a, x, pct = 20, n = 3) => { S.op(de, { t: 'presta', a: id(S, a), x, pct, n }); return S.M.pres.at(-1).id; }, tiro = (S, i) => { const M = S.M; M.tiro = { p: M.pl[(i + M.pl.length - 1) % M.pl.length].id, n: M.tiro.n, d: 0, libre: 1 }; M.sorp = null; M.sub = null; M.cola = []; M.req = []; for (const p of M.pl) Object.assign(p, { jail: 0, sal: 0, carta: null, rul: [], ubica: 0, imp: 0, pend: null, dob: 0, pierde: 0 }); S.crudo(i, { t: 'tirar' }); };
const plano = (S) => { for (const p of S.M.pl) p.tab = 't1'; };
test('préstamo: se propone, se acepta y se cobra solo después de los tiros acordados', () => {
  const S = nueva(); plano(S); const b = bal(S), d = presta(S, 0, 1, 100); assert.deepEqual(bal(S), b, 'proponer no mueve dinero'); no(() => S.op(0, { t: 'prestado', id: d, ok: 1 }), /no es para ti/); no(() => S.op(2, { t: 'prestado', id: d, ok: 1 }), /no es para ti/);
  S.op(1, { t: 'prestado', id: d, ok: 1 }); const r = S.M.pres[0], c = r.c; assert.equal(S.p(0).bal, b[0] - c); assert.equal(S.p(1).bal, b[1] + c); assert.equal(r.t, Math.round(c * 1.2)); cuadra(S);
  tiro(S, 1); tiro(S, 1); assert.equal(S.M.pres.length, 1); tiro(S, 0); assert.equal(S.M.pres.length, 1, 'solo cuentan los tiros de quien debe'); tiro(S, 1); assert.equal(S.M.pres.length, 0); const x = S.M.tx.find((z) => z.por === 'Pago de préstamo'); assert.equal(x.c, r.t); assert.equal(x.a, id(S, 1)); assert.equal(x.b, id(S, 0)); cuadra(S);
});
test('préstamo: si no alcanza, paga lo que tenga y lo demás se cobra después', () => { const S = nueva(); plano(S); const d = presta(S, 0, 1, 200, 50); S.op(1, { t: 'prestado', id: d, ok: 1 }); const p = S.p(1); p.nt = 99; p.bal = 1; p.div = { t1: 1 }; const t = S.M.pres[0].t; tiro(S, 1); const x = S.M.tx.filter((z) => z.por === 'Pago de préstamo').reduce((a, z) => a + z.c, 0); assert.ok(x > 0 && S.M.pres[0]?.t === t - x); assert.ok(S.p(1).bal >= 0); });
test('préstamo: pedir, rechazar, pagar antes y los límites', () => {
  const S = nueva(); S.op(1, { t: 'presta', a: id(S, 0), x: 1000, pct: 10, n: 5, pide: 1 }); const d = S.M.pres[0]; assert.equal(d.de, id(S, 0)); assert.equal(d.a, id(S, 1)); S.op(0, { t: 'prestado', id: d.id, ok: 1 }); S.op(1, { t: 'pagapres', id: d.id }); assert.equal(S.M.pres.length, 0); no(() => S.op(1, { t: 'pagapres', id: d.id }), /ya no existe/);
  const e = presta(S, 0, 1, 1000); S.op(1, { t: 'prestado', id: e }); assert.equal(S.M.pres.length, 0);
  no(() => presta(S, 0, 0, 1000), /otro jugador/); no(() => presta(S, 0, 1, 1000, 37), /interés/); no(() => presta(S, 0, 1, 1000, 10, 4), /cuándo/); no(() => presta(S, 0, 1, 1e9), /alcanza/); no(() => presta(S, 0, 1, -5), /cantidad/);
  for (let i = 0; i < 3; i++) S.op(1, { t: 'prestado', id: presta(S, 0, 1, 1000), ok: 1 }); no(() => presta(S, 0, 1, 1000), /tres préstamos/);
});
test('préstamo: queda igual en su moneda aunque el mercado se mueva', () => { const S = nueva(); const d = presta(S, 0, 1, 10000); S.op(1, { t: 'prestado', id: d, ok: 1 }); const M = S.M; let t = Date.now(); reloj(M, t); for (let i = 0; i < 60; i++) { t += 10000; if (M.sorp) M.sorp.t = t + 1e9; reloj(M, t); } const r = M.pres[0], en = (c) => deComun(M.tab.find((x) => x.id === r.k), c); assert.ok(Math.abs(en(r.t) - 12000) < 150, en(r.t)); assert.deepEqual(precios(M, S.p(1).tok).ps[r.id], [r.c, r.t]); });
test('préstamo: al terminar se ajustan las cuentas y en bancarrota se paga primero', () => {
  { const S = nueva(); plano(S); S.op(1, { t: 'prestado', id: presta(S, 0, 1, 100, 50), ok: 1 }); const b = bal(S), t = S.M.pres[0].t; S.crudo(0, { t: 'terminar' }); assert.equal(S.p(0).bal, b[0] + t); assert.equal(S.p(1).bal, b[1] - t); assert.equal(S.M.pres.length, 0); cuadra(S); }
  { const S = nueva(); plano(S); S.op(1, { t: 'prestado', id: presta(S, 0, 1, 100, 50), ok: 1 }); const b = bal(S), t = S.M.pres[0].t; S.crudo(1, { t: 'bancarrota' }); assert.equal(S.p(0).bal, b[0] + t); assert.equal(S.p(1).bal, 0); assert.equal(S.M.pres.length, 0); }
  { const S = nueva(); S.op(1, { t: 'prestado', id: presta(S, 0, 1, 1000), ok: 1 }); S.crudo(0, { t: 'bancarrota' }); assert.equal(S.M.pres.length, 0, 'si quiebra quien prestó, ya no se debe'); }
});

test('apuestas: lo que pagan es casi justo, nunca de más', () => { let n = 0; const van = {}; for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) for (const [x, y, w] of [[a, b, 9], [-a, b, 3], [a, -b, 3], [-a, -b, 1]]) { n += w; for (const [k] of APUESTAS) if (atina(k, [x, y])) van[k] = (van[k] || 0) + w; } for (const [k, , , m] of APUESTAS) { const e = (van[k] / n) * m; assert.ok(e > 0.9 && e < 1, k + ' ' + e); } });
test('apuestas: se cobran al apostar y se pagan con los dados de esa persona', () => {
  const van = { si: 0, no: 0 }; for (let z = 0; z < 60; z++) {
    const S = nueva(); plano(S); const [k, , , m] = APUESTAS[z % 4], b = S.p(2).bal; S.op(2, { t: 'apuesta', a: id(S, 1), k, m: 3 }); const c = S.M.ap[0].c; assert.equal(S.p(2).bal, b - c); no(() => S.op(2, { t: 'apuesta', a: id(S, 1), k, m: 1 }), /Ya tienes/); tiro(S, 0); assert.equal(S.M.ap.length, 1, 'espera a la persona correcta');
    tiro(S, 1); assert.equal(S.M.ap.length, 0); const g = S.M.tx.find((x) => x.por === 'Apuesta ganada'), ok = atina(k, S.p(1).dado); assert.equal(!!g, ok); if (g) assert.equal(g.c, Math.round(c * m)); van[ok ? 'si' : 'no']++; cuadra(S);
  } assert.ok(van.si && van.no);
});
test('apuestas: no se vale a tus dados, se puede quitar y regresa si esa persona ya no tira', () => {
  const S = nueva(), b = S.p(2).bal; no(() => S.op(2, { t: 'apuesta', a: id(S, 2), k: 'seis', m: 1 }), /propios dados/); no(() => S.op(2, { t: 'apuesta', a: id(S, 1), k: 'nada', m: 1 }), /Escoge/); no(() => S.op(2, { t: 'apuesta', a: id(S, 1), k: 'seis', m: 50 }), /cuánto/); S.op(2, { t: 'apuesta', a: id(S, 1), k: 'seis', m: 5 }); S.op(2, { t: 'noapuesta' }); assert.equal(S.p(2).bal, b);
  S.op(2, { t: 'apuesta', a: id(S, 1), k: 'seis', m: 5 }); S.crudo(1, { t: 'bancarrota' }); assert.equal(S.p(2).bal, b); assert.equal(S.M.ap.length, 0); S.op(2, { t: 'apuesta', a: id(S, 0), k: 'seis', m: 5 }); S.crudo(0, { t: 'terminar' }); assert.equal(S.p(2).bal, b);
  const R = nueva(); plano(R); const v = R.p(2).bal; R.op(2, { t: 'apuesta', a: id(R, 1), k: 'avanza', m: 5 }); R.p(1).blanco = 1; tiro(R, 1); assert.equal(R.p(2).bal, v, 'con dados arreglados no se vale');
});

test('medallas y resumen salen solo al final', () => {
  const S = nueva(); assert.equal(S.ver(0).med, null); S.op(0, { t: 'comprar', i: 1 }); S.op(0, { t: 'cobrar', a: id(S, 1), prop: S.M.props[0].id, x: 500 }); S.op(1, { t: 'responder', id: S.M.req.at(-1).id, ok: 1 }); vota(S, 3); vence(S); const s = S.M.sub; S.crudo(2, { t: 'puja', id: s.id, c: s.min }); S.M.sub.fin = 0; S.crudo(0, { t: 'cerrar' }); S.p(1).vuelta = 2; S.crudo(0, { t: 'terminar' });
  const v = S.ver(1), m = Object.fromEntries(v.med.map((x) => [x.k, x])); assert.deepEqual(m.cobro.ids, [id(S, 0)]); assert.deepEqual(m.sal.ids, [id(S, 1)]); assert.deepEqual(m.trato.ids, [id(S, 2)]); assert.match(m.trato.m, /subasta/); assert.ok(m.trato.c > 0); assert.deepEqual(m.vueltas.ids, [id(S, 1)]); assert.equal(m.apuesta, undefined); assert.ok(v.res.min >= 1); assert.equal(v.res.props, 2);
});
test('una mesa vieja sigue sirviendo', () => { const S = nueva(); delete S.M.pres; delete S.M.ap; for (const p of S.M.pl) { delete p.st; delete p.nt; } plano(S); tiro(S, 1); assert.deepEqual(S.ver(0).pres, []); S.crudo(0, { t: 'terminar' }); assert.ok(Array.isArray(S.ver(0).med)); });
test('los celulares solo ven sus propios préstamos', () => { const S = nueva(); presta(S, 0, 1, 1000); assert.equal(S.ver(1).pres.length, 1); assert.equal(S.ver(2).pres.length, 0); });

// --- Lo que encontró la revisión
const debe = (S, de, a, x, n = 3, pct = 0) => { S.crudo(de, { t: 'presta', a: id(S, a), x, pct, n }); S.crudo(a, { t: 'prestado', id: S.M.pres.at(-1).id, ok: 1 }); return S.M.pres.at(-1); };
const saldo = (S, i, c) => { const p = S.p(i); p.bal = c; p.div = { [p.tab]: c }; };
const fase2 = (n, votos) => { const S = nueva(n); vota(S); votos.forEach((v, i) => dice(S, i, v)); vence(S); assert.equal(S.M.sorp.r.fase, 2); return S; };
const of = (S, de, a, o) => S.crudo(de, { t: 'vota', q: 'ofrece', a: id(S, a), ...o }), di = (S, i, q, o = {}) => S.crudo(i, { t: 'vota', q, ...o });
test('revisión: «mejor no» ya no se puede cambiar', () => { const S = fase2(3, [1, 0, 1]); of(S, 0, 1, { m: 5 }); di(S, 1, 'firme'); no(() => di(S, 1, 'acepta'), /Ya dijeron que no/); no(() => of(S, 2, 1, { m: 5 }), /Ya dijeron que no/); vence(S); assert.equal(S.M.sub, null); });
test('revisión: si bajan la oferta, hay que verla otra vez antes de aceptar', () => { const S = fase2(3, [1, 0, 1]); of(S, 0, 1, { m: 5 }); const vio = S.M.sorp.r.of[0].c; of(S, 0, 1, { m: 1 }); no(() => di(S, 1, 'acepta', { vio, vg: 0 }), /oferta cambió/); of(S, 0, 1, { g: 1 }); no(() => di(S, 1, 'acepta', { vio: 5, vg: 0 }), /oferta cambió/); di(S, 1, 'acepta', { vio: 0, vg: 1 }); vence(S); assert.ok(S.M.sub?.ev); });
test('revisión: quien ofreció y quiebra deja a la otra persona decidir de nuevo', () => { const S = fase2(4, [1, 0, 1, 1]); of(S, 0, 1, { m: 5 }); di(S, 1, 'acepta'); S.crudo(0, { t: 'bancarrota' }); assert.equal(S.M.sorp.r.of.length, 0); assert.ok(!S.M.sorp.r.si[id(S, 1)]); vence(S); assert.equal(S.M.sub, null); });
test('revisión: si solo quedan los que no quieren, no se espera el minuto', () => { const S = fase2(3, [1, 0, 0]); S.crudo(0, { t: 'bancarrota' }); assert.ok(S.M.sorp.r.fin < Date.now() + 9000); });
test('revisión: guardar el dinero en inversiones no evita pagar un préstamo', () => {
  for (const f of ['ahorro', 'casas']) for (const quiebra of [0, 1]) {
    const S = nueva(), u = S.M.tab.find((t) => t.id === S.p(1).tab).ini; const r = debe(S, 0, 1, u * 0.2); S.p(1).nt = 9; r.en = 1; const b = S.p(0).bal, t = r.t;
    const F = f === 'ahorro' ? f : S.M.inv && Object.keys(S.M.inv).find((k) => S.M.inv[k].p && !/^g|alma|poder|mente|tiempo|espacio|realidad/.test(k)); S.crudo(1, { t: 'invertir', f: F, x: Math.floor(u * 0.4) }); saldo(S, 1, 100);
    if (quiebra) S.crudo(1, { t: 'bancarrota' }); else { S.M.sorp = null; S.M.tiro = { p: id(S, 0), n: 1, d: 0 }; S.M.orden = S.M.pl.map((p) => p.id); S.p(1).pend = null; S.M.hasta = 0; S.crudo(1, { t: 'tirar' }); }
    assert.ok(S.p(0).bal >= b + t - 1, `${F} ${quiebra}: ${S.p(0).bal - b} de ${t}`);
  }
});
test('revisión: al terminar, los préstamos en cadena se pagan igual sin importar el orden', () => {
  const r = [0, 1].map((al) => { const S = nueva(4), u = S.M.tab.find((t) => t.id === S.p(0).tab).ini * 0.2, l = [[1, 0], [2, 1]]; for (const [de, a] of al ? [...l].reverse() : l) debe(S, de, a, u, 10); saldo(S, 1, 0); const b = bal(S); S.crudo(0, { t: 'terminar' }); assert.equal(S.M.pres.length, 0); return bal(S).map((x, i) => x - b[i]); }); assert.deepEqual(r[0], r[1]); assert.equal(r[0][1], 0); assert.ok(r[0][2] > 0);
});
test('revisión: prestar no te hace pasar por último lugar', () => { const S = nueva(); S.M.pl.forEach((p) => { p.vuelta = 1; }); saldo(S, 0, S.p(1).bal * 1.2); assert.equal(S.ver(0).yo.zaga, 0); debe(S, 0, 1, S.M.tab.find((t) => t.id === S.p(0).tab).ini * 0.8); assert.ok(S.p(0).bal < S.p(2).bal); assert.equal(S.ver(0).yo.zaga, 0); });
test('revisión: con rumbo fijo o pasos extra se regresan las apuestas de avanzar y regresar', () => {
  for (const k of ['voltea', 'mas', 'nada']) for (let z = 0; z < 25; z++) { const S = nueva(); S.M.sorp = null; S.M.tiro = { p: id(S, 2), n: 1, d: 0 }; S.M.orden = S.M.pl.map((p) => p.id); if (k !== 'nada') S.p(0)[k] = k === 'mas' ? 3 : 1; S.crudo(1, { t: 'apuesta', a: id(S, 0), k: 'avanza', m: 5 }); S.crudo(2, { t: 'apuesta', a: id(S, 0), k: 'regresa', m: 5 }); S.M.hasta = 0; S.crudo(0, { t: 'tirar' }); assert.equal(S.M.ap.length, 0); const dev = S.M.tx.filter((x) => x.por === 'Apuesta devuelta').length; assert.equal(dev, k === 'nada' ? 0 : 2, k); }
});
test('revisión: la apuesta de quien quiebra llega a quien le prestó', () => { const S = nueva(), r = debe(S, 0, 1, S.M.tab.find((t) => t.id === S.p(1).tab).ini * 0.2); S.crudo(1, { t: 'apuesta', a: id(S, 2), k: 'dobles', m: 5 }); const c = S.M.ap[0].c, b = S.p(0).bal; saldo(S, 1, 0); S.crudo(1, { t: 'bancarrota' }); assert.equal(S.p(0).bal - b, Math.min(c, r.t)); });
test('revisión: un pago a medias no le dice a la mesa cuánto tenías', () => { const S = nueva(), r = debe(S, 0, 1, S.M.tab.find((t) => t.id === S.p(1).tab).ini * 0.5); r.en = 1; S.M.sorp = null; S.M.tiro = { p: id(S, 0), n: 1, d: 0 }; S.M.orden = S.M.pl.map((p) => p.id); saldo(S, 1, 12345); S.M.hasta = 0; S.crudo(1, { t: 'tirar' }); const v = JSON.stringify([S.ver(2).news, S.ver(2).ev]); assert.match(v, /pagó una parte/); assert.ok(!v.includes('12345')); });
test('revisión: los turnos saltados no cuentan como tiros', () => { const S = nueva(); S.M.sorp = null; S.M.orden = S.M.pl.map((p) => p.id); S.crudo(0, { t: 'salta' }); S.crudo(0, { t: 'terminar' }); assert.equal(S.ver(0).res.tiros, 0); });
test('revisión: no se vota por una propiedad que alguien está decidiendo', () => { const S = nueva(2), M = S.M, t = M.tab[0]; M.tiro = { p: id(S, 0), n: 1, d: 0 }; S.p(0).pend = { b: t.id, i: 2 }; for (let z = 0; z < 4000; z++) { M.sorp = { t: 0, k: '', r: null }; M.hasta = 0; M.ev = null; M.sub = null; reloj(M, Date.now()); if (M.sorp?.r?.k === 'votacion') assert.ok(!(M.sorp.r.q.b === t.id && M.sorp.r.q.i === 2)); } });
