// El mapa 3D: todos los tableros juntos y dónde está cada persona. Dibuja solo cuando algo se mueve, para no gastar pila.
// Un tablero mide 10 por 10 y su cara de arriba está en y = 0. Con el tablero de frente, la Salida queda abajo a la derecha.
import { tierra, luz, contorno, bola, rutas, aros, enlaces, enlace, boca } from './tierra.mjs';
export const ESQ = 1.7, MEDIO = 5.25;
const PI = Math.PI, tope = (x, a, b) => Math.min(b, Math.max(a, x)), suave = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2);
// Dónde va cada casilla: centro (x, z), ancho, fondo y hacia dónde mira (g). Funciona con cualquier cantidad de casillas.
export const losas = (L) => {
  const S = Math.max(2, Math.ceil(L / 4)), w = (10 - 2 * ESQ) / (S - 1), m = 5 - ESQ / 2;
  return Array.from({ length: L }, (_, i) => {
    const lado = Math.floor(i / S), k = i % S, e = k === 0, d = e ? m : 5 - ESQ - w * (k - 0.5), g = [0, PI / 2, PI, -PI / 2][lado], [x, z] = [[d, m], [-m, d], [-d, -m], [m, -d]][lado];
    return { x, z, w: e ? ESQ : w, d: ESQ, g, e, ox: -Math.sin(g), oz: Math.cos(g) };
  });
};
// Las casillas por las que pasa la ficha. Hasta 12 para adelante o para atrás; si no, un solo salto.
export const camino = (a, b, L) => { const f = (((b - a) % L) + L) % L, r = L - f; if (!f) return []; if (f > 12 && r > 12) return [b]; const s = f <= 12 ? 1 : -1; return Array.from({ length: s > 0 ? f : r }, (_, i) => (((a + s * (i + 1)) % L) + L) % L); };
// Cómo se acomodan los tableros en la mesa: de cuántos en cuántos por fila.
const RONDA = [[], [1], [1, 1], [1, 2], [2, 2], [2, 3], [3, 3], [2, 3, 2], [3, 2, 3], [3, 3, 3], [3, 4, 3]];
export const filas = (n, ancho) => { if (n === 2 && ancho) return [2]; if (RONDA[n]) return [...RONDA[n]]; const c = ancho ? Math.min(n, n > 4 ? 3 : 4) : n < 3 ? 1 : 2, l = []; for (let q = n; q > 0; q -= c) l.unshift(Math.min(c, q)); return l; };
export const sitios = (n, ancho) => { const F = filas(n, ancho), P = 12; return F.flatMap((k, f) => Array.from({ length: k }, (_, i) => ({ x: (i - (k - 1) / 2) * P, z: (f - (F.length - 1) / 2) * P }))); };

