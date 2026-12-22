// Pruebas del lector: rasteriza códigos, los deforma como una foto de celular y mide la tasa de lectura.
import test from 'node:test';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import assert from 'node:assert/strict';
import { leeQr } from '../public/lector.mjs';
import { qr } from '../public/qr.mjs';

// ---------- Azar con semilla fija ----------
const dado = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const entre = (r, a, b) => a + (b - a) * r();

// ---------- Generador propio (cualquier versión 1 a 10, nivel, máscara y modo) ----------
// Bytes de datos según la norma, y [bytes de corrección, bloques]
const DATOS = { L: [19, 34, 55, 80, 108, 136, 156, 194, 232, 274], M: [16, 28, 44, 64, 86, 108, 124, 154, 182, 216], Q: [13, 22, 34, 48, 62, 76, 88, 110, 132, 154], H: [9, 16, 26, 36, 46, 60, 66, 86, 100, 122] };
const TODOS = [26, 44, 70, 100, 134, 172, 196, 242, 292, 346];
const BLOQUES = { L: [1, 1, 1, 1, 1, 2, 2, 2, 2, 4], M: [1, 1, 1, 2, 2, 4, 4, 4, 5, 5], Q: [1, 1, 2, 2, 4, 4, 6, 6, 8, 8], H: [1, 1, 2, 4, 4, 4, 5, 6, 8, 8] };
const CENTROS = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
const E = [], G = []; for (let i = 0, x = 1; i < 255; i++) { E[i] = x; G[x] = i; x *= 2; if (x > 255) x ^= 285; }
const por = (a, b) => (a && b ? E[(G[a] + G[b]) % 255] : 0);
const ALFA = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
const resto = (v, gen, n) => { const g = gen.toString(2).length; let r = v << n; while (r && r.toString(2).length >= g) r ^= gen << (r.toString(2).length - g); return (v << n) | r; };
export const formato = (niv, masc) => resto(({ L: 1, M: 0, Q: 3, H: 2 }[niv] << 3) | masc, 0x537, 10) ^ 0x5412;
export const genera = (t, ver, niv, masc, modo = 'byte') => {
  const N = ver * 4 + 17, v = ver - 1, dt = DATOS[niv][v], nb = BLOQUES[niv][v], ne = (TODOS[v] - dt) / nb, bits = [], pon = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push((x >> i) & 1); }, g10 = ver > 9;
  assert.ok(Number.isInteger(ne));
  if (modo === 'byte') { const b = new TextEncoder().encode(t); pon(4, 4); pon(b.length, g10 ? 16 : 8); b.forEach((x) => pon(x, 8)); }
  else if (modo === 'alfa') { pon(2, 4); pon(t.length, g10 ? 11 : 9); for (let i = 0; i < t.length; i += 2) i + 1 < t.length ? pon(ALFA.indexOf(t[i]) * 45 + ALFA.indexOf(t[i + 1]), 11) : pon(ALFA.indexOf(t[i]), 6); }
  else { pon(1, 4); pon(t.length, g10 ? 12 : 10); for (let i = 0; i < t.length; i += 3) { const s = t.slice(i, i + 3); pon(+s, [0, 4, 7, 10][s.length]); } }
  if (bits.length > dt * 8) return null;
  pon(0, Math.min(4, dt * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const d = []; for (let i = 0; i < bits.length; i += 8) d.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let i = 0; d.length < dt; i++) d.push(i % 2 ? 17 : 236);
  let gen = [1]; for (let i = 0; i < ne; i++) { const h = [...gen, 0]; gen.forEach((c, j) => { h[j + 1] ^= por(c, E[i]); }); gen = h; }
  const D = [], C = []; let p = 0;
  for (let b = 0; b < nb; b++) { const n = Math.floor(dt / nb) + (b >= nb - (dt % nb) ? 1 : 0), q = d.slice(p, p + n), r = [...q, ...Array(ne).fill(0)]; p += n; for (let i = 0; i < n; i++) { const f = r[i]; if (f) gen.forEach((c, j) => { r[i + j] ^= por(c, f); }); } D.push(q); C.push(r.slice(n)); }
  const cw = []; for (let i = 0; i <= Math.floor(dt / nb); i++) D.forEach((q) => { if (i < q.length) cw.push(q[i]); }); for (let i = 0; i < ne; i++) C.forEach((q) => cw.push(q[i]));
  const m = Array.from({ length: N }, () => Array(N).fill(null)), caja = (y, x, n, f) => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (m[y + i]?.[x + j] !== undefined) m[y + i][x + j] = f(i, j); };
  for (let i = 0; i < N; i++) m[6][i] = m[i][6] = +(i % 2 === 0);
  for (const [y, x] of [[0, 0], [0, N - 7], [N - 7, 0]]) { caja(y - 1, x - 1, 9, () => 0); caja(y, x, 7, (i, j) => +(Math.max(Math.abs(i - 3), Math.abs(j - 3)) !== 2)); }
  const A = CENTROS[v]; for (const y of A) for (const x of A) if (!((y < 9 && x < 9) || (y < 9 && x > N - 9) || (y > N - 9 && x < 9))) caja(y - 2, x - 2, 5, (i, j) => +(Math.max(Math.abs(i - 2), Math.abs(j - 2)) !== 1));
  m[N - 8][8] = 1; const F = formato(niv, masc);
  for (let i = 0; i < 15; i++) { const b = (F >> (14 - i)) & 1; if (i < 6) m[8][i] = b; else if (i < 8) m[8][i + 1] = b; else if (i === 8) m[7][8] = b; else m[14 - i][8] = b; if (i < 7) m[N - 1 - i][8] = b; else m[8][N - 15 + i] = b; }
  if (ver > 6) { const V = resto(ver, 0x1f25, 12); for (let i = 0; i < 18; i++) { const b = (V >> i) & 1, y = Math.floor(i / 3), x = N - 11 + (i % 3); m[y][x] = b; m[x][y] = b; } }
  const M = [(y, x) => (y + x) % 2, (y) => y % 2, (y, x) => x % 3, (y, x) => (y + x) % 3, (y, x) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2, (y, x) => ((y * x) % 2) + ((y * x) % 3), (y, x) => (((y * x) % 2) + ((y * x) % 3)) % 2, (y, x) => (((y + x) % 2) + ((y * x) % 3)) % 2][masc];
  let k = 0, sube = true; for (let x = N - 1; x > 0; x -= 2) { if (x === 6) x--; for (let s = 0; s < N; s++) { const y = sube ? N - 1 - s : s; for (const c of [x, x - 1]) if (m[y][c] === null) { m[y][c] = (k < cw.length * 8 ? (cw[k >> 3] >> (7 - (k & 7))) & 1 : 0) ^ +(M(y, c) === 0); k++; } } sube = !sube; }
  return m;
};

