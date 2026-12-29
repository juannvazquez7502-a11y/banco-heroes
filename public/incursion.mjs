// La incursión: cuando se juntan dos o más tableros, chocan como planetas y sus tarjetas se vuelven una sola.
// Todo se mueve con transform y opacity, que es lo que menos trabajo le da al celular.
// Choque de planetas, choque de tarjetas, final, y cuándo se quita sola. Si habla el narrador, la animación espera a que diga cada parte.
export const RITMO = { GOLPE: 2700, CARTAS: 3900, LISTO: 5000, SOLA: 14000 };
const CARAS = { 't-mex': [325, 360, 178], 't-marvel': [690, 372, 186], 't-marvel3': [690, 372, 186], 'm-super': [1040, 330, 190], todos: [672, 378, 372] }; // qué parte de la imagen de los mundos es cada planeta
const azar = (a, b) => a + Math.random() * (b - a), COLS = ['#ed1b24', '#1fb25a', '#0072bb', '#fdc40c', '#f7941d', '#d6ecd9'];
const pinta = (m) => { const c = CARAS[m.todos ? 'todos' : m.ed]; if (!c) return `<span class="in-t in-caja">${m.tapa}</span>`; const [x, y, r] = c, p = (v, t) => ((100 * (v - r)) / (t - 2 * r)).toFixed(2); return `<span class="in-t" style="background:url(ic/mundos.webp) ${p(x, 1344)}% ${p(y, 756)}%/${(134400 / (2 * r)).toFixed(1)}% auto no-repeat"></span>`; };
// La pista del tablero alrededor del planeta: una mitad pasa por detrás y la otra por delante.
const pista = (k) => `<svg class="in-r ${k}" viewBox="0 0 200 70" aria-hidden="true"><path d="${k === 'del' ? 'M6 30A94 30 0 0 0 194 30' : 'M194 30A94 30 0 0 0 6 30'}" fill="none" stroke="#0b1020" stroke-width="15"/>${COLS.map((c, i) => `<path d="${k === 'del' ? 'M6 30A94 30 0 0 0 194 30' : 'M194 30A94 30 0 0 0 6 30'}" fill="none" stroke="${c}" stroke-width="11" pathLength="120" stroke-dasharray="9 111" stroke-dashoffset="${-i * 10 - 0.5}"/><path d="${k === 'del' ? 'M6 30A94 30 0 0 0 194 30' : 'M194 30A94 30 0 0 0 6 30'}" fill="none" stroke="${COLS[(i + 2) % 6]}" stroke-width="11" pathLength="120" stroke-dasharray="9 111" stroke-dashoffset="${-i * 10 - 60.5}"/>`).join('')}</svg>`;
const planeta = (m) => `<div class="in-p" style="--a:${m.c1};--b:${m.c2}"><div class="in-q"><i class="in-g"></i>${pista('atr')}<div class="in-e">${pinta(m)}<i class="in-s"></i></div>${pista('del')}<b>${m.n}</b></div></div>`;
const mini = (m) => `<div class="in-c${m.todos ? ' in-todos' : ''}" style="--a:${m.c1};--b:${m.c2}">${m.fondo || ''}<b>${m.n}</b>${m.todos ? '' : `<span class="in-k">${m.tapa}</span>`}<i class="in-h"></i>${m.bal ? `<strong>${m.bal}</strong>` : ''}</div>`;
const rayo = (x0, y0, x1, y1) => { const n = 7, dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1; let d = `M${x0.toFixed(0)} ${y0.toFixed(0)}`; for (let i = 1; i < n; i++) { const u = i / n, o = azar(-1, 1) * l * 0.13; d += `L${(x0 + dx * u - (dy / l) * o).toFixed(0)} ${(y0 + dy * u + (dx / l) * o).toFixed(0)}`; } return `${d}L${x1.toFixed(0)} ${y1.toFixed(0)}`; };

