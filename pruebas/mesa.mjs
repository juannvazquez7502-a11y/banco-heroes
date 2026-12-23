// Mesa de prueba: cada jugada trabaja sobre una copia, como el servidor.
import assert from 'node:assert/strict';
import { crear, unir, operar, ver, anda } from '../src/juego.mjs';
import { HEROES } from '../public/catalogo.mjs';
import { EXTRA } from '../public/escrituras.mjs';

const T = [{ ed: 'm-super', n: 'Súper', sim: 'M', ini: 1500, sal: 200 }, { ed: 'm-banco15', n: 'Millones', sim: 'M', ini: 15e6, sal: 2e6 }, { ed: 't-marvel', n: 'Marvel', sim: 'C', ini: 3000 }];
let k = 0;
// En tableros con mapa la ficha tiene que estar en la casilla. Si nadie ha tirado, aquí se pone sola. crudo() no ayuda.
const pon = (N, q, o) => { if (q.usa) return; const t = N.tab.find((x) => x.id === (q.tab)); if (!t?.cas) return; if (o.t === 'salida' && !q.sal) { q.sal = 1; return; } const c = typeof o.i === 'number' ? o.i : EXTRA.find((e) => e[0] === o.i)?.[3]; if (!['comprar', 'subasta'].includes(o.t) || o.prop || !t.cas.includes(c)) return; const pos = q.pos; q.pos = t.cas.indexOf(c); q.usa = 1; return () => { q.usa = 0; q.pos = pos; }; };
const cede = (N, i, tok, o) => { const l = N.pl.filter((q) => !q.out), q = N.pl[i]; if (!['tirar', 'caigo', 'aqui', 'cai', 'celda', 'poder'].includes(o.t) || (N.tiro?.p === q.id && !['tirar', 'celda'].includes(o.t)) || l.length < 2) return; for (const z of l) { if (ver(N, tok).toca === q.id && !ver(N, tok).espera) return; N.tiro = { p: z.id, n: N.tiro?.n || 0, d: 0, libre: 1 }; } };
export const mesa = (n = 3, exp = {}, t = T) => {
  let M = crear('ABCDE', t, exp); const toks = Object.keys(HEROES).slice(0, n).map((h, i) => unir(M, { h, n: 'J' + i, pin: '1111' }).tok);
  const S = { get M() { return M; }, op(i, o) { const N = structuredClone(M), q = N.pl[i]; N.hasta = 0; cede(N, i, toks[i], o); const suelta = pon(N, q, o), r = operar(N, toks[i], o, 'k' + k++); suelta?.(); M = N; return r; }, estricto(i, o) { const N = structuredClone(M); N.hasta = 0; const r = operar(N, toks[i], o, 'k' + k++); M = N; return r; }, crudo(i, o) { const N = structuredClone(M); N.hasta = 0; cede(N, i, toks[i], o); const r = operar(N, toks[i], o, 'k' + k++); M = N; return r; }, anda(i, n) { M.pl[i].usa = 1; anda(M, M.pl[i], n); }, ver: (i) => ver(M, toks[i]), p: (i) => M.pl[i], no(i, o, re) { assert.throws(() => S.op(i, o), re); } };
  return S;
};
