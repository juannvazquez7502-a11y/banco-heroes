// Animaciones ya grabadas (WebP animado en ic/mov-…): el celular solo pasa cuadros y no dibuja nada.
// Si una grabación no llega o el celular no puede, se usa el dibujo de siempre.
import { SONIDOS } from './grabado.mjs';
const FPS = 12, N = 96, TOTAL = 278, CADA = 12, FIN = 20, LLEGA = 24, ALTOS = [1.15, 1.8, 3.2, 6.5], pedazos = new Map(), hechos = new Map();
export const GRABADAS = ['cohete', 'palo', 'cantoya', 'torre', 'combi', 'chile'], FERIAS = Object.keys(SONIDOS);
const u24 = (d, i) => d[i] | (d[i + 1] << 8) | (d[i + 2] << 16), u32 = (d, i) => (u24(d, i) | (d[i + 3] << 24)) >>> 0;
// Separa los cuadros. Cada uno se vuelve una imagen sola.
export const abre = (d) => {
  const l = []; let W = 0, H = 0, alfa = 0, i = 12; if (d.length < 30 || u32(d, 0) !== 0x46464952) throw Error('no es WebP');
  while (i + 8 <= d.length) {
    const id = u32(d, i), n = u32(d, i + 4), p = i + 8; if (p + n > d.length) throw Error('incompleto');
    if (id === 0x58385056) { alfa = d[p] & 16; W = u24(d, p + 4) + 1; H = u24(d, p + 7) + 1; }
    if (id === 0x464d4e41) { const w = u24(d, p + 6), g = u24(d, p + 9), c = d.subarray(p + 16, p + n), h = new Uint8Array(alfa ? 30 : 12), v = new DataView(h.buffer); v.setUint32(0, 0x52494646); v.setUint32(4, c.length + h.length - 8, true); v.setUint32(8, 0x57454250); if (alfa) { v.setUint32(12, 0x56503858); v.setUint32(16, 10, true); h[20] = 16; for (const [o, z] of [[24, w], [27, g]]) { h[o] = z & 255; h[o + 1] = (z >> 8) & 255; h[o + 2] = (z >> 16) & 255; } } l.push({ x: u24(d, p) * 2, y: u24(d, p + 3) * 2, b: [h, c] }); }
    i = p + n + (n & 1);
  }
  if (!l.length) throw Error('sin cuadros'); return { W, H, alfa: !!alfa, l };
};
const trae = (n) => { if (!pedazos.has(n)) { const p = fetch(new URL(`ic/mov-${n}.webp`, import.meta.url)).then(async (r) => { if (!r.ok) throw Error(n); const z = abre(new Uint8Array(await r.arrayBuffer())); if (pedazos.get(n) === p) hechos.set(n, z); return z; }); pedazos.set(n, p); p.catch(() => { if (pedazos.get(n) === p) pedazos.delete(n); }); } return pedazos.get(n); };
const puede = typeof createImageBitmap === 'function' && typeof document !== 'undefined', quieto = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export const sirve = () => puede && !quieto() && !globalThis.navigator?.connection?.saveData;
// Lo que sale a cada rato se queda en memoria. De los eventos, solo el que va.
const FIJOS = ['magia-bueno', 'magia-malo', 'magia-reto', 'portal-cir', 'portal-pta'];
export const alista = async () => { if (!sirve()) return; for (const n of FIJOS) await trae(n).catch(() => {}); };
let turno = 0;
export const prepara = (k, ms = 0) => { const uno = GRABADAS.includes(k), v = ++turno, l = uno ? [`${k}-${'abc'[Math.floor(Math.min(TOTAL - 1, Math.max(0, (ms * FPS) / 1000)) / N)]}`, k + '-pum'] : FERIAS.includes(k) ? SONIDOS[k].map((_, i) => `fe-${k}-${'abcdef'[i]}`) : []; for (const n of pedazos.keys()) if (!FIJOS.includes(n) && !n.startsWith(k + '-') && !n.startsWith(`fe-${k}-`)) { pedazos.delete(n); hechos.delete(n); } if (sirve()) (async () => { for (const n of l) { if (v !== turno) return; const p = trae(n).catch(() => {}); if (uno) await p; } })(); };