const rgb = (h) => { let s = String(h).replace('#', ''); if (s.length === 3) s = [...s].map((x) => x + x).join(''); const n = parseInt(s, 16) || 0; return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
const TEMA = { 't-mex': ['#0c7a4f', '#fff6e2', '#e8d3a2'], 'm-super': ['#1453b8', '#eef4fb', '#bcd3ee'], 't-marvel': ['#b3121b', '#f6f2f4', '#33405f'], 't-fm': ['#0b7a75', '#eefaf6', '#a9dccb'] };
const clase = (ed) => Object.keys(TEMA).find((k) => String(ed).startsWith(k)), tema = (ed) => TEMA[clase(ed)] || ['#4f46e5', '#f4f3fd', '#cdc9f3'];
const SENAL = { S: 'salida', C: 'carcel', G: 'carcel', P: 'coche', F: 'suerte', A: 'cofre', I: 'impuesto', L: 'impuesto', V: 'f-avion', X: 'trato', N: 'tren', f: 'tren', s: 'servicio' }, senal = (k) => (SENAL[k] ? `ic/${SENAL[k]}.webp` : '');

// --- Figuras sencillas. Cada punto lleva lugar, hacia dónde mira, color y lugar en la foto.
const figura = () => {
  const a = [], pt = (p, n, c, u = 0, v = 0) => a.push(...p, ...n, ...c, u, v);
  const tri = (p, q, r, c, n) => { if (!n) { const A = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], B = [r[0] - p[0], r[1] - p[1], r[2] - p[2]]; n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]]; const l = Math.hypot(...n) || 1; n = n.map((x) => x / l); } pt(p, n, c); pt(q, n, c); pt(r, n, c); };
  const cara = (p, q, r, s, c, n) => { tri(p, q, r, c, n); tri(p, r, s, c, n); };
  const G = {
    a, pt, tri, cara,
    // giro: gira la figura sobre su centro
    caja(x, y, z, w, h, d, col, giro = 0) {
      const c = rgb(col), C = Math.cos(giro), S = Math.sin(giro), q = (i, j, k) => [x + (i * w * C) / 2 + (k * d * S) / 2, y + j * h, z - (i * w * S) / 2 + (k * d * C) / 2];
      cara(q(-1, 1, 1), q(1, 1, 1), q(1, 1, -1), q(-1, 1, -1), c); cara(q(-1, 0, 1), q(1, 0, 1), q(1, 1, 1), q(-1, 1, 1), c); cara(q(1, 0, -1), q(-1, 0, -1), q(-1, 1, -1), q(1, 1, -1), c); cara(q(1, 0, 1), q(1, 0, -1), q(1, 1, -1), q(1, 1, 1), c); cara(q(-1, 0, -1), q(-1, 0, 1), q(-1, 1, 1), q(-1, 1, -1), c); return G;
    },
    tubo(x, y, z, r0, r1, h, col, n = 14) { const c = rgb(col), q = (i, r, j) => [x + r * Math.cos((i / n) * 2 * PI), y + j, z - r * Math.sin((i / n) * 2 * PI)]; for (let i = 0; i < n; i++) { cara(q(i, r0, 0), q(i + 1, r0, 0), q(i + 1, r1, h), q(i, r1, h), c); if (r1 > 0.01) tri([x, y + h, z], q(i, r1, h), q(i + 1, r1, h), c, [0, 1, 0]); } return G; },
    bola(x, y, z, r, col, n = 12) { const q = (i, j) => { const t = (j / n) * PI, f = (i / n) * PI; return [Math.sin(t) * Math.cos(f), Math.cos(t), -Math.sin(t) * Math.sin(f)]; }; for (let j = 0; j < n; j++) for (let i = 0; i < 2 * n; i++) { const c = rgb(typeof col === 'function' ? col(i, j) : col), [A, B, C, D] = [q(i, j), q(i, j + 1), q(i + 1, j + 1), q(i + 1, j)]; for (const v of [A, B, C, A, C, D]) pt([x + v[0] * r, y + v[1] * r, z + v[2] * r], v, c); } return G; },
    techo(x, y, z, w, h, d, col) { const c = rgb(col), A = [x - w / 2, y, z + d / 2], B = [x + w / 2, y, z + d / 2], C = [x + w / 2, y, z - d / 2], D = [x - w / 2, y, z - d / 2], e = [x, y + h, z + d / 2], f = [x, y + h, z - d / 2]; tri(A, B, e, c); tri(C, D, f, c); cara(B, C, f, e, c); cara(D, A, e, f, c); return G; },
    casita(x, y, z, k, hotel, giro = 0) { const w = k * (hotel ? 1.5 : 1); G.caja(x, y, z, w, k * 0.7, k, hotel ? '#d6131c' : '#1c9a4b', giro); G.caja(x, y + k * 0.7, z, w * 0.72, k * 0.28, k * 0.72, hotel ? '#a90e16' : '#13803b', giro); return G; },
  };
  return G;
};
// La base con esquinas redondas. La cara de arriba usa la foto del tablero.
const orilla = (H, r, n = 7) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([sx, sz], q) => Array.from({ length: n + 1 }, (_, i) => { const t = q * (PI / 2) + (i / n) * (PI / 2); return [sx * (H - r) + r * Math.cos(t), sz * (H - r) + r * Math.sin(t)]; }));
const base = (G, cx, cz, col) => {
  const o = orilla(MEDIO, 0.8), c = rgb(col).map((x) => x * 0.72), oro = [0.98, 0.84, 0.42];
  o.forEach(([x, z], i) => { const [u, v] = o[(i + 1) % o.length], l = Math.hypot(z - v, u - x) || 1, N = [(v - z) / l, 0, (x - u) / l]; G.cara([cx + x, -0.16, cz + z], [cx + u, -0.16, cz + v], [cx + u, 0, cz + v], [cx + x, 0, cz + z], oro, N); G.cara([cx + x, -0.6, cz + z], [cx + u, -0.6, cz + v], [cx + u, -0.16, cz + v], [cx + x, -0.16, cz + z], c, N); });
};
const encima = (G) => { const o = orilla(MEDIO, 0.8), n = [0, 1, 0], c = [1, 1, 1], uv = (a) => (a + MEDIO) / (2 * MEDIO); o.forEach(([x, z], i) => { const [u, v] = o[(i + 1) % o.length]; G.pt([0, 0, 0], n, c, 0.5, 0.5); G.pt([u, 0, v], n, c, uv(u), uv(v)); G.pt([x, 0, z], n, c, uv(x), uv(z)); }); };
// Lo que hay en medio de cada tablero.
const paisaje = (G, ed, cx, cz) => {
  const z0 = cz - 0.55, k = clase(ed);
  if (k === 't-mex') {
    for (let i = 0; i < 5; i++) G.caja(cx - 0.5, i * 0.3, z0, 2.9 - i * 0.52, 0.3, 2.9 - i * 0.52, i % 2 ? '#d9a75c' : '#c98f45');
    G.caja(cx - 0.5, 1.5, z0, 0.62, 0.42, 0.62, '#a8332b'); G.caja(cx - 0.5, 0, z0 + 1.32, 0.6, 0.5, 0.5, '#f0cf8c'); G.caja(cx - 0.5, 0.5, z0 + 0.98, 0.6, 0.45, 0.4, '#f0cf8c'); G.caja(cx - 0.5, 0.95, z0 + 0.7, 0.6, 0.35, 0.3, '#f0cf8c');
    G.tubo(cx + 2, 0, z0 - 1.3, 1.05, 0.28, 1.35, '#6b5560'); G.tubo(cx + 2, 1.05, z0 - 1.3, 0.52, 0.27, 0.34, '#fff');
    for (const [x, z, h] of [[2.1, 0.9, 0.95], [-2.55, 1.35, 0.8]]) { G.tubo(cx + x, 0, z0 + z, 0.15, 0.13, h, '#1f8a4c', 8); G.caja(cx + x + 0.2, h * 0.4, z0 + z, 0.36, 0.12, 0.12, '#1f8a4c'); G.caja(cx + x + 0.34, h * 0.4, z0 + z, 0.12, 0.34, 0.12, '#1f8a4c'); }
  } else if (k === 't-marvel') {
    for (const [x, z, w, h, c] of [[-1.9, -0.9, 0.9, 1.5, '#5a72a8'], [-0.75, -1.35, 0.8, 2, '#46609b'], [1.25, -1.3, 0.95, 1.7, '#6d86bd'], [2.1, -0.2, 0.75, 1.2, '#b3222f'], [-2.1, 0.7, 0.8, 0.95, '#d6404a'], [-0.95, 0.85, 0.7, 1.15, '#7f97cb'], [1.45, 1, 0.8, 0.85, '#5a72a8']]) { G.caja(cx + x, 0, z0 + z, w, h, w, c); G.caja(cx + x, h, z0 + z, w * 0.55, 0.12, w * 0.55, '#ffd76a'); for (let y = 0.25; y < h - 0.15; y += 0.3) G.caja(cx + x, y, z0 + z, w + 0.02, 0.07, w + 0.02, '#ffe9ad'); }
    G.tubo(cx + 0.25, 0, z0 - 0.1, 0.42, 0.3, 2.35, '#d9e2f0', 10); G.tubo(cx + 0.25, 1.75, z0 - 0.1, 0.72, 0.72, 0.16, '#39c6ff', 16); G.tubo(cx + 0.25, 2.35, z0 - 0.1, 0.08, 0, 0.5, '#d6131c', 8);
  } else if (k === 't-fm') {
    const v = (i, j) => (j < 1 || j > 10 ? '#f4fbff' : Math.sin(i * 1.3 + j) + Math.cos(j * 1.7 - i * 0.6) > 0.35 ? '#3fae5a' : '#2f7fd1'); G.tubo(cx, 0, z0, 1.1, 0.75, 0.22, '#f2c14e', 20); G.tubo(cx, 0.22, z0, 0.18, 0.18, 0.2, '#c9962b', 10); G.bola(cx, 1.55, z0, 1.2, v, 12); G.caja(cx + 1.75, 1.6, z0 + 0.6, 0.85, 0.14, 0.14, '#fff', 0.5); G.caja(cx + 1.75, 1.63, z0 + 0.6, 0.2, 0.07, 0.95, '#e5484d', 0.5);
  } else {
    G.caja(cx - 0.3, 0, z0, 2.9, 0.18, 2, '#dfe6ee'); G.caja(cx - 0.3, 0.18, z0 - 0.15, 2.3, 1, 1.35, '#e3eaf3'); for (const x of [-1, -0.5, 0, 0.5, 1]) G.tubo(cx - 0.3 + x, 0.18, z0 + 0.72, 0.1, 0.1, 1, '#fff', 8);
    G.caja(cx - 0.3, 1.18, z0, 2.7, 0.16, 1.85, '#cfd9e6'); G.techo(cx - 0.3, 1.34, z0, 2.7, 0.62, 1.85, tema(ed)[0]); for (const [x, z, h] of [[2, -1.2, 1], [2.1, 0, 0], [-2.5, -1.3, 0], [2, 1.05, 0]]) G.casita(cx + x, 0, z0 + z, 0.62, h); for (let i = 0; i < 5; i++) G.tubo(cx - 2.35, i * 0.13, z0 + 0.95, 0.4, 0.4, 0.11, '#f5b82e', 16);
  }
};
// El brillo que rodea al planeta.
const halo = () => { const c = document.createElement('canvas'), g = c.getContext('2d'), N = 256; c.width = c.height = N; const f = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2); for (const [p, q] of [[0, '#4fd8ff22'], [0.7, '#4fd8ff55'], [0.77, '#7ff0e0bb'], [0.86, '#38c6b044'], [1, '#38c6b000']]) f.addColorStop(p, q); g.fillStyle = f; g.fillRect(0, 0, N, N); return c; };
// El remolino verde de arriba.
const remolino = () => {
  const c = document.createElement('canvas'), g = c.getContext('2d'), N = 256; c.width = c.height = N; g.translate(N / 2, N / 2); const f = g.createRadialGradient(0, 0, 0, 0, 0, N / 2); for (const [p, q] of [[0, '#f2fff6'], [0.14, '#b6ffcf'], [0.34, '#2fe07ecc'], [0.7, '#0c9a4a77'], [1, '#0c9a4a00']]) f.addColorStop(p, q); g.fillStyle = f; g.fillRect(-N / 2, -N / 2, N, N); g.lineCap = 'round';
  for (let b = 0; b < 6; b++) for (let i = 0; i < 46; i++) { const u = i / 46, a = (b / 6) * 2 * PI + u * 4.6, r = 8 + u * 112; g.strokeStyle = `rgba(${b % 2 ? '214,255,226' : '90,255,150'},${0.75 * (1 - u)})`; g.lineWidth = 11 * (1 - u) + 1.5; g.beginPath(); g.arc(0, 0, r, a, a + 0.16); g.stroke(); } return c;
};

