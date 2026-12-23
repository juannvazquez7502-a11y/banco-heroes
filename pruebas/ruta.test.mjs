// Ruta de tableros: el administrador decide el orden.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mesa } from './mesa.mjs';
import { unir } from '../src/juego.mjs';
const L = [{ ed: 'm-super', n: 'Súper', ini: 1500, sal: 200 }, { ed: 't-marvel3', n: 'Marvel', ini: 1500, sal: 200 }, { ed: 't-fm', n: 'Mundial', ini: 1500, sal: 200 }];
const cobra = (S, i, tab) => { S.p(i).sal = 1; S.p(i).pos = 0; S.p(i).usa = 1; S.crudo(i, { t: 'salida', tab }); };
test('Con ruta, cada Salida lleva al siguiente y del último regresa al primero', () => {
  const S = mesa(2, { ruta: 1 }, L); assert.equal(S.ver(0).fija, 1); assert.deepEqual(S.ver(1).ruta, ['t0', 't1', 't2']); cobra(S, 0, 't2'); assert.equal(S.p(0).tab, 't1'); cobra(S, 0, 't1'); assert.equal(S.p(0).tab, 't2'); S.crudo(0, { t: 'salida', tab: 't2' }); assert.equal(S.p(0).tab, 't0');
});
test('Sin ruta cada quien elige, y una mesa vieja sigue igual', () => {
  const S = mesa(2, {}, L); assert.equal(S.ver(0).fija, 0); cobra(S, 0, 't2'); assert.equal(S.p(0).tab, 't2'); delete S.M.fija; delete S.M.ruta; cobra(S, 1, 't0'); assert.equal(S.p(1).tab, 't0'); assert.equal(S.ver(1).ruta.length, 3); assert.equal(mesa(2, { ruta: 1 }, L.slice(0, 1)).ver(0).fija, 0);
});
test('Solo el administrador la cambia; antes de tirar todos se acomodan en el primero', () => {
  const S = mesa(2, { ruta: 1 }, L); assert.throws(() => S.crudo(1, { t: 'ruta', l: ['t1', 't0', 't2'], fija: 1 }), /administrador/); for (const l of [['t0'], ['t0', 't0', 't1'], ['t0', 't1', 't9'], null]) assert.throws(() => S.crudo(0, { t: 'ruta', l, fija: 1 }), /Ordena/);
  S.crudo(0, { t: 'ruta', l: ['t1', 't2', 't0'], fija: 1 }); assert.deepEqual([0, 1].map((i) => S.p(i).tab), ['t1', 't1']); unir(S.M, { h: 'maleta', n: 'Tarde', pin: '1111' }); assert.equal(S.p(2).tab, 't1');
  S.crudo(0, { t: 'tirar' }); const antes = S.p(1).tab; S.crudo(0, { t: 'ruta', l: ['t0', 't1', 't2'], fija: 0 }); assert.equal(S.p(1).tab, antes); assert.equal(S.ver(0).fija, 0);
});
test('Un tablero agregado después entra al final de la ruta', () => {
  const S = mesa(2, { ruta: 1 }, L.slice(0, 2)); S.crudo(0, { t: 'ruta', l: ['t1', 't0'], fija: 1 }); S.crudo(0, { t: 'tablero', ...L[2] }); assert.deepEqual(S.ver(0).ruta, ['t1', 't0', 't2']); cobra(S, 0, 't0'); assert.equal(S.p(0).tab, 't0'); cobra(S, 0, 't0'); assert.equal(S.p(0).tab, 't2');
});
