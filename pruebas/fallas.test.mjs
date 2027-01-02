// Fallas que encontraron los revisores en los poderes. Cada prueba fallaba antes de corregirse.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ver } from '../src/juego.mjs';
import { mesa } from './mesa.mjs';
import { PODERES, VALES, extraEn, familia, cuando, textoAqui, textoExtra, textoFamilia } from '../public/poderes.mjs';
import { MAZOS } from '../public/especiales.mjs';

const C = { ed: 'm-clasico', n: 'Clásico', sim: '$', ini: 1500, sal: 200 }, A = { ed: 'm-super', n: 'Súper', sim: 'M', ini: 1500, sal: 200 }, V = { ed: 't-marvel', n: 'Marvel', sim: 'C', ini: 1500, sal: 200 }, T = { ed: 't-fm150', n: 'Turista', sim: '$', ini: 1500, sal: 200 };
const c = (x) => x * 100, sin = (ed) => ({ ed, n: ed, sim: '$', ini: 1500, sal: 200 });
const con = (hs, t = [C], exp) => { const S = mesa(hs.length, exp, t); hs.forEach((h, i) => { S.M.pl[i].h = h; }); return S; };
const dale = (S, o, id, extra = {}) => S.M.props.push({ id, b: 't0', n: 'Prueba', col: 0, k: 'c', price: 60, rent: 10, rs: [10, 20], hc: 0, h: 0, mort: 0, o: S.p(o).id, ...extra });
const debe = (S, de, a, x, prop) => S.M.req.push({ id: 'r1', de: S.p(de).id, a: S.p(a).id, c: c(x), por: 'Renta', prop, venta: 0, t: 1 });
const deja = (S, i, x) => S.op(i, { t: 'pagar', a: S.p(i ? 0 : 1).id, x: S.p(i).bal / 100 - x });

test('sin mapa el poder se recarga al dar la vuelta, no en cada tiro ni leyendo códigos', () => {
  for (const ed of ['m-mario', 't-fm', 't-suerte', 't-lol', 't-dbz', 'otra']) {
    const S = con(['panther', 'iron'], [sin(ed)]); let n = 0, van = 0, toca = 0; assert.ok(!S.M.tab[0].cas && !S.M.tab[0].mesa, ed);
    for (let i = 0; i < 60; i++) {
      S.op(0, { t: 'tirar' }); if (!S.p(0).jail) van = Math.max(0, van + S.p(0).dado[0] + S.p(0).dado[1]); S.p(0).jail = 0;
      if (S.p(0).pow) { S.op(0, { t: 'poder' }); n++; } S.op(0, { t: 'salida', tab: 't0' });
      if (van >= 24) { toca++; van = 0; assert.equal(S.p(0).pow, 1, 'ya dio la vuelta'); } else assert.equal(S.p(0).pow, 0, ed + ' recargó antes de tiempo');
    }
    assert.ok(n <= toca + 1, `${ed}: ${n} poderes en ${toca} vueltas`);
    const Z = con(['panther', 'iron'], [sin(ed)]); let k = 0; for (let i = 0; i < 14; i++) { if (Z.p(0).pow) { Z.op(0, { t: 'poder' }); k++; } const L = Z.M.tab[0].cat.length; if (L) Z.op(0, { t: 'caigo', tab: 't0', i: i % L }); Z.op(0, { t: 'salida', tab: 't0' }); } assert.equal(k, 1, 'leer códigos no recarga');
  }
  // Con los dados en la mesa, vuelve a estar listo a los 5 minutos.
  for (const t of [sin('m-tramposos'), sin('t-dbz')]) { const S = con(['panther', 'iron'], [t]); S.op(0, { t: 'poder' }); S.op(0, { t: 'salida', tab: 't0' }); assert.equal(S.p(0).pow, 0); S.p(0).rcu -= 120000; S.op(0, { t: 'salida', tab: 't0' }); assert.equal(S.p(0).pow, 0); S.p(0).rcu -= 190000; S.op(0, { t: 'salida', tab: 't0' }); assert.equal(S.p(0).pow, 1); }
});

