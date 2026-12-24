// La app se viste según el tablero donde está tu ficha. El color de las olas sigue siendo el de tu personaje.
import { color, mide } from './olas.mjs';
import { ambiente, suena } from './sonidos.mjs';
const DE = {
  mex: ['t-mex', 't-mexch'],
  fut: ['m-super', 'm-banco15', 'm-ultimate', 'm-juniorb'],
  com: ['t-marvel', 't-marvel3', 'm-marvel', 'm-avengers', 'm-spider', 'm-wakanda'],
};
// Los demás Turista son de viaje. Los demás Monopoly se quedan con la vista de siempre.
export const temaDe = (ed) => Object.keys(DE).find((k) => DE[k].includes(ed)) || (/^t-/.test(ed || '') ? 'via' : '');
// barra: encabezado, con letras blancas encima. ac y acn: botones de día y de noche, con letras blancas. tx y txn: letras de color sobre el fondo.
export const TEMAS = {
  mex: { n: 'Mexicano', barra: ['#006341', '#04472f'], ac: '#b80f63', acn: '#c2186b', tx: '#96084d', txn: '#ff9cca', bg: ['#fffaf0', '#17110f'], card: ['#ffffff', '#251b18'] },
  fut: { n: 'Futurista', barra: ['#070b1d', '#04060f'], ac: '#0c5fd0', acn: '#0c5fd0', tx: '#6fe3ff', txn: '#6fe3ff', bg: ['#0a1024', '#06080f'], card: ['#131c3a', '#0e1424'] },
  com: { n: 'Cómic', barra: ['#b5101a', '#7d0b13'], ac: '#c4121d', acn: '#c81d27', tx: '#a30d16', txn: '#ffd23a', bg: ['#fff8df', '#15121a'], card: ['#ffffff', '#241f2b'] },
  via: { n: 'Viaje', barra: ['#17659f', '#0d3c62'], ac: '#0b62a0', acn: '#1a6dab', tx: '#0a558b', txn: '#a3dbff', bg: ['#edf7fd', '#0d1720'], card: ['#ffffff', '#172632'] },
};

