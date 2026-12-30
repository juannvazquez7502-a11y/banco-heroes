// El enlace personal de dibujos: solo responde con la clave exacta.
import test from 'node:test'; import assert from 'node:assert/strict';
import { atender } from '../src/api.mjs';
const k = 'abcdefghij0123456789abcd', x = { caja: 't-marvel3', fotos: { 0: 'data:image/jpeg;base64,AAAA' } }, al = { leePaquete: async (q) => (q === k ? x : null) };
test('con la clave correcta entrega los dibujos', async () => { assert.deepEqual(await atender(al, { a: 'paquete', k }), [200, x]); });
test('con otra clave, mal escrita o vacía no entrega nada', async () => { for (const q of ['abcdefghij0123456789abce', k.toUpperCase(), k + 'a', '', undefined, { a: 1 }, "' or 1=1 --"]) assert.equal((await atender(al, { a: 'paquete', k: q }))[0], 404); });
test('sin almacén de paquetes tampoco falla', async () => { assert.equal((await atender({}, { a: 'paquete', k }))[0], 404); });

import { existsSync as hayVoz } from 'node:fs'; import { clave as claveVoz } from '../public/sonidos.mjs'; import * as PREG96 from '../src/preguntas.mjs';
test('voz: cada personaje tiene su audio, y también la pregunta', () => {
  const l = [...PREG96.SILUETAS, ...PREG96.FAMOSOS].map((z) => claveVoz(z[0][0])); assert.equal(l.length, 253); assert.equal(new Set(l).size, 253); const falta = new Set([]); for (const k of falta) assert.ok(l.includes(k), k); for (const k of [...l.filter((z) => !falta.has(z)), 'quiensera']) assert.ok(hayVoz(new URL('../public/voz/' + k + '.mp3', import.meta.url)), k);
});

// El personaje a color: solo para quien está en la mesa, solo el de la pregunta en juego y solo si la mesa tiene la clave.
test('la imagen a color solo llega con la clave y cuando toca esa pregunta', async () => {
  const { crear, unir } = await import('../src/juego.mjs'), { EDICIONES } = await import('../public/catalogo.mjs'), e = EDICIONES.find((z) => z.id === 'm-clasico'), M = crear('ABCDE', [{ ed: e.id, n: e.n, ini: e.ini, sal: e.sal, sim: e.sim }], {}), { tok } = unir(M, { h: 'spider', n: 'J', pin: '1111' }); let G = M;
  const pide = [], b = { ...al, leer: async () => ({ M: structuredClone(G), marca: G.v }), guardar: async (_, m) => { G = m; return true; }, leeCara: async (q, s) => { pide.push([q, s]); return q === k ? 'data:image/webp;base64,AAAA' : ''; } }, cara = async (s, t = tok) => atender(b, { a: 'cara', code: 'ABCDE', tok: t, s });
  G.sorp = { t: 9e15, k: 'quien', r: { k: 'quien', sil: 'gaa', col: 1 } }; assert.deepEqual(await cara('gaa'), [200, { img: '' }]); assert.equal(pide.length, 0); G.sorp = null;
  const r = await atender(b, { a: 'dibujos', code: 'ABCDE', tok, k }); assert.equal(r[0], 200); assert.deepEqual(G.dib, { k, c: 't-marvel3' }, 'la mesa guarda la clave aunque no juegue esa caja'); const v = G.v; await atender(b, { a: 'dibujos', code: 'ABCDE', tok, k }); assert.equal(G.v, v, 'pedirlo otra vez no cambia nada');
  G.sorp = { t: 9e15, k: 'quien', r: { k: 'quien', sil: 'gaa', col: 1 } }; assert.deepEqual(await cara('gaa'), [200, { img: 'data:image/webp;base64,AAAA' }]); for (const s of ['gab', '', undefined, { a: 1 }]) assert.deepEqual(await cara(s), [200, { img: '' }]); assert.ok((await cara('gaa', 'otro'))[0] >= 400); G.sorp.r = null; assert.deepEqual(await cara('gaa'), [200, { img: '' }]);
});
