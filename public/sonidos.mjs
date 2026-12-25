// Sonidos hechos al momento con el celular: no hay archivos que bajar.
// Los celulares no dejan sonar nada hasta que la persona toca la pantalla una vez.
let ctx = null, sale = null, mudo = false, siesta = 0, dormido = false;
// Si nada suena en 20 segundos, el sonido del celular se apaga para no gastar pila. Se prende solo con lo siguiente que suene.
const arrulla = () => { clearTimeout(siesta); siesta = setTimeout(() => { if (ctx?.state === 'running') { dormido = true; ctx.suspend(); } }, 20000); siesta.unref?.(); };
export const silencio = (x) => { mudo = !!x; if (mudo && ctx) ctx.suspend(); else ctx?.resume(); };
export const despierta = () => {
  if (mudo) return; const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return;
  if (!ctx) { ctx = new A(); sale = ctx.createDynamicsCompressor(); const g = ctx.createGain(); g.gain.value = 0.5; g.connect(sale).connect(ctx.destination); sale = g; }
  if (ctx.state !== 'running') ctx.resume().catch(() => {}); arrulla();
};
// Una nota: frecuencia, cuándo empieza, cuánto dura, forma de onda, volumen y a qué frecuencia se desliza.
const nota = (f, t = 0, d = 0.18, o = 'sine', v = 0.5, a = 0) => {
  const T = ctx.currentTime + t + 0.01, w = ctx.createOscillator(), g = ctx.createGain(); w.type = o; w.frequency.setValueAtTime(f, T); if (a) w.frequency.exponentialRampToValueAtTime(a, T + d);
  g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(v, T + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, T + d); w.connect(g).connect(sale); w.start(T); w.stop(T + d + 0.02);
};
// Un golpe seco: ruido corto filtrado (dados, cartas, clic de la ruleta).
const golpe = (t = 0, d = 0.05, f = 1800, v = 0.5) => {
  const n = Math.ceil(ctx.sampleRate * d), b = ctx.createBuffer(1, n, ctx.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; g.gain.value = v; s.connect(q).connect(g).connect(sale); s.start(ctx.currentTime + t + 0.01);
};
// Una voz de caricatura: un zumbido que pasa por los tonos de una vocal.
const VOCAL = { a: [[820, 1], [1250, 0.7], [2700, 0.3]], e: [[480, 1], [1900, 0.6], [2600, 0.3]], u: [[340, 1], [820, 0.5]] };
const voz = (t, d, f, a, l = 'a', v = 0.9) => {
  const T = ctx.currentTime + t + 0.01, w = ctx.createOscillator(), g = ctx.createGain(); w.type = 'sawtooth'; w.frequency.setValueAtTime(f, T); w.frequency.exponentialRampToValueAtTime(a, T + d);
  g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(v, T + Math.min(0.03, d / 4)); g.gain.setValueAtTime(v, T + d * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, T + d);
  for (const [q, k] of VOCAL[l]) { const b = ctx.createBiquadFilter(), z = ctx.createGain(); b.type = 'bandpass'; b.frequency.value = q; b.Q.value = 5; z.gain.value = k; w.connect(b).connect(z).connect(g); } g.connect(sale); w.start(T); w.stop(T + d + 0.02);
};
const S = {
  'em-risa'() { [440, 494, 466, 440, 415, 392, 349, 330].forEach((f, i) => { golpe(i * 0.15, 0.05, 1700, 0.35); voz(i * 0.15 + 0.035, 0.105, f * 1.08, f * 0.9); }); },
  'em-llora'() { voz(0, 0.75, 520, 392); voz(0.85, 0.16, 466, 523, 'u'); voz(1.05, 0.8, 494, 330); [1.95, 2.15].forEach((t) => { golpe(t, 0.05, 1200, 0.3); voz(t + 0.03, 0.09, 440, 494, 'u'); }); },
  'em-enojo'() { [0, 0.05].forEach((x) => voz(x, 0.9, 118 + x * 200, 92, 'e', 1)); golpe(0.7, 0.6, 5200, 0.7); golpe(0.72, 0.6, 3400, 0.5); golpe(0.7, 0.12, 160, 1); },
  'em-burla'() { [[392, 0], [392, 0.2], [330, 0.4], [440, 0.6], [392, 0.8], [330, 1]].forEach(([f, t], i) => voz(t, i > 4 ? 0.34 : 0.17, f, f, 'e')); golpe(1.42, 0.3, 420, 0.9); nota(150, 1.42, 0.3, 'sawtooth', 0.22, 95); },
  'em-aplauso'() { for (let i = 0; i < 46; i++) { const t = i < 6 ? i * 0.17 : 1 + Math.random() * 1.1; golpe(t, 0.035, 1300 + Math.random() * 1200, i < 6 ? 0.9 : 0.5); } },
  'em-susto'() { voz(0, 0.12, 392, 440, 'u'); voz(0.16, 0.95, 660, 1050); nota(1400, 0.16, 0.9, 'sine', 0.1, 1900); },
  'em-rico'() { golpe(0, 0.04, 3200, 0.6); golpe(0.08, 0.05, 2400, 0.6); [1976, 2637].forEach((f, i) => nota(f, 0.14 + i * 0.09, 0.5, 'sine', 0.34)); for (let i = 0; i < 9; i++) { nota(2349 + (i % 4) * 330, 0.55 + i * 0.1, 0.14, 'triangle', 0.2); golpe(0.55 + i * 0.1, 0.03, 4200, 0.18); } },
  'em-sueno'() { [0, 1.35].forEach((t) => { for (let i = 0; i < 9; i++) golpe(t + i * 0.065, 0.06, 260 + i * 12, 0.9); nota(72, t, 0.6, 'sawtooth', 0.16, 88); nota(880, t + 0.7, 0.5, 'sine', 0.14, 520); }); },
  tic(v = 0) { golpe(0, 0.022, 2300 + v * 1500, 0.55 + v * 0.4); nota(760 + v * 760, 0, 0.05, 'square', 0.09 + v * 0.1); }, // el reloj de la bomba: más agudo y fuerte cuando ya casi
  golpe() { golpe(0, 0.09, 260, 1); golpe(0, 0.04, 1500, 0.7); nota(150, 0, 0.12, 'sine', 0.6, 60); },
  uy() { voz(0, 0.5, 300, 220, 'u', 0.5); voz(0.04, 0.5, 380, 260, 'u', 0.4); golpe(0, 0.5, 700, 0.12); },
  campana() { [0, 0.2].forEach((t) => { nota(1480, t, 0.7, 'sine', 0.4); nota(2217, t, 0.5, 'sine', 0.22); nota(3340, t, 0.3, 'sine', 0.1); golpe(t, 0.02, 3000, 0.5); }); },
  aplauso() { for (let i = 0; i < 34; i++) golpe(Math.random() * 1.3, 0.035, 1300 + Math.random() * 1300, 0.45); [0, 0.08].forEach((t) => voz(t, 0.7, 420 + t * 900, 620, 'e', 0.3)); },
  jalon() { golpe(0, 0.03, 900, 0.5); nota(210, 0, 0.06, 'triangle', 0.35, 150); },
  compas(i = 0) { const m = [659, 0, 784, 659, 880, 784, 659, 587, 523, 0, 659, 523, 784, 659, 587, 0][i % 16], b = [131, 0, 196, 0, 175, 0, 196, 0][i % 8]; if (m) { nota(m, 0, 0.15, 'triangle', 0.34); nota(m * 2, 0, 0.08, 'sine', 0.1); } if (b) nota(b, 0, 0.17, 'sine', 0.5); golpe(0, 0.025, i % 2 ? 5200 : 3000, i % 2 ? 0.18 : 0.3); },
  mecha() { for (let i = 0; i < 9; i++) golpe(i * 0.05, 0.05, 4200 + (i % 3) * 900, 0.3); [880, 1175, 880, 1175].forEach((f, i) => nota(f, i * 0.11, 0.1, 'square', 0.14)); }, // te cayó la bomba
  pasa() { nota(520, 0, 0.16, 'sine', 0.28, 980); golpe(0.13, 0.04, 1500, 0.4); }, // la bomba cambió de manos
  boom() { golpe(0, 0.9, 130, 1); golpe(0, 0.5, 420, 0.9); golpe(0.03, 1.1, 900, 0.45); nota(120, 0, 0.8, 'sine', 0.8, 32); nota(70, 0.05, 1, 'triangle', 0.5, 28); for (let i = 0; i < 8; i++) golpe(0.5 + i * 0.09, 0.04, 1500 + (i % 4) * 500, 0.22); },
  entra() { nota(1047, 0, 0.16, 'sine', 0.5); nota(1568, 0.1, 0.4, 'sine', 0.5); nota(3136, 0.1, 0.25, 'sine', 0.1); }, // cayó lana
  sale() { nota(880, 0, 0.14, 'sine', 0.45); nota(587, 0.11, 0.3, 'sine', 0.45); }, // salió una transferencia
  paga() { nota(392, 0, 0.24, 'triangle', 0.5); nota(330, 0.2, 0.26, 'triangle', 0.5); nota(262, 0.42, 0.6, 'triangle', 0.5, 233); }, // toca pagar
  compra() { golpe(0, 0.04, 3200, 0.5); golpe(0.07, 0.05, 2400, 0.5); [1319, 1760, 2637].forEach((f, i) => nota(f, 0.12 + i * 0.07, 0.34, 'sine', 0.34)); }, // caja registradora
  bueno() { [784, 988, 1175, 1568].forEach((f, i) => nota(f, i * 0.09, 0.26, 'triangle', 0.45)); nota(2349, 0.4, 0.5, 'sine', 0.2); },
  malo() { [466, 440, 415].forEach((f, i) => nota(f, i * 0.23, 0.22, 'sawtooth', 0.17)); nota(392, 0.69, 0.75, 'sawtooth', 0.17, 330); },
  bote() { [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => nota(f, i * 0.085, 0.4, 'triangle', 0.4)); for (let i = 0; i < 14; i++) nota(2093 + (i % 5) * 262, 0.65 + i * 0.065, 0.16, 'sine', 0.16); },
  // Redoble, fanfarria y aplausos para el podio.
  gana() { for (let i = 0; i < 44; i++) golpe(i * 0.055, 0.05, 420, 0.25 + i * 0.012); [[523, 2.5], [523, 2.66], [523, 2.82], [698, 2.98], [880, 3.3], [784, 3.5], [1047, 3.72]].forEach(([f, t], i) => { nota(f, t, i > 5 ? 1.3 : 0.24, 'triangle', 0.5); nota(f / 2, t, i > 5 ? 1.3 : 0.24, 'sawtooth', 0.1); }); [1319, 1568, 2093].forEach((f) => nota(f, 3.72, 1.3, 'sine', 0.2)); for (let i = 0; i < 70; i++) golpe(3.8 + Math.random() * 2.6, 0.03, 1500 + Math.random() * 1800, 0.22); },
  reto() { [0, 0.18, 0.36].forEach((t) => { nota(660, t, 0.12, 'square', 0.12); golpe(t, 0.05, 900, 0.5); }); nota(990, 0.56, 0.4, 'square', 0.14); },
  castigo() { [392, 370, 349, 262].forEach((f, i) => nota(f, i * 0.2, i > 2 ? 0.9 : 0.2, 'triangle', 0.42, i > 2 ? 175 : f)); golpe(0.6, 0.25, 180, 0.9); },
  evento() { for (let i = 0; i < 16; i++) nota(784 * 2 ** ([0, 4, 7, 12, 16, 19, 24, 28][i % 8] / 12), i * 0.05, 0.22, 'triangle', 0.3); [1568, 1976, 2349].forEach((f) => nota(f, 0.85, 0.9, 'sine', 0.24)); },
  portal() { for (let i = 0; i < 46; i++) golpe(0.1 + i * 0.052, 0.05, 2600 + Math.random() * 4200, 0.12 + Math.random() * 0.22); nota(110, 0.1, 0.9, 'sine', 0.4, 330); nota(330, 0.85, 1.4, 'triangle', 0.14, 294); golpe(1.4, 0.7, 700, 0.35); golpe(2.35, 0.9, 420, 0.8); nota(90, 2.35, 0.9, 'sine', 0.5, 520); }, // aro de chispas
  puerta() { nota(196, 0.1, 0.5, 'sine', 0.4, 784); [784, 1175, 1568].forEach((f, i) => nota(f, 0.52 + i * 0.09, 0.7, 'sine', 0.24)); nota(98, 0.6, 1.8, 'triangle', 0.24); [1.3, 1.52, 1.74, 1.96].forEach((t) => golpe(t, 0.05, 520, 0.45)); nota(1568, 2.02, 0.4, 'sine', 0.24, 2093); golpe(2.35, 0.9, 600, 0.6); nota(147, 2.35, 0.9, 'sine', 0.5, 587); }, // puerta de luz
  gemas() { [262, 330, 392, 523, 659, 784].forEach((f, i) => { nota(f, i * 0.085, 0.5, 'triangle', 0.3); nota(f * 4, i * 0.085, 0.2, 'sine', 0.1); }); golpe(0.55, 0.4, 220, 0.9); [523, 659, 784, 1047].forEach((f) => nota(f, 0.56, 1.3, 'sine', 0.26)); nota(2093, 0.62, 0.9, 'sine', 0.12); }, // seis gemas y su destello
  doom() { nota(58, 0, 1.5, 'sawtooth', 0.2, 41); for (let i = 0; i < 9; i++) golpe(0.06 + i * 0.185, 0.12, 1500 + Math.random() * 2600, 0.45); golpe(0.55, 0.6, 130, 1); [196, 233, 277].forEach((f) => nota(f, 0.56, 1.3, 'sawtooth', 0.08, f * 0.94)); }, // sellos y rayos
  bruja() { nota(147, 0, 0.7, 'sine', 0.35, 622); nota(156, 0, 0.7, 'sine', 0.3, 587); golpe(0.55, 0.45, 260, 0.9); [311, 370, 466].forEach((f, i) => nota(f, 0.56 + i * 0.05, 1.2, 'triangle', 0.18, f * 1.06)); [932, 1109, 880].forEach((f, i) => nota(f, 0.95 + i * 0.22, 0.4, 'sine', 0.12)); }, // magia del caos
  choque() { nota(70, 0, 0.6, 'sawtooth', 0.2, 240); golpe(0.55, 0.5, 160, 1); golpe(0.55, 0.2, 900, 0.7); nota(82, 0.55, 1.1, 'sine', 0.6, 41); [0.95, 1.2, 1.45].forEach((t) => nota(740, t, 0.16, 'square', 0.1)); }, // chocan los mundos y cae el letrero
  carta() { golpe(0, 0.13, 2600, 0.4); golpe(0.13, 0.05, 900, 0.5); },
  dados() { [0, 0.1, 0.19, 0.33, 0.46, 0.64, 0.86, 1.12, 1.3].forEach((t, i) => golpe(t, 0.05, 1300 + (i % 3) * 500, 0.8 - i * 0.05)); },
  // Los clics se van separando igual que la ruleta va frenando.
  ruleta(ms = 4200) { const n = 38; for (let i = 0; i < n; i++) { const t = (ms / 1000) * (1 - (1 - i / n) ** (1 / 3)); golpe(t, 0.025, 3000, 0.42); nota(1500, t, 0.03, 'square', 0.05); } },
  turno() { nota(988, 0, 0.12, 'sine', 0.35); nota(1319, 0.1, 0.22, 'sine', 0.35); },
  cobran() { nota(740, 0, 0.14, 'sine', 0.45); nota(740, 0.18, 0.14, 'sine', 0.45); nota(587, 0.36, 0.3, 'sine', 0.45); },
  subasta() { golpe(0, 0.09, 500, 1); golpe(0.24, 0.09, 500, 1); },
  carcel() { golpe(0, 0.2, 700, 1); nota(110, 0, 0.7, 'sawtooth', 0.24, 65); golpe(0.24, 0.12, 1900, 0.5); },
};
// Cada tema suena a lo suyo cuando entra o sale dinero y cuando llegas a su tablero.
const rasga = (l, t = 0, v = 0.3, d = 0.7) => l.forEach((x, i) => { nota(x, t + i * 0.018, d, 'triangle', v); nota(x * 2, t + i * 0.018, d * 0.4, 'sine', v * 0.35); golpe(t + i * 0.018, 0.012, 2600, 0.12); }), trompeta = (x, t, d = 0.16) => { nota(x, t, d, 'sawtooth', 0.13); nota(x * 1.26, t, d, 'sawtooth', 0.09); nota(x, t, d, 'triangle', 0.2); };
const TS = {
  mex: { entra() { rasga([196, 247, 294, 392, 494]); trompeta(784, 0.14, 0.13); trompeta(988, 0.28, 0.34); }, sale() { rasga([392, 311, 262, 196], 0, 0.28, 0.6); }, llega() { trompeta(587, 0, 0.12); trompeta(587, 0.14, 0.12); trompeta(784, 0.28, 0.2); trompeta(988, 0.5, 0.5); rasga([196, 247, 294, 392, 494, 587], 0.5, 0.26, 1); } },
  fut: { entra() { [880, 1175, 1760, 2349].forEach((x, i) => nota(x, i * 0.055, 0.09, 'square', 0.12)); nota(3520, 0.24, 0.3, 'sine', 0.16); }, sale() { [1760, 1175, 784].forEach((x, i) => nota(x, i * 0.07, 0.1, 'square', 0.11)); }, llega() { nota(110, 0, 0.55, 'sawtooth', 0.14, 880); [659, 988, 1319, 1976].forEach((x, i) => nota(x, 0.45 + i * 0.07, 0.2, 'square', 0.1)); nota(2637, 0.76, 0.5, 'sine', 0.16); } },
  com: { entra() { golpe(0, 0.16, 180, 1); nota(150, 0, 0.22, 'sine', 0.6, 55); golpe(0.02, 0.08, 1500, 0.6); [784, 1175].forEach((x, i) => nota(x, 0.13 + i * 0.07, 0.3, 'triangle', 0.4)); }, sale() { nota(900, 0, 0.26, 'sine', 0.3, 170); golpe(0.2, 0.1, 240, 0.8); }, llega() { golpe(0, 0.4, 2600, 0.35); nota(120, 0.3, 0.4, 'sine', 0.7, 45); golpe(0.3, 0.25, 160, 1); [392, 523, 784].forEach((x) => nota(x, 0.36, 0.7, 'sawtooth', 0.09)); } },
  via: { entra() { nota(1319, 0, 0.3, 'sine', 0.4); nota(1047, 0.13, 0.45, 'sine', 0.4); golpe(0.3, 0.07, 420, 0.9); }, sale() { nota(1047, 0, 0.25, 'sine', 0.35); nota(784, 0.13, 0.4, 'sine', 0.35); }, llega() { [784, 988, 1175, 1568].forEach((x, i) => nota(x, i * 0.17, 0.6, 'sine', 0.34)); golpe(0, 0.8, 900, 0.18); } },
};
let tema = ''; export const ambiente = (k) => { tema = k; };
export const SONIDOS = Object.keys(S), POR_TEMA = Object.fromEntries(Object.entries(TS).map(([k, l]) => [k, Object.keys(l)]));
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
