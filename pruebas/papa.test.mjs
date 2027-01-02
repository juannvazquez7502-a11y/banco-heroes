// Papa caliente: la bomba pasa de persona en persona y paga quien la tenga al explotar.
import test from 'node:test'; import assert from 'node:assert/strict';
import { crear, unir, operar, ver, reloj } from '../src/juego.mjs'; import { atender } from '../src/api.mjs'; import { ritmo } from '../public/eventos.mjs'; import { EDICIONES } from '../public/catalogo.mjs';
const caja = (id) => { const e = EDICIONES.find((x) => x.id === id); return { ed: id, n: e.n, ini: e.ini, sal: e.sal, sim: e.sim }; };
const mesa = (n = 4) => { const M = crear('ABCDE', ['m-clasico'].map(caja), { ruta: 0, eq: 1 }), tk = ['spider', 'coche', 'iron', 'maleta', 'wanda', 'panther', 'avion', 'camara'].slice(0, n).map((h, i) => unir(M, { h, n: 'J' + i, pin: '1111' }).tok); M.orden = M.pl.map((p) => p.id); M.tiro = { p: M.pl[0].id, n: 1, d: 0 }; return { M, tk, id: M.pl.map((p) => p.id) }; };
// Suelta eventos por el reloj hasta que salga la bomba.
const suelta = (M) => { for (let i = 0; i < 9000; i++) { M.sub = null; M.hasta = 0; M.pl.forEach((p) => { p.bal = 2e6; p.jail = 0; p.rul = []; p.pierde = 0; p.gratis = 0; }); M.sorp = { t: 0, k: '', r: null }; reloj(M, Date.now()); if (M.sorp.r?.k === 'papa') return M.sorp.r; } throw Error('no salió la bomba'); };
let k = 0; const op = (M, t, o) => operar(M, t, o, 'k' + k++);

