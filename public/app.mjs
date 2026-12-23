import { API, SITIO } from './conexion.mjs';
import { CAJA, DIBUJO } from './portadas.mjs';
import { EDICIONES, HEROES, CARTAS, aComun, deComun, dinero } from './catalogo.mjs';
import { qrSvg } from './qr.mjs';
import { escritura, escala, billetes, nomCas, fianza, pagoCasilla, EXTRA, EXPANSIONES, BONO, CORRUPCION, SUPERC, OFERTAS, RAREZA, VUELTAS, FRANJA, RUEDAS } from './escrituras.mjs';
import { escena, espera, naipe2, signo, dado3, lanza } from './escena.mjs';
import { reglas } from './reglas.mjs';
import { mundo, curso } from './mundo.mjs';
import { portal } from './portal.mjs';
import { magia } from './magia.mjs';
import { fotoDe } from './fotos.mjs';
import { D } from './iconos.mjs';
import { LAMINAS, CARTAS_LOT } from './laminas.mjs';
import { INTER, FONDOS, GEMAS, JOYAS, EMPENO, REMATE, CHASQUIDO, COMISION, AHORRO, JALON, LOTE, PULSO, ANIMO, cuestan, dejan, sacas, PORQUE } from './economia.mjs';
import { suena, despierta, silencio, cualSuena } from './sonidos.mjs';
import { leeQr } from './lector.mjs';
import { MAZOS, OBJETOS, FISICO, ARTEFACTOS, cartaDeCaja } from './especiales.mjs';
import { reglaDe, celdaDe, devuelta, NOMSITIO } from './cajas.mjs';
import { activas, MULTIVERSO } from './sinergias.mjs';
import { ARRANQUE, REMONTA, simbolo } from './equilibrio.mjs';
import { EVENTOS, MISIONES, CASTIGO, TONOS, tono, arranca, DADO, BOTON, ELIGE, PISTA } from './eventos.mjs';
import { podio, confeti, lugares, barra, partes3 } from './podio.mjs';
import { adapta, deCaja, nomEd } from './adapta.mjs';
import { PODERES, FAMILIAS, VALES, cuando, llena, textoAqui, textoExtra, textoFamilia } from './poderes.mjs';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const guarda = { get: (k) => { try { return JSON.parse(localStorage.getItem('bh-' + k)); } catch { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem('bh-' + k) : localStorage.setItem('bh-' + k, JSON.stringify(v)); } catch {} } };
const L = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
const ICONO = {
  spider: `<g ${L}><path d="M12 1v22M1 12h22M4 4l16 16M20 4 4 20"/><path d="M12 6 8 8l-2 4 2 4 4 2 4-2 2-4-2-4z"/></g>`,
  iron: `<g ${L}><circle cx="12" cy="12" r="10"/><path d="M6 8h12l-6 10z"/></g>`,
  hulk: '<path fill="currentColor" d="M4 9q0-3 3-3 1-3 4-2 2-2 4 0 4-1 5 3v7q0 6-7 7H9q-5-1-5-6z"/><path stroke="#fff" stroke-width="1.6" d="M8 7v5M12 6v6M16 7v5M5 14h9"/>',
  thor: '<path fill="currentColor" d="M3 3h18v9H3zM10 12h4v11h-4z"/>',
  marvel: '<path fill="currentColor" d="m12 0 3 8 9 1-7 5 3 10-8-6-8 6 3-10-7-5 9-1z"/>',
  panther: `<g ${L}><path d="M5 2q3 10-2 19M11 2q3 10-1 20M17 2q3 10 0 19"/></g>`,
  cap: `<g ${L}><circle cx="12" cy="12" r="10.5"/><circle cx="12" cy="12" r="5.500"/></g><circle cx="12" cy="12" r="2" fill="currentColor"/>`,
  strange: `<g ${L}><path d="M1 12q11-15 22 0-11 15-22 0z"/><circle cx="12" cy="12" r="3.500"/></g>`,
  starlord: '<path fill="currentColor" d="M12 1q9 0 9 10v5l-4 6H7l-4-6v-5Q3 1 12 1z"/><g fill="#fff"><circle cx="8" cy="11" r="2.800"/><circle cx="16" cy="11" r="2.800"/><path d="M9.500 17h5v3h-5z"/></g>',
  wolverine: '<path fill="currentColor" d="M1 2q7 1 8 7h6q1-6 8-7-1 7-4 10 0 7-7 11-7-4-7-11Q2 9 1 2z"/><path fill="#fff" d="m7 12 4 1-1 2zM17 12l-4 1 1 2z"/>',
  wanda: '<path fill="currentColor" d="M2 4q5 2 7 6l3-3 3 3q2-4 7-6-1 11-6 13l-4 5-4-5Q3 15 2 4z"/>',
  jean: '<path fill="currentColor" d="M12 1q3 4 1 7 6-1 10-6 0 9-7 12 1 4 4 5-5 2-8-3-3 5-8 3 3-1 4-5Q1 11 1 2q4 5 10 6-2-3 1-7z"/>',
  widow: '<path fill="currentColor" d="M4 2h16l-7 10 7 10H4l7-10z"/>',
  sombrero: '<path fill="currentColor" d="M6 3h12l-1 12H7z"/><path fill="currentColor" d="M1 16q11 6 22 0v3q-11 5-22 0z"/><path stroke="#fff" stroke-width="1.8" d="M7 12h10"/>',
  coche: '<path fill="currentColor" d="M1 11l5-1 3-5h7l3 5 4 2v5H1z"/><circle cx="6.500" cy="17.500" r="3.500" fill="currentColor" stroke="#fff" stroke-width="1.6"/><circle cx="17.500" cy="17.500" r="3.500" fill="currentColor" stroke="#fff" stroke-width="1.6"/>',
  zapato: '<path fill="currentColor" d="M3 4h8l1 6 8 3q3 1 3 5H3z"/><path fill="currentColor" d="M3 19.500h20V22H3z"/><path stroke="#fff" stroke-width="1.5" d="M9 8h3M9.500 11h3.500"/>',
  perrito: '<path fill="currentColor" d="M2 5l4-3 4 3v3h7l4-4 1 2-2 5v11h-4v-6H9v6H5V12L1 10z"/><circle cx="6" cy="6.500" r="1.200" fill="#fff"/>',
  barco: `<path fill="currentColor" d="M1 15h22l-4 7H5z"/><g ${L}><path d="M12 14V2l7 9H5z"/></g>`,
  gato: '<path fill="currentColor" d="M3 2l5 4h8l5-4v11q0 9-9 9t-9-9z"/><circle cx="8.500" cy="12" r="1.500" fill="#fff"/><circle cx="15.500" cy="12" r="1.500" fill="#fff"/><path stroke="#fff" stroke-width="1.4" fill="none" d="M9 17q1.500 1.500 3 0 1.500 1.500 3 0"/>',
  dedal: '<path fill="currentColor" d="M7 4q5-4 10 0l2 14H5zM3 19h18v3H3z"/><g fill="#fff"><circle cx="9.500" cy="7" r="1"/><circle cx="14.500" cy="7" r="1"/><circle cx="12" cy="10" r="1"/><circle cx="9" cy="13" r="1"/><circle cx="15" cy="13" r="1"/></g>',
  avion: '<path fill="currentColor" d="M12 1q2 1 2 5v3l9 6v2l-9-3v5l3 2v2l-5-1-5 1v-2l3-2v-5l-9 3v-2l9-6V6q0-4 2-5z"/>',
  maleta: `<g ${L}><path d="M8 7V3h8v4"/></g><path fill="currentColor" d="M2 7h20v14H2z"/><path stroke="#fff" stroke-width="1.8" d="M7 7v14M17 7v14"/>`,
  pasaporte: '<path fill="currentColor" d="M4 1h16v22H4z"/><g fill="none" stroke="#fff" stroke-width="1.500"><circle cx="12" cy="10" r="4.500"/><path d="M7.500 10h9M12 5.500v9M8 18.500h8"/></g>',
  camara: '<path fill="currentColor" d="M1 6h6l2-3h6l2 3h6v15H1z"/><circle cx="12" cy="13" r="4.500" fill="none" stroke="#fff" stroke-width="2"/>',
  brujula: `<g ${L}><circle cx="12" cy="12" r="10"/></g><path fill="currentColor" d="m17 7-3 7-7 3 3-7z"/>`,
  boleto: '<path fill="currentColor" d="M1 5h22v4q-3 0-3 3t3 3v4H1v-4q3 0 3-3T1 9z"/><path stroke="#fff" stroke-width="1.6" stroke-dasharray="2 2" d="M15 6v12"/>',
};
const icono = (h) => `<svg class="ic" style="--c:${HEROES[h][2]}" viewBox="0 0 24 24" aria-hidden="true">${ICONO[h]}</svg>`;

const dib = (k) => `<i class="dib">${D[k] || ''}</i>`;
const NOMCOL = ['Café', 'Celeste', 'Rosa', 'Naranja', 'Rojo', 'Amarillo', 'Verde', 'Azul', 'Negro', 'Blanco', 'Verde claro', 'Morado'];
const colores = (s) => `<fieldset class="cols"><legend>Color de la tarjeta</legend>${FRANJA.slice(0, 10).map((c, i) => `<label style="--g:${c[0]}"><input type="radio" name="col" value="${i}" aria-label="${NOMCOL[i]}"${i === s ? ' checked' : ''}></label>`).join('')}</fieldset>`;
let oculto = guarda.get('oculto') || false;
let ses = guarda.get('sesion'), V = null, pest = 'banco', modo = 'inicio', tid, sinRed = false;
let form = { elegidas: guarda.get('coleccion') || [], cfg: guarda.get('montos') || {}, h: '', code: '', ocupados: [] };
let pagoLink = null, escLink = null, moneda = guarda.get('moneda') || '', cerrando = '';

// Una sola pantalla a la vez: si hay una jugada o una ventana abierta, lo demás espera su turno.
let dicho = ''; const tapado = () => activo || abierta;
const toast = (m) => { if (tapado()) { dicho = m; return; } const e = $('#toast'); e.textContent = m; try { e.hidePopover?.(); e.showPopover?.(); } catch {} clearTimeout(tid); tid = setTimeout(() => { $('#toast').textContent = ''; }, 3200); };
const abrir = (h, fijo) => { if (tapado()) return void pendientes.push(() => abrir(h, fijo)); $('#toast').textContent = ''; $('#dlg').innerHTML = h + (fijo ? '' : '<button data-a="cerrar" style="width:100%">Cerrar</button>'); if (!$('#dlg').open) $('#dlg').showModal(); $('#dlg').scrollTop = 0; };
const cerrar = () => $('#dlg').open && $('#dlg').close();
const falla = (m) => { const e = (abierta && $('#ev .err')) || $('#dlg[open] .err') || $('#app .err'); if (e) { e.textContent = m; e.scrollIntoView({ block: 'nearest' }); } else toast(m); };
const api = async (d) => {
  const r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d), signal: AbortSignal.timeout(12000) });
  const j = await r.json(); if (!r.ok) throw Object.assign(new Error(j.error || 'Algo falló'), { n: r.status }); return j;
};
const T = (id) => V.tab.find((t) => t.id === id), J = (id) => V.pl.find((p) => p.id === id);
const aqui = () => T(V.yo.tab), plata = (c, t = aqui()) => dinero(t, c);
const otros = () => V.pl.filter((p) => p.id !== V.yo.id && !p.out);
const ops = (l, s) => l.map(([v, t]) => `<option value="${esc(v)}"${v === s ? ' selected' : ''}>${esc(t)}</option>`).join('');
const optJ = (s) => ops(otros().map((p) => [p.id, `${p.n} (${HEROES[p.h][0]})`]), s);
const C = (id) => CARTAS.concat(V.cartas).find((c) => c[0] === id);
const n = (id) => { const s = $('#' + id).value.replace(/[,\s$]/g, ''), m = /^(\d*\.?\d+)([kKmM]?)$/.exec(s); return m ? m[1] * ({ k: 1e3, m: 1e6 }[m[2].toLowerCase()] || 1) : NaN; };
const pista = (t) => (t.ini >= 1e6 ? 'Ejemplo: 500K o 2M' : 'Cantidad');
const campo = (id, et, v = '', extra = '') => `<label class="f">${et}<input id="${id}" inputmode="text" autocomplete="off" value="${esc(v)}" ${extra}></label>`;
const nom = (id) => (id ? esc(J(id).n) : 'Banco');

let ocupado = false, llave = null, mudo = guarda.get('mudo') || false;
silencio(mudo); for (const e of ['pointerdown', 'keydown']) document.addEventListener(e, despierta, { passive: true });
// Si se corta la señal, el reintento usa la misma llave y el banco no cobra dos veces.
const op = async (o, bien) => {
  if (ocupado || (activo && o.t !== 'cerrar')) return; ocupado = true;
  const s = JSON.stringify(o); if (llave?.s !== s) llave = { s, k: Date.now().toString(36) + Math.random().toString(36).slice(2) };
  try {
    const r = await api({ a: 'op', code: ses.code, tok: ses.tok, op: o, k: llave.k }); llave = null;
    if (!['cerrar', 'dado', 'elige', 'toca'].includes(o.t)) cerrar(); const vio = r.vista.ev && r.vista.ev.id !== visto; const luego = () => { if (vio && (r.pago || r.folio)) return; if (r.pago && V.tx.some((x) => x.f === r.folio)) return abrir(`<h2>Pagaste ${plata(r.pago)}</h2><p>Se repartió entre varios. Cada parte sale en Movimientos.</p>`); if (r.folio) return recibo(r.folio); const m = typeof bien === 'function' ? bien(r) : bien; if (m && !vio) toast(m); }; luego.turno = bien === turno; recibe(r.vista, luego);
  } catch (e) { if (e.n) llave = null; falla(e.n ? e.message : 'Sin conexión con el banco. Vuelve a tocar para reintentar'); }
  ocupado = false;
};

const noticia = (x) => x.m.replace('{$}', () => plata(x.c || 0));
// Avisos que solo te tocan a ti. Lo que ve toda la mesa sale en la pantalla completa.
const TITULO = { trato: 'Intercambio' }, cola = [];
let sonando = 0;
const sigue = () => { clearTimeout(sonando); if (tapado() || $('#dlg').open) { sonando = setTimeout(sigue, 500); return; } const x = cola.shift(), e = $('#alerta'); sonando = 0; if (!x) { e.hidden = true; e.hidePopover?.(); return; } e.hidden = false; e.className = x[0]; e.innerHTML = `<b>${TITULO[x[0]]}</b><span>${esc(x[1])}</span><button data-a="sigue" aria-label="Cerrar aviso">×</button>`; try { e.hidePopover?.(); e.showPopover?.(); } catch {} sonando = setTimeout(sigue, 4500); };
const alerta = (k, m) => { cola.push([k, m]); if (!sonando) sigue(); };

