// Lector de códigos QR (versiones 1 a 10) sin dependencias. Corre en navegador y en Node.
// leeQr({ data, width, height }, { ms }) → texto o null. Nunca lanza.

// ---------- Tablas ----------
const TOTAL = [0, 26, 44, 70, 100, 134, 172, 196, 242, 292, 346];
// Por nivel (L, M, Q, H): bytes de corrección por bloque y número de bloques
const EC = {
  L: [[0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18], [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4]],
  M: [[0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5]],
  Q: [[0, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24], [0, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8]],
  H: [[0, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28], [0, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8]],
};
const ALIN = [0, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
const ALFA = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
const MASC = [(y, x) => (y + x) % 2, (y) => y % 2, (y, x) => x % 3, (y, x) => (y + x) % 3, (y, x) => ((y >> 1) + Math.floor(x / 3)) % 2, (y, x) => ((y * x) % 2) + ((y * x) % 3), (y, x) => (((y * x) % 2) + ((y * x) % 3)) % 2, (y, x) => (((y + x) % 2) + ((y * x) % 3)) % 2];
const bch = (v, gen, n) => { let r = v << n; const g = 31 - Math.clz32(gen); for (let i = 31 - Math.clz32(r || 1); i >= g; i--) if ((r >> i) & 1) r ^= gen << (i - g); return (v << n) | r; };
const FORMATOS = Array.from({ length: 32 }, (_, i) => bch(i, 0x537, 10) ^ 0x5412);
const VERS = [7, 8, 9, 10].map((v) => bch(v, 0x1f25, 12));
const pop = (v) => { let n = 0; while (v) { v &= v - 1; n++; } return n; };

// ---------- Reed-Solomon ----------
const EX = new Uint8Array(512), LG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++) { EX[i] = EX[i + 255] = x; LG[x] = i; x <<= 1; if (x > 255) x ^= 285; }
const mul = (a, b) => (a && b ? EX[LG[a] + LG[b]] : 0), inv = (a) => EX[255 - LG[a]];
const sindromes = (b, ne) => { const s = new Uint8Array(ne); let mal = false; for (let i = 0; i < ne; i++) { let v = 0; for (const c of b) v = mul(v, EX[i]) ^ c; s[i] = v; if (v) mal = true; } return mal ? s : null; };
// Corrige en su lugar; devuelve el número de errores o -1
const corrige = (b, ne, tope) => {
  const s = sindromes(b, ne); if (!s) return 0;
  let C = [1], B = [1], L = 0, m = 1, bb = 1; // Berlekamp-Massey
  for (let n = 0; n < ne; n++) {
    let d = s[n]; for (let i = 1; i <= L; i++) d ^= mul(C[i] || 0, s[n - i]);
    if (!d) { m++; continue; }
    const f = mul(d, inv(bb)), N = C.slice(); while (N.length < B.length + m) N.push(0);
    B.forEach((v, i) => { N[i + m] ^= mul(f, v); });
    if (2 * L <= n) { B = C; L = n + 1 - L; bb = d; m = 1; } else m++;
    C = N;
  }
  if (L > tope) return -1;
  const om = Array(L).fill(0); for (let i = 0; i < L; i++) for (let j = 0; j <= i; j++) om[i] ^= mul(s[i - j], C[j] || 0);
  let hechos = 0;
  for (let k = 0; k < b.length; k++) { // Chien y Forney
    const xi = (255 - k) % 255; let v = 0, dv = 0;
    for (let i = 0; i <= L; i++) { const t = mul(C[i] || 0, EX[(xi * i) % 255]); v ^= t; if (i & 1) dv ^= t; }
    if (v) continue;
    if (!dv) return -1;
    let o = 0; for (let i = 0; i < L; i++) o ^= mul(om[i], EX[(xi * i) % 255]);
    b[b.length - 1 - k] ^= mul(o, inv(dv)); hechos++;
  }
  return hechos === L && !sindromes(b, ne) ? L : -1;
};

