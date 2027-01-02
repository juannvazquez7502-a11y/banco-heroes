// La pantalla que se abre en todos los celulares a la vez: dados y ruletas en 3D, cartas y avisos en 2D.
// Cada paso se calcula con el reloj del servidor, así que quien llega tarde entra a la mitad y todos terminan juntos.
import { RUEDAS } from './escrituras.mjs'; import { dura, pesan, arranca, INTRO, tono } from './eventos.mjs';
import { D } from './iconos.mjs';
import { visteDado, visteRuleta } from './estilos.mjs';
import { LAMINAS, CARTAS_LOT } from './laminas.mjs';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const quieto = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const PUNTOS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
export const signo = (n) => (n < 0 ? '−' : n ? '+' : '') + Math.abs(n);

// --- Dado 3D. Rojo = retrocede, blanco = avanza.
const CARA = { 1: 'rotateY(0deg)', 2: 'rotateY(90deg)', 3: 'rotateX(90deg)', 4: 'rotateX(-90deg)', 5: 'rotateY(-90deg)', 6: 'rotateY(180deg)' };
const VISTA = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
export const caraDado = (c, z = '') => `<div class="d3f"${z}>${Array.from({ length: 9 }, (_, i) => `<i${PUNTOS[c].includes(i + 1) ? ' class="p"' : ''}></i>`).join('')}</div>`;
export const dado3 = (n, k) => {
  const a = Math.abs(n), [x, y] = VISTA[a], w = visteDado(k), seis = [1, 2, 3, 4, 5, 6], nucleo = (z, m) => seis.map((c) => `<i class="d3m${m}" style="transform:${CARA[c]} translateZ(calc(var(--s)*${z}))"></i>`).join('');
  return `<div class="d3 ${w.luz}${w.simple ? ' sim' : ''}${n < 0 ? ' neg' : ''}" style="${w.v}" role="img" aria-label="${n < 0 ? 'Retrocede' : 'Avanza'} ${a}"><div class="d3v">${w.aura}<div class="d3c" style="transform:rotateX(${x}deg) rotateY(${y}deg)">${nucleo(0.44, ' n')}${nucleo(0.475, '')}${seis.map((c) => caraDado(c, ` style="transform:${CARA[c]} translateZ(calc(var(--s)/2))"`)).join('')}</div>${w.golpe}</div><i class="d3s"></i><b class="d3n">${signo(n)}</b></div>`;
};
const corre = (el, cuadros, ms, ya, ease) => { if (!el || quieto() || ya >= ms) return; const a = el.animate(cuadros, { duration: ms, easing: ease, fill: 'backwards' }); a.currentTime = Math.max(0, ya); };
export const lanza = (caja, dados, ya, cabe) => caja.querySelectorAll('.d3').forEach((d, i) => {
  const va = (x, y, o) => ({ transform: cabe ? `translate(${(x * caja.clientWidth * 0.0043).toFixed(1)}px,${(y * caja.clientHeight * 0.006).toFixed(1)}px)` : `translate(${x}vw,${y}vh)`, ...(o ? { offset: o } : {}) });
  const [x, y] = VISTA[Math.abs(dados[i])], ms = 1700 + i * 250, z = i ? -1 : 1;
  corre(d.querySelector('.d3c'), [{ transform: `rotateX(${x + 1080 * z}deg) rotateY(${y - 900 * z}deg)` }, { transform: `rotateX(${x}deg) rotateY(${y}deg)` }], ms, ya, 'cubic-bezier(.12,.6,.25,1)');
  corre(d.querySelector('.d3v'), [va(z * -60, -46), va(z * -18, 0, 0.38), va(z * -8, -15, 0.58), va(0, 0, 0.8), va(0, -3, 0.89), va(0, 0)], ms, ya, 'linear');
  corre(d.querySelector('.glp'), d.querySelector('.g-rayo') ? [{ opacity: 0 }, { opacity: 0, offset: 0.33 }, { opacity: 1, offset: 0.36 }, { opacity: 0.2, offset: 0.4 }, { opacity: 1, offset: 0.43 }, { opacity: 0, offset: 0.52 }, { opacity: 0, offset: 0.77 }, { opacity: 1, offset: 0.8 }, { opacity: 0.3, offset: 0.84 }, { opacity: 1, offset: 0.87 }, { opacity: 0 }] : [{ opacity: 0, scale: 0.3 }, { opacity: 0, scale: 0.3, offset: 0.76 }, { opacity: 1, scale: 0.6, offset: 0.8 }, { opacity: 0, scale: 1.3 }], ms + 250, ya, 'linear');
  corre(d.querySelector('.d3n'), [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 0, transform: 'scale(.4)', offset: 0.9 }, { opacity: 1, transform: 'none' }], ms + 250, ya, 'ease-out');
});

