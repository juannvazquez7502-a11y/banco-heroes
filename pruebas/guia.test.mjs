// Turno sugerido del modo guiado: acompaña, no bloquea.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mesa } from './mesa.mjs';
const L = [{ ed: 'm-super', n: 'Súper', ini: 1500, sal: 200 }, { ed: 't-fm', n: 'Mundial', ini: 1500, sal: 200 }];
const libera = (S) => S.M.pl.forEach((p) => { p.sal = 0; p.rul = []; p.carta = null; p.imp = 0; p.jail = 0; }) || (S.M.req = []);
test('El turno pasa a la siguiente persona y se queda si salen dobles', () => {
  const S = mesa(3, {}, L); assert.equal(S.ver(0).toca, S.p(0).id); let dobles = 0, normal = 0;
  for (let k = 0; k < 80; k++) {
    const i = S.M.pl.findIndex((p) => p.id === S.ver(0).toca); libera(S); S.M.sub = null; S.M.cola = []; S.p(i).bal = 1e7; S.p(i).tab = 't0'; S.p(i).dob = 0; S.crudo(i, { t: 'tirar' }); const d = S.p(i).dado.map(Math.abs), v = S.ver(1);
    assert.equal(v.tiro.p, S.p(i).id); assert.equal(v.tiro.n, k + 1); if (d[0] === d[1] && !S.p(i).jail) { dobles++; assert.equal(v.toca, S.p(i).id); } else { normal++; assert.equal(v.toca, S.p((i + 1) % 3).id); }
  }
  assert.ok(dobles && normal);
});
test('Se salta a quien ya perdió y cuenta la casilla puesta a mano', () => {
  const S = mesa(3, {}, L); S.p(1).out = 1; S.crudo(0, { t: 'aqui', tab: 't0', i: 6 }); assert.equal(S.ver(0).toca, S.p(2).id); assert.equal(S.ver(0).tiro.n, 1); S.crudo(0, { t: 'aqui', tab: 't0', i: 7 }); assert.equal(S.ver(0).tiro.n, 1);
});
test('Avisa a quién hay que esperar, y en tableros sin mapa pide la casilla', () => {
  const S = mesa(2, {}, L); S.crudo(0, { t: 'aqui', tab: 't0', i: 6 }); S.crudo(0, { t: 'comprar', i: 6 }); S.crudo(1, { t: 'aqui', tab: 't0', i: 6 }); assert.equal(S.ver(0).espera, S.p(1).id); S.crudo(1, { t: 'responder', id: S.M.req[0].id, ok: 1 }); assert.equal(S.ver(0).espera, '');
  S.p(0).tab = 't1'; S.crudo(0, { t: 'tirar' }); libera(S); assert.equal(S.p(0).ubica, 1); S.crudo(0, { t: 'aqui', tab: 't1', i: 3 }); assert.equal(S.p(0).ubica, 0);
});