test('Aplasta que termina en la cárcel borra los dobles', () => {
  let presos = 0; for (let i = 0; i < 1500 && presos < 5; i++) { const S = con(['hulk', 'iron']); S.p(0).usa = 1; S.p(0).pos = 23; S.p(0).dob = 2; S.op(0, { t: 'poder' }); if (S.p(0).jail) { presos++; assert.equal(S.p(0).dob, 0); } else assert.equal(S.p(0).dob, 2); } assert.ok(presos);
});

test('Aplasta en Ve a la cárcel con la expansión sí te encierra', () => {
  let cae = 0; for (let i = 0; i < 1500 && cae < 5; i++) { const S = con(['hulk', 'iron'], [C], { carcel: 1 }); S.p(0).usa = 1; S.p(0).pos = 23; S.p(0).corr = []; S.op(0, { t: 'poder' }); if (S.p(0).dado[0] + S.p(0).dado[1] === 7) { cae++; assert.equal(S.p(0).jail, 1); assert.equal(S.p(0).rul.length, 0); } } assert.ok(cae); assert.match(PODERES.hulk.d, /no gira ruletas/);
});

test('un tiro que no te saca de la cárcel no gasta el poder guardado', () => {
  for (const [h, k] of [['spider', 'mas'], ['avion', 'mas'], ['coche', 'mas'], ['coche', 'blanco'], ['brujula', 'voltea']]) {
    let sigue = 0, sale = 0; for (let i = 0; i < 200; i++) { const S = con([h, 'iron']); S.op(0, { t: 'poder' }); const antes = S.p(0)[k]; assert.ok(antes, h); S.p(0).usa = 1; S.p(0).pos = 10; S.p(0).jail = 1; S.op(0, { t: 'tirar' }); if (S.p(0).jail) { sigue++; assert.equal(S.p(0)[k], antes, `${h}: ${k}`); } else { sale++; if (k !== 'voltea') assert.equal(S.p(0)[k], 0); } } assert.ok(sigue && sale, h);
  }
});

test('Costurera no se gasta si no ahorra casi nada', () => {
  const M = PODERES.dedal.v[1]; assert.ok(M > 0); const S = con(['dedal', 'iron'], [sin('otra')]); S.p(0).vale = { compra: 45 }; let b = S.p(0).bal;
  S.op(0, { t: 'comprar', n: 'A', price: 40, rent: 1, hc: 0, col: 1 }); assert.equal(S.p(0).bal, b); assert.equal(S.p(0).pow, 1, 'el vale ya pagó todo'); assert.equal(S.p(0).vale.compra, undefined);
  S.op(0, { t: 'comprar', n: 'B', price: M - 1, rent: 1, hc: 0, col: 1 }); assert.equal(S.p(0).pow, 1); assert.equal(S.p(0).bal - b, c(1 - M));
  dale(S, 1, 'zv', { i: 0, s: { [S.p(1).id]: 50 } }); S.op(0, { t: 'entrarle', id: 'zv', pct: 10 }); assert.equal(S.p(0).pow, 1, 'una parte de 6 no lo gasta');
  b = S.p(0).bal; S.op(0, { t: 'comprar', n: 'C', price: M, rent: 1, hc: 0, col: 1 }); assert.equal(S.p(0).pow, 0); assert.ok(S.p(0).bal >= b);
  assert.match(PODERES.dedal.d, new RegExp(`\\{${M}\\}`));
});

test('Siete vidas avisa antes del volado si ni ganando alcanza', () => {
  for (let i = 0; i < 40; i++) { const S = con(['gato', 'panther']); dale(S, 1, 'z'); deja(S, 0, 100); S.p(0).vale = { renta: 40 }; debe(S, 1, 0, 400, 'z'); const b = S.p(0).bal; S.no(0, { t: 'responder', id: 'r1', ok: 1, modo: 'poder' }, /Ni ganando.*110/); assert.equal(S.p(0).pow, 1); assert.equal(S.p(0).bal, b); assert.equal(S.p(0).vale.renta, 40); }
  // Si ganando sí alcanza, el volado va. Al perder, el vale se guarda: no se vuelve efectivo sin pagar.
  let gana = 0, pierde = 0; for (let i = 0; i < 80; i++) { const S = con(['gato', 'panther'], [V]), extra = extraEn('gato', S.M.tab[0])[1]; dale(S, 1, 'z'); deja(S, 0, 100); S.p(0).vale = { renta: 40 }; debe(S, 1, 0, 290, 'z'); S.op(0, { t: 'responder', id: 'r1', ok: 1, modo: 'poder' }); assert.equal(S.p(0).pow, 0); if (S.M.req.length) { pierde++; assert.equal(S.p(0).bal, c(100 + extra)); assert.equal(S.p(0).vale.renta, 40); } else { gana++; assert.equal(S.p(0).bal, c(extra)); assert.equal(S.p(0).vale.renta, undefined); } } assert.ok(gana && pierde);
});

