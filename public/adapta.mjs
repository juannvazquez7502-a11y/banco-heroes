// Qué cambia en cada juego. Todo sale de los mismos datos con los que cobra el banco, así que lo que se lee es lo que pasa.
import { EDICIONES } from './catalogo.mjs';
import { catalogo, escala, fianza, nomCas } from './escrituras.mjs';
import { MAZOS, OBJETOS, FISICO, ARTEFACTOS, cartaDeCaja } from './especiales.mjs';
import { empareja, mide } from './equilibrio.mjs';
import { reglaDe, celdaDe, devuelta } from './cajas.mjs';

export const nomEd = (e) => (e.marca === 'Otro' ? '' : e.marca + ' ') + e.n;
// Un tablero como los de la mesa, pero armado con los datos de fábrica de esa caja.
export const deCaja = (id) => deCajaEn(id);
// La misma caja con billetes de otro tamaño.
export const deCajaEn = (id, mide1, mias) => { const e = EDICIONES.find((x) => x.id === id); if (!e) return null; const ini = mide1 || e.ini || 1500, t = { ed: id, n: nomEd(e), sim: e.sim, ini, sal: e.sal ? (e.sal * ini) / (e.ini || ini) : (ini * 2) / 15, falta: !e.ok, ...catalogo(id, ini) }; empareja(t); for (const [i, x] of Object.entries(mias || {})) if (t.cat[i] && x?.price > 0) t.cat[i].price = x.price; mide(t); return t; };
const y = (l) => (l.length > 1 ? l.slice(0, -1).join(', ') + (/^h?i(?!e)/i.test(l.at(-1)) ? ' e ' : ' y ') + l.at(-1) : l[0] || '');
const uno = (l) => [...new Set(l)];
const COMUN = /^(Salida|Fortuna|Arca Comunal|Impuesto|Impuesto de lujo|Cárcel, de visita|Parada Libre|Ve a la cárcel|Casilla especial)$/;

