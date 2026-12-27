// Olas del fondo. Cada héroe tiene su color, su forma de ola y su velocidad.
import { PODERES } from './poderes.mjs';
export const BASE = '#14694a', TRAMO = 420, ALTO = 40;
const L = Object.keys(PODERES);
// Crestas por tramo, cuánto se inclina la cresta y segundos por vuelta. No se repite entre héroes.
export const forma = (h) => { const i = L.indexOf(h); return i < 0 ? { n: 1, k: 0.2, s: 16 } : { n: 1 + (i % 3), k: [0, 0.22, 0.42][Math.floor(i / 3) % 3], s: 10 + (i % 5) * 2 }; };
export const color = (h) => PODERES[h]?.c || BASE;
// La curva empieza y termina a la misma altura, así el tramo se repite sin cortes.
export const curva = (h) => { const { n, k } = forma(h), P = Math.PI * 2; return Array.from({ length: 61 }, (_, i) => { const x = i / 60, a = P * n * x, y = (Math.sin(a) + k * Math.sin(2 * a + 1) + 0.25 * Math.sin(P * x)) / (1.25 + k); return [Math.round(x * TRAMO), +(ALTO / 2 + y * (ALTO / 2 - 3)).toFixed(1)]; }); };
export const mascara = (h) => { const c = curva(h); return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${TRAMO}" height="${ALTO}" viewBox="0 0 ${TRAMO} ${ALTO}" preserveAspectRatio="none"><path d="M0 0L${c.map((p) => p.join(' ')).join('L')}L${TRAMO} 0z"/></svg>`)}")`; };
// De noche los colores casi negros se aclaran para que se distingan del fondo, sin perder las letras blancas.
const claridad = (v) => { const [r, g, b] = v.map((x) => (x / 255 <= 0.03928 ? x / 255 / 12.92 : ((x / 255 + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const noche = (h) => { const c = [1, 3, 5].map((i) => parseInt(color(h).slice(i, i + 2), 16)); let v = c; for (let k = 0; k < 60 && claridad(v) < 0.125; k++) v = c.map((x) => Math.round(x + (255 - x) * k * 0.01)); return '#' + v.map((x) => x.toString(16).padStart(2, '0')).join(''); };
let puesto;
// dib: el símbolo del héroe, que flota en el fondo.
export const viste = (h, dib) => {
  const r = document.documentElement, o = document.getElementById('olas'); if (!r?.style?.setProperty || !o || puesto === h) return; puesto = h;
  r.style.setProperty('--he', color(h)); r.style.setProperty('--hn', noche(h)); r.style.setProperty('--ola', mascara(h)); r.style.setProperty('--os', forma(h).s + 's');
  o.innerHTML = `<i class="o3"></i><i class="o2"></i><i class="o1"></i><div class="od">${dib ? `<s>${dib}</s>`.repeat(4) : ''}</div><i class="oa"></i><i class="ob"></i>`;
  for (const m of document.querySelectorAll('meta[name=theme-color]')) m.content = color(h);
};
// Hasta dónde llega el color: debajo del dibujo de la entrada, o debajo de tu dinero.
export const mide = () => {
  const o = document.getElementById('olas'), q = document.querySelector('.ent,.tarj.lana .fila') || document.querySelector('.top'); if (!o?.style?.setProperty || !q?.getBoundingClientRect) return;
  const b = q.matches?.('.top.app') ? q.offsetHeight : q.getBoundingClientRect().bottom + scrollY; if (b > 0) o.style.setProperty('--oh', Math.round(b) + 'px');
};
