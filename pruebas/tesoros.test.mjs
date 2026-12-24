import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mesa } from './mesa.mjs';
import { JOYAS, queHace, sirveJoya } from '../public/economia.mjs';
import { TESORO } from '../public/sinergias.mjs';
import { LAMINAS } from '../public/laminas.mjs';
import { PODERES } from '../public/poderes.mjs';
const L = [{ ed: 'm-clasico', n: 'Clásico', sim: 'M', ini: 1500, sal: 200 }];
const con = (k, i = 0, n = 3, ed = L) => { const S = mesa(n, {}, ed); S.M.pl.forEach((p) => { p.bal = 1e6; }); S.M.joya[k] = { o: S.p(i).id, p: 10000, t: -1 }; return S; };
const dio = (S, k) => S.M.tx.filter((x) => x.por === JOYAS.find((j) => j[0] === k)[1]).map((x) => x.c);
const casa = (S, i, x = {}) => { const t = S.M.tab[0], k = t.cat.findIndex((q) => q.k === 'c'), q = t.cat[k]; S.M.props.push({ id: 'q90', i: k, b: t.id, n: q.n, col: q.col, k: 'c', price: q.price, rent: q.rs[0], rs: [...q.rs], hc: q.hc, h: 0, mort: 0, o: S.p(i).id, ...x }); return S.M.props.at(-1); };
const cobro = (S, de, a, c, x = {}) => S.M.req.push({ id: 'r90', de: S.p(de).id, a: S.p(a).id, c, por: 'Renta de X', prop: 'q90', venta: 0, auto: 1, t: Date.now(), ...x });

