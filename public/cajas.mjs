// Reglas propias de cada caja que el banco hace cumplir. Las usan el servidor, la pantalla y los textos, así lo escrito es lo que pasa.
// Salen de los instructivos resumidos en instructivos.mjs. Lo que aquí no aparece usa la regla general. Montos en la moneda de la caja.
// sub: [oferta mínima, de cuánto en cuánto]. Si está, la propiedad que nadie compra sale a subasta sola.
// cel: cárcel. p = cuánto cuesta salir (0 = no se puede pagar), d = qué te saca (1 dobles, 6 un seis, 0 nada, 2 dobles solo en el primer intento),
//      t = turnos, n = qué pasa al acabarse ('paga' y avanzas, 'otra' pagas y vuelves a tirar, 'libre' sales gratis), m = lo que pagas en ese caso,
//      c = 1 si preso no cobras rentas, u = 1 si preso no pujas, s = 1 si al salir regresas a Salida sin cobrar.
// sitios: otros lugares donde te quedas. e = lo que pagas al entrar, b = 1 si ahí no puedes comprar, vender ni hipotecar.
// pos: casillas que el banco resuelve solo. cai: lo mismo en tableros sin mapa. preso: caer en la cárcel también te encierra.
// dob: a los cuántos dobles seguidos vas a la cárcel, o tri = lo que te pagan. exacta: Salida al caer justo. hip 0: no hay hipotecas; lib: lo que cuesta liberar.
// vende: 'f' el banco compra al precio del tablero, 'p' a lo que pagaste. dev: parte que te regresan por una construcción. entrega: saldas una deuda con propiedades.
// primera: 1 en la primera vuelta no se compra; 2 además no se paga renta, las casillas especiales no hacen nada y los dos dados avanzan. gana 'dinero': al final no cuentan las tarjetas.
// rec: % de la hipoteca que paga quien recibe una propiedad hipotecada. fin: cómo termina la caja.
const MONO = { sub: [10, 10], rec: 10 }, HEROE = { sub: [10, 1], rec: 10 }, NOEL = { d: 1, c: 1, u: 1 };
const FM = { p: 50, d: 0, n: 'libre' }, OCEANIA = { p: 0, d: 2, n: 'libre' }, F150 = { sub: [500, 500], rec: 10, cel: { p: 5000, d: 1 } };
const JR = { fuerza: 1, hip: 0, cel: { p: 1, d: 0, t: 1 }, fin: 'pobre' };
export const CAJA = {
  'm-super': { sub: [10, 10], hip: 0, vende: 'f', cel: { ...NOEL, p: 100, d: 6 }, fin: 'todo' },
  'm-clasico': MONO, 'm-marvel': HEROE, 'm-avengers': HEROE, 'm-mexico': MONO,
  'm-banco15': { sub: [100000, 10000], rec: 10 }, 'm-mundo': { sub: [10000, 10000], rec: 10, sube: 10000 }, 'm-hoy15': { sub: [10000, 10000], rec: 10, diez: 4 },
  'm-ultimate': { sub: [20, 20], hip: 0, entrega: 'precio', cel: { ...NOEL, p: 100 }, fin: 'quiebra' },
  'm-hoy': { sub: [20, 20], hip: 0, entrega: 'total', cel: { ...NOEL, p: 100 }, vuelo: 100 },
  'm-tramposos': { sub: [10, 10], hip: 0, vende: 'f' },
  'm-millonario': { sub: [1000, 1000], lib: 0.5, cel: { p: 50000, d: 1 }, estrellas: [150000, 200000, 250000], subir: 50000, par: { estrellas: [80000, 105000, 130000], subir: 25000, meta: 2000000 }, fin: 'meta', meta: 1000000 },
  'm-empire': { sub: [50000, 50000], hip: 0, entrega: 'total', cel: { p: 100000, d: 1, c: 1, m: 50000 }, torre: [50000, 800000], vuelo: 100000, anda: 1 },
  'm-junior': JR, 'm-juniorb': JR,
  'm-mario': { sub: [1, 1], hip: 0, vende: 'f', cel: { p: 1, d: 1 } },
  'm-spider': { sub: [1, 1], hip: 0, entrega: 'total', cel: { p: 5, d: 1, n: 'otra' }, vuelo: 0, arriba: 1 },
  'm-wakanda': { sub: [1, 1], cel: { p: 1, d: 6 }, dev: 1, tramo: [4, 12, 20, 28] },
  't-fm': { cel: FM, vende: 'f', sitios: { oceania: OCEANIA }, cai: { O: 'oceania', D: 'aduana' }, aduana: 100 },
  't-monte': { cel: FM, sitios: { oceania: OCEANIA }, pos: { 20: 'oceania', 28: 'aduana' }, aduana: 100 },
  't-fm150': F150, 't-fmele': F150,
  't-mex': { sub: [500, 500], rec: 10, preso: 1, cel: { p: 5000, d: 0, n: 'libre', s: 1 }, sitios: { marias: { e: 10000, p: 0, d: 0, n: 'libre', c: 1, b: 1 } }, pos: { 30: 'marias' } },
  't-novelty': { exacta: 2, tri: 50000, pos: { 5: 'terminal', 14: 'terminal', 23: 'terminal', 32: 'terminal', 27: 'visa' }, visa: 10000, plano: 1 },
  't-marvel3': { exacta: 2, dob: 2, hip: 0, vende: 'p', dev: 1, preso: 1, cel: { p: 0, d: 1, t: 2, n: 'libre', c: 1 }, pos: { 5: 'artefacto', 21: 'artefacto', 16: 'bang', 24: 'portal' }, portal: 200, lugar: 1, primera: 2, gana: 'dinero' },
  't-marvel': { exacta: 2, dob: 2, hip: 0, vende: 'p', dev: 1, preso: 1, cel: { p: 0, d: 1, t: 2, n: 'libre', c: 1 }, pos: { 5: 'gema', 21: 'gema', 16: 'bang', 24: 'portal' }, portal: 200, lugar: 1 },
  't-dbz': { exacta: 2, hip: 0, vende: 'f', cel: { p: 200, d: 1, n: 'libre', c: 1 }, primera: 1, lugar: 1 },
  't-lol': { exacta: 2, hip: 0, vende: 'p', dev: 1, cel: { p: 0, d: 0, t: 1, n: 'libre', c: 1 }, primera: 1, lugar: 1 },
  't-suerte': { fin: 'meta', meta: 1000000000 },
};
// En una mesa pareja, lo que paga su Salida se ajusta a lo que rinde en los demás tableros.
const PAREJA = Object.fromEntries(Object.entries(CAJA).filter(([, r]) => r.par).map(([k, r]) => [k, { ...r, ...r.par }]));
export const reglaDe = (t) => { const r = ((t.sm || t.u) && PAREJA[t.ed]) || (Object.hasOwn(CAJA, t.ed) ? CAJA[t.ed] : {}); if (!t.u || !r.estrellas || !t.sal) return r; const k = t.sal / r.estrellas[0]; return { ...r, estrellas: r.estrellas.map((x) => x * k), subir: r.subir * k }; };
// Cómo se sale de donde está preso este jugador. Con la expansión de cárcel mandan sus reglas.
export const celdaDe = (t, p = {}) => { const r = reglaDe(t); return { d: 1, t: 3, n: 'paga', ...((p.sitio && r.sitios?.[p.sitio]) || r.cel) }; };
export const NOMSITIO = { oceania: 'Oceanía', marias: 'Islas Marías' };
export const devuelta = (t) => reglaDe(t).dev || 0.5;
