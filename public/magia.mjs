// Entrada de los eventos, según el tipo: gemas del infinito (bueno), hechicería verde (malo) y magia del caos (reto). Dibujo propio.
// Cada cuadro sale del reloj: quien llega tarde entra a la mitad y todos ven lo mismo.
import { pantalla } from './cinta.mjs';
const lim = (x) => Math.min(1, Math.max(0, x)), tramo = (t, a, b) => lim((t - a) / (b - a)), suave = (x) => x * x * (3 - 2 * x), llega = (x) => 1 - (1 - x) ** 3, sale = (x) => x * x * x, V2 = Math.PI * 2;
const az = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
// Una línea que brilla: la misma raya tres veces, de gorda y tenue a delgada y clara.
const brilla = (g, o, capas, pinta) => { for (const [w, a, c] of capas) { g.globalAlpha = a * o; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pinta(); g.stroke(); } };
const halo = (g, x, y, r, c, o) => { const p = g.createRadialGradient(x, y, 0, x, y, r); p.addColorStop(0, c); p.addColorStop(1, c + '00'); g.globalAlpha = o; g.fillStyle = p; g.fillRect(x - r, y - r, r * 2, r * 2); };

const GEMAS = [['#2f7bff', '#a9ceff'], ['#ffd21f', '#fff3b0'], ['#ff2438', '#ffb0b6'], ['#a03bff', '#dcb8ff'], ['#1fd36a', '#b4ffd2'], ['#ff8412', '#ffd3a3']];
const gema = (g, x, y, s, [c, l], r) => {
  g.save(); g.translate(x, y); g.rotate(r); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; const P = [[0, -1.25], [0.82, -0.62], [0.82, 0.62], [0, 1.25], [-0.82, 0.62], [-0.82, -0.62]].map(([a, b]) => [a * s, b * s]), cara = (l2, f) => { g.fillStyle = f; g.beginPath(); l2.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a, b)); g.closePath(); g.fill(); };
  cara(P, c); P.forEach((p, i) => { const q = P[(i + 1) % 6]; g.globalAlpha = [0.55, 0.12, 0.3, 0.42, 0.2, 0.7][i]; cara([p, q, q.map((z) => z * 0.5), p.map((z) => z * 0.5)], i > 1 && i < 4 ? '#000' : '#fff'); }); g.globalAlpha = 0.9; cara(P.map((p) => p.map((z) => z * 0.5)), l); g.restore(); g.globalCompositeOperation = 'lighter';
};
// Seis gemas entran en espiral, se acomodan alrededor del letrero y al final se juntan.
const gemas = (g, t, { W, H, cx, cy }) => {
  const RX = Math.min(W * 0.36, 230), RY = Math.min(H * 0.29, 250), e = llega(tramo(t, 0, 0.55)), f = sale(tramo(t, 1.95, 2.3)), pos = (i, tt) => { const en = llega(tramo(tt, 0, 0.55)), a = (i / 6) * V2 - Math.PI / 2 + (1 - en) * 3.4 + tt * 0.42, k = (1 + (1 - en) * 2.2) * (1 - f); return [cx + RX * k * Math.cos(a), cy + RY * k * Math.sin(a)]; };
  const pulso = tramo(t, 0.48, 0.6) * (1 - tramo(t, 0.6, 1.1)); g.lineCap = 'round';
  GEMAS.forEach(([c, l], i) => {
    const [x, y] = pos(i, t), [x2, y2] = pos((i + 1) % 6, t);
    if (t < 0.75) for (let j = 1; j < 12; j++) { const [a, b] = pos(i, Math.max(0, t - j * 0.018)); halo(g, a, b, 26 - j * 1.6, c, 0.3 * (1 - j / 12)); }
    if (e > 0.98) { brilla(g, (0.35 + pulso * 0.6) * (1 - f), [[9, 0.25, c], [2, 0.8, l]], () => { g.moveTo(x, y); g.lineTo(x2, y2); }); brilla(g, pulso * 0.9, [[22, 0.35, c], [5, 0.9, '#ffffff']], () => { g.moveTo(cx, cy); g.lineTo(x, y); }); }
    halo(g, x, y, 78 + Math.sin(t * 9 + i) * 6 + pulso * 50, c, 0.75);
  });
  GEMAS.forEach((c, i) => gema(g, ...pos(i, t), Math.min(25, W * 0.062) * (1 - f * 0.6), c, Math.sin(t * 3 + i) * 0.16));
  for (let i = 0; i < 60; i++) { const u = tramo(t, 0.5 + az(i, 1) * 0.2, 1.2 + az(i, 2) * 0.8); if (!u || u >= 1) continue; const a = az(i, 3) * V2, r = llega(u) * Math.max(W, H) * (0.2 + az(i, 4) * 0.4), z = 1 + az(i, 5) * 3; g.globalAlpha = 1 - u; g.fillStyle = GEMAS[i % 6][1]; g.fillRect(cx + r * Math.cos(a), cy + r * Math.sin(a), z, z); }
};

