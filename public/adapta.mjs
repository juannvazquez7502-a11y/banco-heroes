// Qué cambia en cada juego. Todo sale de los mismos datos con los que cobra el banco, así que lo que se lee es lo que pasa.
import { EDICIONES } from './catalogo.mjs';
import { catalogo, escala, fianza, nomCas } from './escrituras.mjs';
import { MAZOS, OBJETOS, FISICO, ARTEFACTOS, cartaDeCaja } from './especiales.mjs';
import { empareja } from './equilibrio.mjs';
import { reglaDe, celdaDe, devuelta } from './cajas.mjs';

export const nomEd = (e) => (e.marca === 'Otro' ? '' : e.marca + ' ') + e.n;
// Un tablero como los de la mesa, pero armado con los datos de fábrica de esa caja.
export const deCaja = (id) => { const e = EDICIONES.find((x) => x.id === id); if (!e) return null; const ini = e.ini || 1500, t = { ed: id, n: nomEd(e), sim: e.sim, ini, sal: e.sal || (ini * 2) / 15, falta: !e.ini, ...catalogo(id, ini) }; empareja(t); return t; };
const y = (l) => (l.length > 1 ? l.slice(0, -1).join(', ') + (/^h?i(?!e)/i.test(l.at(-1)) ? ' e ' : ' y ') + l.at(-1) : l[0] || '');
const uno = (l) => [...new Set(l)];
const COMUN = /^(Salida|Fortuna|Arca Comunal|Impuesto|Impuesto de lujo|Cárcel, de visita|Parada Libre|Ve a la cárcel|Casilla especial)$/;