// --- La cara de cada tablero, pintada
const LETRA = 'Poppins,system-ui,sans-serif';
const parte = (g, t, w) => { const l = []; for (const p of String(t).split(/\s+/)) { const u = l.length ? l.at(-1) + ' ' + p : p; if (l.length && g.measureText(u).width <= w) l[l.length - 1] = u; else l.push(p); } return l; };
const rotula = (g, t, x, y, w, h, max) => { let f = Math.round(max), l; for (; f > 7; f--) { g.font = `700 ${f}px ${LETRA}`; l = parte(g, t, w); if (l.length * f * 1.08 <= h && l.every((q) => g.measureText(q).width <= w)) break; } l = l.slice(0, Math.max(1, Math.floor(h / (f * 1.08)))); l.forEach((q, i) => g.fillText(q, x, y + (i - (l.length - 1) / 2) * f * 1.08, w)); };
const pinta = (cv, t, img) => {
  const g = cv.getContext('2d'), W = cv.width, k = W / (2 * MEDIO), [c1, papel, medio] = tema(t.ed), q = 5 - ESQ; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = c1; g.fillRect(0, 0, W, W); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.setTransform(k, 0, 0, k, W / 2, W / 2); g.fillStyle = medio; g.fillRect(-q, -q, 2 * q, 2 * q); g.strokeStyle = c1; g.lineWidth = 0.07; g.beginPath(); (g.roundRect || g.rect).call(g, -q + 0.22, -q + 0.22, 2 * q - 0.44, 2 * q - 0.44, 0.35); g.stroke();
  g.fillStyle = c1; for (let v = 0; v < 4; v++) { g.setTransform(k, 0, 0, k, W / 2, W / 2); g.rotate((v * PI) / 2); for (const x of [2.1, -1.7]) { g.beginPath(); g.moveTo(x - 0.34, q - 0.22); g.lineTo(x + 0.12, q - 0.46); g.lineTo(x + 0.12, q + 0.02); g.fill(); } } g.setTransform(1, 0, 0, 1, W / 2, W / 2 + 2.3 * k); g.fillStyle = clase(t.ed) === 't-marvel' ? '#fff' : c1; rotula(g, t.n, 0, 0, 5.4 * k, 0.9 * k, 0.68 * k);
  if (!t.cas) { g.setTransform(k, 0, 0, k, W / 2, W / 2); g.fillStyle = papel; for (const [x, y, w, h] of [[-5, -5, 10, ESQ], [-5, 5 - ESQ, 10, ESQ], [-5, -5 + ESQ, ESQ, 10 - 2 * ESQ], [5 - ESQ, -5 + ESQ, ESQ, 10 - 2 * ESQ]]) g.fillRect(x, y, w, h); return; }
  losas(t.cas.length).forEach((s, i) => {
    const e = t.cas[i], w = s.w * k, d = s.d * k, x = -w / 2, y = -d / 2, u = img[e.f] || img[senal(e.k)]; g.setTransform(1, 0, 0, 1, W / 2 + s.x * k, W / 2 + s.z * k); g.rotate(s.g);
    g.fillStyle = papel; g.fillRect(x, y, w, d); g.strokeStyle = '#26324a'; g.lineWidth = k * 0.025; g.strokeRect(x, y, w, d); let a = y + d * 0.04;
    if (e.p) { g.fillStyle = e.g; g.fillRect(x + 1, y + 1, w - 2, d * 0.2); a = y + d * 0.22; }
    const hi = s.e ? d * 0.55 : d * 0.36; if (u) { const r = Math.min((w * 0.92) / u.width, hi / u.height); g.drawImage(u, -(u.width * r) / 2, a + (hi - u.height * r) / 2, u.width * r, u.height * r); a += hi; }
    const de = e.o ? d * 0.17 : 0; g.fillStyle = '#121a2b'; rotula(g, e.n, 0, (a + y + d - de) / 2, w * 0.93, y + d - de - a - 3, s.e ? 0.24 * k : 0.17 * k);
    if (e.o) { g.fillStyle = e.o; g.fillRect(x + 1, y + d - de, w - 2, de - 1); g.fillStyle = '#fff'; g.font = `800 ${de * 0.78}px ${LETRA}`; g.lineWidth = de * 0.16; g.strokeStyle = '#000a'; let on = [...e.on]; while (on.length > 1 && g.measureText(on.join('')).width > w * 0.9) on.pop(); on = on.join(''); g.strokeText(on, 0, y + d - de / 2); g.fillText(on, 0, y + d - de / 2); }
  });
};
const carga = (u) => new Promise((si) => { if (!u) return si(null); const i = new Image(); i.onload = () => si(i); i.onerror = () => si(null); i.src = u; });

// --- Cuentas de la cámara. c: a dónde mira (x, z), giro (y), qué tan de arriba (p) y distancia (d).
const por = (a, b) => { const r = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) r[i * 4 + j] = a[j] * b[i * 4] + a[4 + j] * b[i * 4 + 1] + a[8 + j] * b[i * 4 + 2] + a[12 + j] * b[i * 4 + 3]; return r; };
const FOV = Math.tan((40 * PI) / 360);
export const ojo = (c, asp) => {
  const cp = Math.cos(c.p), sp = Math.sin(c.p), sy = Math.sin(c.y), cy = Math.cos(c.y), f = [-sy * cp, -sp, -cy * cp], r = [cy, 0, -sy], u = [-sy * sp, cp, -cy * sp], e = [c.x - f[0] * c.d, -f[1] * c.d, c.z - f[2] * c.d], n = 1, l = 420, D = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return { m: por([1 / (FOV * asp), 0, 0, 0, 0, 1 / FOV, 0, 0, 0, 0, -(l + n) / (l - n), -1, 0, 0, (-2 * l * n) / (l - n), 0], [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -D(r, e), -D(u, e), D(f, e), 1]), e, f, r, u, asp };
};
export const enPantalla = (o, x, y, z) => { const m = o.m, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, w]; };
// Punto del piso que está debajo del dedo.
export const alPiso = (o, nx, ny) => { const d = [0, 1, 2].map((i) => o.f[i] + o.r[i] * nx * FOV * o.asp + o.u[i] * ny * FOV); if (d[1] > -0.02) return null; const t = -o.e[1] / d[1]; return [o.e[0] + d[0] * t, o.e[2] + d[2] * t]; };
// La distancia justa para que quepa todo lo que se pide.
export const cabe = (c, asp, l) => {
  const q = { ...c }, mide = () => { const o = ojo(q, asp), P = l.map(([x, y, z]) => enPantalla(o, x, y, z)), X = P.map((p) => p[0]), Y = P.map((p) => p[1]); return { o, ok: P.every((p) => p[2] > 0), x0: Math.min(...X), x1: Math.max(...X), y0: Math.min(...Y), y1: Math.max(...Y) }; };
  for (let v = 0; v < 4; v++) { let m; for (q.d = 5; q.d < 260; q.d *= 1.03) { m = mide(); if (m.ok && m.x1 - m.x0 < 1.9 && m.y1 - m.y0 < 1.72) break; } const k = alPiso(m.o, (m.x0 + m.x1) / 2, (m.y0 + m.y1) / 2); if (k) { q.x = k[0]; q.z = k[1]; } } return q;
};