// ---------- De la matriz de módulos al texto ----------
const reservas = [];
const reserva = (ver) => {
  if (reservas[ver]) return reservas[ver];
  const N = ver * 4 + 17, r = new Uint8Array(N * N), caja = (y, x, h, w) => { for (let i = y; i < y + h; i++) r.fill(1, i * N + x, i * N + x + w); };
  caja(0, 0, 9, 9); caja(0, N - 8, 9, 8); caja(N - 8, 0, 8, 9); caja(6, 0, 1, N); caja(0, 6, N, 1);
  const A = ALIN[ver], u = A.length - 1;
  A.forEach((y, i) => A.forEach((x, j) => { if (!((i === 0 && (j === 0 || j === u)) || (i === u && j === 0))) caja(y - 2, x - 2, 5, 5); }));
  if (ver > 6) { caja(0, N - 11, 6, 3); caja(N - 11, 0, 3, 6); }
  return (reservas[ver] = r);
};
const texto = (d, ver) => {
  let p = 0; const fin = d.length * 8, out = [];
  const lee = (n) => { let v = 0; for (; n > 0; n--, p++) v = v * 2 + ((d[p >> 3] >> (7 - (p & 7))) & 1); return v; };
  const alfa = (v) => out.push(ALFA.charCodeAt(v));
  while (fin - p >= 4) {
    const modo = lee(4); if (!modo) break;
    if (modo === 7) { if (fin - p < 8) return null; const a = lee(8); if (a >= 128) lee(a < 192 ? 8 : 16); continue; } // ECI
    if (modo === 5) continue;
    if (modo === 9) { lee(8); continue; }
    const bitsN = modo === 4 ? (ver < 10 ? 8 : 16) : modo === 2 ? (ver < 10 ? 9 : 11) : modo === 1 ? (ver < 10 ? 10 : 12) : 0;
    if (!bitsN || fin - p < bitsN) return null; // kanji y códigos partidos: no
    let n = lee(bitsN);
    if (modo === 4) { if (fin - p < n * 8) return null; while (n--) out.push(lee(8)); }
    else if (modo === 2) {
      if (fin - p < (n >> 1) * 11 + (n & 1) * 6) return null;
      for (; n > 1; n -= 2) { const v = lee(11); if (v >= 2025) return null; alfa(Math.floor(v / 45)); alfa(v % 45); }
      if (n) { const v = lee(6); if (v > 44) return null; alfa(v); }
    } else {
      if (fin - p < Math.floor(n / 3) * 10 + [0, 4, 7][n % 3]) return null;
      while (n > 0) { const k = Math.min(3, n), v = lee([0, 4, 7, 10][k]); if (v >= 10 ** k) return null; for (const c of String(v).padStart(k, '0')) out.push(c.charCodeAt(0)); n -= k; }
    }
  }
  if (!out.length) return null;
  const b = Uint8Array.from(out);
  try { return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(b); } catch { return new TextDecoder('latin1').decode(b); }
};
// Las dos copias del formato: distancia mínima a uno de los 32 válidos
const formato = (m, N) => {
  let a = 0, b = 0;
  for (let i = 0; i < 15; i++) {
    a = a * 2 + (i < 6 ? m[8 * N + i] : i === 6 ? m[8 * N + 7] : i === 7 ? m[8 * N + 8] : i === 8 ? m[7 * N + 8] : m[(14 - i) * N + 8]);
    b = b * 2 + (i < 7 ? m[(N - 1 - i) * N + 8] : m[8 * N + N - 15 + i]);
  }
  return FORMATOS.map((f, i) => { const x = pop(f ^ a), y = pop(f ^ b); return { i, d: Math.min(x, y), s: x + y }; }).sort((p, q) => p.d - q.d || p.s - q.s);
};
const descifra = (m, N) => {
  const ver = (N - 17) / 4, res = reserva(ver), F = formato(m, N);
  for (const f of F.slice(0, 2)) {
    if (f.d > 3) break;
    const niv = 'MLHQ'[f.i >> 3], masc = MASC[f.i & 7], ne = EC[niv][0][ver], nb = EC[niv][1][ver], total = TOTAL[ver];
    const cw = new Uint8Array(total); let k = 0, sube = true;
    for (let x = N - 1; x > 0; x -= 2) {
      if (x === 6) x--;
      for (let s = 0; s < N; s++) { const y = sube ? N - 1 - s : s; for (let c = x; c >= x - 1; c--) if (!res[y * N + c]) { if (k < total * 8 && (m[y * N + c] ^ (masc(y, c) === 0 ? 1 : 0))) cw[k >> 3] |= 128 >> (k & 7); k++; } }
      sube = !sube;
    }
    const cortos = nb - (total % nb), dc = Math.floor(total / nb) - ne, bl = Array.from({ length: nb }, (_, i) => new Uint8Array(dc + (i >= cortos ? 1 : 0) + ne));
    let q = 0;
    for (let i = 0; i <= dc; i++) for (let j = 0; j < nb; j++) if (i < bl[j].length - ne) bl[j][i] = cw[q++];
    for (let i = 0; i < ne; i++) for (let j = 0; j < nb; j++) bl[j][bl[j].length - ne + i] = cw[q++];
    // En versiones chicas la norma reserva bytes para detectar lecturas falsas
    const p = ver === 1 ? { L: 3, M: 2, Q: 1, H: 1 }[niv] : ver === 2 && niv === 'L' ? 2 : ver === 3 && niv === 'L' ? 1 : 0;
    if (bl.some((b) => corrige(b, ne, (ne - p) >> 1) < 0)) continue;
    const d = []; for (const b of bl) for (let i = 0; i < b.length - ne; i++) d.push(b[i]);
    const t = texto(d, ver); if (t !== null) return { t, d: f.d };
  }
  return { t: null, d: F[0].d };
};

