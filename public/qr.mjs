// QR versión 5, corrección L, máscara 0: alcanza para enlaces de hasta 106 caracteres.
export const qr = (texto) => {
  const N = 37, by = [...new TextEncoder().encode(texto)];
  if (by.length > 106) return null;
  const bits = [], pon = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >> i) & 1); };
  pon(4, 4); pon(by.length, 8); by.forEach((b) => pon(b, 8));
  pon(0, Math.min(4, 864 - bits.length)); while (bits.length % 8) bits.push(0);
  const d = []; for (let i = 0; i < bits.length; i += 8) d.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let i = 0; d.length < 108; i++) d.push(i % 2 ? 17 : 236);
  // Reed-Solomon, 26 bytes de corrección
  const E = [], L = []; for (let i = 0, x = 1; i < 255; i++) { E[i] = x; L[x] = i; x <<= 1; if (x > 255) x ^= 285; }
  const mul = (a, b) => (a && b ? E[(L[a] + L[b]) % 255] : 0);
  let g = [1]; for (let i = 0; i < 26; i++) { const h = [...g, 0]; g.forEach((v, j) => { h[j + 1] ^= mul(v, E[i]); }); g = h; }
  const r = [...d, ...Array(26).fill(0)];
  for (let i = 0; i < 108; i++) { const f = r[i]; if (f) g.forEach((v, j) => { r[i + j] ^= mul(v, f); }); }
  const todo = [...d, ...r.slice(108)].flatMap((b) => [7, 6, 5, 4, 3, 2, 1, 0].map((i) => (b >> i) & 1));
  const m = Array.from({ length: N }, () => Array(N).fill(null));
  const caja = (y, x, n, f) => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (m[y + i]?.[x + j] !== undefined) m[y + i][x + j] = f(i, j); };
  for (const [y, x] of [[0, 0], [0, N - 7], [N - 7, 0]]) {
    caja(y - 1, x - 1, 9, () => 0);
    caja(y, x, 7, (i, j) => +(i % 6 === 0 || j % 6 === 0 || (i > 1 && i < 5 && j > 1 && j < 5)));
  }
  caja(28, 28, 5, (i, j) => +(i % 4 === 0 || j % 4 === 0 || (i === 2 && j === 2)));
  for (let i = 8; i < N - 8; i++) m[6][i] = m[i][6] = +(i % 2 === 0);
  m[N - 8][8] = 1;
  const F = [...'111011111000100'].map(Number);
  F.forEach((b, i) => {
    if (i < 6) m[8][i] = b; else if (i === 6) m[8][7] = b; else if (i === 7) m[8][8] = b; else if (i === 8) m[7][8] = b; else m[14 - i][8] = b;
    if (i < 7) m[N - 1 - i][8] = b; else m[8][N - 15 + i] = b;
  });
  let k = 0, sube = true;
  for (let x = N - 1; x > 0; x -= 2) {
    if (x === 6) x--;
    for (let s = 0; s < N; s++) { const y = sube ? N - 1 - s : s; for (const c of [x, x - 1]) if (m[y][c] === null) m[y][c] = (todo[k++] || 0) ^ +((y + c) % 2 === 0); }
    sube = !sube;
  }
  return m;
};
export const qrSvg = (texto) => {
  const m = qr(texto); if (!m) return '';
  let p = ''; m.forEach((f, y) => f.forEach((v, x) => { if (v) p += `M${x + 4} ${y + 4}h1v1h-1z`; }));
  return `<svg class="qr" viewBox="0 0 45 45" role="img" aria-label="Código QR"><path fill="#fff" d="M0 0h45v45H0z"/><path fill="#000" d="${p}" shape-rendering="crispEdges"/></svg>`;
};
