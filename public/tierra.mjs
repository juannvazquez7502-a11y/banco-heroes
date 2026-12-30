// El planeta: arriba van los tableros, sean uno o muchos. Con varios, cada quien es un pedazo del planeta y entre uno y otro hay grietas de luz verde.
// Aquí solo se calculan formas. La cara de arriba de la tierra está en y = SUELO.
export const SUELO = -0.62, LEJOS = 6, GRIETA = 0.3;
const azar = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
// El círculo más chico donde caben todos los tableros: su centro y su radio.
export const redondel = (sit, H = 5.25) => { const P = sit.flatMap((s) => [[-H, -H], [H, -H], [H, H], [-H, H]].map(([a, b]) => [s.x + a, s.z + b])), x = (Math.min(...P.map((p) => p[0])) + Math.max(...P.map((p) => p[0]))) / 2, r = (z) => Math.max(...P.map((p) => Math.hypot(p[0] - x, p[1] - z))); let a = Math.min(...P.map((p) => p[1])), b = Math.max(...P.map((p) => p[1])); for (let i = 0; i < 60; i++) { const u = a + (b - a) / 3, v = b - (b - a) / 3; if (r(u) < r(v)) b = v; else a = u; } return { x, z: (a + b) / 2, r: r((a + b) / 2) }; };
// La orilla de arriba, con m de margen.
export const contorno = (sit, m = 0.9) => { const c = redondel(sit), n = 84; return Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * 2 * Math.PI; return [c.x + (c.r + m) * Math.cos(a), c.z + (c.r + m) * Math.sin(a)]; }); };
// La bola: R es su radio y h qué tan abajo queda su centro. Arriba está cortada, y ahí van los tableros.
export const bola = (sit) => { const c = redondel(sit), a = c.r + 0.9, R = a * 1.13; return { ...c, a, R, h: Math.sqrt(R * R - a * a) - SUELO }; };
// n puntos a la misma distancia sobre un contorno, con la dirección hacia afuera.
export const paseo = (P, paso) => {
  const L = P.map((a, i) => { const b = P[(i + 1) % P.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]); }), T = L.reduce((a, b) => a + b), n = Math.max(3, Math.round(T / paso)), R = []; let i = 0, ya = 0;
  for (let k = 0; k < n; k++) { const d = (T * k) / n; while (ya + L[i] < d) ya += L[i++]; const a = P[i], b = P[(i + 1) % P.length], t = L[i] ? (d - ya) / L[i] : 0; R.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  return R.map(([x, z], q) => { const a = R[(q + n - 1) % n], b = R[(q + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x, z, nx: (b[1] - a[1]) / l, nz: -(b[0] - a[0]) / l }; });
};
// Hasta dónde llega el pedazo de cada tablero: [x0, x1, z0, z1].
export const parcela = (sit, i, g = 0) => {
  const s = sit[i], f = sit.filter((q) => q.z === s.z);
  return [f.some((q) => q.x < s.x) ? s.x - LEJOS + g : -Infinity, f.some((q) => q.x > s.x) ? s.x + LEJOS - g : Infinity, sit.some((q) => q.z < s.z) ? s.z - LEJOS + g : -Infinity, sit.some((q) => q.z > s.z) ? s.z + LEJOS - g : Infinity];
};
const recorta = (P, e, lim, sg) => { const R = [], d = (p) => sg * (p[e] - lim); P.forEach((a, i) => { const b = P[(i + 1) % P.length], u = d(a), v = d(b); if (u <= 0) R.push(a); if (u * v < 0) { const t = u / (u - v); R.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); return R; };
// El pedazo de tierra de un tablero, con la orilla quebrada. Siempre hacia adentro, para que no choque con el de junto.
export const pedazo = (sit, i, C = contorno(sit)) => {
  const [x0, x1, z0, z1] = parcela(sit, i, GRIETA), s = sit[i], r = azar(91 + i * 577); let P = C;
  for (const [e, l, g] of [[0, x0, -1], [0, x1, 1], [1, z0, -1], [1, z1, 1]]) if (Number.isFinite(l)) P = recorta(P, e, l, g);
  return P.flatMap((a, k) => { const b = P[(k + 1) % P.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.9)); return Array.from({ length: n }, (_, q) => { const x = a[0] + ((b[0] - a[0]) * q) / n, z = a[1] + ((b[1] - a[1]) * q) / n, l = Math.max(Math.abs(x - s.x), Math.abs(z - s.z)) || 1, m = 1 - Math.min(r() * 0.28, Math.max(0, l - 5.36)) / l; return [s.x + (x - s.x) * m, s.z + (z - s.z) * m]; }); });
};
// Las grietas: rayas donde se juntan dos pedazos, [x, z, x, z].
export const grietas = (sit, C = contorno(sit)) => {
  const cruza = (e, v) => { const l = []; C.forEach((a, i) => { const b = C[(i + 1) % C.length]; if ((a[e] - v) * (b[e] - v) < 0) l.push(a[1 - e] + ((b[1 - e] - a[1 - e]) * (v - a[e])) / (b[e] - a[e])); }); return [Math.min(...l), Math.max(...l)]; }, R = [], Z = [...new Set(sit.map((s) => s.z))].sort((a, b) => a - b);
  for (const z of Z.slice(1)) { const [a, b] = cruza(1, z - LEJOS); R.push([a, z - LEJOS, b, z - LEJOS]); }
  sit.forEach((s, i) => { const [, x1, z0, z1] = parcela(sit, i); if (x1 === Infinity) return; const [a, b] = cruza(0, x1); R.push([x1, Math.max(a, z0), x1, Math.min(b, z1)]); });
  return R;
};
const dentro = (P, x, z) => { let d = false; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) d = !d; }); return d; };
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), tono = (c, k) => c.map((v) => Math.min(1, v * k));
// De qué es cada juego: [suelo de arriba, tierra de la bola, mar].
const TIERRA = { 't-mex': ['#d8b66a', '#a9b25a', '#17a2b0'], 't-marvel': ['#4d566e', '#6a6f98', '#252d5c'], 't-fm': ['#5cb863', '#58b05c', '#2a7bd6'], 'm-super': ['#9fc58c', '#7cc188', '#2f74cf'] };
// costa: 0 es mar y 1 es tierra. En medio va la playa.
const costa = (v) => Math.min(1, Math.max(0, (v - 0.1) / 0.22));
const mar = (x, y, z) => Math.sin(x * 0.42 + 1.3) + Math.sin(y * 0.5 - z * 0.24) + Math.cos(z * 0.38 + x * 0.17);
const dados = (a, r) => a[Math.floor(r() * a.length)];
// Lo que hay alrededor del tablero. e: qué tan grande cabe.
const adorno = (G, k, x, z, e, r) => {
  const y = SUELO, h = (v) => v * e, ventanas = (w, a) => { for (let q = 0.18; q < a - 0.1; q += 0.24) G.caja(x, y + q, z, w + 0.02, 0.07, w + 0.02, '#ffe08a'); };
  if (k === 't-mex') {
    const q = r(); if (e > 1.25 && q < 0.35) { G.tubo(x, y, z, h(0.9), h(0.24), h(1.25), '#7a5548', 9); G.tubo(x, y + h(1.25), z, h(0.24), h(0.12), h(0.12), '#ff6a1f', 9); }
    else if (e > 1.1 && q < 0.8) for (let i = 0; i < 4; i++) G.caja(x, y + i * h(0.2), z, h(1.3 - i * 0.32), h(0.2), h(1.3 - i * 0.32), i % 2 ? '#e2b468' : '#c98f45');
    else if (q < 0.45) { G.tubo(x, y, z, 0.11, 0.1, h(0.8), '#2b9152', 7); G.caja(x + 0.17, y + h(0.35), z, 0.26, 0.1, 0.1, '#2b9152'); G.caja(x + 0.26, y + h(0.35), z, 0.1, h(0.28), 0.1, '#2b9152'); }
    else { const g = r() * 0.5; G.caja(x, y, z, 0.62, 0.5, 0.52, dados(['#e85d8a', '#f2a03d', '#35b0a7', '#f4d35e', '#d9503f'], r), g); G.caja(x, y + 0.5, z, 0.7, 0.07, 0.6, '#fff4dd', g); }
  } else if (k === 't-marvel') { const w = 0.5 + r() * 0.2, a = h(0.75 + r() * 0.6); G.caja(x, y, z, w, a, w, dados(['#5a72a8', '#46609b', '#8a3040', '#6d86bd', '#7b5a4a'], r)); ventanas(w, a); if (r() < 0.4) G.tubo(x, y + a, z, 0.05, 0, 0.4, '#ff4545', 6); }
  else if (k === 't-fm') { if (r() < 0.6) { G.tubo(x, y, z, 0.08, 0.07, 0.3, '#7b5230', 6); G.tubo(x, y + 0.25, z, 0.38, 0, h(0.8), '#1f8a4c', 8); } else G.bola(x, y + 0.3, z, 0.3, (i, j) => ((i + j) % 3 ? '#fff' : '#26324a'), 6); }
  else if (k === 'm-super') { const q = r(); if (q < 0.42) G.casita(x, y, z, 0.62, 0, r() * 0.6); else if (q < 0.62) G.casita(x, y, z, 0.62, 1); else { const a = h(1 + r() * 0.5); G.caja(x, y, z, 0.52, a, 0.52, dados(['#5fc3e8', '#8fd6ee', '#49a5d6'], r)); G.caja(x, y + a, z, 0.36, 0.12, 0.36, '#eaf8ff'); } }
  else { G.tubo(x, y, z, 0.2, 0, h(0.9), dados(['#8f7bf0', '#5ec8f2', '#f07bc4'], r), 5); G.tubo(x + 0.25, y, z + 0.1, 0.13, 0, h(0.5), '#b9adf7', 5); }
};
const FILA = ['#d6263a', '#e9f3ec', '#1f9a52', '#f7b52c', '#1f66c4', '#ef7a24', '#e9f3ec', '#1f9a52', '#1f66c4'];
// Pone en G la tierra del tablero i: suelo, roca de abajo, adornos y su parte del camino de colores que rodea al planeta.
export const tierra = (G, sit, i, k) => {
  const C = contorno(sit), P = pedazo(sit, i, C), O = bola(sit), s = sit[i], r = azar(7 + i * 131), [su, ti, ag] = (TIERRA[k] || ['#8f88cf', '#8e86d8', '#4a3fa0']).map(hx), n = P.length, A = [0, 1, 0], q0 = Math.asin((O.h + SUELO) / O.R), V = 26;
  // La bola baja en anillos. Todos los pedazos se encogen igual hacia el centro, así que la grieta sigue hasta abajo.
  const X = Array.from({ length: V + 1 }, (_, v) => { const f = q0 - ((q0 + Math.PI / 2) * v) / V, m = Math.max(0.001, (O.R * Math.cos(f)) / O.a), y = O.R * Math.sin(f) - O.h; return P.map(([x, z]) => [O.x + (x - O.x) * m, v ? y : SUELO, O.z + (z - O.z) * m]); });
  const orilla = (p) => Math.hypot(p[0] - O.x, p[2] - O.z) > O.a - 0.5;
  P.forEach((_, q) => { const w = (q + 1) % n, fuera = orilla(X[0][q]) && orilla(X[0][w]); G.tri([s.x, SUELO, s.z], X[0][w], X[0][q], tono(su, 0.93 + r() * 0.12), A); for (let v = 1; v <= V; v++) {
    const a = X[v - 1][q], b = X[v - 1][w], d = X[v][w], e = X[v][q];
    if (v === 1 || !fuera) { G.cara(a, b, d, e, tono(v === 1 ? su : ti, v === 1 ? 0.8 : 0.5)); continue; }
    for (const p of [a, b, d, a, d, e]) { const k = costa(mar(...p)), l = O.R, o = [(p[0] - O.x) / l, (p[1] + O.h) / l, (p[2] - O.z) / l]; G.pt(p, o, ag.map((g, i) => (g + (ti[i] - g) * k) * (k > 0 && k < 1 ? 1.12 : 1))); }
  } });
  // Adornos: solo donde no tapan un tablero.
  const x = P.map((p) => p[0]), z = P.map((p) => p[1]), pon = [], libre = (a, b) => Math.min(...sit.map((q) => Math.max(Math.abs(a - q.x), Math.abs(b - q.z)) - 5.25)), cabe = (a, b, m) => [[m, 0], [-m, 0], [0, m], [0, -m]].every(([u, v]) => dentro(P, a + u, b + v));
  for (const m of [1.5, 0.95, 0.5]) for (let a = Math.min(...x); a < Math.max(...x); a += 0.55) for (let b = Math.min(...z); b < Math.max(...z); b += 0.55) { const u = a + r() * 0.3, w = b + r() * 0.3, ra = m * 0.85; if (pon.length > 46 || (sit.length > 1 && sit.some((q) => [[LADO, CARRIL], [CARRIL, LADO]].some(([e, f]) => Math.hypot(u - q.x - e, w - q.z - f) < 1.1 + ra * 0.7))) || libre(u, w) < ra || !cabe(u, w, ra) || pon.some((q) => Math.hypot(q[0] - u, q[1] - w) < (q[2] + ra) * 1.02)) continue; pon.push([u, w, ra]); adorno(G, k, u, w, m === 0.5 ? 0.85 : m, r); }
  // El camino de colores, y monedas y billetes que flotan por fuera.
  const F = paseo(contorno(sit, 1.95), 1.75), [x0, x1, z0, z1] = parcela(sit, i), N = F.length, mio = (a, b) => a > x0 && a <= x1 && b > z0 && b <= z1;
  F.forEach((a, q) => { const b = F[(q + 1) % N], mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2; if (!mio(mx, mz)) return; const c = hx(FILA[q % FILA.length]), y = -0.3, g = 0.62, e = 0.03, L = (p, o, f) => [p.x + p.nx * g * o + (b.x - a.x) * f, y, p.z + p.nz * g * o + (b.z - a.z) * f], ba = (p) => [p[0], y - 0.32, p[2]], A1 = L(a, -1, e), A2 = L(a, 1, e), B1 = L(b, -1, -e), B2 = L(b, 1, -e); G.cara(A1, A2, B2, B1, c, A); G.cara(A2, B2, ba(B2), ba(A2), tono(c, 0.7), [a.nx, 0, a.nz]); G.cara(B1, A1, ba(A1), ba(B1), tono(c, 0.6), [-a.nx, 0, -a.nz]);
    if (q % 4 === 1) { const o = 1.5 + r() * 0.9, u = mx + a.nx * o, w = mz + a.nz * o, h = 0.3 + r() * 1.6; if (q % 8 === 1) G.tubo(u, h, w, 0.24, 0.24, 0.07, '#ffc83a', 12); else G.caja(u, h, w, 0.72, 0.04, 0.36, '#86c98a', r() * 3); } });
};
// La luz de las grietas: rayos quebrados. Va aparte porque brilla.
export const luz = (G, sit) => {
  const C = contorno(sit), O = bola(sit), cx = O.x, cz = O.z, r = azar(4242), nada = [0, 0, 0], V = [0.1, 0.86, 0.42], B = [0.86, 1, 0.92], fondo = O.z - O.a; if (sit.length < 2) return { x: cx, y: 0, z: cz, cx, cz, solo: 1 };
  // Por dentro el planeta brilla: se ve por las grietas.
  { const K = 48, N = 14, q0 = Math.asin((O.h - 1.1) / O.R), p = (v, i) => { const f = q0 - ((q0 + Math.PI / 2) * v) / N, m = O.R * 0.965 * Math.cos(f), a = (i / K) * 2 * Math.PI; return [cx + m * Math.cos(a), O.R * 0.965 * Math.sin(f) - O.h, cz + m * Math.sin(a)]; }, g = [0.07, 0.66, 0.33]; for (let i = 0; i < K; i++) { G.tri([cx, -1.1, cz], p(0, i), p(0, i + 1), g, nada); for (let v = 0; v < N; v++) G.cara(p(v, i), p(v, i + 1), p(v + 1, i + 1), p(v + 1, i), g, nada); } }
  const tira = (l, g) => { for (const [c, w] of [[V, g], [B, g * 0.36]]) for (let i = 1; i < l.length; i++) { const p = l[i - 1], q = l[i], dx = q[0] - p[0], dz = q[2] - p[2], n = Math.hypot(dx, dz) || 1, s = [(-dz / n) * w, 0, (dx / n) * w]; for (const o of [s, [0, w, 0], [(dx / n) * w, 0, (dz / n) * w]]) { const m = (v, t) => [v[0] + o[0] * t, v[1] + o[1] * t, v[2] + o[2] * t]; G.cara(m(p, -1), m(q, -1), m(q, 1), m(p, 1), c, nada); } } };
  for (const [a, b, c, d] of grietas(sit, C)) {
    const L = Math.hypot(c - a, d - b), n = Math.max(2, Math.round(L / 0.8)), ux = (c - a) / L, uz = (d - b) / L, en = (t, o, y) => [a + ux * t - uz * o, y, b + uz * t + ux * o];
    tira(Array.from({ length: n + 1 }, (_, i) => en((L * i) / n, (r() - 0.5) * 0.4, -0.5)), 0.13);
    for (let t = 0.8; t < L - 1.4; t += 2.3 + r()) { const w = 1 + r() * 0.8, h = 0.7 + r() * 0.8; tira(Array.from({ length: 6 }, (_, i) => en(t + (w * i) / 5, (r() - 0.5) * 0.3, -0.5 + h * Math.sin((Math.PI * i) / 5) + (i % 5 ? (r() - 0.5) * 0.3 : 0))), 0.055); }
  }
  // Los rayos que bajan del portal.
  for (const o of [-1.5, 0, 1.6]) tira(Array.from({ length: 8 }, (_, i) => [cx + o * (0.6 + i * 0.16) + (i % 7 ? (r() - 0.5) * 0.9 : 0), 6 - (i * 6.5) / 7, fondo - 1.2 + (i * 1.2) / 7]), 0.09);
  return { x: cx, y: 6.2, z: fondo - 1.2, cx, cz };
};