// ---------- Imagen ----------
// Gris reducido k veces (promedio de cada cuadro)
const aGris = ({ data, width, height }, k) => {
  const w = Math.floor(width / k), h = Math.floor(height / k), g = new Uint8Array(w * h);
  if (k === 1) { for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (data[j] * 77 + data[j + 1] * 151 + data[j + 2] * 28) >> 8; return { g, w, h }; }
  const s = new Uint32Array(w), div = 256 * k * k;
  for (let y = 0; y < h; y++) {
    s.fill(0);
    for (let q = 0; q < k; q++) for (let x = 0, j = (y * k + q) * width * 4; x < w; x++) for (let e = 0; e < k; e++, j += 4) s[x] += data[j] * 77 + data[j + 1] * 151 + data[j + 2] * 28;
    for (let x = 0; x < w; x++) g[y * w + x] = s[x] / div;
  }
  return { g, w, h };
};
const mitad = ({ g, w, h }) => { const W = w >> 1, H = h >> 1, o = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0, i = y * 2 * w; x < W; x++, i += 2) o[y * W + x] = (g[i] + g[i + 1] + g[i + w] + g[i + w + 1] + 2) >> 2; return { g: o, w: W, h: H }; };
// Umbral local: media de bloques de b píxeles en un vecindario de 5x5, interpolada
const umbral = ({ g, w, h }, lado) => {
  const b = Math.max(3, Math.round(lado / 5)), bw = Math.ceil(w / b), bh = Math.ceil(h / b), S = new Float64Array((bw + 1) * (bh + 1)), C = new Float64Array((bw + 1) * (bh + 1)), W = bw + 1;
  for (let y = 0; y < bh; y++) {
    const y1 = Math.min(h, (y + 1) * b); let fs = 0, fc = 0;
    for (let x = 0; x < bw; x++) {
      const x0 = x * b, x1 = Math.min(w, x0 + b); let s = 0; for (let j = y * b; j < y1; j++) for (let i = j * w + x0, e = j * w + x1; i < e; i++) s += g[i];
      fs += s; fc += (x1 - x0) * (y1 - y * b); S[(y + 1) * W + x + 1] = S[y * W + x + 1] + fs; C[(y + 1) * W + x + 1] = C[y * W + x + 1] + fc;
    }
  }
  const M = new Float32Array(bw * bh), caja = (Q, x0, y0, x1, y1) => Q[y1 * W + x1] - Q[y0 * W + x1] - Q[y1 * W + x0] + Q[y0 * W + x0];
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const c = [Math.max(0, x - 2), Math.max(0, y - 2), Math.min(bw, x + 3), Math.min(bh, y + 3)], m = caja(S, ...c) / caja(C, ...c); M[y * bw + x] = m - Math.max(3, m * 0.04); }
  const T = new Uint8Array(w * h), fila = new Float32Array(bw);
  for (let y = 0; y < h; y++) {
    const fy = Math.max(0, Math.min(bh - 1, (y + 0.5) / b - 0.5)), y0 = Math.min(bh - 1, fy | 0), y1 = Math.min(bh - 1, y0 + 1), ty = fy - y0;
    for (let x = 0; x < bw; x++) fila[x] = M[y0 * bw + x] * (1 - ty) + M[y1 * bw + x] * ty;
    for (let x = 0, i = y * w; x < w; x++, i++) { const fx = Math.max(0, Math.min(bw - 1, (x + 0.5) / b - 0.5)), x0 = fx | 0, a = fila[x0]; T[i] = a + (fila[x0 + 1 < bw ? x0 + 1 : x0] - a) * (fx - x0); }
  }
  return T;
};
const bil = (I, x, y) => {
  const { g, w, h } = I; x -= 0.5; y -= 0.5; if (!(x > 0)) x = 0; else if (x > w - 1.001) x = w - 1.001; if (!(y > 0)) y = 0; else if (y > h - 1.001) y = h - 1.001;
  const a = x | 0, b = y | 0, u = x - a, v = y - b, i = b * w + a, p = g[i] + (g[i + 1] - g[i]) * u, q = g[i + w] + (g[i + w + 1] - g[i + w]) * u; return p + (q - p) * v;
};
// Gris menos umbral: negativo es oscuro
const dif = (I, x, y) => { const X = x < 0 ? 0 : x >= I.w ? I.w - 1 : x | 0, Y = y < 0 ? 0 : y >= I.h ? I.h - 1 : y | 0; return bil(I, x, y) - I.T[Y * I.w + X]; };