// t: tablero de la mesa o deCaja(id). f: cómo se escribe el dinero de ese tablero. exp: expansiones prendidas.
// Regresa [[icono, título, texto]] en el orden en que hace falta saberlo.
const deuda = (t, r, f) => [r.hip === 0 ? 'Aquí no hay hipotecas.' : `El banco te presta la mitad del precio y mientras no cobras renta. Quitarla cuesta ${r.lib === 0.5 ? 'lo mismo que te prestó' : `eso más 10 %${r.sube ? `, redondeado hacia arriba a ${f(r.sube)}` : ''}`}.`, r.vende ? `Puedes venderle propiedades al banco ${r.vende === 'p' ? 'por lo que pagaste' : 'a su precio completo, o a la mitad si están hipotecadas'}.` : r.hip === 0 ? 'Si no te alcanza para pagar, puedes venderle propiedades al banco.' : '', r.entrega ? `Si no te alcanza para una renta, la pagas con una propiedad${r.entrega === 'total' ? ' y quedan a mano' : ', que vale su precio'}.` : '', r.rec ? `Quien recibe una hipotecada paga ${r.rec} % de la hipoteca.` : ''].filter(Boolean).join(' ').replace('a su precio completo, o a la mitad si están hipotecadas', r.hip === 0 ? 'a su precio completo' : 'a su precio completo, o a la mitad si están hipotecadas');
const carcelDe = (t, z, r, f) => {
  const p = fianza(t, {}), via = [p ? `pagando ${f(p)}` : '', ...({ 1: ['con dobles'], 6: ['con un 6', 'con dobles'] }[z.d] || []), t.ed === 't-marvel' ? 'con la gema del Espacio' : t.ed === 't-marvel3' ? 'con el artefacto Portal' : cartaDeCaja(t) || MAZOS[t.ed] || t.ed === 'm-super' ? 'con una carta que lo permita' : ''].filter(Boolean);
  return `Sales ${via.length > 1 ? via.slice(0, -1).join(', ') + ' o ' + via.at(-1) : via[0]}. ${z.n === 'libre' ? (z.t > 1 ? `Si pasan ${z.t} turnos` : 'Al siguiente turno') : z.t > 1 ? `Si fallas el turno ${z.t},` : 'Al siguiente turno'} ${z.n === 'libre' ? 'quedas libre sin pagar' : `pagas ${f(z.m || p)} y ${z.n === 'otra' ? 'tiras otra vez' : 'avanzas'}`}.${z.s ? ' Al salir regresas a Salida sin cobrar.' : ''}${r.preso ? ' Caer ahí con los dados también te encierra.' : ''}${z.c ? ` Mientras estás dentro no cobras rentas${z.u ? ' ni pujas' : ''}.` : ''}`;
};
export const adapta = (t, f = (x) => `${t.sim}${Math.round(x).toLocaleString('es-MX')}`, exp = {}) => {
  const r = reglaDe(t), z = celdaDe(t), l = [], de = (k) => t.cat.filter((q) => q.k === k), tipo = (k) => de(k).length > 0, obra = t.cat.filter((q) => q.hc > 0);
  l.push(['moneda', 'Dinero', `${t.falta ? 'No sabemos cuánto reparte esta caja: el administrador lo copia del instructivo. ' : `Lo que esta caja reparte (${f(t.ini)}) vale lo mismo que lo que reparte cualquier otra. `}${t.falta ? '' : r.torre ? `En Salida cobras lo que marca tu torre: ${f(r.torre[0])} como mínimo.` : r.estrellas ? `Salida paga ${y(r.estrellas.map((x) => f(x)))} según tus estrellas. Al cobrar puedes subir pagando ${f(r.subir)}.` : `Cada Salida paga ${f(t.sal)}${r.exacta ? `, y ${f(t.sal * r.exacta)} si caes justo` : ''}.`}`]);
  if (t.mesa) return [...l, ['dados', 'La app solo es el banco', FISICO[t.ed]]];
  l.push(['dados', 'Tablero', t.cas ? `Tiene ${t.cas.length} casillas. La app mueve tu ficha y sabe dónde caíste. Mueve también la de la mesa.` : 'La app no conoce el orden de las casillas. Tira aquí, mueve tu ficha en la mesa y luego dile a la app dónde caíste, o escanea la casilla.']);
  if (t.cat.length) l.push(['trato', 'Comprar', `${r.fuerza ? 'Si caes en una propiedad libre y te alcanza, la compras. No se pregunta.' : `Solo se compra donde cae tu ficha, completa o en vaquita.${r.sub ? ` Si no la compras, sale a subasta sola desde ${f(r.sub[0])}.` : ' Si no la quieres, sigue libre.'}`}${r.primera === 2 ? ' En la primera vuelta nadie compra ni paga renta y las casillas especiales no hacen nada.' : r.primera ? ' En la primera vuelta nadie compra: primero cobra una Salida.' : ''}`]);
  if (!t.cat.length) l.push(['mesa', 'Sin propiedades', 'En esta caja no se compra ni se paga renta: todo es ganar y perder dinero.']);
  else if (tipo('m')) l.push(['hotel', 'Renta', 'La renta es lo que marque la torre del dueño. No hay casas.']);
  else if (tipo('n')) l.push(['hotel', 'Renta por niveles', 'No hay casas. Cada vez que alguien paga renta, esa propiedad sube un nivel y la próxima cuesta más. Son 5 niveles.']);
  else if (!obra.length) l.push(['hotel', 'Sin casas', r.plano ? 'Aquí no se construye, y juntar el color no sube la renta: sube con tus Followers.' : 'Aquí no se construye. La renta sube cuando juntas todo el color.']);
  else if (obra.every((q) => (q.hm || 5) === 1)) l.push(['casa', /^t-marvel/.test(t.ed) ? 'Poder Recargado' : 'Una sola mejora', `Cada propiedad admite una mejora, no cinco.${obra.some((q) => q.li) ? ' Puedes ponerla aunque no tengas todo el color.' : ' Primero junta todo el color.'}${t.ed === 't-marvel' ? ' Con la gema del Poder pones una gratis sin juntarlo.' : ''}${devuelta(t) === 1 ? ' El banco te la compra a lo que costó.' : ' El banco te la compra a la mitad.'}`]);
  else l.push(['casa', 'Casas y hoteles', 'Junta todo el color, pon hasta 4 casas parejas y después el hotel.']);
  if (tipo('f')) { const q = de('f')[0]; l.push(['tren', /Aerol/.test(q.n) ? 'Aerolíneas' : r.lugar ? 'Lugares' : 'Transportes', `Hay ${de('f').length}. La renta depende de cuántos tenga el dueño: ${y(q.rs.map((r) => f(r)))}.`]); }
  if (tipo('s')) { const q = de('s')[0], r = q.ab ? q.rs : q.rs.map((x) => escala(t.ini, x)); l.push(['servicio', y(uno(de('s').map((x) => x.n))), `Pagas según tus dados: cada punto vale ${f(r[0])}, o ${f(r[1])} si el dueño tiene los dos.`]); }
  const nom = t.cas ? uno(t.cas.map((c, i) => (typeof c === 'number' ? null : nomCas(t, c, i))).filter(Boolean)) : [], raras = nom.filter((n) => !COMUN.test(n));
  if (raras.length) l.push(['globo', 'Casillas propias', `${y(raras)}. Al caer, la app te dice qué sigue.`]);
  if (!t.cas || t.cas.includes('G') || r.preso) l.push(['carcel', !t.cas || (t.cas.includes('G') && nomCas(t, 'G', t.cas.indexOf('G')) === 'Ve a la cárcel') ? 'Cárcel' : nomCas(t, 'C', t.cas.indexOf('C')), exp.carcel ? `Con la expansión sales pagando ${f(fianza(t, {}, 1))} o te quedas y tomas carta. Los dobles no te sacan.` : carcelDe(t, z, r, f)]);
  if (r.tri || r.dob) l.push(['dados', 'Dobles seguidos', r.tri ? `Con tres dobles seguidos no vas a la cárcel: el banco te paga ${f(r.tri)}.` : 'Con dos dobles seguidos ya vas a la Zona Negativa. En los demás tableros son tres.']);
  if (r.sitios?.oceania) l.push(['mesa', 'Oceanía y Aduana', `En Oceanía te quedas 3 turnos y sales antes solo si sacas dobles en el primero. En la Aduana la app tira por ti: con 6, 7 u 8 pasas gratis; si no, pagas ${f(r.aduana)}.`]);
  if (r.sitios?.marias && !exp.carcel) l.push(['candado', 'Islas Marías', `Pagas ${f(r.sitios.marias.e)} y pierdes 3 turnos. Ahí no compras, no vendes, no hipotecas y no cobras rentas.`]);
  if (t.cat.length) l.push(['hipoteca', r.hip === 0 ? 'Si te falta dinero' : 'Hipotecas', deuda(t, r, f)]);
  if (t.ed === 't-marvel3') l.push(['rayo', 'Artefactos', `${Object.values(ARTEFACTOS).map((a) => `${a[0]}: ${a[2][0].toLowerCase()}${a[2].slice(1)}`).join(' ')} Los guardas hasta usarlos, pero te los pueden quitar.`]);
  if (r.gana) l.push(['corona', 'Quién gana', t.id && !t.sg ? 'Quien junte más dinero. Si es el único juego de la mesa, las propiedades no cuentan al final.' : 'En la app cuentan tu dinero, tus propiedades y tus inversiones, como en los demás tableros.']);
  if (r.fin) l.push(['reloj', 'Cómo termina la caja', `${{ todo: 'Cuando ya no quedan propiedades libres', quiebra: 'Cuando alguien quiebra', pobre: 'Cuando alguien ya no puede pagar', meta: `Cuando alguien junta ${f(r.meta || 0)}` }[r.fin]}. Si es el único juego de la mesa, la app avisa. El administrador decide si terminan.`]);
  const m = MAZOS[t.ed] || []; l.push(['suerte', 'Cartas', m.length ? `${y(m.map((x) => x.n))}: la app las baraja y hace lo que digan.${m.some((x) => x.ej) ? ' Parte del mazo es de ejemplo. Si prefieres las de tu caja, saca la carta real y usa el botón Banco.' : ''}` : 'Usa las cartas de tu caja. Lo que ganes o pierdas, pásalo con el botón Banco.']);
  if ((OBJETOS[t.ed] || []).some((o) => o[2])) l.push(['bolsa', 'Tarjeta de recompensa', `Escoge una en Inicio, en Cartas: ${y(OBJETOS[t.ed].filter((o) => o[2]).map((o) => o[0]))}.`]);
  if (FISICO[t.ed]) l.push(['mesa', 'Se juega en la mesa', FISICO[t.ed]]);
  if (t.est) l.push(['escritura', 'Compara tus tarjetas', t.est > 1 ? 'De esta caja faltan datos: parte de los nombres o precios es de ejemplo. El administrador los corrige una sola vez.' : 'Algunos datos vienen de una sola fuente. Si tu tarjeta dice otra cosa, el administrador la corrige.']);
  return l.filter((x) => x[2]);
};