test('Sale por el reloj, empieza con alguien de la mesa y nadie sabe cuándo explota', () => {
  const { M, tk, id } = mesa(), quien = new Set(), dura = []; for (let i = 0; i < 40; i++) { const r = suelta(M); quien.add(r.pa); dura.push(r.fin - M.hasta); assert.ok(id.includes(r.pa)); assert.deepEqual(M.ev.lin.map((l) => l.e.fase), ['sortea', 'reto']); assert.deepEqual(M.ev.lin[0].e.ids, [r.pa], 'la ruleta cae en quien la trae'); }
  assert.equal(quien.size, 4); assert.ok(Math.min(...dura) > 14000 && Math.max(...dura) < 36500, `${Math.min(...dura)} a ${Math.max(...dura)}`); assert.ok(new Set(dura.map((d) => Math.round(d / 1000))).size > 6, 'cada vez dura distinto');
  const fin = String(M.sorp.r.fin); for (const t of tk) { const v = ver(M, t); assert.equal(v.sorp.resta, 0); assert.equal(v.sorp.r.fin, 0); assert.equal(v.sorp.r.du, 0); assert.ok(!JSON.stringify(v).includes(fin), 'la hora no baja al celular'); assert.equal(v.sorp.r.pa, M.sorp.r.pa); }
});
test('Solo la pasa quien la tiene, a alguien de la mesa, y no se regresa', () => {
  const { M, tk, id } = mesa(), r = suelta(M); r.pa = id[0]; r.de = ''; M.hasta = Date.now() + 5000; assert.throws(() => op(M, tk[0], { t: 'papa', a: id[1] }), /Espera/); M.hasta = 0;
  assert.throws(() => op(M, tk[1], { t: 'papa', a: id[2] }), /no tienes la bomba/); for (const a of [id[0], 'nadie', undefined, null, {}]) assert.throws(() => op(M, tk[0], { t: 'papa', a }), /Escoge a otra/);
  op(M, tk[0], { t: 'papa', a: id[1] }); assert.equal(r.pa, id[1]); assert.equal(M.hasta, 0, 'no tapa la pantalla'); assert.throws(() => op(M, tk[1], { t: 'papa', a: id[0] }), /No se la puedes regresar/); op(M, tk[1], { t: 'papa', a: id[2] }); op(M, tk[2], { t: 'papa', a: id[0] }); assert.equal(r.pa, id[0]); assert.equal(r.n, 3);
  assert.throws(() => op(M, tk[0], { t: 'tirar' }), /terminen el reto/); r.fin = Date.now() - 1; assert.throws(() => op(M, tk[0], { t: 'papa', a: id[1] }), /ya explotó/);
});
test('Al explotar paga solo quien la tiene, una vez, y nunca queda debiendo', () => {
  const { M, tk, id } = mesa(), r = suelta(M); r.pa = id[2]; M.hasta = 0; const b = M.pl.map((p) => p.bal); assert.notEqual(reloj(M, r.fin - 1), 2); assert.ok(M.sorp.r); assert.equal(reloj(M, r.fin), 2); const l = M.ev.lin; assert.equal(l.length, 1); assert.equal(l[0].e.fase, 'pierde'); assert.deepEqual(l[0].e.ids, [id[2]]);
  assert.deepEqual(M.pl.map((p, i) => b[i] - p.bal), [0, 0, l[0].c, 0]); assert.ok(l[0].c > 0); assert.equal(M.sorp.r, null); assert.ok(M.sorp.t > r.fin); M.hasta = 0; assert.throws(() => op(M, tk[2], { t: 'papa', a: id[0] }), /ya explotó/);
  const q = suelta(M); q.pa = id[1]; M.hasta = 0; M.pl[1].bal = 500; reloj(M, q.fin); assert.equal(M.pl[1].bal, 0); assert.equal(M.ev.lin[0].c, 500, 'dice lo que sí pagó');
});
test('El tic-tac va de lento a rápido, por pasos, y no se adelanta mientras sale el aviso', () => {
  const { M } = mesa(), r = suelta(M), ini = r.fin - r.du; assert.ok(r.du >= 15000 && r.du <= 35000); assert.equal(ritmo(M, ini - 3000), 0); assert.equal(ritmo(M, ini), 0); let a = 0; const l = new Set(); for (let t = ini; t <= r.fin + 2000; t += 100) { const x = ritmo(M, t); assert.ok(x >= a && x <= 1); a = x; l.add(x); } assert.equal(a, 1); assert.equal(l.size, 21); M.sorp.r = null; assert.equal(ritmo(M, 0), undefined);
});
test('El celular recibe el ritmo aunque no haya jugadas nuevas', async () => {
  const { M, tk } = mesa(), r = suelta(M); r.fin = Date.now() + r.du / 2; (await import('../src/juego.mjs')).anuncia(M); const al = { leer: async () => ({ M: structuredClone(M), marca: 1 }), guardar: async () => true }; const [s, j] = await atender(al, { a: 'ver', code: 'ABCDE', tok: tk[0], v: M.v }); assert.equal(s, 200); assert.equal(j.igual, 1); assert.ok(Math.abs(j.rit - 0.5) < 0.06, String(j.rit)); assert.ok(!JSON.stringify(j).includes(String(r.fin)));
  M.sorp.r = null; M.sorp.t = 9e15; assert.equal((await atender(al, { a: 'ver', code: 'ABCDE', tok: tk[0], v: M.v }))[1].rit, undefined);
});
test('Entre dos sí se puede regresar', () => { const { M, tk, id } = mesa(2), r = suelta(M); r.pa = id[0]; r.de = ''; M.hasta = 0; for (let i = 0; i < 6; i++) op(M, tk[i % 2], { t: 'papa', a: id[(i + 1) % 2] }); assert.equal(r.n, 6); assert.equal(r.pa, id[0]); });
test('Quien llega a medio evento no recibe la bomba, y si se va quien la tenía le cae a otra persona', () => {
  const { M, tk, id } = mesa(3), r = suelta(M); r.pa = id[1]; r.de = id[0]; M.hasta = 0; const n = unir(M, { h: 'camara', n: 'Tarde', pin: '1111' }); assert.ok(n.tok); M.hasta = 0; assert.throws(() => op(M, tk[1], { t: 'papa', a: M.pl[3].id }), /Escoge a otra/);
  M.pl[1].out = 1; op(M, tk[0], { t: 'cerrar' }); assert.ok([id[0], id[2]].includes(M.sorp.r.pa)); M.pl[2].out = 1; M.hasta = 0; op(M, tk[0], { t: 'cerrar' }); assert.equal(M.sorp.r, null, 'sin a quién pasarla se acaba'); assert.ok(M.sorp.t > Date.now());
});