test('Escudo: la parte de vaquita que te regalan no cambia la renta que estás pagando', () => {
  const S = con(['cap', 'panther', 'iron'], [T]); dale(S, 1, 'z', { i: 0, s: { [S.p(1).id]: 90 } }); debe(S, 1, 0, 100, 'z'); const b = S.p(1).bal; S.op(0, { t: 'responder', id: 'r1', ok: 1, modo: 'poder' }); assert.equal(S.p(1).bal - b, c(90)); assert.equal(S.M.tx.find((x) => x.a === S.p(0).id && !x.b).c, c(10)); assert.equal(S.M.props[0].s?.[S.p(0).id], 10);
});

test('de la cárcel nadie sale gratis nada más por tocar un botón, y Pasaporte sí', () => {
  let S = con(['iron', 'pasaporte'], [sin('t-marvel')]); for (const i of [0, 1]) { S.p(i).jail = 1; S.no(i, { t: 'carcel' }, /No puedes salir así/i); } S.op(1, { t: 'poder' }); assert.equal(S.p(1).jail, 0);
  S = con(['iron', 'pasaporte'], [C], { carcel: 1 }); S.p(1).jail = 1; S.op(1, { t: 'poder' }); assert.equal(S.p(1).jail, 0);
  S = con(['iron', 'pasaporte'], [sin('m-tramposos')]); S.p(0).jail = 1; S.op(0, { t: 'carcel' }); assert.equal(S.p(0).jail, 0, 'con los dados en la mesa la app no ve los dobles');
  // Al tercer turno sin dobles se cobra sola la fianza y sale, tenga o no con qué: nadie se queda atorado.
  for (const bal of [null, 10]) { S = con(['iron', 'cap']); S.p(1).jail = 1; if (bal) deja(S, 1, bal); for (let k = 0; k < 12 && S.p(1).jail; k++) S.op(1, { t: 'tirar' }); assert.equal(S.p(1).jail, 0); }
  // El administrador corrige: al acomodar la ficha también la saca.
  S = con(['iron', 'cap']); S.p(1).jail = 1; S.p(1).cel = S.p(0).id; S.no(1, { t: 'colocar', a: S.p(1).id, pos: 10 }, /administrador/); S.op(0, { t: 'colocar', a: S.p(1).id, pos: 10 }); assert.equal(S.p(1).jail, 0); assert.equal(S.p(1).cel, '');
  assert.match(PODERES.pasaporte.d, /Súper Cárcel/);
});

test('los textos dicen lo que hace el banco', () => {
  assert.match(PODERES.brujula.d, /dados/); assert.match(PODERES.dedal.d, /vaquita/); assert.match(PODERES.dedal.d, /subasta/); assert.match(VALES.compra, /banco/); assert.ok(cuando('dedal'));
  for (const k in PODERES) for (const [f, ed] of [['V', 't-marvel'], ['M', 'm-clasico'], ['T', 't-mex']]) if (PODERES[k].x[f][0] === 'compra') assert.match(textoExtra(k, { ed, cat: [], cas: [] }), /compra al banco/);
  // Y es cierto: en la subasta ni el vale ni Costurera se usan.
  const S = con(['iron', 'dedal'], [A]); S.p(1).vale = { compra: 30 }; S.op(0, { t: 'subasta', i: 0 }); const b = S.p(1).bal; S.op(1, { t: 'puja', id: S.M.sub.id, c: c(100) }); S.M.sub.fin = 0; S.op(0, { t: 'cerrar' }); assert.equal(b - S.p(1).bal, c(100)); assert.equal(S.p(1).pow, 1); assert.equal(S.p(1).vale.compra, 30);
});