// --- La ruta: una línea de luz que da la vuelta a cada tablero, entra por el portal de salir y sale por el portal de llegar del que sigue.
const LADO = 5.8, CARRIL = 4.15, ALTO = 0.85, FUERA = 5.24, PISO = 0.06;
// El portal por donde se llega a un tablero, a la derecha de su Salida, y el portal por donde se sale, enfrente.
export const llegar = (s) => [s.x + LADO, ALTO, s.z + CARRIL], salir = (s) => [s.x + CARRIL, ALTO, s.z + LADO];
export const GIRO = { llegar: 0.95, salir: 0.12 }; // hacia dónde mira cada uno
export const cima = (sit) => { const O = bola(sit); return [O.x, 6.2, O.z - O.a - 1.2]; };
const arco = (A, B, lado, alto) => { const dx = B[0] - A[0], dz = B[2] - A[2], l = Math.hypot(dx, dz) || 1; return (t) => { const c = 4 * t * (1 - t); return [A[0] + dx * t - (dz / l) * l * lado * c, A[1] + (B[1] - A[1]) * t + alto(l) * c, A[2] + dz * t + (dx / l) * l * lado * c]; }; };
// Por dónde vuela la luz. a = -1 es el portal grande hacia un tablero; b = -1, de un tablero al portal grande.
export const enlace = (sit, a, b) => (b < 0 ? arco(salir(sit[a]), cima(sit), 0, () => 1.5) : a < 0 ? arco(cima(sit), llegar(sit[b]), 0, () => 1.5) : arco(salir(sit[a]), llegar(sit[b]), 0.1, (l) => 1.6 + l * 0.13));
// Con ruta fija, cada tablero lleva al que sigue. Si cada quien escoge, todos suben al portal grande y de ahí bajan a donde quieran.
export const enlaces = (orden, fija) => (orden.length < 2 ? [] : fija ? orden.map((a, i) => [a, orden[(i + 1) % orden.length]]) : [...orden.map((a) => [a, -1]), ...orden.map((b) => [-1, b])]);
// El viaje completo de un tablero a otro, por donde va la luz.
export const viaje = (sit, a, b, fija) => { if (fija) return enlace(sit, a, b); const x = enlace(sit, a, -1), y = enlace(sit, -1, b); return (t) => (t < 0.5 ? x(t * 2) : y(t * 2 - 1)); };
// La vuelta al tablero, por la orilla de las casillas. Con uno solo se cierra; con más, empieza en un portal y termina en el otro.
export const vuelta = (s, solo) => {
  const F = FUERA, K = CARRIL, r = 0.55, esq = (x, z, a) => Array.from({ length: 5 }, (_, i) => { const w = a + (i / 4) * (Math.PI / 2); return [x + r * Math.cos(w), z + r * Math.sin(w)]; }), m = F - r;
  const tres = [...esq(-m, m, Math.PI / 2), ...esq(-m, -m, Math.PI), ...esq(m, -m, 1.5 * Math.PI)];
  const l = solo ? [...esq(m, m, 0), ...tres, [F, m]] : [[LADO, K], [3.5, K], [3.15, K + 0.3], [2.85, F - 0.2], [2.45, F], ...tres, [F, 2.45], [F - 0.2, 2.85], [K + 0.3, 3.15], [K, 3.5], [K, LADO]];
  return l.map(([x, z]) => [s.x + x, PISO, s.z + z]);
};
const largo = (P) => P.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - P[i][0], p[1] - P[i][1], p[2] - P[i][2]), 0);
// Dibuja toda la ruta en G. El dibujo de la luz corre a lo largo (u), así se ve para dónde va.
// H: donde van los tramos del aire; aparte, para que se desvanezcan de cerca.
export const senda = (G, sit, orden, fija, col, H = G) => {
  const O = [0, 0, 0], B = [1, 1, 1], n = orden.length, l = enlaces(orden, fija), hilo = ([a, b]) => { const f = enlace(sit, a, b); return Array.from({ length: 29 }, (_, i) => f(i / 28)); };
  // Cada parte: [puntos, color, si va por el aire].
  const partes = fija && n > 1 ? orden.flatMap((i, q) => [[vuelta(sit[i]), col(i), 0], [hilo(l[q]), col(l[q][1]), 1]]) : [...orden.map((i) => [vuelta(sit[i], n < 2), col(i), 0]), ...l.map((e) => [hilo(e), e[1] < 0 ? [0.45, 1, 0.68] : col(e[1]), 1])];
  const T = partes.reduce((a, p) => a + largo(p[0]), 0), k = Math.max(1, Math.round(T / 5)) / T; let u = 0;
  for (const [P, c, aire] of partes) {
    const U = [u]; P.slice(1).forEach((p, i) => U.push(U[i] + Math.hypot(p[0] - P[i][0], p[1] - P[i][1], p[2] - P[i][2]) * k)); u = U.at(-1);
    const dir = P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], m = Math.hypot(...v) || 1; return v.map((x) => x / m); });
    const hoja = (f, w, co) => { const X = P.map((p, i) => { const o = f(dir[i]); return [1, -1].map((s) => p.map((v, e) => v + o[e] * w * s)); }); for (let i = 1; i < P.length; i++) { const [a, b] = X[i - 1], [d, e] = X[i], q = (p, x, y) => (aire ? H : G).pt(p, O, co, x, y); q(a, U[i - 1], 0.02); q(d, U[i], 0.02); q(e, U[i], 0.98); q(a, U[i - 1], 0.02); q(e, U[i], 0.98); q(b, U[i - 1], 0.98); } };
    const plano = (d) => { const m = Math.hypot(d[0], d[2]) || 1; return [-d[2] / m, 0, d[0] / m]; }, alza = (d) => { const h = plano(d); return [d[1] * h[2], d[2] * h[0] - d[0] * h[2], -d[1] * h[0]]; };
    // En el aire van dos hojas cruzadas, para que se vea desde cualquier lado.
    hoja(plano, aire ? 0.32 : 0.34, c); if (aire) hoja(alza, 0.3, c); hoja(plano, 0.13, B); if (aire) hoja(alza, 0.1, B);
  }
};
// Los aros de los portales. El de llegar lleva el color de su tablero y el de salir, el color de a dónde lleva.
export const aros = (G, sit, orden, fija, col) => {
  const nada = [0, 0, 0]; orden.forEach((i, q) => { for (const [p, w, c] of [[llegar(sit[i]), GIRO.llegar, col(i)], [salir(sit[i]), GIRO.salir, fija ? col(orden[(q + 1) % orden.length]) : [0.45, 1, 0.68]]]) {
    const n = 22, m = 6, R = 0.8, r = 0.11, C = Math.cos(w), S = Math.sin(w), z = (a, b) => { const f = (a / n) * 2 * Math.PI, g = (b / m) * 2 * Math.PI, d = R + r * Math.cos(g), h = r * Math.sin(g); return [p[0] + C * d * Math.cos(f) + S * h, p[1] + d * Math.sin(f), p[2] - S * d * Math.cos(f) + C * h]; };
    for (let a = 0; a < n; a++) for (let b = 0; b < m; b++) G.cara(z(a, b), z(a + 1, b), z(a + 1, b + 1), z(a, b + 1), c, nada);
  } });
};