// ---------- Esquinas 1:1:3:1:1 ----------
const cinco = (a, b, c, d, e) => { const t = a + b + c + d + e; if (t < 7) return 0; const m = t / 7, o = m * 0.5 + 0.6; return Math.abs(a - m) < o && Math.abs(b - m) < o && Math.abs(d - m) < o && Math.abs(e - m) < o && Math.abs(c - 3 * m) < m + 0.6 ? m : 0; };
// Recorre desde (x, y) en ambos sentidos; devuelve los cinco tramos
const cruza = ({ g, T, w, h }, x, y, dx, dy, m) => {
  const r = [0, 0, 0, 0, 0], tope = m * 4 + 3; r.antes = -1; // antes: píxeles previos a (x, y)
  if (g[y * w + x] >= T[y * w + x]) return null;
  for (const s of [-1, 1]) {
    let X = s < 0 ? x : x + dx, Y = s < 0 ? y : y + dy, k = 2;
    for (;;) {
      if (X < 0 || Y < 0 || X >= w || Y >= h) { if (k === 2 + 2 * s) break; return null; }
      const i = Y * w + X, osc = g[i] < T[i];
      if (osc !== (k % 2 === 0)) { if (k === 2 + 2 * s) break; k += s; }
      if (++r[k] > tope) return null; if (s < 0) r.antes++;
      X += dx * s; Y += dy * s;
    }
  }
  return r;
};
const esquinas = (I) => {
  const { g, T, w, h } = I, L = [], cam = new Int32Array(w + 2), paso = h > 700 ? 2 : 1;
  for (let y = paso - 1; y < h; y += paso) {
    let n = 0, ant = false; const o = y * w;
    for (let x = 0; x < w; x++) { const d = g[o + x] < T[o + x]; if (d !== ant) { cam[n++] = x; ant = d; } }
    if (ant) cam[n++] = w;
    for (let i = 0; i + 5 < n; i += 2) {
      const m = cinco(cam[i + 1] - cam[i], cam[i + 2] - cam[i + 1], cam[i + 3] - cam[i + 2], cam[i + 4] - cam[i + 3], cam[i + 5] - cam[i + 4]); if (!m) continue;
      let cx = (cam[i] + cam[i + 5]) / 2, x = cx | 0, ya = false;
      for (const e of L) if (Math.abs(e.x - cx) < 1.5 * m && Math.abs(e.y - y) < 2 * m && e.mh < m * 1.6 && m < e.mh * 1.6) { e.n++; ya = true; break; }
      if (ya) continue;
      const v = cruza(I, x, y, 0, 1, m * 1.8); if (!v) continue;
      const mv = cinco(...v); if (!mv || mv > m * 2.2 || m > mv * 2.2) continue;
      const cy = y - v.antes + (v[0] + v[1] + v[2] + v[3] + v[4]) / 2, Y = Math.min(h - 1, cy | 0);
      const z = cruza(I, x, Y, 1, 0, m * 1.8); if (!z) continue;
      const mh = cinco(...z); if (!mh) continue;
      cx = x - z.antes + (z[0] + z[1] + z[2] + z[3] + z[4]) / 2;
      const t = 7 * Math.max(mh, mv), X = Math.min(w - 1, cx | 0);
      if ([1, -1].some((s) => { const q = cruza(I, X, Y, 1, s, t / 3); if (!q) return true; const k = q[0] + q[1] + q[2] + q[3] + q[4]; return k < t * 0.35 || k > t * 1.5 || q[2] < k * 0.22; })) continue;
      if (L.some((e) => Math.hypot(e.x - cx, e.y - cy) < 2 * mh)) continue;
      L.push({ x: cx, y: cy, mh, mv, n: 1 }); if (L.length > 400) return L;
    }
  }
  return L;
};