test('las cartas que cobran Salida también recargan y despiertan al Perrito', () => {
  const cobro = (S) => S.M.tx.some((x) => /^Salida de/.test(x.por)), tren = (pos) => { const S = con(['iron', 'perrito'], [C], { carcel: 1 }); Object.assign(S.p(0), { usa: 1, pos, pow: 0, corr: ['k18'] }); S.op(0, { t: 'corrupta', id: 'k18' }); if (S.p(0).sal) S.op(0, { t: 'salida', tab: 't0' }); return S; };
  let S = tren(37); assert.ok(cobro(S)); assert.equal(S.p(0).pow, 1); assert.equal(S.p(1).pow, 0); assert.ok(S.M.tx.some((x) => x.por === 'Poder: Perro guardián'));
  S = tren(7); assert.ok(!cobro(S)); assert.equal(S.p(0).pow, 0); assert.equal(S.p(1).pow, 1);
  // Las cartas que te llevan a una propiedad gratis.
  const [ed, m, i, x] = Object.entries(MAZOS).flatMap(([e, l]) => l.flatMap((z) => z.cartas.map((w, j) => [e, z.id, j, w]))).find((z) => z[3][4] === 'gratis' && z[3][5]); S = con(['iron', 'perrito'], [{ ...A, ed }]); const t = S.M.tab[0], libre = t.cat.findIndex((w, j) => (x[5].i === undefined ? x[5].c.includes(w.col) : x[5].i === j)); assert.ok(t.cas && libre >= 0);
  Object.assign(S.p(0), { usa: 1, pos: t.cas.length - 1, pow: 0, carta: `t0/${m}/${i}` }); S.op(0, { t: 'jugar', libre }); assert.equal(S.p(0).sal, 3); S.op(0, { t: 'salida', tab: 't0' }); assert.ok(cobro(S)); assert.equal(S.p(0).pow, 1); assert.equal(S.p(1).pow, 0);
});

test('mesas viejas sin el dato de la caja: se deduce por el nombre', () => {
  const S = con(['iron', 'cap', 'hulk'], [{ ...A, n: 'Monopoly Súper Banco Electrónico' }, { ...V, n: 'Turista Marvel, Universo de Super Héroes' }, { ...C, n: 'El de mi tía' }]); for (const t of S.M.tab) for (const k of ['ed', 'cat', 'cas', 'cv']) delete t[k];
  const v = ver(S.M, S.M.pl[0].tok); assert.deepEqual(v.tab.map((t) => t.ed), ['m-super', 't-marvel', '']); assert.equal(familia(v.tab[1].ed), 'V'); assert.ok(v.tab[0].cas && v.tab[2].cat.length); for (const t of v.tab) assert.ok(textoAqui('cap', t) && textoExtra('cap', t));
});

test('equilibrio: los números que salieron disparejos quedaron corregidos', () => {
  const e = (k, ed) => extraEn(k, con(['iron', 'cap'], [sin(ed)]).M.tab[0]);
  assert.equal(e('thor', 'm-ultimate')[0], 'banco', 'Thor ya no junta martillazo y nivel de renta'); assert.ok(PODERES.marvel.v[1] <= 50); assert.ok(PODERES.maleta.v[0] <= PODERES.panther.v[0]); assert.ok(e('hulk', 'm-clasico')[1] >= 40);
  // Donde hay niveles de renta, mover fichas vale más: ahí Hulk, Thor y Strange cobran menos, y el texto lo dice.
  for (const k of ['hulk', 'thor', 'strange']) { assert.ok(e(k, 'm-ultimate')[1] < e(k, 'm-clasico')[1]); assert.match(textoFamilia(k, 'M'), /Con niveles de renta, cobras/); }
  // El nivel de renta lo sube la propiedad más barata que todavía pueda subir.
  const S = con(['dedal', 'iron'], [{ ...A, ed: 'm-ultimate' }]); for (const [id, i, price, lv] of [['n1', 0, 60, 4], ['n2', 1, 100, 1], ['n3', 5, 200, 0]]) dale(S, 0, id, { i, price, lv, k: 'n', rs: [1, 2, 3, 4, 5] }); S.op(0, { t: 'comprar', tab: S.M.tab[0].id, i: 12 }); assert.deepEqual(['n1', 'n2', 'n3'].map((id) => S.M.props.find((q) => q.id === id).lv), [4, 2, 0]); assert.match(textoExtra('dedal', S.M.tab[0]), /más barata/);
});
