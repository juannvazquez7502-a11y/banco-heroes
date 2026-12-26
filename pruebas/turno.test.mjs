// El turno completo: nadie tira hasta que termine quien tiró.
import test from 'node:test'; import assert from 'node:assert/strict'; import { atender } from '../src/api.mjs';
const mesa = async (turnos = 1, n = 3) => {
  const G = new Map(), al = { leer: async (c) => (G.has(c) ? { M: structuredClone(G.get(c)), marca: G.get(c).v } : null), guardar: async (c, M) => { G.set(c, structuredClone(M)); return true; }, borrar: async () => {}, leeFoto: async () => '', ponFoto: async () => {} }, api = async (d) => (await atender(al, d))[1];
  const J = [await api({ a: 'crear', h: 'spider', n: 'Ana', pin: '1111', exp: { eq: 1, turnos }, tableros: [{ ed: 't-mex', n: 'Mexicano', sim: '$', ini: 150000, sal: 20000 }] })], code = J[0].code; for (const [h, m] of [['coche', 'Beto'], ['avion', 'Caro']].slice(0, n - 1)) J.push(await api({ a: 'unir', code, h, n: m, pin: '1111' }));
  const M = () => G.get(code), cambia = (f) => { const m = structuredClone(M()); f(m); m.v++; G.set(code, m); }, calma = () => cambia((m) => { m.hasta = 0; m.ev = null; m.sorp = { t: Date.now() + 9e6, k: '', r: null }; }), op = async (i, o) => { calma(); return api({ a: 'op', code, tok: J[i].tok, op: o, k: 'k' + Math.random() }); }, ver = (i) => api({ a: 'ver', code, tok: J[i].tok });
  cambia((m) => { m.orden = m.pl.map((p) => p.id); m.pl.forEach((p) => { p.vuelta = 3; }); }); const base = structuredClone(M());
  // tira hasta caer en una propiedad libre, sin dobles
  const cae = async () => { for (let k = 0; k < 600; k++) { const y = structuredClone(base); y.v = M().v + 1; G.set(code, y); await op(0, { t: 'tirar' }); const p = M().pl[0], c = M().tab[0].cas[p.pos]; if (typeof c === 'number' && !p.sal && !p.carta && !p.jail && !M().tiro.d && !p.rul.length) return c; } throw Error('no cayó'); };
  return { M, cambia, op, ver, cae, id: (i) => M().pl[i].id };
};
test('nadie tira mientras decides y sí cuando terminas', async () => {
  const S = await mesa(), c = await S.cae(); assert.equal((await S.ver(1)).espera, S.id(0)); assert.match((await S.op(1, { t: 'tirar' })).error, /Espera a que Ana termine/);
  S.cambia((m) => { m.tiro.fin = Date.now() - 60000; if (m.pl[0].pend) m.pl[0].pend.t = Date.now() - 60000; }); assert.match((await S.op(1, { t: 'tirar' })).error, /Espera a que Ana/, 'tampoco un minuto después');
  assert.ok(!(await S.op(0, { t: 'comprar', i: c })).error); assert.match((await S.op(1, { t: 'tirar' })).error, /Espera a que Ana/, 'comprar no termina el turno'); assert.ok(!(await S.op(0, { t: 'finturno' })).error); assert.ok(!(await S.op(1, { t: 'tirar' })).error);
});
test('si no la compras y terminas, sigue el juego y no se puede terminar dos veces', async () => { const S = await mesa(); await S.cae(); assert.match((await S.op(1, { t: 'finturno' })).error, /No hay un turno tuyo/); assert.ok(!(await S.op(0, { t: 'finturno' })).error); assert.ok((await S.op(0, { t: 'finturno' })).error); assert.equal((await S.ver(1)).espera, ''); });
test('a los dos minutos cualquiera puede seguir; antes solo el administrador', async () => {
  const S = await mesa(); await S.cae(); assert.ok((await S.op(1, { t: 'salta' })).error); S.cambia((m) => { m.tiro.fin = Date.now() - 121000; }); assert.ok(!(await S.op(1, { t: 'salta' })).error); assert.equal((await S.ver(1)).espera, ''); assert.ok((await S.op(2, { t: 'salta' })).error, 'ya suelto, no puede saltarse a nadie');
});
test('con dobles no se termina: se tira otra vez', async () => { const S = await mesa(); await S.cae(); S.cambia((m) => { m.tiro.d = 1; }); assert.match((await S.op(0, { t: 'finturno' })).error, /otra vez/); assert.ok(!(await S.op(0, { t: 'tirar' })).error); });
test('preso o fuera, el turno se cierra solo', async () => { for (const k of ['jail', 'out']) { const S = await mesa(); await S.cae(); S.cambia((m) => { m.pl[0][k] = 1; }); assert.equal((await S.ver(1)).espera, ''); } });
test('las mesas de antes siguen igual', async () => { const S = await mesa(0); await S.cae(); assert.equal((await S.ver(1)).espera, ''); assert.ok(!(await S.op(1, { t: 'tirar' })).error); });
test('partidas al azar: nunca se traba', async () => {
  for (let g = 0; g < 6; g++) { const S = await mesa(1); let hechos = 0; for (let k = 0; k < 160; k++) { const v = await S.ver(0); if (v.fin) break; const i = S.M().pl.findIndex((p) => p.id === (v.espera || v.toca)), p = S.M().pl[i]; if (!p) break; const r = S.M().req.find((x) => x.a === p.id && x.auto), o = p.rul.length ? { t: 'girar' } : p.sal ? { t: 'salida', tab: p.tab } : r ? { t: 'pagar2' } : v.espera && v.espera !== v.toca ? { t: 'finturno' } : { t: 'tirar' }; const e = r || p.carta || p.imp ? {} : await S.op(i, o); if (e.error || r || p.carta || p.imp) S.cambia((m) => { const q = m.pl[i]; m.req = []; q.carta = null; q.imp = 0; q.rul = []; q.sal = 0; q.bal = 3e5; q.jail = 0; if (m.sub) m.sub = null; }); else hechos++; } assert.ok(hechos > 60, 'jugadas ' + hechos); }
});
test('quien ya terminó no compra, no saca cartas ni regresa a comprar', async () => {
  const S = await mesa(), c = await S.cae(), pos = S.M().pl[0].pos; assert.ok(!(await S.op(0, { t: 'finturno' })).error); const antes = S.M().pl[0].bal;
  for (const o of [{ t: 'comprar', i: c }, { t: 'carta' }, { t: 'aqui', tab: S.M().tab[0].id, pos }, { t: 'comprar', i: c }, { t: 'forzar', mia: 'x', suya: 'y' }]) assert.ok((await S.op(0, o)).error, o.t);
  assert.equal(S.M().pl[0].bal, antes); assert.equal(S.M().props.length, 0); assert.equal((await S.ver(0)).yo.usa, 0);
});
test('si le saltan el turno con dobles, tampoco compra', async () => {
  const S = await mesa(), c = await S.cae(); S.cambia((m) => { m.tiro.d = 1; m.tiro.fin = Date.now() - 121000; }); assert.ok(!(await S.op(1, { t: 'salta' })).error); assert.ok((await S.op(0, { t: 'comprar', i: c })).error); assert.equal(S.M().pl[0].pend || null, null);
});
test('pagar la fianza no vuelve a abrir el turno', async () => {
  const S = await mesa(); let n = 0; for (let k = 0; k < 400 && !n; k++) { await S.cae(); S.cambia((m) => { m.tiro = null; const p = m.pl[0]; p.pos = m.tab[0].cas.indexOf('V') - 7; p.usa = 1; p.pend = null; }); if (S.M().tab[0].cas.indexOf('V') < 7) return; await S.op(0, { t: 'tirar' }); if (S.M().pl[0].jail) { n = 1; const r = await S.op(0, { t: 'celda', q: 'paga' }); if (!r.error) assert.equal((await S.ver(1)).espera, ''); } }
});
test('el reloj de la espera cuenta desde que acaba la animación', async () => { const S = await mesa(); await S.cae(); S.cambia((m) => { m.tiro.fin = Date.now() + 9000; }); assert.ok((await S.ver(1)).lleva < -5000); });