// --- Ruleta 3D. El tamaño de cada parte es su porcentaje real en este momento.
const pct = (x) => (x >= 9.95 ? Math.round(x) : Math.round(x * 10) / 10) + ' %';
const partes = (w) => { const t = w.reduce((a, b) => a + b, 0); let g = 0; return w.map((x) => { const r = [g, g + (x / t) * 360, (x / t) * 100]; g = r[1]; return r; }); };
const claro = (c) => (['#ffdf2b', '#f28c1e'].includes(c) ? '#111' : '#fff');
export const disco = (k, w, dice, est) => {
  const v = visteRuleta(est), foc = (r) => `<svg class="foc" viewBox="-106 -106 212 212" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => { const [x, y] = pt(i * 30 + r, 101.5).split(' '); return `<circle cx="${x}" cy="${y}" r="2.300" fill="var(--rf)"/>`; }).join('')}</svg>`;
  const s = RUEDAS[k].s, P = partes(w), pt = (g, r) => `${(r * Math.sin((g * Math.PI) / 180)).toFixed(2)} ${(-r * Math.cos((g * Math.PI) / 180)).toFixed(2)}`;
  const seg = s.map((x, i) => { const [a, b, p] = P[i], m = (a + b) / 2, tx = dice(x, 1), chico = p < 5; return `<path d="M0 0L${pt(a, 96)}A96 96 0 ${b - a > 180 ? 1 : 0} 1 ${pt(b, 96)}Z" fill="${x[3]}" stroke="#111" stroke-width="1.6"/>${p < 1.6 ? '' : `<text transform="rotate(${m.toFixed(2)}) translate(0 -88) rotate(90)" fill="${claro(x[3])}" font-size="${Math.min(chico ? 7 : p < 9 ? 9 : 11, 118 / tx.length).toFixed(1)}" dominant-baseline="central">${esc(tx)}</text>`}`; }).join('');
  return `<div class="r3" style="${v.v}">${v.aura}<div class="r3t"><div class="r3g">${Array.from({ length: 16 }, (_, z) => `<i${z < 5 ? ' class="o"' : ''} style="transform:translateZ(-${32 - z * 2}px)"></i>`).join('')}<svg viewBox="-106 -106 212 212" aria-hidden="true"><circle r="106" fill="var(--ra)"/>${seg}<circle r="17" fill="var(--ra)"/><circle r="14" fill="var(--rc)"/><path fill="${v.centro[0]}" fill-rule="evenodd" d="${v.centro[1]}"/></svg>${foc(0)}${foc(15)}</div></div><svg class="r3p" viewBox="0 0 40 46" aria-hidden="true"><path d="M20 44 4 10Q2 2 10 2h20q8 0 6 8z" stroke="#111" stroke-width="3" stroke-linejoin="round"/></svg></div>`;
};
const rueda3 = (k, w, dice, est) => {
  const s = RUEDAS[k].s, P = partes(w);
  return `${disco(k, w, dice, est)}
  <ul class="r3l">${s.map((x, i) => `<li data-i="${i}"><i style="background:${x[3]}"></i><span>${esc(dice(x))}</span><b>${pct(P[i][2])}</b></li>`).join('')}</ul>`;
};
export const gira = (caja, e, id, ya) => {
  const [a, b] = partes(e.w)[e.i], fin = -(a + (b - a) * (0.5 + ((id % 7) - 3) / 10)), g = caja.querySelector('.r3g'); g.style.transform = `rotateZ(${fin}deg)`;
  corre(g, [{ transform: 'rotateZ(0deg)' }, { transform: `rotateZ(${fin + 2160}deg)` }], 4000, ya, 'cubic-bezier(.13,.62,.16,1)');
  corre(caja.querySelector('.r3t'), [{ transform: 'rotateX(24deg)' }, { transform: 'rotateX(58deg)', offset: 0.15 }, { transform: 'rotateX(52deg)', offset: 0.7 }, { transform: 'rotateX(24deg)' }], 4200, ya, 'ease-in-out');
};