// mundos: [{ ed, n, c1, c2, tapa, fondo, todos, bal }]. carta: la tarjeta única. texto: lo que dice al final. alFin: cuando se cierra.
export const incursion = ({ mundos, carta, texto, suena = () => {}, vibra = () => {}, alFin = () => {}, ritmo, alSaltar = () => {} }) => {
  const { GOLPE, CARTAS, LISTO, SOLA } = { ...RITMO, ...ritmo };
  const e = document.createElement('dialog'); e.id = 'incur'; e.className = mundos.length > 2 ? 'muchos' : ''; e.setAttribute('aria-label', 'Incursión: tus tableros se unen'); const N = mundos.length;
  e.innerHTML = `<div class="in-cielo" aria-hidden="true"></div><div class="in-rojo" aria-hidden="true"></div><div class="in-verde" aria-hidden="true"></div>
<div class="in-fin"><div class="in-tit"><h2 class="in-t1" aria-hidden="true">¡Incursión!</h2><h2 class="in-t2">¡Ya son un solo mundo!</h2></div><div class="in-mun" aria-hidden="true"><i></i></div><div class="in-una">${carta}</div><p class="in-tx" role="status">${texto}</p><div class="in-bt"><button class="go">¡A jugar!</button><small aria-hidden="true">Toca para saltar</small></div></div>
<div class="in-foro" aria-hidden="true"><svg class="in-ray"></svg>${mundos.map(planeta).join('')}${mundos.map(mini).join('')}<i class="in-on"></i><i class="in-on"></i>${Array.from({ length: 16 }, (_, i) => `<i class="in-tr" style="--k:${COLS[i % 6]}"></i>`).join('')}</div><div class="in-luz" aria-hidden="true"></div>`;
  document.body.append(e); e.showModal(); const $ = (s) => e.querySelector(s), $$ = (s) => [...e.querySelectorAll(s)], l = [], relojes = []; let listo = false, fuera = false, solo9 = false, quieto9 = false;
  const mueve = (q, k, delay, duration, easing = 'linear') => { const a = q.animate(k, { delay, duration, easing, fill: 'both' }); l.push(a); return a; }, cuando = (t, f) => relojes.push(setTimeout(f, t));
  const acaba = () => { if (listo) return; listo = true; if (!solo9) alSaltar(); relojes.splice(0).forEach(clearTimeout); l.forEach((a) => a.finish()); e.classList.add('ya'); $('.in-foro').remove(); $('.in-bt button').focus({ preventScroll: true }); cuando(SOLA - (quieto9 ? 0 : LISTO), cierra); };
  const cierra = () => { if (fuera) return; fuera = true; alSaltar(); relojes.splice(0).forEach(clearTimeout); l.forEach((a) => a.cancel()); if (e.open) e.close(); e.remove(); alFin(); };
  // El primer toque lleva al final; el botón cierra.
  e.addEventListener('click', (q) => { if (listo) { if (q.target.closest('.in-bt button')) cierra(); } else acaba(); }); e.addEventListener('cancel', (q) => { q.preventDefault(); if (listo) cierra(); else acaba(); }); e.addEventListener('close', () => { if (!fuera) cierra(); });
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { solo9 = quieto9 = true; acaba(); return { cierra }; }

  const W = e.clientWidth, H = e.clientHeight, cen = (s) => { const r = $(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width, r.height]; }, [cx, cy, zw, zh] = cen('.in-mun'), [kx, ky, kw] = cen('.in-una>*'), lado = W > H * 1.1;
  const P = Math.min(zw * (N < 3 ? 0.37 : N < 5 ? 0.31 : 0.24), (zh + 40) * (N < 3 ? 0.62 : N < 5 ? 0.42 : 0.34), 230), rx = Math.min(zw / 2 - P * 0.68, P * (N < 3 ? 0.95 : 1.35)), ry = N < 3 ? P * 0.08 : Math.min(zh / 2 - P * 0.4, P * 1.1), ang = N === 2 ? [180, 0] : N === 3 ? [208, 332, 90] : mundos.map((_, i) => -90 + (i * 360) / N);
  const T = (x, y, s = 1, r = 0) => ({ transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r}deg) scale(${s})` });
  $$('.in-p').forEach((p, i) => {
    const a = (ang[i] * Math.PI) / 180, ux = Math.cos(a), uy = N === 2 ? (i ? 1 : -1) : Math.sin(a), ox = cx + ux * rx, oy = cy + uy * ry, F = Math.max(W, H) * 0.8, giro = i % 2 ? 9 : -9; p.style.zIndex = Math.round(5 - 4 * Math.sin(a)); p.style.width = p.style.height = `${P}px`; p.style.margin = `${-P / 2}px 0 0 ${-P / 2}px`;
    mueve(p, [{ ...T(cx + Math.cos(a) * F, cy + (N === 2 ? uy * 90 : uy * F), 0.35, giro * 4), opacity: 0, easing: 'cubic-bezier(.16,.8,.3,1)' }, { ...T(ox, oy, 1, giro), opacity: 1, offset: 0.4, easing: 'ease-in-out' }, { ...T(cx + ux * rx * 1.1, cy + uy * ry * 1.1, 1.03, giro * 0.5), opacity: 1, offset: 0.66, easing: 'cubic-bezier(.7,0,1,.6)' }, { ...T(cx + ux * P * 0.2, cy + uy * P * 0.12, 1.08, 0), opacity: 1, offset: 0.985 }, { ...T(cx, cy, 1.5, 0), opacity: 0 }], 0, GOLPE + 60);
    mueve(p.firstElementChild, Array.from({ length: 13 }, (_, j) => ({ transform: `translate(${(azar(-1, 1) * j * 0.5).toFixed(1)}px,${(azar(-1, 1) * j * 0.5).toFixed(1)}px)` })), 1500, GOLPE - 1500);
  });
  // Rayos entre los planetas, cada vez más seguidos.
  $('.in-ray').innerHTML = Array.from({ length: 4 }, () => `<g>${mundos.map((_, i) => { const a = (ang[i] * Math.PI) / 180, d = rayo(cx, cy, cx + Math.cos(a) * rx * 0.75, cy + Math.sin(a) * (N < 3 ? 0 : ry * 0.75)); return `<path d="${d}" stroke="#2fff8a" stroke-width="12" opacity=".4"/><path d="${d}" stroke="#eafff0" stroke-width="4"/>`; }).join('')}</g>`).join('');
  $$('.in-ray g').forEach((g, j) => { const k = [{ opacity: 0, offset: 0 }]; for (let t = 0.04 + j * 0.05; t < 0.93; t += 0.2) k.push({ opacity: 0, offset: t }, { opacity: 1, offset: t + 0.01 }, { opacity: 0.75, offset: t + 0.045 }, { opacity: 0, offset: t + 0.06 }); k.push({ opacity: 0, offset: 1 }); mueve(g, k, 1150, GOLPE - 1150); });
  // Las tarjetas esperan abajo, se hacen para atrás y chocan.
  const C = Math.min(N < 3 ? zw * 0.47 : zw * 0.38, kw * 0.62, 210), paso = N < 2 ? 0 : Math.min(C * 1.06, ((lado ? zw : W) - C - 24) / (N - 1));
  $$('.in-c').forEach((c, i) => {
    const d = i - (N - 1) / 2, x = kx + d * paso, y = ky + Math.abs(d) * 5, r = d * 5, h = C / 1.6; c.style.width = `${C}px`; c.style.height = `${h}px`; c.style.margin = `${-h / 2}px 0 0 ${-C / 2}px`; c.style.fontSize = `${(C / 13).toFixed(1)}px`;
    mueve(c, [{ ...T(x, H + h, 1, r * 3), opacity: 0 }, { ...T(x, y, 1, r), opacity: 1 }], 620 + i * 110, 620, 'cubic-bezier(.2,.9,.3,1.15)');
    mueve(c, [T(x, y, 1, r), { ...T(x, y - 8, 1, r * 1.2), offset: 0.35 }, T(x, y, 1, r)], GOLPE, 420, 'ease-out');
    const lx = d ? Math.sign(d) * 16 : 0; mueve(c, [{ ...T(x, y, 1, r), opacity: 1, easing: 'ease-out' }, { ...T(x + lx, y - (d ? 0 : 14), 1.02, r * 1.8), opacity: 1, offset: 0.45, easing: 'cubic-bezier(.75,0,1,.7)' }, { ...T(kx + d * 6, ky, 1.06, 0), opacity: 1, offset: 0.97 }, { ...T(kx, ky, 1.2, 0), opacity: 0 }], CARTAS - 700, 740);
  });
  // El choque.
  mueve($('.in-rojo'), [{ opacity: 0 }, { opacity: 1, offset: 0.9 }, { opacity: 1 }], 500, GOLPE - 500); mueve($('.in-rojo'), [{ opacity: 1 }, { opacity: 0 }], GOLPE, 700); mueve($('.in-verde'), [{ opacity: 0 }, { opacity: 1 }], GOLPE, 900);
  mueve($('.in-luz'), [{ opacity: 0 }, { opacity: 0.95, offset: 0.1 }, { opacity: 0 }], GOLPE - 40, 620); const luz2 = $('.in-luz').cloneNode(); e.append(luz2); mueve(luz2, [{ opacity: 0 }, { opacity: 0.6, offset: 0.12 }, { opacity: 0 }], CARTAS - 30, 420);
  $$('.in-on').forEach((o, i) => { const [x, y] = i ? [kx, ky] : [cx, cy]; mueve(o, [{ ...T(x, y, 0.05), opacity: 0 }, { ...T(x, y, 0.2), opacity: 1, offset: 0.05 }, { ...T(x, y, i ? 1.5 : 2.6), opacity: 0 }], i ? CARTAS : GOLPE, i ? 700 : 950, 'cubic-bezier(.1,.7,.3,1)'); });
  $$('.in-tr').forEach((t, i) => { const a = (i / 16) * 6.283 + azar(-0.2, 0.2), d = azar(0.45, 0.95) * Math.max(zw, 300) * 0.6; mueve(t, [{ ...T(cx, cy, 1), opacity: 1 }, { ...T(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, azar(0.7, 1.4), azar(120, 400)), opacity: 1, offset: 0.55 }, { ...T(cx + Math.cos(a) * d * 1.25, cy + Math.sin(a) * d + 70, 0.4, azar(300, 700)), opacity: 0 }], GOLPE, azar(900, 1500), 'cubic-bezier(.1,.6,.4,1)'); mueve(t, [{ visibility: 'hidden' }, { visibility: 'visible' }], GOLPE - 1, 1); });
  mueve($('.in-fin'), [0, -9, 8, -6, 5, -3, 2, 0].map((x, i) => ({ transform: `translate(${x}px,${i % 2 ? x * 0.6 : -x * 0.5}px)` })), GOLPE, 480);
  mueve($('.in-mun'), [{ opacity: 0, transform: 'scale(.25)' }, { opacity: 1, transform: 'scale(1.1)', offset: 0.6 }, { opacity: 1, transform: 'scale(1)' }], GOLPE + 40, 720, 'cubic-bezier(.2,.7,.3,1)');
  mueve($('.in-una'), [{ opacity: 0, transform: 'perspective(900px) scale(.6) rotateY(-150deg)' }, { opacity: 1, transform: 'perspective(900px) scale(1.07) rotateY(12deg)', offset: 0.65 }, { opacity: 1, transform: 'perspective(900px) scale(1) rotateY(0deg)' }], CARTAS, 850, 'cubic-bezier(.2,.7,.3,1)');
  // Los letreros.
  mueve($('.in-t1'), [{ opacity: 0, transform: 'scale(2.4)' }, { opacity: 1, transform: 'scale(1)' }], 850, 300, 'cubic-bezier(.3,0,.2,1.3)'); mueve($('.in-t1'), [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.5)' }], GOLPE, 260);
  mueve($('.in-t2'), [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], GOLPE + 500, 380, 'ease-out'); mueve($('.in-tx'), [{ opacity: 0 }, { opacity: 1 }], CARTAS + 650, 350); mueve($('.in-bt button'), [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], CARTAS + 750, 350, 'ease-out');
  // El reloj empieza cuando ya se pintó la pantalla: en un celular lento no se pierde la entrada.
  l.forEach((a) => a.pause()); requestAnimationFrame(() => requestAnimationFrame(() => { if (listo || fuera) return; l.forEach((a) => a.play()); cuando(GOLPE - 2700, () => suena('incur')); cuando(GOLPE - 20, () => { suena('incurb'); vibra([140, 40, 80]); }); cuando(CARTAS - 20, () => { suena('incurc'); vibra(70); }); cuando(LISTO, () => { solo9 = true; acaba(); }); }));
  cuando(LISTO + 1500, () => { solo9 = true; acaba(); }); // por si la pantalla estaba apagada
  return { cierra };
};
