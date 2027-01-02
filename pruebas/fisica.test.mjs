// Las cartas y las peleas salen de la caja: la app avisa, pregunta y mueve el dinero. Y cada grupo de eventos tiene su entrada.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { existsSync, readFileSync } from 'node:fs';
import { mesa } from './mesa.mjs'; import { EDICIONES, aComun } from '../public/catalogo.mjs'; import { fisicaDe, PIDE } from '../public/fisicas.mjs'; import { EVENTOS, clase, GRUPO, dura } from '../public/eventos.mjs'; import { entrada, SUENA, MAGIA } from '../public/entradas.mjs'; import { SONIDOS } from '../public/sonidos.mjs'; import { D } from '../public/iconos.mjs'; import { cuenta, audios, GRABADOS, DICE } from '../public/narrador.mjs'; import { vigilia, HORA } from '../public/pantalla.mjs';
const de = (id) => { const e = EDICIONES.find((x) => x.id === id); return [{ ed: id, n: e.n, ini: e.ini, sal: e.sal, sim: e.sim }]; };
const en = (id, pos, n = 3, exp = {}) => { const S = mesa(n, exp, de(id)); for (let i = 0; i < n; i++) S.p(i).vuelta = 1; Object.assign(S.p(0), { pos, usa: 1, hecho: 0, sal: 0 }); S.M.tiro = { p: S.p(0).id, n: 3, d: 0 }; return S; };
const u = (S, x) => Math.round(aComun(S.M.tab[0], x)); // las cuentas van en la moneda de todos
test('la app ya no saca cartas: al caer dice qué tomar de la caja', () => {
  const S = en('m-clasico', 0), a = S.p(0).bal; S.M.tmp = { lin: [] }; S.anda(0, 7); const l = S.M.tmp.lin; assert.deepEqual(l.at(-1).cf, { k: 'carta', n: 'Fortuna', c: '#f59a23' }); assert.equal(S.p(0).bal, a, 'solo avisa'); assert.equal(dura([l.at(-1)]) > 0, true);
  const V = en('t-marvel3', 0); V.M.tmp = { lin: [] }; V.anda(0, 11); assert.equal(V.M.tmp.lin.find((x) => x.cf)?.cf.k, 'vs'); const P = en('t-marvel', 0); P.M.tmp = { lin: [] }; P.anda(0, 27); assert.deepEqual(P.M.tmp.lin.find((x) => x.cf).cf, { k: 'vs', n: 'POW' });
});
test('la carta: cobrar, pagar, todos, avanzar, cárcel, turno y guardar', () => {
  for (const [q, x, d, r] of [['cobro', { x: 50 }, 50, 0], ['pago', { x: 50 }, -50, 0], ['todos', { x: 50 }, 100, -50], ['doy', { x: 50 }, -100, 50]]) { const S = en('m-clasico', 7), b = [0, 1, 2].map((i) => S.p(i).bal); S.op(0, { t: 'fisica', q, ...x }); assert.deepEqual([0, 1, 2].map((i) => S.p(i).bal - b[i]), [d, r, r].map((z) => Math.sign(z) * u(S, Math.abs(z))), q); S.no(0, { t: 'fisica', q, ...x }, /Ya jugaste/); }
  { const S = en('m-clasico', 7); S.op(0, { t: 'fisica', q: 'anda', n: -3 }); assert.equal(S.p(0).pos, 4); }
  { const S = en('m-clasico', 7); S.op(0, { t: 'fisica', q: 'va', pos: 11 }); assert.equal(S.p(0).pos, 11); }
  { const S = en('m-clasico', 36), b = S.p(0).bal; S.op(0, { t: 'fisica', q: 'va', pos: 5, sal: 0 }); assert.equal(S.p(0).pos, 5); assert.equal(S.p(0).sal || 0, 0, 'directo: no cobra Salida'); assert.equal(S.p(0).bal, b); }
  { const S = en('m-clasico', 36); S.op(0, { t: 'fisica', q: 'va', pos: 5, sal: 1 }); assert.ok(S.p(0).sal, 'pasó por Salida'); }
  { const S = en('m-clasico', 7); S.op(0, { t: 'fisica', q: 'carcel' }); assert.ok(S.p(0).jail); }
  for (const q of ['guarda', 'nada', 'turno', 'tira']) { const S = en('m-clasico', 7), b = S.p(0).bal; S.op(0, { t: 'fisica', q }); assert.equal(S.p(0).bal, b, q); assert.ok(S.p(0).hecho || S.p(0).usa !== 1, q); }
  for (const x of [{ q: 'zzz' }, { q: 'cobro', x: -5 }, { q: 'cobro' }, { q: 'cobro', x: 'a' }, { q: 'anda', n: 0 }, { q: 'anda', n: 13 }, { q: 'anda', n: 1.5 }, { q: 'va', pos: 40 }, { q: 'va', pos: 7 }, { q: 'va', pos: '__proto__' }]) assert.throws(() => en('m-clasico', 7).op(0, { t: 'fisica', ...x }), undefined, JSON.stringify(x));
});
test('sin estar en la casilla, preso o sin tirar no hay carta ni pelea', () => {
  en('m-clasico', 1).no(0, { t: 'fisica', q: 'cobro', x: 5 }, /no está en una casilla de carta/); en('t-marvel3', 11).no(0, { t: 'fisica', q: 'cobro', x: 5 }, /no está en una casilla de carta/); en('t-marvel3', 3).no(0, { t: 'vs', q: 'tira' }, /no está en una pelea/); en('m-clasico', 7).no(0, { t: 'vs', q: 'gana', x: 5 }, /no está en una pelea/);
  for (const [id, pos, o] of [['m-clasico', 7, { t: 'fisica', q: 'cobro', x: 5 }], ['t-marvel3', 11, { t: 'vs', q: 'tira' }]]) { const S = en(id, pos); S.p(0).jail = 1; S.no(0, o, /cárcel/); S.p(0).jail = 0; S.p(0).usa = 0; assert.throws(() => S.crudo(0, o)); }
});
test('en juegos sin mapa la carta también se cobra', () => { const S = mesa(2, {}, de('m-tramposos')), b = S.p(0).bal; S.op(0, { t: 'fisica', q: 'cobro', x: 20 }); assert.equal(S.p(0).bal - b, u(S, 20)); S.no(0, { t: 'fisica', q: 'anda', n: 3 }, /dónde caíste/); });
test('la pelea: dos dados una sola vez, se cobra o se paga, y lo perdido va a BANG', () => {
  const S = en('t-marvel3', 11), b = S.p(0).bal; S.op(0, { t: 'vs', q: 'tira' }); const v = S.ver(0).yo.vs; assert.ok(v.d.every((x) => x >= 1 && x <= 6)); S.no(0, { t: 'vs', q: 'tira' }, /Ya tiraste/); S.op(0, { t: 'vs', q: 'gana', x: 100 }); assert.equal(S.p(0).bal, b + u(S, 100)); assert.equal(S.p(0).vs, undefined); S.no(0, { t: 'vs', q: 'gana', x: 100 }, /Ya jugaste/);
  const P = en('t-marvel3', 27), a = P.p(0).bal, g = P.M.bang; P.op(0, { t: 'vs', q: 'pierde', x: 100 }); assert.equal(P.p(0).bal, a - u(P, 100)); assert.equal(P.M.bang, g + u(P, 100));
  const Z = en('t-marvel', 11), z = Z.p(0).bal; Z.op(0, { t: 'vs', q: 'gana', x: 0 }); assert.equal(Z.p(0).bal, z); for (const x of [-1, 'a', 1e30, NaN]) assert.throws(() => en('t-marvel3', 11).op(0, { t: 'vs', q: 'gana', x }), undefined, String(x));
});
test('cada evento tiene su grupo, su entrada, su sonido y su grito', () => {
  const vistas = new Map(); for (const [k, , n] of EVENTOS) { const c = clase(k), h = entrada(k, 0); assert.ok(GRUPO[c], k); assert.ok(SONIDOS.includes(SUENA[c]), k); assert.ok(h.includes(n), 'dice su nombre: ' + k); assert.ok(!/undefined|NaN/.test(h), k); vistas.set(h, k); if (!vistas.has(c)) vistas.set(c, 1); }
  assert.equal([...vistas].filter(([h]) => h.startsWith('<')).length, EVENTOS.length, 'ninguna entrada se repite'); assert.deepEqual([...new Set(EVENTOS.map((e) => clase(e[0])))].sort(), Object.keys(GRUPO).sort()); assert.equal(clase('quien'), 'quien'); assert.ok(MAGIA.every((x) => GRUPO[x]));
  const pl = [{ id: 'a', n: 'Juan' }], dice = (k) => audios(cuenta([{ k: 'evento', m: 'x', ini: 1, e: { k, fase: 'reto', ids: [] } }], pl, 0), pl)[0]; assert.equal(new Set(Object.keys(GRUPO).map((g) => dice(EVENTOS.find((e) => clase(e[0]) === g)[0]))).size, 10);
});
test('las voces nuevas están grabadas y el narrador las usa al caer', () => {
  for (const k of ['fortuna', 'arca', 'suerte', 'llamada', 'cartacaja', 'muevef', 'ponpieza', 'eadivina', 'eapuesta', 'epregunta', 'eojo', 'eelige', 'epatio', 'etiran', 'esuerte', 'epata', 'girar', 'rodar', 'salvo', 'secreta', 'doscartas', 'rivales', 'tiraotra', 'escudo9', 'evoto', 'versus', 'versusc', 'powc', 'versusg', 'versusp']) { assert.ok(DICE[k], k); assert.ok(GRABADOS['nf' + k] > 300, k); assert.ok(existsSync(new URL('../public/voz/nf' + k + '.mp3', import.meta.url)), k); }
  const pl = [{ id: 'a', n: 'Juan' }], di = (...l) => audios(cuenta(l, pl, 0), pl).join(' '); assert.match(di({ k: 'turno', m: 'Juan avanza 7', de: 'a', fi: { n: 7, t: 't0', i: 7 } }, { k: 'turno', m: 'Juan cayó en Fortuna', de: 'a', cf: { k: 'carta', n: 'Fortuna' } }), /nffortuna/); assert.match(di({ k: 'turno', m: 'Juan cayó en VS', de: 'a', cf: { k: 'vs', n: 'VS' } }), /nfversus nfversusc/); assert.match(di({ k: 'turno', m: 'Juan cayó en POW', de: 'a', cf: { k: 'vs', n: 'POW' } }), /nfpowc/); assert.match(di({ k: 'pago', m: 'Juan le ganó al villano y cobra {$}', c: 5, de: 'a', pe: 'g' }), /nfversusg/); assert.match(di({ k: 'turno', m: 'Juan perdió contra el villano', de: 'a', pe: 'p' }), /nfversusp/); assert.match(di({ k: 'turno', m: 'Juan avanza 7', de: 'a', fi: { n: 7 } }), /nfmuevef/);
});
test('después de los dados la app dice a dónde mover la ficha', () => {
  const S = en('m-clasico', 38); Object.assign(S.p(0), { usa: 0, vta: 5 }); S.M.tmp = { lin: [{ k: 'turno', m: S.p(0).n + ' avanza 5', de: S.p(0).id }] }; S.anda(0, 5); assert.deepEqual(S.M.tmp.lin[0].fi, { n: 2, t: 't0', i: 0, s: 3 }, 'primero a Salida'); const Q = en('m-clasico', 3); Q.M.tmp = { lin: [{ k: 'turno', m: Q.p(0).n + ' retrocede 2', de: Q.p(0).id }] }; Q.anda(0, -2); assert.deepEqual(Q.M.tmp.lin[0].fi, { n: -2, t: 't0', i: 1 });
});
test('el tablero 3D ya no está y todos los dibujos existen', () => {
  const pag = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8'), app = readFileSync(new URL('../public/app.mjs', import.meta.url), 'utf8'); assert.doesNotMatch(pag + app, /mapa\.(css|mjs)|tierra\.mjs|pasos\.mjs/); assert.ok(PIDE.every(([, i]) => D[i]), 'dibujos'); for (const e of EDICIONES) { const t = mesa(2, {}, de(e.id)).M.tab[0]; for (let i = 0; i < (t.cas?.length || 0); i++) { const f = fisicaDe(t, i); if (f) assert.ok(f.n && (f.k === 'vs' || f.c), e.id + i); } }
});
test('pantalla prendida: la pide al jugar, otra vez al regresar, y la suelta si no la quieres o nadie juega', async () => {
  let pide = 0, vivas = 0, t = 0; const doc = { hidden: false }, nav = { wakeLock: { request: async () => { pide++; vivas++; const l = { f: null, addEventListener: (_, f) => { l.f = f; }, release: async () => { vivas--; l.f?.(); } }; nav.l = l; return l; } } }, v = vigilia(nav, doc, () => t);
  await v.revisa(); assert.equal(pide, 0); await v.pon(true, 'a1'); await v.pon(true, 'a1'); assert.deepEqual([pide, vivas], [1, 1], 'una sola'); doc.hidden = true; await nav.l.release(); await v.revisa(); assert.equal(vivas, 0); doc.hidden = false; await v.revisa(); assert.deepEqual([pide, vivas], [2, 1]);
  t = HORA + 1; await v.revisa(); assert.equal(vivas, 0, 'una hora sin nada'); await v.toca(); assert.equal(vivas, 1); t *= 2; await v.pon(true, 'a2'); assert.equal(vivas, 1, 'pasó algo en la mesa'); await v.pon(false); assert.equal(vivas, 0); await vigilia({}, doc).pon(true); await vigilia({ wakeLock: { request: async () => { throw Error('poca pila'); } } }, doc).pon(true);
});
