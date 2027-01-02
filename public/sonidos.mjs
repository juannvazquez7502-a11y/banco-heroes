// Sonidos hechos al momento con el celular: no hay archivos que bajar.
// Todos usan las mismas cinco notas (do, re, mi, sol, la), así que combinan aunque suenen juntos.
// Los celulares no dejan sonar nada hasta que la persona toca la pantalla una vez.
let ctx = null, sale = null, eco = null, soplo = null, mudo = false, siesta = 0, dormido = false;
// Si nada suena en 20 segundos, el sonido del celular se apaga para no gastar pila. Se prende solo con lo siguiente que suene.
const arrulla = () => { clearTimeout(siesta); siesta = setTimeout(() => { if (ctx?.state === 'running') { dormido = true; ctx.suspend(); } }, 20000); siesta.unref?.(); };
export const silencio = (x) => { mudo = !!x; if (mudo) calla(); if (mudo && ctx) ctx.suspend(); else ctx?.resume(); };
// La salida: todo pasa por un filtro que quita lo chillón, y una parte por un eco corto y suave.
const arma = () => {
  const lim = ctx.createDynamicsCompressor(), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'lowpass'; f.frequency.value = 7200; f.Q.value = 0.3; g.gain.value = 0.62; g.connect(f).connect(lim).connect(ctx.destination); sale = g;
  eco = ctx.createGain(); eco.gain.value = 1; const o = ctx.createBiquadFilter(); o.type = 'lowpass'; o.frequency.value = 2600; eco.connect(o);
  for (const [t, v] of [[0.113, 0.34], [0.197, 0.3]]) { const d = ctx.createDelay(0.5), r = ctx.createGain(); d.delayTime.value = t; r.gain.value = v; o.connect(d); d.connect(r).connect(d); r.connect(f); }
  const n = ctx.sampleRate; soplo = ctx.createBuffer(1, n, n); const x = soplo.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
};
export const despierta = () => {
  if (mudo) return; const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return;
  if (!ctx) { ctx = new A(); arma(); }
  if (ctx.state !== 'running') ctx.resume().catch(() => {}); arrulla();
};
// La escala: 0 es do central, 5 es el do de arriba, -5 el de abajo.
const PASOS = [0, 2, 4, 7, 9], N = (i) => 261.63 * 2 ** (Math.floor(i / 5) + PASOS[((i % 5) + 5) % 5] / 12);
// Una onda con su entrada y su salida suaves. e: cuánto se va al eco. a: a qué tono se desliza.
const onda = (f, t, d, v, { a = 0, e = 0, sube = 0.006, o = 'sine' } = {}) => {
  const T = ctx.currentTime + t + 0.01, w = ctx.createOscillator(), g = ctx.createGain(); w.type = o; w.frequency.setValueAtTime(f, T); if (a) w.frequency.exponentialRampToValueAtTime(a, T + d * 0.85);
  g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(v, T + sube); g.gain.exponentialRampToValueAtTime(0.0001, T + d); w.connect(g); g.connect(sale); if (e) { const z = ctx.createGain(); z.gain.value = e; g.connect(z).connect(eco); } w.start(T); w.stop(T + d + 0.02);
};
// Los instrumentos: marimba de madera, campanita de cristal, colchón de aire, gota y toque suave.
const mar = (i, t = 0, v = 0.5, d = 0.5) => { const f = N(i); onda(f, t, d, v, { e: 0.35 }); onda(f * 3.93, t, d * 0.22, v * 0.2); };
const cri = (i, t = 0, v = 0.3, d = 1.1) => { const f = N(i); onda(f, t, d, v, { e: 0.6 }); onda(f * 2.01, t, d * 0.5, v * 0.28, { e: 0.4 }); };
const aire = (l, t = 0, d = 1.4, v = 0.13) => l.forEach((i) => { onda(N(i), t, d, v, { sube: d * 0.3, e: 0.4 }); onda(N(i) * 1.004, t, d, v * 0.7, { sube: d * 0.35, o: 'triangle' }); });
const gota = (i, t = 0, v = 0.4, d = 0.16) => onda(N(i) * 0.72, t, d, v, { a: N(i) * 1.25, e: 0.5 });
const toque = (t = 0, f = 900, v = 0.4, d = 0.06) => {
  const T = ctx.currentTime + t + 0.01, s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = soplo; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 0.9;
  g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(v, T + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, T + d); s.connect(q).connect(g).connect(sale); s.start(T, Math.random() * 0.4, d + 0.02);
};
// Una brisa que sube o baja: para cambios de lugar y cosas que vuelan.
const brisa = (t, d, a, b, v = 0.3) => {
  const T = ctx.currentTime + t + 0.01, s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = soplo; s.loop = true; q.type = 'bandpass'; q.Q.value = 1.6; q.frequency.setValueAtTime(a, T); q.frequency.exponentialRampToValueAtTime(b, T + d);
  g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(v, T + d * 0.45); g.gain.exponentialRampToValueAtTime(0.0001, T + d); s.connect(q).connect(g); g.connect(sale); s.start(T); s.stop(T + d + 0.02);
};
const bombo = (t = 0, v = 0.7, f = 150) => { onda(f, t, 0.32, v, { a: f * 0.42 }); onda(f * 2, t, 0.12, v * 0.4, { a: f }); toque(t, 500, v * 0.3, 0.05); };
const palmas = (t, v = 0.4) => { toque(t, 1300, v, 0.05); toque(t + 0.011, 1700, v * 0.7, 0.07); };
// Para los estilos de música: la nota por su número, una cuerda y un metal.
const M = (n) => 440 * 2 ** ((n - 69) / 12), cuer = (n, t = 0, v = 0.2, d = 0.3) => { onda(M(n), t, d, v, { e: 0.2, o: 'triangle' }); onda(M(n) * 2, t, d * 0.4, v * 0.25); };
const metal = (n, t = 0, d = 0.3, v = 0.15) => { onda(M(n), t, d, v, { sube: 0.03, o: 'sawtooth', e: 0.25 }); onda(M(n), t, d, v * 0.8, { sube: 0.02 }); };
const S = {
  // El estilo de quien canta: ritmos inventados aquí, de unos 4 segundos. No son canciones de nadie.
  'es-mariachi'() { const q = 0.27; [0, 1, 2, 3].forEach((c) => { const b = [48, 43, 48, 43][c], t = c * 3 * q; cuer(b, t, 0.42, 0.4); [1, 2].forEach((k) => [60, 64, 67].forEach((n) => cuer(n, t + k * q, 0.1, 0.12))); }); [[67, 0, 1], [72, 1, 1], [76, 2, 1], [79, 3, 2], [77, 5, 1], [76, 6, 1], [74, 7, 1], [71, 8, 1], [72, 9, 3]].forEach(([n, t, d]) => { metal(n, t * q, d * q, 0.13); metal(n - (n === 77 || n === 74 ? 3 : 4), t * q, d * q, 0.09); }); },
  'es-reggaeton'() { const s = 0.158; for (let c = 0; c < 3; c++) { const t = c * 8 * s; [0, 2, 4, 6].forEach((k) => bombo(t + k * s, 0.55, 130)); [3, 6].forEach((k) => palmas(t + k * s, 0.5)); [[45, 0], [45, 3], [48, 4], [43, 6]].forEach(([n, k]) => onda(M(n), t + k * s, 0.24, 0.34, { o: 'triangle' })); [[69, 0], [72, 1.5], [76, 3], [74, 4.5], [72, 6]].forEach(([n, k]) => cuer(n, t + k * s, 0.16, 0.2)); } },
  'es-corrido'() { const q = 0.2; for (let c = 0; c < 5; c++) { const t = c * 4 * q, b = [45, 40, 41, 40, 45][c]; metal(b - 12, t, 0.3, 0.3); metal(b - 5, t + 2 * q, 0.26, 0.26); [1, 3].forEach((k) => [69, 72, 76].forEach((n) => cuer(n, t + k * q, 0.11, 0.12))); [[81, 0], [84, 0.5], [83, 1], [81, 1.5], [80, 2], [81, 3]].forEach(([n, k]) => cuer(n - (c % 2 ? 5 : 0), t + k * q, 0.13, 0.22)); } },
  'es-pop'() { const q = 0.25; for (let c = 0; c < 4; c++) { const t = c * 4 * q, b = [48, 55, 57, 53][c]; [0, 2].forEach((k) => bombo(t + k * q, 0.5)); [1, 3].forEach((k) => palmas(t + k * q, 0.4)); [0, 1.5, 2.5].forEach((k) => onda(M(b - 12), t + k * q, 0.2, 0.32, { o: 'triangle' })); [0, 4, 7].forEach((n) => onda(M(b + 12 + (n === 4 && b === 57 ? 3 : n)), t, 0.8, 0.07, { o: 'triangle', sube: 0.03, e: 0.4 })); [[24, 0], [28, 1], [31, 1.5], [28, 2.5], [26, 3]].forEach(([n, k]) => cuer(b + n - (b > 50 ? 12 : 0), t + k * q, 0.14, 0.3)); } },
  'es-balada'() { const q = 0.27; for (let c = 0; c < 4; c++) { const t = c * 4 * q, a = [[48, 55, 64, 67], [45, 52, 60, 64], [41, 53, 57, 65], [43, 55, 59, 62]][c]; a.forEach((n, k) => { cuer(n, t + k * q, 0.24, 1.2); if (k) cuer(n + 12, t + k * q, 0.07, 0.9); }); onda(M([76, 72, 69, 71][c]), t, 1.05, 0.13, { sube: 0.12, e: 0.6 }); } },
  'es-cumbia'() { const q = 0.165; for (let c = 0; c < 6; c++) { const t = c * 4 * q, b = [45, 45, 50, 50, 52, 45][c]; onda(M(b), t, 0.26, 0.42); onda(M(b + 7), t + 2 * q, 0.2, 0.3); onda(M(b + 4), t + 3 * q, 0.2, 0.26); [0, 2, 3].forEach((k) => toque(t + k * q, 3200, k ? 0.13 : 0.24, k ? 0.04 : 0.12)); [1, 3].forEach((k) => gota(3, t + k * q, 0.2, 0.09)); [[69, 0], [72, 1], [76, 2]].forEach(([n, k]) => metal(n + (b - 45), t + k * q, 0.13, 0.08)); } },
  'es-estadio'() { for (let c = 0; c < 4; c++) { const t = c * 1.48; [0, 0.37].forEach((k) => { bombo(t + k, 0.8, 120); bombo(t + k + 0.018, 0.4, 95); toque(t + k, 260, 0.3, 0.09); }); [0, 0.013, 0.027, 0.041].forEach((k, i) => palmas(t + 0.74 + k, 0.5 - i * 0.08)); } },
  // Emojis: cada uno es una melodía cortita con su propio carácter.
  'em-risa'() { [7, 9, 8, 7, 9, 8, 10].forEach((n, i) => { gota(n, i * 0.12, 0.34, 0.13); mar(n, i * 0.12, 0.3, 0.3); }); cri(12, 0.86, 0.22); },
  'em-llora'() { [9, 7, 5, 4].forEach((n, i) => onda(N(n), i * 0.36, 0.62, 0.3, { a: N(n) * 0.94, sube: 0.07, e: 0.6 })); aire([-1, 2], 0, 2, 0.09); [1.55, 1.8, 2.05].forEach((t, i) => gota(10 - i, t, 0.26, 0.2)); },
  'em-enojo'() { [0, 0.17, 0.34].forEach((t, i) => { bombo(t, 0.55 + i * 0.1, 170); mar(-1, t, 0.4, 0.28); }); bombo(0.62, 0.62, 190); mar(-3, 0.62, 0.36, 0.9); mar(-1, 0.62, 0.26, 0.9); brisa(0.72, 0.7, 2600, 700, 0.22); },
  'em-burla'() { [[8, 0], [6, 0.18], [9, 0.36], [8, 0.54], [6, 0.72]].forEach(([n, t]) => { mar(n, t, 0.44, 0.26); gota(n + 5, t, 0.12, 0.09); }); onda(N(10), 1, 0.42, 0.3, { a: N(4), e: 0.5, sube: 0.02 }); },
  'em-aplauso'() { [0, 0.22, 0.44, 0.55, 0.77, 0.99, 1.21, 1.32, 1.54].forEach((t, i) => palmas(t, i % 2 ? 0.42 : 0.6)); [5, 7, 9, 10].forEach((n, i) => mar(n, i * 0.22, 0.32, 0.5)); [10, 12, 14].forEach((n, i) => cri(n, 1 + i * 0.09, 0.2)); },
  'em-susto'() { [5, 7, 9, 10, 12, 14].forEach((n, i) => cri(n, i * 0.05, 0.24, 0.7)); onda(N(10), 0.34, 0.8, 0.22, { a: N(12), sube: 0.05, e: 0.7 }); brisa(0, 0.45, 700, 3400, 0.22); },
  'em-rico'() { [10, 12, 14, 15, 17, 14, 15, 17, 19].forEach((n, i) => cri(n, i * 0.085, 0.24, 0.55)); mar(5, 0, 0.35); mar(9, 0.17, 0.3); aire([5, 7, 9], 0.5, 1.2, 0.07); },
  'em-sueno'() { aire([0, 2, 3], 0, 2.6, 0.12); [9, 7, 5, 7, 5].forEach((n, i) => cri(n, 0.1 + i * 0.42, 0.22, 1)); },
  tic(v = 0) { mar(10 + Math.round(v * 3), 0, 0.24 + v * 0.16, 0.12); toque(0, 1500 + v * 700, 0.12 + v * 0.1, 0.03); }, // el reloj: más agudo cuando ya casi
  golpe() { bombo(0, 0.8, 170); toque(0, 1100, 0.3, 0.05); },
  uy() { onda(N(7), 0, 0.46, 0.34, { a: N(3), sube: 0.03, e: 0.5 }); onda(N(5), 0.03, 0.46, 0.2, { a: N(1), sube: 0.03 }); },
  campana() { [0, 0.22].forEach((t) => { cri(10, t, 0.36, 1.2); cri(12, t, 0.2, 0.9); }); },
  aplauso() { for (let i = 0; i < 16; i++) palmas(i * 0.085 + Math.random() * 0.04, 0.2 + Math.random() * 0.16); [5, 7, 9, 10].forEach((n, i) => mar(n, i * 0.08, 0.34, 0.7)); cri(15, 0.36, 0.2); },
  jalon() { gota(4, 0, 0.36, 0.09); toque(0, 900, 0.16, 0.03); },
  compas(i = 0) { const m = [7, null, 8, 7, 9, 8, 7, 6, 5, null, 7, 5, 8, 7, 6, null][i % 16], b = [-5, null, -2, null, -4, null, -2, null][i % 8]; if (m !== null) mar(m, 0, 0.4, 0.3); if (b !== null) { onda(N(b), 0, 0.26, 0.42); onda(N(b) * 2, 0, 0.16, 0.16); } toque(0, i % 2 ? 4200 : 2400, i % 2 ? 0.07 : 0.12, 0.025); },
  mecha() { brisa(0, 0.5, 3000, 5200, 0.24); [9, 10, 9, 10].forEach((n, i) => mar(n, i * 0.12, 0.34, 0.16)); }, // te cayó la bomba
  pasa() { brisa(0, 0.22, 700, 2600, 0.26); gota(8, 0.05, 0.26, 0.15); }, // algo cambió de manos o voló
  boom() { bombo(0, 1, 190); onda(120, 0.02, 0.9, 0.55, { a: 42 }); brisa(0, 1.1, 1500, 180, 0.6); [2, 0, -1].forEach((n, i) => mar(n, 0.1 + i * 0.09, 0.3, 0.9)); [12, 10, 9, 7].forEach((n, i) => cri(n, 0.55 + i * 0.1, 0.12, 0.6)); },
  entra() { mar(7, 0, 0.42); mar(10, 0.09, 0.46, 0.7); cri(14, 0.18, 0.24, 1); }, // cayó lana
  sale() { mar(10, 0, 0.36, 0.35); mar(7, 0.1, 0.36, 0.55); brisa(0, 0.3, 1000, 2800, 0.12); }, // salió una transferencia
  paga() { mar(7, 0, 0.42, 0.4); mar(5, 0.17, 0.42, 0.4); mar(3, 0.34, 0.46, 0.9); aire([-2, 0], 0.3, 0.9, 0.08); }, // toca pagar
  compra() { gota(10, 0, 0.3, 0.09); mar(5, 0.07, 0.36); mar(7, 0.15, 0.36); mar(9, 0.23, 0.38, 0.7); [14, 15].forEach((n, i) => cri(n, 0.33 + i * 0.08, 0.24)); }, // es tuya
  bueno() { [5, 7, 8, 10].forEach((n, i) => mar(n, i * 0.085, 0.42, 0.55)); cri(15, 0.36, 0.24, 1.2); aire([5, 7, 8], 0.3, 1, 0.06); },
  malo() { [6, 5, 3].forEach((n, i) => mar(n, i * 0.2, 0.42, 0.5)); onda(N(1), 0.6, 0.9, 0.34, { a: N(1) * 0.94, sube: 0.03, e: 0.5 }); },
  bote() { for (let i = 0; i < 12; i++) mar(5 + i, i * 0.065, 0.32, 0.6); [15, 17, 19, 17, 20].forEach((n, i) => cri(n, 0.8 + i * 0.12, 0.24)); aire([5, 7, 8, 10], 0.75, 1.6, 0.09); },
  // Redoble suave, melodía y palmas para el podio.
  gana() { for (let i = 0; i < 26; i++) toque(i * 0.094, 420, 0.08 + i * 0.011, 0.07); aire([0, 3], 0.4, 2.2, 0.07); [[5, 2.5], [5, 2.66], [7, 2.82], [8, 3], [10, 3.3], [9, 3.52], [12, 3.74]].forEach(([n, t], i) => { mar(n, t, 0.48, i > 5 ? 1.4 : 0.45); cri(n + 5, t, 0.12, 0.8); }); aire([5, 7, 8, 10], 3.74, 2.2, 0.11); [15, 17, 18, 20].forEach((n, i) => cri(n, 3.9 + i * 0.12, 0.2, 1.4)); for (let i = 0; i < 24; i++) palmas(4 + i * 0.1 + Math.random() * 0.05, 0.2); },
  reto() { [0, 0.16, 0.32].forEach((t) => { mar(5, t, 0.42, 0.2); bombo(t, 0.3, 160); }); mar(8, 0.5, 0.46, 0.7); cri(13, 0.5, 0.2); },
  castigo() { [8, 6, 5].forEach((n, i) => mar(n, i * 0.18, 0.4, 0.4)); mar(1, 0.56, 0.5, 1); aire([-4, -2], 0.5, 1.2, 0.12); },
  evento() { [5, 7, 8, 10, 12, 13, 15, 17].forEach((n, i) => mar(n, i * 0.07, 0.34, 0.5)); [15, 17, 18].forEach((n) => cri(n, 0.62, 0.16, 1.4)); aire([5, 8, 10], 0.5, 1.4, 0.08); },
  camina() { [0, 0.16, 0.32, 0.48].forEach((t, i) => { mar(4 + i, t, 0.26, 0.16); toque(t, 520, 0.2, 0.04); }); }, // la ficha de madera, casilla por casilla
  // La entrada de cada grupo de eventos.
  foco() { aire([-5, -2, 2], 0, 2, 0.16); toque(0.1, 1500, 0.5, 0.05); toque(0.5, 1500, 0.5, 0.05); [4, 6, 4, 7].forEach((n, i) => mar(n, 0.7 + i * 0.2, 0.34, 0.3)); cri(14, 1.5, 0.26, 1.4); gota(12, 1.72, 0.3); },
  feria() { [5, 8, 10, 8, 5, 8, 10, 8, 12, 10, 8, 10, 15].forEach((n, i) => { mar(n, i * 0.115, 0.34, 0.22); if (i % 2) mar(n - 5, i * 0.115, 0.16, 0.2); }); for (let i = 0; i < 12; i++) cri(12 + ((i * 3) % 8), 0.25 + i * 0.11, 0.09, 0.35); bombo(0, 0.3, 160); cri(20, 1.52, 0.24, 1.2); },
  tele() { bombo(0, 0.4, 170); [[5, 0], [5, 0.14], [7, 0.28], [8, 0.42], [10, 0.66], [8, 0.8], [12, 0.98]].forEach(([n, t]) => { mar(n, t, 0.42, 0.4); mar(n + 5, t, 0.16, 0.3); }); aire([5, 7, 8, 10], 1, 1.4, 0.11); [15, 17, 20].forEach((n, i) => cri(n, 1.08 + i * 0.09, 0.22, 1.1)); },
  todosd() { [0, 0.09, 0.17, 0.28, 0.36, 0.5, 0.62, 0.8, 0.94, 1.08].forEach((t, i) => { toque(t, 900 + (i % 4) * 230, 0.55 - i * 0.03, 0.05); mar([5, 7, 6, 8][i % 4], t, 0.2, 0.09); }); [5, 8, 10].forEach((n, i) => mar(n, 1.2 + i * 0.09, 0.42, 0.7)); },
  aguila() { onda(N(14), 0, 0.5, 0.26, { a: N(18), sube: 0.03, e: 0.7 }); onda(N(17), 0.42, 0.75, 0.26, { a: N(11), sube: 0.03, e: 0.7 }); brisa(0, 1.2, 500, 3200, 0.26); [5, 7, 10].forEach((n, i) => mar(n, 1.05 + i * 0.13, 0.4, 0.5)); }, // un águila que pasa volando
  recreo() { for (let i = 0; i < 16; i++) { cri(i % 2 ? 13 : 15, i * 0.055, 0.2, 0.22); } [5, 7, 8, 7, 10, 8, 12].forEach((n, i) => { mar(n, 0.95 + i * 0.13, 0.42, 0.3); if (!(i % 2)) palmas(0.95 + i * 0.13, 0.3); }); }, // la campana del recreo
  cortina() { [0, 0.3, 0.6].forEach((t, i) => { brisa(t, 0.24, 900, 3000, 0.22); mar(5 + i * 2, t + 0.16, 0.42, 0.35); }); [10, 12, 9, 13].forEach((n, i) => cri(n, 1 + i * 0.14, 0.24, 0.8)); }, // tres tarjetas que se voltean
  urna() { [0, 0.24, 0.48].forEach((t) => { brisa(t, 0.16, 2600, 900, 0.2); toque(t + 0.17, 420, 0.4, 0.06); }); [5, 7, 10].forEach((n, i) => mar(n, 0.8 + i * 0.16, 0.4, 0.5)); cri(15, 1.3, 0.24, 1.2); },
  versus() { brisa(0, 0.5, 260, 2600, 0.36); bombo(0.5, 0.9, 190); onda(120, 0.5, 0.8, 0.45, { a: 44 }); [0, 3].forEach((n) => mar(n, 0.52, 0.36, 1)); [0.86, 1.06, 1.26].forEach((t, i) => { bombo(t, 0.3, 150); mar(5 + i * 2, t, 0.34, 0.3); }); },
  portal() { brisa(0.1, 1.3, 500, 3200, 0.34); for (let i = 0; i < 18; i++) cri(10 + ((i * 3) % 10), 0.15 + i * 0.12, 0.07 + i * 0.004, 0.5); aire([-5, 0, 3], 0.1, 2.2, 0.14); brisa(1.4, 0.9, 3000, 600, 0.28); bombo(2.35, 0.55, 150); [5, 8, 10].forEach((n, i) => mar(n, 2.37 + i * 0.05, 0.4, 1)); }, // aro de luz
  puerta() { aire([0, 3, 5], 0.1, 2.2, 0.14); [5, 7, 8, 10].forEach((n, i) => cri(n, 0.5 + i * 0.1, 0.26, 1.2)); [1.3, 1.52, 1.74, 1.96].forEach((t, i) => mar(3 + i, t, 0.3, 0.25)); brisa(2, 0.7, 700, 3000, 0.28); [10, 12, 15].forEach((n, i) => cri(n, 2.38 + i * 0.06, 0.24, 1.2)); }, // puerta de luz
  gemas() { [5, 6, 7, 8, 9, 10].forEach((n, i) => { mar(n, i * 0.085, 0.34, 0.5); cri(n + 5, i * 0.085, 0.14, 0.5); }); aire([5, 7, 8, 10], 0.5, 1.6, 0.11); cri(17, 0.6, 0.2, 1.5); }, // seis gemas y su destello
  doom() { aire([-5, -4, -1], 0, 1.8, 0.2); [4, 3, 1].forEach((n, i) => mar(n, 0.12 + i * 0.18, 0.36, 0.7)); bombo(0.58, 0.8, 160); brisa(0.55, 1, 1800, 300, 0.3); }, // llega algo serio
  bruja() { onda(N(0), 0, 0.8, 0.26, { a: N(7), sube: 0.1, e: 0.6 }); brisa(0, 0.6, 600, 2800, 0.24); [9, 7, 11, 9, 13].forEach((n, i) => cri(n, 0.55 + i * 0.13, 0.22, 0.9)); aire([-1, 2, 4], 0.5, 1.3, 0.1); }, // magia
  choque() { brisa(0, 0.6, 300, 2400, 0.32); bombo(0.55, 1, 180); onda(110, 0.55, 0.8, 0.45, { a: 48 }); mar(0, 0.56, 0.45, 1.1); mar(3, 0.56, 0.4, 1.1); [0.95, 1.15, 1.35].forEach((t, i) => mar(5 + i, t, 0.34, 0.4)); }, // cae el letrero
  // Te toca: tres notas suaves que suben.
  tetoca() { [5, 7, 10].forEach((n, i) => mar(n, i * 0.13, 0.34, 0.6)); cri(15, 0.42, 0.16, 1); },
  // La incursión: los planetas se acercan, chocan, y las tarjetas se vuelven una.
  incur() { aire([-5, -4, 0], 0, 2.8, 0.2); brisa(0.2, 2.5, 240, 3200, 0.42); [0, 0.5, 0.95, 1.35, 1.7, 2, 2.25, 2.45].forEach((t, i) => { mar(-3 + (i % 2), t, 0.26 + i * 0.03, 0.3); bombo(t, 0.22 + i * 0.05, 150); }); for (let i = 0; i < 9; i++) cri(10 + ((i * 3) % 8), 1.1 + i * 0.17, 0.09, 0.4); },
  incurb() { bombo(0, 1, 190); onda(120, 0.01, 1, 0.55, { a: 40 }); brisa(0, 1.2, 2400, 200, 0.55); [0, 3, 5].forEach((n) => mar(n, 0.02, 0.3, 1.2)); [17, 15, 14, 12, 10].forEach((n, i) => cri(n, 0.25 + i * 0.09, 0.14, 0.8)); },
  incurc() { toque(0, 1500, 0.6, 0.06); bombo(0, 0.45, 170); [5, 7, 8, 10, 12].forEach((n, i) => mar(n, 0.05 + i * 0.08, 0.4, 0.7)); [15, 17, 20].forEach((n, i) => cri(n, 0.5 + i * 0.1, 0.24, 1.5)); aire([5, 7, 8, 10], 0.45, 1.7, 0.1); },
  carta() { brisa(0, 0.16, 1600, 3600, 0.24); mar(9, 0.12, 0.26, 0.25); },
  dados() { [0, 0.1, 0.19, 0.33, 0.46, 0.64, 0.86, 1.12, 1.3].forEach((t, i) => { toque(t, 1000 + (i % 3) * 260, 0.6 - i * 0.045, 0.05); mar([5, 7, 6][i % 3], t, 0.2 - i * 0.012, 0.09); }); },
  // Los toques se van separando igual que la ruleta va frenando.
  ruleta(ms = 4200) { const n = 38; for (let i = 0; i < n; i++) { const t = (ms / 1000) * (1 - (1 - i / n) ** (1 / 3)); mar(10 + (i % 3), t, 0.17, 0.09); toque(t, 1900, 0.12, 0.025); } },
  turno() { mar(8, 0, 0.36, 0.35); cri(12, 0.1, 0.26, 0.9); },
  cobran() { mar(9, 0, 0.42, 0.3); mar(9, 0.16, 0.42, 0.3); mar(6, 0.32, 0.44, 0.8); },
  subasta() { [0, 0.22].forEach((t) => { mar(0, t, 0.6, 0.2); toque(t, 800, 0.5, 0.06); }); cri(10, 0.42, 0.22); },
  carcel() { [4, 3, 1].forEach((n, i) => mar(n, i * 0.13, 0.42, 0.35)); bombo(0.4, 0.8, 150); mar(-2, 0.4, 0.5, 1); },
};
// Cada tema suena a lo suyo cuando entra o sale dinero y cuando llegas a su tablero.
const rasga = (l, t = 0, v = 0.26, d = 0.8) => l.forEach((n, i) => { onda(N(n), t + i * 0.026, d, v, { o: 'triangle', e: 0.4 }); onda(N(n) * 2, t + i * 0.026, d * 0.35, v * 0.3); });
const TS = {
  mex: { entra() { rasga([0, 2, 3, 5, 7]); mar(10, 0.17, 0.4); mar(12, 0.27, 0.42, 0.8); }, sale() { rasga([7, 5, 3, 2], 0, 0.22, 0.6); }, llega() { rasga([0, 2, 3, 5]); [8, 8, 10, 12].forEach((n, i) => mar(n, 0.2 + [0, 0.13, 0.26, 0.45][i], 0.42, i > 2 ? 0.9 : 0.35)); rasga([0, 3, 5, 7, 8], 0.66, 0.22, 1.2); } },
  fut: { entra() { [8, 10, 12, 15].forEach((n, i) => cri(n, i * 0.055, 0.28, 0.6)); }, sale() { [12, 10, 8].forEach((n, i) => cri(n, i * 0.07, 0.26, 0.45)); }, llega() { brisa(0, 0.6, 400, 3000, 0.26); aire([0, 3, 5], 0.1, 1.6, 0.12); [8, 10, 12, 15].forEach((n, i) => cri(n, 0.45 + i * 0.08, 0.26, 1)); } },
  com: { entra() { bombo(0, 0.45, 170); mar(7, 0.05, 0.42); mar(10, 0.13, 0.46, 0.8); cri(15, 0.2, 0.18); }, sale() { gota(9, 0, 0.3, 0.12); mar(5, 0.1, 0.4, 0.5); brisa(0, 0.25, 900, 2400, 0.14); }, llega() { brisa(0, 0.4, 500, 2800, 0.3); bombo(0.34, 0.8, 175); [0, 3, 5, 8].forEach((n, i) => mar(n, 0.36 + i * 0.04, 0.4, 1.1)); cri(13, 0.6, 0.22); } },
  via: { entra() { cri(12, 0, 0.32, 0.9); cri(10, 0.14, 0.32, 1.1); }, sale() { cri(10, 0, 0.28, 0.7); cri(8, 0.13, 0.28, 0.9); }, llega() { [8, 9, 10, 12].forEach((n, i) => cri(n, i * 0.17, 0.32, 1.2)); aire([3, 5], 0, 1.5, 0.08); } },
};
let tema = ''; export const ambiente = (k) => { tema = k; };
export const SONIDOS = Object.keys(S), POR_TEMA = Object.fromEntries(Object.entries(TS).map(([k, l]) => [k, Object.keys(l)]));
// Lee una pista en voz alta con la voz del celular. No imita a nadie.
// La voz grabada: un audio por nombre en voz/. Se pide antes con trae y suena con voz. Si no llegó, dice false.
const VOZ = new Map(); let dice = null;
export const clave = (n) => n.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
export const trae = (n) => { const k = clave(n); if (!VOZ.has(k)) { VOZ.set(k, null); fetch(`voz/${k}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject())).then((b) => VOZ.set(k, b), () => VOZ.delete(k)); } };
export const voz = (n) => { const b = VOZ.get(clave(n)); if (mudo || !b) return false; despierta(); if (!ctx) return false; const c = {}; calla(); dice = c; const va = () => ctx.decodeAudioData(b.slice(0)).then((z) => { if (dice !== c || mudo) return; const s = ctx.createBufferSource(); s.buffer = z; s.connect(ctx.destination); s.start(); c.s = s; });
  (ctx.state === 'running' ? va() : ctx.resume().then(() => { dormido = false; return va(); })).catch(() => {}); return true; };
// El narrador. Cada frase trae la hora en que empieza (performance.now), la misma en todos los celulares.
// Si un celular va tarde, entra a media frase para ir parejo con los demás. Si falta un audio, la lee la voz del celular.
let filaN = [], libreN = performance.now(); const HECHO = new Map();
const audioN = async (k) => { if (HECHO.has(k)) return HECHO.get(k); trae(k); for (let i = 0; i < 40 && VOZ.has(k) && !VOZ.get(k); i++) await new Promise((r) => setTimeout(r, 60)); const b = VOZ.get(k); if (!b || !ctx) return null; const z = await ctx.decodeAudioData(b.slice(0)); HECHO.set(k, z); return z; };
const suenaN = async (c) => {
  const lee = () => { const v = c.en - performance.now(); if (v < -2500 || !globalThis.speechSynthesis) return; c.t = setTimeout(() => { if (c.no || mudo) return; try { const u = lectora(c.x); u.rate = 1.05; c.u = u; speechSynthesis.speak(u); } catch {} }, Math.max(0, v)); };
  if (!c.cl.length) return lee(); despierta(); if (!ctx) return lee();
  try {
    if (ctx.state !== 'running') { await ctx.resume(); dormido = false; } const l = await Promise.all(c.cl.map(audioN)); if (c.no || mudo) return; if (!l.every(Boolean)) return lee();
    let t = ctx.currentTime + (c.en - performance.now()) / 1000 - (ctx.outputLatency || 0); c.l = [];
    for (const [i, z] of l.entries()) { const s = ctx.createBufferSource(), tarde = Math.max(0, ctx.currentTime + 0.02 - t); s.buffer = z; s.clave = c.cl[i]; s.connect(ctx.destination); if (tarde < z.duration) { s.start(t + tarde, tarde); c.l.push(s); } t += c.ds[i] ? c.ds[i] / 1000 : z.duration; }
  } catch { if (!c.no) lee(); }
};
// dura: cuánto dura la frase en ms. Sale de la lista de audios, no del celular, para que la que sigue empiece igual en todos.
export const relata = (cl, x, en = performance.now(), dura = 700 + x.length * 72, justo = 0, ds = []) => { if (mudo || !x || document.hidden) return null; if (justo && libreN > en + 700) return null; const c = { cl, x, ds, pide: en, en: Math.max(en, libreN) }; c.fin = c.en + dura + 150; libreN = c.fin; filaN = filaN.filter((q) => q.en + 20000 > performance.now()).concat(c); suenaN(c); return c; };
// Quita una frase que ya no viene al caso, sin tocar las demás.
export const quitaN = (c) => { if (Array.isArray(c)) return c.forEach(quitaN); if (!c || c.no) return; c.no = 1; clearTimeout(c.t); for (const s of c.l || []) try { s.stop(); } catch {} filaN = filaN.filter((q) => q !== c); libreN = Math.max(0, ...filaN.map((q) => q.fin)); };
// Si el narrador va atrasado, salta lo viejo que aún no decía y cuenta lo nuevo.
export const alCorriente = (en) => { for (const c of [...filaN]) if (c.pide < en && c.en >= en) quitaN(c); };
export const alistaVoz = (l) => { for (const k of l) if (k[0] !== '_') trae(k); };
export const calla = () => { libreN = 0; for (const c of filaN) { c.no = 1; clearTimeout(c.t); for (const s of c.l || []) try { s.stop(); } catch {} } filaN = []; try { dice?.s?.stop(); } catch {} dice = null; try { globalThis.speechSynthesis?.cancel(); } catch {} };
const lectora = (t) => { const u = new SpeechSynthesisUtterance(t), l = speechSynthesis.getVoices(); u.voice = l.find((z) => /es[-_]MX/i.test(z.lang)) || l.find((z) => /es[-_](US|419)/i.test(z.lang)) || l.find((z) => /^es/i.test(z.lang)) || null; u.lang = u.voice?.lang || 'es-MX'; return u; };
export const habla = (t) => { if (mudo || !t || !globalThis.speechSynthesis) return; try { calla(); const u = lectora(t); u.rate = 0.95; speechSynthesis.speak(u); } catch {} };
export const suena = (k, x) => { const f = TS[tema]?.[k] || S[k]; if (mudo || !f) return false; despierta(); if (dormido && ctx) { const t = performance.now(); ctx.resume().then(() => { dormido = false; if (mudo) ctx.suspend(); else if (performance.now() - t < 600) f(x); }).catch(() => {}); return true; } if (!ctx || ctx.state !== 'running') return false; try { f(x); return true; } catch { return false; } };

// Qué suena para mí al ver el resultado. dif: cuánto cambió mi saldo. triste: me cobraron o me descontaron.
export const cualSuena = (ev, yo, dif, triste) => {
  if (ev.lin.some((x) => x.e?.k === 'papa' && x.e.fase === 'pierde')) return 'boom';
  const l = ev.lin || [], k = l.map((x) => x.k); if (ev.rueda?.k === 'loteria' && ev.rueda.i === 7) return 'bote';
  if (l.some((x) => / va a la (Súper )?[Cc]árcel/.test(x.m))) return 'carcel';
  if (k.includes('crisis') && dif <= 0) return 'malo'; if (k.includes('auge') && dif >= 0) return 'bueno';
  if (k.includes('compra') && (dif <= 0 || ev.de === yo)) return 'compra';
  if (dif > 0) return 'entra'; if (dif < 0) return triste ? 'paga' : 'sale';
  return k.includes('subasta') ? 'subasta' : k.length ? 'turno' : '';
};
