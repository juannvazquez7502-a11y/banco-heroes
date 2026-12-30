// Salida que no se escapa y las tres maneras de poner casas.
import test from 'node:test'; import assert from 'node:assert/strict'; import { mesa } from './mesa.mjs'; import { crear } from '../src/juego.mjs'; import { CON_PARTE } from '../public/equilibrio.mjs'; import { APUESTAS_B, atina } from '../public/juntos.mjs';
const C = { ed: 'm-clasico', n: 'Clásico', sim: 'M', ini: 1500, sal: 200 }, X = { ed: 't-mex', n: 'Turista Mexicano', sim: '$', ini: 150000, sal: 20000 };
const pagos = (S, i) => S.M.tx.filter((x) => x.b === S.p(i).id && /^Salida de/.test(x.por)).length;
test('salida: de reversa no paga, pero la siguiente de frente sí, y cambias de tablero', () => {
  const S = mesa(2, {}, [C, X]); S.p(0).pos = 2; S.anda(0, -5); assert.equal(S.p(0).pos, 37); assert.equal(S.p(0).sal, 0); S.anda(0, 6); assert.equal(S.p(0).sal, 1); S.op(0, { t: 'salida', tab: 't1' }); assert.equal(S.p(0).tab, 't1'); assert.equal(pagos(S, 0), 1);
});
test('salida: caer justo ahí cuenta aunque llegues de reversa', () => { const S = mesa(2, {}, [C, X]); S.p(0).pos = 3; S.anda(0, -3); assert.equal(S.p(0).pos, 0); assert.ok(S.p(0).sal); });
test('salida: al poner la ficha a mano o con QR cuenta si dices que pasaste', () => {
  for (const t of ['aqui', 'caigo']) { const S = mesa(2, {}, [C, X]); Object.assign(S.p(0), { pos: 38, usa: 1 }); S.op(0, { t, tab: 't0', pos: 5, sal: 1 }); assert.equal(S.p(0).pos, 5); assert.equal(S.p(0).sal, 1); S.op(0, { t: 'salida', tab: 't1' }); assert.equal(S.p(0).tab, 't1'); }
  const S = mesa(2, {}, [C, X]); Object.assign(S.p(0), { pos: 5, usa: 1 }); S.op(0, { t: 'aqui', tab: 't0', pos: 20, sal: 1 }); assert.equal(S.p(0).sal, 0); S.op(0, { t: 'aqui', tab: 't0', pos: 10 }); assert.equal(S.p(0).sal, 0);
});
test('salida: si otro te encierra con tu Salida pendiente, el banco te la paga', () => { const S = mesa(2, {}, [C, X]); S.p(0).pos = 38; S.anda(0, 4); assert.equal(S.p(0).sal, 1); S.op(0, { t: 'carcel' }); assert.equal(S.p(0).jail, 1); assert.equal(S.p(0).sal, 0); assert.equal(pagos(S, 0), 1); });
test('salida: si la app no la vio, la pides y el administrador la acepta', () => {
  const S = mesa(3, {}, [C, X]), id = S.p(1).id; S.op(1, { t: 'pase', q: 'pide' }); assert.deepEqual(S.ver(0).pases, [id]); assert.equal(S.p(1).sal, 0); S.no(1, { t: 'pase', q: 'pide' }, /Ya lo pediste/); S.no(1, { t: 'pase', q: 'si', id }, /administrador/); S.no(2, { t: 'pase', q: 'si', id }, /administrador/);
  S.op(0, { t: 'pase', q: 'si', id }); assert.equal(S.p(1).sal, 3); assert.deepEqual(S.ver(0).pases, []); S.no(0, { t: 'pase', q: 'si', id }, /ya se contestó/); S.op(1, { t: 'salida', tab: 't1' }); assert.equal(S.p(1).tab, 't1'); assert.equal(pagos(S, 1), 1); assert.equal(S.M.req.length, 0);
  S.op(2, { t: 'pase', q: 'pide' }); S.op(0, { t: 'pase', q: 'no', id: S.p(2).id }); assert.equal(S.p(2).sal, 0); S.op(0, { t: 'pase', q: 'pide' }); assert.equal(S.p(0).sal, 3);
});
const dos = (casas) => { const S = mesa(2, { casas }, [C]); S.op(0, { t: 'comprar', i: 0 }); S.M.pl.forEach((p) => { p.bal = 1e6; p.vuelta = 1; }); Object.assign(S.p(0), { usa: 1, pos: 20 }); return [S, S.M.props[0].id]; };
test('casas: en cualquier momento, sin el color y sin estar ahí', () => {
  const [S, id] = dos('libre'); assert.equal(S.ver(0).casas, 'libre'); assert.equal(S.ver(0).props[0].tc, CON_PARTE); assert.equal(S.ver(0).props[0].ahi, 1); for (let k = 0; k < CON_PARTE; k++) S.op(0, { t: 'casa', id }); assert.equal(S.M.props[0].h, CON_PARTE); S.no(0, { t: 'casa', id }, /todo el color/); S.no(0, { t: 'casas', b: 't0', col: S.M.props[0].col }, /todo el color/);
  S.p(0).usa = 0; S.op(0, { t: 'comprar', i: 1 }); S.p(0).bal = 1e6; const col = S.M.props[0].col; for (let k = 0; k < 12 && S.M.props.some((q) => q.h < 5); k++) S.op(0, { t: 'casas', b: 't0', col }); assert.deepEqual(S.M.props.map((q) => q.h), [5, 5]);
});
test('casas: la hipoteca de otro no te estorba si no se pide el color', () => { const [S, id] = dos('libre'); S.p(1).usa = 0; S.op(1, { t: 'comprar', i: 1 }); S.M.props[1].mort = 1; S.op(0, { t: 'casa', id }); assert.equal(S.M.props[0].h, 1); });
test('casas: solo cuando caigo ahí', () => {
  const [S, id] = dos('caer'); assert.equal(S.ver(0).props[0].ahi, 0); S.no(0, { t: 'casa', id }, /tu ficha está/); S.no(0, { t: 'casas', b: 't0', col: S.M.props[0].col }, /tu ficha está/); S.p(0).pos = S.M.tab[0].cas.indexOf(0); assert.equal(S.ver(0).props[0].ahi, 1); S.op(0, { t: 'casa', id }); S.op(0, { t: 'casas', b: 't0', col: S.M.props[0].col }); assert.equal(S.M.props[0].h, 2); S.M.props[0].rv = -9; S.op(0, { t: 'casa', id, vende: 1 }); assert.equal(S.M.props[0].h, 1);
});
test('casas: con el color, las mesas viejas siguen igual y el administrador puede cambiar la regla', () => {
  for (const c of ['color', undefined, 'raro']) { const [S, id] = dos(c); assert.equal(S.ver(0).casas, 'color'); S.no(0, { t: 'casa', id }, /completa todo el color/); }
  const [S, id] = dos('color'); S.no(1, { t: 'reglaCasas', v: 'libre' }, /administrador/); S.no(0, { t: 'reglaCasas', v: 'x' }, /Escoge/); S.op(0, { t: 'reglaCasas', v: 'libre' }); S.op(0, { t: 'casa', id }); assert.equal(S.M.props[0].h, 1); assert.equal(crear('ABCDE', [C], { casas: 'caer' }).casas, 'caer');
});
// Los dados negativos se escogen antes de crear la mesa.
const sinRojos = (h, rojos = 0) => { const S = mesa(2, { rojos }, [C, X]); if (h) S.p(0).h = h; Object.assign(S.p(0), { pos: 10, usa: 1 }); return S; };
test('dados: sin negativos siempre avanzas; con negativos sí salen rojos', () => {
  let rojo = 0; for (let i = 0; i < 150; i++) { const S = sinRojos(); assert.equal(S.ver(0).rojos, 0); S.op(0, { t: 'tirar' }); assert.ok(S.p(0).dado.every((d) => d > 0)); const Z = sinRojos('', 1); assert.equal(Z.ver(0).rojos, 1); Z.op(0, { t: 'tirar' }); rojo += Z.p(0).dado.some((d) => d < 0) ? 1 : 0; } assert.ok(rojo > 30);
  assert.equal(mesa(2, {}, [C]).ver(0).rojos, 1);
});
test('dados: el administrador puede cambiar la regla a media partida', () => { const S = sinRojos('', 1); S.no(1, { t: 'reglaDados', v: 0 }, /administrador/); S.no(0, { t: 'reglaDados', v: 2 }, /Escoge/); S.op(0, { t: 'reglaDados', v: 0 }); assert.equal(S.ver(1).rojos, 0); S.op(0, { t: 'reglaDados', v: 1 }); assert.equal(S.ver(1).rojos, 1); });
test('dados: sin negativos, el Arrancón da 4 de más y el Rumbo fijo dobla los tiros chicos', () => {
  const A = sinRojos('coche'); A.op(0, { t: 'poder' }); assert.ok(A.p(0).mas >= 4 && A.p(0).mas <= 6, String(A.p(0).mas)); assert.equal(A.p(0).blanco, 0); let chico = 0;
  for (let i = 0; i < 80; i++) { const S = sinRojos('brujula'); S.op(0, { t: 'poder' }); S.op(0, { t: 'tirar' }); const z = S.p(0).dado[0] + S.p(0).dado[1]; assert.equal(S.p(0).voltea, z < 6 ? 0 : 1); if (z < 6) { chico++; assert.ok(JSON.stringify(S.M).includes('con rumbo fijo, avanza ' + 2 * z)); } } assert.ok(chico > 5);
});
test('dados: sin negativos se apuesta a mucho o poco, y paga casi lo justo', () => {
  for (const [k, , , m] of APUESTAS_B) { let g = 0; for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) g += atina(k, [a, b]) ? 1 : 0; assert.ok((g / 36) * m > 0.9 && (g / 36) * m <= 1, k + ' ' + (g / 36) * m); }
  const S = sinRojos(), a = S.p(0).id; S.no(1, { t: 'apuesta', a, k: 'avanza', m: 1 }, /Escoge qué/); S.op(1, { t: 'apuesta', a, k: 'alto', m: 3 }); S.op(0, { t: 'reglaDados', v: 1 }); S.op(0, { t: 'tirar' }); assert.equal(S.M.ap.length, 0); assert.ok(S.M.tx.some((x) => x.por === 'Apuesta devuelta'));
});
// Lo que hallaron los revisores.
test('salida: no se cobra dos veces en el mismo tiro, ni a mano ni pidiéndola', () => {
  const S = mesa(2, {}, [C, X]); Object.assign(S.p(0), { pos: 38, usa: 1 }); S.M.tiro = { p: S.p(0).id, n: 5, d: 0 }; S.op(0, { t: 'aqui', tab: 't0', pos: 10, sal: 1 }); S.op(0, { t: 'salida', tab: 't0' }); S.op(0, { t: 'aqui', tab: 't0', pos: 5, sal: 1 }); assert.equal(S.p(0).sal, 0); assert.equal(pagos(S, 0), 1);
  const Z = mesa(2, {}, [C, X]); Z.op(1, { t: 'pase', q: 'pide' }); Z.p(1).pos = 38; Z.anda(1, 4); Z.op(1, { t: 'carcel' }); assert.equal(pagos(Z, 1), 1); assert.deepEqual(Z.ver(0).pases, []);
});
test('salida: pedirla no borra el impuesto ni te deja atorado', () => {
  const S = mesa(2, {}, [C, X]); Object.assign(S.p(0), { pos: 4, usa: 1, imp: 1, hecho: 0 }); S.no(0, { t: 'pase', q: 'pide' }, /Primero paga/); const F = mesa(2, {}, [C, X]); Object.assign(F.p(0), { pos: 7, usa: 1, hecho: 0, fort: 1 }); F.op(0, { t: 'pase', q: 'pide' }); F.op(0, { t: 'salida', tab: 't0' }); assert.equal(F.p(0).hecho, 0);
});
test('salida: poner la ficha a mano justo en Salida siempre cuenta', () => { const S = mesa(2, {}, [C, X]); Object.assign(S.p(0), { pos: 3, usa: 1 }); S.op(0, { t: 'aqui', tab: 't0', pos: 0 }); assert.ok(S.p(0).sal); });
test('casas: cuando caigo ahí, la gratis se pone y los socios no se brincan la regla', () => {
  const S = mesa(2, { casas: 'caer' }, [C]); S.op(0, { t: 'comprar', i: 0 }); S.p(0).usa = 0; S.op(0, { t: 'comprar', i: 1 }); Object.assign(S.p(0), { usa: 1, pos: 20, obra: 1, bal: 1e6 }); const col = S.M.props[0].col; S.op(0, { t: 'casas', b: 't0', col }); assert.equal(S.M.props[0].h + S.M.props[1].h, 1); assert.equal(S.p(0).obra, 0);
  S.M.props[0].s = { [S.p(1).id]: 20 }; assert.deepEqual(S.ver(0).propone ?? [], []); S.no(0, { t: 'obra', q: 'pide', b: 't0', col, h: 5 }, /./);
});
test('dados: si quitan los negativos, el Arrancón ya usado no se pierde', () => { const S = sinRojos('coche', 1); S.p(0).blanco = 1; S.op(0, { t: 'reglaDados', v: 0 }); assert.equal(S.p(0).blanco, 0); assert.equal(S.p(0).mas, 4); });
// Segunda revisión.
test('salida: cambiar de tablero no se lleva el impuesto viejo', () => { const S = mesa(2, {}, [C, { ed: 't-monte', n: 'Monte', sim: '$', ini: 1500, sal: 200 }]); Object.assign(S.p(0), { pos: 3, usa: 1, sal: 3, imp: 1, hecho: 0 }); S.op(0, { t: 'salida', tab: 't1' }); assert.equal(S.p(0).tab, 't1'); assert.equal(S.p(0).imp, 0); });
test('salida: si quien la pidió quiebra, el aviso se quita', () => { const S = mesa(3, {}, [C]); S.op(1, { t: 'pase', q: 'pide' }); S.op(1, { t: 'bancarrota' }); assert.deepEqual(S.ver(0).pases, []); });
