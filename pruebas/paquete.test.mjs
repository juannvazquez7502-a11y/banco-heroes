// El enlace personal de dibujos: solo responde con la clave exacta.
import test from 'node:test'; import assert from 'node:assert/strict';
import { atender } from '../src/api.mjs';
const k = 'abcdefghij0123456789abcd', x = { caja: 't-marvel3', fotos: { 0: 'data:image/jpeg;base64,AAAA' } }, al = { leePaquete: async (q) => (q === k ? x : null) };
test('con la clave correcta entrega los dibujos', async () => { assert.deepEqual(await atender(al, { a: 'paquete', k }), [200, x]); });
test('con otra clave, mal escrita o vacía no entrega nada', async () => { for (const q of ['abcdefghij0123456789abce', k.toUpperCase(), k + 'a', '', undefined, { a: 1 }, "' or 1=1 --"]) assert.equal((await atender(al, { a: 'paquete', k: q }))[0], 404); });
test('sin almacén de paquetes tampoco falla', async () => { assert.equal((await atender({}, { a: 'paquete', k }))[0], 404); });