// Sellos que giran y rayos verdes que caen de las orillas.
const VERDE = [[16, 0.16, '#12ff5a'], [6, 0.4, '#38ff6e'], [2, 1, '#e2ffd8']];
const doom = (g, t, { W, H, cx, cy }) => {
  const R = Math.min(W * 0.43, H * 0.31), e = llega(tramo(t, 0.05, 0.55)), f = 1 - tramo(t, 1.95, 2.25), o = Math.min(1, e * 1.6) * f; g.lineCap = 'round'; g.lineJoin = 'round'; halo(g, cx, cy, R * 1.7, '#0fbf45', 0.5 * o);
  for (const [k, v, n] of [[1, 0.9, 3], [0.8, -1.3, 4]]) {
    const r = R * k * (0.35 + 0.65 * e), a = t * v + (1 - e) * 5; brilla(g, o, VERDE, () => { g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, V2); });
    brilla(g, o * 0.8, VERDE.slice(1), () => { for (const h of [0, Math.PI / n]) for (let i = 0; i <= n; i++) { const z = a + h + (i / n) * V2; g[i ? 'lineTo' : 'moveTo'](cx + r * Math.cos(z), cy + r * Math.sin(z)); } });
    brilla(g, o * 0.85, [[3, 0.9, '#a8ffb4']], () => { for (let i = 0; i < 36; i++) { const z = -a * 1.4 + (i / 36) * V2, l = i % 3 ? 0.035 : 0.075; g.moveTo(cx + r * (0.9 - l) * Math.cos(z), cy + r * (0.9 - l) * Math.sin(z)); g.lineTo(cx + r * 0.9 * Math.cos(z), cy + r * 0.9 * Math.sin(z)); } });
  }
  // Cada rayo dura un instante y cambia de forma mientras vive.
  for (let i = 0; i < 11; i++) {
    const t0 = 0.06 + i * 0.185, u = (t - t0) / 0.26; if (u < 0 || u >= 1) continue; const lado = i % 4, x0 = lado === 0 ? 0 : lado === 1 ? W : W * az(i, 1), y0 = lado === 2 ? 0 : lado === 3 ? H : H * az(i, 2), z = az(i, 3) * V2, x1 = cx + R * Math.cos(z), y1 = cy + R * Math.sin(z), n = 13, q = Math.floor(t * 22), P = [];
    for (let j = 0; j <= n; j++) { const s = j / n, d = Math.sin(s * Math.PI) * 46; P.push([x0 + (x1 - x0) * s + (az(j + i * 17, q) - 0.5) * d * 1.7, y0 + (y1 - y0) * s + (az(j + i * 17, q + 9) - 0.5) * d * 1.7]); }
    brilla(g, (1 - u) * 1.1, [[20, 0.18, '#12ff5a'], [7, 0.45, '#4dff7a'], [2.6, 1, '#f3fff0']], () => { P.forEach(([x, y], j) => g[j ? 'lineTo' : 'moveTo'](x, y)); for (const j of [4, 8]) { g.moveTo(...P[j]); g.lineTo(P[j][0] + (az(i, j) - 0.5) * 120, P[j][1] + (az(j, i) - 0.5) * 120); } }); halo(g, x1, y1, 60, '#b7ffb0', (1 - u) * 0.8);
  }
  for (let i = 0; i < 46; i++) { const L = 0.7 + az(i, 1), u = (t / L + az(i, 2)) % 1, z = 1.5 + az(i, 4) * 3; g.globalAlpha = Math.sin(u * Math.PI) * 0.8 * o; g.fillStyle = '#7dff8f'; g.fillRect(W * az(i, 3), H * (1.02 - u * 0.75), z, z); }
};