// --- Pantalla completa de la mesa. Mientras dura una jugada nadie puede tocar otra cosa.
let finEv = 0, corta = null, porAbrir = 0, vacaVista = 0, vacaDe = '';
let activo = false, visto = 0, nuevas = [], abierta = false, pendientes = [];
let cerro = -1e9;
const tapa = () => { const e = $('#ev'); e.classList.toggle('sigue', e.open || performance.now() - cerro < 80); abierta = true; if (e.open) e.close(); e.showModal(); }, destapa = () => { abierta = false; if ($('#ev').open) { cerro = performance.now(); $('#ev').close(); } };
$('#ev').addEventListener('cancel', (e) => e.preventDefault());
$('#dlg').addEventListener('cancel', (e) => { if ($('#dlg [data-reto],#dlg [data-toque]')) e.preventDefault(); }); // los retos son obligatorios
$('#ev').addEventListener('close', () => { if (abierta && !$('#ev').open) $('#ev').showModal(); });
// Quién le paga a quién, dónde cayó cada ficha y qué se compró: con dibujos y pocas palabras. El texto completo queda para lectores de pantalla.
const cara2 = (id) => { const p = id && J(id); if (id === '*') return cabezas(V.pl.filter((z) => !z.out).map((z) => z.id)); return `<figure>${p ? icono(p.h) : `<i class="bco">${D.banco}</i>`}<figcaption>${p ? (p.id === V.yo.id ? 'Tú' : esc(p.n)) : 'Banco'}</figcaption></figure>`; };
const sinNombres = (m) => V.pl.reduce((s, p) => s.split(p.n).join('•'), m);
const loteDe = (m, t0, l) => { if (l && TD(l[0])?.cat?.[l[1]]) { const t = TD(l[0]); return { t, e: t.cat[l[1]], i: l[1] }; } let r = null; if (/ (avanza|retrocede|sigue preso|sacó dobles|no se mueve)|Se saltó|intercambio/.test(m)) return r; for (const t of [t0, ...V.tab.filter((x) => x !== t0)]) t.cat.forEach((e, i) => { if (m.includes(e.n) && (!r || e.n.length > r.e.n.length)) r = { t, e, i }; }); return r; };
const CHIP = [[/puede comprarla por (.+)$/, (m) => `Libre por ${m[1]}`], [/está libre, pero en la primera/i, () => 'Libre desde la segunda vuelta'], [/su propiedad|propiedad suya/, () => 'Es suya'], [/hipotecada/, () => 'Hipotecada: no paga'], [/ganó la subasta de .* por (.+)$/, (m) => `¡Ganó la subasta! ${m[1]}`], [/^[^%¡]* compró [^%]* por (.+)$/, (m) => `¡Comprada! ${m[1]}`], [/ compró [^%]* gratis$/, () => '¡Comprada gratis!'], [/ le va a pagar (.+?) a (.+?): /, (m) => `Paga ${m[1]} a ${m[2]}`]];
const LUGAR = [[/^¡Suben las rentas/, 'auge'], [/cárcel|preso|Zona Negativa/i, 'carcel'], [/Salida|Inicio/, 'salida'], [/impuesto|aduana|multa/i, 'impuesto'], [/subasta/i, 'martillo'], [/gema/i, 'guante'], [/bancarrota/, 'crisis'], [/intercambio/, 'trato'], [/Parada Libre/, 'coche'], [/hotel/i, 'hotel'], [/casa/i, 'casa'], [/carta/i, 'suerte'], [/artefacto/i, 'escudo'], [/estrella/, 'corona']];
const cabezas = (ids, cl = '', cs) => `<div class="cabs ${cl}">${ids.map((id) => J(id) && `<figure>${icono(J(id).h)}<figcaption>${id === V.yo.id ? 'Tú' : esc(J(id).n)}</figcaption>${cs ? `<b class="cs3 ${cs[id] < 0 ? 'neg' : ''}">${cs[id] ? (cs[id] < 0 ? '−' : '+') + plata(Math.abs(cs[id])) : ''}</b>` : ''}</figure>`).filter(Boolean).join('')}</div>`;
const CHIPS = { regalo: 'Escoge una libre', energia: 'Poder listo', gema: 'Gema gratis', rompe: 'Perdió una gema', redada: 'A la cárcel', dormido: 'Pierde un turno', apagon: 'Sin poder' }, conCastigo = ['mayor', 'mision'];
// Evento sorpresa: para quién es, qué pasa y cuánto toca.
const PARA = { todos: 'Para todos', algunos: 'Para algunos', uno: 'Para una persona' };
const dibEv = (x, m) => {
  const { k, fase, ids = [], eq, s, meta, modo } = x.e, [, para, t, ic] = EVENTOS.find((e) => e[0] === k), yo = ids.includes(V.yo.id), tn = tono(k), mal = fase === 'pierde' || tn === 'malo', q = modo && modo !== 'lana' && x.e.q && V.duenos.find((z) => z.id === x.e.q);
  const chip = q || x.e.n ? 'Sale a subasta' : mal ? (tn === 'malo' ? CHIPS[k] || '' : yo ? 'Te toca pagar' : 'Pagan') : fase === 'gana' ? (yo ? '¡Ganaste!' : '¡Ganaron!') : k === 'mision' ? (yo ? 'Es para ti' : '') : fase === 'nada' ? 'Nadie gana ni pierde' : fase === 'reto' ? (BOTON.includes(k) ? 'Prepara el dedo' : ELIGE[k] ? 'Vas a escoger' : 'Prepara tu dado') : CHIPS[k] || '';
  const n = x.e.n ? x.e.n : x.e.res ? x.e.res : k === 'mision' && fase === 'reto' ? MISIONES[x.e.m] : k === 'meta' ? (fase === 'reto' ? `Sumen ${meta}` : `${s} de ${meta}`) : k === 'mayor' && s ? `Sacó ${s}` : x.e.tab ? T(x.e.tab).n : '';
  return `<div class="esce even ${mal ? 'malo' : tn} ${fase}"><p class="oir">${esc(m)}</p><small class="para">${fase === 'pierde' && tn === 'reto' ? 'Castigo' : `${TONOS[tn]}. ${PARA[para]}`}</small><div class="gran3"><i></i>${D[modo && modo !== 'lana' ? 'martillo' : fase === 'pierde' && tn === 'reto' ? 'crisis' : ic]}</div><b class="tit3">${t}</b>${n ? `<em class="num3">${esc(n)}</em>` : ''}${eq && fase === 'reto' ? `<div class="vs3">${cabezas(eq[0])}<b>VS</b>${cabezas(eq[1])}</div>` : ids.length ? cabezas(ids.length === 1 && x.e.cs ? Object.keys(x.e.cs).sort((a, b) => (b === ids[0]) - (a === ids[0])) : ids, ids.length === 1 && !x.e.cs ? 'solo' : '', x.e.cs) : ''}${x.c && !x.e.cs ? `<strong class="cuanto ${fase === 'reto' ? '' : mal ? 'menos' : 'mas'}">${fase === 'reto' ? '' : mal ? '−' : '+'}${plata(x.c)}</strong>` : ''}${fase === 'reto' && x.e.pena ? `<small class="pena">${conCastigo.includes(k) ? 'Si pierdes, castigo' : `Si pierdes, pagas ${plata(x.e.pena)}`}</small>` : ''}${chip ? `<em class="chip3">${chip}</em>` : ''}</div>`;
};
// Lo que viene: cuánto falta para el siguiente evento, o cómo va el reto y cuánto tiempo le queda.
const falta = () => Math.max(0, Math.ceil(((V.sorp?.resta || 0) - (Date.now() - V.t0)) / 1000)), mmss = (s) => (s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'Ya casi');
const reloj3 = () => `<strong class="rel3" data-falta>${mmss(falta())}</strong>`;
const sorteoEv = () => {
  const s = V.sorp; if (!s || V.pl.filter((p) => !p.out).length < 2) return ''; const r = s.r;
  if (!r) return `<section class="reto3 esp">${dib('cofre')}<div><b>Siguiente evento</b>${reloj3()}</div></section>`;
  const [, , t, ic] = EVENTOS.find((e) => e[0] === r.k), van = (ids) => ids.map((id) => J(id) && `<span class="${r.faltan.includes(id) ? '' : 'ya'}">${icono(J(id).h)}<b>${r.faltan.includes(id) ? '?' : r.el ? '✓' : r.pts[id] ?? 0}</b><span class="oir">${esc(J(id).n)}</span></span>`).filter(Boolean).join(''), todos = V.pl.filter((p) => !p.out).map((p) => p.id), suma = Object.values(r.pts).reduce((a, b) => a + b, 0), mia = r.k === 'mision' && r.a === V.yo.id;
  return `<section class="reto3 act">${dib(ic)}<div><b>${r.k === 'mision' ? (mia ? 'Tu misión' : `Misión de ${nom(r.a)}`) : t}</b>${reloj3()}${r.k === 'mision' ? `<p>${MISIONES[r.m]}${r.m === 'fondo' ? `, mínimo ${plata(r.min)}` : ''}</p>` : ''}<small><span class="pos">Ganas ${plata(r.c)}</span> <span class="neg">${conCastigo.includes(r.k) ? 'Pierdes: castigo' : `Pierdes ${plata(r.pena)}`}</span></small>${r.k === 'meta' ? `<div class="bar"><i class="p0" style="flex:${Math.min(suma, r.meta) || 0.01}"></i><i style="flex:${Math.max(0, r.meta - suma)}"></i></div><small>${suma} de ${r.meta}</small>` : ''}</div>${mia && !r.dd ? `<button class="go" data-a="ve" data-v="${r.m === 'gema' ? 'gemas' : 'bolsa'}">${r.m === 'gema' ? 'Ver gemas' : 'Ver fondos'}</button>` : r.van ? (r.van.includes(V.yo.id) || (r.va && !r.va.includes(V.yo.id)) || V.yo.out ? '' : '<button class="go" data-a="toque">¡Tocar!</button>') : miDado(r) && r.faltan.includes(V.yo.id) ? `<button class="go" data-a="abreReto">${r.el ? 'Escoger' : 'Tirar mi dado'}</button>` : r.k === 'mision' ? '' : r.eq ? `<div class="van vs">${van(r.eq[0])}<em>VS</em>${van(r.eq[1])}</div>` : `<div class="van">${van(todos)}</div>`}</section>`;
};
// El dado o el botón del reto sale solo en cuanto se quita el aviso. Es obligatorio: no se puede cerrar y a toda la mesa le sale.
let tiro3 = { id: 0, t: 0 }; const RUEDA = 1950;
const miDado = (r) => !!(r?.dd || r?.el) && !V.yo.out && (r.k === 'mision' || !r.va || r.va.includes(V.yo.id));
const pideToque = () => {
  const r = V?.sorp?.r, dado = !V?.fin && miDado(r), boton = !V?.fin && !!r?.van && (!r.va || r.va.includes(V.yo.id)) && !V.yo.out, d = $('#dlg').open && $('#dlg [data-toque],#dlg [data-reto]');
  if (d && (!(dado || boton) || (d.dataset.reto || d.dataset.toque) !== String(r.id))) { cerrar(); return; }
  if (d) { if (dado) reto4(); else if (r.van.includes(V.yo.id) && !d.classList.contains('ya')) { d.classList.add('ya'); d.querySelector('h2').textContent = 'Ya tocaste'; d.querySelector('button').disabled = true; d.querySelector('p').textContent = 'Esperando a los demás'; } return; } if (!(dado || boton) || tapado() || V.sub) return; if ($('#dlg').open) cerrar();
  if (boton) return abrir(`<div data-toque="${r.id}" class="toque3"><h2>¡Toca ya!</h2>${reloj3()}<button data-a="toque" aria-label="Tocar">${D.rayo}</button><p>${r.k === 'ultimo' ? `El último paga ${plata(r.pena)}. Los demás cobran ${plata(r.c)}.` : `El primero cobra ${plata(r.c)}. Quien no toque, paga.`}</p><div class="err" role="alert"></div></div>`, 1);
  const [, para, t] = EVENTOS.find((e) => e[0] === r.k);
  abrir(`${mundo()}<div data-reto="${r.id}" class="even reto4"><div class="cab4"><small class="para">Reto. ${PARA[para]}</small>${reloj3()}</div><b class="tit3">${t}</b><div class="meta4" data-p="meta" aria-live="polite"></div><div class="caras4" data-p="caras"></div><div class="foro4" data-p="dado"></div><small class="pena">${r.k === 'mision' && r.a !== V.yo.id ? `Juega por ${plata(r.c)}. Si pierde, castigo` : `Ganas ${plata(r.c)}. ${conCastigo.includes(r.k) ? 'Si pierdes, castigo' : `Si pierdes, pagas ${plata(r.pena)}`}`}</small><div class="err" role="alert"></div></div>`, 1); reto4();
};
// Pone al día la pantalla del reto sin volver a tirar los dados que ya rodaron.
const reto4 = () => {
  const r = V?.sorp?.r, e = $('#dlg [data-reto]'); if (!(r?.dd || r?.el) || !e) return; if (r.el) return elige4(r, e); if (r.dd[V.yo.id] && tiro3.id === r.id && tiro3.t > performance.now()) tiro3.t = performance.now(); const y = V.yo.id, mio = r.dd[y], rueda = mio && tiro3.id === r.id && performance.now() - tiro3.t < RUEDA, ve = (id) => (r.dd[id] && !(id === y && rueda) ? r.pts[id] : null), p = (k) => e.querySelector(`[data-p=${k}]`), pinta4 = (k, h) => { const z = p(k); if (z.dataset.h !== h) { z.dataset.h = h; z.innerHTML = h; } };
  const cara = (id) => J(id) && `<figure class="${ve(id) === null ? '' : 'ya'}">${icono(J(id).h)}<b>${ve(id) ?? '?'}</b><figcaption>${id === y ? 'Tú' : esc(J(id).n)}</figcaption></figure>`, van = (l) => `<div class="cab5">${l.map(cara).filter(Boolean).join('')}</div>`, va = (r.va || V.pl.map((q) => q.id)).filter((id) => J(id) && !J(id).out), suma = (l) => l.reduce((a, id) => a + (ve(id) || 0), 0);
  if (r.k === 'meta') { const s = suma(va); pinta4('meta', `<b class="big4">${s}<small> de ${r.meta}</small></b><div class="bar4"><i style="width:${Math.min(100, (s / r.meta) * 100)}%"></i></div>`); }
  else pinta4('meta', `<em class="num3">${r.k === 'cerca' ? `Acércate al ${r.num}` : PISTA[r.k]}</em>`);
  if (r.eq) { const eq = r.eq.map((l) => l.filter((id) => va.includes(id))), par = eq[0].length === eq[1].length, n = (l) => (par ? suma(l) : l.length ? (suma(l) / l.length).toFixed(1) : 0); pinta4('caras', `<div class="eq4">${eq.map((l) => `<div><strong>${n(l)}</strong>${par ? '' : '<small>promedio</small>'}${van(l)}</div>`).join('<b>VS</b>')}</div>`); }
  else pinta4('caras', r.k === 'mision' ? '' : van(va));
  if (r.k === 'mision' && r.a !== y) { const d = r.dd[r.a]; pinta4('caras', van([r.a])); pinta4('dado', d ? `<div class="mesa3">${d.map((n) => dado3(n)).join('')}</div><strong class="res4">Sacó ${d[0] + d[1]}</strong>` : `<strong class="res4">Le toca tirar a ${nom(r.a)}</strong>`); return; }
  const k = mio ? 'ya' : 'tira', z = p('dado'); if (z.dataset.k === k) { const f = z.querySelector('.res4'); if (f && !rueda) f.hidden = false; return; } z.dataset.k = k;
  if (!mio) { z.innerHTML = `<button data-a="tiraReto" class="btn4">${D.dados}<b>¡Tira!</b></button>`; return; }
  z.innerHTML = `<div class="mesa3">${mio.map((n) => dado3(n).replace(/aria-label="[^"]*"/, `aria-label="Sacaste ${n}"`)).join('')}</div><strong class="res4"${rueda ? ' hidden' : ''}>Sacaste ${mio[0] + mio[1]}</strong>`;
  if (rueda) { lanza(z, mio, performance.now() - tiro3.t); setTimeout(() => { if ($('#dlg [data-reto]')) { reto4(); suena('turno'); } }, RUEDA + 40); }
};
// Retos de escoger: botones grandes. De los demás solo se ve si ya escogieron.
const DIBOP = { moneda: ['escudo', 'moneda'], cofres: ['cofre', 'cofre', 'cofre'], robar: ['trato', 'bolsa'] };
const elige4 = (r, e) => {
  const y = V.yo.id, mio = r.el[y], va = (r.va || V.pl.map((q) => q.id)).filter((id) => J(id) && !J(id).out), pinta = (k, h) => { const z = e.querySelector(`[data-p=${k}]`); if (z.dataset.h !== h) { z.dataset.h = h; z.innerHTML = h; } };
  pinta('meta', `<em class="num3">${PISTA[r.k]}</em>`); pinta('caras', `<div class="cab5">${va.map((id) => `<figure class="${r.faltan.includes(id) ? '' : 'ya'}">${icono(J(id).h)}<b>${r.faltan.includes(id) ? '?' : '✓'}</b><figcaption>${id === y ? 'Tú' : esc(J(id).n)}</figcaption></figure>`).join('')}</div>`);
  const ya = mio !== undefined; pinta('dado', `<div class="ops4 o-${r.k} n${r.op.length}">${r.op.map((t, i) => `<button data-a="eligeReto" data-v="${i}" class="c${i}${mio === i ? ' si' : ''}" ${ya ? 'disabled' : ''}>${DIBOP[r.k] ? D[DIBOP[r.k][i]] : r.k === 'cable' ? '<i></i>' : ''}<b>${esc(t)}</b></button>`).join('')}</div>${ya && r.faltan.length ? '<small class="esp4">Esperando a los demás</small>' : ''}`);
};
const cruza = (x, ya, ms) => {
  const p = J(x.de), t = x.ir.slice(0, 2).map(T); if (!p || !t[0] || !t[1]) return; const [de, a] = t.map((z) => { const [c1, c2] = tinte(z.id); return { tapa: caratula(z.ed, z.id), n: esc(z.n), c1, c2 }; });
  $('#ev .viaje')?.style.setProperty('--r', `${Math.max(0, Math.round(ms - 350 - ya))}ms`); if (ya < 700) suena(x.ir[2] ? 'puerta' : 'portal'); portal($('#ev'), { tipo: x.ir[2], de, a, ficha: icono(p.h) }, ya, ms);
};
const dibuja = (x, m) => {
  if (x.k === 'evento') return dibEv(x, m);
  const oir = `<p class="oir">${esc(m)}</p>`, p = J(x.de), t = p ? T(p.tab) : aqui(), mio = (id) => id === V.yo.id || id === '*', lim = sinNombres(m);
  if (x.ir && p && T(x.ir[1])) return `<div class="esce viaje ${x.ir[2] ? 'pta' : 'cir'}">${oir}<div class="portal"><i></i>${caratula(T(x.ir[1]).ed, x.ir[1])}<span class="llega">${icono(p.h)}</span></div><b class="tit3">${esc(T(x.ir[1]).n)}</b>${x.c ? `<strong class="cuanto mas">+${plata(x.c)}</strong>` : ''}${/Remontada/.test(m) ? '<em class="chip3">¡Remontada! Cobra doble</em>' : ''}</div>`;
  if (x.k === 'pago' && x.c) { let { a, b, p: por } = x; if (a === undefined) { const entra = /cobr|recib|gan[aó]|paga \S+ a /i.test(lim); a = entra ? '' : x.de; b = entra ? x.de : ''; por = ''; }
    const s = mio(a) ? 'menos' : mio(b) ? 'mas' : ''; return `<div class="esce paga">${oir}<div class="quienes">${cara2(a)}<span class="rio">${D.billetes.repeat(3)}</span>${cara2(b)}</div><strong class="cuanto ${s}">${s === 'menos' ? '−' : s ? '+' : ''}${plata(x.c)}</strong>${por || !/^• (pagó|cobró) .+ (al|del) banco$/.test(lim) ? `<em class="chip3">${esc(por || (/ en Salida/.test(lim) ? 'Salida' : m))}</em>` : ''}${/Remontada/.test(m) ? '<em class="chip3">¡Remontada! Cobra doble</em>' : ''}</div>`; }
  const q = ['turno', 'compra', 'cobro', 'subasta'].includes(x.k) && loteDe(lim, t, x.l);
  if (q) { const c = CHIP.find(([r]) => r.test(m)), g = FRANJA[q.e.col] || FRANJA[9], due3 = due(q.t.id, q.i); return `<div class="esce lote3">${c ? oir : ''}<div class="lote" style="--g:${g[0]};--gt:${g[1]}"><span class="fr">${esc(q.e.n)}</span>${foto(q.t, q.i) || `<i class="hue">${q.e.k === 'f' ? D.tren : q.e.k === 's' ? D.servicio : due3?.h > 4 ? D.hotel : D.casa}</i>`}${p ? `<span class="llega">${icono(p.h)}</span>` : ''}</div><em class="chip3">${esc(c ? c[1](c[0].exec(m)) : m)}</em></div>`; }
  const i = LUGAR.find(([r]) => r.test(lim))?.[1] || { compra: 'escritura', cobro: 'bolsa', carta: 'suerte', turno: 'dados', subasta: 'martillo', auge: 'auge', crisis: 'crisis', pago: 'billetes' }[x.k] || 'dados';
  return `<div class="esce suelta"><div class="gran3"><i></i>${D[i]}${p ? `<span class="llega">${icono(p.h)}</span>` : ''}</div><b class="tit3">${esc(m)}</b></div>`;
};
// Los textos de las cartas de expansión vienen en la escala de 1,500: aquí salen en tu moneda.
const montoDe = (x) => plata(aComun(aqui(), escala(aqui().ini, x)));
const enPlata = (s) => String(s).replace(/\b\d{2,3}\b|(?<=Le das |Compras por )1\b/g, (m) => montoDe(Number(m)));
const breve = (x) => { const v = escala(aqui().ini, x); return v >= 1e6 ? v / 1e6 + ' M' : v >= 1e4 ? v / 1e3 + ' K' : v.toLocaleString('es-MX'); };
const etiqueta = (k) => (x, corta) => (k === 'loteria' ? (corta ? x[0].split(':')[0] : x[2] > 9 ? x[0].replace(/\d+/, dinero(INTER, x[2] * 100)) : x[0]) : x[2] > 9 ? x[0].replace(/\d+/, corta ? breve(x[2]) : montoDe(x[2])) : x[0]);
const DELAEXP = ['Parada Libre', 'Corrupción', 'Súper corrupción', 'Todo a la Venta'];
const DUELE = /^Renta|impuesto|cárcel|^Carta|Ruleta|Lotería|chasquido|corrup/i;
const toca = (ev, dif = 0, triste = false) => {
  finEv = Date.now() + ev.falta + ev.d; // si el celular se durmió y ya pasó, no se queda enseñando algo viejo
  corta?.(); corta = null; clearTimeout(porAbrir);
  if ($('#dlg [data-toque],#dlg [data-reto]')) cerrar(); const p = J(ev.de); activo = true; clearTimeout(sonando); sonando = 0; $('#alerta').hidden = true; $('#alerta').hidePopover?.();
  setTimeout(() => navigator.vibrate?.(80), Math.max(0, ev.falta));
  const abre = () => { corta = escena(ev, { suena: (k, x) => suena(k === 'final' ? cualSuena(ev, V.yo.id, dif, triste) : k, x), caja: $('#ev'), fondo: ev.lin.some((x) => x.k === 'evento') ? mundo() : '', curso: () => curso(tono(ev.lin.find(arranca).e.k)), magia: (t) => { const tn = tono(ev.lin.find(arranca).e.k); if (t < 600) suena({ bueno: 'gemas', malo: 'doom', reto: 'bruja' }[tn]); magia($('#ev .curso'), tn, t); }, ...(ev.lin.every((x) => x.k === 'evento') ? { quien: 'Banco de héroes', icono: `<span class=bco3>${D.banco}</span>` } : { quien: p.n, icono: icono(p.h) }), linea: noticia, dibuja: (x, m) => dibuja({ de: ev.de, ...x }, m), texto: (s) => s, etiqueta, monta: cruza }, () => { corta = null; activo = false; fin(); }); tapa(); };
  ev.cartas = ev.cartas.map((c) => (DELAEXP.includes(c.m) ? { ...c, x: enPlata(c.x) } : c));
  if (ev.falta > 80) { const t = performance.now(), f = ev.falta; porAbrir = setTimeout(() => { ev.falta = f - (performance.now() - t); abre(); }, f - 60); } else abre();
};
const firma = (q) => (q ? JSON.stringify([q.o, q.s, q.v]) : ''), marca = (b, i) => `<i hidden data-lote="${b}" data-i="${i}" data-f="${esc(firma(due(b, i)))}"></i>`;
// El final: una sola vez en cada celular. El botón de la pantalla final lo repite.
let festejo = guarda.get('festejo') || '';
const enFin = (c) => (V.tab.length > 1 ? dinero(INTER, c) : plata(c)), ganan = () => lugares(V.ranking, V.gano, V.gana);
const fiesta = () => {
  festejo = V.code; guarda.set('festejo', festejo); pendientes = []; nuevas = []; cola.length = 0; dicho = ''; podio($('#ev'), ganan(), { dinero: enFin, icono: (id) => icono(J(id).h), nombre: (id) => J(id).n, yo: V.yo.id }); tapa(); cerrar(); suena('gana'); navigator.vibrate?.([80, 60, 80, 60, 300]);
  confeti($('#ev'), 2500);
};
const final = () => { const l = ganan(); return `<section class="finp"><h2>${dib('corona')}Podio final</h2>${V.ranking[0].id === V.gano ? `<p>${nom(V.gano)} ganó con una carta de victoria.</p>` : ''}${l.map((r) => { const ps = V.ranking.find((x) => x.id === r.id).l || []; return `<article class="panel pf"><div class="pfc"><em class="med m${r.lugar}">${r.lugar}</em>${icono(J(r.id).h)}<b>${nom(r.id)}</b><strong>${enFin(r.t)}</strong></div><div class="bar" aria-hidden="true">${barra(r)}</div><div class="mos3">${partes3(r, enFin)}</div>${ps.length ? `<details><summary>${ps.length} ${ps.length === 1 ? 'propiedad' : 'propiedades'}</summary>${ps.map((q) => `<div class="pq"><i style="background:${(FRANJA[q.col] || FRANJA[9])[0]}"></i><span>${esc(q.n)}</span>${q.p < 100 ? `<em>${q.p} %</em>` : ''}<b>${enFin(q.v)}</b></div>`).join('')}</details>` : ''}</article>`; }).join('')}</section><div class="stack"><button class="go" data-a="podOtra">Ver el podio otra vez</button><button data-a="salir">Salir de la mesa</button></div>`; };
const fin = () => {
  if (V?.fin && $('#ev').open && $('#ev .pod')) return pinta();
  destapa(); pinta(); if (V?.fin && V.ranking && festejo !== V.code) { fiesta(); return; }
  if (V?.yo.rul.length && !V.fin && !V.yo.out) { espera(V.yo.rul[0], V.ruedas[V.yo.rul[0]], { caja: $('#ev'), icono: icono(V.yo.h), etiqueta }); return tapa(); }
  despacha(); if (!V) return; ponViva(); pideToque();
  const cb = $('#dlg').open && $('#dlg [data-cobro]'), van = V.req.filter((r) => r.a === V.yo.id).map((r) => r.id).join(); if (cb && cb.dataset.cobro !== van) { if (van) A.cobro(); else { cerrar(); toast('Ya no debes nada'); } }
  const lo = $('#dlg').open && $('#dlg [data-lote]')?.dataset, ql = lo && due(lo.lote, num(lo.i)); if (lo && firma(ql) !== lo.f) { if (ql && merc(ql.id).hay) A.entrarle(ql.id); else { cerrar(); toast(ql ? `Te ganaron: ya no queda nada de ${ql.n}` : 'Esa propiedad volvió a quedar libre'); } }
  const vd = $('#dlg').open && $('#dlg [data-vaca]')?.dataset.vaca; if (vd) { if (merc(vd).hay) A.entrarle(vd); else { cerrar(); toast('Te ganaron: ya no queda nada'); } }
  if (V.vaca && V.vaca.k !== vacaVista && !V.fin && !V.yo.out) { const sigue = V.vaca.id === vacaDe; vacaVista = V.vaca.k; vacaDe = V.vaca.id; const q = V.duenos.find((x) => x.id === vacaDe); if (q && !sigue && !$('#dlg').open && merc(q.id).hay && !(q.s || { [q.o]: 100 })[V.yo.id]) A.entrarle(q.id); }
  cartasN();
};
// Lo que espera sale de uno en uno: el siguiente cuando cierras el anterior.
const despacha = () => { while (pendientes.length && !tapado() && !$('#dlg').open) pendientes.shift()(); if (dicho && !tapado() && !$('#dlg').open) { const m = dicho; dicho = ''; toast(m); } };
$('#dlg').addEventListener('close', () => { if (!V || $('#dlg').open || tapado()) return; despacha(); cartasN(); pideToque(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#dlg[open] [data-reto],#dlg[open] [data-toque]')) e.preventDefault(); }, true);
const cartasN = () => { if (nuevas.length && !tapado() && !$('#dlg').open) { const n = nuevas; nuevas = []; abrir(`<h2>${n.length > 1 ? 'Te tocaron estas cartas' : 'Te tocó esta carta'}</h2><p>Solo tú las ves.</p>${n.map((id) => naipe2(naipeExp(id))).join('')}`); }
};
const recibe = (v, luego) => {
  const a = V; V = v; V.t0 = Date.now(); if (luego) { if (luego.turno) pendientes = pendientes.filter((x) => !x.turno); pendientes.push(luego); }
  if (llave && v.yo.llave === llave.k) { llave = null; if ($('#dlg').open) cerrar(); }
  const dif = a ? v.yo.bal - a.yo.bal : 0, triste = dif < 0 && DUELE.test(v.tx.find((x) => x.a === v.yo.id && x.b !== x.a)?.por || '');
  const m = v.yo.most, viejas = v.ev?.de === v.yo.id && v.ev.id !== visto ? 0 : a && m.length >= a.yo.most.length && a.yo.most.every((x, i) => x === m[i]) ? a.yo.most.length : 0; if (a) nuevas.push(...m.slice(viejas));
  if (a) {
    for (const k of Object.keys(ARTEFACTOS)) { const x = a.art?.[k]?.o, z = v.art?.[k]?.o; if (x === z) continue; if (z === v.yo.id) pendientes.push(() => A.arte(k, 1)); else if (x === v.yo.id && z) pendientes.push(() => abrir(`<h2>${nom(z)} te quitó ${ARTEFACTOS[k][0]}</h2><div class="centro">${dib(ARTEFACTOS[k][1])}</div><p>Le salió el mismo artefacto en el dado.</p>`)); }
    if (v.toca === v.yo.id && !v.espera && (a.toca !== v.yo.id || a.espera) && !v.fin && !v.yo.out && v.pl.length > 1) pendientes.push(() => navigator.vibrate?.([90, 60, 90])); // los dados se abren solos: eso avisa
    const i = v.tratos.find((x) => x.a === v.yo.id && !a.tratos.some((y) => y.id === x.id)); if (i) alerta('trato', J(i.de).n + ' te propone un intercambio');
    if (v.req.some((x) => x.a === v.yo.id && !a.req.some((y) => y.id === x.id))) { navigator.vibrate?.(200); if (!v.ev || v.ev.id === visto) suena('cobran'); }
  }
  if (v.ev && v.ev.id !== visto) { visto = v.ev.id; if (!a) pinta(); toca(v.ev, dif, triste); } else { if (activo && !v.ev && Date.now() > finEv + 400) { corta?.(); corta = null; clearTimeout(porAbrir); activo = false; } if (dif) suena(dif > 0 ? 'entra' : triste ? 'paga' : 'sale'); if (!activo) fin(); }
  if (escLink) { const l = escLink; escLink = null; pendientes.push(() => desdeEsc(l)); }
  if (pagoLink) { const l = pagoLink; pagoLink = null; pendientes.push(() => desdeLink(l)); }
  despacha();
};
const sondear = async () => {
  if (ses && !document.hidden && !ocupado) {
    try {
      const r = await api({ a: 'ver', code: ses.code, tok: ses.tok, v: V?.v, b: V?.b }); if (sinRed) { sinRed = false; toast('Conexión recuperada'); }
      if (!r.igual && !ocupado && (!V || r.v > V.v)) recibe(r); else if (r.inv && V && !ocupado) enVivo(r);
    } catch (e) {
      if (e.n === 404 || e.n === 400) { form.code = ses.code; ses = null; V = null; guarda.set('sesion', null); modo = 'inicio'; pinta(); toast(e.message); } else if (!sinRed) { sinRed = true; toast('Sin conexión con el banco. Reintentando'); }
    }
  }
  setTimeout(sondear, 1000);
};
// Lo que sigue después de mover la ficha: se abre solo, sin buscar botones.
const turno = () => {
  const y = V.yo, t = aqui(), c = t.cas?.[y.pos]; if (V.fin || y.rul.length || y.jail) return;
  if (y.sal) return A.salida(); if (y.carta) return A.pest('cartas');
  pest = 'banco'; pinta(); scrollTo(0, 0); if (y.ubica && !t.cas) return A.donde();
  if (!y.usa || c === undefined) return; if (typeof c === 'number' && !due(t.id, c)) return A.escri(String(c)); if (V.req.some((r) => r.a === y.id)) return A.cobro();
  if (hayOp()) A.irCasilla();
};

const enlace = (h, x, t) => `${SITIO}#pagar-${h}${x ? `-${x}-${t}` : ''}`;
const desdeLink = (m) => {
  const p = V.pl.find((q) => q.h === m[1] && !q.out);
  if (!p) return toast('Ese personaje no está en esta mesa'); if (p.id === V.yo.id) return toast('Ese es tu propio código de cobro');
  const t = TD(m[3]), c = m[2] && t ? aComun(t, Number(m[2])) : 0;
  if (!c) return A.pagar(p.id);
  abrir(`<h2>Pagar a ${esc(p.n)}</h2><div class="tick"><span>Vas a transferir</span><div class="big">${plata(c)}</div><dl><dt>Cobro en ${esc(t.n)}</dt><dd>${dinero(t, c)}</dd></dl></div><div class="err" role="alert"></div><button class="go" data-a="pagalink" data-v="${p.id}" data-w="${Number(m[2])}" data-x="${t.id}" style="width:100%;margin-bottom:8px">Confirmar pago</button>`);
};
// Códigos pegados en el tablero: esc = escritura, cas = casilla, maz = mazo, acc = acción del banco.
const RE = /^#(esc|cas|maz|acc|caj)-([A-Za-z0-9-]+)(?:_([a-z0-9]+))?$/;
const num = (v) => (/^\d+$/.test(v) ? Number(v) : v);
// Qué cambia en un tablero: las mismas reglas que usa el banco para cobrar.
const cambia = (t, f, n = 99) => `<div class="cambia">${adapta(t, f, V?.exp).slice(0, n).map(([i, a, b]) => `<div>${dib(i)}<span><b>${esc(a)}</b>${esc(b)}</span></div>`).join('')}</div>`;
const enT = (t) => (x) => dinero(t, aComun(t, x)), vistosT = () => { const v = guarda.get('juegos'); return v?.code === V.code ? v.l : []; };
const estreno = () => { const t = aqui(); return vistosT().includes(t.id) ? '' : `<section class="panel estreno"><h2>Estás en ${esc(t.n)}</h2><div class="trae">${adapta(t, enT(t), V.exp).slice(1, 5).map((x) => `<span>${dib(x[0])}${esc(x[1])}</span>`).join('')}</div><div class="row"><button class="f blue" data-a="juego" data-v="${t.id}">Ver todo</button><button class="f" data-a="yaVi">Entendido</button></div></section>`; };
const juegoNuevo = (ed) => { const e = EDICIONES.find((x) => x.id === ed); if (!e) return toast('Código desconocido'); abrir(`<h2>Reconocí ${esc(nomEd(e))}</h2><p>Todavía no está en esta mesa. ${V.creador ? 'Si lo agregas, el banco usa sus reglas.' : 'El administrador puede agregarlo.'}</p>${cambia(deCaja(ed))}${V.creador && !V.fin ? `<button class="go" data-a="mastab" data-v="${ed}" style="width:100%;margin:12px 0 8px">Agregar a la mesa</button>` : ''}`); };
const desdeEsc = ([, k, ed, id]) => {
  if (k === 'acc') return ['salida', 'pagar', 'cobrar', 'banco', 'carcel', 'trato', 'irTab', 'ficha', 'poder'].includes(ed) ? pideAcc(ed) : toast('Código desconocido');
  if (k === 'maz' && ed === 'destino') return pregunta('¿Sacar una carta de Destino cósmico?', 'irSaca', 'Sacar carta');
  const t = V.yo.tab && aqui().ed === ed ? aqui() : V.tab.find((x) => x.ed === ed); if (!t) return juegoNuevo(ed); if (k === 'caj') return A.juego(t.id);
  if (t.id !== V.yo.tab) return abrir(`<h2>Este código es de ${esc(t.n)}</h2><p>Tú estás en ${esc(aqui().n)}.</p><div class="err" role="alert"></div><p>Cambias de tablero al pasar por Salida, con una carta o con tu poder.</p>`);
  if (k === 'maz') { const m = (MAZOS[ed] || []).find((x) => x.id === id); return m ? pregunta(`¿Sacar una carta de ${esc(m.n)}?`, 'especial', 'Sacar carta', id) : toast('Ese mazo no está cargado'); }
  if (k === 'cas') return t.cas?.[id] === undefined ? toast('Esa casilla no existe') : pregunta(`¿Caíste en ${esc(nomCas(t, t.cas[id], Number(id)))}?`, 'caigoCas', 'Sí, caí aquí', id);
  const i = num(id), q = due(t.id, i), e = escritura(t, i); if (!e) return toast('Esa escritura no existe');
  if (q && q.o === V.yo.id) return A.prop(q.id);
  if (q) return abrir(`<h2>${esc(q.n)} es de ${nom(q.o)}</h2><p>Si caíste aquí, se calcula la renta y todos reciben el aviso.</p><div class="err" role="alert"></div><div class="stack"><button class="go" data-a="caigo" data-v="${id}">Caí aquí</button><button data-a="escri" data-v="${id}">Solo ver la tarjeta</button></div>`);
  if (V.toca !== V.yo.id && V.tiro?.p !== V.yo.id && !V.yo.ubica) return A.escri(id);
  op({ t: 'caigo', tab: t.id, i }, () => { A.escri(id); });
};
const pideAcc = (a) => (a === 'ficha' ? pregunta('¿Usar una ficha de giro?', a, 'Girar') : a === 'carcel' && !V.yo.jail ? pregunta('¿Vas a la cárcel?', 'carcel', 'Sí, voy') : A[a]());
const leeHash = (h = location.hash) => { const lim = () => { if (location.hash) history.replaceState(null, '', location.pathname); }, e = RE.exec(h); if (e) { lim(); if (V) desdeEsc(e); else if (ses) escLink = e; else toast('Primero entra a una mesa y vuelve a leer el código'); return; } const m = /^#pagar-([a-z]+)(?:-(\d+(?:\.\d+)?)-(t\d|int))?$/.exec(h); if (!m) return; lim(); if (V) desdeLink(m); else pagoLink = m; };

const recibo = (f) => {
  const x = V.tx.find((t) => t.f === f); if (!x) return;
  const sale = x.a === V.yo.id, yo = TD(sale ? x.ta : x.tb) || aqui(), el = x.a && x.b ? TD(sale ? x.tb : x.ta) : null, cam = x.a === x.b;
  abrir(`<div class="tick" id="tick"><b>Comprobante de ${cam ? 'cambio de divisas' : x.a && x.b ? 'transferencia' : 'operación con el banco'}</b><div class="big">${dinero(yo, x.c)}</div><dl><dt>Folio</dt><dd>${x.f}</dd><dt>Fecha</dt><dd>${new Date(x.t).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })}</dd>${cam ? `<dt>De</dt><dd>${esc(yo.n)}</dd><dt>A</dt><dd>${esc(el.n)}</dd>` : `<dt>De</dt><dd>${nom(x.a)}</dd><dt>Para</dt><dd>${nom(x.b)}</dd>`}<dt>Concepto</dt><dd>${esc(x.por)}</dd>${x.uso ? x.uso.map(([k, c]) => `<dt>Salió de ${esc(TD(k).n)}</dt><dd>${dinero(TD(k), c)}</dd>`).join('') : ''}${el && el.id !== yo.id ? `<dt>${cam ? 'Recibiste' : sale ? 'Recibe' : 'Pagó'} en ${esc(el.n)}</dt><dd>${dinero(el, x.c)}</dd><dt>Tipo de cambio</dt><dd>${dinero(yo, aComun(yo, yo.ini / 15))} = ${dinero(el, aComun(yo, yo.ini / 15))}</dd>` : ''}</dl></div><button class="blue" data-a="compartir" data-v="tick" style="width:100%;margin-bottom:8px">Compartir comprobante</button>`);
};

// Tablero de la entrada: 6 casillas por lado con los colores de siempre.
const TABLERO = (() => {
  const L = [['#7b4a2d', '#7b4a2d', '', '#a6dcf5', '#a6dcf5', '#a6dcf5'], ['#d63a8e', '#d63a8e', '', '#f28c1e', '#f28c1e', '#f28c1e'], ['#d6131c', '#d6131c', '', '#ffdf2b', '#ffdf2b', '#ffdf2b'], ['#17803d', '#17803d', '', '#0a4fa3', '#0a4fa3', '#6b3fa0']];
  const lado = (l, k) => `<g transform="rotate(${k * 90} 55 55)"><rect x=".5" y="93.5" width="16" height="16"/>${l.map((c, i) => `<rect x="${16.5 + i * 12.83}" y="93.5" width="12.83" height="16"/>${c ? `<rect x="${16.5 + i * 12.83}" y="93.5" width="12.83" height="4.6" fill="${c}"/>` : `<circle cx="${22.9 + i * 12.83}" cy="102" r="3.2" fill="#d6131c" stroke="none"/>`}`).join('')}</g>`;
  return `<svg viewBox="0 0 110 110"><g fill="#f4fbf3" stroke="#14202c" stroke-width=".55"><rect x=".5" y=".5" width="109" height="109" rx="2" fill="#bfe3cc"/>${L.map(lado).join('')}</g></svg>`;
})();
const PIEZAS = 'globo hotel casa tren mascota guante dados'.split(' ');
const entrada = () => `<header class="ent"><div class="ent-e" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<u class="trozo z${i}"></u>`).join('')}<div class="ent-t">${TABLERO}</div>${PIEZAS.map((k) => `<span class="p-${k}">${dib(k)}</span>`).join('')}</div><h1>Banco de héroes</h1><p>Turista y Monopoly en un solo mundo</p></header>`;
const casCod = (v) => { const x = String(v || '').toUpperCase(); return [0, 1, 2, 3, 4].map((i) => `<i${i === Math.min(x.length, 4) ? ' class="ya"' : ''}>${esc(x[i] || '')}</i>`).join(''); };
document.addEventListener('input', (e) => { if (e.target.id === 'codigo') $('#casCod').innerHTML = casCod(e.target.value); });
const portada = () => `<header class="ent fina">${dib('mascota')}<h1>Banco de héroes</h1></header>`;
// Se elige por familia. Antes de entrar a la mesa los montos van en dinero de Monopoly clásico.
const elijeHeroe = () => {
  const f = form.fam || 'V', k = form.h, p = PODERES[k], pesos = (s) => esc(llena(s, (x) => '$' + x));
  return `<h3 class="elige">Elige tu personaje</h3><div class="caras" role="group" aria-label="Familias">${Object.entries(FAMILIAS).map(([i, t]) => `<button type="button" data-a="familia" data-v="${i}" aria-pressed="${i === f}">${t}</button>`).join('')}</div>
  <div class="hero">${Object.entries(PODERES).filter(([, x]) => x.f === f).sort((a, b) => (b[1].caja || 0) - (a[1].caja || 0)).map(([i, x]) => { const o = form.ocupados.find((z) => z[0] === i); return `<button type="button" data-a="heroe" data-v="${i}" aria-pressed="${k === i}" style="--c:${x.c}">${icono(i)}${x.n}<small>${o ? 'Es de ' + esc(o[1]) : x.t}</small></button>`; }).join('')}</div>
  ${p ? `<div class="panel poder" id="elegido"><div class="fila">${icono(k)}<div><small>${p.n}</small><b>${p.t}</b></div></div><p>${pesos(p.d)}</p>${Object.entries(FAMILIAS).map(([i, t]) => `<p><b>Además, en ${t}:</b> ${pesos(textoFamilia(k, i))}</p>`).join('')}<p class="mut">${cuando(k)} Una vez por vuelta: se recarga al cobrar Salida. Las cantidades se convierten a cada tablero.</p></div>` : ''}`;
};
const datosYo = () => `<h2>Tú</h2>${campo('nombre', 'Tu nombre', form.nombre, 'maxlength="18"')}${elijeHeroe()}<label>PIN de 4 números, para volver desde otro celular<input id="pin" inputmode="numeric" maxlength="4" autocomplete="off" value="${esc(form.pin || '')}"></label><div class="err" role="alert"></div>`;
// --- Portadas de las cajas
const caratula = (ed, tid) => {
  const e = EDICIONES.find((x) => x.id === ed) || EDICIONES.at(-1), mia = guarda.get('fotos')?.[ed]?.caja, id = tid && `${tid}_caja`, v = id && V?.fotos?.[id];
  if (v) { const s = propias.get(id + v); return `<span class="tapa"><img data-foto="${id}" alt=""${s ? ` src="${s}"` : ''}></span>`; }
  if (mia) return `<span class="tapa"><img src="${mia}" alt=""></span>`;
  if (CAJA[ed]) return `<span class="tapa real"><img src="ic/${CAJA[ed]}.webp" alt=""></span>`;
  const [f, b, k, i] = DIBUJO[e.id] || DIBUJO.otra;
  return `<span class="tapa dibu" style="--f:${f};--b:${b};--k:${k}" aria-hidden="true">${dib(i)}<b>${e.marca === 'Otro' ? 'Otro juego' : e.marca}</b></span>`;
};
const conFoto = (e) => (CAJA[e.id] || guarda.get('fotos')?.[e.id]?.caja ? 0 : 1);
const cajas = (hace) => ['Turista', 'Monopoly', 'Otro'].map((m) => `<h2 class="cajas-t">${m}</h2><div class="cajas">${EDICIONES.filter((e) => e.marca === m).sort((a, b) => conFoto(a) - conFoto(b)).map(hace).join('')}</div>`).join('');
const sinMarca = (e) => e.n[0].toUpperCase() + e.n.slice(1);
const INI = {
  inicio: () => `${entrada()}<main class="ent-m"><section class="ent-c"><h2 id="codt">Entra con el código de la mesa</h2><div class="cod"><div id="casCod" aria-hidden="true">${casCod(form.code)}</div><input id="codigo" aria-labelledby="codt" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="5" value="${esc(form.code)}"></div><div class="err" role="alert"></div><button class="go" data-a="buscar">Entrar a jugar</button></section><button class="ent-n" data-a="ir" data-v="crear">${dib('mesa')}<span><b>Crear una mesa</b><small>Tú serás el administrador</small></span></button><div class="ent-d"><button data-a="escanear">${dib('qr')}Escanear código</button><button data-a="reglas">${dib('regla')}Leer las reglas</button></div></main>`,
  unir: () => `${portada()}<main><p><b>Mesa ${esc(form.code)}</b></p><div class="cajas">${form.tableros.map((n) => `<div class="caja">${caratula(EDICIONES.find((e) => nomEd(e) === n)?.id)}<b>${esc(n)}</b></div>`).join('')}</div><p class="mut">¿Ya estabas jugando? Elige tu mismo personaje y escribe tu PIN.</p>${datosYo()}<div class="stack"><button class="go" data-a="unirme">Entrar a la mesa</button><button data-a="ir" data-v="inicio">Regresar</button></div></main>`,
  crear: () => `${portada()}<main><section><h2>¿Cuáles tienes?</h2><p>Marca los que van a jugar hoy. El primero que marques es donde empiezan todos.</p><button data-a="escanear" style="width:100%">Escanear un código del juego</button>${cajas((e) => { const k = form.elegidas.indexOf(e.id); return `<label class="caja"><input type="checkbox" id="e-${e.id}" data-ed="${e.id}"${k >= 0 ? ' checked' : ''}>${caratula(e.id)}<b>${sinMarca(e)}</b>${e.nota ? `<small>${e.nota}</small>` : ''}${k >= 0 ? `<i class="num">${k ? k + 1 : 'Empiezan aquí'}</i>` : ''}</label>`; })}</section>
  ${form.elegidas.length ? `<section><h2>Una tarjeta por tablero</h2><p>Todos empiezan igual. La app reparte el dinero y nadie cuenta billetes.</p>${form.elegidas.map((id, n) => { const us = form.elegidas.slice(0, n + 1).reduce((a, z) => [...a, simbolo(EDICIONES.find((x) => x.id === z), a)], []), e = { ...EDICIONES.find((x) => x.id === id), sg: us[n] }, c = form.cfg[id] || {}; return `<div class="cfg"><div class="cfg-t">${caratula(id)}<b>${e.marca === 'Otro' ? '' : e.marca + ' '}${e.n}</b></div>${e.ini ? `<p class="arr">Cada quien empieza con <b>${dinero(e, aComun(e, (ARRANQUE[Math.min(form.elegidas.length, 4) - 1] / form.elegidas.length) * (form.exp?.venta ? 2150 / 1500 : 1) * e.ini / 1500))}</b> en esta tarjeta</p>` : ''}<details${e.ini ? '' : ' open'}><summary>${e.ini ? 'Mis billetes son distintos' : 'Dinero que dice tu caja'}</summary><div class="row">${campo('ini-' + id, 'Dinero inicial', c.ini ?? e.ini ?? '', `data-c="ini" data-e="${id}"`)}${campo('sal-' + id, 'Cobro por Salida', c.sal ?? e.sal ?? '', `data-c="sal" data-e="${id}"`)}</div><span class="mut">${e.ini ? (e.ok === 2 ? 'Dato confirmado en varias fuentes.' : 'Dato de una sola fuente: revísalo.') : 'No hay dato confiable: cópialo de tu instructivo.'} ${e.sal ? '' : 'Si no sabes el de Salida, déjalo vacío y se calcula.'}</span></details><details><summary>Cómo se juega aquí</summary>${cambia(deCaja(id))}</details><label class="boton" style="margin-top:10px">${dib('camara')}${guarda.get('fotos')?.[id]?.caja ? 'Cambiar la foto de mi caja' : 'Poner foto de mi caja'}<input type="file" accept="image/*" data-caja="${id}"></label></div>`; }).join('')}</section>${datosYo()}` : '<div class="err" role="alert"></div>'}
  ${form.elegidas.length > 1 ? `<section id="ruta"><h2>Ruta de los tableros</h2><p>Todos empiezan en el 1. Usa las flechas para cambiar el orden.</p>${filas(form.elegidas, (id) => nomEd(EDICIONES.find((e) => e.id === id)), 'sube')}${casillaFija(form.fija !== 0)}</section>` : ''}
  ${form.elegidas.length ? `<section><h2>Expansiones digitales</h2><p>No necesitas comprarlas. También puedes agregarlas a media partida.</p>${EXPANSIONES.map((e) => `<label class="ed"><input type="checkbox" data-exp="${e[0]}"${form.exp?.[e[0]] ? ' checked' : ''}><span>${e[1]}</span><small>${e[2]}</small></label>`).join('')}</section>` : ''}
  <div class="stack"><button class="go" data-a="crear"${form.elegidas.length ? '' : ' disabled'}>Crear mesa</button><button data-a="ir" data-v="inicio">Regresar</button></div></main>`,
};

// --- Tu poder
const cent = (x) => aComun(aqui(), escala(aqui().ini, x)), sinPagar = () => V.yo.ofe.includes('f03');
// Cuánto pone el banco por tus vales, y por tu poder si se activa solo, en un pago de c.
const valeDe = (k, c) => (sinPagar() ? 0 : Math.min(c, Math.round(cent(V.yo.vale?.[k] || 0))));
const ahorro = (c) => { const v = valeDe('compra', c); return sinPagar() ? 0 : v + (V.yo.h === 'dedal' && V.yo.pow && c - v >= Math.round(cent(PODERES.dedal.v[1])) ? Math.min(c - v, Math.round(cent(PODERES.dedal.v[0]))) : 0); };
const notaAhorro = (c) => { const a = ahorro(c); return a ? `<p class="pos"><b>Tu poder paga ${plata(a)}. Tú pones ${plata(c - a)}.</b></p>` : ''; };
const traes = () => { const y = V.yo, l = Object.entries(y.vale || {}).map(([k, x]) => `${montoDe(x)} ${VALES[k]}`); if (y.blanco) l.push('dos dados blancos en tu próximo tiro'); if (y.voltea) l.push('rumbo fijo para cuando tus dados te manden para atrás'); if (y.mas > 0) l.push(`+${y.mas} en tu próximo tiro`); return l; };
const textosPoder = (h, t) => `<p>${esc(llena(textoAqui(h, t), montoDe))}</p><p><b>Además, en ${esc(t.n)}:</b> ${esc(llena(textoExtra(h, t), montoDe))}</p>`;
const tuPoder = (sin) => {
  const y = V.yo, p = PODERES[y.h], l = traes(), ya = y.pow;
  return `<section class="panel poder"><div class="fila">${icono(y.h)}<div><small>Tu poder</small><b>${p.t}</b></div><em class="${ya ? 'si' : ''}">${ya ? 'Listo' : 'Usado'}</em></div>${textosPoder(y.h, aqui())}<p class="mut">${ya ? cuando(y.h) : aqui().cas ? 'Se recarga cuando cobres Salida.' : 'Se recarga cuando des la vuelta y cobres Salida.'}</p>${l.length ? `<p><b>Ya traes:</b> ${esc(l.join('; '))}.</p>` : ''}${ya && p.cu === 'boton' && !sin ? `<button class="go" data-a="poder"${y.sal || y.rul.length ? ' disabled' : ''}>Usar poder</button>` : ''}</section>`;
};
// Botón para la renta: dice cuánto te ahorras.
const conPoder = (c) => {
  const y = V.yo; if (!y.pow || sinPagar() || !['iron', 'gato', 'cap'].includes(y.h)) return ''; const r = c - valeDe('renta', c), x = Math.round(cent(PODERES[y.h].v[0])), a = Math.min(y.h === 'iron' ? Math.floor(r / 2) : r, x);
  return a > 0 ? `${PODERES[y.h].t}: ${y.h === 'gato' ? 'volado por' : 'ahorras'} ${plata(a)}` : '';
};
const poderesMesa = () => `<section class="panel"><h2>Poderes de la mesa</h2>${V.pl.filter((p) => !p.out).map((p) => `<details class="pod"><summary>${icono(p.h)}<span><b>${PODERES[p.h].t}</b><small>${esc(p.n)}, ${PODERES[p.h].n}</small></span><em class="${p.pow ? 'si' : ''}">${p.pow ? 'Listo' : 'Usado'}</em></summary>${textosPoder(p.h, T(p.tab))}</details>`).join('')}</section>`;

// Propiedades con las que puedes saldar una renta, en las cajas que lo permiten.
const conQue = (r) => { const w = V.duenos.find((q) => q.id === r.prop); return w && !w.s && !r.venta && r.a === V.yo.id && V.yo.bal < r.c && reglaDe(T(w.b)).entrega ? V.props.filter((q) => q.b === w.b && !q.h && !q.s) : []; };
const cobros = (solo) => V.req.filter((r) => !solo || r.a === V.yo.id).map((r) => {
  const mio = r.de === V.yo.id, renta = r.prop && !r.venta;
  if (mio) return `<div class="li"><div>Esperando a ${nom(r.a)}<br><span class="mut">${esc(r.por)}</span></div><strong>${plata(r.c)}</strong>${renta && V.exp.parada && !V.duenos.find((q) => q.id === r.prop)?.s ? `<button data-a="perdona" data-v="${r.id}">Cambiar por giro</button>` : ''}<button data-a="cancela" data-v="${r.id}">Cancelar</button></div>`;
  const bt = (w, x, t) => `<button class="f" data-a="acepta" data-v="${r.id}" data-w="${w}" data-x="${x}">${t}</button>`;
  const debo = r.c - Math.round((r.c * (r.mio || 0)) / 100), pod = renta && conPoder(debo), val = renta ? valeDe('renta', debo) : 0;
  return `<div class="ask"><b class="qp3">${J(r.de) ? icono(J(r.de).h) : dib('banco')}${nom(r.de)} te cobra</b><div class="big" style="font-size:36px">${plata(r.c - Math.round((r.c * (r.mio || 0)) / 100))}</div>${esc(r.por)}${r.mio ? `<p style="margin:8px 0 0">La renta es de ${plata(r.c)}, pero tu ${r.mio} % se te queda.</p>` : ''}${val ? `<p style="margin:8px 0 0">Tu vale paga ${plata(val)}.</p>` : ''}<div class="row">${renta && tengoArte(6) ? bt('arte', '', 'Usar el Escudo: no pagas') : ''}<button class="f blue" data-a="acepta" data-v="${r.id}">Pagar</button>${r.auto ? (debo > V.yo.bal ? '<button class="f" data-a="pest" data-v="props">Vender algo</button><button class="f" data-a="quiebra">Bancarrota</button>' : '') : `<button class="f" data-a="rechaza" data-v="${r.id}">Rechazar</button>`}${conQue(r).length ? `<button class="f" data-a="entrega" data-v="${r.id}">Pagar con una propiedad</button>` : ''}${pod ? bt('poder', '', pod) : ''}${renta && V.yo.held.includes('b18') ? bt('escudo', '', 'Usar Escudo') : ''}${renta ? V.yo.corr.filter((id) => cual(id)[3] === 'renta').map((id) => bt('corr', id, 'Usar ' + cual(id)[1])).join('') : ''}</div></div>`;
}).join('');
// --- Cartas de expansión
const cual = (id) => ({ g: BONO, k: CORRUPCION, s: SUPERC, f: OFERTAS })[id[0]].find((x) => x[0] === id);
const DEQUE = { g: ['Parada Libre', '#17803d'], k: ['Corrupción', '#f28c1e'], s: ['Súper corrupción', '#d6131c'], f: ['Todo a la Venta', '#ffdf2b'] };
const naipeExp = (id) => { const c = cual(id), [m, k] = DEQUE[id[0]]; return { m, c: k, t: c[1], x: enPlata(c[2]) }; };
const cartaExp = (id) => { const c = cual(id), [m, k] = DEQUE[id[0]], sola = c[3] === 'auto' ? 'Se activa sola' : c[3] === 'renta' ? 'Aparece al cobrarte renta' : c[7] === 'h' ? 'Activa todo el juego' : c[7] === 'v' ? (V.yo.vuelta < VUELTAS ? `Cuenta tras ${VUELTAS} Salidas. Llevas ${V.yo.vuelta}` : 'Lista para ganar') : ''; return `<div class="carx" style="--n:${k}"><div class="cab"><span>${m}</span><em>${RAREZA[c[4]]}</em></div><b>${c[1]}</b><p>${esc(enPlata(c[2]))}</p>${sola ? `<p class="mut">${sola}</p>` : ''}<div class="row">${sola ? '' : `<button class="f go" data-a="corrupta" data-v="${id}">Jugar</button>`}<button class="f" data-a="tira" data-v="${id}">Descartar</button></div></div>`; };
// Lo que pide una carta antes de jugarse. Devuelve null si no hay nada que escoger.
const libresDe = (t) => t.cat.map((_, i) => i).concat(V.exp.venta ? EXTRA.map((e) => e[0]) : []).filter((i) => !due(t.id, i));
const bloques = (t) => t.cat.map((s, i) => ({ s, i, d: due(t.id, i) })).filter(({ s, i, d }) => 'cd'.includes(s.k) && !d?.s && d?.o !== V.yo.id && t.cat.every((r, k) => k === i || r.col !== s.col || !'cd'.includes(r.k) || due(t.id, k)?.o === V.yo.id));
const pideHtml = (pid, ef, x) => {
  const t = aqui(), mp = V.props.filter((p) => !p.h && !p.s), sel = (id, et, l) => (l.length ? `<label>${et}<select id="${id}">${ops(l)}</select></label>` : null), P = (l) => l.map((q) => [q.id, q.n + (q.o && q.o !== V.yo.id ? ', de ' + J(q.o).n : '')]);
  const f = {
    rival: () => [sel('pa', '¿A quién?', otros().map((p) => [p.id, p.n]))], rivalo: () => [sel('pa', '¿A quién?', [['', 'A todos los rivales']].concat(otros().map((p) => [p.id, p.n])))],
    mia: () => [sel('pm', 'Mi propiedad', P(V.props.filter((p) => !p.s)))], suya: () => [sel('ps', 'Me quedo con', P(ajenas()))], libre: () => [sel('pl2', 'Propiedad sin dueño', libresDe(t).map((i) => [i, escritura(t, i).n]))],
    mialibre: () => [sel('pm', 'Doy', P(mp)), f.libre()[0]], trueque: () => [sel('pm', 'Doy', P(mp)), f.suya()[0]],
    dos: () => (mp.length < 2 || ajenas().length < 2 ? [null] : [`<p>Marca 2 tuyas y 2 del mismo rival.</p>${mp.map((p) => `<label class="ed"><input type="checkbox" data-pm="${p.id}"><span>${esc(p.n)}</span><small>Tuya</small></label>`).join('')}${ajenas().map((p) => `<label class="ed"><input type="checkbox" data-ps="${p.id}"><span>${esc(p.n)}</span><small>De ${nom(p.o)}</small></label>`).join('')}`]),
    casilla: () => [t.cas ? sel('pp', '¿A dónde vas?', t.cas.map((c, i) => [i, `${i + 1}. ${nomCas(t, c, i)}`]).filter(([i]) => i !== V.yo.pos && ((ef !== 'viaje' && x !== 'g10') || typeof t.cas[i] === 'number'))) : '<p>Mueve tu ficha en la mesa a la casilla que quieras.</p>'],
    grupo: () => [sel('pc', '¿Qué color?', [...new Set(t.cat.filter((q) => 'cd'.includes(q.k)).map((q) => q.col))].map((c) => [c, NOMCOL[c]]))],
    nivel: () => { const l = V.duenos.filter((q) => q.b === t.id), m = l.filter((q) => q.o === V.yo.id); return [l.length ? sel('pq', 'Propiedad', P(x[1] && m.length ? m : l)) : '<p>Nadie tiene propiedades: la carta no hace nada.</p>']; },
    gratis: () => [sel('pl2', '¿A cuál vas?', t.cat.map((q, i) => [i, q]).filter(([i, q]) => (x.i === undefined ? x.c.includes(q.col) : x.i === i)).map(([i, q]) => [i, q.n + (due(t.id, i) ? due(t.id, i).o === V.yo.id ? ', tuya' : ', de ' + J(due(t.id, i).o).n : ', gratis')]))],
    pasos: () => [sel('pz', '¿Cuántas casillas?', Array.from({ length: x === 1 ? 2 : x }, (_, i) => (x === 1 ? [1 - i, i ? 'Ninguna: tomo otra carta' : 'Avanzo 1'] : [i + 1, 'Avanzo ' + (i + 1)])))],
    bloque: () => [sel('pb', '¿Cuál tomas?', bloques(t).map(({ s, i, d }) => [d ? 's:' + d.id : 'l:' + i, s.n + (d ? ', de ' + J(d.o).n : ', del banco')]))],
    opcion: () => [sel('po', '¿Qué prefieres?', [[1, 'Pagar ' + montoDe(x)], [0, 'Perder tres turnos']])],
  }, r = f[pid]?.() || ['']; return r.includes(null) ? null : r.join('');
};
const leePide = (raiz) => { const v = (id) => $(raiz + ' #' + id)?.value, l = (k) => [...document.querySelectorAll(`${raiz} [data-${k}]:checked`)].map((e) => e.dataset[k]), b = v('pb'), nn = (x) => (x === undefined ? undefined : num(x)); return { a: v('pa'), mia: v('pm'), suya: b?.startsWith('s:') ? b.slice(2) : v('ps'), libre: b?.startsWith('l:') ? Number(b.slice(2)) : nn(v('pl2')), pos: nn(v('pp')), col: nn(v('pc')), cual: v('pq'), pasos: nn(v('pz')), si: nn(v('po')), mias: l('pm'), suyas: l('ps') }; };
const mazoDe = (id) => { if (!id.includes('/')) return { n: id[0] === 'c' ? 'Carta de la casa' : 'Destino cósmico', c: '#ffdf2b' }; const [b, m] = id.split('/'); return MAZOS[T(b).ed].find((x) => x.id === m); };
const cartaHtml = (c) => { const z = mazoDe(c[0]), x = Math.round(20000 * Math.abs(c[4] || 0)), p = { m: c[4] < 0 ? 'Pagas al banco' : 'Cobras del banco', e: c[4] < 0 ? 'Pagas a cada rival' : 'Cada rival te paga', r: 'El más rico te paga', k: 'Por cada casa pagas' }[c[3]]; return `<div class="naipe" style="--n:${z.c}"><div class="cab">${esc(z.n)}</div><div class="cue"><b>${esc(c[1])}</b><p>${esc(c[2])}</p>${p ? `<strong>${p} ${plata(x)}</strong>` : ''}</div></div>`; };

const jugarCarta = () => {
  const c = C(V.yo.carta), h = c[3] === 'X' ? pideHtml(c[4], c[5], c[6]) : '', y = V.yo;
  return `<h2>Te salió una carta</h2>${cartaHtml(c)}${c[0] === 'b21' ? `<label>¿A qué tablero vas?<select id="ct">${optT(y.tab)}</select></label>` : ''}${h || ''}<div class="err" role="alert"></div><div class="stack">${h === null ? '<p>Ahora no hay con qué usarla.</p><button class="go" data-a="jugar" data-v="nada">Dejarla sin efecto</button>' : `<button class="go" data-a="jugar">${c[3] === 'h' ? 'Guardar carta' : 'Jugar carta'}</button>${c[3] === 'X' && (!c[4] || ['bloque', 'trueque', 'suya'].includes(c[4]) || c[5] === 'carcel') ? '<button data-a="jugar" data-v="nada">No se puede usar: dejarla</button>' : ''}`}${y.h === 'cap' && y.pow ? '<button data-a="jugar" data-v="anular">Escudo: anular carta</button>' : ''}${y.h === 'strange' && y.pow ? '<button data-a="jugar" data-v="cambiar">Regresa el tiempo: cambiar carta</button>' : ''}${y.held.includes('b20') && otros().length ? `<label>Espejo mágico: pasar a<select id="cj">${optJ()}</select></label><button data-a="jugar" data-v="pasar">Pasar carta</button>` : ''}</div>`;
};

// --- Escrituras, billetes, tablero
const fajos = (t, c) => { const b = billetes(t, deComun(t, c)), f = 10 ** Math.max(0, Math.round(Math.log10(t.ini / 1500))), col = (d) => ['#f4f1e4', '#f7b7c5', '#f3e27a', '#9ed9a0', '#a9c8f0', '#f0b36b', '#d9a441'][Math.max(0, [1, 5, 10, 20, 50, 100, 500].findLastIndex((x) => x * f <= d))]; return `<div class="fajos">${b.l.map(([d, n]) => `<div class="bil${n > 999 ? ' largo' : ''}" style="--b:${col(d)}"><span>${dinero(t, aComun(t, d))}</span><b>×${n}</b></div>`).join('') || '<p class="mut">Sin billetes</p>'}</div>${b.r > 0 ? `<p class="mut">Sobran ${dinero(t, aComun(t, b.r))}: no hay billete tan chico en esta caja.</p>` : ''}`; };
// --- Casas y hoteles
const casitas = (q) => (!q?.h ? '' : `<span class="casitas" role="img" aria-label="${obra(q)}">${(q.hm || 5) === 1 ? D.rayo : q.h > 4 ? D.hotel : D.casa.repeat(q.h)}</span>`);
const pieza = (e) => e.hc > 0 && (e.hm || 5) > 1;
const colores2 = () => {
  const l = V.tab.flatMap((t) => [...new Set(V.props.filter((q) => q.b === t.id && q.i !== undefined && pieza(q)).map((q) => q.col))].map((col) => {
    const todas = t.cat.map((e, i) => ({ e, i })).filter(({ e }) => e.col === col && 'cdn'.includes(e.k)), g = FRANJA[col], mias = todas.map(({ e, i }) => ({ e, q: V.props.find((q) => q.b === t.id && q.i === i) })), falta = mias.filter((x) => !x.q), hs = mias.filter((x) => x.q && pieza(x.e)).map((x) => x.q.h), min = Math.min(...hs), max = Math.max(...hs), tope = mias[0].e.hm || 5, n = hs.filter((h) => h === min).length, c = mias.filter((x) => x.q?.h === min).reduce((a, x) => a + aComun(t, x.e.hc), 0);
    return `<div class="grupo" style="--g:${g[0]};--gt:${g[1]}"><div class="lotes">${mias.map(({ e, q }) => `<button ${q ? `data-a="prop" data-v="${q.id}"` : `data-a="escri" data-v="${t.cat.indexOf(e)}" data-w="${t.id}"`} class="${q ? '' : 'nada'}"><span class="fr">${casitas(q)}</span>${esc(e.n)}</button>`).join('')}</div>${falta.length ? `<p class="mut">Te ${falta.length > 1 ? 'faltan' : 'falta'} ${falta.map((x) => esc(x.e.n)).join(' y ')} para poder construir.</p>` : `<div class="row"><button class="f go" data-a="casas" data-v="${t.id}" data-w="${col}"${min >= tope ? ' disabled' : ''}>${min >= tope ? 'Ya está completo' : `Poner ${min === 4 ? (n > 1 ? n + ' hoteles' : 'un hotel') : n > 1 ? n + ' casas' : 'una casa'}: ${dinero(t, c)}`}</button>${max ? `<button class="f" data-a="casas" data-v="${t.id}" data-w="${col}" data-x="1">Vender</button>` : ''}</div>`}</div>`;
  }));
  return `<section class="panel" id="obras"><h2>Casas y hoteles</h2>${l.join('') || '<p>Junta todas las de un color y aquí le metes casas.</p>'}<div class="quedan"><span class="oir">Quedan en el banco:</span><span>${dib('casa')}${V.reserva[V.yo.tab][0]}<span class="oir"> casas</span></span><span>${dib('hotel')}${V.reserva[V.yo.tab][1]}<span class="oir"> hoteles</span></span></div></section>`;
};
// --- Divisas e inversiones
const TD = (id) => (id === 'int' ? INTER : T(id)), monedas = () => V.tab.map((t) => [t.id, t.n]).concat([['int', INTER.n]]), optD = (s) => ops(monedas(), s);
const sumaS = () => `<section class="suma">${oculto ? '<p class="mut">Saldo oculto.</p>' : `<div class="total"><span>Tu fortuna</span><b class="big">${dinero(INTER, viejo().bal + V.enProps + V.enInv)}</b></div><div class="mos3"><div>${dib('billetes')}<b>${dinero(INTER, viejo().bal)}</b><small>Dinero</small></div><div>${dib('hipoteca')}<b>${dinero(INTER, V.enProps)}</b><small>Propiedades</small></div><div>${dib('grafica')}<b>${dinero(INTER, V.enInv)}</b><small>Inversiones</small></div></div>`}</section>`;
const divisas = () => `${sumaS()}${lasTarj().map((k) => `<button class="cta" data-a="verTarj" data-v="${k}" style="--c1:${tinte(k)[0]};--c2:${tinte(k)[1]}"><b class="big">${enTarj(k)}</b><span>${esc(TD(k).n)}</span><i class="mt">${dib(tinte(k)[2])}<small>${cuenta4(k)}</small></i>${k === 'int' ? '' : `<small class="cuantas">${V.props.filter((q) => q.b === k).length} ${V.props.filter((q) => q.b === k).length === 1 ? 'propiedad' : 'propiedades'}</small>`}</button>`).join('')}`;
const cambiador = () => `<section class="panel" id="cambio"><h2>Convertir divisas</h2><label>Cambio de<select id="ce">${optD(form.ce)}</select></label><input class="amt" id="cx" inputmode="text" autocomplete="off" value="${esc(form.cx ?? '100')}" aria-label="Cantidad a convertir"><div class="row partes"><button class="f" data-a="parte" data-v="0.25">25 %</button><button class="f" data-a="parte" data-v="0.5">Mitad</button><button class="f" data-a="parte" data-v="1">Todo</button></div><button class="vuelta" data-a="voltea" aria-label="Intercambiar las monedas">${D.cambio || ''}</button><label>Recibo en<select id="cf">${optD(form.cf)}</select></label><div id="conv" aria-live="polite"></div><div class="err" role="alert"></div><div class="row"><button class="f go" data-a="cambiar">Convertir</button><button class="f" data-a="pagar3">Pagar a alguien</button></div></section>`;
const linea = (h, c) => { const a = Math.min(...h), b = Math.max(...h), n = Math.max(1, h.length - 1), P = h.map((v, i) => `${((i / n) * 100).toFixed(1)} ${(30 - ((v - a) / (b - a || 1)) * 26).toFixed(1)}`); return `<svg class="graf" viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true"><path d="M0 34L${P.join('L')}L100 34Z" fill="${c}" opacity=".16"/><path d="M${P.join('L')}${h.length < 2 ? 'L100 30' : ''}" fill="none" stroke="${c}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`; };
const valeF = (f) => { const q = V.yo.inv[f]; return !q ? 0 : f === 'ahorro' ? q.v : Math.floor(q.v * V.inv[f].p); };
const cambioPct = (x) => `<span class="${x < 0 ? 'neg' : 'pos'}">${x < 0 ? '▼' : '▲'} ${Math.abs(x).toLocaleString('es-MX', { maximumFractionDigits: 1 })} %</span>`;
// Termómetro, motivos y riesgo de cada precio.
// --- Bolsa en vivo. Un precio nuevo cada diez segundos.
const UN = 6, va = (h) => (h.length > 1 ? (h.at(-1) / h[Math.max(0, h.length - 1 - UN)] - 1) * 100 : 0), color3 = (h) => (h.at(-1) < h[0] ? '#d3202c' : '#12915c');
const estado = (m) => { const [a, b] = ANIMO[m.m] || ANIMO.calma; return `<p class="est3 ${m.m}"><b>${{ sube: '↗', baja: '↘' }[m.m] || '→'} ${a}</b><span>${b}</span></p>${m.n?.[0] ? `<p class="ult3">${cambioPct(m.n[0].x)} ${esc(m.n[0].t)}</p>` : ''}`; };
const nomInv = (k) => (GEMAS.find((g) => g[0] === k) || FONDOS.find((g) => g[0] === k))[1];
const cintaB = () => `<div class="cintb" aria-hidden="true"><div style="animation-delay:-${Date.now() % 34000}ms">${[0, 1].map(() => [...GEMAS, ...FONDOS.filter((x) => x[4])].map(([k, n]) => `<span>${n.replace(/^(Gema (del?|de la) |Fondo )/, '')} ${cambioPct(va(V.inv[k].h))}</span>`).join('')).join('')}</div></div>`;
const porque = () => `<details class="porque"><summary>¿Por qué suben y bajan?</summary><dl>${PORQUE.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></details>`;
const inversiones = () => { const puesto = Object.values(V.yo.inv).reduce((a, q) => a + q.c, 0) + misJoyas().reduce((a, x) => a + V.joya[x[0]].p / (V.joya[x[0]].digno ? 1.6 : 1.3), 0), g = V.enInv - puesto; return `<section class="panel" id="inver"><h2>Inversiones <em class="vivo">En vivo</em></h2>${cintaB()}${oculto ? '' : `<div class="total"><span>Traes invertido, con gemas y todo</span><b class="big">${plata(V.enInv)}</b>${puesto ? `<span class="${g < 0 ? 'neg' : 'pos'}">${g < 0 ? 'Vas perdiendo' : 'Vas ganando'} ${plata(Math.abs(g))}</span>` : ''}</div>`}
${FONDOS.map(([f, n, d, r, z]) => { const m = V.inv[f], h = m?.h, v = valeF(f); return `<div class="fondo"><div class="fila">${dib({ ahorro: 'alcancia', casas: 'casa', trenes: 'tren', hoteles: 'hotel' }[f])}<div><b>${n}</b><small>${r}</small></div><strong>${m ? m.p.toLocaleString('es-MX', { maximumFractionDigits: 1 }) + '<br>' + cambioPct(va(h)) : '+' + AHORRO + ' %'}</strong></div>${h ? linea(h, color3(h)) + estado(m) : `<p>${d}</p>`}${v && !oculto ? `<p><b>Tienes ${plata(v)}</b> <span class="mut">Pusiste ${plata(V.yo.inv[f].c)}</span></p>` : ''}<div class="row"><button class="f go" data-a="invertir" data-v="${f}">Meterle lana</button>${v ? `<button class="f" data-a="retirar" data-v="${f}">Sacar mi lana</button>` : ''}</div></div>`; }).join('')}${porque()}</section>`; };
const dibGema = (c) => dib(GEMAS.find((x) => x[4] === c)[0]);
const nGemas = (g) => V.yo.inv[g]?.v || 0, dI = (x) => dinero(INTER, x), misJoyas = () => JOYAS.filter(([k]) => V.joya[k]?.o === V.yo.id);
const gemas = () => `<section class="panel" id="gemas"><h2>Gemas del Infinito <em class="vivo">En vivo</em></h2>${cintaB()}<p>Compra las que quieras, cuantas veces quieras. Se mueven cada ${PULSO} segundos.</p>
${GEMAS.map(([g, n, , r, c]) => { const m = V.inv[g], v = nGemas(g); return `<div class="fondo"><div class="fila">${dibGema(c)}<div><b>${n}</b><small>${r < 10 ? 'Tranqui' : r < 16 ? 'Se mueve' : 'Agárrate'}</small></div><strong>${dI(Math.ceil(m.p) * 100)}<br>${cambioPct(va(m.h))}</strong></div>${linea(m.h, color3(m.h))}${estado(m)}${v ? `<p><b>Tienes ${v}</b>${oculto ? '' : `, ${v > 1 ? 'valen' : 'vale'} ${dI(Math.floor(v * m.p * 100))}. <span class="mut">Pagaste ${dI(V.yo.inv[g].c)}</span>`}</p>` : ''}<div class="row"><button class="f go" data-a="gema" data-v="${g}">Comprar</button>${v ? `<button class="f" data-a="gema" data-v="${g}" data-w="1">Vender</button>` : ''}</div></div>`; }).join('')}${porque()}
<div class="guante"><div class="fila">${dib('guante')}<b>El chasquido</b></div><p>Junta una de cada color y truena los dedos: cada rival te da ${CHASQUIDO} % de su lana. Gastas una de cada una.</p><div class="seis">${GEMAS.map(([g, , , , c]) => `<span class="${nGemas(g) ? '' : 'falta'}">${dibGema(c)}</span>`).join('')}</div><button class="go" data-a="chasq"${GEMAS.every(([g]) => nGemas(g)) ? '' : ' disabled'}>${GEMAS.every(([g]) => nGemas(g)) ? 'Tronar los dedos' : `Llevas ${GEMAS.filter(([g]) => nGemas(g)).length} de 6`}</button></div></section>
<section class="panel" id="tesoros"><h2>Tesoros</h2><p>Solo hay uno de cada uno. Te pagan cada vez que cobras Salida, pero cualquiera te los puede arrebatar pagando 30 % más.${V.sin ? ' Si eres digno, tienen que pagar 60 % más.' : ''}</p>${JOYAS.map(([k, n, p, r, i]) => { const j = V.joya[k], mio = j?.o === V.yo.id; return `<div class="fondo"><div class="fila">${tesoro(k)}<div><b>${n}</b><small>${j ? (mio ? 'Es tuyo' : 'Lo trae ' + nom(j.o)) + (j.digno ? (mio ? ' y eres digno' : ', que es digno') : '') : 'Nadie lo tiene'}</small></div><strong>+${dI(r * 100)}<br><small>por Salida</small></strong></div><div class="row">${mio ? `<button class="f" data-a="joya" data-v="${k}" data-w="1">Empeñar por ${dI(p * EMPENO)}</button>` : `<button class="f go" data-a="joya" data-v="${k}">${j ? 'Arrebatar' : 'Comprar'} por ${dI(j ? j.p : p * 100)}</button>`}</div></div>`; }).join('')}</section>`;
const socios = (q) => Object.entries(q.s || { [q.o]: 100 }).sort((a, b) => b[1] - a[1]), libreDe = (q) => 100 - socios(q).reduce((a, x) => a + x[1], 0), merc = (id) => V.mercado.find((x) => x.id === id) || { v: 0, hay: 0 };
const PAL = ['#0a5aa8', '#17803d', '#d6131c', '#e07a10', '#7b3fa0', '#0f8f8a', '#c2185b', '#5b6675'];
const pastel = (q) => { const l = libreDe(q); return `<div class="barra" role="img" aria-label="${esc(socios(q).map(([id, x]) => J(id).n + ' ' + x + ' %').join(', ') + (l ? ', libre ' + l + ' %' : ''))}">${socios(q).map(([id, x]) => `<span style="flex:${x};background:${PAL[V.pl.findIndex((p) => p.id === id) % 8]}">${x > 14 ? x + ' %' : ''}</span>`).join('')}${l ? `<span class="lib" style="flex:${l}">${l > 14 ? l + ' %' : ''}</span>` : ''}</div><p class="mut leye">${socios(q).map(([id, x]) => `<i style="background:${PAL[V.pl.findIndex((p) => p.id === id) % 8]}"></i>${id === V.yo.id ? 'Tú' : nom(id)} ${x} %`).join(' ')}${l ? ` <i class="lib"></i>Libre ${l} %` : ''}</p>`; };
// Botones de 10 en 10. Cada uno dice lo que cuesta esa parte.
const trozos = (tope, precio, a, v, cobra) => `<div class="trozos">${[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].filter((x) => x <= tope).map((x) => { const c = Math.max(1, Math.ceil((precio * x) / 100)); return `<button data-a="${a}" data-v="${v}" data-w="${x}"${!cobra && c > V.yo.bal + ahorro(c) ? ' disabled' : ''}><b>${x} %</b><small>${plata(c)}</small></button>`; }).join('')}</div>`;
const vaquitas = () => { const otras = V.duenos.filter((q) => merc(q.id).hay && !V.partes.some((x) => x.id === q.id)); return V.partes.length || otras.length ? `<section class="panel" id="vacas"><h2>Vaquitas</h2>${V.partes.map((x) => { const q = V.duenos.find((z) => z.id === x.id), hay = merc(x.id).hay; return `<div class="fondo"><div class="fila"><div><b>${esc(x.n)}</b><small>${x.o === V.yo.id ? 'Tú mandas aquí' : 'Manda ' + nom(x.o)}${x.mort ? '. Hipotecada' : ''}</small></div><strong>${oculto ? '••••' : plata(x.v)}<br><small>tu ${x.pct} %</small></strong></div>${pastel(q)}${x.venta ? `<p><b>Tienes ${x.venta} % a la venta.</b></p>` : ''}<div class="row">${hay ? `<button class="f go" data-a="entrarle" data-v="${x.id}">Comprar más</button>` : ''}<button class="f" data-a="mitajada" data-v="${x.id}">Vender mi parte</button></div></div>`; }).join('')}${otras.map((q) => `<div class="fondo"><div class="fila"><div><b>${esc(q.n)}</b><small>Queda ${merc(q.id).hay} %</small></div></div>${pastel(q)}<div class="row"><button class="f go" data-a="entrarle" data-v="${q.id}">Entrarle</button></div></div>`).join('')}</section>` : ''; };
const vaca = () => { const q = V.vaca && V.duenos.find((x) => x.id === V.vaca.id), hay = q && merc(q.id).hay; return hay ? `<div class="ask"><b>¡Vaquita! Queda ${hay} % de ${esc(q.n)}</b><p style="margin:6px 0 0">Se lo lleva el más rápido.</p><button class="go" data-a="entrarle" data-v="${q.id}" style="width:100%;margin-top:10px">Entrarle</button></div>` : ''; };
const lam = (k) => `<i class="dib">${LAMINAS[k]}</i>`, tesoro = (k) => dib(k === 'martillo' ? 'trueno' : k);
const loteria = () => { const S = RUEDAS.loteria.s, w = V.ruedas.loteria, tot = w.reduce((a, b) => a + b, 0), c = LOTE * 100, no = V.yo.lot || V.yo.bal < c; return `<section class="panel" id="loteria"><h2>Lotería Mexicana</h2><div class="total bote"><span>El bote lleva</span><b class="big">${dI(V.bote)}</b></div><p>El boleto cuesta ${dI(c)}, menos que cualquier gema. Un boleto por tiro de dados.</p><button class="go" data-a="loteria" style="width:100%"${no ? ' disabled' : ''}>${V.yo.lot ? 'Tira los dados para volver a jugar' : V.yo.bal < c ? 'No te alcanza' : `¡Corre y se va! ${dI(c)}`}</button><div class="tablita">${S.map((x, i) => `<div style="--g:${x[3]}"><small>${i + 1}</small>${lam(CARTAS_LOT[i])}<b>${x[0].split(':')[0]}</b><span>${esc(i === 7 ? 'todo el bote' : etiqueta('loteria')(x).split(': ')[1])}</span><em>${((w[i] / tot) * 100).toLocaleString('es-MX', { maximumFractionDigits: 1 })} %</em></div>`).join('')}</div></section>`; };
const CARAS = [['lana', 'Mi lana'], ['cambio', 'Cambiar'], ['fajos', 'Billetes'], ['bolsa', 'Invertir'], ['gemas', 'Gemas'], ['loteria', 'Lotería']]; let caraD = 'lana';
const cinta = (t) => { const L = t.cas.length, y = V.yo; const l = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((d) => { const c = t.cas[(y.pos + d + L) % L]; return [d, typeof c === 'number' ? FRANJA[t.cat[c].col][0] : c === 'S' ? '#d31d24' : '#dfe8e4', typeof c === 'number' && V.props.find((p) => p.b === t.id && p.i === c)]; }); return `<div class="cinta" aria-hidden="true"><div class="losas">${l.map(([d, g]) => `<span style="--g:${g}"${d ? '' : ' class="yo"'}></span>`).join('')}</div><div class="paradas">${l.map(([d, , q]) => `<span>${d ? casitas(q || null) : dib('coche')}</span>`).join('')}</div></div>`; };
const DEQ = [[/^Renta|^Cobro/, 'billetes'], [/^Compra de .*%/, 'trato'], [/^Compra/, 'hipoteca'], [/^Construir|^Vender const/, 'casa'], [/^Salida/, 'salida'], [/^Inversión|^Retiro/, 'grafica'], [/al banco de tu parte/, 'trato'], [/Gema|te paga$|^Empeño/, 'moneda'], [/^Lotería/, 'cofre'], [/^Cambio/, 'cambio'], [/impuesto/i, 'impuesto'], [/^Carta|^Destino/, 'cofre'], [/cárcel|Usurero/i, 'carcel'], [/ipoteca|^Liberar/, 'hipoteca'], [/inicial|Reparto|pozo/i, 'bolsa'], [/ubasta/, 'martillo']];
const fila = (x) => { const s = x.a === V.yo.id, cam = s && x.b === x.a, ic = DEQ.find(([r]) => r.test(x.por))?.[1] || (s ? 'enviar' : 'cobrar'); return `<button class="li" data-a="recibo" data-v="${x.f}">${dib(ic)}<div>${esc(x.por)}<br><span class="mut">${cam ? `De ${esc(TD(x.ta).n)} a ${esc(TD(x.tb).n)}` : s ? 'A ' + nom(x.b) : 'De ' + nom(x.a)}</span></div><strong class="${cam ? '' : s ? 'neg' : 'pos'}">${oculto ? '••••' : cam ? dinero(TD(x.tb), x.c) : (s ? '−' : '+') + plata(x.c)}</strong></button>`; };
// Color e icono de la tarjeta de cada tablero. Las cajas sin color propio usan el de su portada.
const TINTE = { 'm-super': ['#4f46e5', '#7a3cf0', 'banco'], 't-marvel3': ['#a21caf', '#5b21b6', 'escudo'], 't-fm': ['#0b7a75', '#1d4ed8', 'globo'], int: ['#15151f', '#3b2f7a', 'moneda'] };
const tinte = (k) => { const ed = k === 'int' ? 'int' : T(k).ed, d = DIBUJO[ed] || DIBUJO.otra; return TINTE[ed] || [`color-mix(in srgb,${d[0]} 62%,#1a1040)`, `color-mix(in srgb,${d[0]} 38%,#2a1a7a)`, d[3]]; };
const cuenta4 = (k) => { let h = 7; for (const c of V.code + V.yo.id + k) h = (h * 31 + c.charCodeAt(0)) % 9000; return 1000 + h; };
const topeG = (g, vende) => { if (vende) return Math.min(99, nGemas(g)); const b = GEMAS.find((x) => x[0] === g)[2]; let n = 0; while (n < 99 && cuestan(V.inv[g].p, b, n + 1) <= V.yo.bal) n++; return n; };
const ponViva = () => {
  const e = $('#dlg').open && $('#dlg [data-viva]'); if (!e || !V) return; const g = e.dataset.g, m = V.inv[g], foco = e.contains(document.activeElement) && document.activeElement.dataset, d = (h) => { e.innerHTML = h; if (foco) [...e.querySelectorAll('button')].find((b) => b.dataset.a === foco.a && b.dataset.v === foco.v && b.dataset.w === foco.w)?.focus(); };
  if (e.dataset.viva === 'gema') {
    const v = e.dataset.x, b = GEMAS.find((x) => x[0] === g)[2], t = topeG(g, v), n = (form.gn = Math.max(1, Math.min(t || 1, form.gn || 1))), c = v ? dejan(m.p, b, n) : cuestan(m.p, b, n);
    return d(`${linea(m.h, color3(m.h))}${estado(m)}<div class="paso3"><button data-a="gn" data-v="-1" aria-label="Una menos"${n < 2 ? ' disabled' : ''}>−</button><b aria-live="polite">${n}</b><button data-a="gn" data-v="1" aria-label="Una más"${n >= t ? ' disabled' : ''}>+</button><button data-a="gn" data-v="5">+5</button><button data-a="gn" data-v="max">Todas</button></div><button class="go" data-a="gema2" data-v="${g}" data-w="1" data-x="${v}" style="width:100%;margin-bottom:8px"${t ? '' : ' disabled'}>${t ? `${v ? 'Vender' : 'Comprar'} ${n} por ${dI(c)}` : 'No te alcanza'}</button><p class="mut">${v ? `Incluye ${COMISION} % de comisión. Cada venta baja el precio ${JALON} %.` : `Cada compra sube el precio ${JALON} %.`}</p>`);
  }
  const v = valeF(g), neto = (k) => plata(m ? Math.floor((sacas(V.tope, Math.floor(v * k)) * (100 - COMISION)) / 100) : Math.floor(v * k)); d(`${m ? linea(m.h, color3(m.h)) + estado(m) : ''}<div class="stack">${[[1, 'Todo', 'go'], [0.5, 'La mitad', ''], [0.25, 'Una cuarta parte', '']].map(([k, n, c]) => `<button class="${c}" data-a="retirar2" data-v="${g}" data-w="${k}">${n}${oculto ? '' : `: ${neto(k)}`}</button>`).join('')}</div>${m ? `<p class="mut">Ya con ${COMISION} % de comisión.</p>` : ''}`);
};
// Llegaron precios: solo se cambia lo que los muestra. Si estás tocando la pantalla, espera al siguiente.
let apretado = false; for (const [e, v] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false]]) document.addEventListener(e, () => { if (v) apretado = true; else setTimeout(() => { apretado = false; }, 60); }, { passive: true });
const enVivo = (r) => {
  const a = V.notas?.[0]?.id || 0; V.b = r.b; V.inv = r.inv; V.enInv = r.enInv; V.notas = r.notas;
  const x = r.notas.find((z) => z.id > a && V.yo.inv[z.f]); if (x && !V.fin) { toast(`${x.x > 0 ? '▲' : '▼'} ${nomInv(x.f)} ${x.x > 0 ? 'sube' : 'cae'} ${Math.abs(x.x)} %: ${x.t}`); if (!tapado()) suena(x.x > 0 ? 'bueno' : 'sale'); }
  if (apretado || activo) return; ponViva(); if (V.fin) return; { const e = $('#app .suma'); if (e) e.outerHTML = sumaS(); }
  for (const [id, h] of [['inver', inversiones], ['gemas', gemas]]) { const e = document.getElementById(id); if (!e) continue; const ab = [...e.querySelectorAll('details')].map((z) => z.open), f = e.contains(document.activeElement) && document.activeElement.dataset; e.outerHTML = h(); const n = document.getElementById(id); [...n.querySelectorAll('details')].forEach((z, i) => { z.open = ab[i]; }); if (f) [...n.querySelectorAll('button')].find((b) => b.dataset.a === f.a && b.dataset.v === f.v && b.dataset.w === f.w)?.focus({ preventScroll: true }); }
};
const viejo = () => (activo && antes ? antes : V.yo);
const enTarj = (k, y = viejo()) => (oculto ? '••••••' : dinero(TD(k), y.div?.[k] || 0));
const plastico = (k, fija) => { const [a, b, i] = tinte(k), t = TD(k), aq = k === V.yo.tab, s = enTarj(k); return `<${fija ? 'div' : 'button'} class="tb${aq ? ' aqui' : ''}" data-k="${k}"${fija ? '' : ` data-a="verTarj" data-v="${k}"`} style="--c1:${a};--c2:${b}"><span class="t1">${dib(i)}<b>${esc(t.n)}</b>${aq ? '<em>Estás aquí</em>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M8 8.500q3 3.500 0 7M12 6q5 6 0 12M16 3.500q7 8.500 0 17"/></svg>'}</span><span class="t2"><i class="chp" aria-hidden="true"></i><strong class="sc" style="--n:${s.length}">${s}</strong></span><span class="t3"><span>${esc(V.yo.n)}</span><span aria-hidden="true">•••• ${cuenta4(k)}</span></span></${fija ? 'div' : 'button'}>`; };
const lasTarj = () => rutaT().concat('int'), rutaT = () => V.ruta.filter((k) => T(k));
const tarjetas = () => `<div class="tbs" role="group" aria-label="Tus tarjetas">${lasTarj().map((k) => plastico(k)).join('')}</div><div class="puntos" aria-hidden="true">${lasTarj().map(() => '<i></i>').join('')}</div>`;
// El carrusel recuerda dónde lo dejaste y se va a la tarjeta del tablero al que llegas.
let tbX = null, tbT = '', dedo = 0, debe = 0;
document.addEventListener('touchstart', (e) => { if (e.target.closest?.('.tbs')) dedo = performance.now(); }, { passive: true });
for (const k of ['touchend', 'touchcancel']) document.addEventListener(k, () => { if (dedo) setTimeout(() => { dedo = 0; if (debe) { debe = 0; pinta(); } }, 350); }, { passive: true });
const puntos = () => { const c = $('.tbs'); if (!c?.children.length) return; const x = c.scrollLeft, w = c.children[1] ? c.children[1].offsetLeft - c.children[0].offsetLeft : 1, i = x + c.clientWidth >= c.scrollWidth - 4 ? c.children.length - 1 : Math.round(x / w); document.querySelectorAll('.puntos i').forEach((e, k) => { e.className = k === i ? 'on' : ''; }); };
const ponTarj = () => { const c = $('.tbs'); if (!c?.children) return; const k = V.code + V.yo.tab; if (tbX === null || tbT !== k) { const e = c.querySelector('.aqui'); tbX = e ? e.offsetLeft - c.children[0].offsetLeft : 0; tbT = k; } c.scrollLeft = tbX; puntos(); };
document.addEventListener('scroll', (e) => { if (e.target.classList?.contains('tbs')) { tbX = e.target.scrollLeft; puntos(); } }, true);
const trazo = (p) => `<i class="tz"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg></i>`;
const atajos = () => `<div class="ataj">${[['pagar', '', 'M7 17 17 7M8.500 7H17v8.500', 'Transferir'], ['cobrar', '', 'M17 7 7 17M15.500 17H7V8.500', 'Cobrar'], ['ve', 'cambio', 'M4 9h15l-4-4M20 15H5l4 4', 'Convertir'], ['escanear', '', 'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16', 'Escanear']].map(([a, v, p, t]) => `<button data-a="${a}" data-v="${v}">${trazo(p)}${t}</button>`).join('')}</div>`;
const tarjeta = () => {
  if (pest !== 'banco' && !V.fin) return ''; const y = V.yo, t = aqui(), casa = 1, c = t.cas?.[y.pos], donde = y.jail ? 'la cárcel' : c === undefined ? t.n : nomCas(t, c, y.pos);
  return `<div class="tarj lana"><div class="fila"><div><span>${oculto ? 'Saldo oculto' : 'Dinero total'}</span><div class="big sal" style="--n:${oculto ? 6 : plata(y.bal).length}">${oculto ? '••••••' : plata(y.bal)}</div></div><div class="isla" aria-hidden="true"><i></i>${dib('mascota')}</div><button class="ojo" data-a="ojo" aria-label="${oculto ? 'Mostrar' : 'Ocultar'} saldo" aria-pressed="${oculto}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M2 12q10-13 20 0-10 13-20 0z"/><circle cx="12" cy="12" r="3"/>${oculto ? '<path d="M4 20 20 4"/>' : ''}</svg></button></div>${y.bal < 0 ? '<b class="deuda">En deuda: vende, hipoteca o cobra.</b>' : ''}${tarjetas()}${V.fin || y.out ? '' : atajos()}${casa ? `<button class="donde" data-a="pest" data-v="tablero"><span class="aqui3">${dib(y.jail ? 'carcel' : 'zapato')}<b><span class="oir">Estás en: </span>${esc(donde)}</b></span>${t.cas && !t.mesa ? cinta(t) : ''}</button>` : ''}</div>`;
};
const foto = (t, i, grande) => {
  const id = `${t.id}_${i}`, f = typeof i === 'number' && fotoDe(t.ed, t.cat[i].n); if (V?.fotos?.[id]) return `<img class="foto" data-foto="${id}" alt="Tarjeta de ${esc(t.cat[i].n)}"${propias.get(id + V.fotos[id]) ? ` src="${propias.get(id + V.fotos[id])}"` : ''}>`;
  return f ? `<img class="foto" src="${esc(grande ? f[0] : f[0].replace(/\/\d+px-/, '/250px-'))}" alt="${esc(f[4] || t.cat[i].n)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">${grande ? `<small class="cred">Foto: <a href="${esc(f[3])}" target="_blank" rel="noopener noreferrer">${esc(f[1])}, ${esc(f[2])}</a></small>` : ''}` : '';
};
// Fotos de tus tarjetas: se piden una vez y se quedan en memoria.
const propias = new Map(), pidiendo = new Set();
const ponFotos = async () => { for (const e of document.querySelectorAll('img[data-foto]:not([src])')) { const id = e.dataset.foto, k = id + V.fotos[id]; if (propias.has(k)) { e.src = propias.get(k); continue; } if (pidiendo.has(k)) continue; pidiendo.add(k); try { const r = await api({ a: 'foto', ...ses, id }); if (r.img) { propias.set(k, r.img); document.querySelectorAll(`img[data-foto="${id}"]`).forEach((x) => { x.src = r.img; }); } } catch {} pidiendo.delete(k); } };
new MutationObserver(() => { if (V && ses) ponFotos(); }).observe(document.body, { childList: true, subtree: true });
// Lo que cuesta quitar una hipoteca en esta caja.
const libera = (t, price) => { const r = reglaDe(t), x = price * (r.lib || 0.55); return r.sube ? Math.ceil(Math.round(x) / r.sube) * r.sube : x; };
const obra = (q, h = q.h) => (!h ? 'Sin construir' : (q.hm || 5) === 1 ? 'Mejorada' : h > 4 ? 'Hotel' : `Casas: ${h}`);
const deed = (t, e, q, i = q?.i, corta) => {
  const g = FRANJA[e.col] || FRANJA[9], d = (x) => dinero(t, aComun(t, x)), kal = (e.rs && V?.calor) || 1, D2 = (x) => d(x * kal), l = (a, b, on) => `<div class="lin${on ? ' on' : ''}"><span>${a}</span><b>${b}</b></div>`, h = q ? q.h : 0, rs = e.rs || [e.rent], uno = e.hm === 1;
  const filas = e.k === 'f' ? rs.map((r, i) => l(`Renta con ${i + 1} ${i ? 'transportes' : 'transporte'}`, D2(r))) : e.k === 'e' ? rs.map((r, i) => l(`Renta con ${i + 1} ${i ? 'esquinas' : 'esquina'}`, D2(r)))
    : e.k === 's' ? rs.map((r, i) => l(`Renta con ${i + 1} ${i ? 'servicios' : 'servicio'}`, `${e.ab ? D2(r) : r * kal} × dados`)) : e.k === 'n' ? rs.map((r, i) => l(`Renta en nivel ${i + 1}`, D2(r), q && (q.lv || 0) === i)) : e.k === 'm' ? [l('Renta', 'Lo que marque la torre')]
    : e.k === 'x' ? [l(e.n === 'Impuesto' ? 'Renta por escritura del visitante' : 'Renta', D2(rs[0]))]
    : [l('Renta', D2(rs[0]), q && !h && !q.grupo), ...(rs.length > 1 || e.k === 'd' ? [l('Renta con el color completo', D2(e.g ?? rs[0] * 2), q && !h && q.grupo)] : []), ...rs.slice(1).map((r, i) => l(uno ? (/^t-marvel/.test(t.ed) ? 'Con Poder Recargado' : 'Con mejora') : i > 3 ? 'Con hotel' : `Con ${i + 1} ${i ? 'casas' : 'casa'}`, D2(r), h === i + 1))];
  const aviso = e.x && e.xp ? 'Precio y renta de ejemplo' : e.x ? 'Renta estimada' : e.xp ? 'Precio de ejemplo' : '';
  const pie = `${kal > 1 && e.k !== 'm' ? `<p class="est">Rentas ×${kal}, ya incluido.</p>` : ''}${e.hc ? l(uno ? 'La mejora cuesta' : 'Cada casa cuesta', d(e.hc)) : ''}${'ex'.includes(e.k) ? '' : reglaDe(t).hip === 0 ? (reglaDe(t).vende ? l('El banco te la compra en', d(e.price)) : '') : l('Hipoteca', d(e.price / 2))}${aviso && !(V?.eq && !e.xp) ? `<p class="est">${V?.eq ? 'Precio de ejemplo' : aviso}: compáralo con tu tarjeta.</p>` : ''}`;
  return `<div class="deed" style="--g:${g[0]};--gt:${g[1]}"><div class="fr"><small>Título de propiedad</small>${esc(e.n)}</div>${typeof i === 'number' ? foto(t, i, 1) : ''}${corta ? `${l('Precio', d(e.price))}${filas[0]}<details><summary>Ver la tarjeta completa</summary>${filas.slice(1).join('')}${pie}</details>` : `${filas.join('')}<hr>${l('Precio', d(e.price))}${pie}`}<small>${esc(t.n)}</small></div>`;
};
const due = (b, i) => V.duenos.find((q) => q.b === b && q.i === i);
const mini = (t, i) => {  const e = escritura(t, i), o = due(t.id, i), g = FRANJA[e.col]; return `<button data-a="escri" data-v="${i}" data-w="${t.id}" class="${o ? 'hip' : ''}" style="--g:${g[0]};--gt:${g[1]}"><span class="fr">${esc(e.n)}</span>${foto(t, i)}<span class="dt"><b>${dinero(t, aComun(t, e.price))}</b><small>${o ? (o.s ? 'En vaquita' : o.o === V.yo.id ? 'Es tuya' : 'De ' + nom(o.o)) : 'Disponible'}</small></span></button>`; };
const cara = (n) => `<svg class="dadito${n < 0 ? ' neg' : ''}" viewBox="0 0 60 60" role="img" aria-label="${n < 0 ? 'menos ' : ''}${Math.abs(n)}"><rect x="2" y="2" width="56" height="56" rx="14"/>${{ 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] }[Math.abs(n)].map((k) => `<circle cx="${15 * (((k - 1) % 3) + 1)}" cy="${15 * (Math.floor((k - 1) / 3) + 1)}" r="5.500"/>`).join('')}</svg>`;
const pista2 = (t) => `<div class="ruta" id="ruta" tabindex="0" role="group" aria-label="Casillas del tablero">${t.cas.map((c, i) => { const q = typeof c === 'number' ? due(t.id, c) : null, g = typeof c === 'number' ? FRANJA[t.cat[c].col][0] : 'transparent'; return `<div class="cas${i === V.yo.pos ? ' yo' : ''}" style="--g:${g}"><i></i><span>${esc(nomCas(t, c, i))}</span><em>${V.pl.filter((p) => !p.out && p.tab === t.id && p.pos === i).map((p) => icono(p.h)).join('') || (q ? 'De ' + nom(q.o) : '')}</em></div>`; }).join('')}</div>`;
// Lo que toca cobrar en Salida: según tus estrellas, o doble si caíste justo.
const pagaSalida = (t) => { const r = reglaDe(t); return (r.estrellas?.[V.yo.est] || t.sal) * (t.cas && r.exacta && V.yo.sal === 2 ? r.exacta : 1) * (V.yo.zaga ? REMONTA : 1); };
const NOMVUELO = (t) => (t.ed === 'm-spider' ? 'Usar el metro' : t.ed === 'm-empire' ? 'Ir a otra casilla' : 'Tomar un vuelo');
// Ruta de tableros. filas() sirve al crear la mesa y también al cambiarla a media partida.
const filas = (l, nombre, a) => `<ol class="orden">${l.map((id, i) => `<li><b>${i + 1}</b><span>${esc(nombre(id))}</span><button data-a="${a}" data-v="${id}" data-w="-1" aria-label="Subir ${esc(nombre(id))}"${i ? '' : ' disabled'}>↑</button><button data-a="${a}" data-v="${id}" data-w="1" aria-label="Bajar ${esc(nombre(id))}"${i < l.length - 1 ? '' : ' disabled'}>↓</button></li>`).join('')}</ol>`;
const mueve = (l, id, d) => { const i = l.indexOf(id), j = i + Number(d), z = [...l]; if (i < 0 || j < 0 || j >= l.length) return z; [z[i], z[j]] = [z[j], z[i]]; return z; };
const casillaFija = (si) => `<label class="ed"><input type="checkbox" id="rfija"${si ? ' checked' : ''}><span>Todos siguen esta ruta</span><small>Al cobrar Salida pasan al tablero que sigue. Después del último regresan al primero. Si la quitas, cada quien elige a dónde ir.</small></label>`;
const sigueT = () => T(V.ruta[(V.ruta.indexOf(V.yo.tab) + 1) % V.ruta.length]);
const conRuta = () => V.fija && V.tab.length > 1;
// Primera vuelta en las cajas donde todavía no se compra.
const novato = (t, n = 1) => (reglaDe(t).primera || 0) >= n && !V.yo.vuelta && !V.yo.gratis;
const tengoArte = (k) => V.art?.[k]?.o === V.yo.id;
// Tus cosas: poder, artefactos y cartas, siempre a la vista en Inicio.
const heroes = () => V.props.filter((q) => T(q.b).ed === 't-marvel3' && q.k === 'c' && !q.h && !q.s && !q.mort);
// Tus escrituras en fila, como tarjetas del tablero.
const misEscrituras = () => `<div class="tit"><h2>Tus propiedades</h2>${V.props.length ? '<button data-a="pest" data-v="props">Ver todas</button>' : ''}</div><div class="carr">${V.props.map((q) => { const t = T(q.b), c = FRANJA[q.col] || FRANJA[9], tren = q.k === 'f' ? dib('tren') : q.k === 's' ? dib('servicio') : ''; return `<button data-a="prop" data-v="${q.id}" class="${q.mort ? 'hip' : ''}" style="--g:${c[0]};--gt:${c[1]}"><span class="fr">${casitas(q) || tren}</span><b>${esc(q.n)}</b><span class="pr3">${dib(q.mort ? 'candado' : 'moneda')}<span><span class="oir">${q.mort ? 'Hipotecada' : 'Renta'} </span>${q.mort ? 'Hipotecada' : q.k === 'm' ? 'Tu torre' : dinero(t, aComun(t, q.renta))}</span></span></button>`; }).join('')}<button class="mas" data-a="irCompra">${dib('escritura')}<b>${V.props.length ? 'Comprar otra' : 'Compra tu primera propiedad'}</b></button></div>`;
const cosas = () => {
  const y = V.yo, nc = y.bon.length + y.corr.length + y.sup.length + y.ofe.length + y.held.length, ch = (a, v, i, n, x, k = '') => `<button class="${k}" data-a="${a}" data-v="${v}">${i}<b>${n}</b><small>${x}</small></button>`;
  return `<section class="cosas"><h2>Tus cosas</h2><div>${ch('verPoder', '', icono(y.h), PODERES[y.h].t, y.pow ? 'Poder listo' : 'Poder usado', y.pow ? 'si' : '')}${Object.keys(ARTEFACTOS).filter(tengoArte).map((k) => ch('arte', k, dib(ARTEFACTOS[k][1]), ARTEFACTOS[k][0], 'Artefacto', 'arte')).join('')}${nc ? ch('ve', 'cartas', dib('suerte'), nc > 1 ? `${nc} cartas` : '1 carta', 'Ver y usar', 'si') : ''}${y.giros && !y.jail && V.exp.parada ? ch('ficha', '', dib('reloj'), `${y.giros} ${y.giros > 1 ? 'fichas' : 'ficha'}`, 'Girar ruleta', 'si') : ''}</div></section>`;
};
const enCas = (t) => {
  const i = V.yo.pos, c = t.cas[i], b = [], bt = (a, x, v = '', k = 'go') => b.push(`<button class="${k}" data-a="${a}" data-v="${v}">${x}</button>`), h = V.yo.hecho, que = typeof c === 'number' ? '' : 'NC'.includes(c) && novato(t, 2) ? 'En la primera vuelta esta casilla no hace nada.' : t.esp?.[i]?.[1], r = reglaDe(t); let extra = '';
  if (V.yo.jail) return '';
  if (typeof c === 'number') { if (!due(t.id, c) && novato(t)) extra = '<p>Está libre, pero en la primera vuelta nadie compra.</p>'; else if (!due(t.id, c)) { bt('escri', V.sub?.b === t.id && V.sub.i === c ? 'Ver la escritura' : 'Comprar o subastar', c); if (V.yo.pend) extra = '<p>Si no la compras antes de volver a tirar, sale a subasta sola.</p>'; } if (V.yo.fort) (MAZOS[t.ed] || []).filter((x) => x.prop).forEach((x) => bt('especial', 'Sacar ' + x.n, x.id)); }
  else {
    if (c === 'S' && V.yo.sal) bt('salida', `Cobrar Salida: ${dinero(t, aComun(t, pagaSalida(t)))}`);
    const m = (MAZOS[t.ed] || []).filter((x) => x.cas?.includes(c));
    if (!h && 'AF'.includes(c) && V.yo.usa) { m.forEach((x) => bt('especial', 'Sacar ' + x.n, x.id)); if (!m.length && !que) bt('irSaca', 'Sacar Destino cósmico'); }
    if (!h && 'IL'.includes(c) && !due(t.id, c === 'I' ? 'x0' : 'x1')) { const x = Math.round(aComun(t, pagoCasilla(t, i))), v = valeDe('renta', x), s = V.yo.h === 'cap' && conPoder(x); bt('impuesto', `Pagar ${dinero(t, x)}${v ? `. Tu vale pone ${dinero(t, v)}` : ''}`); if (s) bt('impuesto', s, 1, ''); if (r.diez === i) bt('impuesto', 'Pagar 10 % de todo lo que tienes', 2, ''); }
    const x = V.exp.venta && !V.yo.sal && (c !== 'S' || V.yo.vuelta) && EXTRA.find((e) => e[3] === c); if (x && !due(t.id, x[0])) bt('escri', `Comprar esta casilla: ${x[1]}`, x[0], '');
    if (!h && c === 'V' && V.yo.usa) bt('vuelo', NOMVUELO(t)); if (!h && r.tramo?.includes(i) && V.yo.usa) bt('tramo', 'Avanzar en el transporte'); if (r.pos?.[i] === 'bang' && V.bang) extra = `<p>Hay ${plata(V.bang)} de las peleas perdidas.</p>`; if (r.pos?.[i] === 'terminal') extra = `<p>El bote de multas lleva ${plata(V.term)}.</p>`; if (!h && c === 'X' && V.yo.usa) bt('forzado', 'Hacer intercambio forzado');
  }
  return `<div id="encas"><h2 style="margin:16px 0 8px">${esc(nomCas(t, c, i))}</h2>${que ? `<p>${esc(que)}</p>` : ''}${c === 'S' && !V.yo.sal ? `<p>${V.yo.vuelta ? 'Ya cobraste esta vuelta.' : `Aquí empiezas. Al dar la vuelta cobras ${dinero(t, aComun(t, t.sal))}.`}</p>` : ''}${extra}<div class="stack">${b.join('')}</div></div>`;
};
// En los tableros sin mapa la ficha se mueve en la mesa: aquí solo se dice dónde cayó.
// Catálogo a mano: primero el juego, luego el color y luego las tarjetas.
const grupoDe = (t, c) => { const l = t.cat.filter((e) => e.col === c); return l.every((e) => e.k === 'f') ? (reglaDe(t).lugar ? 'Lugares' : 'Transportes') : l.every((e) => e.k === 's') ? 'Servicios' : NOMCOL[c]; };
const tarjCat = (t, i) => (due(t.id, i)?.o === V.yo.id && !V.yo.jail ? mini(t, i).replace('data-a="escri"', 'data-a="catM"') : mini(t, i));
const miCasilla = (t, i) => `<button data-a="aqui" data-v="${i}" data-w="${t.id}" class="go" style="width:100%;margin-bottom:8px">Mi ficha está aquí</button>`;
const caiste = () => { const e = V.exp, l = [...(e.parada || e.carcel ? [['F', 'Fortuna'], ['A', 'Arca Comunal']] : []), ...(e.parada ? [['P', 'Parada Libre'], ['M', 'Una propiedad mía']] : []), ['G', 'Ve a la cárcel'], ...(e.venta ? [['S', 'Salida'], ['C', 'Cárcel, de visita'], ['I', 'Un impuesto']] : []), ...Object.keys(reglaDe(aqui()).cai || {}).map((k) => [k, { O: 'Oceanía', D: 'Aduana' }[k]])]; return V.yo.jail ? '' : `${l.map(([c, n]) => `<button data-a="cai" data-v="${c}">${n}</button>`).join('')}`; };
const seg = () => Math.max(0, Math.ceil((V.sub.resta - (Date.now() - V.t0)) / 1000));
const subasta = () => { const s = V.sub; if (!s) return ''; const t = T(s.b), g = FRANJA[s.col] || FRANJA[9], mia = s.de === V.yo.id, gano = s.p === V.yo.id;
  return `<section class="sub" style="--g:${g[0]};--gt:${g[1]}"><div class="fr">Subasta: ${esc(s.n)}</div><p>${esc(t.n)}. Precio normal ${plata(aComun(t, s.price))}.${s.mort ? ' <b>Está hipotecada.</b>' : ''}</p><div class="fila"><div><small>${s.p ? 'Va ganando ' + (gano ? 'tu oferta' : nom(s.p)) : 'Empieza en'}</small><div class="big">${s.p ? plata(s.c) : plata(s.min || s.paso)}</div></div><div class="reloj" id="cuenta">${seg()}</div></div>${mia ? '<p>Es tu propiedad: espera las ofertas.</p>' : V.yo.jail && celdaDe(aqui(), V.yo).u ? '<p>Estás preso: en esta caja no puedes pujar.</p>' : `<div class="row">${[1, 5, 10].map((k) => { const x = s.c ? s.c + s.paso * k : (s.min || s.paso) + s.paso * (k - 1); return `<button class="f ${k === 1 ? 'go' : ''}" data-a="puja" data-v="${x}"${gano || x > V.yo.bal ? ' disabled' : ''}>${plata(x)}</button>`; }).join('')}</div>`}<div class="err" role="alert"></div></section>`; };
const lp = (ids) => ids.map((id) => esc(V.duenos.find((q) => q.id === id)?.n || '')).join(', ');
const lado = (ids, x) => [lp(ids), x ? plata(x) : ''].filter(Boolean).join(' y ') || 'nada';
const tratos = () => V.tratos.map((r) => (r.de === V.yo.id ? `<div class="li"><div>Propuesta a ${nom(r.a)}<br><span class="mut">Das ${lado(r.doy, r.dx)}. Recibes ${lado(r.pido, r.px)}.</span></div><button data-a="nocierre" data-v="${r.id}">Cancelar</button></div>` : `<div class="ask"><b>${nom(r.de)} propone un intercambio</b><p style="margin:8px 0 0">Recibes: <b>${lado(r.doy, r.dx)}</b><br>Das: <b>${lado(r.pido, r.px)}</b></p><div class="row"><button class="f blue" data-a="cierre" data-v="${r.id}">Aceptar</button><button class="f" data-a="nocierre" data-v="${r.id}">Rechazar</button></div></div>`)).join('');
const arriba = () => subasta() + vaca() + pideSiete() + (V.yo.sal && !guiado() ? `<div class="ask"><b>Pasaste por Salida</b><p style="margin:6px 0 0">${conRuta() ? `Cobra y sigue en ${esc(sigueT().n)}.` : 'Cobra y elige a qué tablero vas.'}</p><div class="row"><button class="f blue" data-a="salida">Cobrar Salida</button></div></div>` : '') + cobros() + tratos();
const expa = () => { const y = V.yo, e = V.exp; if (!e.parada) return ''; return `<section class="panel"><h2>Gran Premio</h2><div class="li"><div>Pozo de la mesa<br><span class="mut">${V.auto ? 'El auto lo trae ' + (V.auto === y.id ? 'tú' : nom(V.auto)) + '.' : 'Nadie trae el auto.'}</span></div><strong>${plata(V.pozo)}</strong></div>${y.giros && !y.jail ? `<button data-a="ficha" style="width:100%;margin-top:12px">Usar una ficha de giro. Tienes ${y.giros}</button>` : ''}</section>`; };
const pideSiete = () => { const q = V.siete && J(V.siete), t = q && T(q.tab); return q && t.cas ? `<div class="ask"><b>${esc(q.n)} sacó 7</b><label style="margin-top:8px">Tú decides a dónde va<select id="s7">${ops(t.cas.map((c, i) => [i, `${i + 1}. ${nomCas(t, c, i)}`]).filter(([i]) => i !== q.pos))}</select></label><button data-a="siete">Mandar a esa casilla</button></div>` : ''; };
const optT = (s) => ops(V.tab.map((t) => [t.id, t.n]), s);

// Por qué no puedes tirar todavía. El banco revisa lo mismo.
const freno = () => { const y = V.yo; return y.sal ? 'Primero cobra tu Salida.' : y.rul.length ? 'Primero gira la ruleta.' : y.carta ? 'Primero juega tu carta.' : V.req.some((r) => r.a === y.id && r.auto) ? 'Primero paga la renta que debes.' : y.imp ? 'Primero paga lo que pide tu casilla.' : ''; };
// Si tu casilla te da algo que hacer.
const hayOp = () => { const t = aqui(), y = V.yo; return Boolean(t.cas && y.usa && !y.jail && /data-a=/.test(enCas(t))); };
const sinSorteo = () => !V.tiro && !V.sorteo && !V.pl[0].out;
// Qué hace ahora el botón de los dados: [si | alto | no, letrero, acción, valor, aviso].
const dado = () => {
  const y = V.yo, t = aqui(), mio = V.toca === y.id, l = V.pl.filter((p) => !p.out), debe = V.req.some((r) => r.a === y.id && r.auto);
  if (V.yo.rul.length) return ['alto', 'Girar', 'girar']; if (y.sal) return ['alto', 'Cobrar', 'salida']; if (y.carta) return ['alto', 'Mi carta', 'irCartas']; if (debe) return ['alto', 'Pagar', 'cobro']; if (y.imp && !y.jail) return ['alto', 'Pagar', 'irCasilla'];
  if (y.ubica && !t.cas && !y.jail && (!mio || V.tiro?.p === y.id)) return ['alto', '¿Dónde?', 'donde'];
  if (sinSorteo() && l.length < 2) return ['alto', 'Invitar', 'invitar'];
  if (sinSorteo()) return V.creador ? ['si', 'Sortear', 'sorteo'] : ['no', 'Sorteo', '', '', `${V.pl[0].n} va a sortear quién empieza`];
  if (V.espera && V.espera !== y.id) return ['no', J(V.espera).n, '', '', `Espera a que ${J(V.espera).n} termine su jugada`];
  if (V.sub?.mul) return ['no', 'Subasta', '', '', 'Primero termina la subasta del evento'];
  if (!mio) return ['no', J(V.toca)?.n || 'Espera', '', '', `Le toca a ${J(V.toca)?.n || 'otro jugador'}. Tus dados se abren en tu turno`];
  if (y.rem) return ['alto', 'Vender', 'pest', 'props']; if (y.jail) return ['si', 'Salir', 'carcel']; if (t.mesa) return ['si', 'Ya tiré', 'yaTire']; return ['si', 'Tirar', 'tirar'];
};
const pl = (d) => `<svg class="pl" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const PLANO = {
  inicio: pl('M12 2.6 1.8 11.4l1.5 1.7L4.5 12v8.4c0 .6.4 1 1 1h4.7v-6h3.6v6h4.7c.6 0 1-.4 1-1V12l1.2 1.1 1.5-1.7-3-2.6V4h-3v2.2z'),
  portafolio: pl('M9 3a2 2 0 0 0-2 2v1.5H4a2 2 0 0 0-2 2V12c2.700 1.200 5.700 1.900 9 2v-1.500h2V14c3.300-.1 6.300-.8 9-2V8.500a2 2 0 0 0-2-2h-3V5a2 2 0 0 0-2-2zm0 2h6v1.500H9zM2 14v4.500a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V14c-2.700 1.100-5.700 1.700-9 1.800v1.700h-2v-1.700c-3.300-.1-6.300-.7-9-1.800z'),
  alcancia: pl('M11.500 6c-1 0-2 .1-2.900.4C7.700 5.400 6.400 4.800 5 4.800l.6 3.300c-1 .8-1.800 1.700-2.200 2.900H2v4.500h1.900c.6 1.100 1.500 2 2.600 2.700V21h3.200v-1.600c.6.100 1.200.1 1.800.1s1.200 0 1.800-.1V21h3.200v-2.800c2.100-1.300 3.500-3.300 3.500-5.700 0-.3 0-.7-.1-1 .9-.2 1.600-1 1.600-2h-1.500c0 .3-.2.5-.5.6C18.300 7.700 15.200 6 11.500 6zM7.300 10.300a1.100 1.100 0 1 1 0 2.200 1.100 1.100 0 0 1 0-2.200zM10 7.900c1.700-.4 3.400-.3 5 .4l-.6 1.300c-1.300-.5-2.600-.6-4-.300zM12 1.300a2.200 2.200 0 1 1 0 4.400 2.200 2.200 0 0 1 0-4.400z'),
  mesa: pl('M8.500 11.500a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400zm7.600.3a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM1.500 19.500c0-3.600 2.800-6.200 7-6.200s7 2.600 7 6.200v.5h-14zm15.500.5h5.500v-.8c0-3-2.500-5.200-6.200-5.200-.5 0-1 0-1.400.1 1.300 1.300 2.100 3.100 2.100 5.300z'),
};
const botonDado = () => { const [k, n, , , m] = dado(); return `<button class="dado ${k}" data-a="dado" aria-label="${esc(k === 'no' ? 'Dados cerrados. ' + m : n)}">${dib('dados')}<i class="bov" aria-hidden="true"><b></b><b></b></i>${k === 'no' ? `<i class="cand">${D.candado}</i>` : ''}<span>${esc(n)}</span></button>`; };
// De quién es el turno, siempre arriba.
const letrero = () => { const y = V.yo, [k] = dado(); if (V.fin || y.out) return `<small>${V.fin ? 'La partida terminó' : 'Fuera de la partida'}</small>`; const de = V.espera && V.espera !== y.id ? V.espera : V.toca; return k === 'no' ? `<small>${sinSorteo() ? 'Falta el sorteo' : `Turno de ${nom(de)}`}${y.jail ? '. Estás en la cárcel' : ''}</small>` : `<small class="mio">${dado()[1] === 'Invitar' ? 'Faltan los demás' : k === 'alto' ? 'Tienes algo pendiente' : dado()[1] === 'Sortear' ? 'Sorteen quién empieza' : 'Te toca a ti'}</small>`; };
// Sin la guía, un solo botón para lo que dejaste pendiente.
const paso2 = () => { const [k, n] = dado(); return V.req.some((r) => r.a === V.yo.id) ? '' : k === 'alto' ? `<button class="go pend" data-a="dado">${esc({ Pagar: 'Pagar lo que debo', Girar: 'Girar la ruleta', Cobrar: 'Cobrar mi Salida', 'Mi carta': 'Ver mi carta', Invitar: 'Invitar con QR', Vender: 'Vender algo para pagar' }[n] || 'Decir dónde caí')}</button>` : hayOp() ? '<button class="pend" data-a="irCasilla">Ver qué puedo hacer en mi casilla</button>' : ''; };
// --- Modo guiado
const guiado = () => guarda.get('guia') !== 0, sabe = (k) => (guarda.get('guiaya') || []).includes(`${V.code}/${k}`);
const consejo = (t, i) => {
  const e = escritura(t, i), c = aComun(t, e.price), b = V.yo.bal, g = typeof i === 'number' && 'cdn'.includes(e.k) ? t.cat.map((q, k) => [q, k]).filter(([q, k]) => q.col === e.col && k !== i) : [], mias = g.filter(([, k]) => due(t.id, k)?.o === V.yo.id && !due(t.id, k).s).length, queda = plata(b - c);
  if (V.auto === V.yo.id || V.yo.gratis || V.yo.ofe.includes('f02')) return '¡Tómala! Esta te sale gratis.';
  if (c > b) return b > 0 ? 'No te alcanza para comprarla completa. Puedes hacer vaquita y comprar solo una parte.' : 'No te alcanza. Mejor sigue jugando.';
  if (g.length && mias === g.length) return '¡Cómprala! Con esta completas el color y tus rentas suben.';
  if (mias) return `Te conviene: ya tienes otra de este color. Te quedarían ${queda}.`;
  if (c <= b * 0.35) return `Te conviene: te quedan ${queda} y cobras renta a quien caiga aquí.`;
  if (c <= b * 0.7) return `Sí te alcanza, pero te quedarían ${queda}. Guarda algo para pagar rentas.`;
  return `Es cara para ti: te quedarían solo ${queda}. Una vaquita te sale más barata.`;
};
// Semáforo de compra: verde conviene, amarillo alcanza, rojo es cara.
const sema = (t, i) => { const m = consejo(t, i), c = aComun(t, escritura(t, i).price), k = /^¡Tómala/.test(m) ? ['ok', 'Te sale gratis'] : /^No te/.test(m) ? ['mal', 'No te alcanza'] : /^¡Cómprala/.test(m) ? ['ok', 'Completas el color'] : /^Te conviene/.test(m) ? ['ok', 'Te conviene'] : /^Sí te/.test(m) ? ['mid', 'Te alcanza'] : ['mal', 'Es cara para ti']; return [k[0], k[1], k[0] === 'ok' && /gratis/.test(k[1]) || oculto || c > V.yo.bal ? '' : `Te quedan ${plata(V.yo.bal - c)}`]; };
const CASG = { S: 'Estás en Salida. Cada vez que das la vuelta, el banco te paga.', C: 'Solo estás de visita. No pasa nada.', P: 'Es un descanso. Aquí no pagas.', V: 'Puedes viajar a otra casilla.', X: 'Puedes cambiar una propiedad tuya por la de otro, aunque no quiera.', F: 'Te toca una carta. Puede ser buena o mala.', A: 'Te toca una carta. Puede ser buena o mala.' };
// Una sugerencia para mientras esperas o antes de tirar.
const ayudita = () => {
  const y = V.yo, obra = V.props.find((q) => q.grupo && !q.s && !q.mort && q.hc > 0 && (q.h || 0) < (q.hm || 5) && aComun(T(q.b), q.hc) * 3 <= y.bal);
  if (obra) return [`Ya tienes todo el color de ${esc(obra.n)}. Si construyes, cobras mucha más renta.`, 'pest', 'props', 'Construir'];
  for (const q of V.props) { if (!'cdn'.includes(q.k) || q.s || typeof q.i !== 'number') continue; const t = T(q.b), f = t.cat.map((e, i) => [e, i]).filter(([e, i]) => e.col === q.col && !(due(t.id, i)?.o === y.id && !due(t.id, i).s)); if (f.length === 1) { const d = due(t.id, f[0][1]); if (d && !d.s && !J(d.o).out) return [`Te falta ${esc(f[0][0].n)} para completar el color. La tiene ${nom(d.o)}.`, 'trato', d.o, 'Proponer cambio', d.id]; } }
  if (tengoArte(2) && otros().length) return ['Tienes la Lanza telaraña: róbale un billete a quien quieras.', 'arte', '2', 'Usarla'];
  if (tengoArte(4) && !y.jail && aqui().ed === 't-marvel3') return ['Tienes la Nave: tira un dado y cobra 200 por punto.', 'arte', '4', 'Usarla'];
  if (tengoArte(5) && !V.art[5].q && heroes().length) return ['Tienes el Mjölnir: dáselo a un héroe tuyo y cobra más renta.', 'arte', '5', 'Darlo'];
  if (y.pow && y.usa) return ['Tu poder está listo. Úsalo antes de volver a cobrar Salida.', 'verPoder', '', 'Ver mi poder'];
  if (y.vuelta && y.bal > V.tope * 0.6 && !Object.keys(y.inv).length) return ['Tienes buen dinero guardado. Si inviertes una parte, puede crecer.', 've', 'bolsa', 'Ver inversiones'];
  return null;
};
// [título, qué hacer, por qué, botón: acción, valor, texto, segundo valor]
const paso = () => {
  const y = V.yo, t = aqui(), c = t.cas?.[y.pos], mio = V.tiro?.p === y.id, nt = V.tiro?.n || 0, r = V.req.find((x) => x.a === y.id), tiraB = null;
  if (V.sub) return ['Hay una subasta', V.sub.p === y.id ? 'Vas ganando. Espera a que termine.' : 'Si la quieres, ofrece más que los demás. Si no, solo espera.', 'La propiedad se la lleva quien ofrezca más antes de que acabe el tiempo.', null];
  if (y.rul.length) return ['Te toca girar la ruleta', 'La ruleta decide qué te pasa. Tú no escoges.', '', ['girar', '', 'Girar la ruleta']];
  if (y.sal) return ['¡Diste la vuelta!', V.tab.length < 2 ? 'Cobra tu dinero y sigue jugando.' : V.fija ? `Cobra tu dinero. Sigues en ${esc(sigueT().n)}.` : 'Cobra tu dinero y escoge en qué juego sigues.', 'Cada vez que pasas por Salida, el banco te paga. También se recarga tu poder.', ['salida', '', 'Cobrar Salida']];
  if (y.carta) return ['Te salió una carta', 'Léela y úsala para poder seguir.', '', pest === 'cartas' ? null : ['irCartas', '', 'Ver mi carta']];
  if (r) return [r.auto ? 'Te toca pagar renta' : `${nom(r.de)} te cobra`, r.c > y.bal ? 'No te alcanza. Vende, hipoteca o empeña algo y luego paga.' : `Son ${plata(r.c)}. Revísalo y paga aquí abajo.`, r.auto ? 'Caíste en una propiedad que ya tiene dueño. Quien cae, paga.' : 'Si no es correcto, puedes rechazarlo.', r.c > y.bal ? ['pest', 'props', 'Ver qué puedo vender'] : null];
  if (y.bal < 0) return ['Estás en números rojos', 'Vende, hipoteca o empeña algo para volver a tener dinero.', 'Si no puedes pagar, quedas en bancarrota.', ['pest', 'props', 'Ver mis propiedades']];
  if (V.espera && V.espera !== y.id) return [`Espera a ${nom(V.espera)}`, 'Está terminando su jugada.', '', null, 1];
  if (y.jail) return V.toca === y.id ? ['Estás en la cárcel', 'Escoge cómo salir. Si no puedes, tira y prueba suerte.', 'Mientras estás preso no avanzas en el tablero.', ['carcel', '', 'Ver cómo salgo']] : ['Estás en la cárcel', `Le toca a ${nom(V.toca)}. En tu turno intentas salir.`, '', null, 1];
  if (mio && !sabe(nt)) {
    if (y.imp) return ['Caíste en un impuesto', 'Págale al banco para poder seguir.', 'Esta casilla siempre cobra, no importa quién caiga.', ['irCasilla', '', 'Ver cuánto pago']];
    if (y.ubica) return ['Mueve tu ficha', `Avanza ${y.dado ? signo(y.dado[0] + y.dado[1]) : ''} en el tablero y dime dónde caíste.`, 'La app no conoce el mapa de esta caja, así que tú le dices la casilla.', ['donde', '', 'Decir dónde caí']];
    if (y.usa && novato(t) && ((typeof c === 'number' && !due(t.id, c)) || ('NC'.includes(c) && novato(t, 2)))) return [`Caíste en ${esc(typeof c === 'number' ? t.cat[c].n : nomCas(t, c, y.pos))}`, typeof c === 'number' ? 'Está libre, pero en la primera vuelta nadie compra.' : 'En la primera vuelta esta casilla no hace nada.', 'Cuando pases por Inicio ya puedes comprar.', null, 0, nt];
    if (y.usa && typeof c === 'number' && !due(t.id, c)) return [`${esc(t.cat[c].n)} está libre`, `Cuesta ${plata(aComun(t, t.cat[c].price))}. ${sema(t, c)[1]}.`, 'Si es tuya, todos los que caigan ahí te pagan renta.', ['escri', c, 'Comprar o ver opciones'], 0, nt];
    if (y.usa && c !== undefined && typeof c !== 'number') { const op = /data-a=/.test(enCas(t)), que = c === 'C' && /quedas|turnos/i.test(t.esp?.[y.pos]?.[1] || '') ? 'Ya saliste. En tu próximo turno tiras normal.' : t.esp?.[y.pos]?.[1] || CASG[c]; if (que) return [`Caíste en ${esc(nomCas(t, c, y.pos))}`, esc(que), '', op ? ['irCasilla', '', 'Ver mis opciones'] : null, 0, nt]; }
  }
  if (sinSorteo()) {
    const l = V.pl.filter((p) => !p.out), quien = l.map((p) => esc(p.n)).join(', ');
    if (!V.creador) return ['Ya estás en la mesa', `${nom(V.pl[0].id)} va a sortear quién empieza.`, 'Cada quien tira dos dados. Quien saque más va primero.', null, 1];
    if (l.length < 2) return ['Faltan los demás', `Pásales el código <b>${V.code}</b> para que entren desde su celular.`, 'Pueden entrar con wifi o con datos, desde cualquier lugar.', ['invitar', '', 'Invitar con QR']];
    return ['¿Quién empieza?', `Ya entraron ${quien}. Cuando estén todos, haz el sorteo.`, 'La app tira dos dados por persona. Quien saque más va primero y los demás siguen en ese orden.', ['sorteo', '', 'Sortear quién empieza']];
  }
  if (V.toca === y.id) return [mio && V.tiro.d ? (y.dado && Math.abs(y.dado[0]) === Math.abs(y.dado[1]) ? '¡Sacaste dobles!' : 'Tiras otra vez') : 'Te toca a ti', `${mio && V.tiro.d ? 'Toca los dados y tira otra vez.' : t.mesa ? 'Tira los dados de la caja y mueve tu ficha.' : 'Toca los dados y mueve tu ficha.'}`, nt < 6 ? 'El dado blanco avanza y el rojo retrocede. La app hace la suma.' : '', t.mesa ? ['dado', '', 'Ya tiré'] : tiraB, 0, 0, 1];
  const van = V.orden, k = van.indexOf(V.toca), faltan = (van.indexOf(y.id) - k + van.length) % van.length;
  return [`Le toca a ${nom(V.toca)}`, faltan === 1 ? 'Después sigues tú.' : `Faltan ${faltan} turnos para el tuyo.`, van.length > 2 ? `El orden es ${van.map(nom).join(', ')}.` : '', null, 1, 0, 1];
};
// Lo que se aprende jugando: cada lección sale una sola vez, cuando ya hace falta.
const leccion = () => {
  const y = V.yo, p = V.props[0], l = [
    ['l-renta', p, () => `Ya eres dueño de ${esc(p.n)}. Cuando alguien caiga ahí, la app le cobra sola y a ti te llega el dinero.`],
    ['l-rojo', y.dado?.some((x) => x < 0), () => 'Te salió un dado rojo. El rojo te regresa y el blanco te avanza. Mueve tu ficha solo lo que diga el total.'],
    ['l-color', V.props.filter((q) => 'cdn'.includes(q.k)).length > 1, () => 'Junta todas las propiedades de un color. Así cobras más renta y ya puedes construir.'],
    ['l-carta', y.held.length, () => 'Guardaste una carta. Úsala cuando te convenga: está en Inicio, en Tus cosas.'],
    ['l-tablero', V.tab.length > 1 && y.vuelta, () => (V.fija ? 'Cada vez que cobras Salida pasas al siguiente tablero de la ruta. Lo que compraste en los otros sigue cobrando renta.' : 'Cada vez que cobras Salida puedes cambiarte de juego. Lo que compraste en el otro sigue cobrando renta.')],
    ['l-bolsa', y.vuelta, () => 'Ya puedes invertir en Dinero. Los precios cambian solos cada 10 segundos: a ratos suben, a ratos bajan y a veces truenan de golpe.'],
    ['l-trato', V.duenos.length > 5, () => 'Si a alguien le falta tu propiedad, véndesela cara o cámbiasela. Los tratos hacen ganar partidas.'],
    ['l-fin', V.duenos.length > 9, () => 'Pónganse de acuerdo a qué hora terminan. Gana quien tenga más, sumando dinero, propiedades e inversiones.'],
  ];
  const x = l.find(([k, si]) => si && !sabe(k)); return x && [x[0], x[2]()];
};
const guia = () => {
  if (!guiado() || V.fin || (sabe('inicio') && V.req.some((r) => r.a === V.yo.id))) return ''; // el cobro ya dice todo
  if (!sabe('inicio')) return `<section class="guia"><h2>Así se juega</h2><ol><li><b>Tira los dados</b> y mueve tu ficha en la mesa.</li><li><b>Compra</b> la propiedad donde caigas, si está libre.</li><li><b>Cobra renta</b> cuando otros caigan en lo tuyo.</li>${V.tab.length > 1 ? `<li><b>Cambia de juego</b> cada vez que cobres Salida${V.fija ? ', según la ruta' : ', si quieres'}.</li>` : ''}</ol><p>No tienes que saberte las reglas. Aquí te digo qué hacer en cada turno.</p><p>Gana la fortuna más grande. Pónganse de acuerdo a qué hora terminan.</p><div class="row"><button class="f go" data-a="guiaYa" data-v="inicio">Vamos, guíame</button><button class="f" data-a="guiaNo">Ya sé jugar</button></div></section>`;
  const [h, q, w, b, calma, nt, tip] = paso(), le = tip && calma ? leccion() : null, p = tip && calma && !le ? ayudita() : null;
  const ix = V.sub ? 'martillo' : V.yo.rul.length ? 'reloj' : b ? { salida: 'salida', irCartas: 'suerte', pest: 'hipoteca', carcel: 'carcel', irCasilla: 'impuesto', donde: 'zapato', escri: 'escritura', invitar: 'qr', sorteo: 'dados' }[b[0]] || 'dados' : V.toca === V.yo.id ? 'dados' : '', quien3 = J(V.espera || V.toca);
  return `<section class="guia${calma ? ' calma' : ''}" aria-live="polite"><div class="g3">${ix || !quien3 ? dib(ix || 'mesa') : icono(quien3.h)}<div><h2>${h}</h2><p>${q}</p></div></div>${b ? `<button class="go" data-a="${b[0]}" data-v="${b[1]}">${b[2]}</button>` : ''}${nt ? `<button data-a="guiaYa" data-v="${nt}">${b ? 'No, seguir' : 'Entendido'}</button>` : ''}${w ? `<details><summary aria-label="¿Por qué?">?</summary><p>${w}</p></details>` : ''}${le ? `<div class="pista"><span><b>Para que sepas.</b> ${le[1]}</span><button data-a="guiaYa" data-v="${le[0]}">Entendido</button></div>` : ''}${p ? `<div class="pista"><span>${p[0]}</span><button data-a="${p[1]}" data-v="${p[2]}"${p[4] ? ` data-w="${p[4]}"` : ''}>${p[3]}</button></div>` : ''}</section>`;
};
const PEST = {
  tablero: () => { const t = aqui(), y = V.yo; return `<section class="panel"><div class="tit"><h2>${esc(t.n)}</h2><button data-a="pest" data-v="banco">Regresar</button></div>
    ${t.cas && !t.mesa ? `<div class="tarj pista">${cinta(t)}</div>${pista2(t)}` : ''}${y.dado && !t.mesa ? `<div class="dados" role="group" aria-label="Tu último tiro">${y.dado.map(cara).join('')}<b class="big">${signo(y.dado[0] + y.dado[1])}</b></div>` : ''}
    <div class="stack">${hayOp() ? '<button class="go" data-a="irCasilla">Ver qué puedo hacer en mi casilla</button>' : ''}<button data-a="catC" data-v="${t.id}">Ver todas las propiedades</button>${t.cas ? '' : '<button data-a="donde">Decir dónde caí</button><button data-a="salida">Cobrar Salida</button><button data-a="comprar">Comprar algo que no está en la lista</button>'}<button data-a="reglas" data-v="${esc(t.ed)}">Reglas de este tablero</button><button data-a="codigos">Códigos QR para pegar en el tablero</button></div>${typeof FISICO[t.ed] === 'string' ? `<p style="margin:14px 0 0"><b>Se juega en la mesa:</b> ${FISICO[t.ed]}</p>` : ''}</section>
    ${expa()}${V.exp.venta ? `<section><h2>También se compran</h2><div class="esc">${EXTRA.map((e) => mini(t, e[0])).join('')}</div></section>` : ''}`; },
  banco: () => `${cosas()}${misEscrituras()}
    <div class="cuatro">${[['ve', 'obras', 'hotel', 'Construir', '#d6131c'], ['ve', 'cartas', 'suerte', 'Cartas', '#ee8420'], ['trato', '', 'trato', 'Cambiar', '#1464a5'], ['ve', 'bolsa', 'grafica', 'Invertir', '#24803f'], ['pest', 'tablero', 'globo', 'Tablero', '#0b7a75'], ['banco', '', 'banco', 'Banco', '#4f46e5'], ['ve', 'gemas', 'cofre', 'Gemas', '#a21caf'], ['nfc', '', 'qr', 'Mi QR', '#475069']].map(([a, v, i, t, g]) => `<button data-a="${a}" data-v="${v}" style="--g:${g}">${dib(i)}<b>${t}</b></button>`).join('')}</div>
    ${V.tx.length ? `<section><div class="tit"><h2>Movimientos recientes</h2><button data-a="movs">Ver todos</button></div><div class="panel movs">${V.tx.slice(0, 3).map((x) => (oculto ? fila(x).replace(/(<strong[^>]*>).*?<\/strong>/, '$1••••</strong>') : fila(x))).join('')}</div></section>` : ''}`,
  dinero: () => `<div class="caras" role="group" aria-label="Apartados de dinero">${CARAS.map(([k, n]) => `<button data-a="cara" data-v="${k}" aria-pressed="${k === caraD}">${n}</button>`).join('')}</div>${caraD === 'bolsa' ? vaquitas() + inversiones() : caraD === 'gemas' ? gemas() : caraD === 'loteria' ? loteria() : caraD === 'lana' ? divisas() : caraD === 'cambio' ? cambiador() : `<section class="panel"><h2>Mi lana en billetes</h2><label>Verlo en<select id="mon">${optD(TD(moneda) ? moneda : V.yo.tab)}</select></label><div id="fajos"></div></section>`}`,
  props: () => `<section><h2>Mis propiedades</h2><div class="row" style="margin-bottom:14px"><button class="f go" data-a="irCompra">Comprar</button><button class="f" data-a="trato">Intercambiar</button></div><div class="esc">${V.props.map((q) => { const t = T(q.b), c = FRANJA[q.col] || FRANJA[9]; return `<button data-a="prop" data-v="${q.id}" class="${q.mort ? 'hip' : ''}" style="--g:${c[0]};--gt:${c[1]}"><span class="fr">${esc(q.n)}${casitas(q)}</span>${foto(t, q.i)}<span class="dt"><span class="pr3">${dib(q.mort ? 'candado' : 'moneda')}<b><span class="oir">Renta </span>${q.mort ? 'Hipotecada' : q.k === 'm' ? 'Tu torre' : dinero(t, aComun(t, q.renta))}</b></span>${V.tab.length > 1 ? `<small>${esc(t.n)}</small>` : ''}${q.k === 'n' ? `<small>Nivel ${(q.lv || 0) + 1}</small>` : ''}</span></button>`; }).join('')}</div>${V.props.length ? '' : '<p class="mut">Aún no compras nada. Aquí verás tus escrituras, y solo tú las ves.</p>'}</section>${vaquitas()}${colores2()}`,
  cartas: () => `<section>${V.yo.carta ? jugarCarta() : `<h2>Mazos</h2><p>Saca una cuando caigas en una casilla de carta.</p><div class="mazos">${(MAZOS[aqui().ed] || []).map((m) => `<button style="--n:${m.c}" data-a="especial" data-v="${m.id}"><i>?</i>${esc(m.n)}${m.ej ? '<small>Mazo de ejemplo</small>' : m.de ? `<small>${m.cartas.length} de ${m.de} cartas</small>` : ''}</button>`).join('')}<button style="--n:#ffdf2b" data-a="saca"><i>?</i>Destino cósmico</button></div>`}</section>
  ${V.yo.ofe.length + V.yo.bon.length + V.yo.corr.length + V.yo.sup.length ? `<section><h2>Cartas de expansión</h2><p>Solo tú las ves.</p><div class="carxs">${V.yo.sup.concat(V.yo.ofe, V.yo.corr, V.yo.bon).map(cartaExp).join('')}</div></section>` : ''}
  ${V.tab.map((t) => (OBJETOS[t.ed] ? `<section class="panel"><h2>Habilidades y objetos: ${esc(t.n)}</h2>${OBJETOS[t.ed].map((o) => `<div class="li"><div><b>${o[0]}</b><br><span class="mut">${o[1]}</span></div>${o[2] ? `<button class="${V.yo.tar === o[2] ? 'go' : ''}" data-a="tarjeta" data-v="${V.yo.tar === o[2] ? '' : o[2]}">${V.yo.tar === o[2] ? 'La tengo' : 'Elegir'}</button>` : ''}</div>`).join('')}</section>` : '')).join('')}
  <section><h2>Cartas guardadas</h2>${V.yo.held.map((id) => { const c = C(id); return `<div class="li"><div><b>${esc(c[1])}</b><br><span class="mut">${esc(c[2])}</span></div>${['b18', 'b19', 'b20'].includes(id) ? '' : `<button data-a="usar" data-v="${id}">Usar</button>`}</div>`; }).join('') || '<p class="mut">No tienes cartas guardadas.</p>'}</section><button data-a="inventar" style="width:100%">Inventar una carta para el mazo</button>`,
  mesa: () => `<div class="ocho">${[['invitar', '', 'qr', 'Invitar'], ['mm', 'juegos', 'globo', 'Juegos'], V.tab.length > 1 && ['mm', 'ruta', 'salida', 'Ruta'], ['mm', 'poderes', 'rayo', 'Poderes'], ['reglas', '', 'regla', 'Reglas'], ['manual2', '', 'escritura', 'Manual'], ['mm', 'avisos', 'reloj', 'Avisos'], ['mm', 'ajustes', 'candado', 'Ajustes'], V.creador && ['mm', 'admin', 'sombrero', 'Administrar']].filter(Boolean).map(([a, v, i, t]) => `<button data-a="${a}" data-v="${v}">${dib(i)}<span>${t}</span></button>`).join('')}</div>
  ${V.creador && !V.fin && V.toca && V.orden.length > 1 && (V.espera || V.toca) !== V.yo.id ? `<button data-a="salta" style="width:100%;margin-bottom:16px">${V.espera ? `Seguir sin esperar a ${nom(V.espera)}` : `Saltar el turno de ${nom(V.toca)}`}</button>` : ''}
  <section class="panel"><h2>Jugadores</h2>${V.orden.map(J).concat(V.pl.filter((p) => p.out)).map((p) => `<div class="li">${icono(p.h)}<div><b>${esc(p.n)}</b>${p === V.pl[0] ? ' <span class="mut">administrador</span>' : ''}<br><span class="mut">${p.out ? 'En bancarrota' : esc(T(p.tab).n) + (p.jail ? ', en la cárcel' : '')}</span>${Object.keys(ARTEFACTOS).some((k) => V.art?.[k]?.o === p.id) ? `<div class="suyos">${Object.keys(ARTEFACTOS).filter((k) => V.art[k]?.o === p.id).map((k) => `<span>${dib(ARTEFACTOS[k][1])}${ARTEFACTOS[k][0]}</span>`).join('')}</div>` : ''}</div>${p.id === V.toca && !V.fin ? '<em class="turno">Le toca</em>' : ''}</div>`).join('')}</section>`,
};
// Ventanas de Mesa
const MM = {
  juegos: () => `<h2>Juegos en esta mesa</h2><p class="mut">Toca uno para ver sus reglas.</p>${V.tab.map((t) => `<button class="juego" data-a="juego" data-v="${t.id}">${dib(t.ed.startsWith('t-') ? 'globo' : t.ed.startsWith('m-') ? 'sombrero' : 'dados')}<span><b>${esc(t.n)}</b><small>${esc(V.pl.filter((p) => p.tab === t.id && !p.out).map((p) => p.n).join(', ') || 'Nadie está aquí')}</small></span></button>`).join('')}${V.sin && activas(V.tab).length ? `<h2 style="margin-top:20px">Sinergias</h2><p class="mut">Lo que tienes en un juego te sirve en los demás. Se activan solas.</p>${activas(V.tab).map(([, i, n, x]) => `<details><summary>${n}</summary><p>${x}</p></details>`).join('')}` : ''}`,
  ruta: () => `<h2>Ruta</h2><ol class="orden">${V.ruta.map((id, i) => `<li><b>${i + 1}</b><span>${esc(T(id).n)}${id === V.yo.tab ? ' <small>Estás aquí</small>' : ''}</span></li>`).join('')}</ol><p class="mut">${V.fija ? 'Al cobrar Salida todos pasan al que sigue.' : 'Al cobrar Salida cada quien elige a dónde ir.'}</p>${V.creador && !V.fin ? '<button data-a="ruta" style="width:100%;margin-bottom:8px">Cambiar la ruta</button>' : ''}`,
  poderes: () => poderesMesa(),
  avisos: () => `<h2>Avisos de la mesa</h2>${V.news.map((x) => `<div class="li"><div>${esc(noticia(x))}</div><span class="mut">${new Date(x.t).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}</span></div>`).join('')}`,
  ajustes: () => `<h2>Ajustes</h2><div class="stack"><button data-a="mudo">${mudo ? 'Prender los sonidos' : 'Apagar los sonidos'}</button><button data-a="guiaNo">${guiado() ? 'Apagar la guía' : 'Prender la guía'}</button><button data-a="quiebra">Declarar bancarrota</button><button data-a="salir">Salir en este celular</button></div>`,
  admin: () => `<h2>Administrar</h2><div class="err" role="alert"></div><div class="stack">${V.fin || V.orden.length < 2 || !V.toca ? '' : `<button data-a="salta">${V.espera && V.espera !== V.toca ? `Seguir sin esperar a ${nom(V.espera)}` : `Saltar el turno de ${nom(V.toca)}`}</button>`}<button data-a="acomoda">Corregir la ficha de un jugador</button>${V.manual.length ? '<button data-a="manual">Corregir propiedades escritas a mano</button>' : ''}<button data-a="repartir">Repartir dinero a todos</button><button data-a="mastab">Agregar otro tablero</button>${V.sin ? '' : '<button data-a="expansion" data-v="sinergias">Prender las sinergias entre cajas</button>'}${EXPANSIONES.filter((e) => !V.exp[e[0]]).map((e) => `<button data-a="expansion" data-v="${e[0]}">Agregar expansión ${e[1]}</button>`).join('')}<button data-a="fin">Terminar partida</button></div>`,
};
const pintaFajos = () => { const d = $('#fajos'); if (!d) return; const t = TD($('#mon').value); d.innerHTML = oculto ? '<p class="mut">Saldo oculto.</p>' : `<div class="big" style="font-size:30px;margin-bottom:10px">${dinero(t, V.yo.bal)}</div>${fajos(t, V.yo.bal)}`; };
// Se calcula con cada tecla: cuánto recibes y cuánto vale en todas las demás.
const convierte = () => {
  const d = $('#conv'); if (!d) return; form.cx = $('#cx').value; form.ce = $('#ce').value; form.cf = $('#cf').value; const t = TD(form.ce), z = TD(form.cf), a = n('cx'), c = a >= 0 ? aComun(t, a) : 0, u = aComun(INTER, 100);
  d.innerHTML = `<div class="big">${a >= 0 ? dinero(z, c) : 'Escribe una cantidad'}</div><p class="mut">${dinero(t, u)} = ${dinero(z, u)}. Tienes ${oculto ? '••••' : dinero(t, V.yo.div[form.ce] || 0)}.</p><details${form.mas ? ' open' : ''} id="mas"><summary>Cuánto es en las demás</summary>${monedas().filter(([k]) => k !== form.ce && k !== form.cf).map(([k, m]) => `<div class="li"><div>${esc(m)}</div><strong>${dinero(TD(k), c)}</strong></div>`).join('') || '<p class="mut">No hay más monedas en esta mesa.</p>'}</details>`;
};

let cartaVista = null, antes = null, cuadroSal = 0, limpia = 0;
const hito = {}, DURA = { abre: 900, cierra: 700, mundo: 1300, anda: 750, atras: 750, sube: 1100, baja: 1100, pasa: 320 };
const cambios = () => {
  const y = V.yo, h = { m: V.code, c: !V.fin && !y.out && dado()[0] === 'no', tab: y.tab, pos: y.pos, bal: y.bal, div: { ...y.div }, pest }, a = antes?.m === h.m ? antes : null, t = performance.now(), L = aqui().cas?.length || 1;
  if (!activo) {
    if (a) {
      if (a.c !== h.c) { delete hito.abre; delete hito.cierra; hito[h.c ? 'cierra' : 'abre'] = t; }
      if (a.tab !== h.tab) hito.mundo = t; else if (a.pos !== h.pos) { delete hito.anda; delete hito.atras; hito[(h.pos - a.pos + L) % L > L / 2 ? 'atras' : 'anda'] = t; }
      if (a.bal !== h.bal) { delete hito.sube; delete hito.baja; hito[h.bal > a.bal ? 'sube' : 'baja'] = t; hito.de = a.bal; }
      if (a.pest !== h.pest) hito.pasa = t;
    }
    antes = h;
  }
  const vivos = Object.keys(DURA).filter((k) => t - (hito[k] ?? -1e9) < DURA[k]), e = document.documentElement?.style; if (e) { vivos.forEach((k) => e.setProperty('--t-' + k, Math.round(hito[k] - t) + 'ms')); e.setProperty('--z', -Math.round(t % 60000) + 'ms'); }
  $('#app').className = $('#nav').className = vivos.join(' '); clearTimeout(limpia); if (vivos.length) limpia = setTimeout(() => { $('#app').className = $('#nav').className = ''; }, Math.max(...vivos.map((k) => hito[k] + DURA[k] - t)) + 40);
};
// El saldo cuenta hasta su nueva cantidad.
const cuentaSaldo = () => {
  const k = hito.sube ? 'sube' : hito.baja ? 'baja' : '', e = $('.tarj .sal'); if (V && !oculto) document.querySelectorAll('.tbs .sc').forEach((x) => { const w = x.closest('.tb').dataset.k; if (TD(w)) x.textContent = enTarj(w, antes || V.yo); }); if (!globalThis.requestAnimationFrame) return; cancelAnimationFrame(cuadroSal); if (!V || !e || oculto || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const x = k ? Math.min(1, (performance.now() - hito[k]) / 800) : 1, v = antes || V.yo, b = v.bal; e.textContent = plata(x < 1 ? Math.round((hito.de + (b - hito.de) * (1 - (1 - x) ** 3)) / 100) * 100 : b, T(v.tab)); if (x < 1) cuadroSal = requestAnimationFrame(cuentaSaldo);
};
const pinta = () => {
  if (!V) { antes = null; $('#app').className = $('#nav').className = ''; $('#nav').innerHTML = ''; $('#app').innerHTML = ses ? `${portada()}<main><p>Abriendo tu banco...</p></main>` : INI[modo](); return; }
  if (dedo && performance.now() - dedo < 5000 && $('.tbs')) { debe = 1; return; }
  const y = V.yo; cambios();
  const foco = document.activeElement?.id, pos = foco === 'cx' ? $('#cx').selectionStart : 0, puesto = V.yo.carta === cartaVista ? [...document.querySelectorAll('#app select[id],#app input[id]')].filter((e) => !['cx', 'ce', 'cf', 'mon'].includes(e.id)).map((e) => [e.id, e.value]) : []; cartaVista = V.yo.carta;
  form.ce = V && TD(form.ce) ? form.ce : y.tab; form.cf = TD(form.cf) && form.cf !== form.ce ? form.cf : form.ce === 'int' ? y.tab : 'int'; const rodo = $('.carr')?.scrollLeft;
  $('#app').innerHTML = `<header class="top app"><div class="marca">${icono(y.h)}<span class="quien"><b>${pest === 'banco' ? 'Hola, ' : ''}${esc(y.n)}</b>${letrero()}</span><button data-a="invitar">Mesa ${V.code}</button></div></header><main>${V.fin || y.out || !V.sorp?.r ? '' : sorteoEv()}${V.fin ? '' : tarjeta()}${V.fin ? final() : y.out ? `<h2>Caíste en bancarrota</h2><p>Espera a que termine la partida para ver las fortunas.</p>${V.creador ? `<p>Sigues siendo el administrador.</p><div class="stack"><button class="go" data-a="salta">Saltar un turno</button><button data-a="acomoda">Corregir la ficha de un jugador</button>${V.manual.length ? '<button data-a="manual">Corregir propiedades escritas a mano</button>' : ''}<button data-a="repartir">Repartir dinero a todos</button><button data-a="mastab">Agregar otro tablero</button><button data-a="fin">Terminar partida</button></div>` : ''}` : (pest === 'banco' ? (V.sorp?.r ? '' : sorteoEv()) + (guia() || paso2()) : '') + arriba() + (guiado() || V.yo.sal || V.yo.rul.length || pest !== 'banco' ? '' : estreno()) + PEST[pest]()}</main>`;
  $('#nav').innerHTML = V.fin || y.out ? '' : [['banco', 'inicio', 'Inicio'], ['props', 'portafolio', 'Propiedades'], ['dado'], ['dinero', 'alcancia', 'Dinero'], ['mesa', 'mesa', 'Mesa']].map(([k, i, t]) => (k === 'dado' ? botonDado() : `<button data-a="pest" data-v="${k}"${k === pest || (k === 'banco' && ['tablero', 'cartas'].includes(pest)) ? ' aria-current="page"' : ''}>${PLANO[i]}${t}</button>`)).join(''); if (rodo && $('.carr')) $('.carr').scrollLeft = rodo;
  for (const [id, v] of puesto) { const e = document.getElementById(id); if (e && (e.tagName !== 'SELECT' || [...e.options].some((o) => o.value === v))) e.value = v; }
  cuentaSaldo(); ponTarj(); pintaFajos(); const ru = $('#ruta'), yo = ru?.querySelector('.yo'); if (yo) ru.scrollLeft = yo.offsetLeft - ru.clientWidth / 2 + yo.clientWidth / 2;
  convierte(); if (foco === 'cx' && $('#cx')) { $('#cx').focus(); $('#cx').setSelectionRange(pos, pos); }
};

const quienes = (v, et) => { const s = otros().some((p) => p.id === v) ? v : otros()[0]?.id; return `<p class="et">${et}</p><div class="avs" role="group" aria-label="${et}">${otros().map((p) => `<button type="button" data-a="quien" data-v="${p.id}" aria-pressed="${p.id === s}" aria-label="${esc(`${p.n}, ${HEROES[p.h][0]}`)}">${icono(p.h)}<span>${esc(p.n)}</span></button>`).join('')}</div><select id="a" hidden>${optJ(s)}</select>`; };
const montos = (div) => `${div ? `<label>Moneda<select id="dv">${optD(typeof div === 'string' ? div : V.yo.tab)}</select></label>` : ''}<input class="amt" id="x" inputmode="text" autocomplete="off" placeholder="${pista(aqui())}" aria-label="Cantidad"><p class="mut" id="eq" style="text-align:center;margin:6px 0 10px">En moneda de ${esc(aqui().n)}</p><div class="rap">${[50, 100, 200].map((x) => `<button type="button" data-a="rapido" data-v="${x}">${plata(aComun(aqui(), escala(aqui().ini, x)))}</button>`).join('')}</div>`;
const marcas = (l, k, on) => l.map((p) => `<label class="ed"><input type="checkbox" data-${k}="${p.id}"${p.id === on ? ' checked' : ''}><span>${esc(p.n)}${p.mort ? ' (hipotecada)' : ''}</span><small>${esc(T(p.b).n)}</small></label>`).join('') || '<p class="mut">No hay propiedades.</p>';
const pregunta = (t, a, b, v = '') => abrir(`<h2>${t}</h2><div class="err" role="alert"></div><button class="blue" data-a="${a}" data-v="${v}" style="width:100%;margin-bottom:8px">${b}</button>`);
const solo = () => (otros().length ? 0 : (toast('Todavía no hay otro jugador en la mesa'), 1));
const entra = (r, nuevo) => { ses = { code: r.code, tok: r.tok }; guarda.set('sesion', ses); form.pin = ''; V = null; visto = 0; pest = 'banco'; pinta(); api({ a: 'ver', ...ses }).then((v) => { recibe(v); if (v.creador) subeTodas(); if (nuevo && v.tx.length === 1 && !$('#dlg').open) abrir(`<h2>El banco te repartió ${plata(v.yo.bal)}</h2>${fajos(aqui(), v.yo.bal)}<p class="mut">Se abonó solo a tu cuenta. No tienes que contar billetes.</p>`); }, () => {}); };
const leeYo = () => { form.nombre = $('#nombre').value; form.pin = $('#pin').value; if (!form.h) throw Error('Elige un personaje'); return { n: form.nombre, h: form.h, pin: form.pin }; };
const espera2 = async (f) => { if (ocupado) return; ocupado = true; try { await f(); } catch (e) { falla(e.name === 'TypeError' || e.name === 'TimeoutError' ? 'Sin conexión con el banco' : e.message); } ocupado = false; };
const conserva = () => { if ($('#nombre')) form.nombre = $('#nombre').value; if ($('#pin')) form.pin = $('#pin').value; };

const optP = (l) => l.map((q) => `<option value="${q.id}">${esc(q.n)}${q.o === V.yo.id ? '' : ', de ' + nom(q.o)}</option>`).join('');
const ajenas = () => V.duenos.filter((q) => q.o !== V.yo.id && !q.s);
const corregir = (t, i, e) => (V.creador && typeof i === 'number' ? `<details style="margin-bottom:14px"><summary>Corregir como administrador</summary>${campo('rn', 'Nombre', e.n, 'maxlength="40"')}<div class="row">${campo('rp', 'Precio', e.price)}${V.eq ? `<input type="hidden" id="rr" value="${e.rs[0]}">` : campo('rr', 'Renta sola', e.rs[0])}</div>${V.eq ? '<p class="mut">La renta la ajusta la app según el precio.</p>' : ''}${!V.eq && e.hm === 1 ? `<div class="row">${campo('rg', 'Renta con el color', e.g ?? e.rs[0] * 2)}${campo('rm', 'Renta con mejora', e.rs[1])}${campo('rh', 'Costo de la mejora', e.hc)}</div>` : ''}<button data-a="renombra" data-v="${i}" data-w="${t.id}">Guardar para todos</button><label style="margin-top:14px">Foto de tu tarjeta<input type="file" accept="image/*" capture="environment" data-sube="${t.id}_${i}"></label><p class="mut">La verán todos en la mesa.</p></details>` : '');
// La foto se achica en el celular antes de mandarla.
const achica = async (f) => { const b = await createImageBitmap(f), z = Math.min(1, 640 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * z); c.height = Math.round(b.height * z); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); for (const q of [0.78, 0.6, 0.45, 0.3]) { const s = c.toDataURL('image/jpeg', q); if (s.length < 105000) return s; } throw Error('Esa foto pesa mucho'); };
const sube = (id, f) => espera2(async () => { const img = await achica(f), r = await api({ a: 'foto', ...ses, id, img }); const [b, i] = id.split('_'), m = guarda.get('fotos') || {}; (m[T(b).ed] ??= {})[i] = img; guarda.set('fotos', m); cerrar(); recibe(r.vista); A.escri(i, b); toast('Foto guardada'); });
// Tus fotos se guardan en este celular y se ponen solas en la siguiente mesa.
const subeTodas = async () => { const m = guarda.get('fotos') || {}; for (const t of V.tab) for (const [i, img] of Object.entries(m[t.ed] || {})) if (!V.fotos[`${t.id}_${i}`]) try { await api({ a: 'foto', ...ses, id: `${t.id}_${i}`, img }); } catch {} };
const A = {
  sorteo() { op({ t: 'sorteo' }); },
  sube(id, d) { conserva(); form.elegidas = mueve(form.elegidas, id, d); guarda.set('coleccion', form.elegidas); const y = scrollY; pinta(); scrollTo(0, y); },
  ruta() { form.ruta = [...V.ruta]; form.rfija = V.fija; A.rutaVe(); },
  rutaVe() { abrir(`<h2>Ruta de los tableros</h2><p>Usa las flechas para cambiar el orden.${V.tiro ? ' Nadie se mueve de donde está: cuenta desde su próxima Salida.' : ' Todos empiezan en el 1.'}</p>${filas(form.ruta, (id) => T(id).n, 'rutaSube')}${casillaFija(form.rfija)}<div class="err" role="alert"></div><button class="go" data-a="ruta2" style="width:100%;margin:12px 0 8px">Guardar ruta</button>`); },
  rutaSube(id, d) { form.rfija = $('#rfija').checked ? 1 : 0; form.ruta = mueve(form.ruta, id, d); A.rutaVe(); },
  ruta2() { op({ t: 'ruta', l: form.ruta, fija: $('#rfija').checked ? 1 : 0 }, 'Ruta guardada'); },
  irTab() { cerrar(); A.dado(); }, irCartas() { A.pest('cartas'); }, irCasilla() { abrir(`${enCas(aqui())}<div class="err" role="alert"></div>`); },
  // El botón de los dados hace lo que toca en ese momento.
  dado() {
    if (ocupado || activo) return; const [k, , a, v, m] = dado(); if (k === 'no') { toast(m); if (pest !== 'banco') A.pest('banco'); const b = $('nav .dado'); b?.classList.remove('forza'); void b?.offsetWidth; b?.classList.add('forza'); return; }
    if (a === 'tirar') $('nav .dado')?.classList.add('rueda'); A[a](v);
  },
  yaTire() { abrir('<h2>Dados de la caja</h2><p>En este tablero tiras los dados de verdad. Avísale a la app cuando acabes, para que le toque a quien sigue.</p><div class="err" role="alert"></div><div class="stack"><button class="go" data-a="listo">Ya terminé mi turno</button><button data-a="listo" data-v="1">Saqué dobles: sigo yo</button><button data-a="irCompra">Caí en una propiedad</button></div>'); },
  listo(d) { op({ t: 'listo', d: d ? 1 : 0 }, () => { cerrar(); }); },
  donde() { const y = V.yo, z = y.dado ? y.dado[0] + y.dado[1] : 0; abrir(`<h2>¿Dónde caíste?</h2><p>${z ? `Mueve tu ficha <b>${signo(z)}</b> y dime en qué casilla quedó.` : 'Dime en qué casilla quedó tu ficha.'}</p><div class="err" role="alert"></div><div class="stack"><button class="go" data-a="irCompra">En una propiedad</button><button data-a="salida">En Salida, o pasé por ella</button>${caiste()}<button data-a="listo">En otra casilla: no pasa nada</button></div>`); },
  cobro() { abrir(`<h2 data-cobro="${V.req.filter((r) => r.a === V.yo.id).map((r) => r.id).join()}">Te toca pagar</h2>${cobros(1)}<div class="err" role="alert"></div>`); },
  verPoder() { abrir(tuPoder()); },
  movs() { abrir(`<h2>Movimientos</h2>${V.tx.map(fila).join('') || '<p>Todavía no hay movimientos.</p>'}`); },
  mm(k) { abrir(MM[k]()); }, salta() { op({ t: 'salta' }, 'Listo, sigue el juego'); },
  guiaYa(k) { guarda.set('guiaya', [...(guarda.get('guiaya') || []), `${V.code}/${k}`].slice(-40)); pinta(); scrollTo(0, 0); }, guiaNo() { guarda.set('guia', guiado() ? 0 : 1); pinta(); toast(guiado() ? 'Guía prendida' : 'Guía apagada. La prendes en Mesa, Ajustes'); if ($('#dlg').open) A.mm('ajustes'); }, irCompra() { V.tab.length > 1 ? A.catJ() : A.catC(V.yo.tab); },
  catJ() { abrir(`<h2>¿En qué juego?</h2><div class="cajas">${V.tab.map((t) => `<button class="caja" data-a="catC" data-v="${t.id}">${caratula(t.ed, t.id)}<b>${esc(t.n)}</b>${t.id === V.yo.tab ? '<i class="num">Tu ficha</i>' : ''}</button>`).join('')}</div>`); },
  catC(b) { const t = T(b), cs = [...new Set(t.cat.map((e) => e.col))]; abrir(`<h2>¿De qué color?</h2><p>${esc(t.n)}</p><div class="pal">${cs.map((c) => { const l = t.cat.map((e, i) => [e, i]).filter(([e]) => e.col === c), n = l.filter(([, i]) => !due(t.id, i)).length; return `<button data-a="catT" data-v="${t.id}" data-w="${c}" style="--g:${FRANJA[c][0]};--gt:${FRANJA[c][1]}"><b>${grupoDe(t, c)}</b><small>${n ? `${n} de ${l.length} ${n > 1 ? 'libres' : 'libre'}` : 'Todas con dueño'}</small></button>`; }).join('')}</div><div class="stack" style="margin-top:12px">${t.cas ? `<button data-a="catO" data-v="${t.id}">Mi ficha está en otra casilla</button>` : ''}${V.tab.length > 1 ? '<button data-a="catJ">Cambiar de juego</button>' : ''}</div>`); },
  catT(b, c) { const t = T(b); c = Number(c); abrir(`<h2>${grupoDe(t, c)}</h2><p>${esc(t.n)}. Toca tu tarjeta.</p><div class="esc" style="margin-bottom:12px">${t.cat.map((e, i) => (e.col === c ? tarjCat(t, i) : '')).join('')}</div><button data-a="catC" data-v="${t.id}" style="width:100%;margin-bottom:8px">Ver otro color</button>`); },
  catO(b) { const t = T(b); abrir(`<h2>¿En cuál casilla?</h2><p>Cuenta desde Salida, que es la 0.</p><div class="err" role="alert"></div><div class="stack">${t.cas.map((c, i) => (typeof c === 'number' ? '' : `<button data-a="aquiCas" data-v="${i}" data-w="${t.id}">${esc(nomCas(t, c, i))}, casilla ${i}</button>`)).join('')}</div><button data-a="catC" data-v="${t.id}" style="width:100%;margin-bottom:8px">Regresar</button>`); },
  catM(v, b) { const t = T(b), q = due(b, num(v)); abrir(`<h2>${esc(q.n)} es tuya</h2><div class="err" role="alert"></div>${miCasilla(t, v)}<button data-a="prop" data-v="${q.id}" style="width:100%;margin-bottom:8px">Ver mi propiedad</button>`); },
  aqui(v, b) { const i = num(v); op({ t: 'aqui', tab: b, i }, () => { if (!due(b, i)) return A.escri(v, b); cerrar(); turno(); }); },
  aquiCas(v, b) { op({ t: 'aqui', tab: b, pos: Number(v) }, () => { cerrar(); turno(); }); }, irSaca() { A.pest('cartas'); A.saca(); },
  tirar() { op({ t: 'tirar' }, turno).then(() => $('nav .dado')?.classList.remove('rueda')); }, reglas(v) { abrir(reglas(v, V ? { tab: V.tab, eq: V.eq, monto: montoDe, texto: enPlata, ruedas: V.ruedas } : null)); },
  acomoda(a, b) {
    const p = J(a || V.yo.id), t = T(b || p.tab);
    abrir(`<h2>Corregir ficha</h2><label>Jugador<select id="aj">${ops(V.pl.filter((x) => !x.out).map((x) => [x.id, x.n]), p.id)}</select></label><label>Tablero<select id="at">${optT(t.id)}</select></label>${t.cas ? `<label>Casilla<select id="ac">${ops(t.cas.map((c, i) => [i, `${i + 1}. ${nomCas(t, c, i)}`]), t.id === p.tab ? p.pos : 0)}</select></label>` : ''}<p class="mut">No cobra Salida ni renta. Si estaba en la cárcel, sale. Toda la mesa recibe el aviso.</p><div class="err" role="alert"></div><button class="go" data-a="acomoda2" style="width:100%;margin-bottom:8px">Guardar</button>`);
  },
  acomoda2() { op({ t: 'colocar', a: $('#aj').value, tab: $('#at').value, pos: $('#ac') ? Number($('#ac').value) : undefined }, 'Ficha corregida'); },
  manual() { abrir(`<h2>Propiedades escritas a mano</h2><div class="err" role="alert"></div>${V.manual.map((q) => `<div class="cfg"><b>${esc(q.n)}</b><div class="row">${campo('cr-' + q.id, 'Renta', q.rent)}${campo('ch-' + q.id, 'Costo por casa', q.hc)}</div><button data-a="corrige" data-v="${q.id}">Guardar</button></div>`).join('')}`); },
  escri(v, b) {
    const i = /^\d+$/.test(v) ? Number(v) : v, t = T(b || V.yo.tab), e = escritura(t, i), q = due(t.id, i); if (!e) return toast('Esa escritura no está en juego');
    if (q && q.o === V.yo.id) return A.prop(q.id);
    const gratis = V.auto === V.yo.id || V.yo.gratis || V.yo.ofe.includes('f02'), y = V.yo, lejos = t.cas && !y.compra && !y.gratis && (!y.usa || t.cas[y.pos] !== (typeof i === 'number' ? i : EXTRA.find((z) => z[0] === i)[3]));
    const compra = !q && t.id === y.tab && !lejos && !novato(t); abrir(`${marca(t.id, i)}<div${compra ? ' class="corta"' : ''}>${deed(t, e, null, i, compra)}</div><div class="err" role="alert"></div>${q ? `${q.s ? pastel(q) : ''}<p><b>${q.s ? `Está en vaquita y manda ${nom(q.o)}` : `Es de ${nom(q.o)}`}.</b> ${t.mesa ? 'El dueño te cobra desde su celular.' : 'Si caíste aquí, te llegará el cobro.'}</p>${t.mesa || y.jail || (t.id === y.tab && t.cas && y.usa && t.cas[y.pos] === i) ? '' : miCasilla(t, i)}<button${q.s ? ' hidden' : ''} data-a="trato" data-v="${q.o}" data-w="${q.id}" style="width:100%;margin-bottom:8px">Proponer intercambio</button>${merc(q.id).hay ? `<button class="go" data-a="entrarle" data-v="${q.id}" style="width:100%;margin-bottom:8px">Entrarle: queda ${merc(q.id).hay} %</button>` : ''}` : t.id !== V.yo.tab ? `<p>Está libre. La app tiene tu ficha en ${esc(aqui().n)}.</p>${y.jail ? '' : miCasilla(t, i)}` : lejos ? `<p>Está libre. La app tiene tu ficha en ${esc(nomCas(t, t.cas[y.pos], y.pos))}.</p>${y.jail ? '' : miCasilla(t, i)}` : novato(t) ? '<p><b>Está libre, pero en la primera vuelta nadie compra.</b></p>' : `${V.yo.held.includes('b19') && !gratis ? '<label class="ed"><input type="checkbox" id="ps"><span>Usar Contrato secreto: pagar la mitad</span></label>' : ''}${guiado() ? ((s) => `<div class="sema ${s[0]}"><i aria-hidden="true"></i><b>${s[1]}</b>${s[2] ? `<span>${s[2]}</span>` : ''}</div>`)(sema(t, i)) : ''}<div class="stack"><button class="go" data-a="compra" data-v="${i}">${gratis ? 'Tomar gratis' : `Comprar por ${dinero(t, aComun(t, e.price))}`}</button>${gratis ? '' : notaAhorro(Math.ceil(aComun(t, e.price)))}<div class="dos3">${!gratis && typeof i === 'number' && otros().length ? `<button data-a="parteDe" data-v="${i}">${dib('trato')}Vaquita</button>` : ''}<button data-a="subastar" data-v="${i}">${dib('martillo')}Subastar</button></div></div>${reglaDe(t).sub && typeof i === 'number' && otros().length ? '<p class="mut">Si no la compras, sale a subasta sola cuando sigan los tiros.</p>' : ''}`}${corregir(t, i, e)}`);
  },
  compra(v) { op({ t: 'comprar', i: /^\d+$/.test(v) ? Number(v) : v, secreto: $('#ps')?.checked ? 1 : 0 }, 'Ya es tuya'); },
  sigue, caigo(v) { op({ t: 'caigo', tab: V.yo.tab, i: num(v) }, () => { pest = 'banco'; pinta(); return V.req.some((r) => r.a === V.yo.id) ? '' : 'No hay renta que pagar'; }); },
  caigoCas(v) { op({ t: 'caigo', tab: V.yo.tab, pos: Number(v) }, turno); }, codigos() { location.href = 'codigos.html#' + V.tab.map((t) => t.ed).filter(Boolean).join(','); },
  subastar(v) { op({ t: 'subasta', i: /^\d+$/.test(v) ? Number(v) : v }, 'Subasta abierta'); }, subastaMia(prop) { op({ t: 'subasta', prop }, 'Subasta abierta'); },
  toque() { op({ t: 'toca' }, 'Listo. Ya contó'); }, abreReto() { pideToque(); },
  async eligeReto(v) { if (ocupado) return; const i = Number(v?.dataset ? v.dataset.v : v); await op({ t: 'elige', v: i }); }, async tiraReto() { const r = V.sorp?.r; if (!r?.dd || !r.faltan.includes(V.yo.id) || ocupado) return; $('#dlg .btn4')?.classList.add('va'); suena('dados'); tiro3 = { id: r.id, t: performance.now() + 1e4 }; await op({ t: 'dado' }); $('#dlg .btn4')?.classList.remove('va'); },
  puja(c) { op({ t: 'puja', id: V.sub.id, c: Number(c) }, 'Vas ganando'); },
  renombra(i, tab) { const d = { n: $('#rn').value.trim(), price: n('rp'), rent: n('rr'), ...($('#rg') ? { g: n('rg'), m: n('rm'), hc: n('rh') } : {}) }, ed = T(tab).ed; op({ t: 'renombrar', tab, i: Number(i), ...d }, () => { const m = guarda.get('mias') || {}; (m[ed] ??= {})[i] = d; guarda.set('mias', m); return 'Escritura guardada'; }); },
  trato(a, suya) {
    if (solo()) return; const q = a || otros()[0].id, ch = marcas;
    abrir(`<h2>Intercambio</h2><label>Con<select id="ti">${optJ(q)}</select></label><h2 style="font-size:19px">Yo doy</h2>${ch(V.props.filter((p) => !p.h && !p.s), 'doy')}${campo('td', `Dinero que doy, en ${esc(aqui().n)}`, '0')}<h2 style="font-size:19px">Yo recibo</h2><div id="suyas">${ch(V.duenos.filter((p) => p.o === q && !p.s), 'pido', suya)}</div>${campo('tp', 'Dinero que pido', '0')}<div class="err" role="alert"></div><button class="go" data-a="trato2" style="width:100%;margin-bottom:8px">Mandar propuesta</button>`);
  },
  trato2() { const l = (k) => [...document.querySelectorAll(`[data-${k}]:checked`)].map((e) => e.dataset[k]); op({ t: 'trato', a: $('#ti').value, doy: l('doy'), pido: l('pido'), dx: n('td'), px: n('tp') }, 'Propuesta enviada'); },
  cierre(id) { op({ t: 'cierre', id, ok: 1 }, 'Intercambio hecho'); }, nocierre(id) { op({ t: 'cierre', id }, 'Propuesta cerrada'); },
  impuesto(v) { op({ t: 'impuesto', poder: v === '1' ? 1 : 0, diez: v === '2' ? 1 : 0 }); }, familia(v) { conserva(); form.fam = v; const y = scrollY; pinta(); scrollTo(0, y); }, tramo() { abrir(`<h2>Avanzar en el transporte</h2><p>Puedes llegar hasta antes del siguiente transporte. Si pasas por Salida, cobras.</p><div class="err" role="alert"></div><div class="row">${[1, 2, 3, 4, 5, 6, 7].map((k) => `<button class="f" data-a="tramo2" data-v="${k}">${k}</button>`).join('')}</div>`); }, tramo2(k) { op({ t: 'tramo', n: Number(k) }, turno); },
  entrega(id) { const r = V.req.find((x) => x.id === id), l = r ? conQue(r) : []; if (!l.length) return toast('No tienes con qué pagar así'); abrir(`<h2>Pagar con una propiedad</h2><p>${reglaDe(T(l[0].b)).entrega === 'total' ? 'Con una basta para quedar a mano.' : 'Se descuenta su precio de lo que debes.'}</p><label>Entrego<select id="en">${optP(l)}</select></label><div class="err" role="alert"></div><button class="go" data-a="entrega2" data-v="${id}" style="width:100%;margin-bottom:8px">Entregar</button>`); }, entrega2(id) { op({ t: 'entregar', id, prop: $('#en').value }, 'Propiedad entregada'); },
  alBanco(id) { const q = V.props.find((x) => x.id === id); pregunta(`¿Venderle ${esc(q.n)} al banco? Vuelve a quedar libre para todos.`, 'alBanco2', 'Vender al banco', id); }, alBanco2(id) { op({ t: 'alBanco', id }, 'Vendida al banco'); }, especial(m) { op({ t: 'especial', m }, turno); }, tarjeta(v) { op({ t: 'tarjeta', v }, v ? 'Recompensas activadas' : 'Tarjeta devuelta'); },
  vuelo() { const t = aqui(); abrir(`<h2>${NOMVUELO(t)}</h2><p>${V.boleto.c ? `Cuesta ${dinero(t, V.boleto.c)}${V.boleto.a ? ` y le toca a ${nom(V.boleto.a)}, que tiene más aerolíneas` : ''}.${valeDe('vuelo', V.boleto.c) ? ` Tu vale paga ${plata(valeDe('vuelo', V.boleto.c))}.` : ''}` : 'Para ti es gratis.'} ${reglaDe(t).anda ? 'Si pasas por Salida, cobras.' : 'No se cobra Salida.'}</p><label>¿A dónde?<select id="vu">${ops(t.cat.map((q, i) => [i, q.n + (due(t.id, i) ? ', de ' + J(due(t.id, i).o).n : '')]))}</select></label><div class="err" role="alert"></div><button class="go" data-a="vuelo2" style="width:100%;margin-bottom:8px">Ir ahí</button>`); },
  vuelo2() { op({ t: 'volar', i: Number($('#vu').value) }, turno); },
  forzado() { if (!V.props.length || !ajenas().length) return toast('Faltan propiedades para intercambiar'); abrir(`<h2>Intercambio forzado</h2><label>Doy<select id="fm">${optP(V.props)}</select></label><label>Me quedo con<select id="fs">${optP(ajenas())}</select></label><p class="mut">No se puede quitar una propiedad de un color completo.</p><div class="err" role="alert"></div><button class="go" data-a="forzado2" style="width:100%;margin-bottom:8px">Intercambiar</button>`); },
  forzado2() { op({ t: 'forzar', mia: $('#fm').value, suya: $('#fs').value }, 'Intercambio hecho'); },
  girar() { const b = $('#ev .ev-g'); if (b) { b.disabled = true; b.textContent = 'Girando'; } op({ t: 'girar' }, turno).then(() => { if (b && !activo) { b.disabled = false; b.textContent = 'Girar'; } }); }, ficha() { op({ t: 'girar', ficha: 1 }); }, cai(c) { op({ t: 'cai', c }, turno); },
  perdona(id) { op({ t: 'perdona', id }, 'Ganaste una ficha de giro'); }, siete() { op({ t: 'siete', pos: Number($('#s7').value) }, 'Listo'); }, tira(id) { pregunta(`¿Descartar ${cual(id)[1]}?`, 'tira2', 'Descartar', id); }, tira2(id) { op({ t: 'tira', id }, 'Carta descartada'); },
  corrupta(id) {
    const c = cual(id), h = pideHtml(c[3], c[5], id); if (h === null) return toast('Ahora no hay con qué usarla');
    abrir(`${naipe2(naipeExp(id))}${h}<div class="err" role="alert"></div><button class="go" data-a="corrupta2" data-v="${id}" style="width:100%;margin-bottom:8px">Jugar carta</button>`);
  },
  corrupta2(id) { op({ t: 'corrupta', id, ...leePide('#dlg') }, turno); },
  arte(k, nuevo) {
    k = String(k); const [n, i, x, cu] = ARTEFACTOS[k], l = k === '5' ? heroes() : [], puesto = k === '5' && V.props.find((z) => z.id === V.art[5]?.q && !z.h && !z.s), solo = k === '6' || puesto || (k === '4' && (V.yo.jail || aqui().ed !== 't-marvel3'));
    abrir(`${nuevo === 1 ? '<h2>¡Ganaste un artefacto!</h2>' : ''}<h2>${n}</h2><div class="centro">${dib(i)}</div><p>${x}</p><p><b>${puesto ? `Lo tiene ${esc(puesto.n)}.` : cu}</b></p>${nuevo === 1 ? '<p>Lo encuentras en Inicio, en Tus cosas. Otro jugador te lo puede quitar si le sale el mismo.</p>' : ''}${solo ? '' : `${k === '2' ? `<label>¿A quién?<select id="aa">${optJ()}</select></label>` : ''}${l.length ? `<label>¿A qué héroe?<select id="ah">${ops(l.map((q) => [q.id, q.n]))}</select></label>` : ''}<div class="err" role="alert"></div>${k === '5' && !l.length ? '<p><b>Todavía no tienes un héroe al que dárselo.</b></p>' : k === '1' && !V.yo.jail ? '' : `<button class="go" data-a="arte2" data-v="${k}" style="width:100%;margin-bottom:8px">${nuevo === 1 ? 'Usar ahora' : 'Usar'}</button>`}`}`);
  },
  arte2(k) { op({ t: 'artefacto', k: Number(k), a: $('#aa')?.value, id: $('#ah')?.value }, 'Artefacto usado'); },
  celda(q) { op({ t: 'celda', q }, q === 'carta' ? 'Tomaste una carta' : 'Saliste de la cárcel'); },
  expansion(id) { op({ t: 'expansion', id }, 'Expansión agregada'); },
  repartir() { abrir(`<h2>Repartir a todos</h2>${montos()}<p>Cada jugador recibe esta cantidad del banco, convertida a su tablero.</p><div class="err" role="alert"></div><button class="go" data-a="repartir2" style="width:100%;margin-bottom:8px">Repartir</button>`); equiv(); }, repartir2() { op({ t: 'repartir', x: n('x') }, 'Dinero repartido'); },
  poderThor() { op({ t: 'poder', a: $('#th').value }, 'Poder usado'); },
  cerrar() { cerrar(); }, recibo, ojo() { oculto = !oculto; guarda.set('oculto', oculto); pinta(); },
  ir(v) { conserva(); modo = v; form.ocupados = []; pinta(); scrollTo(0, 0); },
  heroe(v) { conserva(); form.h = v; const y = scrollY; pinta(); scrollTo(0, y); },
  buscar: () => espera2(async () => { const c = $('#codigo').value.trim().toUpperCase(), r = await api({ a: 'mesa', code: c }); Object.assign(form, { code: c, ocupados: r.ocupados, tableros: r.tableros, h: '' }); modo = 'unir'; pinta(); scrollTo(0, 0); }),
  unirme: () => espera2(async () => entra(await api({ a: 'unir', code: form.code, ...leeYo() }), 1)),
  crear: () => espera2(async () => {
    const tableros = form.elegidas.map((id) => { const e = EDICIONES.find((x) => x.id === id), mias = guarda.get('mias')?.[id], ini = n('ini-' + id), s = $('#sal-' + id).value.trim(), sal = s ? n('sal-' + id) : null, nm = (e.marca === 'Otro' ? '' : e.marca + ' ') + e.n; if (!(ini > 0) || (s && !(sal > 0))) throw Error(`Revisa el dinero de ${nm}`); return { ed: id, n: nm, sim: e.sim, ini, sal, mias }; });
    entra(await api({ a: 'crear', tableros, exp: { ...form.exp, eq: 1, ruta: form.fija !== 0 ? 1 : 0 }, ...leeYo() }), 1);
  }),
  pest(v) { cerrar(); pest = v; pinta(); scrollTo(0, 0); },
  pagar(v, d) { if (solo()) return; abrir(`<h2>Transferir</h2>${quienes(v, 'Para')}${montos(d || 1)}${campo('por', 'Concepto', '', 'maxlength="60" placeholder="Transferencia"')}<div class="err" role="alert"></div><button class="go" data-a="pagar2" style="width:100%;margin-bottom:8px">Transferir</button>`); equiv(); },
  pagar2() { op({ t: 'pagar', a: $('#a').value, x: n('x'), tab: $('#dv').value, por: $('#por').value }); },
  pagalink(a, x, tab) { op({ t: 'pagar', a, x: Number(x), tab, por: 'Pago con QR' }); },
  quien(v) { $('#a').value = v; document.querySelectorAll('.avs button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v)); equiv(); },
  rapido(v) { const t = $('#dv') ? TD($('#dv').value) : aqui(); $('#x').value = String(escala(t.ini, Number(v))); equiv(); },
  verTarj(k) { const t = TD(k), mias = V.props.filter((q) => q.b === k), l = (i, b, a) => `<div>${dib(i)}<b>${b}</b><small>${a}</small></div>`, bt = (a, i, x) => `<button data-a="${a}" data-v="${k}">${dib(i)}${x}</button>`; abrir(`<h2 class="oir">${esc(t.n)}</h2>${plastico(k, 1)}<div class="mos3">${k === 'int' ? `${l('cofre', 'Gemas', 'Se compran con esta')}${l('suerte', 'Lotería', 'Se paga con esta')}` : `${l('hipoteca', mias.length, mias.length === 1 ? 'Propiedad' : 'Propiedades')}${l('salida', dinero(t, aComun(t, t.sal)), 'Por Salida')}${V.eq ? l('grafica', `×${V.calor}`, 'Rentas') : ''}`}</div><div class="bot3">${V.fin || V.yo.out ? '' : bt('pagaCon', 'enviar', 'Pagar') + bt('meteA', 'cambio', 'Meter dinero')}${bt('verBill', 'billetes', 'Billetes')}</div>`); },
  pagaCon(k) { A.pagar(undefined, k); }, meteA(k) { form.cf = k; form.ce = lasTarj().filter((x) => x !== k).sort((a, b) => (V.yo.div[b] || 0) - (V.yo.div[a] || 0))[0]; A.ve('cambio'); }, verBill(k) { moneda = k; A.ve('fajos'); },
  cobrar(v) { if (solo()) return; abrir(`<h2>Cobrar</h2>${quienes(v, 'A quién')}${montos(1)}${campo('por', 'Concepto', '', 'maxlength="60" placeholder="Cobro"')}<div class="err" role="alert"></div><div class="stack"><button class="blue" data-a="cobrar2">Mandar cobro a su celular</button><button data-a="qr">Mostrar QR para que me paguen</button></div>`); equiv(); },
  cobrar2() { op({ t: 'cobrar', a: $('#a').value, x: n('x'), tab: $('#dv').value, por: $('#por').value }, 'Cobro enviado'); },
  qr() { const x = n('x'); if (!(x > 0)) return falla('Escribe una cantidad'); const d = $('#dv').value; abrir(`<h2>Cobrar ${dinero(TD(d), aComun(TD(d), x))}</h2>${qrSvg(enlace(V.yo.h, x, d))}<p>Quien te paga lo escanea con la cámara de su celular. Verá la cantidad ya convertida a su tablero.</p>`); },
  acepta(id, m, carta) { op({ t: 'responder', id, ok: 1, modo: m || '', carta }, 'Listo, no pagaste nada'); },
  rechaza(id) { op({ t: 'responder', id }, 'Cobro rechazado'); }, cancela(id) { op({ t: 'responder', id }, 'Cobro cancelado'); },
  podQuien(id) { const r = ganan().find((x) => x.id === id); document.querySelectorAll('.gr').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === id)); $('#podd').innerHTML = partes3(r, enFin); }, podYa() { destapa(); pinta(); scrollTo(0, 0); despacha(); }, podOtra() { fiesta(); },
  salida() { const t = aqui(), r = reglaDe(t); if (t.cas && !V.yo.sal) return toast('Cobras cuando tu ficha pasa por Salida'); abrir(`<div class="cobra3">${dib('salida')}<h2>+${dinero(t, aComun(t, pagaSalida(t)))}</h2></div>${V.yo.zaga ? '<p><em class="chip3 re3">¡Remontada! Vas al último: cobras doble</em></p>' : ''}${V.yo.sal === 2 ? '<p>Caíste justo: esta caja te paga doble.</p>' : ''}${r.torre ? `<label>¿Cuánto marca tu torre?<input id="sto" inputmode="numeric" value="${r.torre[0]}"></label>` : ''}${r.estrellas && V.yo.est < 2 ? `<label class="ed"><input type="checkbox" id="ssu"><span>Subir a ${[1, 3, 5][V.yo.est + 1]} estrellas por ${dinero(t, aComun(t, r.subir))}. Desde la próxima Salida cobras más.</span></label>` : ''}${r.exacta && !t.cas ? '<label class="ed"><input type="checkbox" id="sex"><span>Caí justo en Salida: paga doble</span></label>' : ''}${V.tab.length < 2 ? '' : `<p>${conRuta() ? 'Siguiente mundo' : '¿A qué mundo vas?'}</p>`}<div class="err" role="alert"></div>${V.tab.length < 2 ? `<button class="go" data-a="salida2" data-v="${t.id}" style="width:100%;margin-bottom:8px">Cobrar</button>` : conRuta() ? `<div class="portal"><i></i>${caratula(sigueT().ed, sigueT().id)}</div><b class="tit3">${esc(sigueT().n)}</b><button class="go" data-a="salida2" data-v="${sigueT().id}" style="width:100%;margin:12px 0 8px">Cobrar y viajar</button>` : `<div class="cajas">${V.ruta.map(T).map((x) => `<button class="caja" data-a="salida2" data-v="${x.id}">${caratula(x.ed, x.id)}<b>${x.id === t.id ? 'Seguir en ' : 'Ir a '}${esc(x.n)}</b></button>`).join('')}</div>`}`); },
  salida2(tab) { op({ t: 'salida', tab, torre: $('#sto') ? n('sto') : 0, sube: $('#ssu')?.checked ? 1 : 0, exacta: $('#sex')?.checked ? 1 : 0 }, turno); },
  banco() { abrir(`<h2>Banco</h2>${montos()}${campo('por', 'Motivo', '', 'maxlength="60" placeholder="Ejemplo: impuesto o premio"')}<p class="mut">Toda la mesa recibe el aviso.</p><div class="err" role="alert"></div><div class="stack"><button class="blue" data-a="banco2">Pagar al banco</button><button data-a="banco2" data-v="1">Cobrar del banco</button></div>`); equiv(); },
  banco2(v) { op({ t: 'banco', cobra: v ? 1 : 0, x: n('x'), por: $('#por').value }); },
  poder() {
    const y = V.yo, h = PODERES[y.h], err = '<div class="err" role="alert"></div>'; if (!y.pow || h.cu !== 'boton') return abrir(tuPoder(1)); if (y.h === 'strange' && y.carta) return A.pest('cartas');
    if (y.h === 'marvel') return abrir(`<h2>${h.t}</h2><p>${y.jail ? 'Estás en la cárcel: solo puedes cobrar.' : !y.vuelta ? 'Podrás volar cuando hayas cobrado Salida una vez.' : 'Si vuelas, el extra es el del tablero a donde llegas.'}</p>${err}<div class="stack"><button class="go" data-a="poder2" data-v="${y.tab}">Quedarme y cobrar ${montoDe(h.v[0])}</button>${y.jail || !y.vuelta ? '' : V.tab.filter((x) => x.id !== y.tab).map((x) => `<button data-a="poder2" data-v="${x.id}">Volar a ${esc(x.n)} y cobrar ${dinero(x, aComun(x, escala(x.ini, h.v[1])))}</button>`).join('')}</div>`);
    if (y.h === 'thor') { const l = otros().filter((p) => !p.jail); if (!l.length) return toast('No hay rival a quien mandar atrás'); return abrir(`<h2>${h.t}</h2><label>¿Quién retrocede ${h.v[0]} casillas?<select id="th">${ops(l.map((p) => [p.id, `${p.n}, en ${T(p.tab).n}`]))}</select></label>${err}<button class="go" data-a="poderThor" style="width:100%;margin-bottom:8px">Usar poder</button>`); }
    op({ t: 'poder' }, y.h === 'hulk' ? turno : 'Poder usado');
  },
  poder2(tab) { op({ t: 'poder', tab }, 'Poder usado'); }, carcel() {
    const y = V.yo, t = aqui(); if (!y.jail) return op({ t: 'carcel' });
    const e = V.exp.carcel && !y.sitio, z = celdaDe(t, y), f = fianza(t, y, e ? 1 : 0), p = dinero(t, aComun(t, f)), exp = e || y.cel, dados = { 0: 'Cumplir mi turno', 1: 'Tirar por dobles', 2: y.noches ? 'Cumplir mi turno' : 'Tirar por dobles', 6: 'Tirar por un 6 o dobles' }[z.d], quedan = z.t - y.noches, ultimo = z.n === 'libre' ? 'sales gratis' : `pagas ${z.m ? dinero(t, aComun(t, z.m)) : p} y ${z.n === 'otra' ? 'tiras otra vez' : 'avanzas'}`;
    abrir(`<h2>${y.cel ? 'Súper Cárcel' : NOMSITIO[y.sitio] ? 'Estás en ' + NOMSITIO[y.sitio] : reglaDe(t).preso && t.cas ? 'Estás en ' + nomCas(t, 'C', t.cas.indexOf('C')) : 'Estás en la cárcel'}</h2>${exp ? '' : `<p>${quedan > 1 ? `Te quedan ${quedan} turnos.` : 'Es tu último turno.'} Al terminar, ${ultimo}.${z.c ? ' Mientras tanto no cobras rentas.' : ''}</p>`}${y.cel ? `<p>Le pagas a ${nom(y.cel)}, que te mandó aquí.</p>` : ''}<div class="err" role="alert"></div><div class="stack">${f ? `<button class="go" data-a="celda" data-v="pagar">Pagar ${p} y salir</button>` : ''}${y.h === 'pasaporte' && y.pow && !y.cel ? '<button data-a="poder">Pase diplomático: salir gratis</button>' : ''}${V.sin && y.inv.espacio && !y.cel ? '<button data-a="celda" data-v="gema">Usar la Gema del Espacio</button>' : ''}${tengoArte(1) && !y.cel ? '<button data-a="arte2" data-v="1">Usar el Portal: salir gratis</button>' : ''}${exp ? `<button data-a="celda" data-v="carta"${y.noches > 2 ? ' disabled' : ''}>Quedarme y tomar carta (${3 - y.noches} disponibles)</button>` : `${t.mesa ? '<button data-a="libre" data-v="1">Saqué dobles en la mesa</button>' + `<button data-a="listo">No saqué dobles: ${quedan > 1 ? 'sigue el que sigue' : ultimo}</button>` : `<button data-a="tirar"${y.noches > 2 ? ' disabled' : ''}>${dados}</button>`}${!y.sitio && cartaDeCaja(t) ? '<button data-a="libre">Usé una carta de mi caja</button>' : ''}`}${y.cel && y.sup.length ? '<button data-a="celda" data-v="entrega">Entregar mis cartas de Súper Cárcel</button>' : ''}${f && y.noches > 2 && y.bal < aComun(t, f) ? '<button data-a="pest" data-v="props">Vender algo para pagar</button><button data-a="quiebra">No me alcanza: bancarrota</button>' : ''}</div>`);
  }, libre(d) { op({ t: 'carcel', dobles: d ? 1 : 0 }, 'Saliste de la cárcel'); },
  comprar() { const t = aqui(), pr = guarda.get('props') || []; abrir(`<h2>Comprar en ${esc(t.n)}</h2><p>Copia los datos de la tarjeta, en su moneda.</p>${campo('pn', 'Nombre', '', 'maxlength="40" list="pl"')}<datalist id="pl">${pr.filter((q) => q.t === t.n).map((q) => `<option value="${esc(q.n)}">`).join('')}</datalist><div class="row">${campo('pp', 'Precio')}${campo('pr', 'Renta')}${campo('ph', 'Costo por casa', '0')}</div>${colores(9)}${V.yo.held.includes('b19') ? '<label class="ed"><input type="checkbox" id="ps"><span>Usar Contrato secreto: pagar la mitad</span></label>' : ''}<div class="err" role="alert"></div><button class="go" data-a="comprar2" style="width:100%;margin-bottom:8px">Comprar</button>`); },
  comprar2() {
    const d = { n: $('#pn').value.trim(), price: n('pp'), rent: n('pr'), hc: n('ph'), col: Number($('[name=col]:checked').value) }, t = aqui().n;
    guarda.set('props', [{ t, ...d }, ...(guarda.get('props') || []).filter((q) => q.t !== t || q.n !== d.n)].slice(0, 200));
    op({ t: 'comprar', ...d, secreto: $('#ps')?.checked ? 1 : 0 });
  },
  prop(id) {
    const q = V.props.find((x) => x.id === id), t = T(q.b), d = (a) => dinero(t, aComun(t, a)), hay = otros().length, tope = q.h >= (q.hm || 5);
    abrir(`${deed(t, q, q)}${q.s ? pastel(q) : ''}${q.mort ? '<p><b>Está hipotecada: no cobra renta.</b></p>' : ''}<div class="err" role="alert"></div>${hay && !q.mort ? `<label>¿Quién cayó aquí?<select id="a">${optJ()}</select></label>${!q.rs || t.mesa || q.k === 'm' ? campo('rt', q.k === 'm' ? 'Lo que marca tu torre' : t.mesa ? 'Renta que vas a pedir' : 'Renta', q.renta || '') : q.k === 's' ? campo('rt', 'Suma de los dados de quien cayó', 7) : `<p>La renta es de <b>${d(q.renta)}</b> y se cobra sola con la tarjeta.${V.sin && q.multi ? ` Ya trae ${MULTIVERSO} % más por Multiverso.` : ''}</p>`}<div class="stack"><button class="go" data-a="renta" data-v="${id}">Cobrar renta</button></div>` : ''}
    ${q.hc && !q.mort ? `<p><b>${obra(q)}.</b> ${tope ? 'Ya no se puede construir más.' : `Construir cuesta ${d(q.hc)}${V.yo.obra ? `, pero tienes ${V.yo.obra} gratis` : ''}.`}</p><div class="row" style="margin-bottom:14px"><button class="f" data-a="casa" data-v="${id}"${tope ? ' disabled' : ''}>Construir</button><button class="f" data-a="casa" data-v="${id}" data-w="1"${q.h ? '' : ' disabled'}>${devuelta(t) === 1 ? 'Vender a lo que costó' : 'Vender a mitad'}</button></div>` : ''}
    ${'ex'.includes(q.k) || (reglaDe(t).hip === 0 && !q.mort) ? '' : `<div class="stack"><button data-a="hipo" data-v="${id}"${q.h ? ' disabled' : ''}>${q.mort ? `Liberar por ${d(libera(t, q.price))}` : `Hipotecar por ${d(q.price / 2)}`}</button></div>`}
    ${!q.h && !q.s && (reglaDe(t).vende || (reglaDe(t).hip === 0 && V.yo.apu)) ? `<button data-a="alBanco" data-v="${id}" style="width:100%;margin-bottom:14px">Vender al banco${reglaDe(t).vende === 'p' ? ' por lo que pagaste' : ` por ${d(q.mort ? q.price / 2 : q.price)}`}</button>` : ''}
    ${hay && typeof q.i === 'number' ? `<button data-a="mitajada" data-v="${id}" style="width:100%;margin-bottom:14px">Vender una parte</button>` : ''}
    ${hay && !q.h && !q.s ? `<div class="row"><label class="f">Vender a<select id="va">${optJ()}</select></label>${campo('vx', 'Precio de venta', q.price)}</div><div class="stack"><button data-a="vender" data-v="${id}">Mandar oferta</button><button data-a="subastaMia" data-v="${id}">Subastar entre todos</button><button data-a="trato">Proponer intercambio</button></div>` : ''}
    ${q.rs ? corregir(t, q.i, t.cat[q.i] || q) : ''}`);
  },
  renta(prop) { op({ t: 'cobrar', a: $('#a').value, prop, x: $('#rt') ? n('rt') : 0, dados: $('#rt') ? n('rt') : 0 }, 'Cobro de renta enviado'); },
  vender(prop) { op({ t: 'cobrar', a: $('#va').value, prop, x: n('vx'), venta: 1 }, 'Oferta enviada'); },
  ve(v) { cerrar(); pest = { obras: 'props', cartas: 'cartas' }[v] || 'dinero'; if (pest === 'dinero') caraD = v; pinta(); scrollTo(0, 0); }, cara(v) { caraD = v; pinta(); scrollTo({ top: 0 }); },
  gema(g, vende) { const [, n, , , c] = GEMAS.find((x) => x[0] === g); form.gn = 1; abrir(`<h2>${vende ? 'Vender' : 'Comprar'} ${n}</h2><div class="centro">${dibGema(c)}</div><div data-viva="gema" data-g="${g}" data-x="${vende || ''}"></div><div class="err" role="alert"></div>`); ponViva(); },
  gn(v) { const o = $('#dlg [data-viva]').dataset, m = topeG(o.g, o.x); form.gn = v === 'max' ? m : Math.max(1, Math.min(m || 1, form.gn + Number(v))); ponViva(); },
  gema2(f, w, vende) { op({ t: 'gema', f, n: Number(form.gn), p: V.inv[f].p, vende: vende ? 1 : 0 }); }, loteria() { op({ t: 'loteria' }); },
  chasq() { pregunta('¿Tronar los dedos? Gastas una gema de cada una.', 'chasq2', 'Tronar los dedos'); }, chasq2() { op({ t: 'chasquido' }); },
  joya(k, vende) { const [, n, p, r] = JOYAS.find((x) => x[0] === k), j = V.joya[k]; pregunta(vende ? `¿Empeñar ${n} por ${dI(p * EMPENO)}?` : j ? `¿Arrebatarle ${n} a ${nom(j.o)} por ${dI(j.p)}?` : `¿Comprar ${n} por ${dI(p * 100)}? Te da ${dI(r * 100)} en cada Salida.`, vende ? 'joya3' : 'joya2', vende ? 'Empeñar' : j ? 'Arrebatar' : 'Comprar', vende ? k : k + '_' + (j ? j.p : p * 100)); },
  joya2(v) { const [k, p] = v.split('_'); op({ t: 'joya', k, p: Number(p) }); }, joya3(k) { op({ t: 'joya', k, vende: 1 }); },
  // Solo se ofrece lo que queda en este momento; el banco lo vuelve a revisar al comprar.
  entrarle(id) {
    const q = V.duenos.find((x) => x.id === id), m = q && merc(id); if (!m?.hay) return toast('Te ganaron: ya no queda nada');
    abrir(`<div data-vaca="${id}"><h2>${esc(q.n)}</h2>${pastel(q)}<p><b>Queda ${m.hay} %.</b> Se lo lleva el más rápido.</p><div class="err" role="alert"></div>${trozos(m.hay, m.v, 'entrarle2', id)}<p class="mut">De cada renta te toca tu parte. Si caes aquí también pagas, pero lo que es tuyo se te queda. Con el 100 % ya no pagas.</p></div>`);
  },
  entrarle2(id, x) { op({ t: 'entrarle', id, pct: Number(x) }); },
  parteDe(i) { const t = aqui(), e = t.cat[Number(i)], mitad = $('#ps')?.checked ? 1 : ''; abrir(`${marca(t.id, Number(i))}<h2>Vaquita para ${esc(e.n)}</h2><p>Escoge cuánto pones tú. A todos les llega el aviso y el más rápido se queda con lo demás. Lo que nadie quiera sigue siendo del banco.</p><div class="err" role="alert"></div>${trozos(90, aComun(t, e.price) / (mitad ? 2 : 1), 'parteDe2', i + (mitad ? '_1' : ''))}`); },
  parteDe2(v, x) { const [i, s] = v.split('_'); op({ t: 'comprar', i: Number(i), pct: Number(x), secreto: s ? 1 : 0 }); },
  mitajada(id) { const x = V.partes.find((q) => q.id === id) || { pct: 100, venta: V.duenos.find((q) => q.id === id)?.v?.[V.yo.id] || 0, n: V.duenos.find((q) => q.id === id)?.n, solo: 1 }, m = merc(id), q = V.duenos.find((z) => z.id === id), solo = x.solo || (socios(q).length < 2 && reglaDe(T(q.b)).hip !== 0); abrir(`<h2>Vender una parte de ${esc(x.n)}</h2><p>Tienes ${x.pct} %. A todos les llega el aviso y se la lleva el primero que la compre.</p><div class="err" role="alert"></div>${trozos(x.pct, m.v, 'vendeparte', id, 1)}<div class="stack">${x.venta ? `<button data-a="vendeparte" data-v="${id}" data-w="0">Ya no vender</button>` : ''}${solo ? '' : `<button data-a="salirse" data-v="${id}">Dejársela al banco por ${plata(Math.floor((x.v * REMATE) / 100))}</button>`}</div>`); },
  vendeparte(id, x) { op({ t: 'vendeparte', id, pct: Number(x) }, Number(x) ? '' : 'Ya no está a la venta'); }, salirse(id) { op({ t: 'salirse', id }); },
  casas(b, col, w) { op({ t: 'casas', b, col: Number(col), vende: w ? 1 : 0 }); },
  parte(k) { const t = TD($('#ce').value), c = deComun(t, (V.yo.div[t.id] || 0) * k); form.todo = Number(k) === 1; $('#cx').value = String(k === '1' ? Math.round(c * 100) / 100 : Math.floor(c)); convierte(); },
  voltea() { const a = $('#ce').value, z = $('#cf').value, x = n('cx'); if (x >= 0) $('#cx').value = String(Math.round(deComun(TD(z), aComun(TD(a), x)) * 100) / 100); $('#ce').value = z; $('#cf').value = a; convierte(); },
  cambiar() { const x = n('cx'), de = $('#ce').value, hay = deComun(TD(de), V.yo.div[de] || 0); if (!(x > 0)) return falla('Escribe una cantidad'); op({ t: 'cambiar', de, a: $('#cf').value, x, todo: Math.abs(x - hay) < 0.006 ? 1 : 0 }); },
  pagar3() { const x = $('#cx').value; A.pagar(undefined, $('#ce').value); if ($('#x')) { $('#x').value = x; equiv(); } },
  invertir(f) { const z = FONDOS.find((x) => x[0] === f), van = V.yo.inv.ahorro?.c || 0; abrir(`<h2>Meterle lana a ${z[1]}</h2><p>${z[2]}${z[4] ? ` Al sacarla se cobra ${COMISION} %.` : ''}</p>${montos(1)}${z[4] ? '' : `<p class="mut">Aquí caben ${plata(Math.max(0, V.tope - van))} más.</p>`}<div class="err" role="alert"></div><button class="go" data-a="invertir2" data-v="${f}" style="width:100%;margin-bottom:8px">Invertir</button>`); equiv(); },
  invertir2(f) { op({ t: 'invertir', f, x: n('x'), tab: $('#dv').value }, 'Ya quedó. Ahora, a esperar'); },
  retirar(f) { const z = FONDOS.find((x) => x[0] === f); abrir(`<h2>Sacar lana de ${z[1]}</h2><div data-viva="fondo" data-g="${f}"></div><div class="err" role="alert"></div>`); ponViva(); },
  retirar2(f, k) { op({ t: 'retirar', f, k: Number(k), p: V.inv[f]?.p || 0 }, 'Ya cayó en tu saldo'); },
  escanear() {
    const vivo = isSecureContext && navigator.mediaDevices?.getUserMedia;
    abrir(`<h2>Escanear código</h2>${vivo ? '<div class="visor"><video id="cam" playsinline muted></video></div><p>Apunta al código QR de la tarjeta, la casilla o el jugador.</p>' : '<p>Toma una foto del código QR y la app lo lee.</p>'}<div class="err" role="alert"></div><label class="boton">${dib('camara')}${vivo ? 'Mejor tomar una foto' : 'Abrir la cámara'}<input type="file" id="lee" accept="image/*" capture="environment"></label>`); if (vivo) mira();
  },
  casa(id, w) { op({ t: 'casa', id, vende: w ? 1 : 0 }, w ? 'Construcción vendida' : 'Construcción lista'); },
  hipo(id) { op({ t: 'hipoteca', id }, 'Hipoteca actualizada'); }, corrige(id) { op({ t: 'corregir', id, rent: n('cr-' + id), hc: n('ch-' + id) }, 'Datos corregidos'); },
  saca() { op({ t: 'carta' }, turno); }, jugar(m) { const o = leePide('#app'); op({ t: 'jugar', modo: m || '', ...o, tab: $('#ct')?.value, a: m === 'pasar' ? $('#cj')?.value : o.a }, () => { pest = 'banco'; pinta(); turno(); }); }, usar(id) { op({ t: 'usar', id }, 'Carta usada'); },
  inventar() { abrir(`<h2>Inventar carta</h2>${campo('in', 'Título', '', 'maxlength="40"')}${campo('id', 'Qué dice', '', 'maxlength="160"')}<label>Efecto<select id="ik">${ops([['m', 'Cobra del banco'], ['-m', 'Paga al banco'], ['e', 'Cada rival le paga'], ['-e', 'Paga a cada rival'], ['h', 'Se guarda'], ['t', 'Solo texto']])}</select></label>${campo('x', `Cantidad en ${esc(aqui().n)}, si lleva dinero`)}<div class="err" role="alert"></div><button class="go" data-a="inventar2" style="width:100%;margin-bottom:8px">Agregar al mazo</button>`); },
  inventar2() { const k = $('#ik').value, z = k.replace('-', ''), x = n('x'); op({ t: 'inventar', n: $('#in').value, d: $('#id').value, k: z, x: z === 'm' || z === 'e' ? (k[0] === '-' ? -x : x) : 0 }, 'Carta agregada'); },
  invitar() { const u = `${SITIO}#mesa-${V.code}`; abrir(`<h2>Entrar a la mesa ${V.code}</h2>${qrSvg(u)}<p style="overflow-wrap:anywhere;text-align:center" id="inv">${esc(u)}</p><button class="blue" data-a="compartir" data-v="inv" style="width:100%;margin-bottom:8px">Compartir enlace</button>${/^(localhost|127\.)/.test(location.hostname) ? '<p class="err">Este enlace solo abre en esta computadora. Entra tú también con la dirección que muestra el servidor para los celulares.</p>' : ''}`); },
  nfc() { const u = enlace(V.yo.h), si = 'NDEFReader' in window && isSecureContext; abrir(`<h2>Tu terminal NFC</h2><p>Graba este enlace en un sticker NFC y pégalo en tu ficha o tarjeta. Quien te deba acerca su celular al sticker y se abre el pago para ti.</p><p id="nf" style="overflow-wrap:anywhere"><b>${esc(u)}</b></p><div class="err" role="alert"></div>${si ? '<button class="go" data-a="graba" style="width:100%;margin-bottom:8px">Grabar sticker ahora</button>' : '<p class="mut">Desde aquí no se puede grabar: se necesita Chrome en Android y una página https. También puedes copiar el enlace y grabarlo con una app de NFC.</p>'}<button data-a="compartir" data-v="nf" style="width:100%;margin-bottom:14px">Copiar enlace</button><p>¿Sin stickers? Este QR hace lo mismo:</p>${qrSvg(u)}`); },
  async graba() { try { falla('Acerca el sticker a la parte de atrás del celular'); await new NDEFReader().write({ records: [{ recordType: 'url', data: enlace(V.yo.h) }] }); falla('Sticker grabado'); } catch (e) { falla(e.name === 'NotAllowedError' ? 'Falta el permiso de NFC' : 'No se pudo grabar. Revisa que el NFC esté encendido'); } },
  async compartir(id) { const e = $('#' + id), t = id === 'tick' ? 'Banco de héroes\n' + e.innerText.replace(/\n+/g, '\n') : e.textContent; try { if (navigator.share) return await navigator.share({ text: t }); if (navigator.clipboard) await navigator.clipboard.writeText(t); else { const s = document.createElement('textarea'); s.value = t; $('#dlg').append(s); s.select(); document.execCommand('copy'); s.remove(); } toast('Copiado'); } catch (x) { if (x.name !== 'AbortError') toast('No se pudo compartir'); } },
  yaVi() { guarda.set('juegos', { code: V.code, l: [...new Set([...vistosT(), V.yo.tab])] }); pinta(); }, juego(id) { const t = T(id); abrir(`<h2>${esc(t.n)}</h2>${cambia(t, enT(t))}<button data-a="reglas" data-v="${esc(t.ed)}" style="width:100%;margin:12px 0 8px">Reglas completas de la caja</button>`); }, manual2() { location.href = 'manual.html#' + V.tab.map((t) => t.ed).filter(Boolean).join(',') + (V.eq ? '' : '/v'); },
  mastab(ed) { const z = EDICIONES.find((e) => e.id === ed); if (!z) return abrir(`<h2>¿Cuál juego agregas?</h2>${cajas((e) => `<button class="caja" data-a="mastab" data-v="${e.id}">${caratula(e.id)}<b>${sinMarca(e)}</b></button>`)}`); abrir(`<h2>Agregar ${esc(nomEd(z))}</h2><div class="sola">${caratula(ed)}</div><input type="hidden" id="ne" value="${z.id}"><div class="row">${campo('ni', 'Dinero inicial')}${campo('ns', 'Cobro por Salida')}</div><p class="mut">Cópialos del instructivo. Los saldos no cambian.</p><div class="err" role="alert"></div><button class="go" data-a="mastab2" style="width:100%;margin-bottom:8px">Agregar</button><button data-a="mastab" style="width:100%;margin-bottom:8px">Ver otro juego</button>`); llenaEd(); },
  mastab2() { const e = EDICIONES.find((x) => x.id === $('#ne').value); op({ t: 'tablero', n: (e.marca === 'Otro' ? '' : e.marca + ' ') + e.n, ed: e.id, mias: guarda.get('mias')?.[e.id], sim: e.sim, ini: n('ni'), sal: $('#ns').value.trim() ? n('ns') : null }, 'Tablero agregado'); },
  fin() { pregunta('¿Terminar y mostrar las fortunas de todos?', 'fin2', 'Terminar partida'); }, fin2() { op({ t: 'terminar' }); },
  quiebra() { pregunta('¿Declarar bancarrota? Sales del juego y tus propiedades pasan a quien le debes renta, o al banco si no le debes a nadie.', 'quiebra2', 'Sí, bancarrota'); }, quiebra2() { op({ t: 'bancarrota' }); },
  salir() { pregunta('¿Salir en este celular? Puedes volver con el código, tu personaje y tu PIN.', 'salir2', 'Salir'); },
  otraMesa(c) { A.salir2(); form.code = c; pinta(); A.buscar(); }, mudo() { mudo = !mudo; guarda.set('mudo', mudo); silencio(mudo); if (!mudo) suena('entra'); pinta(); if ($('#dlg').open) A.mm('ajustes'); },
  salir2() { form.code = ses.code; ses = null; V = null; guarda.set('sesion', null); modo = 'inicio'; cerrar(); pinta(); },
};
// --- Lector de QR. Solo importa lo que va después de #, así un código impreso sirve aunque cambie la dirección del banco.
let flujo = null;
const apaga = () => { flujo?.getTracks().forEach((t) => t.stop()); flujo = null; };
$('#dlg').addEventListener('close', apaga);
const usaCodigo = (s) => {
  const h = s.includes('#') ? s.slice(s.indexOf('#')) : ''; if (/^#mesa-/.test(h)) { cerrar(); mesaHash(h); return true; }
  if (!RE.test(h) && !/^#pagar-/.test(h)) return false; cerrar(); if (!ses) { const e = RE.exec(h), j = e && EDICIONES.find((x) => x.id === e[2]); if (!j || modo !== 'crear') toast('Primero entra a una mesa'); else { conserva(); if (!form.elegidas.includes(j.id)) form.elegidas = [...form.elegidas, j.id].slice(0, 8); guarda.set('coleccion', form.elegidas); pinta(); toast(`Reconocí ${nomEd(j)}`); } } else leeHash(h); return true;
};
const cuadro = (src, w, h, lado) => { const z = Math.min(1, lado / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * z)); c.height = Math.max(1, Math.round(h * z)); const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0, c.width, c.height); return g.getImageData(0, 0, c.width, c.height); };
const leeFoto = async (f) => { falla('Leyendo el código...'); try { const b = await createImageBitmap(f); for (const l of [1000, 1600, 640]) { const s = leeQr(cuadro(b, b.width, b.height, l)); if (s) return usaCodigo(s) || falla('Ese código no es de este juego'); } falla('No encontré el código. Acércate más y que no se vea movido.'); } catch { falla('No se pudo abrir esa foto'); } };
const mira = async () => {
  let s; try { s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } }); } catch { return $('#cam') && falla('No se pudo usar la cámara. Revisa el permiso o toma una foto.'); }
  const v = $('#dlg[open] #cam'); if (!v) return s.getTracks().forEach((t) => t.stop()); apaga(); flujo = s; v.srcObject = s; await v.play().catch(() => {});
  const paso = () => { if (flujo !== s) return; if (!v.isConnected) return apaga(); if (v.videoWidth) { const x = leeQr(cuadro(v, v.videoWidth, v.videoHeight, 720)); if (x && !activo) { if (usaCodigo(x)) return; falla('Ese código no es de este juego'); } } setTimeout(paso, 180); }; paso();
};
const llenaEd = () => { const e = EDICIONES.find((x) => x.id === $('#ne').value); $('#ni').value = e.ini ?? ''; $('#ns').value = e.sal ?? ''; };
// Muestra cuánto verá la otra persona en su propio tablero.
const equiv = () => { const e = $('#eq'); if (!e) return; const x = n('x'), t = $('#dv') ? TD($('#dv').value) : aqui(); document.querySelectorAll('.rap button').forEach((b) => { b.textContent = dinero(t, aComun(t, escala(t.ini, Number(b.dataset.v)))); }); const o = $('#a') ? T(J($('#a').value).tab) : null; e.textContent = x > 0 ? `${dinero(t, aComun(t, x))}${o && o.id !== t.id ? ` = ${dinero(o, aComun(t, x))} en ${o.n}` : ''}` : t.id === 'int' ? 'En moneda internacional' : `En moneda de ${t.n}`; };

