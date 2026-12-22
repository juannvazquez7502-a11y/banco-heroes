// Los poderes: cada uno en las tres familias de tablero, sus límites y que el dinero siempre cuadre.
import test from 'node:test';
import assert from 'node:assert/strict';
import { crear, unir, ver } from '../src/juego.mjs';
import { mesa } from './mesa.mjs';
import { PODERES, HEROES, FAMILIAS, VALES, ESPERA, EN_MESA, familia, extraEn, textoAqui, textoExtra, textoFamilia, cuando, llena } from '../public/poderes.mjs';
import { EDICIONES } from '../public/catalogo.mjs';

const TAB = { V: [{ ed: 't-marvel', n: 'Marvel', sim: 'C', ini: 1500, sal: 200 }], M: [{ ed: 'm-super', n: 'Súper', sim: 'M', ini: 1500, sal: 200 }], T: [{ ed: 't-fm150', n: 'Turista', sim: '$', ini: 1500, sal: 200 }] };
const TRES = [...TAB.M, ...TAB.V, ...TAB.T], c = (x) => x * 100;
// Mesa con los personajes que pidas y las fichas lejos de Salida.
const con = (hs, t = TRES, exp) => { const S = mesa(hs.length, exp, t); hs.forEach((h, i) => { S.M.pl[i].h = h; }); return S; };
const cuadra = (S) => {
  const b = Object.fromEntries(S.M.pl.map((p) => [p.id, 0])); for (const x of S.M.tx) { assert.ok(Number.isInteger(x.c) && x.c >= 0, x.por); if (x.a) b[x.a] -= x.c; if (x.b) b[x.b] += x.c; }
  for (const p of S.M.pl) { assert.equal(p.bal, b[p.id], p.n + ' no cuadra con sus movimientos'); assert.equal(Object.values(p.div).reduce((a, x) => a + x, 0), p.bal, 'divisas'); }
  for (const q of S.M.props) if (q.s) assert.ok(Object.values(q.s).reduce((a, x) => a + x, 0) <= 100, 'vaquita');
};
const dale = (S, o, i, extra = {}) => { S.M.props.push({ id: 'z' + i, i, b: 't0', n: 'Prueba', col: 0, k: 'c', price: 60, rent: 10, rs: [10, 20], hc: 0, h: 0, mort: 0, o: S.p(o).id, ...extra }); };
const cobra = (S, de, a, x, prop, id = 'r1') => S.M.req.push({ id, de: S.p(de).id, a: S.p(a).id, c: c(x), por: 'Renta', prop, venta: 0, t: 1 });

