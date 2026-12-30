// Emotes: caritas con movimiento y sonido. Solo son de adorno: no mueven dinero ni fichas.
const O = '#1c1733', L = (d, w = 5, c = O) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const P = (d, f, w = 4) => `<path d="${d}" fill="${f}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`, C = (x, y, r, f, w = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${w ? ` stroke="${O}" stroke-width="${w}"` : ''}/>`;
// Cara redonda con sombra abajo y brillo arriba.
const cara = (c, s) => `${C(60, 66, 42, c, 5)}<path d="M20 72a40 40 0 0 0 80 0q-10 24-40 24T20 72z" fill="${s}"/><ellipse cx="42" cy="38" rx="11" ry="6" fill="#fff" opacity=".6" transform="rotate(-32 42 38)"/>`;
const sombrero = (g = '') => `<g class="${g}">${P('M38 29 35 5q25-6 50 0l-3 24z', '#2b2550')}${P('M37 20q23 6 46 0l-1 9q-22 6-44 0z', '#ff4d5e', 3)}${P('M24 30q36 12 72 0 3 6-5 8-31 8-62 0-8-2-5-8z', '#2b2550')}</g>`;
const ojo = (x, y, r = 9, px = 0, py = 0, pr = 4) => `${C(x, y, r, '#fff', 3.5)}${C(x + px, y + py, pr, O, 0)}<circle cx="${x + px + 1.4}" cy="${y + py - 1.6}" r="${pr / 3}" fill="#fff"/>`;
const gota = (x, y, g = '', k = 1) => `<g class="${g}"><path d="M${x} ${y}q${8 * k} ${10 * k} 0 ${15 * k}q${-8 * k} ${-5 * k} 0 ${-15 * k}z" fill="#6fd3ff" stroke="${O}" stroke-width="3" stroke-linejoin="round"/></g>`;
const guante = (g) => `<g class="${g}">${P('M38 112q-12-3-11-17l1-14q1-6 6-5t5 7l0-11q0-7 6-7t6 7l1-6q1-6 6-5t5 7l0 26q0 19-15 20z', '#fff')}${L('M45 83v-8M51 82v-8', 3)}</g>`;
const billete = (x, y, g) => `<g class="${g}"><rect x="${x}" y="${y}" width="30" height="17" rx="3" fill="#5fd38a" stroke="${O}" stroke-width="3"/><circle cx="${x + 15}" cy="${y + 8.5}" r="4.500" fill="#d8ffe4"/></g>`;
export const EMOTES = [
  ['risa', 'Carcajada', `<g class="e-brinca">${cara('#ffcf33', '#f09a12')}${sombrero('e-salta')}${L('M31 60q8-11 17 0M72 60q9-11 17 0', 5.5)}<g class="e-boca">${P('M36 70q24 6 48 0 0 30-24 30T36 70z', '#7a1230')}<path d="M40 72.500q20 4.500 40 0l-1 7q-19 4-38 0z" fill="#fff"/><path d="M47 92q13-10 26 0-13 11-26 0z" fill="#ff6b7d"/></g></g>${gota(17, 58, 'e-lag i')}${gota(103, 58, 'e-lag d')}`],
  ['llora', 'Llanto', `<g class="e-hipo">${cara('#63bbff', '#2f86dd')}${L('M30 49q8-9 17-8M73 41q9-1 17 8')}${ojo(41, 60, 10, 0, 2, 6)}${ojo(79, 60, 10, 0, 2, 6)}<g class="e-tiembla">${P('M44 93q16-19 32 0-16-6-32 0z', '#1d3f86')}</g><path class="e-chorro" d="M37 71q-5 14-6 32M83 71q5 14 6 32" fill="none" stroke="#d6f3ff" stroke-width="9" stroke-linecap="round" stroke-dasharray="11 5"/></g>`],
  ['enojo', 'Enojo', `<g class="e-humo i">${C(13, 48, 8, '#cfd6ea', 3)}${C(6, 38, 5, '#cfd6ea', 3)}</g><g class="e-humo d">${C(107, 48, 8, '#cfd6ea', 3)}${C(114, 38, 5, '#cfd6ea', 3)}</g><g class="e-tiembla">${cara('#ff5a4e', '#c9242c')}${ojo(42, 62, 9, 3, 1, 3.5)}${ojo(78, 62, 9, -3, 1, 3.5)}${L('M27 46l25 11M93 46L68 57', 8)}${P('M38 80q22-9 44 0l-2 15q-20 6-40 0z', '#fff')}${L('M40 87.500q20-4 40 0M50 78v18M60 77v19M70 78v18', 3)}${L('M72 32l7 4 6-5M79 36l-1 7', 3.5, '#8f0f1b')}</g>`],
  ['burla', 'Burla', `<g class="e-ladea">${P('M22 58Q2 46 6 34q14 0 24 12zM98 58q20-12 16-24-14 0-24 12z', '#4cc56a')}${cara('#5fd87c', '#2c9d4f')}${L('M29 58q9 8 18 0', 5.5)}${ojo(78, 56, 12, -2, 1, 5)}${L('M66 37q12-8 24 1')}${L('M36 74q24 12 48-2')}<g class="e-lengua">${P('M48 78q12 4 25-1l1 19q-2 13-14 12-12-1-12-14z', '#ff6b8a')}${L('M61 82v13', 3, '#c63458')}</g></g>`],
  ['aplauso', 'Aplauso', `${cara('#ff9f45', '#e06a14')}${L('M32 50q8-10 17 0M71 50q9-10 17 0', 5.5)}${P('M41 58q19 6 38 0-3 16-19 16T41 58z', '#7a1230')}<g transform="translate(-9 9)">${guante('e-palma i')}</g><g transform="matrix(-1 0 0 1 129 9)">${guante('e-palma i')}</g><g class="e-chispa">${L('M60 76v-8M50 80l-6-6M70 80l6-6', 4, '#fff27a')}</g>`],
  ['susto', 'Susto', `<g class="e-tiembla">${cara('#c9a6ff', '#8f62e0')}${L('M27 39q9-9 19-6M74 33q10-3 19 6')}${ojo(41, 55, 12, 0, 0, 3)}${ojo(79, 55, 12, 0, 0, 3)}<g class="e-boca">${P('M60 72q14 0 14 15t-14 15q-14 0-14-15t14-15z', '#4a1557')}<path d="M51 96q9-8 18 0-9 8-18 0z" fill="#ff6b8a"/></g>${P('M15 104Q12 82 24 74q8-4 10 4l1 14q-2 14-12 17zM105 104q3-22-9-30-8-4-10 4l-1 14q2 14 12 17z', '#e4d2ff')}</g>${gota(104, 30, 'e-suda')}`],
  ['rico', 'Lluvia de billetes', `${billete(4, 8, 'e-llueve a')}${billete(86, 2, 'e-llueve b')}${billete(45, -4, 'e-llueve c')}<g class="e-cabeza">${cara('#ffd95a', '#eba51a')}${sombrero()}${P('M25 52h70l-3 13q-3 7-14 7-12 0-15-12h-6q-3 12-15 12-11 0-14-7z', '#17223a')}${L('M33 57l7 8M72 57l7 8', 4, '#8fe3ff')}${L('M44 84q20 8 34-7')}${P('M60 80q-10-7-19 1 9 5 19-1zM60 80q10-7 19 1-9 5-19-1z', '#fff', 3)}</g>`],
  ['sueno', 'Sueño', `<g class="e-respira">${cara('#4fd0c4', '#1f9a94')}${P('M22 45q8-30 42-32 32 0 42 26 5 14-1 21-10-14-17-17-32-13-66 2z', '#6a5bff')}${C(104, 62, 8, '#fff')}${L('M21 46q38-19 72-2', 9, '#fff')}${L('M30 66q9 8 18 0M72 66q9 8 18 0', 5.5)}${P('M54 86q8-6 16 0 0 10-8 10t-8-10z', '#145a63')}</g><g class="e-globo">${C(47, 82, 10, '#e2fbff', 3)}</g><g class="e-zeta a">${L('M88 26h10l-10 12h10', 4.500)}</g><g class="e-zeta b">${L('M102 8h13l-13 15h13', 5)}</g>`],
];
// EMO_SALE: el banco espera este rato antes de que salga, para que ya les haya llegado a todos los celulares.
export const EMO_SALE = 1500, EMO_MS = 3000, EMO_ESPERA = 2500; // cuánto se ve y cuánto hay que esperar para mandar otro
const svg = (k) => `<svg viewBox="-4 -8 128 128" aria-hidden="true">${EMOTES.find((e) => e[0] === k)[2]}</svg>`;

// El botón, la charola y los globos. Va encima de todo, también de los dados, y nunca detiene el juego.
export const emotera = ({ manda, quien, icono, esc, suena, guarda }) => {
  if (!globalThis.MutationObserver || !globalThis.HTMLElement?.prototype.showPopover) return { muestra() {}, llegan() {} }; // celulares muy viejos: se juega igual, sin emotes
  const c = document.createElement('div'); let ult = 0, mesa = '', esconde = guarda.get('sinEmo') || false, dentro = 0, ve = false, libre = 0; c.id = 'emo'; c.setAttribute('popover', 'manual');
  c.innerHTML = `<div class="em-a" role="status"></div><div class="em-y"></div><div class="em-h" hidden><div class="em-g">${EMOTES.map(([k, n]) => `<button type="button" data-e="${k}" aria-label="${n}">${svg(k)}</button>`).join('')}</div><button type="button" class="em-n"></button></div><button type="button" class="em-b" aria-label="Mandar un emote" aria-expanded="false"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 4C8.500 4 3 8.700 3 14.800c0 3.300 1.600 6.100 4.200 8L6 28.500l6.200-3.300c1.200.3 2.500.4 3.800.4 7.500 0 13-4.700 13-10.800S23.500 4 16 4z" fill="#fff" stroke="${O}" stroke-width="2.200" stroke-linejoin="round"/><path d="M10 14q2-3.500 4 0M18 14q2-3.500 4 0M10.500 17.500h11q-1 4.500-5.500 4.500t-5.500-4.500z" fill="none" stroke="${O}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
  const q = (s) => c.querySelector(s), b = q('.em-b'), h = q('.em-h'), dibujaN = () => { q('.em-n').textContent = esconde ? 'Ver los de los demás' : 'No ver los de los demás'; };
  const abre = (x) => { h.hidden = !x; b.setAttribute('aria-expanded', !!x); }; dibujaN();
  const globos = () => [...c.querySelectorAll('.em-o')];
  // Si se abre una pantalla completa, se muda adentro para seguir encima y poder tocarse.
  const ancla = (otra) => {
    if (dentro) return; dentro = 1; const e = document.querySelector('#ev'), d = document.querySelector('#dlg'), m = document.querySelector('#mapa[open]'), p = e?.open ? e : d?.open ? d : m || document.body;
    if (!ve) { if (c.isConnected) c.remove(); dentro = 0; return; }
    if (otra || c.parentNode !== p || !c.matches(':popover-open')) { for (const g of globos()) g.style.setProperty('--emz', `${g.t0 - performance.now()}ms`); if (c.parentNode !== p) { p.append(c); if (p === d || p === m) abre(0); } try { c.hidePopover(); } catch {} void c.offsetWidth; try { c.showPopover(); } catch {} }
    dentro = 0;
  };
  new MutationObserver((l) => ancla(l.some((x) => x.type === 'attributes'))).observe(document.querySelector('#ev'), { attributes: true, attributeFilter: ['open'], childList: true });
  new MutationObserver((l) => ancla(l.some((x) => x.type === 'attributes'))).observe(document.querySelector('#dlg'), { attributes: true, attributeFilter: ['open'], childList: true });
  new MutationObserver((l) => { if (l.some((x) => [...x.addedNodes, ...x.removedNodes].some((n) => n.id === 'mapa'))) ancla(); }).observe(document.body, { childList: true });
  const sale = (k, id, mio) => {
    if (!EMOTES.some((e) => e[0] === k)) return; const p = quien(id); if (!p) return; const donde = q(mio ? '.em-y' : '.em-a'); [...donde.children].find((x) => x.dataset.p === id)?.remove();
    const g = document.createElement('div'); g.className = 'em-o'; g.dataset.p = id; g.t0 = performance.now(); g.innerHTML = `<div class="em-c">${svg(k)}</div>${mio ? '' : `<span class="em-q">${icono(p.h)}<b>${esc(p.n)}</b></span>`}<span class="oir">${esc(p.n)}: ${EMOTES.find((e) => e[0] === k)[1]}</span>`;
    donde.append(g); suena('em-' + k); setTimeout(() => g.remove(), EMO_MS); ancla();
  };
  b.onclick = () => abre(h.hidden);
  q('.em-n').onclick = () => { esconde = !esconde; guarda.set('sinEmo', esconde); dibujaN(); if (esconde) q('.em-a').textContent = ''; };
  q('.em-g').onclick = (e) => { const k = e.target.closest('[data-e]')?.dataset.e; if (!k || performance.now() < libre) return; libre = performance.now() + EMO_ESPERA; abre(0); b.disabled = true; b.classList.add('va'); setTimeout(() => { b.disabled = false; }, EMO_ESPERA);
    // Quien lo manda lo ve cuando los demás, no antes. Mientras, su botón late.
    const ya = () => b.classList.remove('va'); Promise.resolve(manda(k)).then((r) => { if (r) setTimeout(() => { ya(); sale(k, r.yo, 1); }, Math.max(0, r.en)); else ya(); }, ya); };
  document.addEventListener('pointerdown', (e) => { if (!h.hidden && !c.contains(e.target)) abre(0); }, { passive: true });
  return {
    muestra: (x) => { if (ve !== !!x) { ve = !!x; abre(0); ancla(); } else if (ve && !c.matches(':popover-open')) ancla(); },
    // Lo que mandaron los demás. Cada emote trae su número, así ninguno sale dos veces.
    llegan: (l, code, yo) => { if (mesa !== code) { mesa = code; ult = 0; } for (const x of l) { if (x.n <= ult) continue; if (!quien(x.p)) break; ult = x.n; if (x.p !== yo) setTimeout(() => { if (mesa === code && !esconde) sale(x.k, x.p, 0); }, Math.max(0, x.en || 0)); } },
  };
};