// t: tablero de la mesa o deCaja(id). f: cómo se escribe el dinero de ese tablero. exp: expansiones prendidas.
// Regresa [[icono, título, texto]] en el orden en que hace falta saberlo.
const deuda = (t, r, f) => [r.hip === 0 ? 'Aquí no hay hipotecas.' : `El banco te presta la mitad de lo que cuesta tu propiedad. Mientras, no cobras renta ahí. Para recuperarla pagas ${r.lib === 0.5 ? 'lo mismo que te prestó' : `lo que te prestó más 10 %${r.sube ? `, redondeado hacia arriba a ${f(r.sube)}` : ''}`}.`, r.vende ? `Puedes venderle propiedades al banco ${r.vende === 'p' ? 'por lo que pagaste' : 'a su precio completo, o a la mitad si están hipotecadas'}.` : r.hip === 0 ? 'Si no te alcanza para pagar, puedes venderle propiedades al banco.' : '', r.entrega ? `Si no te alcanza para pagar una renta, das una propiedad${r.entrega === 'total' ? ' y quedan a mano' : ', que vale su precio'}.` : '', r.rec ? `Si recibes una propiedad hipotecada, pagas ${r.rec} % de la hipoteca.` : ''].filter(Boolean).join(' ').replace('a su precio completo, o a la mitad si están hipotecadas', r.hip === 0 ? 'a su precio completo' : 'a su precio completo, o a la mitad si están hipotecadas');
const carcelDe = (t, z, r, f) => {
  const p = fianza(t, {}), via = [p ? `pagando ${f(p)}` : '', ...({ 1: ['con dobles'], 6: ['con un 6', 'con dobles'] }[z.d] || []), t.ed === 't-marvel' ? 'con la gema del Espacio' : t.ed === 't-marvel3' ? 'con el artefacto Portal' : cartaDeCaja(t) || MAZOS[t.ed] || t.ed === 'm-super' ? 'con una carta para salir' : ''].filter(Boolean);
  return `Sales ${via.length > 1 ? via.slice(0, -1).join(', ') + ' o ' + via.at(-1) : via[0]}. ${z.n === 'libre' ? (z.t > 1 ? `Si pasan ${z.t} turnos` : 'Al siguiente turno') : z.t > 1 ? `Si no sales en el turno ${z.t},` : 'Al siguiente turno'} ${z.n === 'libre' ? 'quedas libre sin pagar' : `pagas ${f(z.m || p)} y ${z.n === 'otra' ? 'tiras otra vez' : 'avanzas'}`}.${z.s ? ' Al salir regresas a Salida sin cobrar.' : ''}${r.preso ? ' Caer ahí con los dados también te encierra.' : ''}${z.c ? ` Mientras estás dentro no cobras rentas${z.u ? ' ni ofreces en subastas' : ''}.` : ''}`;
};
export const adapta = (t, f = (x) => `${t.sim}${Math.round(x).toLocaleString('es-MX')}`, exp = {}) => {
  const r = reglaDe(t), z = celdaDe(t), l = [], de = (k) => t.cat.filter((q) => q.k === k), tipo = (k) => de(k).length > 0, obra = t.cat.filter((q) => q.hc > 0);
  l.push(['moneda', 'Dinero', `La app decide con cuánto dinero empiezan, para que sea parejo. Al empezar, todas tus tarjetas valen lo mismo. ${t.pod > 1 ? 'Aquí las propiedades cuestan más, por eso te toca más dinero. ' : t.pod ? 'Aquí las propiedades cuestan menos, por eso te toca menos dinero. ' : ''}${r.torre ? `En Salida cobras lo que marca tu torre: ${f(r.torre[0])} como mínimo.` : r.estrellas ? `En Salida cobras ${y(r.estrellas.map((x) => f(x)))}, según tus estrellas. Cuando cobras, puedes subir de estrellas si pagas ${f(r.subir)}.` : `Cada vez que pasas por Salida cobras ${f(t.sal)}${r.exacta ? `, y ${f(t.sal * r.exacta)} si caes justo` : ''}.`}`]);
  if (t.mesa) return [...l, ['dados', 'La app solo es el banco', FISICO[t.ed]]];
  l.push(['dados', 'Tablero', t.cas ? `Tiene ${t.cas.length} casillas. La app sabe dónde caíste. Tú mueves tu ficha en la mesa.` : 'La app no conoce las casillas de este tablero. Tiras aquí, mueves tu ficha en la mesa y le dices a la app dónde caíste. También puedes escanear la casilla.']);
  if (t.cat.length) l.push(['trato', 'Comprar', `${r.fuerza ? 'Si caes en una propiedad sin dueño y te alcanza el dinero, la compras. La app no te pregunta.' : `Solo se compra donde está tu ficha. La compras toda o solo una parte.${r.sub ? ` Si no la compras, sale a subasta sola desde ${f(r.sub[0])}.` : ' Si no la quieres, se queda sin dueño.'}`}${r.primera === 2 ? ' En la primera vuelta nadie compra ni paga renta y las casillas especiales no hacen nada.' : r.primera ? ' En la primera vuelta nadie compra. Primero tienes que cobrar en Salida.' : ''}`]);
  if (!t.cat.length) l.push(['mesa', 'Sin propiedades', 'En este juego no compras ni pagas renta. Solo ganas y pierdes dinero.']);
  else if (tipo('m')) l.push(['hotel', 'Renta', 'La renta es lo que marque la torre del dueño. No hay casas.']);
  else if (tipo('n')) l.push(['hotel', 'Renta por niveles', 'No hay casas. Cada vez que alguien paga renta, esa propiedad sube un nivel y la próxima cuesta más. Son 5 niveles.']);
  else if (!obra.length) l.push(['hotel', 'Sin casas', r.plano ? 'Aquí no se ponen casas. La renta no sube con el color completo. Sube con tus Followers.' : 'Aquí no se ponen casas. La renta sube cuando tienes el color completo.']);
  else if (obra.every((q) => (q.hm || 5) === 1)) l.push(['casa', /^t-marvel/.test(t.ed) ? 'Poder Recargado' : 'Una sola mejora', `Cada propiedad solo se mejora una vez.${obra.some((q) => q.li) ? ' Puedes ponerla aunque no tengas todo el color.' : ' Lo que necesitas para ponerla se escoge al crear la mesa.'}${t.ed === 't-marvel' ? ' Con la gema del Poder pones una gratis, aunque no tengas el color completo.' : ''}${devuelta(t) === 1 ? ' Si la vendes, el banco te da lo que costó.' : ' Si la vendes, el banco te da la mitad.'}`]);
  else l.push(['casa', 'Casas y hoteles', 'Al crear la mesa escogen cuándo se pueden poner casas. Si mandas en todas las del color, llegas a 4 casas y al final el hotel. Si no, pones hasta 2 casas donde mandas. Van parejas, menos con la regla «Solo cuando caigo ahí».']);
  if (tipo('f')) { const q = de('f')[0]; l.push(['tren', /Aerol/.test(q.n) ? 'Aerolíneas' : r.lugar ? 'Lugares' : 'Transportes', `Hay ${de('f').length}. La renta depende de cuántos tenga el dueño: ${y(q.rs.map((r) => f(r)))}.`]); }
  if (tipo('s')) { const q = de('s')[0], r = q.ab ? q.rs : q.rs.map((x) => escala(t.ini, x)); l.push(['servicio', y(uno(de('s').map((x) => x.n))), `Pagas según lo que sacaste en los dados. Cada punto cuesta ${f(r[0])}, o ${f(r[1])} si el dueño tiene los dos.`]); }
  const nom = t.cas ? uno(t.cas.map((c, i) => (typeof c === 'number' ? null : nomCas(t, c, i))).filter(Boolean)) : [], raras = nom.filter((n) => !COMUN.test(n));
  if (raras.length) l.push(['globo', 'Casillas propias', `${y(raras)}. Al caer, la app te dice qué sigue.`]);
  if (!t.cas || t.cas.includes('G') || r.preso) l.push(['carcel', !t.cas || (t.cas.includes('G') && nomCas(t, 'G', t.cas.indexOf('G')) === 'Ve a la cárcel') ? 'Cárcel' : nomCas(t, 'C', t.cas.indexOf('C')), exp.carcel ? `Para salir pagas ${f(fianza(t, {}, 1))}. Si te quedas, tomas una carta. Los dobles no te sacan.` : carcelDe(t, z, r, f)]);
  if (r.tri || r.dob) l.push(['dados', 'Dobles seguidos', r.tri ? `Si sacas dobles tres veces seguidas, no vas a la cárcel. El banco te paga ${f(r.tri)}.` : 'Con dos dobles seguidos ya vas a la Zona Negativa. En los demás tableros son tres.']);
  if (r.sitios?.oceania) l.push(['mesa', 'Oceanía y Aduana', `En Oceanía te quedas 3 turnos. Solo sales antes si sacas dobles en el primero. En la Aduana la app tira los dados por ti. Si sale 6, 7 u 8, pasas gratis. Si no, pagas ${f(r.aduana)}.`]);
  if (r.sitios?.marias && !exp.carcel) l.push(['candado', 'Islas Marías', `Pagas ${f(r.sitios.marias.e)} y pierdes 3 turnos. Ahí no compras, no vendes, no hipotecas y no cobras rentas.`]);
  if (t.cat.length) l.push(['hipoteca', r.hip === 0 ? 'Si te falta dinero' : 'Hipotecas', deuda(t, r, f)]);
  if (t.ed === 't-marvel3') l.push(['rayo', 'Artefactos', `${Object.values(ARTEFACTOS).map((a) => `${a[0]}: ${a[2][0].toLowerCase()}${a[2].slice(1)}`).join(' ')} Los guardas hasta que los usas. Otros jugadores te los pueden quitar.`]);
  if (r.gana) l.push(['corona', 'Quién gana', t.id && !t.sg ? 'Quien junte más dinero. Si es el único juego de la mesa, las propiedades no cuentan al final.' : 'En la app cuentan tu dinero, tus propiedades y tus inversiones, como en los demás tableros.']);
  if (r.fin) l.push(['reloj', 'Cómo termina la caja', `${{ todo: 'Cuando ya no quedan propiedades sin dueño', quiebra: 'Cuando alguien cae en bancarrota', pobre: 'Cuando alguien ya no puede pagar', meta: `Cuando alguien junta ${f(r.meta || 0)}` }[r.fin]}. Si es el único juego de la mesa, la app avisa. El administrador decide si terminan.`]);
  const m = MAZOS[t.ed] || []; l.push(['suerte', 'Cartas', m.length ? `${y(m.map((x) => x.n))}: la app las revuelve y hace lo que dicen.${m.some((x) => x.ej) ? ' Algunas cartas las inventamos. Si prefieres las tuyas, saca la carta real y usa el botón Banco.' : ''}` : 'Usa las cartas de tu caja. Cuando ganes o pierdas dinero, usa el botón Banco.']);
  if ((OBJETOS[t.ed] || []).some((o) => o[2])) l.push(['bolsa', 'Tarjeta de recompensa', `Escoge una en Inicio, en Cartas: ${y(OBJETOS[t.ed].filter((o) => o[2]).map((o) => o[0]))}.`]);
  if (FISICO[t.ed]) l.push(['mesa', 'Se juega en la mesa', FISICO[t.ed]]);
  if (t.est) l.push(['escritura', 'Compara tus tarjetas', t.est > 1 ? 'No encontramos todos los datos de esta caja. Algunos nombres o precios los inventamos. El administrador los corrige una sola vez.' : 'Si tu tarjeta dice otra cosa, el administrador la corrige.']);
  return l.filter((x) => x[2]);
};