// ---------- Foto simulada ----------
const CAMPANA = (() => { const r = dado(99); return Float32Array.from({ length: 65536 }, () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r())); })();
// Pasa de imagen a módulos con una cámara: giro z y volteos x, y (en grados), px = tamaño del módulo al centro
const camara = ({ w, h, N, px, z = 0, ix = 0, iy = 0, dx = 0, dy = 0 }) => {
  const g = Math.PI / 180, [cz, sz, cx, sx, cy, sy] = [Math.cos(z * g), Math.sin(z * g), Math.cos(ix * g), Math.sin(ix * g), Math.cos(iy * g), Math.sin(iy * g)], f = Math.max(w, h), Z = f / px;
  const R = [[cy * cz, -cy * sz], [cx * sz + sx * sy * cz, cx * cz - sx * sy * sz], [sx * sz - cx * sy * cz, sx * cz + cx * sy * sz]];
  const ux = w / 2 + dx, uy = h / 2 + dy, q = R.map((r) => [r[0], r[1], -(r[0] + r[1]) * N / 2]); q[2][2] += Z;
  const H = [0, 1, 2].map((j) => f * q[0][j] + ux * q[2][j]).concat([0, 1, 2].map((j) => f * q[1][j] + uy * q[2][j]), q[2]), [a, b, c, d, e, i, u, v, t] = H;
  return [e * t - i * v, c * v - b * t, b * i - c * e, i * u - d * t, a * t - c * u, c * d - a * i, d * v - e * u, b * u - a * v, a * e - b * d];
};
export const foto = (o) => {
  const { m, w = 640, h = 480, r, vecinos = null, paso = 12, desenfoque = 0, ruido = 0, sombra = 0, luz = 0, papel = 230, tinta = 30, mancha = 0, fondo = 120, fuera = 6, curva = 0 } = o, N = m.length, K = camara({ ...o, w, h, N }), plano = Uint8Array.from(m.flat()), planos = vecinos?.map((q) => Uint8Array.from(q.flat())), P = new Float32Array(w * h), T = N + paso, nm = desenfoque > 0.7 ? 2 : 4;
  const val = (X, Y) => {
    if (curva) X += curva * 4 * (Y / N - 0.5) ** 2; // hoja doblada, en módulos
    if (vecinos) { const cx = Math.floor((X + paso / 2) / T), cy = Math.floor((Y + paso / 2) / T); if (Math.abs(cx) > 1 || Math.abs(cy) > 1) return Math.abs(X - N / 2) < 2 * T && Math.abs(Y - N / 2) < 2 * T ? papel : fondo; const q = cx || cy ? planos[(cy + 1) * 3 + cx + 1] : plano, x = Math.floor(X - cx * T), y = Math.floor(Y - cy * T); return x >= 0 && y >= 0 && x < N && y < N && q[y * N + x] ? tinta : papel; }
    const x = Math.floor(X), y = Math.floor(Y); if (x >= 0 && y >= 0 && x < N && y < N) return plano[y * N + x] ? tinta : papel; return X > -fuera && Y > -fuera && X < N + fuera && Y < N + fuera ? papel : fondo + 25 * Math.sin(X * 0.7) * Math.cos(Y * 0.5);
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let q = 0; q < nm; q++) { const X = x + (nm === 4 ? 0.13 + 0.25 * q : 0.25 + 0.5 * q), Y = y + (nm === 4 ? [0.38, 0.87, 0.12, 0.62][q] : 0.75 - 0.5 * q), d = K[6] * X + K[7] * Y + K[8]; s += val((K[0] * X + K[1] * Y + K[2]) / d, (K[3] * X + K[4] * Y + K[5]) / d); } P[y * w + x] = s / nm; }
  if (mancha) { const c = mancha * N * o.px / 2; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (Math.hypot(x - w / 2 - o.manchaX * o.px, y - h / 2 - o.manchaY * o.px) < c) P[y * w + x] = 170; }
  if (desenfoque) { // gaussiano separable, sigma en píxeles
    const n = Math.ceil(desenfoque * 2.5), k = []; let s = 0; for (let i = -n; i <= n; i++) { const q = Math.exp(-(i * i) / (2 * desenfoque * desenfoque)); k.push(q); s += q; } const Q = new Float32Array(w * h);
    const fila = new Float32Array(Math.max(w, h) + 2 * n), pasa = (A, B, largo, otros, da, db) => { for (let o = 0; o < otros; o++) { for (let i = -n; i < largo + n; i++) fila[i + n] = A[o * db + Math.min(largo - 1, Math.max(0, i)) * da]; for (let x = 0; x < largo; x++) { let v = 0; for (let i = 0; i <= 2 * n; i++) v += k[i] * fila[x + i]; B[o * db + x * da] = v / s; } } };
    pasa(P, Q, w, h, 1, w); pasa(Q, P, h, w, w, 1);
  }
  const D = new Uint8ClampedArray(w * h * 4), an = entre(r, 0, 6.28), ca = Math.cos(an), sa = Math.sin(an), co = entre(r, -0.15, 0.15) * h;
  for (let y = 0, j = 0; y < h; y++) for (let x = 0; x < w; x++, j += 4) {
    const t = (x - w / 2) * ca + (y - h / 2) * sa; let l = 1 - luz * (0.5 + t / Math.max(w, h)); if (sombra) l *= 1 - sombra / (1 + Math.exp(-(t - co) / 5));
    const e = ruido ? ruido * CAMPANA[(r() * 65536) | 0] : 0, v = P[y * w + x] * l + e; D[j] = v * 1.02; D[j + 1] = v; D[j + 2] = v * 0.95; D[j + 3] = 255;
  }
  return { data: D, width: w, height: h };
};
const LETRAS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
export const enlace = (r, n = 40) => { let s = 'https://ejemplo.mx/t/'; while (s.length < n) s += LETRAS[Math.floor(r() * LETRAS.length)]; return s.slice(0, n); };
// Matriz de la app (versión 5) o del generador propio
export const cualquiera = (r, ver) => { const niv = 'LMQH'[Math.floor(r() * 4)], t = enlace(r, Math.floor(entre(r, 0.4, 1) * (DATOS[niv][ver - 1] - 3))); return { t, m: genera(t, ver, niv, Math.floor(r() * 8)) }; };
export const app = (r) => { const t = enlace(r, Math.floor(entre(r, 30, 106))); return { t, m: qr(t) }; };
// Corre n fotos y cuenta bien, nada y mal. Tope amplio para que la tasa no dependa de la carga del equipo
export const mide = (n, semilla, hace) => { const R = { n, bien: 0, nada: 0, mal: 0, ms: 0, peor: 0 }; for (let i = 0; i < n; i++) { const r = dado(semilla * 1000 + i), { t, ...o } = hace(r, i), f = foto({ r, ...o }), a = performance.now(), s = leeQr(f, { ms: 1500 }), d = performance.now() - a; R.ms += d / n; R.peor = Math.max(R.peor, d); if (s === t) R.bien++; else if (s === null) R.nada++; else R.mal++; } return R; };
export { dado, entre };

