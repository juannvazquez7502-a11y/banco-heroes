// Los poderes de los personajes, del lado del banco. Los números y textos viven en public/poderes.mjs.
// Recibe las herramientas del motor para que juego.mjs solo tenga que llamarlo. Todo el dinero pasa por mov() y las fichas por anda().
import { randomInt } from 'node:crypto';
import { PODERES, ESPERA, EN_MESA, VUELTA, MINUTOS, extraEn, conTope, porDivisa } from '../public/poderes.mjs';
import { GEMAS, JOYAS } from '../public/economia.mjs';

export const motorPoderes = ({ no, mov, anda, u, tab, vivos, rival, aviso, viaje, valor, partes, parte, arregla, nivel, suelta, tirar, alcanza, alUsar }) => {
  const P = (p) => PODERES[p.h], por = (p) => 'Poder: ' + P(p).t, libra = (p) => p.ofe.includes('f03'); // con El banco no pagas nada: ahí no hay qué ahorrar
  const listo = (p, ...h) => Boolean(h.includes(p.h) && p.pow && !p.out);
  const da = (M, p, x) => { const c = Math.round(u(M, p, x)); if (c > 0) mov(M, null, p, c, por(p)); return Math.max(0, c); };
  const vale = (p, k, x) => { (p.vale ??= {})[k] = x; }; // solo uno de cada tipo: el nuevo reemplaza al viejo
  const cocho = (M, p, x) => { const c = da(M, p, x); mov(M, p, null, c, 'Al Guardadito', { seco: 1 }); (p.inv.ahorro ??= { v: 0, c: 0 }).v += c; return c; };
  const quita = (M, p, q, x, o) => { const c = q ? Math.min(Math.max(0, q.bal), Math.round(u(M, p, x))) : 0; if (c) mov(M, q, p, c, o?.por || por(p), o); return c; }; // el rival da lo que tenga, nunca queda debiendo
  const otros = (M, p) => vivos(M).filter((q) => q !== p);
  const suma = (q) => Object.values(partes(q)).reduce((a, b) => a + b, 0);
  const EX = {
    banco: da, cocho, rico: (M, p, x) => quita(M, p, otros(M, p).sort((a, b) => b.bal - a.bal)[0], x), azar: (M, p, x) => { const l = otros(M, p); return l.length ? quita(M, p, l[randomInt(l.length)], x) : 0; },
    divisas: (M, p, x) => da(M, p, porDivisa(x, M.tab.length)),
    tesoro: (M, p, x) => da(M, p, conTope(x, JOYAS.filter(([k]) => M.joya[k]?.o === p.id).length)), gemas: (M, p, x) => da(M, p, conTope(x, GEMAS.reduce((a, [g]) => a + (p.inv[g]?.v || 0), 0))),
    mas: (M, p, x) => { p.mas += 1; return da(M, p, x); },
    bote: (M, p, x) => { const c = Math.round(u(M, p, x)); if (M.bote - c >= 100000) M.bote -= c; return da(M, p, x); }, // con el bote bajo, lo pone el banco
    nivel: (M, p, x, y) => { const q = M.props.filter((w) => w.b === p.tab && w.o === p.id && w.k === 'n' && !w.mort && (w.lv || 0) < 4).sort((a, b) => a.price - b.price)[0]; if (!q) return da(M, p, y); nivel(q, 1); aviso(M, `${q.n} subió un nivel de renta`, { k: 'compra', de: p.id }); return 0; },
    // Sale solo de la parte libre del banco: no le quita a ningún socio y nunca pasa de 100 %. Barata: su 10 % vale hasta el doble del monto.
    socio: (M, p, x) => {
      const q = M.props.filter((w) => w.s && !w.e && !w.mort && suma(w) <= 90 && valor(M, w) <= x * 2000).sort((a, b) => valor(M, b) - valor(M, a))[0]; if (!q) return da(M, p, x);
      q.s[p.id] = parte(q, p.id) + 10; arregla(M, q); M.tratos = M.tratos.filter((t) => !t.doy.concat(t.pido).includes(q.id)); if (M.vaca?.id === q.id && suma(q) >= 100 && !q.v) M.vaca = null;
      aviso(M, `A ${p.n} le regalaron 10 % de ${q.n}`, { k: 'compra', de: p.id }); return 0;
    },
  };
  for (const k of ['compra', 'renta', 'cobra', 'vuelo', 'forzar']) EX[k] = (M, p, x) => { vale(p, k, x); return 0; };
  // Gasta el poder y suma el extra del tablero donde está la ficha. c es lo que ya dio el poder.
  const gasta = (M, p, c, que = '', mas = {}) => {
    p.pow = 0; const [e, x, y] = extraEn(p.h, tab(M, p.tab)), t = c + EX[e](M, p, x, y);
    aviso(M, `${p.n} usó ${P(p).t}${que}${t ? ': {$}' : ''}`, { k: 'turno', c: t, de: p.id, ...mas }); alUsar(M, p);
  };

  const BOTON = {
    spider: (M, p, [k, x]) => { p.mas += k; return da(M, p, x); }, avion: (M, p, [k]) => { p.mas += k; return 0; },
    starlord: (M, p, [r, b]) => { const l = otros(M, p); return (l.length ? quita(M, p, l[randomInt(l.length)], r) : 0) + da(M, p, b); },
    wolverine: (M, p, [a, b]) => { const x = (M.tx.find((z) => z.a === p.id && z.b && z.b !== p.id)?.c || 0) / 2, c = Math.round(Math.max(u(M, p, a), Math.min(u(M, p, b), x))); mov(M, null, p, c, por(p)); return c; },
    wanda: (M, p, [a, b]) => { const d = randomInt(6) + 1; return d === 1 ? 0 : da(M, p, d === 6 ? b : a); },
    jean: (M, p, [k, x]) => { p.mas += k; vale(p, 'renta', x); return 0; },
    widow: (M, p, [x, y]) => { vale(p, 'cobra', y); return da(M, p, x); },
    coche: (M, p) => { if (M.rojos === 0) p.mas += 4; else p.blanco = 1; return 0; }, brujula: (M, p) => { if (p.voltea) no('Ya traes el rumbo fijo'); p.voltea = 1; return 0; },
    panther: (M, p, [x]) => da(M, p, x), maleta: (M, p, [x]) => cocho(M, p, x), strange: (M, p, [x]) => (p.carta ? no('Cambia tu carta desde la carta') : da(M, p, x)),
    barco: (M, p, [x]) => { if (p.vale?.cobra) no('Ya traes un contrabando listo'); vale(p, 'cobra', x); return 0; },
    sombrero: (M, p, [x, tope]) => { const n = M.props.filter((q) => parte(q, p.id)).length; return n ? da(M, p, Math.min(tope, n * x)) : no('Todavía no tienes propiedades'); },
    zapato: (M, p, [x]) => (tab(M, p.tab).mesa ? da(M, p, EN_MESA) : p.dado ? da(M, p, x * p.dado.reduce((a, b) => a + Math.abs(b), 0)) : no('Primero tira los dados')),
    boleto: (M, p, l) => { let r = randomInt(100); return da(M, p, l.find(([w]) => (r -= w) < 0)[1]); },
    pasaporte: (M, p, [x]) => { if (!p.jail || p.cel) return da(M, p, x); suelta(p); return 0; },
    // Copia lo último que el banco le pagó a un rival, entre un mínimo y un máximo.
    camara: (M, p, [a, b]) => { const x = M.tx.find((z) => !z.a && z.b && z.b !== p.id && z.por !== 'Dinero inicial')?.c || 0, c = Math.round(Math.max(u(M, p, a), Math.min(u(M, p, b), x))); mov(M, null, p, c, por(p)); return c; },
  };
  const poder = (M, p, o) => {
    const h = P(p), t = tab(M, p.tab); if (!p.pow) no('Ya usaste tu poder. Regresa al cobrar Salida'); if (h.cu === 'solo') no('Tu poder se activa solo'); if (h.cu === 'renta') no('El botón de tu poder sale cuando te cobran');
    if (h.mueve && p.jail) no('Estás en la cárcel');
    if (h.mueve && t.mesa) return gasta(M, p, da(M, p, EN_MESA));
    if (p.h === 'hulk') {
      if (p.carta || M.req.some((r) => r.a === p.id && r.prop && !r.venta)) no('Primero termina tu casilla');
      gasta(M, p, 0); for (const q of otros(M, p)) quita(M, q, p, h.v[0], { callado: 1, por: por(p) }); const d = p.dob; p.dob = 0; p.quieta = 1; tirar(M, p); p.quieta = 0; p.dob = p.jail ? 0 : d; return; // en la cárcel los dobles se borran
    }
    if (p.h === 'thor') {
      if (!o.a) no('Elige a un rival'); const q = rival(M, p, o.a); if (q.jail) no(`${q.n} está en la cárcel`); if (q.sal) no(`${q.n} primero debe cobrar su Salida`);
      gasta(M, p, 0, ` contra ${q.n}`); if (tab(M, q.tab).cas) { aviso(M, `${q.n} retrocede ${h.v[0]}`, { k: 'turno', de: q.id }); anda(M, q, -h.v[0]); } else aviso(M, `${q.n} mueve su ficha ${h.v[0]} casillas atrás en la mesa`, { k: 'turno', de: q.id }); return;
    }
    if (p.h === 'marvel') {
      const d = o.tab ? tab(M, o.tab) : t; if (d !== t && p.jail) no('Estás en la cárcel'); if (d !== t && !p.vuelta) no('Para volar primero cobra Salida una vez'); // si no, se queda sola con un tablero vacío
      if (d !== t) Object.assign(p, { tab: d.id, pos: 0, sal: 0, atras: 0, hecho: 1, ubica: 0 });
      return gasta(M, p, da(M, p, h.v[d === t ? 0 : 1]), d === t ? '' : ` y voló a ${d.n}`, viaje(t, d)); // el extra es el del tablero a donde llega
    }
    const preso = p.jail; gasta(M, p, BOTON[p.h](M, p, h.v), preso && !p.jail ? ' y salió de la cárcel' : '');
  };

  // Ayudas del banco para un pago: primero dice cuánto toca y luego la deposita, así quien cobra recibe completo.
  // k = compra, renta o vuelo. con = 1 si quiso usar su poder en esta renta o impuesto.
  const ayuda = (M, p, k, c, con) => {
    if (libra(p) || !(c > 0)) return { v: 0, b: 0, usa: 0, t: 0 }; const v = p.vale?.[k] ? Math.min(c, Math.round(u(M, p, p.vale[k]))) : 0, r = c - v; let b = 0, usa = 0;
    // Si el vale ya pagó todo, el poder se guarda. Costurera también se guarda si ahorraría muy poco.
    if (r > 0 && (con || (k === 'compra' && listo(p, 'dedal') && r >= Math.round(u(M, p, P(p).v[1]))))) {
      const x = Math.round(u(M, p, P(p).v[0])); usa = 1;
      if (p.h === 'gato') try { alcanza(M, { ...p, bal: p.bal + v + Math.min(r, x) }, c); } catch (e) { no('Ni ganando el volado te alcanza. ' + e.message); }
       b = Math.min(r, p.h === 'iron' ? Math.min(x, Math.floor(r / 2)) : p.h === 'gato' ? (randomInt(2) ? x : 0) : x);
    }
    return { v, b, usa, t: v + b };
  };
  const deposita = (M, p, k, a) => { if (a.v) { mov(M, null, p, a.v, 'Vale de tu poder'); delete p.vale[k]; } if (a.usa) { if (a.b) mov(M, null, p, a.b, por(p)); gasta(M, p, a.b, p.h === 'gato' && !a.b ? ' y perdió el volado' : ''); } };
  const sirve = (p, impuesto) => { if (!(impuesto ? listo(p, 'cap') : listo(p, 'iron', 'gato', 'cap'))) no('No tienes ese poder disponible'); if (libra(p)) no('Con El banco no pagas: guarda tu poder'); };
  // Extras que se cobran después: al recibir una renta o al hacer un intercambio forzado.
  const cobro = (M, p, k = 'cobra') => { if (p.vale?.[k]) { mov(M, null, p, Math.round(u(M, p, p.vale[k])), 'Extra de tu poder'); delete p.vale[k]; } };
  // Al cobrar Salida: una recarga por vuelta. Donde la app no ve la ficha pasar por Salida, cuenta lo que avanzaron los dados;
  // si los dados se tiran en la mesa, cuenta el tiempo.
  const alSalir = (M, p, paso) => {
    if (!paso && p.vta < VUELTA && Date.now() - p.rcu < MINUTOS * 60000) return; p.vta = 0; p.rcu = Date.now();
    if (p.pow) mov(M, null, p, Math.round(u(M, p, ESPERA)), 'No usaste tu poder'); p.pow = 1;
    for (const q of otros(M, p)) if (listo(q, 'perrito')) gasta(M, q, da(M, q, P(q).v[0]));
  };
  const carta = (M, p, h) => { if (!listo(p, h)) no('No tienes ese poder disponible'); gasta(M, p, 0); };
  return { poder, ayuda, deposita, sirve, cobro, alSalir, carta };
};