// Pasa los cuadros en un lienzo. busca(i) da el cuadro i, o nada si no ha llegado. Con fondo se pintan en orden desde el último completo; transparente, va cada uno solo.
const rollo = (c, busca, { alfa, roto, pinto, cada = () => CADA } = {}) => {
  const x = c.getContext('2d'); let hecho = -1, meta = -1, ocupado = 0, fuera = 0, vuelta = 0; const adelante = new Set();
  const im = (q) => { adelante.add(q); return (q.i ||= createImageBitmap(new Blob(q.b, { type: 'image/webp' }))); }, suelta = (q) => { const i = q.i; q.i = null; adelante.delete(q); i?.then((b) => b.close?.(), () => {}); };
  const pinta = async () => {
    if (ocupado || fuera) return; ocupado = 1; try {
      while (!fuera && meta >= 0 && hecho < meta) {
        const a = meta, v = vuelta, l = []; for (let i = alfa ? a : Math.max(hecho + 1, a - (a % cada())); i <= a; i++) { const u = busca(i); if (!u) break; l.push([i, u]); } if (!l.length) break;
        const m = await Promise.all(l.map(([, u]) => im(u.q))); if (fuera || v !== vuelta) { l.forEach(([, u]) => suelta(u.q)); continue; }
        const { W, H } = l[0][1].z; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } if (alfa) x.clearRect(0, 0, W, H); l.forEach(([, u], i) => { x.drawImage(m[i], u.q.x, u.q.y); suelta(u.q); }); hecho = l.at(-1)[0]; pinto?.();
        for (const i of [hecho + 1, hecho + 2]) { const u = busca(i); if (u) im(u.q); } if (adelante.size > 8) for (const q of adelante) { if (adelante.size <= 4) break; suelta(q); }
      }
    } catch { ocupado = 0; if (!fuera) roto?.(); return; } ocupado = 0;
  };
  return { va(i) { if (i < hecho) { hecho = -1; vuelta++; } meta = i; if (hecho < i) pinta(); }, otra() { hecho = meta = -1; vuelta++; }, pinta, quita() { fuera = 1; for (const q of [...adelante]) suelta(q); } };
};
const foro = (caja, dice, clase, html) => { const e = caja.ownerDocument.createElement('div'); e.className = 'fe-foro ci-foro' + clase; e.setAttribute('role', 'img'); e.setAttribute('aria-label', dice); e.innerHTML = '<canvas width="510" height="344"></canvas>' + html; caja.replaceChildren(e); return e; };

// --- Las que suben. Cada subida son 23 segundos en tres pedazos; "pum" trae cuatro finales malos (según qué tan alto iba) y el bueno.
const SITIO = [[9, 14], [91, 14], [9, 42], [91, 42], [9, 70], [26, 14], [74, 14], [26, 70]];
export const cinta = (caja, k, dice, dibujo) => {
  const D = caja.ownerDocument, e = foro(caja, dice, '', '<b class="fe-equis">x1.00</b><div data-l></div>'), eq = e.querySelector('.fe-equis'), donde = e.querySelector('[data-l]'), tiene = new Set(), falla = {}; let vivo = null, serie = '', listo = 0, fin = 0, ult = null, cerrada = 0, falto = 0, prov = 0;
  const vuelve = () => { prov = 0; vivo?.quita?.(); vivo = null; caja.replaceChildren(e); }, cambia = () => { if (cerrada) return; if (prov) { prov = 0; r.quita(); return; } if (vivo) return; clearTimeout(tarda); r.quita(); e.remove(); vivo = dibujo(); if (ult) vivo.pon(ult); }, tarda = setTimeout(() => { if (listo || vivo) return; if (ult && ult.fase !== 'boom' && !ult.meta && !cerrada) { prov = 1; vivo = dibujo(); vivo.pon(ult); } else cambia(); }, 400); // si no llega pronto, el dibujo de siempre
  const pide = (n) => { const z = hechos.get(n); if (!z && !(falla[n] > performance.now())) { falla[n] = 9e15; trae(n).then(() => { falla[n] = 0; r.pinta(); }, () => { falla[n] = performance.now() + 1500; if (n.endsWith('-pum') || n.endsWith('-a')) cambia(); }); } return z; };
  const r = rollo(e.querySelector('canvas'), (i) => { const sube = serie === 'sube', z = pide(sube ? `${k}-${'abc'[Math.floor(i / N)]}` : k + '-pum'), q = z?.l[sube ? i % N : Number(serie) * FIN + i]; return q && { z, q }; }, { roto: cambia, pinto: () => { listo = 1; }, cada: () => (serie === 'sube' ? CADA : LLEGA) });
  const va = (s, i) => { if (s !== serie) { serie = s; r.otra(); } r.va(i); };
  return { pon(z) {
    ult = z; if (prov) { const q = z.fase === 'boom' || z.meta ? '' : `${k}-${'abc'[Math.floor(Math.min(TOTAL - 1, Math.max(0, ((z.ms || 0) * FPS) / 1000)) / N)]}`; if (!q) cambia(); else if (pide(q)) { falto = 0; vuelve(); } } if (vivo) return vivo.pon(z); const { fase, m, ms = 0, fichas = [] } = z, ah = performance.now(), t = `x${m.toFixed(2)}`; if (eq.textContent !== t) eq.textContent = t;
    // Si falta el pedazo que toca, espera un segundo y sigue con el dibujo de siempre.
    const pz = fase === 'boom' || z.meta ? k + '-pum' : `${k}-${'abc'[Math.floor(Math.min(TOTAL - 1, Math.max(0, (ms * FPS) / 1000)) / N)]}`; if (hechos.get(pz) || fase === 'espera') falto = 0; else if (ah - (falto ||= ah) > (listo ? 900 : 150)) { if (fase === 'vuela') { prov = 1; clearTimeout(tarda); vivo = dibujo(); return vivo.pon(z); } return cambia(); }
    if (fase === 'boom' || z.meta) { fin ||= ah; eq.style.color = z.meta ? '#a5ffb8' : '#ff8d8d'; const cerca = ALTOS.reduce((a, b, i) => (Math.abs(Math.log(b / m)) < Math.abs(Math.log(ALTOS[a] / m)) ? i : a), 0); va(String(z.meta ? 4 : cerca), Math.min((z.meta ? LLEGA : FIN) - 1, Math.floor(((ah - fin) * FPS) / 1000))); }
    else { const i = fase === 'vuela' ? Math.min(TOTAL - 1, Math.max(0, Math.floor((ms * FPS) / 1000))) : 0, s = 'abc'[Math.floor((i + 60) / N)]; va('sube', i); if (s && fase === 'vuela') pide(`${k}-${s}`); }
    for (const f of fichas) { const id = f.html + f.n; if (tiene.has(id)) continue; const [l, b] = SITIO[tiene.size % 8], n = D.createElement('span'); tiene.add(id); n.className = 'fe-ya'; n.style.cssText = `left:${l}%;bottom:${b}%`; n.innerHTML = `${f.html}<b>x${f.m.toFixed(2)}</b>`; donde.append(n); }
  }, quita() { cerrada = 1; clearTimeout(tarda); r.quita(); vivo?.quita?.(); if (e.parentNode === caja) e.remove(); } };
};