// ---------- PRUEBAS ----------
// Cada grupo de fotos corre en su propio hilo para no pasar de 20 s
const giro = (r) => entre(r, 0, 360), volteo = (r, g) => entre(r, -g, g);
const casos = {
  versiones: () => {
    const r = dado(1); let n = 0;
    for (let ver = 1; ver <= 10; ver++) for (const niv of 'LMQH') for (let masc = 0; masc < 8; masc++) {
      const modo = ['byte', 'alfa', 'num'][(ver + masc + 'LMQH'.indexOf(niv)) % 3], cabe = DATOS[niv][ver - 1] - 3, t = modo === 'byte' ? ('ñ€🎲 Año ' + enlace(r, 300)).slice(0, cabe - 7 > 6 ? cabe - 8 : 1) : modo === 'alfa' ? Array.from({ length: Math.floor(cabe * 1.4) }, () => ALFA[Math.floor(r() * 45)]).join('') : Array.from({ length: Math.floor(cabe * 2.3) }, () => Math.floor(r() * 10)).join('');
      const m = genera(t, ver, niv, masc, modo); assert.ok(m, `no cabe ${ver}${niv}${modo}`);
      const px = 2.5, L = Math.round((m.length + 8) * px); assert.equal(leeQr(foto({ m, r, px, w: L, h: L }), { ms: 1500 }), t, `versión ${ver}, nivel ${niv}, máscara ${masc}, ${modo}`); n++;
    }
    return n;
  },
  'app, moderadas (módulo 3 a 8.5 px, volteo hasta 30°)': () => mide(60, 2, (r) => { const px = entre(r, 3, 8.5); return { ...app(r), px, z: giro(r), ix: volteo(r, 30), iy: volteo(r, 30), dx: volteo(r, 25), dy: volteo(r, 25), desenfoque: entre(r, 0, 0.35) * px, ruido: entre(r, 0, 10), sombra: entre(r, 0, 0.5), luz: entre(r, 0, 0.4) }; }),
  'versiones 1 a 10, moderadas': () => mide(60, 3, (r, i) => { const ver = 1 + (i % 10), px = entre(r, 3, Math.min(10, 320 / (ver * 4 + 17))); return { ...cualquiera(r, ver), px, z: giro(r), ix: volteo(r, 28), iy: volteo(r, 28), dx: volteo(r, 15), dy: volteo(r, 15), desenfoque: entre(r, 0, 0.35) * px, ruido: entre(r, 0, 10), sombra: entre(r, 0, 0.5), luz: entre(r, 0, 0.4) }; }),
  'hoja con vecinos': () => mide(40, 4, (r) => { const px = entre(r, 2.8, 6); return { ...app(r), vecinos: Array.from({ length: 9 }, () => app(r).m), paso: entre(r, 8, 20), px, z: giro(r), ix: volteo(r, 25), iy: volteo(r, 25), dx: volteo(r, 30), dy: volteo(r, 30), desenfoque: entre(r, 0, 0.3) * px, ruido: entre(r, 0, 8), sombra: entre(r, 0, 0.5) }; }),
  'hoja doblada (flecha de 0 a 2 módulos)': () => mide(24, 10, (r) => ({ ...app(r), px: entre(r, 4, 7), z: giro(r), ix: volteo(r, 15), iy: volteo(r, 15), curva: volteo(r, 2), desenfoque: 0.8, ruido: 5 })),
  'mancha de 24 % del ancho, nivel H': () => mide(20, 5, (r, i) => { const ver = 2 + (i % 9), px = Math.min(8, 330 / (ver * 4 + 17)), t = enlace(r, DATOS.H[ver - 1] - 3); return { t, m: genera(t, ver, 'H', i % 8), px, z: giro(r), ix: volteo(r, 15), iy: volteo(r, 15), mancha: 0.24, manchaX: 0, manchaY: 0, desenfoque: 0.8, ruido: 5 }; }),
  tapado: () => mide(14, 8, (r, i) => ({ ...app(r), vecinos: Array.from({ length: 9 }, () => app(r).m), paso: 10, px: 3.5, z: giro(r), ix: volteo(r, 20), iy: volteo(r, 20), dx: volteo(r, 20), dy: volteo(r, 20), mancha: 0.6, manchaX: i % 2 ? 0 : -9, manchaY: i % 2 ? 0 : -9, desenfoque: 0.7, ruido: 5 })),
  borrosa: () => mide(16, 12, (r) => { const px = entre(r, 1.8, 4); return { ...app(r), vecinos: Array.from({ length: 9 }, () => app(r).m), paso: entre(r, 18, 34), px, z: giro(r), ix: volteo(r, 35), iy: volteo(r, 35), dx: volteo(r, 12) * px, dy: volteo(r, 12) * px, desenfoque: entre(r, 0.45, 0.7) * px, ruido: entre(r, 0, 12) }; }),
  'foto de 2016 × 1512': () => mide(3, 6, (r, i) => ({ ...app(r), w: 2016, h: 1512, px: [4, 10, 24][i], z: giro(r), ix: volteo(r, 25), iy: volteo(r, 25), desenfoque: 1.2, ruido: 6, sombra: 0.4 })),
};
if (!isMainThread) parentPort.postMessage(casos[workerData]());
const hilos = isMainThread ? Object.fromEntries(Object.keys(casos).map((k) => [k, new Promise((bien, mal) => { new Worker(new URL(import.meta.url), { workerData: k, execArgv: [] }).once('message', bien).once('error', mal); })])) : {};
for (const h of Object.values(hilos)) h.catch(() => {}); // el error se ve en su prueba
const corre = (k) => hilos[k];
const informe = [];
const anota = (nombre, R, minimo) => {
  informe.push(`${nombre}: ${R.bien}/${R.n} = ${((100 * R.bien) / R.n).toFixed(1)} %, equivocadas ${R.mal}, ${R.ms.toFixed(0)} ms en promedio, ${R.peor.toFixed(0)} ms la peor`);
  assert.equal(R.mal, 0, nombre + ': hubo lecturas equivocadas'); assert.ok(R.bien / R.n >= minimo, informe.at(-1));
};
if (isMainThread) {
  test('formato igual al ejemplo de la norma', () => { assert.equal(formato('M', 5).toString(2), '100000011001110'); assert.equal(formato('L', 0).toString(2), '111011111000100'); });
  test('todas las versiones, niveles, máscaras y modos', async () => { const n = await corre('versiones'); assert.equal(n, 320); informe.push(`versiones × niveles × máscaras, sin deformar: ${n}/320`); });
  test('deformaciones moderadas, código de la app', async () => anota('app, moderadas (módulo 3 a 8.5 px, volteo hasta 30°)', await corre('app, moderadas (módulo 3 a 8.5 px, volteo hasta 30°)'), 0.97));
  test('deformaciones moderadas, versiones 1 a 10', async () => anota('versiones 1 a 10, moderadas', await corre('versiones 1 a 10, moderadas'), 0.97));
  test('hoja con ocho vecinos: gana el del centro', async () => anota('hoja con vecinos', await corre('hoja con vecinos'), 0.97));
  test('hoja doblada', async () => anota('hoja doblada (flecha de 0 a 2 módulos)', await corre('hoja doblada (flecha de 0 a 2 módulos)'), 0.93));
  test('código con una mancha: lo repara Reed-Solomon', async () => anota('mancha de 24 % del ancho, nivel H', await corre('mancha de 24 % del ancho, nivel H'), 0.97));
  test('código central ilegible junto a vecinos sanos: null, nunca el vecino', async () => {
    const R = await corre('tapado');
    informe.push(`central tapado con vecinos sanos: null en ${R.nada}/${R.n}, equivocadas ${R.mal}`); assert.equal(R.mal, 0);
  });
  test('foto grande de 3 megapíxeles', async () => anota('foto de 2016 × 1512', await corre('foto de 2016 × 1512'), 0.97));
  test('sin código: null y en menos de 120 ms', () => {
    const w = 640, h = 480, r = dado(7), hace = (f) => { const data = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < w * h; i++) { const v = f(i % w, Math.floor(i / w)); data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = v; data[i * 4 + 3] = 255; } return { data, width: w, height: h }; };
    const bl = Array.from({ length: 160 * 120 }, () => (r() < 0.5 ? 20 : 235)), casos = { liso: hace(() => 200), ruido: hace(() => r() * 255), cuadros: hace((x, y) => bl[(y >> 2) * 160 + (x >> 2)]), rayas: hace((x, y) => (Math.sin(x / 3 + y / 9) > 0 ? 220 : 30)), renglones: hace((x, y) => (y % 18 < 11 && Math.sin(x * 0.9) + Math.sin(x * 0.37 + (y / 18 | 0) * 5) + Math.sin(y * 1.1) > 0.4 ? 40 : 225)), ajedrez: hace((x, y) => (((x >> 4) + (y >> 4)) & 1 ? 230 : 25)) };
    leeQr(casos.ruido); leeQr(casos.cuadros);
    for (const [k, f] of Object.entries(casos)) { let ms = Infinity; for (let i = 0; i < 4; i++) { const a = performance.now(); assert.equal(leeQr(f), null, k); ms = Math.min(ms, performance.now() - a); } informe.push(`sin código, ${k}: ${ms.toFixed(0)} ms`); assert.ok(ms < 120, `${k}: ${ms} ms`); }
  });
  test('nunca lanza con entradas raras', () => {
    for (const x of [undefined, null, {}, { data: null, width: 5, height: 5 }, { data: new Uint8ClampedArray(4), width: 1, height: 1 }, { data: new Uint8ClampedArray(10), width: 640, height: 480 }, { data: new Uint8ClampedArray(0), width: 0, height: 0 }, { data: [], width: NaN, height: -3 }, { data: new Uint8ClampedArray(30 * 2000 * 4), width: 2000, height: 30 }]) assert.equal(leeQr(x), null);
  });
  test('con el tope agotado todavía intenta el código del centro; opciones null no lanzan', () => {
    const r = dado(11), { t, m } = app(r), f = foto({ m, r, px: 5, z: 20, ix: 10, desenfoque: 0.8, ruido: 5 });
    assert.equal(leeQr(f, { ms: 0 }), t); assert.equal(leeQr(f, null), t);
  });
  test('hoja con el código central ilegible por desenfoque: nunca un vecino lejano', async () => { const R = await corre('borrosa'); informe.push(`hoja borrosa: ${R.bien}/${R.n} leídas, equivocadas ${R.mal}`); assert.equal(R.mal, 0); });
  test.after(() => console.log('\n' + informe.join('\n')));
}