document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a](b.dataset.v, b.dataset.w, b.dataset.x); });
document.addEventListener('input', (e) => {
  const d = e.target.dataset;
  if (d.c) { const v = n(e.target.id); (form.cfg[d.e] ??= {})[d.c] = e.target.value; if (v > 0 || !e.target.value) guarda.set('montos', form.cfg); }
  if (['cx', 'ce', 'cf'].includes(e.target.id)) { if (e.target.id !== 'cx' && $('#ce').value === $('#cf').value) { const o = e.target.id === 'ce' ? 'cf' : 'ce'; $('#' + o).value = form[e.target.id]; } convierte(); } if (['x', 'a', 'dv'].includes(e.target.id)) equiv(); if (e.target.id === 'ne') llenaEd();
  if (e.target.id === 'pn') { const q = (guarda.get('props') || []).find((p) => p.t === aqui().n && p.n === e.target.value); if (q) { $('#pp').value = q.price; $('#pr').value = q.rent; $('#ph').value = q.hc; const c = $(`[name=col][value="${Number(q.col) || 0}"]`); if (c) c.checked = true; } }
});
document.addEventListener('toggle', (e) => { if (e.target.id === 'mas') form.mas = e.target.open; }, true);
document.addEventListener('change', (e) => { if (e.target.id === 'lee') { const f = e.target.files[0]; e.target.value = ''; if (f) leeFoto(f); return; } if (e.target.dataset.caja) { const f = e.target.files[0], ed = e.target.dataset.caja; if (f) achica(f).then((img) => { conserva(); const m = guarda.get('fotos') || {}; (m[ed] ??= {}).caja = img; guarda.set('fotos', m); const y = scrollY; pinta(); scrollTo(0, y); toast(guarda.get('fotos')?.[ed]?.caja === img ? 'Portada guardada' : 'Ya no cabe otra foto en este celular'); }, () => toast('No pude abrir esa foto')); return; } if (e.target.dataset.sube) { const f = e.target.files[0]; if (f) sube(e.target.dataset.sube, f); return; } if (e.target.id === 'mon') { moneda = e.target.value; guarda.set('moneda', moneda); return pintaFajos(); } if (e.target.dataset.exp) { (form.exp ??= {})[e.target.dataset.exp] = e.target.checked ? 1 : 0; return; } if (e.target.id === 'ti') { $('#suyas').innerHTML = marcas(V.duenos.filter((p) => p.o === e.target.value && !p.s), 'pido'); return; }
  if (e.target.id === 'rfija') { if (!ses) form.fija = e.target.checked ? 1 : 0; return; } if (e.target.id === 'lg') { form.lg = e.target.value; return; } if (e.target.id === 'aj') return A.acomoda(e.target.value); if (e.target.id === 'at') return A.acomoda($('#aj').value, e.target.value); const id = e.target.dataset.ed; if (!id) return; conserva(); form.elegidas = e.target.checked ? [...form.elegidas, id].slice(0, 8) : form.elegidas.filter((x) => x !== id); guarda.set('coleccion', form.elegidas); const y = scrollY; pinta(); scrollTo(0, y); $('#e-' + id)?.focus({ preventScroll: true }); });
