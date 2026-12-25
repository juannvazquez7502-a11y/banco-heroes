// El sorteo de la lotería. El número cae al azar en el servidor y a todos les sale al mismo tiempo.
import { randomInt } from 'node:crypto';
import { BOLETO, MAYOR, TOPEMAYOR, JUNTA, CADA, MAXB, NUMS, PAGA, dos, premioDe } from '../public/sorteo.mjs';

export const motorSorteo = ({ no, mov, vivos, jug, aviso }) => {
  const pasa = (M, a, b, c, por, x = {}) => { const l = M.tmp?.mvs; if (M.tmp) M.tmp.mvs = []; mov(M, a, b, c, por, { real: 1, callado: 1, seco: 1, ...x }); if (M.tmp) M.tmp.mvs = l || []; };
  const C = BOLETO * 100, sana = (M) => { M.rifa ??= { n: 1, k: 0, b: MAYOR * 100, t: [], u: null }; }, limpia = (M) => { M.rifa.t = M.rifa.t.filter(([, id]) => vivos(M).some((p) => p.id === id)); };
  const sortea = (M) => {
    const R = M.rifa, num = randomInt(NUMS), g = R.t.map(([n, id]) => [id, n, premioDe(n, num)]).filter((x) => x[2]).map(([id, n, k]) => [id, n, k, k === 'mayor' ? R.b : PAGA[k] * 100]), may = g.find((x) => x[2] === 'mayor');
    aviso(M, `Sorteo de la Lotería: cayó el ${dos(num)}`, { k: 'auge' }); for (const [id, n, k, c] of g) pasa(M, null, jug(M, id), c, k === 'mayor' ? 'Lotería: Premio Mayor' : `Lotería: premio del ${dos(n)}`);
    if (may) aviso(M, `¡${jug(M, may[0]).n} ganó el Premio Mayor de {$}!`, { k: 'auge', c: may[3], de: may[0] }); const l = [...new Set(g.filter((x) => x !== may).map((x) => x[0]))].map((id) => jug(M, id).n);
    aviso(M, `${may ? '' : 'Nadie ganó el Premio Mayor. '}${l.length ? `Con premio chico: ${l.join(', ')}` : may ? 'Empieza otro sorteo' : 'Se guarda para el siguiente'}`, may ? undefined : { k: 'auge' });
    M.rifa = { n: R.n + 1, k: 0, b: may ? MAYOR * 100 : R.b, t: [], u: { n: R.n, num, g } };
  };
  return {
    sana,
    ops: {
      boleto(M, p, o) {
        const R = M.rifa, dado = o.n !== undefined, mios = R.t.filter((x) => x[1] === p.id).length; let l = o.n;
        if (dado) { if (!Array.isArray(l) || !l.length || l.length > MAXB || l.some((n) => !Number.isInteger(n) || n < 0 || n >= NUMS) || new Set(l).size !== l.length) no('Escoge un número del 000 al 999'); } else { const hay = Array.from({ length: NUMS }, (_, n) => n).filter((n) => !R.t.some((x) => x[0] === n)); l = [hay[randomInt(hay.length)]]; }
        if (mios + l.length > MAXB) no(mios < MAXB ? `Solo puedes comprar ${MAXB - mios} más en este sorteo` : `Ya tienes ${MAXB} boletos en este sorteo`); const ya = l.find((n) => R.t.some((x) => x[0] === n)); if (ya !== undefined) no(`Te ganaron el ${dos(ya)}. Escoge otro`); const c = C * l.length; if (c > p.bal) no('No te alcanza');
        pasa(M, p, null, c, `Lotería: ${l.length > 1 ? 'boletos' : 'boleto'} ${l.map(dos).join(', ')}`, { de: o.con }); for (const n of l) R.t.push([n, p.id]); R.b = Math.min(TOPEMAYOR * 100, R.b + Math.round((c * JUNTA) / 100)); return { folio: M.tx[0].f };
      },
    },
    alJugar(M, tiros) {
      const R = M.rifa, x = M.tiro; limpia(M); if (M.fin) { for (const [, id] of R.t) pasa(M, null, jug(M, id), C, 'Lotería: boleto sin sorteo'); R.t = []; return; }
      if (!x || x.n === tiros || x.salto) return; R.k = Math.min(R.k + 1, CADA * vivos(M).length); if (R.k >= CADA * vivos(M).length) { if (R.t.length) sortea(M); else R.k = 0; }
    },
    // De los demás solo se ve qué números ya tienen dueño.
    ver(M, p) { const R = M.rifa, u = R.u; return { n: R.n, b: R.b, falta: Math.max(1, CADA * vivos(M).length - R.k), v: R.t.map((x) => x[0]), mios: R.t.filter((x) => x[1] === p.id).map((x) => x[0]), u: u && { n: u.n, num: u.num, may: u.g.find((x) => x[2] === 'mayor')?.[0] || '', mis: u.g.filter((x) => x[0] === p.id).map(([, n, k, c]) => [n, k, c]) } }; },
  };
};
