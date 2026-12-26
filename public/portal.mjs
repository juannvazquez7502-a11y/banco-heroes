// Cambio de tablero: de un universo a otro. 0 = círculo de chispas, 1 = puerta de luz. Todo es dibujo propio.
// Cada cuadro sale del reloj, no del anterior: quien llega tarde entra a la mitad y todos ven lo mismo.
import { pantalla, REF } from './cinta.mjs';
const lim = (x) => Math.min(1, Math.max(0, x)), tramo = (t, a, b) => lim((t - a) / (b - a)), suave = (x) => x * x * (3 - 2 * x), llega = (x) => 1 - (1 - x) ** 3, sale = (x) => x * x * x;
const az = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
export const DURA = 3600; // milisegundos que tapa la pantalla; luego se ve lo cobrado
const V2 = Math.PI * 2, NARANJA = ['#fff3c9', '#ffb43a', '#ff5a0c'];

const circulo = (g, t, m) => {
  const { W, H, cx, cy, ficha } = m, R0 = Math.min(W * 0.4, H * 0.27), traza = (z) => suave(tramo(z, 0.12, 0.95)), z = traza(t), cr = sale(tramo(t, 2.4, 3.1)), R = R0 * (0.62 + 0.38 * z) + cr * Math.hypot(W, H) * 0.62, viva = 1 - cr;
  m.aro(R * 0.985 * llega(tramo(t, 0.8, 1.35)));
  g.lineCap = 'round'; g.lineJoin = 'round';
  // El aro se dibuja como con la mano: una punta de luz que da la vuelta.
  if (z > 0 && viva > 0) for (const [w, o, c] of [[20, 0.13, '#ff5a00'], [9, 0.32, '#ff8c1a'], [3, 0.95, '#ffe3a8']]) {
    g.globalAlpha = o * viva; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); const n = Math.ceil(84 * z), k = Math.floor(t * 26);
    for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (V2 * z * i) / n, r = R + Math.sin(a * 9 + t * 13) * 2.2 + (z < 1 || (i && i < n) ? (az(i, k) - 0.5) * 7 : 0); g[i ? 'lineTo' : 'moveTo'](cx + r * Math.cos(a), cy + r * Math.sin(a)); }
    g.stroke();
  }
  for (let i = 0, N = W < 350 ? 170 : 240; i < N && !g.grabado; i++) {
    const L = 0.34 + az(i, 1) * 0.55, f = t / L + az(i, 2), n = Math.floor(f), e = (f - n) * L, b = t - e; if (b < 0.12 || !viva) continue;
    const zb = traza(b), punta = zb < 1 && i % 3, a = -Math.PI / 2 + V2 * zb * (punta ? 1 - az(i, n + 3) * 0.06 : az(i, n + 3)), v = R0 * (0.9 + az(i, n + 7) * 1.7), q = (s) => [cx + R * Math.cos(a) - Math.sin(a) * v * s + Math.cos(a) * v * 0.42 * s, cy + R * Math.sin(a) + Math.cos(a) * v * s + Math.sin(a) * v * 0.42 * s + R0 * 1.3 * s * s], [x, y] = q(e), [x0, y0] = q(Math.max(0, e - 0.05)), u = e / L;
    g.globalAlpha = (1 - u) * viva; g.strokeStyle = NARANJA[u < 0.22 ? 0 : u < 0.55 ? 1 : 2]; g.lineWidth = 0.8 + 2.4 * (1 - u); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke();
  }
  // La ficha brinca hacia adentro.
  const s = tramo(t, 1.4, 2.2), k = suave(s); ficha(cx, H * 0.84 + (cy - H * 0.84) * k - Math.sin(s * Math.PI) * H * 0.13, 1 - 0.68 * k, 1 - tramo(s, 0.86, 1), s * 360);
};