const mesaHash = (h = location.hash) => { const m = /^#mesa-([A-Za-z]{5})$/.exec(h); if (!m) return; history.replaceState(null, '', location.pathname); const c = m[1].toUpperCase(); if (ses) { if (ses.code !== c) pregunta(`Ya estás en la mesa ${ses.code}. ¿Salir y entrar a la mesa ${c}?`, 'otraMesa', 'Cambiar de mesa', c); return; } form.code = c; modo = 'inicio'; pinta(); A.buscar(); };
addEventListener('hashchange', () => { leeHash(); mesaHash(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && ses) api({ a: 'ver', ...ses, v: V?.v }).then((r) => { if (!r.igual && (!V || r.v > V.v)) recibe(r); }, () => {}); });
// Reloj de la subasta. Al llegar a cero, cualquier celular pide el cierre.
setInterval(() => { if (V?.sorp) document.querySelectorAll('[data-falta]').forEach((e) => { const x = mmss(falta()); if (e.textContent !== x) e.textContent = x; }); const e = $('#cuenta'); if (!e || !V?.sub) return; const x = seg(); e.textContent = x; if (!x && !ocupado && cerrando !== V.sub.id + V.sub.fin) { cerrando = V.sub.id + V.sub.fin; setTimeout(() => { if (V?.sub && !seg()) op({ t: 'cerrar' }); }, 400 + Math.random() * 900); } }, 300);
leeHash(); pinta(); mesaHash(); sondear();