test('personajes: 26 en tres familias, textos sin huecos y claves de siempre', () => {
  assert.deepEqual(Object.keys(HEROES).slice(0, 8).sort(), ['cap', 'hulk', 'iron', 'marvel', 'panther', 'spider', 'strange', 'thor']);
  const n = (f) => Object.values(PODERES).filter((p) => p.f === f).length; assert.equal(n('V'), 13); assert.deepEqual(Object.keys(PODERES).filter((k) => PODERES[k].caja).sort(), ['iron', 'jean', 'panther', 'spider', 'starlord', 'wanda', 'widow', 'wolverine']); assert.ok(n('M') >= 6 && n('T') >= 6);
  assert.equal(new Set(Object.values(PODERES).map((p) => p.t)).size, Object.keys(PODERES).length); assert.equal(new Set(Object.values(PODERES).map((p) => p.d)).size, Object.keys(PODERES).length);
  for (const [k, p] of Object.entries(PODERES)) {
    assert.match(k, /^[a-z]+$/); assert.ok(cuando(k)); for (const f of Object.keys(FAMILIAS)) assert.doesNotMatch(textoFamilia(k, f), /undefined|NaN/);
    // Los montos del texto son los que usa el banco.
    const m = [...p.d.matchAll(/\{(\d+)\}/g)].map((x) => Number(x[1])), v = p.v.flat(); for (const x of m) assert.ok(v.includes(x), `${k}: ${x}`);
    for (const e of EDICIONES.map((x) => x.id)) { const t = crear('ABCDE', [{ ed: e, n: 'X', ini: 1500 }]).tab[0]; for (const s of [textoExtra(k, t), textoAqui(k, t)]) assert.doesNotMatch(llena(s, (x) => '$' + x), /undefined|NaN|\{/); assert.ok(FAMILIAS[familia(e)]); }
  }
});

test('cada poder en las tres familias: se gasta, da su extra, no se repite y el dinero cuadra', () => {
  for (const [k, h] of Object.entries(PODERES)) for (const f of 'VMT') {
    const S = con([k, 'x', 'y'].map((x, i) => (i ? ['panther', 'panther'][i - 1] : x)), k === 'dedal' && f === 'T' ? [{ ...TAB.T[0], ini: 150000, sal: 20000 }] : TAB[f]), eti = `${k} en ${f}`; S.p(0).dado = [3, 4]; S.p(0).usa = 1; S.p(0).pos = S.M.tab[0].cas ? 3 : 0;
    dale(S, 0, 'z', { i: undefined }); const antes = structuredClone(S.M), y = () => S.p(0);
    if (h.cu === 'boton') S.op(0, k === 'thor' ? { t: 'poder', a: S.p(1).id } : { t: 'poder' });
    else if (h.cu === 'renta') { dale(S, 1, 'y', { i: undefined }); cobra(S, 1, 0, 80, 'zy'); S.op(0, { t: 'responder', id: 'r1', ok: 1, modo: 'poder' }); assert.equal(S.p(1).bal >= antes.pl[1].bal, true, eti); }
    else if (k === 'dedal') { const t = S.M.tab[0], i = t.cas ? t.cas.findLast((q) => typeof q === 'number') : t.cat.length - 1; if (t.cas) S.p(0).pos = t.cas.indexOf(i); S.op(0, { t: 'comprar', i }); }
    else { S.p(1).sal = 1; S.op(1, { t: 'salida', tab: 't0' }); }
    assert.equal(y().pow, 0, eti); cuadra(S);
    const [e, x] = extraEn(k, S.M.tab[0]); if (VALES[e]) assert.equal(y().vale[e], x, eti);
    if (e === 'nivel') assert.ok(S.M.tab[0].cat.some((z) => z.k === 'n'), eti);
    if (h.cu === 'boton') S.no(0, { t: 'poder', a: S.p(1).id }, /Ya usaste|Primero|cárcel/);
  }
});

test('una recarga por vuelta, y sin usarlo el banco da un poco', () => {
  const S = con(['panther', 'iron'], TAB.M); S.op(0, { t: 'poder' }); assert.equal(S.p(0).pow, 0);
  S.p(0).usa = 1; S.p(0).sal = 1; let b = S.p(0).bal; S.op(0, { t: 'salida', tab: 't0' }); assert.equal(S.p(0).pow, 1); assert.ok(!S.M.tx.slice(0, 4).some((x) => x.por === 'No usaste tu poder'));
  S.p(0).sal = 1; b = S.p(0).bal; S.op(0, { t: 'salida', tab: 't0' }); assert.equal(S.p(0).bal - b, c(200 + ESPERA)); S.no(0, { t: 'salida', tab: 't0' }, /Cobras cuando/); cuadra(S);
  // Sin mapa o sin haber tirado, cobrar Salida a mano no recarga una y otra vez.
  const Z = con(['panther', 'iron'], TAB.M); Z.op(0, { t: 'poder' }); assert.throws(() => Z.crudo(0, { t: 'salida', tab: 't0' }), /Cobras cuando/); assert.equal(Z.p(0).pow, 0);
});

test('Marvel: Columpio, Vibranio, Martillazo, Vuelo cósmico y Aplasta', () => {
  let S = con(['spider', 'iron', 'cap']); S.op(0, { t: 'poder' }); assert.equal(S.p(0).mas, PODERES.spider.v[0]); assert.equal(S.p(0).vale.compra, 30); cuadra(S);
  S = con(['thor', 'iron']); S.p(1).usa = 1; S.p(1).pos = 10; S.op(0, { t: 'poder', a: S.p(1).id }); assert.equal(S.p(1).pos, 7); S.no(1, { t: 'poder' }, /botón/);
  S = con(['thor', 'iron']); S.no(0, { t: 'poder' }, /rival/); S.p(1).jail = 1; S.no(0, { t: 'poder', a: S.p(1).id }, /cárcel/); assert.equal(S.p(0).pow, 1);
  S = con(['marvel', 'iron']); S.no(0, { t: 'poder', tab: 't2' }, /primero cobra Salida/); S.p(0).vuelta = 1; const b = S.p(0).bal; S.op(0, { t: 'poder', tab: 't2' }); assert.equal(S.p(0).tab, 't2'); assert.equal(S.p(0).pos, 0); const [e, x] = extraEn('marvel', S.M.tab[2]); assert.equal(e, 'divisas'); assert.equal(S.p(0).bal - b, c(PODERES.marvel.v[1] + Math.min(40, x * 4))); cuadra(S);
  S = con(['marvel', 'iron']); S.p(0).jail = 1; S.no(0, { t: 'poder', tab: 't2' }, /cárcel/);
  // Hulk tira otra vez: paga los destrozos y no gira ruletas en ese tiro.
  for (let i = 0; i < 60; i++) { S = con(['hulk', 'iron', 'cap'], TRES, { parada: 1, carcel: 1, venta: 1 }); S.p(0).usa = 1; S.p(0).pos = 12; S.p(0).dob = 1; S.op(0, { t: 'poder' }); assert.equal(S.p(0).rul.length, 0); assert.equal(S.p(0).quieta, 0); if (!S.p(0).jail) assert.equal(S.p(0).dob, 1); assert.equal(S.M.tx.filter((z) => z.a === S.p(0).id && z.b && z.por === 'Poder: ¡Aplasta!').length, 2); cuadra(S); }
  S = con(['hulk', 'iron']); S.p(0).jail = 1; S.no(0, { t: 'poder' }, /cárcel/);
});

test('renta: Armadura, Escudo y Siete vidas ayudan y quien cobra recibe completo', () => {
  const caso = (h, x, listo = () => {}) => { const S = con([h, 'panther']); dale(S, 1, 'y', { i: undefined }); listo(S); cobra(S, 1, 0, x, 'zy'); const a = S.p(0).bal, b = S.p(1).bal; S.op(0, { t: 'responder', id: 'r1', ok: 1, modo: 'poder' }); cuadra(S); return [S, S.p(0).bal - a, S.p(1).bal - b]; };
  let [, y, q] = caso('iron', 80); assert.equal(q, c(80)); assert.equal(y, c(-40)); [, y] = caso('iron', 500); assert.equal(y, c(-500 + PODERES.iron.v[0]));
  [, y, q] = caso('cap', 80); assert.equal(q, c(80)); assert.equal(y, c(-80 + PODERES.cap.v[0]));
  const v = new Set(); for (let i = 0; i < 60; i++) v.add(caso('gato', 80)[1]); assert.deepEqual([...v].sort((a, b) => a - b), [c(-80), 0]);
  // La app vieja mandaba "iron": sigue sirviendo. Y sin poder no se puede.
  const S = con(['iron', 'panther']); dale(S, 1, 'y', { i: undefined }); cobra(S, 1, 0, 80, 'zy'); S.op(0, { t: 'responder', id: 'r1', ok: 1, modo: 'iron' }); cobra(S, 1, 0, 80, 'zy', 'r2'); S.no(0, { t: 'responder', id: 'r2', ok: 1, modo: 'poder' }, /No tienes ese poder/);
  // Sin dinero y con el volado perdido, la renta sigue pendiente.
  let queda = 0; for (let i = 0; i < 60 && !queda; i++) { const Z = con(['gato', 'panther']); dale(Z, 1, 'y', { i: undefined }); Z.op(0, { t: 'pagar', a: Z.p(1).id, x: Z.p(0).bal / 100 }); cobra(Z, 1, 0, 80, 'zy'); Z.op(0, { t: 'responder', id: 'r1', ok: 1, modo: 'poder' }); assert.ok(Z.p(0).bal >= 0); if (Z.M.req.length) { queda = 1; assert.equal(Z.p(0).pow, 0); } cuadra(Z); } assert.ok(queda);
});

test('impuesto con Escudo, y cartas con Escudo y Regresa el tiempo', () => {
  let S = con(['cap', 'iron']); const b = S.p(0).bal; S.op(0, { t: 'impuesto', poder: 1 }); assert.equal(S.p(0).bal - b, c(-200 + PODERES.cap.v[0])); assert.equal(S.p(0).pow, 0); cuadra(S); S.no(0, { t: 'impuesto', poder: 1 }, /No tienes ese poder/);
  S = con(['cap', 'iron']); S.op(0, { t: 'carta' }); S.op(0, { t: 'jugar', modo: 'anular' }); assert.equal(S.p(0).carta, null); assert.equal(S.p(0).pow, 0); cuadra(S);
  S = con(['strange', 'iron']); S.op(0, { t: 'carta' }); const a = S.p(0).carta; S.no(0, { t: 'poder' }, /desde la carta/); S.op(0, { t: 'jugar', modo: 'cambiar' }); assert.notEqual(S.p(0).carta, a); S.no(0, { t: 'jugar', modo: 'cambiar' }, /No tienes ese poder/); cuadra(S);
});

test('Monopoly: Magnate, Arrancón, Kilometraje, Perro guardián, Contrabando y Costurera', () => {
  let S = con(['sombrero', 'iron']); S.no(0, { t: 'poder' }, /propiedades/); assert.equal(S.p(0).pow, 1); for (let i = 0; i < 9; i++) dale(S, 0, 'a' + i, { i: undefined }); let b = S.p(0).bal; S.op(0, { t: 'poder' }); assert.equal(S.p(0).bal - b, c(PODERES.sombrero.v[1])); cuadra(S);
  for (let i = 0; i < 40; i++) { S = con(['coche', 'iron']); S.op(0, { t: 'poder' }); S.op(0, { t: 'tirar' }); assert.ok(S.p(0).dado.every((d) => d > 0)); assert.equal(S.p(0).blanco, 0); }
  S = con(['zapato', 'iron']); S.no(0, { t: 'poder' }, /tira/); S.p(0).dado = [-6, 5]; b = S.p(0).bal; S.op(0, { t: 'poder' }); assert.equal(S.p(0).bal - b, c(55)); assert.equal(S.p(0).vale.cobra, 30);
  S = con(['perrito', 'iron']); S.no(0, { t: 'poder' }, /solo/); b = S.p(0).bal; S.op(1, { t: 'salida', tab: 't0' }); S.p(1).vta = 30; S.op(1, { t: 'salida', tab: 't0' }); assert.equal(S.p(0).pow, 0); const una = S.p(0).bal - b; assert.ok(una >= c(50)); S.p(1).vta = 30; S.op(1, { t: 'salida', tab: 't0' }); assert.equal(S.p(0).bal - b, una, 'ladra una vez por vuelta'); cuadra(S);
  S = con(['barco', 'iron']); S.op(0, { t: 'poder' }); dale(S, 0, 'y', { i: undefined }); cobra(S, 0, 1, 80, 'zy'); b = S.p(0).bal; const d = S.p(1).bal; S.op(1, { t: 'responder', id: 'r1', ok: 1 }); assert.equal(S.p(0).bal - b, c(80 + PODERES.barco.v[0])); assert.equal(S.p(1).bal - d, c(-80)); assert.equal(S.p(0).vale.cobra, undefined); cuadra(S);
  S = con(['dedal', 'iron'], [{ ed: 'otra', n: 'Casa', sim: '$', ini: 1500, sal: 200 }]); b = S.p(0).bal; S.op(0, { t: 'comprar', n: 'A', price: 100, rent: 5, hc: 0, col: 1 }); assert.equal(S.p(0).pow, 0); assert.ok(S.p(0).bal - b >= c(-100 + PODERES.dedal.v[0])); b = S.p(0).bal; S.op(0, { t: 'comprar', n: 'B', price: 100, rent: 5, hc: 0, col: 1 }); assert.equal(S.p(0).bal - b, c(-100)); cuadra(S);
});

test('Turista: Viento a favor, Guardadito, Pase diplomático, Fotocopia, Rumbo fijo y Cachito', () => {
  let S = con(['avion', 'iron']); S.op(0, { t: 'poder' }); assert.equal(S.p(0).mas, 4); assert.equal(S.p(0).vale.vuelo, 40); S.op(0, { t: 'tirar' }); assert.equal(S.p(0).mas, 0);
  S = con(['maleta', 'iron']); let b = S.p(0).bal; S.op(0, { t: 'poder' }); assert.equal(S.p(0).bal, b); assert.equal(S.p(0).inv.ahorro.v, c(PODERES.maleta.v[0])); cuadra(S);
  S = con(['pasaporte', 'iron']); S.p(0).jail = 1; b = S.p(0).bal; S.op(0, { t: 'poder' }); assert.equal(S.p(0).jail, 0); assert.equal(S.p(0).bal - b, c(25));
  S = con(['pasaporte', 'iron']); S.p(0).jail = 1; S.p(0).cel = S.p(1).id; S.op(0, { t: 'poder' }); assert.equal(S.p(0).jail, 1, 'de la Súper Cárcel no saca');
  S = con(['camara', 'iron']); b = S.p(0).bal; S.op(0, { t: 'poder' }); assert.ok(S.p(0).bal - b >= c(30)); S = con(['camara', 'iron']); S.op(1, { t: 'banco', cobra: 1, x: 5000, por: 'Premio' }); S.op(0, { t: 'poder' }); assert.ok(S.M.tx.some((x) => x.por === 'Poder: Fotocopia' && x.c === c(60))); cuadra(S);
  let gira = 0; for (let i = 0; i < 80; i++) { S = con(['brujula', 'iron']); S.p(0).usa = 1; S.p(0).pos = 15; S.op(0, { t: 'poder' }); S.no(0, { t: 'poder' }, /Ya usaste/); S.op(0, { t: 'tirar' }); const z = S.p(0).dado[0] + S.p(0).dado[1]; if (z < 0) { gira++; assert.equal(S.p(0).voltea, 0); } else assert.equal(S.p(0).voltea, 1); } assert.ok(gira);
  const v = new Set(); for (let i = 0; i < 200; i++) { S = con(['boleto', 'iron']); S.op(0, { t: 'poder' }); v.add(S.M.tx.filter((x) => x.por === 'Poder: Cachito').reduce((a, x) => a + x.c, 0) / 100 - 20); } assert.deepEqual([...v].sort((a, b) => a - b), [0, 100, 150]); assert.equal(PODERES.boleto.v.reduce((a, [w]) => a + w, 0), 100);
});

test('extras: vaquita sin pasar de 100, intercambio forzado, vuelo, bote y niveles', () => {
  let S = con(['cap', 'iron'], TAB.T); dale(S, 1, 0, { s: { [S.p(1).id]: 90 } }); S.op(0, { t: 'carta' }); S.op(0, { t: 'jugar', modo: 'anular' }); assert.equal(S.M.props[0].s[S.p(0).id], 10); cuadra(S);
  S = con(['cap', 'iron'], TAB.T); dale(S, 1, 0, { s: { [S.p(1).id]: 100 } }); S.op(0, { t: 'carta' }); S.op(0, { t: 'jugar', modo: 'anular' }); assert.equal(S.M.props[0].s?.[S.p(0).id], undefined);
  S = con(['brujula', 'iron'], TAB.M); S.op(0, { t: 'poder' }); assert.equal(S.p(0).vale.forzar, 56); const x = S.M.tab[0].cas.indexOf('X'); S.p(0).usa = 1; S.p(0).pos = x; dale(S, 0, 'a', { i: undefined }); dale(S, 1, 'b', { i: undefined }); let b = S.p(0).bal; S.op(0, { t: 'forzar', mia: 'za', suya: 'zb' }); assert.equal(S.p(0).bal - b, c(56)); assert.equal(S.p(0).vale.forzar, undefined);
  S = con(['avion', 'iron'], TAB.M); S.op(0, { t: 'poder' }); S.p(0).usa = 1; S.p(0).pos = S.M.tab[0].cas.indexOf('V'); b = S.p(0).bal; S.op(0, { t: 'volar', i: 0 }); assert.equal(S.p(0).bal - b, c(-60)); cuadra(S);
  S = con(['thor', 'iron'], TAB.T); const bote = S.M.bote; S.op(0, { t: 'poder', a: S.p(1).id }); assert.ok(S.M.bote === bote || S.M.bote === bote - c(PODERES.thor.x.T[1])); assert.ok(S.M.bote >= 0);
});

test('dados en la mesa: los poderes de moverse pagan en dinero', () => {
  const t = [{ ed: 'm-tramposos', n: 'Tramposos', sim: 'M', ini: 1500, sal: 200 }]; for (const k of ['spider', 'coche', 'avion', 'brujula', 'hulk']) { const S = con([k, 'iron'], t); assert.ok(S.M.tab[0].mesa); const b = S.p(0).bal; S.op(0, { t: 'poder' }); assert.ok(S.p(0).bal - b >= c(EN_MESA), k); assert.equal(S.p(0).mas, 0); cuadra(S); }
});

test('montos convertidos: en un tablero de 15 millones el poder vale lo mismo', () => {
  const S = con(['panther', 'iron'], [{ ed: 'm-banco15', n: 'Millones', sim: 'M', ini: 15e6, sal: 2e6 }]), b = S.p(0).bal; S.op(0, { t: 'poder' }); assert.equal(S.p(0).bal - b, c(45));
});

test('mesa de 8 con personajes de las tres familias, sin repetir', () => {
  const S = mesa(8, {}, TRES); assert.equal(S.M.pl.length, 8); assert.match(unir(S.M, { h: S.p(0).h, n: 'Otro', pin: '2222' }).error, /ocupado/); assert.throws(() => unir(S.M, { h: 'constructor', n: 'X', pin: '1111' }), /personaje/);
  const hs = ['hulk', 'thor', 'sombrero', 'gato', 'dedal', 'camara', 'boleto', 'perrito']; hs.forEach((h, i) => { S.p(i).h = h; });
  for (let r = 0; r < 25; r++) for (let i = 0; i < 8; i++) {
    const intenta = (o) => { try { S.op(i, o); } catch (e) { if (e.constructor.name !== 'Falla') throw e; } };
    if (S.p(i).sal) intenta({ t: 'salida', tab: 't' + (r % 3) }); intenta({ t: 'tirar' }); intenta({ t: 'poder', a: S.p((i + 1) % 8).id }); const q = S.M.tab.find((t) => t.id === S.p(i).tab), k = q.cas?.[S.p(i).pos]; if (typeof k === 'number') intenta(r % 2 ? { t: 'comprar', i: k } : { t: 'comprar', i: k, pct: 50 });
    for (const z of [...S.M.req]) { const j = S.M.pl.findIndex((p) => p.id === z.a); try { S.op(j, { t: 'responder', id: z.id, ok: 1, modo: 'poder' }); } catch { try { S.op(j, { t: 'responder', id: z.id, ok: 1 }); } catch {} } } if (S.p(i).jail) intenta({ t: 'celda', q: 'pagar' }); cuadra(S);
  }
  const v = S.ver(0); assert.equal(v.pl.length, 8); assert.ok(v.pl.every((p) => 'pow' in p && !('vale' in p) && !('bal' in p)), 'de los demás solo se ve si su poder está listo');
});

test('una mesa guardada antes de los cambios sigue funcionando', () => {
  const S = mesa(2); for (const p of S.M.pl) for (const k of ['vale', 'blanco', 'voltea', 'quieta', 'vta', 'rcu']) delete p[k]; S.op(0, { t: 'poder' }); assert.equal(S.p(0).pow, 0); assert.ok(S.p(0).vale); assert.ok(ver(S.M, S.M.pl[1].tok)); cuadra(S);
});

test('caja holográfica: Botín galáctico, Se cura solo, Magia del caos, Telequinesis y Doble agente', () => {
  let S = con(['starlord', 'iron'], TAB.M), a = S.p(0).bal, b = S.p(1).bal; S.op(0, { t: 'poder' }); assert.deepEqual([S.p(0).bal - a, S.p(1).bal - b, S.p(0).vale.compra], [c(45), c(-20), 30]); cuadra(S);
  for (const [x, da] of [[0, 30], [100, 50], [900, 65]]) { S = con(['wolverine', 'iron'], TAB.M); if (x) S.op(0, { t: 'pagar', a: S.p(1).id, x }); a = S.p(0).bal; S.op(0, { t: 'poder' }); assert.equal(S.p(0).bal - a, c(da)); cuadra(S); }
  const v = new Set(); for (let i = 0; i < 200; i++) { S = con(['wanda', 'iron'], TAB.M); a = S.p(0).bal; S.op(0, { t: 'poder' }); v.add((S.p(0).bal - a) / 100); } assert.deepEqual([...v].sort((x, y) => x - y), [0, 45, 110]);
  S = con(['jean', 'iron'], TAB.M); S.op(0, { t: 'poder' }); assert.deepEqual([S.p(0).mas, S.p(0).vale.renta], [1, 45]);
  S = con(['widow', 'iron'], TAB.M); a = S.p(0).bal; S.op(0, { t: 'poder' }); assert.deepEqual([S.p(0).bal - a, S.p(0).vale.cobra], [c(30), 25]); cuadra(S);
});