const peso = (l) => l.reduce((a, x) => a + dura(x), 0); // los eventos se quedan más tiempo
// A qué hora sale cada cosa. A: dados o ruleta. f: qué tanto se aprieta. I: la entrada del evento. L: el primer aviso. a(i): cada aviso.
export const tiempos = (ev) => { const A = ev.dados ? 3200 : ev.rueda ? 5400 : 0, bruto = ev.cartas.length * 1800 + 900 + pesan(ev.lin) * 1500, I = ev.lin.some(arranca) ? INTRO : 0, f = Math.min(1, (ev.d - A - I) / bruto), L = A + ev.cartas.length * 1800 * f + I, paso = (pesan(ev.lin) * 1500 * f) / (peso(ev.lin) || 1); return { A, I, f, L, paso, a: (i) => L + peso(ev.lin.slice(0, i)) * paso }; };
const piezas = (c) => (c.h ? `<div class="obra">${c.m === 'Mejora' ? D.rayo : c.h > 4 ? D.hotel : D.casa.repeat(c.h)}</div>` : '');
export const naipe2 = (c) => `<div class="naipe ev-n" style="--n:${c.c}"><div class="cab"${c.c === '#0a5aa8' ? ' style="color:#fff"' : ''}>${esc(c.m)}</div><div class="cue">${piezas(c)}<b>${esc(c.t)}</b><p>${esc(c.x)}</p></div></div>`;
export const lista2 = (l) => `<ul class="ev-l">${l.map((x) => `<li class="${esc(x.k)}">${D[{ compra: 'escritura', cobro: 'bolsa', pago: 'billetes', carta: 'suerte', turno: 'dados', subasta: 'martillo', auge: 'auge', crisis: 'crisis' }[x.k]] || ''}<span>${esc(x.m)}</span></li>`).join('')}</ul>`;

