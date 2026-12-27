// Empresas, tarjeta de crédito, Guardadito, tanda y barrios. Las herramientas del banco llegan prestadas.
// Las cantidades se guardan en dinero común, como en el Cochinito. Todo se cobra y se paga al terminar el mes de la mesa.
import { randomInt } from 'node:crypto';
import { FISICAS, PODERES } from '../public/poderes.mjs';
import * as X from '../public/negocios.mjs';

const { GIROS, MARCAS, BARRIO, ARREGLO } = X;
const QUIETO = { real: 1, callado: 1, seco: 1 };
const suma = (s) => Object.values(s).reduce((a, x) => a + x, 0);

export const motorNegocios = ({ no, txt, mov, vivos, jug, aviso, cantidad, tab, valor, remate, rematables, nota, u, partes, quita, enReto, mejorDe, dinero, Falla, frenado }) => {
  const prendido = (M, k) => M.neg?.on[k] || no('Eso no está prendido en esta mesa'), P = (M) => vivos(M).length;
  const calla = (M, g) => { const l = M.tmp?.mvs; if (M.tmp) M.tmp.mvs = []; g(); if (M.tmp) M.tmp.mvs = l || []; };
  const pe = (M, c) => (M.uni ? Math.round(c / 100) * 100 : c);
  const pasa = (M, a, b, c, por, x = {}) => { c = Math.round(c); if (c > 0) calla(M, () => mov(M, a, b, c, por, { ...QUIETO, ...x })); return Math.max(0, c); };
  // Avisos que solo ve su dueño: lo que debe cada quien no se le cuenta a la mesa.
  const dile = (M, p, m, c = 0, mal = 0) => { p.ne.av.unshift({ id: M.seq++, m, c, mal }); p.ne.av.length = Math.min(p.ne.av.length, 8); };
  const buro = (p, x) => { p.ne.s = Math.max(0, Math.min(100, p.ne.s + x)); };
  // Cada cosa que haces con la tarjeta queda anotada: qué fue, cuánto, y cómo quedó tu calificación.
  const hist = (M, p, k, c = 0, d = 0, q = '') => { const l = (p.ne.hs ??= []); l.unshift({ id: M.seq++, k, c, d, q, s: p.ne.s, m: M.neg.n }); l.length = Math.min(l.length, 40); }, mueve = (M, p, x, k, c, q) => { const a = p.ne.s; buro(p, x); hist(M, p, k, c, p.ne.s - a, q); if (X.plasticoDe(a) !== X.plasticoDe(p.ne.s)) { const n = sacaT(M, p); dile(M, p, `${p.ne.s > a ? 'Subiste' : 'Bajaste'} de nivel. Te tocó la tarjeta ${n}`, 0, p.ne.s < a ? 1 : 0); } };
  // La tarjeta que le toca a cada quien sale al azar entre las de su nivel. Primero las que nadie trae.
  const sacaT = (M, p) => { const l = X.bancosDe(X.plasticoDe(p.ne.s)[0]), t = M.pl.filter((q) => q !== p).map((q) => q.ne?.tj), z = l.filter((k) => !t.includes(k)), y = z.length ? z : l; p.ne.tj = y[randomInt(y.length)]; return X.BANCOS[p.ne.tj][0]; };
  const debe = (p) => (p.ne ? p.ne.d + p.ne.t.reduce((a, t) => a + t.c, 0) : 0);
  const anotaDeuda = (p) => { const s = nota(p); s.deu = Math.max(s.deu || 0, debe(p)); };
  const cabe = (M, p) => Math.max(0, X.limite(M.inicio, p.ne.s) - debe(p));

  // --- Empresas. Vale lo que tiene en caja, sus propiedades y su fama. La fama sube y baja al azar: en promedio no regala nada.
  const emp = (M, id) => M.neg.e.find((e) => e.id === id) || no('Esa empresa ya no existe'), sana1 = (e) => (e.q ? no(`${e.n} se quedó sin dinero y está en quiebra`) : e);
  const suyas = (M, e) => M.props.filter((q) => q.e === e.id), casas = (M, e) => suyas(M, e).reduce((a, q) => a + valor(M, q), 0);
  const capital = (e) => e.g.reduce((a, [, k]) => a + k, 0), fama = (e) => Math.round((capital(e) * (e.x - 1)) / 2);
  const vale = (M, e) => { const c = casas(M, e); return e.q ? Math.max(0, c + e.b) : Math.max(Math.round(capital(e) / 50), c + e.b + fama(e)); };
  const banco = (e) => 100 - suma(e.s), hay = (e, p) => banco(e) + Object.entries(e.v).reduce((a, [id, x]) => a + (id === p?.id ? 0 : x), 0);
  const pct = (x) => (Number.isInteger(x) && x > 0 && x <= 100 ? x : no('Elige cuántas partes'));
  const cierraE = (M, e, por) => { for (const q of suyas(M, e)) quita(M, q); M.neg.e = M.neg.e.filter((x) => x !== e); M.neg.of = M.neg.of.filter((o) => o.e !== e.id && o.con !== e.id); if (por) aviso(M, por, { k: 'crisis' }); };
  // Las propiedades de la empresa son de sus socios, según sus partes. Lo que nadie tiene es del banco.
  const acomoda = (M, e) => {
    for (const k of Object.keys(e.s)) if (!e.s[k]) delete e.s[k]; for (const k of Object.keys(e.v)) { e.v[k] = Math.min(e.v[k], e.s[k] || 0); if (!e.v[k]) delete e.v[k]; }
    if (Object.values(e.s).some((x) => !Number.isInteger(x) || x < 0) || suma(e.s) > 100) throw Error('Las partes no suman bien en ' + e.id);
    const l = Object.entries(e.s).sort((a, b) => b[1] - a[1]); if (!l.length) return cierraE(M, e, `${e.n} se quedó sin socios y cerró`);
    const antes = e.o; if (l[0][1] > 50 || !e.s[antes]) e.o = l[0][0]; M.neg.of = M.neg.of.filter((o) => o.k !== 'c' || o.e !== e.id || (e.s[o.a] || 0) >= o.pct);
    for (const q of suyas(M, e)) {
      if (l[0][1] === 100) delete q.s; else q.s = { ...e.s }; q.o = e.o; delete q.v; const s = partes(q);
      for (const r of M.req) if (r.prop === q.id && !r.venta) { const d = Object.entries(s).filter(([id]) => id !== r.a).sort((a, b) => b[1] - a[1])[0]; if (d) r.de = d[0]; else r.nadie = 1; if (q.s) r.mio = s[r.a] || 0; else delete r.mio; }
    }
    M.req = M.req.filter((r) => !r.nadie);
    if (e.o !== antes) { M.neg.of = M.neg.of.filter((o) => o.k !== 'j' || (o.e !== e.id && o.con !== e.id)); aviso(M, `${jug(M, e.o).n} ahora manda en ${e.n}`, { k: 'compra', de: e.o, emp: e.id }); }
  };
  const manda = (M, p, id) => { const e = sana1(emp(M, id)); return e.o === p.id ? e : no(`En ${e.n} manda ${jug(M, e.o).n}`); };
  const libreH = (M, h) => FISICAS.includes(h) && !M.pl.some((q) => q.h === h) && !M.neg.e.some((e) => e.h?.[0] === h);
  // Cada quien recibe según sus partes. Lo del banco se queda en el banco.
  const reparte = (M, e, c, por) => { for (const [id, x] of Object.entries(e.s)) pasa(M, null, jug(M, id), Math.floor((c * x) / 100), por); };
  const quiebraE = (M, e) => { e.q = 1; e.v = {}; M.neg.of = M.neg.of.filter((o) => o.e !== e.id && o.con !== e.id); aviso(M, `${e.n} se quedó sin dinero y quebró. ${suyas(M, e).length ? 'Se subastan sus propiedades' : 'No tenía propiedades que vender'}`, { k: 'crisis', de: e.o, emp: e.id }); };
  // Una subasta a la vez. Al terminar se paga lo que debe y lo que sobra es de los socios.
  const liquida = (M) => {
    for (const e of [...M.neg.e]) {
      if (!e.q) continue; const q = suyas(M, e)[0];
      if (q) { if (M.sub || enReto(M)) return; const v = valor(M, q); M.sub = remate(M, tab(M, q.b), q, { prop: q.id, mort: q.mort || 0, emp: e.id, min: Math.max(M.uni ? 100 : 1, pe(M, Math.round(v * 0.3))), fin: Date.now() + 30000 }); aviso(M, `${e.n} subasta ${q.n}`, { k: 'subasta' }); return; }
      const c = Math.max(0, e.b); reparte(M, e, c, 'Lo que sobró de ' + e.n); cierraE(M, e); aviso(M, c ? `${e.n} cerró. Sus socios se reparten {$}` : `${e.n} cerró y no sobró nada`, c ? { c } : undefined);
    }
  };
  const mesE = (M, e, ct) => {
    const n = P(M); let g = 0; for (const [k, K] of e.g) { const [, , fijo, por, q] = GIROS[k]; g += (K * Math.min(X.TOPEMES, fijo + (q === 'azar' ? randomInt(2) * por : q ? (por * (ct[q] || 0)) / n : 0))) / 100; }
    const K = capital(e), t = randomInt(10), s = t === 0 ? -1 : t === 1 ? 1 : 0; g += ((s * X.SUSTO - X.GASTO) * K) / 100;
    if (e.h) { const [h] = e.h, a = X.HACE[h], j = jug(M, e.o), U = (x) => u(M, j, x); g += a === 'fija' ? U(17) : a === 'suerte' ? U(5) * (randomInt(6) + 1) : a === 'dobles' ? (U(25) * (ct.dob || 0)) / n : U(10); if (--e.h[1] < 1) { e.h = null; aviso(M, `${PODERES[h].n} ya no trabaja en ${e.n}`); } }
    g = Math.round(g); e.b += g; e.ga = g; e.gs = s; if (e.b < 0) return quiebraE(M, e);
    if (e.r && g > 0) { e.b -= g; reparte(M, e, g, 'Ganancia de ' + e.n); }
  };
  const empresa = {
    abre(M, p, o) {
      const m = typeof o.m === 'string' && Object.hasOwn(MARCAS, o.m) ? MARCAS[o.m] : no('Elige una empresa'); if (M.neg.e.some((e) => e.m.includes(o.m))) no(`${m[0]} ya la abrió alguien`); if (M.neg.e.some((e) => e.f === p.id)) no('Ya abriste una empresa'); if (!X.CAPITAL.includes(o.c)) no('Elige cuánto dinero le metes');
      const c = Math.round((M.inicio * o.c) / 100); if (c > p.bal) no('No te alcanza'); const n = txt(o.n || m[0], 22, 'el nombre'); if (M.neg.e.some((e) => e.n.toLowerCase() === n.toLowerCase())) no('Ya hay una empresa con ese nombre');
      pasa(M, p, null, c, 'Abrir ' + n, { de: o.con }); const f = M.tx[0].f, e = { id: 'e' + M.seq++, n, m: [o.m], g: [[m[1], c]], f: p.id, o: p.id, s: { [p.id]: 100 }, v: {}, b: c, x: 1, h: null, r: 0, ga: 0, hi: [c], q: 0 }; M.neg.e.push(e);
      aviso(M, `${p.n} abrió su empresa: ${n}`, { k: 'compra', de: p.id, emp: e.id }); return { folio: f };
    },
    ofrece(M, p, o) { const e = sana1(emp(M, o.id)), t = e.s[p.id] || no('No tienes partes de esa empresa'); if (!o.pct) { delete e.v[p.id]; return; } if (pct(o.pct) > t) no('No tienes tantas partes'); e.v[p.id] = o.pct; aviso(M, `${p.n} vende ${o.pct} % de ${e.n} por {$}`, { k: 'subasta', c: Math.ceil((vale(M, e) * o.pct) / 100), de: p.id, emp: e.id }); },
    // Primero salen las del banco y luego las que otros pusieron en venta. Gana quien llega primero.
    compra(M, p, o) {
      const e = sana1(emp(M, o.id)), k = pct(o.pct), h = hay(e, p); if (!h) no('Te ganaron: ya no hay partes en venta'); if (k > h) no(`Te ganaron: ya solo queda ${h} %`); const v = vale(M, e), c = Math.max(M.uni ? 100 : 1, pe(M, Math.ceil((v * k) / 100))); if (o.v && Math.abs(v / o.v - 1) > 0.1) no('El precio acaba de cambiar mucho. Revísalo y vuelve a tocar'); if (c > p.bal) no('No te alcanza');
      let f = k, r = c; const l = []; if (banco(e)) { const x = Math.min(f, banco(e)); l.push([null, x]); f -= x; } for (const [id, x] of Object.entries(e.v)) if (f && id !== p.id) { const y = Math.min(f, x); l.push([id, y]); f -= y; }
      l.forEach(([id, x], i) => { const z = i === l.length - 1 ? r : pe(M, Math.floor((c * x) / k)); r -= z; pasa(M, p, id && jug(M, id), z, `Compra de ${x} % de ${e.n}`, { de: o.con }); if (id) { e.s[id] -= x; e.v[id] -= x; } });
      const folio = M.tx[0].f; e.s[p.id] = (e.s[p.id] || 0) + k; aviso(M, `${p.n} compró ${k} % de ${e.n} por {$}`, { k: 'compra', c, de: p.id, emp: e.id }); acomoda(M, e); return { folio };
    },
    vende(M, p, o) {
      const e = sana1(emp(M, o.id)), k = pct(o.pct); if (k > (e.s[p.id] || 0)) no('No tienes tantas partes'); const v = vale(M, e); if (o.v && Math.abs(v / o.v - 1) > 0.1) no('El precio acaba de cambiar mucho. Revísalo y vuelve a tocar');
      const c = M.uni ? Math.floor((v * k * (100 - X.CASABOLSA)) / 1000000) * 100 : Math.floor((v * k * (100 - X.CASABOLSA)) / 10000); if (!(c > 0)) no('Vale muy poco'); pasa(M, null, p, c, `Venta de ${k} % de ${e.n}`); const folio = M.tx[0].f; e.s[p.id] -= k; aviso(M, `${p.n} le vendió al banco ${k} % de ${e.n}`, { de: p.id }); acomoda(M, e); return { folio };
    },
    // Ofrecerle a un socio más de lo que valen sus partes. El dinero se mueve hasta que acepta.
    propone(M, p, o) {
      const e = sana1(emp(M, o.id)), q = jug(M, o.a), k = pct(o.pct); if (q === p) no('Elige a otro socio'); if (!X.MULT.includes(o.mul)) no('Elige cuánto ofreces'); if (k > (e.s[q.id] || 0)) no(`${q.n} no tiene tantas partes`); if (o.v && Math.abs(vale(M, e) / o.v - 1) > 0.1) no('El precio acaba de cambiar mucho. Revísalo y vuelve a tocar'); const c = Math.max(1, Math.ceil((vale(M, e) * k * o.mul) / 10000)); if (c > p.bal) no('No te alcanza');
      M.neg.of = M.neg.of.filter((x) => !(x.k === 'c' && x.e === e.id && x.de === p.id && x.a === q.id)); if (M.neg.of.filter((x) => x.de === p.id).length > 5) no('Tienes muchas propuestas pendientes'); M.neg.of.push({ id: 'n' + M.seq++, k: 'c', e: e.id, de: p.id, a: q.id, pct: k, mul: o.mul, c });
    },
    junta(M, p, o) { const e = manda(M, p, o.id), f = sana1(emp(M, o.otra)); if (e === f) no('Elige otra empresa'); if (f.o === p.id) return une(M, e, f); if (M.neg.of.some((x) => x.k === 'j' && x.e === e.id && x.con === f.id)) no('Ya se lo propusiste'); if (M.neg.of.filter((x) => x.de === p.id).length > 5) no('Tienes muchas propuestas pendientes'); M.neg.of.push({ id: 'n' + M.seq++, k: 'j', e: e.id, con: f.id, de: p.id, a: f.o }); },
    contesta(M, p, o) {
      const r = M.neg.of.find((x) => x.id === o.id) || no('Esa propuesta ya no existe'); if (r.a !== p.id && !(r.de === p.id && !o.ok)) no('Esa propuesta no es para ti'); M.neg.of = M.neg.of.filter((x) => x !== r); const de = jug(M, r.de); if (!o.ok) { if (r.a === p.id) dile(M, de, `${p.n} no aceptó tu propuesta`, 0, 1); return; }
      if (frenado(M, de)) no(`${de.n} está preso y no puede hacer negocios`); const e = sana1(emp(M, r.e)); if (r.k === 'j') { const f = sana1(emp(M, r.con)); if (e.o !== de.id || f.o !== p.id) no('Ya manda otra persona. Esta propuesta ya no sirve'); return une(M, e, f); }
      if ((e.s[p.id] || 0) < r.pct) no('Ya no tienes tantas partes'); if (r.c > de.bal) no(`A ${de.n} ya no le alcanza`); pasa(M, de, p, r.c, `Compra de ${r.pct} % de ${e.n}`); const folio = M.tx[0].f; e.s[p.id] -= r.pct; e.s[de.id] = (e.s[de.id] || 0) + r.pct; aviso(M, `${de.n} le compró a ${p.n} ${r.pct} % de ${e.n} por {$}`, { k: 'compra', c: r.c, de: de.id, emp: e.id }); acomoda(M, e); return { folio };
    },
    guarda(M, p, o) { manda(M, p, o.id).r = o.r ? 1 : 0; },
    heroe(M, p, o) { const e = manda(M, p, o.id); if (e.h) no(`${PODERES[e.h[0]].n} ya trabaja aquí`); if (!libreH(M, o.h)) no('Esa ficha ya está ocupada'); const c = Math.round(u(M, p, X.SUELDO)); if (c > e.b) no('A la empresa no le alcanza'); e.b -= c; e.h = [o.h, X.CONTRATO]; aviso(M, `${e.n} contrató a ${PODERES[o.h].n}`, { k: 'compra', de: p.id, emp: e.id }); },
    revisa(M, p, o) { const e = emp(M, o.id); if (e.s[p.id]) no('Eres socio: ya puedes ver sus cuentas'); if ((p.ne.re[e.id] || 0) > M.neg.n) no('Ya las revisaste este mes'); const c = Math.round(u(M, p, X.REVISAR)); if (c > p.bal) no('No te alcanza'); pasa(M, p, null, c, 'Revisar las cuentas de ' + e.n); p.ne.re[e.id] = M.neg.n + 1; },
  };
  // Dos empresas en una. Cada socio queda con lo que valían sus partes, redondeado a 1 %.
  const une = (M, e, f) => {
    const a = vale(M, e), b = vale(M, f), t = a + b, ids = [...new Set([...Object.keys(e.s), ...Object.keys(f.s)])], l = ids.map((id) => [id, (a * (e.s[id] || 0) + b * (f.s[id] || 0)) / t]), s = Object.fromEntries(l.map(([id, x]) => [id, Math.floor(x)]));
    let falta = Math.round(l.reduce((z, [, x]) => z + x, 0)) - suma(s); for (const [id] of [...l].sort((x, y) => (y[1] % 1) - (x[1] % 1))) if (falta > 0) { s[id]++; falta--; }
    const A = capital(e), B = capital(f), fa = fama(e) + fama(f); for (const q of suyas(M, f)) q.e = e.id; const n = `${e.n} y ${f.n}`; Object.assign(e, { s, v: {}, b: e.b + f.b, m: [...e.m, ...f.m], g: [...e.g, ...f.g], n: n.length > 30 ? e.n : n, h: e.h || f.h, ga: e.ga + f.ga }); e.x = Math.max(0, Math.min(3, 1 + (2 * fa) / (A + B)));
    M.neg.e = M.neg.e.filter((x) => x !== f); M.neg.of = M.neg.of.filter((o) => ![o.e, o.con].some((x) => x === e.id || x === f.id)); aviso(M, `${f.n} y ${e.m.length > 2 ? 'otra empresa' : MARCAS[e.m[0]][0]} se juntaron: ahora son ${e.n}`, { k: 'compra', de: e.o, emp: e.id }); acomoda(M, e);
  };

  // Cada propiedad cuenta una sola vez: comprarla y venderla no mueve nada.
  const unica = (M, k) => { const y = (M.ya6 ??= {}); return y[k] ? 0 : (y[k] = 1); };
  // --- Barrios
  const grupos = (t) => [...new Set(t.cat.filter((q) => 'cdn'.includes(q.k)).map((q) => q.col))];
  const barrio = (M, b, col) => M.neg?.on.bar && M.neg.ba[b]?.[col], xDe = (M, b, col, k) => { const z = 'cdn'.includes(k || '-') && barrio(M, b, col); return z ? z.x + z.a * ARREGLO.sube : 1; };
  const nace = (M) => { if (M.neg.on.bar) for (const t of M.tab) { const o = (M.neg.ba[t.id] ??= {}); for (const c of grupos(t)) o[c] ??= { x: 1, a: 0, h: [1] }; } };
  const pulsoB = (M) => { nace(M); for (const o of Object.values(M.neg.ba)) for (const z of Object.values(o)) { const moda = randomInt(1000) < BARRIO.moda * 1000, d = moda ? BARRIO.brinco * 4 : BARRIO.paso * 4, y = (z.x - BARRIO.piso) * (BARRIO.techo - z.x); z.x = Math.round((z.x + (randomInt(2) ? 1 : -1) * d * y * (moda ? 1 : 0.4 + randomInt(121) / 100)) * 1e4) / 1e4; z.x = Math.max(BARRIO.piso, Math.min(BARRIO.techo, z.x)); z.h.push(Math.round((z.x + z.a * ARREGLO.sube) * 100) / 100); if (z.h.length > 24) z.h.shift(); } };
  const delB = (M, b, col) => M.props.filter((q) => q.b === b && q.col === col && 'cdn'.includes(q.k || '-') && typeof q.i === 'number'), cuotasB = (M, b, col) => { const r = {}; for (const q of delB(M, b, col)) for (const [id, x] of Object.entries(partes(q))) r[id] = (r[id] || 0) + (valor(M, { ...q, h: 0, mort: 0 }) * x * ARREGLO.cuesta) / 10000 / Math.min(1, xDe(M, b, col, q.k)); return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, M.uni ? Math.max(100, pe(M, v)) : Math.max(1, Math.round(v))])); };
  const hazB = (M) => { const o = M.neg.ob, l = Object.entries(o.c); for (const [id, c] of l) if (jug(M, id).bal < c) { M.neg.ob = null; aviso(M, `A ${jug(M, id).n} no le alcanza: no se arregló el barrio`); return; } M.neg.ob = null; for (const [id, c] of l) pasa(M, jug(M, id), null, c, 'Arreglar el barrio'); barrio(M, o.b, o.col).a++; aviso(M, `Arreglaron un barrio de ${tab(M, o.b).n}. Todo ese color ahora vale más`, { k: 'compra', de: o.de }); };

  const ops = {
    // El administrador prende un grupo a media partida. Quien quiera lo usa.
    negocio(M, p, o) { if (M.pl[0] !== p) no('Solo el administrador puede prenderlo'); const g = X.GRUPOS.find((x) => x[0] === o.k) || no('Eso no existe'); if (M.neg.on[g[0]]) no('Ya está prendido'); M.neg.on[g[0]] = 1; nace(M); aviso(M, `Ya se puede usar: ${g[1]}`, { k: 'turno', de: p.id }); },
    empresa(M, p, o) { prendido(M, 'emp'); if (!Object.hasOwn(empresa, o.q)) no('Acción desconocida'); return empresa[o.q](M, p, o); },
    tarjeton(M, p, o) {
      const n = p.ne; if (o.q === 'solo') { n.au = o.v ? 1 : 0; return; }
      if (o.q === 'paga') { const c = o.todo ? debe(p) : n.dv; if (!(c > 0)) no('No tienes nada que pagar'); if (c > p.bal) no('No te alcanza'); pasa(M, p, null, c, 'Pago de tu tarjeta', { de: o.con }); if (o.todo) { n.d = 0; n.t = []; } else n.d -= c; n.pg += c; n.dv = 0; hist(M, p, 'pago', c); return { folio: M.tx[0].f }; } no('Acción desconocida');
    },
    guardadito(M, p, o) {
      const n = p.ne; if (o.q === 'saca') { const g = n.gd.find((x) => x.id === o.id) || no('Ese dinero ya no está guardado'); n.gd = n.gd.filter((x) => x !== g); pasa(M, null, p, g.c, 'Guardadito, antes de tiempo', { d: g.de }); return { folio: M.tx[0].f }; }
      prendido(M, 'aho'); if (!Number.isInteger(o.n) || !Object.hasOwn(X.GUARDA, o.n)) no('Elige cuántos meses'); const c = cantidad(M, p, o.x, o.con), van = n.gd.reduce((a, g) => a + g.c, 0), cb = Math.round((M.inicio * X.TOPEGUARDA) / 100); if (c > p.bal) no('No te alcanza'); if (van + c > cb) no(`Por meses caben ${dinero(tab(M, p.tab), cb)}. Te quedan ${dinero(tab(M, p.tab), Math.max(0, cb - van))}`);
      pasa(M, p, null, c, 'A tu Guardadito', { de: o.con }); n.gd.push({ id: 'g' + M.seq++, c, n: o.n, g: X.GUARDA[o.n], de: M.tx[0].uso }); return { folio: M.tx[0].f };
    },
    tanda(M, p, o) {
      prendido(M, 'aho'); const N = M.neg, t = N.td;
      if (o.q === 'abre') { if (t) no('Ya hay una tanda'); if (!X.CUOTAS.includes(o.c)) no('Elige cuánto pone cada quien'); if (P(M) < 2) no('Falta gente para la tanda'); N.td = { id: 'z' + M.seq++, de: p.id, c: Math.round((M.inicio * o.c) / 100), l: [p.id], va: 0, i: 0, pu: {}, re: {}, v: null }; return aviso(M, `${p.n} arma una tanda. Cada quien pone {$} al mes`, { k: 'auge', c: N.td.c, de: p.id }); }
      if (!t) no('No hay tanda');
      if (o.q === 'entra') { if (t.va) no('La tanda ya empezó'); if (t.l.includes(p.id)) no('Ya estás en la tanda'); t.l.push(p.id); return aviso(M, `${p.n} entró a la tanda`); }
      if (o.q === 'sale') { if (t.va) no('La tanda ya empezó: hay que terminarla'); if (!t.l.includes(p.id)) no('No estás en la tanda'); if (t.de === p.id) N.td = null; else t.l = t.l.filter((x) => x !== p.id); return aviso(M, t.de === p.id ? `${p.n} canceló la tanda` : `${p.n} se salió de la tanda`); }
      if (o.q === 'empieza') { if (t.va) no('La tanda ya empezó'); if (t.de !== p.id) no(`La empieza ${jug(M, t.de).n}`); if (t.l.length < 2) no('Falta gente para la tanda'); for (let i = t.l.length - 1; i > 0; i--) { const j = randomInt(i + 1); [t.l[i], t.l[j]] = [t.l[j], t.l[i]]; } t.va = 1; return aviso(M, `Empezó la tanda. Orden al azar: ${t.l.map((id, i) => `${i + 1}. ${jug(M, id).n}`).join(', ')}`, { k: 'auge', de: p.id }); }
      const mi = t.l.indexOf(p.id); if (!t.va || mi < 0) no('No estás en la tanda');
      if (o.q === 'vende') { if (!o.x) { if (t.v?.de === p.id) t.v = null; return; } if (mi < t.i) no('Tu lugar ya pasó'); const c = cantidad(M, p, o.x, o.con); if (c > t.c * t.l.length) no('Pides más de lo que da la tanda'); if (t.v && t.v.de !== p.id) no('Alguien ya está vendiendo su lugar'); t.v = { de: p.id, c }; return aviso(M, `${p.n} vende su lugar ${mi + 1} en la tanda por {$}`, { k: 'subasta', c, de: p.id }); }
      if (o.q === 'compra') { const v = t.v || no('Te ganaron: ya no se vende'), q = jug(M, v.de), su = t.l.indexOf(q.id); if (q === p) no('Es tu lugar'); if (mi < t.i) no('Tu lugar ya pasó: no tienes con qué cambiar'); if (v.c > p.bal) no('No te alcanza'); pasa(M, p, q, v.c, 'Lugar en la tanda', { de: o.con }); [t.l[mi], t.l[su]] = [t.l[su], t.l[mi]]; t.v = null; aviso(M, `${p.n} le compró a ${q.n} su lugar en la tanda por {$}`, { k: 'pago', c: v.c, de: p.id }); return { folio: M.tx[0].f }; }
      no('Acción desconocida');
    },
    // Los dueños de un color lo arreglan entre todos. Si uno no quiere, no se hace.
    barrio(M, p, o) {
      prendido(M, 'bar'); const N = M.neg;
      if (o.q === 'arregla') { if (N.ob) no('Ya hay un arreglo pendiente'); const z = barrio(M, tab(M, o.b).id, o.col) || no('Ese barrio no existe'), c = cuotasB(M, o.b, o.col); if (!c[p.id]) no('No tienes nada en ese barrio'); if (z.a >= ARREGLO.veces) no('Ese barrio ya está muy bonito'); if (c[p.id] > p.bal) no('No te alcanza'); N.ob = { b: o.b, col: o.col, de: p.id, c, ok: [p.id], n: N.n }; if (Object.keys(c).length < 2) return hazB(M); return aviso(M, `${p.n} quiere arreglar un barrio de ${tab(M, o.b).n}. Falta que acepten los demás dueños`, { k: 'subasta', de: p.id }); }
      const b = N.ob || no('Ese arreglo ya no existe'); if (!b.c[p.id]) no('No tienes nada en ese barrio'); if (o.q === 'no') { N.ob = null; return aviso(M, `${p.n} no quiso arreglar el barrio`); }
      if (o.q === 'si') { if (b.ok.includes(p.id)) no('Ya aceptaste'); if (b.c[p.id] > p.bal) no('No te alcanza'); b.ok.push(p.id); if (Object.keys(b.c).every((id) => b.ok.includes(id))) hazB(M); return; } no('Acción desconocida');
    },
  };

  // --- Fin de mes
  const mesP = (M, p) => {
    const n = p.ne; for (const g of [...n.gd]) if (--g.n < 1) { n.gd = n.gd.filter((x) => x !== g); const c = Math.round((g.c * (100 + g.g)) / 100); pasa(M, null, p, c, 'Tu Guardadito ya creció', { d: g.de.map(([k, q]) => [k, Math.floor((q * c) / g.c)]).filter(([k]) => M.tab.some((t) => t.id === k)) }); dile(M, p, 'Tu Guardadito regresó con ganancia: {$}', c); }
  };
  const mesC = (M, p) => {
    const n = p.ne; if (n.dv > 0 && n.au && p.bal >= n.dv) { const c = n.dv; pasa(M, p, null, c, 'Pago de tu tarjeta'); n.d -= c; n.pg += c; n.dv = 0; hist(M, p, 'pago', c); dile(M, p, 'Se pagó tu tarjeta: {$}', c); }
    if (n.dv > 0) { const r = Math.max(1, Math.round((n.dv * X.RECARGO) / 100)); n.d += r; n.at++; n.pg = 0; mueve(M, p, -X.TARDE, 'tarde', r); dile(M, p, 'No pagaste a tiempo. Tu deuda creció {$}', r, 1); if (n.at >= X.AGUANTA) cobrador(M, p); }
    else { n.at = 0; if (n.pg >= M.inicio / 100) { const antes = X.plasticoDe(n.s)[1]; mueve(M, p, X.PUNTUAL, 'bien'); nota(p).pun = (nota(p).pun || 0) + 1; const y = X.plasticoDe(n.s)[1]; if (y !== antes) aviso(M, `${p.n} ya tiene la tarjeta ${X.BANCOS[n.tj][0]}`, { k: 'auge', de: p.id }); } n.pg = 0; }
    const cb = Math.floor((Math.min(n.ga, X.limite(M.inicio, n.s)) * X.plasticoDe(n.s)[3]) / 100); if (cb > 0 && !n.at) { pasa(M, null, p, cb, 'Tu tarjeta te regresa un poquito'); dile(M, p, 'Tu tarjeta te regresó {$}', cb); } n.ga = 0;
    for (const t of [...n.t]) { const m = t.n < 2 ? t.c : Math.min(t.c, t.m); t.c -= m; t.n--; n.d += m; if (t.c < 1) n.t = n.t.filter((x) => x !== t); }
    n.dv = n.d; anotaDeuda(p);
  };
  // Si tiene el dinero, se lo lleva. Si no, subasta una propiedad y con eso se paga.
  const abona = (M, p, c, por) => { const z = Math.min(c, p.ne.d, Math.max(0, p.bal)); if (z > 0) { pasa(M, p, null, z, por); p.ne.d -= z; p.ne.dv = Math.max(0, p.ne.dv - z); hist(M, p, 'cobrador', z); } return z; };
  const cobrador = (M, p) => {
    if (p.bal >= p.ne.dv) { const c = abona(M, p, p.ne.dv, 'El cobrador'); dile(M, p, 'Vino el cobrador y se llevó {$}', c, 1); return aviso(M, `El cobrador visitó a ${p.n}`); }
    const l = rematables(M, p).filter((q) => !q.s && !q.h).sort((a, b) => valor(M, a) - valor(M, b)), q = l.find((x) => valor(M, x) >= p.ne.dv) || l.at(-1);
    if (q && M.sub) return; if (!q) { const c = abona(M, p, Math.floor(Math.max(0, p.bal) / 2), 'El cobrador'); if (c) dile(M, p, 'Vino el cobrador y se llevó {$}', c, 1); return; }
    M.tratos = M.tratos.filter((z) => !z.doy.concat(z.pido).includes(q.id)); M.sub = remate(M, tab(M, q.b), q, { prop: q.id, mort: q.mort || 0, de: p.id, cob: 1, min: Math.max(M.uni ? 100 : 1, pe(M, Math.round(valor(M, q) * 0.4))), fin: Date.now() + 30000 }); aviso(M, `El cobrador pone en subasta ${q.n}, de ${p.n}`, { k: 'crisis', de: p.id });
  };
  const mesT = (M) => {
    const t = M.neg.td; if (!t?.va) return; const g = jug(M, t.l[t.i]); let c = 0;
    for (const id of t.l) { const p = jug(M, id); t.pu[id] = (t.pu[id] || 0) + t.c; c += t.c; if (p === g) continue; if (p.bal >= t.c) { pasa(M, p, g, t.c, 'Tanda'); continue; }
      pasa(M, null, g, t.c, 'Tanda'); const d = Math.round((t.c * (100 + X.RECARGO)) / 100); p.ne.d += d; p.ne.dv += d; mueve(M, p, -X.TARDE, 'tanda', d); anotaDeuda(p); dile(M, p, 'No te alcanzó para la tanda. El banco puso tu parte y ahora le debes {$}', d, 1); aviso(M, `${p.n} no puso su parte de la tanda. La paga después`); }
    t.re[g.id] = c; t.i++; t.v = t.v && t.l.indexOf(t.v.de) < t.i ? null : t.v; aviso(M, `Le tocó la tanda a ${g.n}: se lleva {$}`, { k: 'auge', c, de: g.id }); if (t.i >= t.l.length) { M.neg.td = null; aviso(M, 'Se terminó la tanda'); }
  };
  const tandaDe = (M, p) => { const t = M.neg?.td; return t?.va ? (t.pu[p.id] || 0) - (t.re[p.id] || 0) : 0; };
  const accs = (M, p) => (M.neg?.e || []).reduce((a, e) => a + (e.s[p.id] ? Math.floor(((vale(M, e) - casas(M, e)) * e.s[p.id]) / 100) : 0), 0);

  const suyo = (M, p) => accs(M, p) + (p.ne?.gd || []).reduce((a, g) => a + g.c, 0) + Math.max(0, tandaDe(M, p)), adeuda = (M, p) => debe(p) + Math.max(0, -tandaDe(M, p));
  return {
    ops, xDe, vale, debe, acomoda,
    sana(M) { M.neg ??= { on: {} }; const N = M.neg; N.e ??= []; N.of ??= []; N.td ??= null; N.ba ??= {}; N.ob ??= null; N.ct ??= {}; N.k ??= 0; N.n ??= 1; N.vz ??= {}; for (const p of M.pl) p.ne ??= { s: X.BURO, d: 0, dv: 0, t: [], at: 0, ga: 0, pg: 0, au: 1, gd: [], av: [], re: {} }; M.pl.forEach((p, i) => { if (!X.BANCOS[p.ne.tj]) { const l = X.bancosDe(X.plasticoDe(p.ne.s)[0]); p.ne.tj = l[(i + M.code.charCodeAt(0)) % l.length]; } }); },
    prende(M, on) { for (const [k] of X.GRUPOS) if (on?.[k]) M.neg.on[k] = 1; nace(M); }, nace,
    // Lo que suma y lo que resta en la fortuna de alguien.
    suyo, adeuda, unica,
    // Un pulso: la fama de cada empresa y, cada tres, los barrios. Suben y bajan parejo: en promedio nadie gana por esperar.
    pulso(M) { const N = M.neg; if (!N) return; for (const e of N.e) if (!e.q) { const y = (e.x * (3 - e.x)) / 2; e.x = Math.max(0, Math.min(3, Math.round((e.x + (randomInt(2) ? 1 : -1) * 0.05 * y * (0.4 + randomInt(121) / 100)) * 1e4) / 1e4)); e.hi.push(vale(M, e)); if (e.hi.length > 40) e.hi.shift(); } if (N.on.bar && !M.sub && (M.rel?.n || 0) % BARRIO.cada === 0) { if (M.uni) N.bp = 1; else pulsoB(M); } },
    // Con un solo dinero, los precios de los colores cambian entre turno y turno: durante un turno todos ven lo mismo.
    barrios(M) { const N = M.neg; if (N?.bp && !M.sub) { N.bp = 0; if (N.on.bar) pulsoB(M); } },
    // La compra se prueba en una copia con el dinero prestado: así se sabe cuánto cuesta antes de prestarlo.
    financia(M, p, o, juega) {
      if (p.bal < 0) no('Debes dinero. Primero paga tu deuda'); if (!o.emp && o.t === 'entrarle') { const w = M.props.find((x) => x.id === o.id); if (w && !(o.pct <= 100 - suma(partes(w)))) no('Con la tarjeta solo compras las partes que vende el banco'); }
      const e = o.emp ? manda(M, p, o.emp) : null; if (e) { prendido(M, 'emp'); if (o.t !== 'comprar' || typeof o.i !== 'number' || o.pct !== undefined || o.secreto) no('La empresa solo compra propiedades completas'); } else { prendido(M, 'cre'); if (!['comprar', 'entrarle', 'casa', 'casas', 'joya'].includes(o.t) || o.vende) no('Eso no se paga con tarjeta'); if (!X.PLAZO.includes(o.tc)) no('Elige en cuántos pagos'); if (p.ne.at) no('Debes pagos atrasados: paga y tu tarjeta vuelve a servir'); }
      const barato = e?.h && X.HACE[e.h[0]] === 'barato' ? 0.8 : 1, L = e ? Math.floor(e.b / barato) : cabe(M, p), corto = e ? 'A la empresa no le alcanza' : 'Tu tarjeta no alcanza para eso'; if (!(L > 0)) no(corto);
      const N = structuredClone(M), q = N.pl.find((x) => x.id === p.id); q.bal = L; q.div = { [q.tab]: L }; delete q.fa; N.tmp.con = q.tab; N.tmp.yo = q.id; try { juega(N, q); } catch (x) { if (x instanceof Falla && /alcanza|faltan/i.test(x.message)) no(corto); throw x; }
      const c = L - q.bal; if (!(c > 0)) no('Te sale gratis: no hace falta pagar'); if (!e && o.tc > 1 && c < M.inicio / 50) no('Es muy poquito para pagarlo en meses');
      pasa(M, null, p, c, e ? 'Dinero de ' + e.n : 'Tarjeta de crédito', { a: p.tab }); M.tmp.con = p.tab; M.tmp.yo = p.id; M.tmp.tj = e ? { e: e.n } : { b: p.ne.tj, m: o.tc };
      return () => { if (e) { e.b -= Math.ceil(c * barato); const w = M.props.find((x) => x.b === p.tab && x.i === o.i); w.e = e.id; acomoda(M, e); aviso(M, `${w.n} ahora es de ${e.n}`, { de: p.id }); return; } const n = p.ne; n.ga += c; if (o.tc > 1) n.t.push({ c, n: o.tc, m: Math.ceil(c / o.tc) }); else n.d += c; anotaDeuda(p); const w = o.t === 'comprar' ? M.props.find((x) => x.b === p.tab && x.i === o.i) : o.id && M.props.find((x) => x.id === o.id); hist(M, p, 'compra', c, 0, [o.t === 'joya' ? 'un tesoro' : o.t === 'entrarle' ? `una parte de ${w?.n || 'una propiedad'}` : o.t === 'comprar' ? w?.n || 'una propiedad' : w ? `casas en ${w.n}` : 'casas', o.tc, n.tj]); };
    },
    // Construir e hipotecar lo de la empresa se paga de su caja.
    caja(M, q, c) { const e = emp(M, q.e); if (c < 0 && e.b < -c) no(`A ${e.n} no le alcanza`); e.b += c; },
    // De las rentas de quien manda, sus socios reciben una parte.
    regalia(M, p, c) { for (const e of M.neg?.e || []) if (e.o === p.id && !e.q) for (const [id, x] of Object.entries(e.s)) { const z = Math.floor((c * X.REGALIA * x) / 10000); if (id !== p.id && z > 0 && p.bal >= z) { pasa(M, p, jug(M, id), z, 'Tu parte por ser socio de ' + e.n); aviso(M, `${jug(M, id).n} recibe {$} por ser socio de ${e.n}`, { c: z, de: id }); } } },
    // Terminó la subasta de algo de una empresa en quiebra.
    vendida(M, s, g) { const e = M.neg.e.find((x) => x.id === s.emp), q = M.props.find((x) => x.id === s.prop); if (!e || !q) return; if (!g || g.bal < s.c) { e.b += Math.round(valor(M, q) / 2); quita(M, q); return aviso(M, `Nadie quiso ${q.n}. El banco la compró a mitad de precio`, { k: 'subasta' }); } mov(M, g, null, s.c, 'Subasta de ' + s.n, { real: 1, seco: 1, de: s.ok?.[g.id] || mejorDe(M, g, s.c) }); e.b += s.c; q.pf = Math.min(1, s.c / Math.max(1, valor(M, q))); delete q.s; delete q.e; delete q.v; q.o = g.id; M.req = M.req.filter((r) => r.prop !== q.id); aviso(M, `${g.n} ganó la subasta de ${q.n} por {$}`, { k: 'compra', c: s.c, de: g.id }); },
    cobrado(M, p, c) { const z = abona(M, p, c, 'El cobrador'); if (!p.ne.dv) p.ne.at = 0; if (z) dile(M, p, 'Con la subasta se pagó {$} de tu deuda', z); },
    unio(M, p) { sacaT(M, p); for (const e of M.neg?.e || []) if (e.h?.[0] === p.h) e.h = null; },
    // Después de cada jugada: cuenta lo que mueve a las empresas y, cuando toca, cierra el mes.
    alJugar(M, tiros, op, yo) {
      const N = M.neg; if (M.fin) return fin(M); if (!Object.keys(N.on).length) return; nace(M);
      const x = M.tiro, nuevo = x && x.n !== tiros && !x.salto, una = (k) => { if (N.vz[k] === (x?.n || 0)) return; N.vz[k] = x?.n || 0; N.ct[k] = (N.ct[k] || 0) + 1; };
      if (op.t === 'salida') N.ct.sal = (N.ct.sal || 0) + 1; if (op.t === 'comprar' ? unica(M, `c${M.pl.find((z) => z.id === yo)?.tab}_${op.i ?? String(op.n).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '')}`) : op.t === 'joya' && !op.vende) una('com'); if ((['casa', 'casas'].includes(op.t) && !op.vende) || M.tmp?.obra) una('cas'); const d = M.tmp?.tira?.[1]; if (nuevo && (d ? Math.abs(d[0]) === Math.abs(d[1]) : op.t === 'listo' && op.d)) N.ct.dob = (N.ct.dob || 0) + 1;
      if (N.ob && (N.ob.n + 1 < N.n || Object.keys(N.ob.c).join() !== Object.keys(cuotasB(M, N.ob.b, N.ob.col)).join())) N.ob = null;
      if (nuevo && ++N.k >= X.MES * P(M)) { N.k = 0; N.n++; const ct = N.ct; N.ct = {}; for (const e of [...N.e]) if (!e.q) mesE(M, e, ct); for (const p of vivos(M)) mesP(M, p); for (const p of vivos(M)) mesC(M, p); mesT(M); N.mes = ct; }
      if (N.e.some((e) => e.q)) liquida(M);
    },
    quiebra(M, p, jefe) {
      const N = M.neg; if (!N) return; for (const g of p.ne.gd) pasa(M, null, p, g.c, 'Guardadito', { d: g.de }); p.ne.gd = []; if (N.td?.va && N.td.i > 0 && N.td.l.includes(p.id)) { cierraT(M); aviso(M, 'La tanda se cerró: cada quien recupera lo que puso de más'); } pasa(M, p, null, Math.min(adeuda(M, p), Math.max(0, p.bal)), 'Lo que debías'); N.of = N.of.filter((o) => o.de !== p.id && o.a !== p.id); if (N.ob?.c[p.id]) N.ob = null;
      const t = N.td; if (t?.l.includes(p.id)) { t.l = t.l.filter((x) => x !== p.id); if (t.v?.de === p.id) t.v = null; if (t.va ? t.l.length < 2 : t.de === p.id) N.td = null; }
      for (const e of [...N.e]) if (e.s[p.id]) { const x = e.s[p.id]; e.s[p.id] = 0; if (jefe && jefe.id !== p.id) e.s[jefe.id] = (e.s[jefe.id] || 0) + x; acomoda(M, e); } p.ne.d = p.ne.dv = 0; p.ne.t = [];
    },
    // Lo que ve cada quien. Las cuentas de una empresa solo las ven sus socios o quien pagó por revisarlas.
    ver(M, p) {
      const N = M.neg; return { on: N.on, n: N.n, falta: Math.max(1, X.MES * P(M) - N.k), suyo: suyo(M, p), adeuda: adeuda(M, p), cabe: cabe(M, p), lim: X.limite(M.inicio, p.ne.s), debe: debe(p), td: N.td, ob: N.ob, of: N.of.filter((o) => o.a === p.id || o.de === p.id), ba: Object.fromEntries(Object.entries(N.ba).map(([b, o]) => [b, Object.fromEntries(Object.entries(o).map(([c, z]) => [c, { x: xDe(M, b, Number(c), 'c'), a: z.a, h: z.h }]))])), cb: Object.fromEntries(Object.keys(N.on.bar ? N.ba : {}).map((b) => [b, Object.fromEntries(grupos(tab(M, b)).map((c) => [c, cuotasB(M, b, c)]).filter(([, r]) => r[p.id]).map(([c, r]) => [c, [r[p.id], Object.keys(r).length]]))])),
        e: N.e.map((e) => ({ id: e.id, n: e.n, m: e.m, g: e.g.map(([k]) => k), o: e.o, f: e.f, s: e.s, v: e.v, q: e.q, h: e.h && e.h[0], p: vale(M, e), hi: e.hi, hay: hay(e, p), pr: suyas(M, e).map((q) => q.n), r: e.r, ...(e.s[p.id] || (p.ne.re[e.id] || 0) > N.n ? { b: e.b, ga: e.ga, k: capital(e), hm: e.h && e.h[1] } : {}) })), libres: FISICAS.filter((h) => libreH(M, h)) };
    },
    vivo(M, p) { const v = this.ver(M, p); return { ba: v.ba, cb: v.cb, e: v.e, cabe: v.cabe, suyo: v.suyo, adeuda: v.adeuda }; },
  };
  // Se acabó la tanda antes de tiempo: quien puso de más lo recupera y quien ya cobró lo devuelve. Lo que no le alcance queda en su deuda.
  function cierraT(M) { const t = M.neg.td; if (!t) return; if (t.va) for (const p of vivos(M)) { const x = tandaDe(M, p); if (x > 0) pasa(M, null, p, x, 'Lo que pusiste en la tanda'); else if (x < 0) p.ne.d += -x - pasa(M, p, null, Math.min(-x, Math.max(0, p.bal)), 'Lo que faltó de la tanda'); } M.neg.td = null; }
  function fin(M) {
    const N = M.neg; if (N.fin) return; N.fin = 1; cierraT(M); N.ob = null; N.of = []; for (const p of vivos(M)) { for (const g of p.ne.gd) pasa(M, null, p, g.c, 'Tu Guardadito', { d: g.de }); p.ne.gd = []; const d = debe(p); if (d) { pasa(M, p, null, d, 'Lo que debías'); p.ne.d = p.ne.dv = 0; p.ne.t = []; } } for (const e of N.e) if (!e.q && vivos(M).some((p) => p.id === e.o)) { const s = nota(jug(M, e.o)); s.emp = Math.max(s.emp || 0, vale(M, e)); }
  }
};