const puerta = (g, t, m) => {
  const { W, H, cx, cy, ficha } = m, w0 = Math.min(W * 0.52, 230), h0 = Math.min(H * 0.45, w0 * 1.75), cr = sale(tramo(t, 2.4, 3.1)), w = Math.max(3, w0 * llega(tramo(t, 0.5, 1.1))) + cr * W * 1.4, h = h0 * suave(tramo(t, 0.12, 0.55)) + cr * H * 1.4, x = cx - w / 2, y = cy - h / 2, viva = 1 - cr, abierta = tramo(t, 0.5, 1.1);
  m.hoja(x, y, w, h);
  // Hilos de tiempo que salen de la puerta hacia los lados.
  g.lineCap = 'round'; for (let i = 0; i < 7; i++) { g.globalAlpha = 0.34 * viva * abierta; g.strokeStyle = i % 2 ? '#ffd38a' : '#ff9d2e'; g.lineWidth = i % 3 ? 1.4 : 2.6; g.beginPath(); for (let j = 0; j <= 26; j++) { const u = j / 26 - 0.5, a = Math.abs(u) * 2; g[j ? 'lineTo' : 'moveTo'](cx + u * W * 1.1, cy + (i - 3) * h0 * 0.1 * (0.3 + a) + Math.sin(u * 11 + t * 3 + i * 1.7) * 26 * a); } g.stroke(); }
  if (h < 2 || !viva) return ficha(0, 0, 0, 0, 0);
  // Película ámbar: se ve el otro universo del otro lado.
  const p = g.createLinearGradient(0, y, 0, y + h); p.addColorStop(0, '#ffc266'); p.addColorStop(0.5, '#ff8a1f'); p.addColorStop(1, '#d9560a'); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.5 * viva * (1 - 0.35 * tramo(t, 1.1, 1.6)); g.fillStyle = p; g.fillRect(x, y, w, h); g.globalCompositeOperation = 'lighter';
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = '#ffe2b0'; for (let i = 0; i < 9; i++) { g.globalAlpha = 0.1 * viva; g.fillRect(x, y + (((i / 9 + t * 0.16) % 1) * h), w, 2 + (i % 3) * 3); }
  const onda = tramo(t, 1.95, 2.5); if (onda > 0 && onda < 1) for (let i = 0; i < 3; i++) { const u = lim(onda * 1.4 - i * 0.2); g.globalAlpha = (1 - u) * 0.7; g.strokeStyle = '#fff0cf'; g.lineWidth = 3; g.strokeRect(cx - w0 * 0.5 * u, cy - h0 * 0.5 * u, w0 * u, h0 * u); } g.restore();
  for (const [l, o, c] of [[22, 0.14, '#ff7a00'], [9, 0.38, '#ffa53d'], [3, 1, '#fff2d6']]) { g.globalAlpha = o * viva; g.strokeStyle = c; g.lineWidth = l; g.strokeRect(x, y, w, h); }
  g.globalAlpha = 0.4 * viva * abierta; g.fillStyle = '#ff9d2e'; g.beginPath(); g.ellipse(cx, y + h + 9, w * 0.72, 9, 0, 0, V2); g.fill();
  // Cuadritos que se desprenden de la orilla.
  for (let i = 0; i < 90 && !g.grabado; i++) { const L = 0.5 + az(i, 1) * 0.8, f = t / L + az(i, 2), n = Math.floor(f), e = (f - n) * L, u = e / L; if (t - e < 0.2) continue; const l = i % 4, r = az(i, n + 3), d = 6 + e * (30 + 60 * az(i, n + 5)), a = 2 + az(i, 6) * 6 * (1 - u); g.globalAlpha = (1 - u) * 0.9 * viva; g.fillStyle = NARANJA[u < 0.3 ? 0 : 1]; g.fillRect((l === 0 ? x - d : l === 1 ? x + w + d : x + w * r) - a / 2, (l === 2 ? y - d : l === 3 ? y + h + d * 0.3 : y + h * r) - a / 2, a, a); }
  // La ficha entra caminando.
  const s = tramo(t, 1.2, 2.1), piso = cy + h0 * 0.5 - 38; ficha(W * 0.13 + (cx - W * 0.13) * suave(s), piso - Math.abs(Math.sin(s * Math.PI * 4)) * 13 - s * h0 * 0.12, 1 - 0.36 * s, 1 - tramo(s, 0.84, 1), Math.sin(s * Math.PI * 8) * 7);
};

// Un lienzo que no pinta: con la grabación solo se usan las cuentas de dónde va cada cosa.
const nada = () => {}, NADA = { grabado: 1, createLinearGradient: () => ({ addColorStop: nada }) }; for (const x of ['beginPath', 'lineTo', 'moveTo', 'stroke', 'fillRect', 'strokeRect', 'save', 'restore', 'rect', 'clip', 'ellipse', 'fill']) NADA[x] = nada;