// d: { caja, quien, icono, linea(x), texto(s), etiqueta(k)(parte, corta) }
export const escena = (ev, d, fin) => {
  const son = (ms, k, x) => en(ms, () => { if (ya() < ms + 700) d.suena?.(k, x); });
  const T0 = performance.now() + ev.falta, ya = () => performance.now() - T0, relojes = [];
  const en = (ms, f) => relojes.push(setTimeout(f, Math.max(0, ms - ya())));
  const dados = ev.dados, r = ev.rueda, { A, I, f, L, paso, a } = tiempos(ev), Z = (i) => A + i * 1800 * f;
  d.caja.innerHTML = `${d.fondo || ''}<div class="ev-c"><header>${d.icono}<h2 id="evt">${esc(dados ? ev.pelea ? `${d.quien} contra el villano` : `${d.quien} tira los dados` : r ? r.k === 'loteria' ? `${d.quien} le entra a la Lotería Mexicana` : `${d.quien} gira la ${RUEDAS[r.k].n.toLowerCase()}` : d.quien)}</h2></header><div class="ev-f" aria-live="polite"></div><div class="ev-b"><i></i></div></div>`;
  const foro = d.caja.querySelector('.ev-f'), barra = d.caja.querySelector('.ev-b i');
  const pon = (h) => { foro.innerHTML = h; }; if (r) pon(rueda3(r.k, r.w, d.etiqueta(r.k), d.ruleta));
  en(0, () => {
    const b = barra.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: ev.d, fill: 'forwards' }); b.currentTime = Math.max(0, ya());
    if (dados && ya() < A) { pon(`<div class="mesa3">${dados.map((n) => dado3(n, d.dado)).join('')}</div><p class="ev-d" id="evd"></p>`); lanza(foro, dados, ya()); }
    if (r && ya() < A) gira(foro, r, ev.id, ya());
  });
  if (dados) son(0, 'dados'); if (r) son(0, 'ruleta', 4000);
  if (dados) en(2050, () => { const s = dados[0] + dados[1], e = d.caja.querySelector('#evd'); if (e) e.textContent = ev.pelea ? `¡${s} puntos!` : s > 0 ? `Avanza ${s}` : s < 0 ? `Retrocede ${-s}` : 'Se queda igual'; });
  if (r) en(4100, () => { foro.querySelector(`[data-i="${r.i}"]`)?.classList.add('gana'); });
  ev.cartas.forEach((_, i) => son(Z(i), 'carta'));
  ev.cartas.forEach((c, i) => en(Z(i), () => pon(naipe2({ ...c, x: d.texto(c.x) }))));
  const carton = r?.k === 'loteria' ? `<div class="carton" style="--g:${RUEDAS.loteria.s[r.i][3]}"><small>${r.i + 1}</small>${LAMINAS[CARTAS_LOT[r.i]]}<b>${esc(RUEDAS.loteria.s[r.i][0].split(':')[0])}</b></div>` : '';
  if (ev.lin.some((x) => x.k !== 'evento')) son(L + (ev.lin[0].ir ? 2.3 * paso : 0), 'final');
  if (I) { en(L - I, () => { if (ya() > L - 300) return; d.caja.insertAdjacentHTML('beforeend', d.curso(ya() - L + I)); d.magia?.(ya() - L + I); }); en(L, () => d.caja.querySelector('.curso')?.remove()); }
  // Una escena a la vez: la siguiente entra cuando la anterior ya se vio.
  if (ev.lin.length && d.dibuja) ev.lin.forEach((x, i) => en(a(i), () => { const so = x.e?.fase === 'sortea' && dura(x) * paso; if (so) { d.suena?.(x.e.modo === 'dados' ? 'dados' : 'ruleta', so * 0.8); en(a(i) + so * 0.8, () => { if (ya() < a(i) + so) d.suena?.('tetoca'); }); } else if (x.k === 'evento') d.suena?.(x.e.fase === 'reto' ? 'reto' : x.e.fase === 'pierde' || tono(x.e.k) === 'malo' ? 'castigo' : 'evento'); else if (x.cf) d.suena?.(x.cf.k === 'vs' ? 'versus' : 'carta'); else if (x.fi) d.suena?.('camina'); pon(`${i ? '' : carton}${d.dibuja(x, d.linea(x))}`); if (x.ir) d.monta?.(x, ya() - a(i), 2.4 * paso); if (so) d.sortea?.(x, ya() - a(i), so); }));
  else if (ev.lin.length) { en(L, () => pon(`${carton}${dados ? `<p class="ev-m">${dados.map(signo).map((x) => `<b>${x}</b>`).join('')}</p>` : ''}${lista2(ev.lin.map((x) => ({ k: x.k, m: d.linea(x) })))}`)); ev.lin.forEach((_, i) => en(L + i * paso, () => { const e = foro.querySelectorAll('.ev-l li')[i]; if (!e) return; e.classList.add('ve'); e.scrollIntoView({ block: 'nearest' }); })); }
  en(ev.d, fin); return () => relojes.forEach(clearTimeout);
};
// La ruleta en espera: lo único que se puede tocar es Girar.
export const espera = (k, w, d) => { d.caja.innerHTML = `<div class="ev-c"><header>${d.icono}<h2 id="evt">Te toca la ${RUEDAS[k].n.toLowerCase()}</h2></header><div class="ev-f">${rueda3(k, w, d.etiqueta(k), d.ruleta)}</div><div class="err" role="alert"></div><button class="go ev-g" data-a="girar">Girar</button></div>`; };