const VS = 'attribute vec3 p,n,c;attribute vec2 t;uniform mat4 V,M;varying vec3 C;varying vec2 T;void main(){gl_Position=V*M*vec4(p,1.);float s=length(n)<.1?1.:.6+.42*max(dot(n,normalize(vec3(.45,.8,.55))),0.)+.06*n.y;C=c*s;T=t;}';
const FS = 'precision mediump float;varying vec3 C;varying vec2 T;uniform sampler2D s;uniform float k,a;void main(){vec4 q=texture2D(s,T);float A=mix(1.,q.a,k)*a;if(A<.02)discard;gl_FragColor=vec4(mix(C,q.rgb*C,k)*a,A);}';

// d: { yo, toca, tabs: [{ id, n, ed, cas: [{ n, p, k, g, f, o, on, oi, h }] }], pl: [{ id, n, c, u, fis, ic, tab, pos, jail }] }
// ficha(tab, pos) y persona(id) contestan lo que se lee abajo.
export const mapa = ({ d, ficha, persona, alFin = () => {} }) => {
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, dl = document.createElement('dialog'); dl.id = 'mapa'; dl.setAttribute('aria-label', 'Mapa de los tableros');
  dl.innerHTML = '<div class="mp-v"><canvas tabindex="0" role="img"></canvas><div class="mp-l" aria-hidden="true"></div><div class="mp-t" role="group" aria-label="Tableros"></div><div class="mp-z"><button data-m="mas" aria-label="Acercar">+</button><button data-m="menos" aria-label="Alejar">−</button></div><button class="mp-x" data-m="x" aria-label="Cerrar el mapa"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="mp-b"><div class="mp-p" role="group" aria-label="Jugadores"></div><div class="mp-f" aria-live="polite"></div></div>';
  document.body.append(dl); dl.showModal(); const $ = (q) => dl.querySelector(q), cv = $('canvas'), eti = $('.mp-l'), et = new Map();
  let gl = null, pr, U, TB = [], F = new Map(), sit = [], ls = [], ancho = false, cam = { x: 0, z: 0, y: 0.3, p: 0.92, d: 40 }, va = null, sigue = '', el = { t: 'todo' }, raf = 0, fin = false, inercia = 0, marcas = null, casas = null, PZ = [], rayo = null, giro = null, aire = null, vias = null, anillos = null, enl = [], placas = [], firmaV = '', puerta = null, une = 0, vivo = 0, lat = 0, firma = '', forma = '', o = null, W = 1, H = 1, lej = 80, lista = false, esp = 0;
  const dt = (id) => d.tabs.findIndex((t) => t.id === id), tam = () => tope(cam.d / 15, 0.8, 2.6), firmaT = (t) => JSON.stringify(t.cas?.map((e) => [e.n, e.o, e.on])), firmaC = () => JSON.stringify(d.tabs.map((t) => t.cas?.map((e) => e.h || 0))), firmaF = () => d.tabs.map((t) => t.id + t.ed + (t.cas?.length || 0)).join();
  // --- Lo que se ve
  const malla = (G) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(G.a), gl.STATIC_DRAW); return { b, n: G.a.length / 11 }; };
  const foto = (c, t) => {
    const x = t || gl.createTexture(), e = gl.getExtension('EXT_texture_filter_anisotropic'); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
    for (const [k, v] of [['MIN_FILTER', 'LINEAR_MIPMAP_LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); return x;
  };
  const UNO = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const usa = (m, M = UNO, tx = null, a = 1) => { if (!m?.n) return; gl.bindBuffer(gl.ARRAY_BUFFER, m.b); [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 2, 36]].forEach(([i, n, de]) => gl.vertexAttribPointer(i, n, gl.FLOAT, false, 44, de)); gl.uniformMatrix4fv(U.M, false, M); gl.uniform1f(U.k, tx ? 1 : 0); gl.uniform1f(U.a, a); if (tx) gl.bindTexture(gl.TEXTURE_2D, tx); gl.drawArrays(gl.TRIANGLES, 0, m.n); };
  const UNE = 1500, de = (i, t) => { if (!une || !puerta) return null; const k = tope((t - une) / UNE, 0, 1), f = (1 - k) ** 3, s = sit[i], x = s.x - puerta.cx, z = s.z - puerta.cz, l = Math.hypot(x, z) || 1; return [(x / l) * 13 * f, (i % 2 ? -5 : 5) * f, (z / l) * 13 * f]; }, corre = (d) => { const M = UNO.slice(); if (d) { M[12] = d[0]; M[13] = d[1]; M[14] = d[2]; } return M; };
  const lugar = (p) => { const i = dt(p.tab), s = sit[i], c = d.tabs[i]?.cas; if (!s) return [0, 0, 0]; if (!c) return [s.x, 0, s.z + 3.5]; const l = ls[i][tope(p.pos | 0, 0, c.length - 1)]; return [s.x + l.x + l.ox * 0.2, 0, s.z + l.z + l.oz * 0.2]; };
  // Si hay varios en la misma casilla, se acomodan en rueda.
  const juntos = (p) => { const l = d.pl.filter((q) => q.tab === p.tab && (q.pos === p.pos || !d.tabs[dt(p.tab)]?.cas)), i = l.indexOf(p); if (l.length < 2) return [0, 0]; const r = l.length < 5 ? 0.36 : 0.5, a = (i / l.length) * 2 * PI + 0.6; return [r * Math.cos(a), r * Math.sin(a)]; };
  const carita = async (p) => { const c = document.createElement('canvas'), g = c.getContext('2d'), i = await carga(p.u), aro = (r, col) => { g.fillStyle = col; g.beginPath(); g.arc(80, 80, r, 0, 7); g.fill(); }; c.width = c.height = 160; aro(78, p.id === d.yo ? '#ffd42e' : '#fff'); aro(66, p.c); g.clip(); if (i) { const m = p.fis ? 132 : 92; g.drawImage(i, 80 - m / 2, 80 - m / 2, m, m); } return c; };
  const pieza = (p) => { let f = F.get(p.id); if (!f) { const G = figura(); G.tubo(0, 0, 0, 0.36, 0.3, 0.13, p.c, 20); f = { m: malla(G), p: lugar(p), tx: null, via: null, u: null }; F.set(p.id, f); } if (f.u !== p.u) { f.u = p.u; carita(p).then((c) => { if (!fin && gl && F.get(p.id) === f) { f.tx = foto(c, f.tx); pide(); } }); } return f; };
  const marco = (G, i, k, col, y, g = 0.09) => { const s = sit[i], l = ls[i]?.[k]; if (!l) return; const c = rgb(col), C = Math.cos(l.g), S = Math.sin(l.g), q = (a, b) => [s.x + l.x + a * C - b * S, y, s.z + l.z + a * S + b * C], w = l.w / 2, h = l.d / 2; for (const [a, b, x, z] of [[-w, -h, w, -h + g], [-w, h - g, w, h], [-w, -h, -w + g, h], [w - g, -h, w, h]]) G.cara(q(a, z), q(x, z), q(x, b), q(a, b), c, [0, 0, 0]); };
  const remarca = () => {
    if (!gl || !lista) return; if (marcas) gl.deleteBuffer(marcas.b); const G = figura();
    if (el.t === 'gente') { const p = d.pl.find((q) => q.id === el.id); if (p) { d.tabs.forEach((t, i) => t.cas?.forEach((e, k) => { if (e.oi?.includes(p.id)) marco(G, i, k, p.c, 0.02, 0.07); })); marco(G, dt(p.tab), p.pos, '#ffd42e', 0.03); } }
    if (el.t === 'cas') marco(G, dt(el.id), el.i, '#ffd42e', 0.03, 0.12); marcas = malla(G);
  };
  // Las casas y los hoteles de todos, en cada propiedad. Tres o cuatro casas van en dos filas.
  const ponCasas = () => {
    if (casas) gl.deleteBuffer(casas.b); firma = firmaC(); const G = figura(); d.tabs.forEach((t, i) => t.cas?.forEach((e, k) => { if (!e.h) return; const l = ls[i][k], s = sit[i], hotel = e.h > 4, n = hotel ? 1 : e.h, z = l.d * 0.4, C = Math.cos(l.g), S = Math.sin(l.g); for (let q = 0; q < n; q++) { const f = q >> 1, m = Math.min(2, n - f * 2), a = ((q % 2) - (m - 1) / 2) * 0.37, y = z + f * 0.4; G.casita(s.x + l.x + a * C + y * S, 0.01, s.z + l.z + a * S - y * C, hotel ? 0.46 : 0.31, hotel, -l.g); } })); casas = malla(G);
  };
  const lienzo = (i) => { const t = d.tabs[i], b = (TB[i] ??= { img: {}, cv: null, tx: null, f: '' }); if (!b.cv) { b.cv = document.createElement('canvas'); b.cv.width = b.cv.height = (navigator.deviceMemory || 4) < 4 || d.tabs.length > 4 ? 1024 : 1536; } b.f = firmaT(t); pinta(b.cv, t, b.img); b.tx = foto(b.cv, b.tx); };
  // Los dibujos de las casillas llegan después: primero las señales, y los de cada propiedad cuando ves ese tablero de cerca.
  const dibuja = async (i, deed) => { const t = d.tabs[i], b = TB[i], k = deed ? 'd2' : 'd1'; if (!t?.cas || !b || b[k]) return; b[k] = 1; const u = [...new Set(t.cas.map((e) => (deed ? e.f : senal(e.k))).filter(Boolean))], l = await Promise.all(u.map(carga)); if (fin || !gl || TB[i] !== b) return; l.forEach((x, q) => { if (x) b.img[u[q]] = x; }); lienzo(i); pide(); };
  const arma = () => {
    ancho = W > H * 1.15; forma = firmaF(); sit = sitios(d.tabs.length, ancho); ls = d.tabs.map((t) => (t.cas ? losas(t.cas.length) : [])); for (const m of [...PZ, rayo, vias, anillos]) if (m) gl.deleteBuffer(m.b); dl.classList.add('espacio'); puerta = rayo = vias = anillos = null; firmaV = '';
    PZ = d.tabs.map((t, i) => { const G = figura(); base(G, sit[i].x, sit[i].z, tema(t.ed)[0]); paisaje(G, t.ed, sit[i].x, sit[i].z); tierra(G, sit, i, clase(t.ed)); return malla(G); }); { const G = figura(); puerta = luz(G, sit); rayo = malla(G); giro ??= foto(remolino()); aire ??= foto(halo()); if (!quieto) { une = performance.now() + 120; vivo = une + 9000; } } ponRutas();
    lista = true; d.tabs.forEach((_, i) => { if (!TB[i]) { lienzo(i); dibuja(i); } }); ponCasas(); remarca(); for (const p of d.pl) { const f = pieza(p); f.p = lugar(p); f.via = null; }
  };
  // Las rutas: el portal de cada Salida, el puente al tablero que sigue y su número.
  const VIVO = { 't-mex': '#35e08a', 't-marvel': '#ff5a62', 'm-super': '#4aa8ff', 't-fm': '#27dcc8' }, colorT = (i) => rgb(VIVO[clase(d.tabs[i].ed)] || '#b99bff'), ordenT = () => { const l = (d.ruta || []).map(dt).filter((i) => i >= 0); return l.concat(d.tabs.map((_, i) => i).filter((i) => !l.includes(i))); };
  const ponRutas = () => {
    const f = JSON.stringify([d.ruta, d.fija]); if (!gl || f === firmaV) return; firmaV = f; for (const m of [vias, anillos]) if (m) gl.deleteBuffer(m.b); vias = anillos = null; enl = []; placas.forEach((t) => gl.deleteTexture(t)); placas = []; if (d.tabs.length < 2) return; const o = ordenT(), G = figura(); enl = (d.fija ? enlaces(o, 1) : []).map(([a, b]) => ({ f: enlace(sit, a, b, 1), l: Math.hypot(sit[a].x - sit[b].x, sit[a].z - sit[b].z) })); rutas(G, sit, enlaces(o, d.fija), colorT, d.fija); vias = malla(G); { const Q = figura(); aros(Q, sit, colorT); anillos = malla(Q); }
    if (d.fija) o.forEach((i, n) => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 128; g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = tema(d.tabs[i].ed)[0]; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '800 78px ' + LETRA; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n + 1, 64, 70); placas[i] = foto(c); });
  };
  const dibujaRutas = (t, late, g) => {
    if (!vias || une) return; const lejos = el.t === 'todo' || el.t === 'tab', a = late ? t / 700 : 0.6, C = Math.cos(a) * 0.86, S = Math.sin(a) * 0.86, k = Math.SQRT1_2; gl.depthMask(false); usa(anillos); if (lejos) usa(vias, UNO, null, 0.9);
    sit.forEach((s) => { const [x, y, z] = boca(s); usa(pr.disco, new Float32Array([k * C, S, -k * C, 0, -k * S, C, k * S, 0, 0, 0, 1, 0, x, y, z, 1]), giro, 0.95); }); gl.depthMask(true);
    if (d.fija && lejos) for (const e of enl) { const n = Math.max(3, Math.round(e.l / 3)), fa = late ? (t / 2600) % 1 : 0.5; for (let i = 0; i < n; i++) { const q = (i + fa) / n, p = e.f(q), r = e.f(Math.min(1, q + 0.01)), v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]], m = Math.hypot(...v) || 1, Y = v.map((w) => w / m), h = Math.hypot(Y[0], Y[2]) || 1, X = [-Y[2] / h, 0, Y[0] / h], Z = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]], z = 0.5 + g * 0.42; usa(pr.punta, new Float32Array([X[0] * z, X[1] * z, X[2] * z, 0, Y[0] * z, Y[1] * z, Y[2] * z, 0, Z[0] * z, Z[1] * z, Z[2] * z, 0, p[0], p[1], p[2], 1])); } }
    if (lejos) placas.forEach((tx, i) => { const s = 0.36 * g + 0.16, [x, y, z] = boca(sit[i]); usa(pr.disco, new Float32Array([o.r[0] * s, o.r[1] * s, o.r[2] * s, 0, o.u[0] * s, o.u[1] * s, o.u[2] * s, 0, 0, 0, 1, 0, x, y + 0.95 + s, z, 1]), tx); });
  };
  const prende = () => {
    gl = cv.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'low-power' }); if (!gl) return false; const s = (t, x) => { const q = gl.createShader(t); gl.shaderSource(q, x); gl.compileShader(q); return q; }, n = [0, 0, 0], c = [1, 1, 1], rueda = (r, i, k, y) => [r * Math.cos((i / k) * 2 * PI), y, r * Math.sin((i / k) * 2 * PI)];
    pr = gl.createProgram(); gl.attachShader(pr, s(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, s(gl.FRAGMENT_SHADER, FS)); ['p', 'n', 'c', 't'].forEach((q, i) => gl.bindAttribLocation(pr, i, q)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { gl = null; return false; }
    gl.useProgram(pr); U = Object.fromEntries(['V', 'M', 'k', 'a', 's'].map((q) => [q, gl.getUniformLocation(pr, q)])); for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1i(U.s, 0);
    const A = figura(), Q = figura(), R = figura(), O = figura(); encima(A); for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) Q.pt([x, y, 0], n, c, (x + 1) / 2, (1 - y) / 2); for (let i = 0; i < 28; i++) R.cara(rueda(0.62, i, 28, 0.02), rueda(0.44, i, 28, 0.02), rueda(0.44, i + 1, 28, 0.02), rueda(0.62, i + 1, 28, 0.02), [1, 0.83, 0.18], n); for (let i = 0; i < 20; i++) O.tri([0, 0.012, 0], rueda(0.42, i + 1, 20, 0.012), rueda(0.42, i, 20, 0.012), [0.05, 0.07, 0.15], n);
    pr.cara = malla(A); pr.disco = malla(Q); pr.aro = malla(R); pr.sombra = malla(O); { const P = figura(); P.tubo(0, -0.3, 0, 0.42, 0, 0.85, "#ffffff", 10); pr.punta = malla(P); } return true;
  };
  // --- Cámara
  const todo = () => { const b = bola(sit), l = contorno(sit, 2.7).map(([x, z]) => [x, 0, z]); for (let i = 0; i < 24; i++) { const a = (i / 24) * 2 * PI; l.push([b.x + b.R * Math.cos(a), -b.h, b.z + b.R * Math.sin(a)]); } if (W < H) l.push([b.x, -b.h - b.R * 0.8, b.z]); if (sit.length > 1) l.push([b.x, 7.6, b.z - b.a - 1.2]); return l; }, alto = (i) => [-1, 1].flatMap((a) => [-1, 1].map((b) => [sit[i].x + a * MEDIO, 0, sit[i].z + b * MEDIO])).concat([[sit[i].x, 2.2, sit[i].z - 2]]), caben = (l, y, p) => cabe({ x: 0, z: 0, y, p, d: 20 }, W / H, l), corto = (a) => ((((a + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI;
  const meta = () => {
    if (el.t === 'todo') return caben(todo(), 0.2, 0.7); if (el.t === 'tab') return caben(alto(dt(el.id)), 0, 0.98);
    const p = el.t === 'gente' && d.pl.find((q) => q.id === el.id), i = dt(p ? p.tab : el.id), l = ls[i]?.[p ? p.pos : el.i], s = sit[i]; if (!s) return cam; if (!l) return caben(alto(i), 0, 0.8);
    const f = p && F.get(p.id), x = f?.via ? f.p : [s.x + l.x, 0, s.z + l.z]; return { x: x[0] - l.ox * 0.7, z: x[2] - l.oz * 0.7, y: Math.atan2(l.ox, l.oz), p: 0.84, d: 8.6 };
  };
  const vuela = (ya) => { const m = meta(), a = { ...cam }; inercia = 0; if (quieto || ya) { cam = { ...m }; va = null; } else va = { a, b: { ...m, y: a.y + corto(m.y - a.y) }, t: performance.now(), n: 850 }; pide(); };
  const pide = () => { if (!raf && !fin && gl) raf = requestAnimationFrame(cuadro); };
  const camina = (p, f, t) => {
    const v = f.via; if (!v?.t) return false; const e = Math.max(0, t - v.t), n = v.l.length - 1, k = Math.min(n - 1, Math.floor(e / v.n)), q = Math.min(1, e / v.n - k), A = v.l[k], B = v.l[k + 1], s = q < 0.5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2;
    if (e >= v.n * n) { f.p = v.l.at(-1); f.via = null; if (sigue === p.id) vuela(); return true; } f.p = [A[0] + (B[0] - A[0]) * s, v.h * 4 * q * (1 - q), A[2] + (B[2] - A[2]) * s]; if (sigue === p.id && !va) { cam.x += (f.p[0] - cam.x) * 0.12; cam.z += (f.p[2] - cam.z) * 0.12; } return true;
  };
  const cuadro = (t) => {
    raf = 0; if (fin || !gl || !lista) return; let mas = false; for (const p of d.pl) if (camina(p, F.get(p.id), t)) mas = true;
    if (va) { const k = tope((t - va.t) / va.n, 0, 1), s = suave(k); for (const q of ['x', 'z', 'y', 'p']) cam[q] = va.a[q] + (va.b[q] - va.a[q]) * s; cam.d = va.a.d * (va.b.d / va.a.d) ** s; if (k >= 1) va = null; else mas = true; }
    if (Math.abs(inercia) > 0.0006 && !dedos.size) { cam.y += inercia; inercia *= 0.92; mas = true; }
    o = ojo(cam, W / H); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(U.V, false, o.m); if (une && t - une >= UNE) { une = 0; vivo = t + 9000; } if (une) mas = true;
    // El aire del planeta: un brillo por detrás.
    { const b = bola(sit), s = b.R * 1.3; gl.depthMask(false); usa(pr.disco, new Float32Array([o.r[0] * s, o.r[1] * s, o.r[2] * s, 0, o.u[0] * s, o.u[1] * s, o.u[2] * s, 0, 0, 0, 1, 0, b.x, -b.h, b.z, 1]), aire, une ? tope((t - une) / UNE, 0, 1) : 1); gl.depthMask(true); }
    d.tabs.forEach((_, i) => { const D = de(i, t), M = corre(D); usa(PZ[i], M); const Q = M.slice(); Q[12] += sit[i].x; Q[14] += sit[i].z; usa(pr.cara, Q, TB[i].tx); }); if (!une) { usa(casas); usa(marcas); }
    // La luz late unos segundos y se queda quieta, para no gastar pila.
    const late = puerta && !quieto && t < vivo; if (puerta) { const pul = une ? tope((t - une) / UNE, 0, 1) ** 6 : late ? 0.86 + 0.14 * Math.sin(t / 170) * Math.sin(t / 61) : 0.92, at = tope(0.62 - ((puerta.x - puerta.cx) * -o.f[0] + (puerta.z - puerta.cz) * -o.f[2]) / 22, 0, 1), a = late || une ? t / 900 : 0.6, C = Math.cos(a) * 5.2, S = Math.sin(a) * 5.2, k = 0.46; gl.depthMask(false); usa(rayo, UNO, null, pul); if (at > 0.02 && !puerta.solo) usa(pr.disco, new Float32Array([o.r[0] * C + o.u[0] * S * k, o.r[1] * C + o.u[1] * S * k, o.r[2] * C + o.u[2] * S * k, 0, o.u[0] * C * k - o.r[0] * S, o.u[1] * C * k - o.r[1] * S, o.u[2] * C * k - o.r[2] * S, 0, 0, 0, 1, 0, puerta.x, puerta.y, puerta.z, 1]), giro, at * pul); gl.depthMask(true); } dibujaRutas(t, late, tam());
    const g = tam(), L = d.pl.map((p) => { const f = F.get(p.id), [jx, jz] = f.via ? [0, 0] : juntos(p), D = de(dt(p.tab), t); return { p, f, x: f.p[0] + jx * g + (D?.[0] || 0), y: f.p[1] + (D?.[1] || 0), z: f.p[2] + jz * g + (D?.[2] || 0) }; }), lejos = (q) => q.x * o.f[0] + q.z * o.f[2]; L.sort((a, b) => lejos(b) - lejos(a));
    for (const q of L) { const M = UNO.slice(); M[0] = M[5] = M[10] = g; M[12] = q.x; M[14] = q.z; M[13] = q.y - q.f.p[1] + 0.03; gl.depthMask(false); usa(pr.sombra, M, null, 0.35); gl.depthMask(true); if (q.p.id === d.toca) usa(pr.aro, M); M[13] = q.y; usa(q.f.m, M); }
    for (const q of L) { if (!q.f.tx) continue; const s = 0.46 * g; usa(pr.disco, new Float32Array([o.r[0] * s, o.r[1] * s, o.r[2] * s, 0, o.u[0] * s, o.u[1] * s, o.u[2] * s, 0, 0, 0, 1, 0, q.x, q.y + 0.13 * g + s * 0.95, q.z, 1]), q.f.tx); }
    nombres(L, g); clearTimeout(lat); if (mas) pide(); else if (late) lat = setTimeout(pide, 50);
  };
  // Los nombres van encima de cada ficha y nunca se enciman entre ellos.
  const nombres = (L, g) => {
    const hechos = [], l = L.map((z) => { const [x, y, w] = enPantalla(o, z.x, z.y + 1.08 * g, z.z); return { p: z.p, x: ((x + 1) / 2) * W, y: ((1 - y) / 2) * H, w }; }).sort((a, b) => b.y - a.y);
    for (const q of l) {
      const { p } = q, tx = (p.id === d.yo ? 'Tú' : p.n) + (p.jail ? ' · preso' : ''); let e = et.get(p.id); if (!e) { e = document.createElement('b'); et.set(p.id, e); eti.append(e); } if (e.textContent !== tx) { e.textContent = tx; e.style.setProperty('--c', p.c); e.an = 0; } if (!e.an) { e.an = e.offsetWidth; e.al = e.offsetHeight; }
      e.classList.toggle('toca', p.id === d.toca); const ve = q.w > 0 && q.x > -30 && q.x < W + 30 && q.y > -10 && q.y < H + 30; e.style.visibility = ve ? '' : 'hidden'; if (!ve) continue; let y = q.y - e.al; const x = tope(q.x - e.an / 2, 4, Math.max(4, W - e.an - 4));
      for (let v = 0; v < 12; v++) { const c = hechos.find((h) => x < h.x + h.w && x + e.an > h.x && y < h.y + h.h && y + e.al > h.y); if (!c) break; y = c.y - e.al - 2; } if (y < 2) { y = q.y + 6; for (let v = 0; v < 12; v++) { const c = hechos.find((h) => x < h.x + h.w && x + e.an > h.x && y < h.y + h.h && y + e.al > h.y); if (!c) break; y = c.y + c.h + 2; } } hechos.push({ x, y, w: e.an, h: e.al }); e.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
    }
    for (const [id, e] of et) if (!d.pl.some((p) => p.id === id)) { e.remove(); et.delete(id); }
  };
  // --- Botones y lo de abajo
  const cambia = (e, h) => { if (e.h9 !== h) { const x = e.scrollLeft; e.h9 = h; e.innerHTML = h; e.scrollLeft = x; } }, X = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const panel = () => {
    const f = document.activeElement?.closest?.('#mapa [data-m]')?.dataset, m = f?.m, v = f?.v;
    cambia($('.mp-t'), el.t !== 'todo' ? `<button data-m="todo" aria-label="Ver todo el mapa"><img src="ic/mundos.webp" alt="" draggable="false"></button>` : '');
    cambia($('.mp-p'), d.pl.map((p) => `<button data-m="gente" data-v="${X(p.id)}" aria-pressed="${el.t === 'gente' && el.id === p.id}" style="--c:${p.c}">${p.ic}<span>${p.id === d.yo ? 'Tú' : X(p.n)}</span>${p.id === d.toca ? `<img class="mp-d" src="ic/dados.webp" alt="${p.id === d.yo ? 'Te' : 'Le'} toca" draggable="false">` : ''}</button>`).join(''));
    cambia($('.mp-f'), el.t === 'gente' ? persona(el.id) : el.t === 'cas' ? ficha(el.id, el.i) : `<div class="mp-m">${ordenT().map((i, n, Q) => { const t = d.tabs[i], l = d.pl.filter((p) => p.tab === t.id); return `<button data-m="tab" data-v="${X(t.id)}" aria-pressed="${el.t === 'tab' && el.id === t.id}" style="--c:${tema(t.ed)[0]}" aria-label="${X(t.n)}: ${l.length ? l.map((p) => (p.id === d.yo ? 'tú' : X(p.n))).join(', ') : 'nadie'}${d.fija && Q.length > 1 ? `. Número ${n + 1} de la ruta` : ''}">${t.im}${d.fija && Q.length > 1 ? `<i class="mp-n">${n + 1}</i>${n < Q.length - 1 ? '<svg class="mp-s" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h14M12 5.500 18.500 12 12 18.500"/></svg>' : '<svg class="mp-s re" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 6v7a4 4 0 0 1-4 4H5M10 11.500 4.500 17l5.500 5.500"/></svg>'}` : ''}<span class="mp-g">${l.map((p) => p.ic).join('')}</span></button>`; }).join('')}</div>`);
    cv.setAttribute('aria-label', 'Mapa. ' + d.pl.map((p) => { const t = d.tabs[dt(p.tab)]; return `${p.id === d.yo ? 'Tú' : p.n}: ${[t?.cas?.[p.pos]?.n, t?.n].filter(Boolean).join(', ')}`; }).join('. ')); if (m && !dl.contains(document.activeElement)) ([...dl.querySelectorAll(`[data-m="${m}"]`)].find((b) => b.dataset.v === v) || cv).focus({ preventScroll: true });
  };
  const escoge = (x) => { el = x; sigue = x.t === 'gente' ? x.id : ''; panel(); if (gl && lista) { remarca(); const i = x.t === 'gente' ? dt(d.pl.find((p) => p.id === x.id)?.tab) : x.t === 'todo' ? -1 : dt(x.id); if (i >= 0) dibuja(i, 1); vuela(); } $(x.t === 'gente' ? '[data-m=gente][aria-pressed=true]' : '.mp-t [aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: quieto ? 'auto' : 'smooth' }); };
  const zoom = (k) => { va = null; sigue = ''; cam.d = tope(cam.d * k, 4.5, lej); pide(); };
  dl.addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (!b) return; const { m, v } = b.dataset; if (m === 'x') cierra(); else if (m === 'mas') zoom(0.75); else if (m === 'menos') zoom(1.33); else escoge(m === 'todo' ? { t: 'todo' } : { t: m, id: v }); });
  // --- Dedos: uno gira, dos acercan y mueven, un toque escoge
  const dedos = new Map(), pun = (e) => ({ x: e.offsetX, y: e.offsetY }), medio = () => { const [a, b] = [...dedos.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 }; }, piso = (p) => alPiso(o, (p.x / W) * 2 - 1, 1 - (p.y / H) * 2); let pas = null, mov = 0, t0 = 0;
  cv.addEventListener('pointerdown', (e) => { try { cv.setPointerCapture(e.pointerId); } catch {} dedos.set(e.pointerId, pun(e)); va = null; inercia = 0; vivo = Math.max(vivo, performance.now() + 5000); if (dedos.size === 1) { mov = 0; t0 = performance.now(); } if (dedos.size === 2) { pas = medio(); mov = 99; } });
  cv.addEventListener('pointermove', (e) => {
    const a = dedos.get(e.pointerId); if (!a || !gl || !o) return; const b = pun(e); dedos.set(e.pointerId, b);
    if (dedos.size === 1) { const x = b.x - a.x, y = b.y - a.y; mov += Math.hypot(x, y); if (mov < 7) return; sigue = ''; cam.y -= x * 0.0062; cam.p = tope(cam.p + y * 0.005, 0.28, 1.5); inercia = quieto ? 0 : -x * 0.0062; }
    else if (dedos.size === 2) { const m = medio(), A = piso(pas), B = piso(m); if (A && B) { cam.x = tope(cam.x + A[0] - B[0], -26, 26); cam.z = tope(cam.z + A[1] - B[1], -26, 26); } cam.d = tope((cam.d * pas.d) / m.d, 4.5, lej); pas = m; sigue = ''; o = ojo(cam, W / H); } pide();
  });
  for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, (e) => { if (!dedos.delete(e.pointerId)) return; if (k === 'pointerup' && !dedos.size && mov < 9 && performance.now() - t0 < 500) toque(pun(e)); else pide(); });
  const toque = ({ x, y }) => {
    if (!o) return; const g = tam(); let m = null, md = 30; for (const p of d.pl) { const f = F.get(p.id), [jx, jz] = juntos(p), q = enPantalla(o, f.p[0] + jx * g, f.p[1] + 0.6 * g, f.p[2] + jz * g), r = Math.hypot(((q[0] + 1) / 2) * W - x, ((1 - q[1]) / 2) * H - y); if (q[2] > 0 && r < md) { md = r; m = p; } } if (m) return escoge({ t: 'gente', id: m.id });
    const k = piso({ x, y }); if (!k) return; for (const [i, s] of sit.entries()) { const a = k[0] - s.x, b = k[1] - s.z; if (Math.abs(a) > MEDIO || Math.abs(b) > MEDIO) continue; let n = ls[i].findIndex((l) => { const c = Math.abs(Math.cos(l.g)) > 0.5; return Math.abs(a - l.x) <= (c ? l.w : l.d) / 2 && Math.abs(b - l.z) <= (c ? l.d : l.w) / 2; }); if (n < 0) n = ls[i].findIndex((l, q) => { const h = d.tabs[i].cas?.[q]?.h, f = -((a - l.x) * l.ox + (b - l.z) * l.oz); return h && Math.abs((a - l.x) * l.oz - (b - l.z) * l.ox) <= l.w / 2 && f > 0 && f <= l.d / 2 + (h === 3 || h === 4 ? 0.8 : 0.5); }); return escoge(n < 0 ? { t: 'tab', id: d.tabs[i].id } : { t: 'cas', id: d.tabs[i].id, i: n }); }
  };
  cv.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(tope(e.deltaY, -120, 120) * 0.002)); }, { passive: false });
  cv.addEventListener('keydown', (e) => { const k = { ArrowLeft: ['y', -0.15], ArrowRight: ['y', 0.15], ArrowUp: ['p', 0.1], ArrowDown: ['p', -0.1] }[e.key]; if (k) { e.preventDefault(); va = null; sigue = ''; cam[k[0]] = k[0] === 'p' ? tope(cam.p + k[1], 0.28, 1.5) : cam.y + k[1]; pide(); } else if (e.key === '+' || e.key === '=') zoom(0.8); else if (e.key === '-') zoom(1.25); });
  // Si el celular se queda sin memoria para el 3D, queda la lista de personas.
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (fin) return; gl = null; lista = false; dl.classList.add('sin'); panel(); });
  cv.addEventListener('webglcontextrestored', () => { if (fin) return; marcas = casas = rayo = giro = aire = puerta = vias = anillos = null; placas = []; firmaV = ""; PZ = []; TB = []; F = new Map(); if (prende()) { dl.classList.remove('sin'); arma(); escoge(el); } panel(); });
  // --- Datos nuevos: las fichas caminan casilla por casilla. Si hay otra ventana encima (los dados), esperan a que se cierre para que se vea.
  const arranca = () => { clearTimeout(esp); if (fin) return; if (document.querySelector('dialog[open]:not(#mapa)')) return void (esp = setTimeout(arranca, 250)); for (const f of F.values()) if (f.via && !f.via.t) f.via.t = performance.now(); pide(); };
  const pon = (n) => {
    if (fin || !n) return; const v = d; d = n; if ((el.t === 'gente' && !d.pl.some((p) => p.id === el.id)) || (['tab', 'cas'].includes(el.t) && dt(el.id) < 0)) { el = { t: 'todo' }; sigue = ''; } if (!gl || !lista) return panel();
    if (forma !== firmaF()) { TB.forEach((b) => gl.deleteTexture(b.tx)); TB = []; el = { t: 'todo' }; sigue = ''; arma(); mideLej(); panel(); return vuela(); }
    panel(); ponRutas(); d.tabs.forEach((t, i) => { if (TB[i].f !== firmaT(t)) lienzo(i); }); if (firmaC() !== firma) ponCasas(); remarca();
    for (const p of d.pl) {
      const a = v.pl.find((q) => q.id === p.id), f = pieza(p); if (!a || (a.tab === p.tab && a.pos === p.pos)) continue; const L = d.tabs[dt(p.tab)]?.cas?.length, otro = a.tab !== p.tab, l = otro || !L ? [lugar(p)] : camino(a.pos, p.pos, L).map((q) => lugar({ ...p, pos: q })); if (!l.length) continue;
      if (quieto || document.hidden) { f.p = l.at(-1); f.via = null; if (sigue === p.id) vuela(); continue; } const an = f.via && !f.via.t ? f.via.l : [[f.p[0], 0, f.p[2]]], un = an.length + l.length < 3; f.via = { l: [...an, ...l], t: 0, n: otro || un ? 1000 : 230, h: otro ? 4 : un ? 1.2 : 0.55 };
    }
    for (const [id, f] of F) if (!d.pl.some((p) => p.id === id)) { gl.deleteBuffer(f.m.b); gl.deleteTexture(f.tx); F.delete(id); } arranca(); pide();
  };
  const cierra = () => { if (fin) return; fin = true; clearTimeout(esp); clearTimeout(lat); cancelAnimationFrame(raf); ro.disconnect(); gl?.getExtension('WEBGL_lose_context')?.loseContext(); gl = null; if (dl.open) dl.close(); alFin(); dl.remove(); };
  dl.addEventListener('close', cierra);
  const mideLej = () => { lej = cabe({ x: 0, z: 0, y: 0.2, p: 0.7, d: 20 }, W / H, todo()).d * 1.3; };
  let entro = false; const mide = () => {
    const r = $('.mp-v').getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, (navigator.hardwareConcurrency || 4) < 5 ? 1.5 : 2); if (!r.width || !r.height || fin) return; W = r.width; H = r.height; cv.width = Math.round(W * q); cv.height = Math.round(H * q); if (!gl) return; if (!lista || W > H * 1.15 !== ancho) arma(); mideLej(); vuela(1);
    if (!entro && !quieto) { const m = cam; cam = { ...m, d: m.d * 1.45, y: m.y - 0.9, p: 0.6 }; va = { a: { ...cam }, b: m, t: performance.now() + 60, n: 1300 }; } entro = true; pide();
  };
  const ro = new ResizeObserver(mide); if (!prende()) dl.classList.add('sin'); panel(); ro.observe($('.mp-v')); $('.mp-x').focus({ preventScroll: true });
  return { pon, cierra, escoge, estado: () => ({ cam: { ...cam }, el, gl: !!gl, lista, quieto: !raf, fichas: Object.fromEntries([...F].map(([k, f]) => [k, f.p])), en: (x, y, z) => { const q = enPantalla(o, x, y, z); return [((q[0] + 1) / 2) * W, ((1 - q[1]) / 2) * H]; }, sit, ls }) };
};