// caja: la pantalla. de y a: { tapa, n, c1, c2 }. ficha: dibujo. ya: lo que ya pasó. ms: lo que dura.
export const portal = (caja, { tipo, de, a, ficha }, ya, ms = DURA) => {
  if (ya >= ms || matchMedia('(prefers-reduced-motion:reduce)').matches) return; caja.querySelector('.salto')?.remove();
  const lado = (x, k) => `<div class="uni ${k}" style="--c1:${x.c1};--c2:${x.c2}"><span>${x.tapa}</span><b>${x.n}</b></div>`;
  caja.insertAdjacentHTML('beforeend', `<div class="salto ${tipo ? 'pta' : 'cir'}" aria-hidden="true">${lado(de, 'u1')}${lado(a, 'u2')}<canvas></canvas><i class="fi">${ficha}</i></div>`);
  const e = caja.querySelector('.salto'), u2 = e.querySelector('.u2'), nom = u2.querySelector('b'), lona = e.querySelector('canvas'), fi = e.querySelector('.fi'), g = lona.getContext('2d'), T0 = performance.now() - ya; let W = 0, H = 0, k = 1, dx = 0, dy = 0;
  // Con la grabación todo se calcula en una pantalla de referencia y luego se acomoda a la de verdad.
  const m = { aro: (r) => { u2.style.clipPath = `circle(${(r * k).toFixed(1)}px at ${W / 2}px ${H * 0.47}px)`; }, hoja: (x, y, w, h) => { u2.style.clipPath = h > 1 ? `inset(${Math.max(0, y * k + dy).toFixed(1)}px ${Math.max(0, W - (x + w) * k - dx).toFixed(1)}px ${Math.max(0, H - (y + h) * k - dy).toFixed(1)}px ${Math.max(0, x * k + dx).toFixed(1)}px round 6px)` : 'circle(0)'; }, ficha: (x, y, s, o, r) => { fi.style.transform = `translate(${(x * k + dx).toFixed(1)}px,${(y * k + dy).toFixed(1)}px) rotate(${r.toFixed(1)}deg) scale(${s.toFixed(3)})`; fi.style.opacity = o; } };
  if (e.clientWidth <= 600 && ya < 2500 && pantalla(lona, tipo ? 'portal-pta' : 'portal-cir', ya, 16, (s) => {
    const t = ((performance.now() - T0) / ms) * 3.6; if (t >= 3.6) { e.remove(); return 0; }
    if (W !== e.clientWidth || H !== e.clientHeight) { W = e.clientWidth; H = e.clientHeight; k = Math.max(W / REF[0], H / REF[1]); dx = W / 2 - (REF[0] / 2) * k; dy = H * 0.47 - REF[1] * 0.47 * k; lona.style.cssText = `inset:auto;left:${dx}px;top:${dy}px;width:${REF[0] * k}px;height:${REF[1] * k}px`; Object.assign(m, { W: REF[0], H: REF[1], cx: REF[0] / 2, cy: REF[1] * 0.47 }); }
    if (t < 3.15) (tipo ? puerta : circulo)(NADA, Math.max(0, t), m); else { u2.style.clipPath = 'none'; fi.style.opacity = 0; lona.style.opacity = 0; }
    nom.style.opacity = tipo ? 1 : tramo(t, 2.65, 2.95); e.style.opacity = 1 - tramo(t, 3.25, 3.6); return 1;
  }, 3.6 / (ms / 1000))) return;
  const cuadro = () => {
    if (!e.isConnected) return; const t = ((performance.now() - T0) / ms) * 3.6; if (t >= 3.6) return e.remove();
    if (W !== e.clientWidth || H !== e.clientHeight) { W = e.clientWidth; H = e.clientHeight; const d = Math.min(2, devicePixelRatio || 1); lona.width = W * d; lona.height = H * d; g.scale(d, d); Object.assign(m, { W, H, cx: W / 2, cy: H * 0.47 }); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; if (t < 3.15) (tipo ? puerta : circulo)(g, Math.max(0, t), m); else { u2.style.clipPath = 'none'; fi.style.opacity = 0; }
    nom.style.opacity = tipo ? 1 : tramo(t, 2.65, 2.95); e.style.opacity = 1 - tramo(t, 3.25, 3.6); requestAnimationFrame(cuadro);
  }; cuadro();
};