// ---------- Homografía ----------
// Cada borde visto en la imagen cae sobre una línea x=k o y=k de la cuadrícula: una ecuación lineal
const resuelve = (P, cen, prev) => {
  const A = Array.from({ length: 8 }, () => new Float64Array(9)), f = new Float64Array(9), { x: cx, y: cy, s } = cen;
  for (let i = 0; i < P.length; i += 5) {
    const x = (P[i + 2] - cx) / s, y = (P[i + 3] - cy) / s, k = P[i + 1], o = P[i] ? 3 : 0; let w = P[i + 4];
    if (prev) { const d = prev[6] * x + prev[7] * y + 1; if (d > 0.2) w /= d; }
    f.fill(0); f[o] = x * w; f[o + 1] = y * w; f[o + 2] = w; f[6] = -k * x * w; f[7] = -k * y * w; f[8] = k * w;
    for (let a = 0; a < 8; a++) if (f[a]) for (let b = 0; b < 9; b++) A[a][b] += f[a] * f[b];
  }
  for (let c = 0; c < 8; c++) {
    let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    if (Math.abs(A[p][c]) < 1e-9) return null; [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < 8; r++) if (r !== c) { const q = A[r][c] / A[c][c]; if (q) for (let k = c; k < 9; k++) A[r][k] -= q * A[c][k]; }
  }
  const z = A.map((r, i) => r[8] / r[i]), [a, b, c, d, e, q, u, v] = z;
  // Inversa: de módulos a imagen
  const m = [e - q * v, c * v - b, b * q - c * e, q * u - d, a - c * u, c * d - a * q, d * v - e * u, b * u - a * v, a * e - b * d];
  const H = [m[0] * s + cx * m[6], m[1] * s + cx * m[7], m[2] * s + cx * m[8], m[3] * s + cy * m[6], m[4] * s + cy * m[7], m[5] * s + cy * m[8], m[6], m[7], m[8]];
  return H.every(Number.isFinite) ? { z, H } : null;
};
// De módulos a imagen; H.p, si existe, es la corrección por hoja doblada
const va = (H, X, Y) => { if (H.p) { const { p, q, N } = H, u = X / N - 0.5, v = Y / N - 0.5, a = u * u, b = u * v, c = v * v; X += p[0] + p[1] * u + p[2] * v + p[3] * a + p[4] * b + p[5] * c; Y += q[0] + q[1] * u + q[2] * v + q[3] * a + q[4] * b + q[5] * c; } const d = H[6] * X + H[7] * Y + H[8]; return [(H[0] * X + H[1] * Y + H[2]) / d, (H[3] * X + H[4] * Y + H[5]) / d]; };
// Rayos desde el centro de una esquina: bordes a 1.5, 2.5 y 3.5 módulos
const bordes = (I, c, a, b) => {
  const R = []; let buenos = 0; const mide = [0, 0], cuantos = [0, 0];
  for (let l = 0; l < 4; l++) for (let j = -2; j <= 2; j++) {
    const s = l & 1 ? -3.5 : 3.5, t = j * 1.15, ej = l >> 1, dx = ej ? t * a[0] + s * b[0] : s * a[0] + t * b[0], dy = ej ? t * a[1] + s * b[1] : s * a[1] + t * b[1];
    const n = Math.max(8, Math.ceil(Math.hypot(dx, dy) * 2.4)), e = []; let ant = dif(I, c.x, c.y); if (ant >= 0) return null;
    for (let i = 1; i <= n && e.length < 3; i++) { const q = (i / n) * 1.8, v = dif(I, c.x + dx * q, c.y + dy * q); if ((v < 0) !== (ant < 0)) e.push(q - (1.8 / n) * (v / (v - ant))); ant = v; }
    if (e.length < 3 || e[2] < 0.55 || e[0] < e[2] * 0.22 || e[0] > e[2] * 0.62 || e[1] < e[2] * 0.52 || e[1] > e[2] * 0.9) continue;
    buenos++; mide[ej] += e[2]; cuantos[ej]++;
    e.forEach((q, i) => R.push(ej, Math.sign(s) * (i + 1.5), c.x + dx * q, c.y + dy * q));
  }
  return buenos < 11 || !cuantos[0] || !cuantos[1] ? null : { R, buenos, ma: (mide[0] / cuantos[0]) * Math.hypot(...a), mb: (mide[1] / cuantos[1]) * Math.hypot(...b) };
};
const junta = (E, N, w = 1) => { const P = []; E.forEach((e, i) => { const o = [i === 1 ? N - 3.5 : 3.5, i === 2 ? N - 3.5 : 3.5]; for (let j = 0; j < e.R.length; j += 4) P.push(e.R[j], e.R[j + 1] + o[e.R[j]], e.R[j + 2], e.R[j + 3], w); }); return P; };
const ritmo = (I, H, N) => { let a = 0, b = 0; for (let i = 8; i < N - 8; i++) { const o = i % 2 === 0; if (dif(I, ...va(H, i + 0.5, 6.5)) < 0 === o) a++; if (dif(I, ...va(H, 6.5, i + 0.5)) < 0 === o) b++; } return [a / (N - 16), b / (N - 16)]; };
// Agrega los bordes de datos que caen cerca de la cuadrícula, dentro de la zona de confianza
const cuadricula = (I, H, N, zona, tol, P) => {
  const paso = N > 40 ? 0.34 : 0.25;
  for (let ej = 0; ej < 2; ej++) for (let r = 0; r < N; r++) {
    let ant = 0;
    for (let q = -0.5; q <= N + 0.5; q += paso) {
      if (!zona(q, r)) { ant = 0; continue; }
      const p = ej ? va(H, r + 0.5, q) : va(H, q, r + 0.5), v = dif(I, p[0], p[1]);
      if (ant && (v < 0) !== (ant < 0)) { const c = q - paso * (v / (v - ant)), k = Math.round(c); if (Math.abs(c - k) < tol) { const z = ej ? va(H, r + 0.5, c) : va(H, c, r + 0.5); P.push(ej, k, z[0], z[1], 1); } }
      ant = v || 1e-6;
    }
  }
  return P;
};
const alineacion = (I, H, N) => {
  let mejor = null; const c = N - 6.5;
  for (let v = -4; v <= 4; v += 0.5) for (let u = -4; u <= 4; u += 0.5) {
    let s = 0;
    for (let i = -2; i <= 2 && s > -4; i++) for (let j = -2; j <= 2; j++) { const o = Math.max(Math.abs(i), Math.abs(j)) !== 1; if (dif(I, ...va(H, c + u + j, c + v + i)) < 0 !== o) s--; }
    const p = s - 0.25 * Math.hypot(u, v); if (s > -4 && (!mejor || p > mejor.p)) mejor = { p, x: va(H, c + u, c + v) };
  }
  return mejor;
};

// Curva de segundo grado para cada eje a partir de los mismos bordes
const curva = (P, S, cen, N) => {
  const A = [0, 1].map(() => Array.from({ length: 6 }, (_, i) => { const f = new Float64Array(7); f[i] = i < 3 ? 0.01 : 0.05; return f; })), f = [1, 0, 0, 0, 0, 0, 0], z = S.z;
  for (let i = 0; i < P.length; i += 5) {
    const ej = P[i], k = P[i + 1], x = (P[i + 2] - cen.x) / cen.s, y = (P[i + 3] - cen.y) / cen.s, d = z[6] * x + z[7] * y + 1, X = (z[0] * x + z[1] * y + z[2]) / d, Y = (z[3] * x + z[4] * y + z[5]) / d;
    const u = (ej ? X : k) / N - 0.5, v = (ej ? k : Y) / N - 0.5; f[1] = u; f[2] = v; f[3] = u * u; f[4] = u * v; f[5] = v * v; f[6] = (ej ? Y : X) - k;
    for (let a = 0; a < 6; a++) for (let b = 0; b < 7; b++) A[ej][a][b] += P[i + 4] * f[a] * f[b];
  }
  const [p, q] = A.map((M) => { for (let c = 0; c < 6; c++) for (let r = 0; r < 6; r++) if (r !== c) { const g = M[r][c] / M[c][c]; for (let k = c; k < 7; k++) M[r][k] -= g * M[c][k]; } return M.map((r, i) => r[6] / r[i]); });
  const H = S.H.slice(); H.p = p; H.q = q; H.N = N; return H;
};