// --- Juegos de la feria: hay una grabación por cada final posible. Da null si no está lista.
const DICE = { bolita: 'Tres vasos y una bolita', pinata: 'Una piñata', toro: 'Un jinete sobre un toro', volado: 'Una moneda en el aire', rana: 'Una rana de metal', cucaracha: 'Una cucaracha corriendo', rehilete: 'Un rehilete girando', globos: 'Unos globos' };
export const funcion = (caja, d, i) => {
  const n = `fe-${d.k}-${'abcdef'[i]}`, z = sirve() && SONIDOS[d.k]?.[i] && hechos.get(n); if (!z) return null;
  const e = foro(caja, DICE[d.k] || 'El juego', d.k === 'volado' ? ' alto' : '', ''), T0 = performance.now() - d.ya, T = SONIDOS[d.k][i].filter(([t]) => t >= d.ya).map(([t, s, x]) => setTimeout(() => d.suena(s, x), Math.max(0, t - d.ya))); let id = 0, vivo = null;
  const cambia = () => { if (vivo) return; quita(); vivo = d.dibujo(performance.now() - T0); }, r = rollo(e.querySelector('canvas'), (j) => z.l[j] && { z, q: z.l[j] }, { alfa: z.alfa, roto: cambia }), quita = () => { cancelAnimationFrame(id); T.forEach(clearTimeout); r.quita(); if (e.parentNode === caja) e.remove(); };
  const cuadro = () => { const j = Math.max(0, Math.floor(((performance.now() - T0) * FPS) / 1000)); r.va(Math.min(z.l.length - 1, j)); if (j < z.l.length) id = requestAnimationFrame(cuadro); }; cuadro();
  return { quita() { quita(); vivo?.quita?.(); } };
};

// --- Tapa toda la pantalla: entradas de evento y portales. da(t) corre en cada cuadro. Da null si no está lista.
export const REF = [375, 750];
export const pantalla = (c, n, ya, fps, da, vel = 1) => {
  const z = sirve() && hechos.get(n); if (!z) return null; const T0 = performance.now() - ya, r = rollo(c, (j) => z.l[j] && { z, q: z.l[j] }, { alfa: 1, roto: () => {} });
  const cuadro = () => { if (!c.isConnected) return r.quita(); const t = (performance.now() - T0) / 1000, j = Math.max(0, Math.floor(t * fps * vel)); if (j < z.l.length) r.va(j); if (da(t, j >= z.l.length) === 0) return r.quita(); requestAnimationFrame(cuadro); }; cuadro(); return 1;
};