test('tesoros: doce, sin repetir, con dibujo, héroe y un número que coincide con su texto', () => {
  assert.equal(JOYAS.length, 12); for (const i of [0, 1, 4]) assert.equal(new Set(JOYAS.map((j) => j[i])).size, 12);
  for (const j of JOYAS) { assert.ok(LAMINAS[j[0]], j[0]); assert.ok(PODERES[TESORO[j[0]]], j[0]); assert.ok(!/[{}]/.test(queHace(j))); const x = j[4].match(/\d+/); if (x) assert.equal(Number(x[0]), j[3], j[1]); }
  assert.equal(new Set(Object.values(TESORO)).size, 12);
});
test('tesoros: la lista no se vuelve a pegar cuando cambian los precios', () => {
  const t = readFileSync(new URL('../public/app.mjs', import.meta.url), 'utf8'), vivos = t.match(/for \(const \[id, h\] of (\[\[.*?\]\])/)[1];
  for (const [, , f] of vivos.matchAll(/\['(\w+)', (\w+)\]/g)) { const k = t.indexOf(`const ${f} = () =>`), z = t.slice(k, t.indexOf('</section>`', k) + 12); assert.equal(z.split('<section').length - 1, 1, f); }
});
test('tesoros: no sirven en la misma jugada en que se compran', () => {
  const S = con('reactor'); S.M.joya.reactor.t = S.M.tiros; S.op(0, { t: 'salida', tab: 't0' }); assert.deepEqual(dio(S, 'reactor'), []); S.M.tiros++; S.op(0, { t: 'salida', tab: 't0' }); assert.deepEqual(dio(S, 'reactor'), [17500]);
});
test('cubo: el dado paga de 45 a 270 y salen todos los puntos', () => {
  const v = new Set(); for (let i = 0; i < 150; i++) { const S = con('cubo'); S.op(0, { t: 'salida', tab: 't0' }); v.add(dio(S, 'cubo')[0]); } assert.deepEqual([...v].sort((a, b) => a - b), [1, 2, 3, 4, 5, 6].map((x) => x * 4500));
});
test('lanzatelarañas: lo paga el rival que cobra Salida, no el banco, y no el dueño', () => {
  const S = con('telarana', 1); S.p(0).pow = 0; const a = S.p(0).bal, b = S.p(1).bal; S.op(0, { t: 'salida', tab: 't0' }); assert.equal(S.p(1).bal, b + 2500); assert.equal(S.p(0).bal - a, S.M.tx.find((x) => /^Salida/.test(x.por)).c - 2500); S.op(1, { t: 'salida', tab: 't0' }); assert.equal(dio(S, 'telarana').length, 1);
});
test('escudo y martillo: 20 % para quien paga y para quien cobra la renta', () => {
  const S = con('escudo', 0); S.M.joya.martillo = { o: S.p(1).id, p: 1, t: -1 }; casa(S, 1); cobro(S, 1, 0, 10000); const a = S.p(0).bal, b = S.p(1).bal; S.op(0, { t: 'responder', id: 'r90', ok: 1 }); assert.equal(S.p(0).bal, a - 8000); assert.equal(S.p(1).bal, b + 12000);
});
test('escudo y martillo con socios: cada quien según su parte', () => {
  const S = con('escudo', 0); S.M.joya.martillo = { o: S.p(2).id, p: 1, t: -1 }; casa(S, 1, { s: { [S.p(1).id]: 60, [S.p(2).id]: 40 } }); cobro(S, 1, 0, 10000, { mio: 0 }); const b = S.M.pl.map((p) => p.bal); S.op(0, { t: 'responder', id: 'r90', ok: 1 }); assert.deepEqual(S.M.pl.map((p, i) => p.bal - b[i]), [-8000, 6000, 4800]);
});
test('martillo: pedir rentas a mano solo cuenta una vez por tiro', () => {
  const S = con('martillo', 1); casa(S, 1); for (let i = 0; i < 3; i++) { cobro(S, 1, 0, 10000, { auto: 0 }); S.op(0, { t: 'responder', id: 'r90', ok: 1 }); } assert.deepEqual(dio(S, 'martillo'), [2000]);
});
test('garras: el banco regresa la fianza completa', () => {
  const S = con('garras'); S.p(0).jail = 1; const b = S.p(0).bal, r = S.op(0, { t: 'celda', q: 'paga' }); assert.equal(S.p(0).bal, b); assert.equal(S.p(0).jail, 0); assert.equal(S.M.tx.find((x) => x.f === r.folio).por, 'Salir de la cárcel');
});
test('dado de la suerte y reloj: pagan con dobles y al ir para atrás, y solo entonces', () => {
  let pares = 0, atras = 0; for (let i = 0; i < 400; i++) { const S = con('suertudo'); S.M.joya.reloj = { o: S.p(0).id, p: 1, t: -1 }; S.op(0, { t: 'tirar' }); const d = S.p(0).dado, par = Math.abs(d[0]) === Math.abs(d[1]), z = d[0] + d[1] < 0; assert.deepEqual(dio(S, 'suertudo'), par ? [3500] : []); assert.deepEqual(dio(S, 'reloj'), z ? [3000] : []); pares += par; atras += z; } assert.ok(pares > 20 && atras > 20, `${pares} ${atras}`);
});
test('puños: regresan 20 % de lo que tú pusiste, y vender lo construido sigue costando', () => {
  const S = con('punos'), t = S.M.tab[0], c = t.cat.find((q) => q.k === 'c').col; t.cat.map((q, i) => [q, i]).filter(([q]) => q.col === c && q.k === 'c').forEach(([q, i], n) => S.M.props.push({ id: 'q9' + n, i, b: t.id, n: q.n, col: q.col, k: 'c', price: q.price, rent: q.rs[0], rs: [...q.rs], hc: q.hc, h: 0, mort: 0, o: S.p(0).id }));
  const k = S.M.props[0].hc * 100, b = S.p(0).bal; S.op(0, { t: 'casa', id: 'q90' }); assert.equal(S.p(0).bal, b - k * 0.8); S.op(0, { t: 'casa', id: 'q90', vende: 1 }); assert.equal(S.p(0).bal, b - k * 0.3);
});
test('collar: paga cada vez que usas tu poder', () => {
  const S = con('collar'), k = Object.keys(PODERES).find((h) => PODERES[h].cu === 'boton' && !PODERES[h].mueve && h === 'panther'); S.p(0).h = k; S.p(0).pow = 1; S.op(0, { t: 'poder' }); assert.deepEqual(dio(S, 'collar'), [8000]);
});
test('ojo: la mitad de regreso si la carta quita y la mitad más si da', () => {
  for (const x of [-100, 100]) { const S = con('ojo'); S.M.cust.push(['c900', 'Prueba', 'x', 'm', x]); S.p(0).carta = 'c900'; const b = S.p(0).bal; S.op(0, { t: 'jugar' }); const g = S.M.tx.find((z) => z.por === 'Carta: Prueba').c; assert.deepEqual(dio(S, 'ojo'), [g / 2]); assert.equal(S.p(0).bal - b, x < 0 ? -g / 2 : g * 1.5); }
});
test('puños: no se venden donde no se construye', () => { assert.equal(sirveJoya('punos', [{ cat: [{ hc: 0 }] }]), false); assert.equal(sirveJoya('punos', [{ cat: [{ hc: 50 }] }]), true); assert.equal(sirveJoya('reloj', [{ mesa: 1 }]), false); });
// TRAMPAS que encontró la revisión
test('escudo y martillo: muchas rentas en el mismo tiro solo premian una vez por quien paga', () => {
  const S = con('escudo', 0); S.M.joya.martillo = { o: S.p(1).id, p: 1, t: -1 }; casa(S, 1); for (let i = 0; i < 4; i++) { S.M.tiros++; cobro(S, 1, 0, 10000); S.op(0, { t: 'responder', id: 'r90', ok: 1 }); } assert.equal(dio(S, 'escudo').length, 1); assert.equal(dio(S, 'martillo').length, 1);
  cobro(S, 1, 2, 10000); S.op(2, { t: 'responder', id: 'r90', ok: 1 }); assert.equal(dio(S, 'martillo').length, 2);
});
test('garras: entrar y salir de la cárcel muchas veces solo regresa una fianza por tiro', () => {
  const S = con('garras'); for (let i = 0; i < 5; i++) { S.op(0, { t: 'carcel' }); S.op(0, { t: 'celda', q: 'paga' }); } assert.equal(dio(S, 'garras').length, 1);
});
test('dado de la suerte y reloj: ya sirven en el tiro que sigue a la compra', () => {
  let dob = 0, atr = 0; for (let i = 0; i < 250; i++) { const S = con('suertudo'); S.M.joya.reloj = { o: S.p(0).id, p: 1, t: S.M.tiros }; S.M.joya.suertudo.t = S.M.tiros; S.op(0, { t: 'tirar' }); const d = S.p(0).dado; assert.equal(dio(S, 'suertudo').length, Math.abs(d[0]) === Math.abs(d[1]) ? 1 : 0); assert.equal(dio(S, 'reloj').length, d[0] + d[1] < 0 ? 1 : 0); dob += dio(S, 'suertudo').length; atr += dio(S, 'reloj').length; } assert.ok(dob && atr);
});
test('puños: en Spider poner y vender no deja ganancia', () => {
  const S = con('punos', 0, 2, [{ ed: 'm-spider', n: 'Spider', sim: 'M', ini: 15, sal: 2 }]), t = S.M.tab[0], i = t.cat.findIndex((q) => q.hc === 1), e = t.cat[i]; t.cat.forEach((q, k) => { if (q.col === e.col && 'cdn'.includes(q.k)) S.M.props.push({ id: 'w' + k, i: k, b: t.id, n: q.n, col: q.col, k: q.k, price: q.price, rent: q.rs[0], rs: [...q.rs], hc: q.hc, h: 0, mort: 0, o: S.p(0).id }); });
  const b = S.p(0).bal; for (let k = 0; k < 5; k++) { S.op(0, { t: 'casa', id: 'w' + i }); S.op(0, { t: 'casa', id: 'w' + i, vende: 1 }); } assert.ok(S.p(0).bal <= b);
});
test('garras y puños: no se venden donde no sirven', () => {
  assert.equal(sirveJoya('garras', [{ ed: 't-marvel' }]), false); assert.equal(sirveJoya('garras', [{ ed: 't-marvel' }], { carcel: 1 }), true); assert.equal(sirveJoya('garras', [{ ed: 'm-clasico' }]), true); assert.equal(sirveJoya('punos', [{ ed: 't-marvel', cat: [{ hc: 50 }] }]), false);
});
// SEGUNDA REVISIÓN
test('casas: con la carta que paga a un rival no se puede construir y vender sin parar en el mismo tiro', () => {
  for (const extra of [-1, 1]) {
    const S = con('cubo', 1, 2, [{ ed: 't-marvel', n: 'Marvel', sim: 'M', ini: 1500, sal: 200 }]), t = S.M.tab[0], n = t.cat.findIndex((q) => q.hc && 'cd'.includes(q.k)), col = t.cat[n].col; S.p(0).h = 'panther'; S.p(1).h = 'strange'; S.p(1).ofe.push('f01'); S.p(0).vuelta = 1;
    t.cat.forEach((q, k) => { if (q.col === col) S.M.props.push({ id: 'y' + k, i: k, b: t.id, n: q.n, col: q.col, k: q.k, price: q.price, rent: q.rs[0], rs: [...q.rs], hc: q.hc, hm: q.hm, h: 0, mort: 0, o: S.p(0).id }); });
    cobro(S, 1, 0, 50000); S.p(0).bal = 50000 + extra; let k = 0; try { for (; k < 20; k++) { S.op(0, { t: 'casa', id: 'y' + n }); S.op(0, { t: 'casa', id: 'y' + n, vende: 1 }); } } catch (e) { if (e instanceof TypeError) throw e; } assert.ok(k <= 1, `${extra}: ${k} vueltas`);
  }
});
test('reloj: también paga en tableros sin mapa', () => {
  let atras = 0; for (let i = 0; i < 80; i++) { const S = con('reloj', 0, 2, [{ ed: 't-fm', n: 'FM', sim: 'M', ini: 1500, sal: 200 }]); S.op(0, { t: 'tirar' }); const d = S.p(0).dado, z = d[0] + d[1] < 0; assert.equal(dio(S, 'reloj').length, z ? 1 : 0); atras += z; } assert.ok(atras);
});
test('dado de la suerte: con dados de la caja paga en el tiro que sigue a la compra', () => {
  const caja = [{ ed: 'm-tramposos', n: 'Tramposos', sim: 'M', ini: 1500, sal: 200 }], S = con('suertudo', 0, 2, caja); S.M.joya.suertudo.t = S.M.tiros; S.op(0, { t: 'listo', d: 1 }); assert.equal(dio(S, 'suertudo').length, 1);
  const Z = con('suertudo', 0, 2, caja); Z.p(0).jail = 1; Z.M.joya.suertudo.t = Z.M.tiros; Z.op(0, { t: 'carcel', dobles: 1 }); assert.equal(dio(Z, 'suertudo').length, 1);
});