// Matriz en grises por módulo, con margen de uno
const muestrea = (I, H, N) => { const W = N + 2, V = new Float32Array(W * W); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { let s = 0; for (const [a, b] of [[0, 0], [0.2, 0.2], [-0.2, 0.2], [0.2, -0.2], [-0.2, -0.2]]) { const p = va(H, x - 0.5 + a, y - 0.5 + b); s += bil(I, p[0], p[1]); } V[y * W + x] = s / 5; } return V; };
// Deshace el desenfoque: k es la parte de luz que cada módulo pasa a su vecino (Van Cittert, 5 vueltas)
const enfoca = (V, W, k) => {
  let Z = V; const F = new Float32Array(W * W);
  for (let n = 0; n < 5; n++) {
    const S = new Float32Array(W * W);
    for (let i = 0; i < W * W; i++) { const x = i % W; F[i] = Z[i] * (1 - 2 * k) + k * (Z[x ? i - 1 : i] + Z[x < W - 1 ? i + 1 : i]); }
    for (let i = 0; i < W * W; i++) S[i] = Z[i] + V[i] - F[i] * (1 - 2 * k) - k * (F[i >= W ? i - W : i] + F[i < W * W - W ? i + W : i]);
    Z = S;
  }
  return Z;
};
// Umbral por vecindario de módulos
const decide = (V, N, k) => {
  const W = N + 2, m = new Uint8Array(N * N), Z = new Float32Array(N * N), Q = k ? enfoca(V, W, k) : V;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) Z[y * N + x] = Q[(y + 1) * W + x + 1];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const x0 = Math.max(0, x - 3), x1 = Math.min(N - 1, x + 3), y0 = Math.max(0, y - 3), y1 = Math.min(N - 1, y + 3); let s = 0, n = 0;
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { s += Z[j * N + i]; n++; }
    const u = s / n; let a = 0, na = 0; for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const v = Z[j * N + i]; if (v < u) { a += v; na++; } }
    m[y * N + x] = Z[y * N + x] < (na && na < n ? (a / na + (s - a) / (n - na)) / 2 : u) ? 1 : 0;
  }
  return m;
};
const version = (m, N) => { // versión escrita en el código (7 o más)
  let a = 0, b = 0; for (let i = 17; i >= 0; i--) { const r = Math.floor(i / 3), c = N - 11 + (i % 3); a = a * 2 + m[r * N + c]; b = b * 2 + m[c * N + r]; }
  let v = 0, d = 4; VERS.forEach((q, i) => { const e = Math.min(pop(q ^ a), pop(q ^ b)); if (e < d) { d = e; v = i + 7; } }); return v;
};

// Ajusta la cuadrícula de un trío y trata de leerlo
const lee = (I, t) => {
  const { N, E, cen } = t; let dist = 15;
  const prueba = (H) => {
    const V = muestrea(I, H, N);
    for (const k of [0.06, 0.2, 0, 0.13, 0.26]) {
      const m = decide(V, N, k); if (N >= 45) { const v = version(m, N); if (v && v !== (N - 17) / 4) return null; }
      const r = descifra(m, N); dist = Math.min(dist, r.d); if (r.t !== null) return { ...r, H };
    }
    return null;
  };
  for (const conAlin of N > 21 ? [true, false] : [false]) {
    let S = t.S, fijo = junta(E, N, 2);
    const zonas = [(q, r) => Math.min(q, r) < 9, (q, r) => q + r < N * 1.05, (q, r) => q + r < N * 1.5, () => true, () => true];
    for (let i = 0; i < 5 && S; i++) {
      if (i === 2 && conAlin) { const a = alineacion(I, S.H, N); if (!a) break; const c = N - 6.5; fijo = fijo.concat([0, c, a.x[0], a.x[1], 6, 1, c, a.x[0], a.x[1], 6]); const s = resuelve(cuadricula(I, S.H, N, zonas[1], 0.3, fijo.slice()), cen, S.z); if (!s) break; S = s; }
      const z = zonas[i], s = resuelve(cuadricula(I, S.H, N, z, i < 4 ? 0.33 : 0.25, i > 2 ? junta(E, N, 1) : fijo.slice()), cen, S.z); if (!s) break; S = s;
    }
    const r = prueba(S.H); if (r) return r;
  }
  if (dist > 2 && !t.dobla) return { t: null, d: dist };
  // Hoja doblada: la cuadrícula crece desde las esquinas y se curva poco a poco
  let H = t.dobla || t.S.H, fijo = junta(E, N, 2);
  for (const z of [0.6, 0.8, 0.95, 1.1, 1.25, 1.4, 1.6, 1.8, 2, 2]) {
    if (z === 1.25 && N > 21) { const a = alineacion(I, H, N), c = N - 6.5; if (a) fijo = fijo.concat([0, c, a.x[0], a.x[1], 6, 1, c, a.x[0], a.x[1], 6]); }
    H = curva(cuadricula(I, H, N, z < 0.7 ? (q, r) => Math.min(q, r) < 9 : (q, r) => q + r < N * z || Math.min(q, r) < 9, 0.35, fijo.slice()), t.S, cen, N);
  }
  const r = prueba(H); if (r) return r;
  return { t: null, d: dist };
};