// Hilos rojos que se enredan, con destellos en forma de hexágono.
const ROJO = [[15, 0.17, '#ff0f3c'], [6, 0.38, '#ff2a55'], [1.8, 0.95, '#ffd3dc']];
const bruja = (g, t, { W, H, cx, cy }) => {
  const R = Math.min(W * 0.4, H * 0.3), e = suave(tramo(t, 0, 0.6)), f = 1 - tramo(t, 1.95, 2.25), S = Math.hypot(W, H) * 0.6; g.lineCap = 'round'; g.lineJoin = 'round'; halo(g, cx, cy, R * 1.8, '#d3002f', 0.55 * e * f);
  for (let i = 0; i < 12; i++) {
    const a0 = (i / 12) * V2 + az(i, 1) * 0.5, v = i % 2 ? 1 : -1; brilla(g, f * (i % 3 ? 0.75 : 1), i % 3 ? ROJO.slice(1) : ROJO, () => {
      for (let j = 0; j <= 30; j++) { const s = j / 30, u = s * e, r = S + (R * (0.82 + 0.3 * az(i, 2)) - S) * llega(lim(u * 1.5)), a = a0 + v * (u * 2.5 + t * 0.55) + Math.sin(s * 9 + t * 5 + i) * 0.09, k = 1 + Math.sin(s * 14 - t * 8 + i * 2) * 0.05; g[j ? 'lineTo' : 'moveTo'](cx + r * k * Math.cos(a), cy + r * k * Math.sin(a) * 0.94); } });
  }
  for (let i = 0; i < 8; i++) { const u = (t - 0.4 - i * 0.2) / 0.62; if (u < 0 || u >= 1) continue; const a = az(i, 5) * V2, r = i % 3 ? R * (0.75 + az(i, 6) * 0.5) : 0, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a), q = (i % 3 ? 14 : 40) + llega(u) * (i % 3 ? 60 : R * 1.25); brilla(g, (1 - u) * f, ROJO, () => { for (let j = 0; j <= 6; j++) { const z = (j / 6) * V2 + u * 0.5 * (i % 2 ? 1 : -1); g[j ? 'lineTo' : 'moveTo'](x + q * Math.cos(z), y + q * Math.sin(z)); } }); }
  for (let i = 0; i < 80; i++) { const L = 0.6 + az(i, 1) * 0.8, u = (t / L + az(i, 2)) % 1, a = az(i, 3) * V2 + u * 1.7, r = R * (1.55 - u * 0.9), z = 1.5 + az(i, 4) * 3.4; g.globalAlpha = Math.sin(u * Math.PI) * e * f; g.fillStyle = i % 3 ? '#ff4a6b' : '#ffd3dc'; g.fillRect(cx + r * Math.cos(a), cy + r * Math.sin(a), z, z); }
};

// e: el letrero EVENTO EN CURSO. tn: bueno, malo o reto. ya: lo que ya pasó.
export const magia = (e, tn, ya = 0) => {
  if (!e || matchMedia('(prefers-reduced-motion:reduce)').matches) return; const lona = document.createElement('canvas'), g = lona.getContext('2d'), T0 = performance.now() - ya, f = { bueno: gemas, malo: doom, reto: bruja }[tn] || gemas; let W = 0, H = 0; lona.setAttribute('aria-hidden', 'true'); e.prepend(lona);
  if (e.clientWidth <= 600 && ya < 2000 && pantalla(lona, 'magia-' + ({ bueno: 1, malo: 1, reto: 1 }[tn] ? tn : 'bueno'), ya, 16, (t, fin) => { if (!fin) return 1; lona.remove(); return 0; })) { lona.style.objectFit = 'cover'; return; }
  const cuadro = () => {
    if (!lona.isConnected) return; const t = (performance.now() - T0) / 1000; if (t > 2.4) return lona.remove();
    if (W !== e.clientWidth || H !== e.clientHeight) { W = e.clientWidth; H = e.clientHeight; const d = Math.min(2, devicePixelRatio || 1); lona.width = W * d; lona.height = H * d; g.scale(d, d); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; f(g, Math.max(0, t), { W, H, cx: W / 2, cy: H / 2 }); requestAnimationFrame(cuadro);
  }; cuadro();
};