const uri = (w, h, d) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${d}</svg>`)}")`;
const cir = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`, rom = (x, y, r) => `M${x} ${y - r}l${r} ${r}-${r} ${r}-${r}-${r}z`;
// Una banderita de papel picado: flor, rombos y orilla de ondas, recortados de verdad.
const PAPEL = ['#e5127d', '#ffc81f', '#12b3a6', '#ffffff', '#ff7a1a', '#8b3fd1'];
const BORDE = [0, 1, 2, 3, 4].map((i) => `a4.200 5 0 0 1-8.400 0`).join('');
const papel = (c, i) => `<svg viewBox="0 0 44 38" width="44" height="38"><path fill="${c}" fill-rule="evenodd" d="M1 0H43V28${BORDE}z${i % 2 ? cir(22, 13, 3) + [0, 1, 2, 3, 4, 5].map((k) => cir(+(22 + 7 * Math.cos(k * 1.0472)).toFixed(1), +(13 + 7 * Math.sin(k * 1.0472)).toFixed(1), 2.2)).join('') : rom(22, 13, 4) + rom(22, 4.6, 2.4) + rom(22, 21.4, 2.4) + rom(13.6, 13, 2.4) + rom(30.4, 13, 2.4)}${[[7, 6], [37, 6], [7, 20], [37, 20]].map(([x, y]) => rom(x, y, 2.3)).join('')}${[7, 14.5, 22, 29.5, 37].map((x) => cir(x, 27, 1.3)).join('')}"/></svg>`;
// Un azulejo: estrella de ocho hojas al centro y un cuarto de flor en cada esquina.
const azul = (c) => { const h = Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45} 24 24)" d="M24 21q-3.200-5 0-11 3.200 6 0 11z"/>`).join(''), q = [[0, 0], [48, 0], [0, 48], [48, 48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="${c}" stroke-width="1.800"/><circle cx="${x}" cy="${y}" r="5"/>`).join(''); return `<g fill="${c}">${h}<circle cx="24" cy="24" r="2.600"/>${q}</g>`; };
const greca = `<g fill="none" stroke-width="3" stroke-linejoin="round"><path stroke="#e5127d" d="M-4 10 6 2l10 8 10-8 10 8 10-8"/><path stroke="#ffc81f" d="M-4 16 6 8l10 8 10-8 10 8 10-8"/></g>`;
const RIEL = 'M0 24H70l14 14H190l16-16H420M0 70H40l12-12H150l18 18H290l14-14H420M0 116H120l16-16H250l16 16H420M84 38V0M206 22V0M168 76v24M304 62V38', NODO = [[84, 38], [206, 22], [168, 76], [304, 62], [52, 58], [136, 100], [266, 116]];
const circuito = (c, o) => `<g fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1.500" stroke-linejoin="round"><path d="${RIEL}"/>${NODO.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.500"/>`).join('')}</g>`;
const NUBE = '<circle cx="24" cy="37" r="16"/><circle cx="47" cy="24" r="21"/><circle cx="72" cy="30" r="17"/><circle cx="90" cy="39" r="14"/><rect x="22" y="28" width="70" height="25" rx="12.5"/>', nube = `<svg viewBox="0 0 110 56" fill="#fff">${NUBE}</svg>`;
const pico = (n, a, b, cx, cy) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? b : a * (i % 4 ? 1 : 0.88), g = (i * Math.PI) / n; return `${(cx + r * 1.32 * Math.cos(g)).toFixed(1)} ${(cy + r * Math.sin(g)).toFixed(1)}`; }).join('L') + 'z';
const sello = (t, c, w = 1) => `<g fill="none" stroke="${c}"><circle cx="60" cy="60" r="54" stroke-width="${4 * w}"/><circle cx="60" cy="60" r="45" stroke-width="${1.6 * w}" stroke-dasharray="4 5"/></g><path fill="${c}" d="M60 16q3 2 3 8v5l14 9v4l-14-4v7l5 4v3l-8-2-8 2v-3l5-4v-7l-14 4v-4l14-9v-5q0-6 3-8z"/>${t ? `<text x="60" y="76" text-anchor="middle" font-family="Jost,Poppins,sans-serif" font-weight="800" font-size="15" letter-spacing="1" fill="${c}">${t}</text>` : ''}<path stroke="${c}" stroke-width="${2 * w}" d="M26 84h68M36 92h48" fill="none"/>`;
// Dibujos que usa la hoja de estilos.
export const dibujos = () => ({
  'tm-azulejo': uri(48, 48, `<g opacity=".16">${azul('#ffffff')}</g>`), 'tm-azul3': uri(48, 48, azul('#ffffff')), 'tm-azul2': uri(48, 48, azul('#1d56a5')), 'tm-greca': uri(20, 18, greca),
  'tm-circuito': uri(420, 130, circuito('#5fdcff', 0.5)), 'tm-circuito2': uri(420, 130, circuito('#5fdcff', 0.09)),
  'tm-sello': uri(120, 120, sello('', '#2f7fb8', 1)), 
});
const veces = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
// Lo que se mueve en el encabezado.
export const adorno = (k, ancho = 420) => ({
  mex: () => `<div class="pp">${veces(Math.ceil(ancho / 46) + 1, (i) => `<b style="--i:${i};--k:${i % 6}">${papel(PAPEL[i % 6], i)}</b>`)}</div>`,
  fut: () => `<div class="ci">${veces(3, (i) => `<b style="--i:${i}"></b>`)}</div>`,
  com: () => '<div class="pt"></div><div class="ry"></div>',
  via: () => `<div class="nb">${veces(4, (i) => `<b style="--i:${i}">${nube}</b>`)}</div>`,
}[k]?.() || '');

