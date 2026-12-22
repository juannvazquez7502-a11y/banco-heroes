import { SITIO } from './conexion.mjs';
import { EDICIONES } from './catalogo.mjs';
import { catalogo, nomCas, FRANJA, EXTRA } from './escrituras.mjs';
import { MAZOS } from './especiales.mjs';
import { qrSvg } from './qr.mjs';

const $ = (s) => document.querySelector(s), esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const lee = (k) => { try { return JSON.parse(localStorage.getItem('bh-' + k)); } catch { return null; } };
const ids = (l) => (Array.isArray(l) ? l : []).filter((id) => EDICIONES.some((e) => e.id === id));
const hash = location.hash.slice(1).split(',');
let sel = ids(hash).length ? ids(hash) : ids(lee('coleccion')), venta = false;
if (!sel.length) sel = ['m-super'];
const ACC = [['salida', 'Cobrar Salida'], ['irTab', 'Dados'], ['pagar', 'Transferir'], ['cobrar', 'Cobrar'], ['banco', 'Banco'], ['carcel', 'Cárcel'], ['trato', 'Intercambio'], ['poder', 'Usar poder'], ['ficha', 'Usar ficha de giro']];
const fig = (h, n, g, x = '') => `<figure style="--g:${g}">${qrSvg(SITIO + '#' + h)}<figcaption>${esc(n)}${x ? `<small>${esc(x)}</small>` : ''}</figcaption></figure>`;
const bloque = (t, l) => (l.length ? `<h3>${t}</h3><div class="lista">${l.join('')}</div>` : '');
const hoja = (id) => {
  const e = EDICIONES.find((x) => x.id === id), c = catalogo(id, e.ini || 1500), mias = lee('mias')?.[id] || {};
  return `<section><h2>${esc((e.marca === 'Otro' ? '' : e.marca + ' ') + e.n)}</h2>${c.cat.some((q) => /^(Café|Celeste|Rosa|Naranja|Roja|Amarilla|Verde|Azul|Transporte|Servicio) \d$/.test(q.n)) ? '<p class="nopr mut">Una parte de los nombres de esta edición es de ejemplo. El administrador los corrige en la app antes de imprimir.</p>' : ''}
  ${bloque('Caja y propiedades', [fig(`caj-${id}`, 'Caja del juego', '#0b2a5b', 'Reglas')].concat(c.cat.map((q, i) => fig(`esc-${id}_${i}`, mias[i]?.n || q.n, FRANJA[q.col][0]))))}
  ${c.cas ? bloque('Casillas', c.cas.flatMap((x, i) => (typeof x === 'number' ? [] : [fig(`cas-${id}_${i}`, nomCas(c, x, i), '#bbb', 'Casilla ' + (i + 1))]))) : ''}
  ${bloque('Cartas', (MAZOS[id] || []).map((m) => fig(`maz-${id}_${m.id}`, m.n, m.c, 'Mazo')))}
  ${venta ? bloque('Todo a la Venta', EXTRA.map((x) => fig(`esc-${id}_${x[0]}`, x[1], '#bbb', 'En venta'))) : ''}</section>`;
};
const pinta = () => {
  $('#opc').innerHTML = `${/^(localhost|127\.)/.test(location.hostname) ? '<p class="err">Estos códigos solo abrirían en esta computadora. Abre esta página con la dirección que usan los celulares y luego imprime.</p>' : ''}<p>La hoja sale con fondo blanco. Solo la franja de cada tarjeta lleva color.</p><p>Léelos con el botón <b>Escanear QR</b> de la app: así sirven aunque cambie la dirección. Con la cámara normal del celular solo abren mientras sea <b>${esc(location.origin)}</b>.</p>
  <section><h2>Ediciones</h2>${EDICIONES.map((e) => `<label class="ed"><input type="checkbox" value="${e.id}"${sel.includes(e.id) ? ' checked' : ''}><span>${esc((e.marca === 'Otro' ? '' : e.marca + ' ') + e.n)}</span></label>`).join('')}<label class="ed"><input type="checkbox" id="venta"${venta ? ' checked' : ''}><span>Incluir escrituras de Todo a la Venta</span></label></section>
  <button class="go" id="imp" style="width:100%;margin-bottom:24px;min-height:60px;font-size:20px">Imprimir</button>`;
  $('#hojas').innerHTML = sel.map(hoja).join('') + `<section><h2>Para todos los tableros</h2><div class="lista">${ACC.map(([a, t]) => fig('acc-' + a, t, '#bbb')).join('')}${fig('maz-destino', 'Destino cósmico', '#ffdf2b', 'Mazo')}</div></section>`;
  $('#imp').onclick = () => print();
};
document.addEventListener('change', (ev) => { const v = ev.target; if (v.id === 'venta') venta = v.checked; else sel = v.checked ? [...sel, v.value] : sel.filter((x) => x !== v.value); const y = scrollY; pinta(); scrollTo(0, y); });
pinta();
