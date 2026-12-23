import test from 'node:test';
import assert from 'node:assert/strict';
import { operar, renta } from '../src/juego.mjs';
import { mesa } from './mesa.mjs';
import { EDICIONES } from '../public/catalogo.mjs';
import { catalogo, billetes, CORRUPCION, SUPERC, BONO, RUEDAS, OFERTAS } from '../public/escrituras.mjs';
import { MAZOS } from '../public/especiales.mjs';
import { FONDOS, GEMAS, JOYAS } from '../public/economia.mjs';

test('partida al azar: el dinero cuadra, nadie ve saldos ajenos y nada truena', () => {
  for (let v = 0; v < 24; v++) {
    const S = mesa(4, { parada: v & 1, carcel: v & 2, venta: v & 4 }, v % 3 ? [['t-fm150', 150000, 20000], ['m-ultimate', 1500, 200], ['m-junior', 20, 2], ['t-monte', 1500, 200], ['t-mex', 150000, 20000]].map((x, i, l) => l[(i + v) % 5]).slice(0, 3).map(([ed, ini, sal]) => ({ ed, n: ed, sim: '$', ini, sal })) : undefined), r = (n) => Math.floor(Math.random() * n), de = (l) => l[r(l.length)];
    let bien = 0;
    for (let z = 0; (z < 450 || (bien <= 40 && z < 3000)) && !S.M.fin; z++) {
      const i = r(4), rv = S.M.pl[r(4)].id, pr = S.M.props.map((q) => q.id), t = S.M.tab.find((x) => x.id === S.p(i).tab), q = S.M.req.find((x) => x.a === S.p(i).id && r(5)) || S.M.req[0], tr = S.M.tratos[0], sb = S.M.sub;
      if (sb && !r(4)) sb.fin = 0;
      const pi = S.p(i), o = pi.rul.length && r(3) ? { t: 'girar' } : pi.carta && r(3) ? de([{ t: 'jugar', a: rv, mia: de(pr), suya: de(pr), cual: de(pr), libre: r(16), pos: r(24), si: r(2) }, { t: 'jugar', modo: 'nada' }]) : pi.imp && r(3) ? { t: 'impuesto' } : pi.sal && r(3) ? { t: 'salida', tab: 't' + r(3) } : pi.usa && typeof t.cas?.[pi.pos] === 'number' && !r(3) ? { t: 'comprar', i: t.cas[pi.pos] } : de([{ t: 'tirar' }, { t: 'tirar' }, { t: 'tirar' }, { t: 'salida', tab: 't' + r(3) }, { t: 'comprar', i: r(t.cat.length) }, { t: 'comprar', i: 'e' + r(4) }, { t: 'cai', c: de(['F', 'A', 'P', 'G', 'M']) }, { t: 'subasta', i: r(28) }, { t: 'puja', id: sb?.id, c: (sb?.c || 0) + 2000 }, { t: 'trato', a: rv, doy: [de(pr)], pido: [de(pr)], dx: r(100) }, { t: 'cierre', id: tr?.id, ok: 1 }, { t: 'responder', id: q?.id, ok: 1 }, { t: 'casa', id: de(pr) }, { t: 'casa', id: de(pr), vende: 1 }, { t: 'casas', b: 't' + r(3), col: r(8), vende: r(2) }, { t: 'cambiar', de: de(['t0', 't1', 't2', 'int']), a: de(['t0', 't1', 't2', 'int']), x: r(500), todo: r(2) }, { t: 'invertir', f: de(FONDOS)[0], x: r(300), tab: de(['t0', 'int']) }, { t: 'gema', f: de(GEMAS)[0], n: 1 + r(2), vende: r(2) }, { t: 'loteria', f: de(GEMAS)[0] }, { t: 'chasquido' }, { t: 'comprar', i: r(t.cat.length), pct: 10 * (1 + r(9)) }, { t: 'entrarle', id: de(S.M.props.map((x) => x.id)), pct: 10 * (1 + r(10)) }, { t: 'entrarle', id: S.M.vaca?.id, pct: 10 * (1 + r(6)) }, { t: 'vendeparte', id: de(S.M.props.map((x) => x.id)), pct: 10 * r(6) }, { t: 'salirse', id: de(S.M.props.map((x) => x.id)) }, { t: 'joya', k: de(JOYAS)[0], vende: r(2) }, { t: 'retirar', f: de(FONDOS)[0], k: de([0.25, 0.5, 1]) }, { t: 'pagar', a: rv, x: r(200), tab: 'int' }, { t: 'hipoteca', id: de(pr) }, { t: 'alBanco', id: de(pr) }, { t: 'entregar', id: q?.id, prop: de(pr) }, { t: 'tramo', n: 1 + r(7) }, { t: 'girar', ficha: r(2) }, { t: 'girar' }, { t: 'celda', q: de(['pagar', 'carta', 'entrega']) }, ...Array(4).fill({ t: 'corrupta', id: de(S.p(i).corr.concat(S.p(i).sup, S.p(i).bon, S.p(i).ofe, 'k19')), a: rv, mia: de(pr), suya: de(pr), libre: r(16), pos: r(32), col: r(8), mias: [de(pr), de(pr)], suyas: [de(pr), de(pr)] }), { t: 'siete', pos: r(32) }, { t: 'forzar', mia: de(pr), suya: de(pr) }, { t: 'volar', i: r(16) }, { t: 'impuesto' }, { t: 'carta' }, ...Array(3).fill({ t: 'especial', m: de(MAZOS[t.ed] || [{ id: 'x' }]).id }), ...Array(3).fill({ t: 'jugar', tab: 't1', a: rv, mia: de(pr), suya: de(pr), cual: de(pr), libre: r(16), pos: r(24), pasos: r(6), si: r(2) }), { t: 'perdona', id: q?.id }]);
      const antes = S.M.pl.reduce((a, p) => a + p.bal, 0), seq = S.M.tx[0]?.f;
      try { S.op(i, o); bien++; } catch (e) { assert.equal(e.constructor.name, 'Falla', JSON.stringify(o) + e.stack); continue; }
      let d = 0; for (const x of S.M.tx) { if (x.f === seq) break; d += (x.b ? x.c : 0) - (x.a ? x.c : 0); assert.ok(Number.isInteger(x.c) && x.c >= 0); }
      assert.equal(S.M.pl.reduce((a, p) => a + p.bal, 0) - antes, d, JSON.stringify(o)); assert.ok(S.M.pozo >= 0 && Number.isInteger(S.M.bote)); for (const q of S.M.props) if (q.s) { const z = Object.values(q.s), t = z.reduce((s, x) => s + x, 0); assert.ok(t > 0 && t <= 100 && z.every((x) => x > 0 && x % 10 === 0) && q.s[q.o] === Math.max(...z), JSON.stringify(q)); }
      for (const p of S.M.pl) { const l = Object.values(p.div); assert.equal(l.reduce((a, b) => a + b, 0), p.bal, JSON.stringify(o)); assert.ok(l.every(Number.isInteger) && (p.bal < 0 || l.every((x) => x > 0)), JSON.stringify([o, p.div])); }
      for (const q of S.M.tab) { const [a, b] = S.ver(0).reserva[q.id]; assert.ok(Number.isInteger(a) && Number.isInteger(b)); }
      const w = S.ver(0); if (!S.M.fin) assert.ok(!w.pl.some((p) => 'bal' in p || 'corr' in p) && w.duenos.every((q) => !('rent' in q)));
      const ds = S.M.props.filter((q) => q.i !== undefined).map((q) => q.b + q.i); assert.equal(new Set(ds).size, ds.length);
    }
    assert.ok(bien > 40 || S.M.fin, 'jugadas ' + bien);
  }
});