// Tríos de esquinas que pueden ser un código, con su cuadrícula inicial
const trios = (I, F, limite, vence, pronto) => {
  const T = [], cx = I.w / 2, cy = I.h / 2, diag = Math.hypot(cx, cy), n = F.length;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const r1 = F[i].mh / F[j].mh; if (r1 > 2 || r1 < 0.5) continue;
    for (let k = j + 1; k < n; k++) {
      const r2 = F[i].mh / F[k].mh, r3 = F[j].mh / F[k].mh; if (r2 > 2 || r2 < 0.5 || r3 > 2 || r3 < 0.5) continue;
      const p = [F[i], F[j], F[k]], d = [0, 1, 2].map((q) => Math.hypot(p[(q + 1) % 3].x - p[(q + 2) % 3].x, p[(q + 1) % 3].y - p[(q + 2) % 3].y)), e = d.indexOf(Math.max(...d)), a = p[e];
      let b = p[(e + 1) % 3], c = p[(e + 2) % 3]; if ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) < 0) [b, c] = [c, b];
      const u = [b.x - a.x, b.y - a.y], v = [c.x - a.x, c.y - a.y], lu = Math.hypot(...u), lv = Math.hypot(...v), cos = Math.abs(u[0] * v[0] + u[1] * v[1]) / (lu * lv), rz = Math.max(lu, lv) / Math.min(lu, lv);
      if (cos > 0.6 || rz > 2) continue;
      const mide = (f, w, l) => { const x = Math.abs(w[0]) / l, y = Math.abs(w[1]) / l; return x > y ? f.mh * x : f.mv * y; };
      const nu = lu / Math.sqrt(mide(a, u, lu) * mide(b, u, lu)), nv = lv / Math.sqrt(mide(a, v, lv) * mide(c, v, lv)), nn = (nu + nv) / 2;
      if (nn < 10 || nn > 66 || Math.max(nu, nv) > 1.6 * Math.min(nu, nv)) continue;
      const mx = (b.x + c.x) / 2, my = (b.y + c.y) / 2, lejos = Math.hypot(mx - cx, my - cy) / diag;
      T.push({ p: [a, b, c], u: [u[0] / lu, u[1] / lu], v: [v[0] / lv, v[1] / lv], mide, lu, lv, x: mx, y: my, lejos, peso: cos + Math.log(rz) + Math.abs(Math.log(nu / nv)) + Math.abs(Math.log(r1)) + Math.abs(Math.log(r2)) + 1.5 * lejos });
    }
  }
  T.sort((a, b) => a.peso - b.peso);
  const B = []; let hechos = 0;
  for (const t of T.slice(0, limite)) {
    if (hechos++ > 11 && vence()) break; // en un celular lento el tope se va en preparar la imagen: los mejores tríos se prueban siempre
    const { p, u, v } = t, E = p.map((f) => { const a = t.mide(f, u, 1), b = t.mide(f, v, 1); return bordes(I, f, [u[0] * a, u[1] * a], [v[0] * b, v[1] * b]); }); if (E.some((e) => !e)) continue;
    // En una recta en perspectiva, distancia = módulos · raíz(escala1 · escala2)
    const n = (t.lu / Math.sqrt(E[0].ma * E[1].ma) + t.lv / Math.sqrt(E[0].mb * E[2].mb)) / 2 + 7, cen = { x: t.x, y: t.y, s: (t.lu + t.lv) / 2 };
    const Ns = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((q) => 21 + 4 * q).sort((a, b) => Math.abs(a - n) - Math.abs(b - n)).slice(0, 3).filter((q) => Math.abs(q - n) < 7); let mejor = null;
    for (const N of Ns) {
      let S = resuelve(junta(E, N), cen, null); if (!S) continue;
      let r = ritmo(I, S.H, N), dobla = null;
      if (r[0] + r[1] < 1.9 && Math.max(...r) > 0.55) { const H = curva(junta(E, N), S, cen, N), q = ritmo(I, H, N); if (q[0] + q[1] > r[0] + r[1] + 0.1) { r = q; dobla = H; } } // hoja doblada
      const s = r[0] + r[1] - Math.abs(N - n) * 0.02; if (!mejor || s > mejor.s) mejor = { s, r, N, S, dobla };
    }
    if (!mejor || mejor.r[0] + mejor.r[1] < 1.35) continue;
    const { N, S, r } = mejor, c = { ...t, E, cen, N, S, r, dobla: mejor.dobla };
    if (r[0] + r[1] > 1.65) vence.claro = true;
    // Si es claro y tapa el centro de la foto se lee ya, sin medir los demás
    if (pronto && r[0] + r[1] > 1.8 && dentro([[0, 0], [N, 0], [N, N], [0, N]].map(([x, y]) => va(S.H, x, y)), cx, cy)) { c.res = lee(I, c); if (c.res.t !== null) return [c]; }
    B.push(c);
  }
  // Primero los de ritmo claro; dentro de cada grupo, del centro hacia afuera
  const g = (t) => (t.r[0] + t.r[1] < 1.7 ? 10 : 0) + t.lejos; return B.sort((a, b) => g(a) - g(b));
};
const dentro = (Q, x, y) => { let s = 0; for (let i = 0; i < 4; i++) { const [a, b] = Q[i], [c, d] = Q[(i + 1) % 4], k = Math.sign((c - a) * (y - b) - (d - b) * (x - a)); if (k && s && k !== s) return false; s = k || s; } return true; };