// Destellos sobre la imagen del encabezado: x y altura en porcentaje de su ancho.
const LUCES = { com: [[25, 38], [18, 34], [88, 28.6], [86.5, 1.5], [92.4, 18]], fut: [[21, 36.2], [54.3, 41.7], [56.4, 34], [26.6, 35.6], [68.3, 30.8], [79.8, 15], [75.6, 31.2, '#ffcf87'], [22.5, 29.4, '#ffcf87'], [75.6, 22, '#ffcf87']], mex: [] };
export const fondoDe = (k) => (LUCES[k] ? `<div class="fo"><b class="fa"></b><b class="fb"><b class="fr"><i></i></b></b>${LUCES[k].map(([x, y, c], i) => `<s style="--x:${x};--y:${y};--i:${i}${c ? ';--c:' + c : ''}"></s>`).join('')}</div>` : '');
globalThis.addEventListener?.('scroll', () => { const d = document.documentElement?.dataset, b = scrollY > 6; if (d && b !== ('baja' in d)) { if (b) d.baja = ''; else delete d.baja; } }, { passive: true });
const quieto = () => globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches, abierto = () => !!document.querySelector('#ev[open]');
const capa = () => { let e = document.getElementById('tfx'); if (!e) { e = document.createElement('div'); e.id = 'tfx'; e.setAttribute('aria-hidden', 'true'); document.body.append(e); } return e; };
const pasa = (h, cl, ms, f) => { const e = document.createElement('div'); e.className = cl; e.innerHTML = h; capa().append(e); f(e); setTimeout(() => e.remove(), ms); };
const suelto = (a, b) => a + Math.random() * (b - a);
// Cayó dinero: adorno cortito. No tapa nada que se pueda tocar.
export const PREMIO = {
  mex: () => pasa(veces(18, (i) => `<i style="--c:${PAPEL[i % 6]}"></i>`), 'f-mex', 1200, (e) => [...e.children].forEach((x, i) => { const a = suelto(4, 96), v = suelto(-40, 40); x.style.left = a + '%'; x.animate([{ transform: `translate(0,-30px) rotate(0) rotateX(0)`, opacity: 1 }, { opacity: 1, offset: 0.7 }, { transform: `translate(${v}px,${suelto(240, 380)}px) rotate(${suelto(-200, 200)}deg) rotateX(720deg)`, opacity: 0 }], { duration: suelto(850, 1150), delay: i * 3, easing: 'cubic-bezier(.3,.3,.6,1)', fill: 'both' }); })),
  fut: () => pasa(veces(16, () => `<i>${'0123456789$+'[Math.floor(Math.random() * 12)]}</i>`), 'f-fut', 1200, (e) => [...e.children].forEach((x, i) => { x.style.left = 3 + (i * 6.1) + '%'; x.animate([{ transform: 'translateY(-30px)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: `translateY(${suelto(220, 360)}px)`, opacity: 0 }], { duration: suelto(700, 1050), delay: suelto(0, 120), easing: 'steps(12)', fill: 'both' }); })),
  com: () => pasa(`<svg viewBox="0 0 240 180"><path d="${pico(11, 82, 52, 120, 90)}" transform="translate(5 6)" fill="#14110f"/><path d="${pico(11, 82, 52, 120, 90)}" fill="#ffd21e" stroke="#14110f" stroke-width="5" stroke-linejoin="round"/><path d="${pico(11, 58, 40, 120, 90)}" fill="#fff"/><text x="120" y="108" text-anchor="middle" font-family="Jost,Poppins,sans-serif" font-weight="800" font-style="italic" font-size="50" fill="#d3121c" stroke="#14110f" stroke-width="7" paint-order="stroke" stroke-linejoin="round">¡POW!</text></svg>`, 'f-com', 1100, (e) => e.firstChild.animate([{ transform: 'scale(.1) rotate(-30deg)', opacity: 0 }, { transform: 'scale(1.18) rotate(-6deg)', opacity: 1, offset: 0.2 }, { transform: 'scale(1) rotate(-9deg)', opacity: 1, offset: 0.34 }, { transform: 'scale(1.02) rotate(-9deg)', opacity: 1, offset: 0.78 }, { transform: 'scale(1.25) rotate(-4deg)', opacity: 0 }], { duration: 1050, easing: 'ease-out', fill: 'both' })),
  via: () => pasa(`<svg viewBox="0 0 120 120">${sello('RECIBIDO', '#c8232c', 1.1)}</svg>`, 'f-via', 1150, (e) => e.firstChild.animate([{ transform: 'scale(2.4) rotate(6deg)', opacity: 0 }, { transform: 'scale(.94) rotate(-14deg)', opacity: 1, offset: 0.22 }, { transform: 'scale(1) rotate(-14deg)', opacity: 1, offset: 0.32 }, { transform: 'scale(1) rotate(-14deg)', opacity: 1, offset: 0.78 }, { transform: 'scale(1) rotate(-14deg)', opacity: 0 }], { duration: 1100, easing: 'ease-out', fill: 'both' })),
};
const dos = (e, a, b, ms = 850, mas = {}) => [a, b].forEach((x, i) => e.children[i].animate([{ transform: 'none', opacity: 1 }, { transform: 'none', opacity: 1, offset: 0.14 }, { transform: x, opacity: 1, ...mas }], { duration: ms, easing: 'cubic-bezier(.65,0,.3,1)', fill: 'both' }));
// Llegaste a otro tablero: se descubre su tema.
export const REVELA = {
  mex: () => pasa('<i></i><i></i>', 'r-mex', 950, (e) => dos(e, 'translateX(-102%) skewX(4deg)', 'translateX(102%) skewX(-4deg)')),
  fut: () => pasa('<i></i><i></i><b></b>', 'r-fut', 950, (e) => { dos(e, 'translateY(-101%)', 'translateY(101%)', 900); e.lastChild.animate([{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1, offset: 0.3 }, { transform: 'scaleX(1) scaleY(14)', opacity: 0, offset: 0.62 }, { transform: 'scaleX(1) scaleY(14)', opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'both' }); }),
  com: () => pasa('<i></i>', 'r-com', 950, (e) => e.firstChild.animate([{ transform: 'none' }, { transform: 'none', offset: 0.14 }, { transform: 'translate(-118%,-6%) rotate(-16deg)' }], { duration: 880, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'both' })),
  via: () => pasa(`<i>${veces(5, (i) => `<b style="--i:${i}">${nube}</b>`)}</i><i>${veces(5, (i) => `<b style="--i:${i}">${nube}</b>`)}</i>`, 'r-via', 980, (e) => dos(e, 'translateX(-112%)', 'translateX(112%)', 920, { opacity: 0.6 })),
};

let puesto = '', antes = null, turno = 0;
// Espera a que se cierre la pantalla de la jugada para que se vea.
const cuando = (f, oc, n = ++turno, k = 0) => { if (n !== turno) return; if (oc || abierto()) { if (k < 90) setTimeout(() => cuando(f, false, n, k + 1), 220); return; } f(); };
const ubica = () => { const o = document.getElementById('olas'), q = document.querySelector('#app .cintd') || document.querySelector('#app .top'); if (o?.style?.setProperty && q?.getBoundingClientRect) o.style.setProperty('--pt', Math.round(q.getBoundingClientRect().bottom + scrollY) + 'px'); };
// yo: { ed, tab, bal, h, code } o nada si no hay mesa. Se llama cada vez que la app se pinta.
export const tematiza = (yo) => {
  const r = document.documentElement, o = document.getElementById?.('olas'); if (!r?.dataset || !r.style?.setProperty || !o?.querySelector) return;
  const k = yo ? temaDe(yo.ed) : '', a = antes; antes = yo ? { ...yo } : null;
  if (k && !r.style.getPropertyValue('--tm-azulejo')) for (const [n, d] of Object.entries(dibujos())) r.style.setProperty('--' + n, d);
  if (k !== puesto) {
    puesto = k; ambiente(k); if (k) r.dataset.tema = k; else delete r.dataset.tema; o.querySelectorAll('.ot,.ado,.fo').forEach((e) => e.remove());
  }
  if (k && !o.querySelector('.ot')) { const d = document.createElement('template'); d.innerHTML = `<i class="ot t3"></i><i class="ot t2"></i><i class="ot t1"></i>${fondoDe(k)}<div class="ado">${adorno(k, Math.max(420, globalThis.innerWidth || 0, globalThis.innerHeight || 0))}</div>`; o.insertBefore(d.content, o.querySelector('.od')); }
  const claro = !globalThis.matchMedia?.('(prefers-color-scheme:dark)').matches; for (const m of document.querySelectorAll('meta[name=theme-color]')) m.content = k ? TEMAS[k].barra[claro ? 0 : 1] : color(yo?.h);
  mide(); if (k) ubica(); if (!a || !yo || a.code !== yo.code) return;
  if (a.tab !== yo.tab) { if (k) cuando(() => { if (!quieto()) REVELA[k](); suena('llega'); }, yo.oc); } else if (k && yo.bal - a.bal > 5 && !quieto()) cuando(() => PREMIO[k](), yo.oc);
};