// ¿Hay textura de otro código en el centro de la foto? Se mira con la escala del código ya leído
const tapado = (I, H0, N, cx, cy, otros) => {
  const H = H0.slice(); let c = null, mejor = Infinity; const L = 3 * N; // posición del centro, en módulos
  for (let y = -L; y <= L + N; y += 2) for (let x = -L; x <= L + N; x += 2) { if (H[6] * x + H[7] * y + H[8] <= 0) continue; const p = va(H, x, y), d = Math.hypot(p[0] - cx, p[1] - cy); if (d < mejor) { mejor = d; c = [x, y]; } }
  if (!c) return otros;
  // En una hoja con varios códigos, si el centro queda a casi medio código de distancia es que se apunta a otro
  if (otros && Math.max(-c[0], -c[1], c[0] - N, c[1] - N) > 0.45 * N) return true;
  if (H0.p) return false;
  const n = 13, b = []; let osc = 0, ch = 0, cv = 0; for (let i = 0; i < n * n; i++) { b[i] = dif(I, ...va(H, c[0] + (i % n) - 5.5, c[1] + ((i / n) | 0) - 5.5)) < 0; osc += b[i]; if (i % n && b[i] !== b[i - 1]) ch++; if (i >= n && b[i] !== b[i - n]) cv++; }
  const fuerza = (x, y) => { let s = 0; for (let i = 0; i < n * n; i++) s += Math.abs(dif(I, ...va(H, x + (i % n) - 6, y + ((i / n) | 0) - 6))); return s; };
  if (fuerza(c[0] + 0.5, c[1] + 0.5) < 0.45 * fuerza(N / 2, N / 2)) return false; // textura tenue: es el fondo
  return osc > 0.22 * n * n && osc < 0.78 * n * n && Math.min(ch, cv) > (otros ? 0.12 : 0.18) * n * n && ch + cv > 0.3 * n * n; // borroso, un código cambia menos de módulo a módulo
};

const busca = (img, ms) => {
  const { data, width: W, height: A } = img; if (!data || !(W >= 21) || !(A >= 21) || data.length < W * A * 4) return null;
  const reloj = () => performance.now(), t0 = reloj(), mayor = Math.max(W, A), tope = ms ?? 85 + (W * A > 5e5 ? (W * A) / 2e4 : 0), vence = () => reloj() - t0 > tope * (vence.claro ? 3 : 1); // si ya se ve un código, se le da más tiempo
  const k = Math.ceil(mayor / 1000), base = { ...aGris(img, k), k }; let chica;
  const lado = Math.min(base.w, base.h), pasos = [() => [base, lado / 7], () => [(chica ??= { ...mitad(base), k: k * 2 }), lado / 16], () => [base, lado / 18]];
  if (k > 1) pasos.push(() => { const q = Math.max(1, Math.ceil(mayor / 2000)), i = aGris(img, q); return [{ ...i, k: q }, Math.min(i.w, i.h) / 12]; });
  pasos.push(() => [(chica ??= { ...mitad(base), k: k * 2 }), lado / 5]);
  let guardado = null; const fallas = []; // distancias al centro (0 a 1) de códigos vistos y no leídos
  for (const paso of pasos) {
    const [im, vent] = paso(), I = { ...im, T: umbral(im, vent) }, cx = I.w / 2, cy = I.h / 2, diag = Math.hypot(cx, cy);
    let F = esquinas(I); const lejos = (f) => Math.hypot(f.x - cx, f.y - cy) / diag;
    if (F.length > 40) F = F.map((f) => [f, lejos(f) - Math.min(f.n / f.mh, 3) * 0.3]).sort((a, b) => a[1] - b[1]).slice(0, 40).map((q) => q[0]);
    let intentos = 0;
    for (const t of trios(I, F, 60, vence, true)) {
      if (guardado && guardado.lejos <= t.lejos + 0.02) continue;
      if (intentos++ > 11 || (intentos > 2 && vence())) break;
      const r = t.res ?? lee(I, t);
      if (r.t === null) { if (r.d <= 2 && t.r[0] + t.r[1] > 1.75) fallas.push(t.lejos); continue; }
      const { N } = t, Q = [[0, 0], [N, 0], [N, N], [0, N]].map(([x, y]) => va(r.H, x, y)), c = va(r.H, N / 2, N / 2), L = lejos({ x: c[0], y: c[1] });
      if (dentro(Q, cx, cy)) return r.t; // el centro de la foto cae en este código
      guardado = { t: r.t, lejos: L }; for (const f of F) if (f.n >= Math.max(2, f.mh * 0.8) && !dentro(Q, f.x, f.y) && lejos(f) < L * 0.9) fallas.push(lejos(f));
      if (tapado(I, r.H, N, cx, cy, F.filter((f) => !dentro(Q, f.x, f.y)).length > 1)) fallas.push(0);
      break;
    }
    // Un vecino solo vale si no hay otro código más al centro sin leer
    if (guardado && !fallas.some((f) => f < guardado.lejos * 0.95)) return guardado.t;
    if (vence()) break;
  }
  return null;
};
export const leeQr = (img, op) => { try { return busca(img, op?.ms); } catch { return null; } };
