// Dos escenas de fiesta donde se juega tocando: jalar la cuerda y las sillas.
// Todo el dibujo es SVG y CSS. Al importarlo no toca la página.
let cuenta = 0;
const uid = () => 'fie' + (++cuenta).toString(36) + '-';
const OC = ' aria-hidden="true"';
const f1 = (n) => Math.round(n * 10) / 10;

// ---------- Colores ----------
const rgb = (h) => { h = String(h || '').trim(); if (/^#[0-9a-f]{3}$/i.test(h)) h = '#' + [...h.slice(1)].map((c) => c + c).join(''); return /^#[0-9a-f]{6}$/i.test(h) ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : null; };
const mez = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const claro = (c, t = 0.45) => mez(c, '#ffffff', t), oscuro = (c, t = 0.4) => mez(c, '#2a0a2e', t);
const PAN = '#3b3f6b', VE = ' x1="0" y1="0" x2="0" y2="1"', st = (s) => s.split('|').map((x) => `<stop offset="${x.split(' ')[0]}" stop-color="${x.split(' ')[1]}"/>`).join('');
const bl = (w) => ` stroke="#fff" stroke-width="${w}"`;
const VIVOS = ['#ff4b55', '#ffb714', '#25c26e', '#2fa4ff', '#ff5fae', '#ff7d1f', '#9a5bff', '#17c3bd'];
export const coloresCuerda = ['#ff6a2b', '#8a4dff'];

// ---------- Muñequitos ----------
// Los pies están en (0,0) y hacia arriba es negativo.
const curva = (p) => p.length === 2 ? `M${f1(p[0][0])} ${f1(p[0][1])}L${f1(p[1][0])} ${f1(p[1][1])}` : `M${f1(p[0][0])} ${f1(p[0][1])}Q${f1(p[1][0])} ${f1(p[1][1])} ${f1(p[2][0])} ${f1(p[2][1])}`;
const tubo = (p, w, c) => { const d = curva(p); return `<path d="${d}" stroke="${oscuro(c, 0.5)}" stroke-width="${w}"/><path d="${d}" stroke="${c}" stroke-width="${w - 1.8}" transform="translate(-.3 -.4)"/><path d="${d}" stroke="${claro(c, 0.6)}" stroke-width="${f1(w * 0.22)}" transform="translate(-1.2 -1.3)" opacity=".8"/>`; };
const guante = (u, [x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="5" fill="url(#${u}g)" stroke="#8a6a86" stroke-width=".7"/>`;
const zapato = (u, [x, y], lado, giro = 0) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${giro}) scale(${lado} 1)"><path d="M-5.5 0C-6.4-5-3-7.6 0-7.2 2.2-6.8 3-5.6 5.6-5.2 9.4-4.6 10.6-2.4 10 0 9.8 1.2 8.8 1.6 7.6 1.6H-3.8C-5 1.6-5.4 1-5.5 0Z" fill="url(#${u}z)" stroke="#5b1430" stroke-width=".7"/><path d="M-5.4.1C-2 .9 6 .9 10 .1 9.8 1.4 8.8 2 7.6 2H-3.8C-5 2-5.4 1.2-5.4.1Z" fill="#fff"/><ellipse cx="5.4" cy="-3.3" rx="2.3" ry="1" fill="#fff" opacity=".75" transform="rotate(14 5.4 -3.3)"/></g>`;
const panza = (u, x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${u}t)"/><ellipse cx="${x - rx * 0.4}" cy="${y - ry * 0.2}" rx="${f1(rx * 0.24)}" ry="${f1(ry * 0.4)}" fill="#fff" opacity=".6" transform="rotate(14 ${x - rx * 0.4} ${y - ry * 0.2})"/><circle cx="${x + 1.5}" cy="${y + 0.5}" r="1.2" fill="#fff" opacity=".9"/><circle cx="${x + 1.5}" cy="${y + 5.5}" r="1.2" fill="#fff" opacity=".9"/>`;
const defs = (u, c) => `<defs><radialGradient id="${u}t" cx=".34" cy=".25" r=".85">${st(`0 ${claro(c, 0.55)}|.42 ${c}|1 ${oscuro(c, 0.55)}`)}</radialGradient><radialGradient id="${u}g" cx=".35" cy=".3" r=".8">${st(`0 #fff|.55 #fdf1f4|1 #c9a9c4`)}</radialGradient><linearGradient id="${u}z"${VE}>${st(`0 #ffe26b|.5 #ffb01f|1 #e06a10`)}</linearGradient></defs>`;
const INCL = 17, RAD = INCL * Math.PI / 180;
// Del mundo al muñeco inclinado.
const inv = (x, y) => [x * Math.cos(RAD) - y * Math.sin(RAD), x * Math.sin(RAD) + y * Math.cos(RAD)];
const POSES = {
 jala: (u, c, L) => { const m1 = inv(20, -33), m2 = inv(10, -33), p1 = inv(12, -1.6), p2 = inv(-4, -1.6); return tubo([[3, -33 - L], [14, -24 - L * 0.4], m1], 7, oscuro(c, 0.18)) + guante(u, m1) + tubo([[3, -17 - L], [13, -13 - L * 0.7], inv(11, -5)], 8, PAN) + zapato(u, p1, 1, INCL - 14) + tubo([[-3, -17 - L], [3, -10 - L * 0.6], inv(-4.5, -5)], 8, claro(PAN, 0.12)) + zapato(u, p2, 1, INCL - 6) + panza(u, 0, -27 - L, 11.5, 13.5) + tubo([[-3, -31 - L], [1, -19 - L * 0.3], m2], 7.4, c) + guante(u, m2); },
 gana: (u, c, L) => [-1, 1].map((s) => tubo([[s * 4, -17 - L], [s * 6, -9], [s * 7, -5]], 8, PAN) + zapato(u, [s * 7, -1.6], s)).join('') + [-1, 1].map((s) => tubo([[s * 7, -33 - L], [s * 21, -31 - L], [s * 23, -47 - L]], 7.2, c) + guante(u, [s * 23, -49 - L])).join('') + panza(u, 0, -27 - L, 11.5, 13.5),
 cae: (u, c, L) => [-1, 1].map((s) => tubo([[s * 7, -31 - L], [s * 14, -23 - L], [s * 13, -14 - L]], 7.2, c) + guante(u, [s * 13, -12 - L]) + tubo([[s * 4, -17 - L], [s * 5, -9], [s * 6, -5]], 8, PAN) + zapato(u, [s * 6, -1.6], s)).join('') + panza(u, 0, -27 - L, 11.5, 13.5),
 lodo: (u, c) => [-1, 1].map((s) => tubo([[s * 8, -21], [s * 20, -24], [s * 24, -13]], 7.2, c) + guante(u, [s * 24, -11])).join('') + panza(u, 0, -16, 11.5, 13) + [-1, 1].map((s) => tubo([[s * 5, -6], [s * 10, -12], [s * 15, -5]], 8, PAN) + zapato(u, [s * 16, -4], s, -s * 52)).join('') + '<g fill="#6b3a1c"><circle cx="5" cy="-20" r="3"/><circle cx="8.5" cy="-17" r="1.6"/><circle cx="-6" cy="-11" r="2.4"/></g>',
 sienta: (u, c) => [-1, 1].map((s) => tubo([[s * 7, -23], [s * 19, -22], [s * 21, -35]], 7, c) + guante(u, [s * 21, -37])).join('') + panza(u, 0, -17, 11, 12) + [-1, 1].map((s) => tubo([[s * 4, -7], [s * 7, -7], [s * 6.5, 0]], 8, PAN) + zapato(u, [s * 6, 4], s)).join(''),
 baila: (u, c) => tubo([[-7, -33], [-20, -32], [-21, -46]], 7.2, c) + guante(u, [-21, -48]) + tubo([[7, -32], [18, -31], [21, -22]], 7.2, c) + guante(u, [22, -21]) + panza(u, 0, -26, 11.5, 13.5),
};
const CABY = { jala: -52, gana: -52, cae: -49, lodo: -39, sienta: -41, baila: -51 };
const cuerpo = (pose, c, L = 0) => { const u = uid(); return `<svg class="fie-cu" viewBox="-40 -66 80 74"${OC}>${defs(u, c)}<g fill="none">${POSES[pose](u, c, L)}</g></svg>` + (pose === 'baila' ? [-1, 1].map((s) => { const v = uid(); return `<svg class="fie-pie fie-pie${s > 0 ? 'd' : 'i'}" viewBox="-14 -20 28 24"${OC}>${defs(v, c)}<g fill="none">${tubo([[0, -16], [0, -8], [0, -5]], 8, PAN)}${zapato(v, [0, -1.6], s)}</g></svg>`; }).join('') : ''); };

// Las caras van en la orilla de la ficha, para no tapar el dibujo de cada quien.
const ojo = (x, dx, dy) => `<circle cx="${x}" cy="-17" r="6.3" fill="#fff" stroke="#5a3a5e" stroke-width="1"/><circle cx="${x + dx}" cy="${-17 + dy}" r="3.3" fill="#21142e"/><circle cx="${x + dx - 1.1}" cy="${-18.3 + dy}" r="1.2" fill="#fff"/>`;
const bola = (x) => `<circle cx="${x}" cy="-17" r="6.3" fill="#fff" stroke="#5a3a5e" stroke-width="1"/>`;
const raya = 'fill="none" stroke="#21142e" stroke-width="2"';
const CARAS = {
 feliz: () => ojo(-6.4, 0.6, 0.4) + ojo(6.4, -0.6, 0.4) + `<path d="M-7 12.5Q0 15 7 12.5 6.4 20.5 0 20.5-6.4 20.5-7 12.5Z" fill="#7c1636"${bl(1.3)}/><path d="M-3.6 18.6Q0 16 3.6 18.6 2 20 0 20-2 20-3.6 18.6Z" fill="#ff7d92"/>`,
 busca: () => ojo(-6.4, 0, -2.2) + ojo(6.4, 0, -2.2) + `<ellipse cx="0" cy="16" rx="3.6" ry="4" fill="#7c1636"${bl(1.3)}/>`,
 fuerza: () => bola(-6.4) + bola(6.4) + `<path d="M-9.4-19.8-4-17-9.4-14.2M9.4-19.8 4-17 9.4-14.2" ${raya}/><rect x="-7" y="12" width="14" height="7.4" rx="3.7" fill="#fff" stroke="#7c1636" stroke-width="1.5"/><path d="M-3.4 12.6V19M0 12.6V19M3.4 12.6V19M-6.4 15.7H6.4" stroke="#7c1636" stroke-width=".8"/>`,
 mareo: () => `<path d="M-19-3C-21-15-12-22-1-21.5 11-22 20-14 19-3 18.6 1 15.6 1 15-2.5 14.6-6 11.6-6.4 11-3 10.6 3 6.8 3 6.4-2.4 6-6 2.6-6 2-4 1.4-1.6-2-1.6-2.4-4.4-3-7-6.4-6.8-7-3-7.6 5-12 5-12.4-2C-12.8-5-15.6-5-16-2-16.4.8-18.6.6-19-3Z" fill="#6b3a1c"/><path d="M-13-13Q-8-18.6 0-18.6" fill="none" stroke="#c98a55" stroke-width="2.2"/>${bola(-6.4)}${bola(6.4)}<path d="M-8.8-19.4-4-14.6M-4-19.4-8.8-14.6M8.8-19.4 4-14.6M4-19.4 8.8-14.6" ${raya}/><path d="M-6 15.5Q-3 12-.4 15.4 2 18.6 6 14.6" fill="none"${bl(4.6)}/><path d="M-6 15.5Q-3 12-.4 15.4 2 18.6 6 14.6" ${raya}/>`,
 cansa: () => ojo(-6.4, 0, 2) + ojo(6.4, 0, 2) + `<path d="M-12.7-17.4A6.3 6.3 0 0 1-.1-17.4ZM.1-17.4A6.3 6.3 0 0 1 12.7-17.4Z" fill="#f0a9b8" stroke="#5a3a5e" stroke-width="1"/><ellipse cx="0" cy="15.6" rx="5" ry="3.4" fill="#7c1636"${bl(1.3)}/><path d="M-2.6 16.6H2.6Q3 21.6 0 21.6-3 21.6-2.6 16.6Z" fill="#ff7d92"/><path d="M18.5-14Q23-7.5 18.5-6.6 14-7.5 18.5-14Z" fill="#7fdcff"${bl(.8)}/>`,
 triste: () => ojo(-6.4, 1, 2) + ojo(6.4, -1, 2) + `<path d="M-13.2-16Q-9.4-25-1.4-22.6L-1.6-19.4Q-8-19-13.2-16ZM13.2-16Q9.4-25 1.4-22.6L1.6-19.4Q8-19 13.2-16Z" fill="#7b5a92"/><path d="M-6 18.6Q0 10.6 6 18.6" fill="none"${bl(5)}/><path d="M-6 18.6Q0 10.6 6 18.6" fill="none" stroke="#7c1636" stroke-width="2.4"/><g class="fie-lag"><path d="M-10.5-11Q-15.5-2.5-10.5-1.6-5.5-2.5-10.5-11Z" fill="#5fd0ff"${bl(1)}/><path d="M10.5-8Q5.5.5 10.5 1.4 15.5.5 10.5-8Z" fill="#5fd0ff"${bl(1)}/></g>`,
};

const nodo = (clase, html = '') => { const e = document.createElement('div'); e.className = clase; e.innerHTML = html; return e; };
const colorDe = (el) => { const c = el.querySelector('.ic')?.style?.getPropertyValue('--c')?.trim(); return rgb(c) ? c : null; };
// Muñeco. La cabeza nunca se vuelve a hacer.
const muneco = (persona, color, L = 0) => {
 const el = nodo('fie-m', `<i class="fie-somb"></i><div class="fie-a"><div class="fie-b"></div><div class="fie-cab"><div class="fie-fi"></div><svg class="fie-cara" viewBox="-24 -28 48 52"${OC}></svg></div></div>`);
 const [a, b, cab, fi, cara] = ['.fie-a', '.fie-b', '.fie-cab', '.fie-fi', '.fie-cara'].map((s) => el.querySelector(s));
 fi.innerHTML = persona.html || ''; const c = color || colorDe(fi) || VIVOS[cuenta % 8]; cab.style.setProperty('--fie-c', c);
 let pose = '', gesto = '';
 return { el, a, cab, fi, html: persona.html, pon(p, g) { if (p !== pose) { pose = p; b.innerHTML = cuerpo(p, c, L); el.dataset.pose = p; cab.style.top = CABY[p] - L + 'px'; } if (g !== gesto) { gesto = g; cara.innerHTML = CARAS[g](); } } };
};
const PAPEL = ['#ff5fae', '#ffd23f', '#35d07f', '#3fb8ff', '#ff7d1f', '#b06bff'];
const confeti = (n) => { let s = ''; for (let i = 0; i < n; i++) s += `<i style="left:${f1((i * 61.8 + 7) % 96 + 2)}%;background:${PAPEL[i % 6]};animation-delay:${-(i * 377) % 2600}ms;animation-duration:${2100 + (i * 233) % 900}ms;--fie-g:${(i % 2 ? 1 : -1) * (200 + (i * 97) % 260)}deg;--fie-h:${(i * 23) % 61 + 4}%;border-radius:${i % 3 ? '3px' : '50%'}"></i>`; return `<div class="fie-conf"${OC}>${s}</div>`; };
const lista = (g) => g.map((p) => String(p?.n ?? '')).filter(Boolean).join(', ');

// ---------- Jalar la cuerda ----------
const feria = () => {
 const u = uid();
 const carpa = (x, y, k, c) => { let r = ''; for (let i = 0; i < 6; i++) { const a = -30 + i * 10, b = a + 10; r += `<path d="M0-62L${a}-32Q${a + 5}-27 ${b}-32Z" fill="${i % 2 ? '#fff6e6' : c}"/><path d="M${a * 0.86}-31H${b * 0.86}V0H${a * 0.86}Z" fill="${i % 2 ? '#ffe9cf' : mez(c, '#3a0f35', 0.16)}"/>`; } return `<g transform="translate(${x} ${y}) scale(${k})">${r}<path d="M-6 0V-13Q0-25 6-13V0Z" fill="#5a1f3f"/><path d="M0-62L-30-32Q-25-27-20-32Z" fill="#fff" opacity=".28"/><path d="M0-62V-74" stroke="#8b5a2b" stroke-width="2"/><path d="M.5-74Q7-77 13-71.6 7-69 .5-66Z" fill="#ffd23f"/></g>`; };
 let rueda = ''; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2, x = f1(Math.cos(a) * 31), y = f1(Math.sin(a) * 31); rueda += `<path d="M0 0L${x} ${y}"${bl(1.6)}/><path d="M${x - 5} ${y + 1}H${x + 5}Q${x + 5} ${y + 9} ${x} ${y + 9}T${x - 5} ${y + 1}Z" fill="${PAPEL[i % 6]}"${bl(.7)}/>`; }
 const nube = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-24 8Q-34 8-33-1-31-9-22-8-18-20-5-18 3-24 11-15 22-17 24-7 34-5 32 3 30 8 23 8Z" fill="#fff"/><path d="M-24 8Q-34 8-33 0-24 5-10 3 8 6 32 0 31 8 23 8Z" fill="#bfe6fa" opacity=".8"/></g>`;
 let band = ''; for (let i = -9; i <= 9; i++) { const x = i * 21, y = -196 + 12 * Math.cos(i * 0.72); band += `<path d="M${x - 7.4} ${f1(y)}Q${x} ${f1(y + 2)} ${x + 7.4} ${f1(y)}L${x + 1.4} ${f1(y + 14)}Q${x} ${f1(y + 16)} ${x - 1.4} ${f1(y + 14)}Z" fill="${PAPEL[(i + 18) % 6]}"/><path d="M${x - 5.5} ${f1(y + 2)}L${x - 1.6} ${f1(y + 10)}"${bl(1.6)} opacity=".55"/>`; }
 let matas = ''; for (let i = 0; i < 26; i++) { const x = -190 + (i * 97) % 380, y = -66 + (i * 37) % 62; if (Math.hypot(x / 66, (y + 17) / 17) > 1.05) matas += `<path d="M${x} ${y}q-1-5-4-7M${x} ${y}q0-6 1-9M${x} ${y}q1-5 5-6" stroke="${i % 3 ? '#2f9a3c' : '#c9f27a'}" stroke-width="1.7" fill="none"/>` + (i % 5 ? '' : `<g transform="translate(${x + 9} ${y - 3})"><path d="M-2.4 0H-2.39M2.4 0H2.41M0-2.4V-2.39M0 2.4V2.41" stroke="#fff" stroke-width="4.2"/><circle r="1.7" fill="#ffc21f"/></g>`); }
 return `<svg class="fie-fondo" viewBox="-400 -330 800 330"${OC}><defs><linearGradient id="${u}c"${VE}>${st(`0 #1f9ff0|.55 #63caff|1 #ffeec2`)}</linearGradient><linearGradient id="${u}p"${VE}>${st(`0 #9be04a|.4 #5fc53f|1 #2b9440`)}</linearGradient><radialGradient id="${u}l" cx=".4" cy=".25" r=".85">${st(`0 #5b3018|1 #8a532c`)}</radialGradient></defs>
<path d="M-400-330H400V-60H-400Z" fill="url(#${u}c)"/><circle cx="-26" cy="-168" r="15" fill="#fff3a6" opacity=".55"/><circle cx="-26" cy="-168" r="10.5" fill="#ffd83a"/><circle cx="-29" cy="-171" r="3.4" fill="#fff" opacity=".8"/>${nube(-96, -160, 0.8)}${nube(34, -148, 0.55)}${nube(150, -168, 0.7)}
<path d="M-400-92Q-250-134-150-100-60-128 30-100 120-134 230-102 320-122 400-96V-60H-400Z" fill="#7bcf6b"/>
<g transform="translate(96 -131)"><path d="M-17 48L0 0 17 48" stroke="#f05a8c" stroke-width="4" fill="none"/><circle r="31" fill="none"${bl(4.5)}/><circle r="31" fill="none" stroke="#ff7db0" stroke-width="2"/>${rueda}<circle r="5.5" fill="#ffd23f"${bl(1.6)}/></g>
${carpa(-126, -80, 0.98, '#ff4b6b')}${carpa(-74, -82, 0.62, '#17b9b3')}${carpa(146, -80, 0.76, '#ff8a1f')}
<path d="M-400-84Q-200-94 0-86 200-94 400-84V0H-400Z" fill="url(#${u}p)"/><path d="M-400-84Q-200-94 0-86 200-94 400-84V-79Q200-89 0-81-200-89-400-79Z" fill="#d3f77f" opacity=".75"/>${matas}
${band}
<path d="M-59-18C-62-27-46-30-33-29-20-34 4-32 14-31 32-33 47-30 53-25 64-21 62-13 53-10 42-3 24-5 12-4-4-1-24-3-34-5-50-5-58-10-59-18Z" fill="#3f2110" stroke="#74cc48" stroke-width="2"/><path d="M-57-15C-56-23-44-26-32-25-19-30 4-28 14-27 32-29 45-26 51-21 60-17 58-12 51-9.6 41-4 24-6 12-5-4-2-24-4-33-6-48-6-56-9-57-15Z" fill="url(#${u}l)"/><g fill="#cfe9f5" opacity=".5"><path d="M-47-17Q-42-22-30-21.5-22-21-24-18.5-28-16.5-36-16.5T-47-17Z"/><ellipse cx="-13" cy="-19.5" rx="6" ry="1.5"/><path d="M14-10Q24-14 36-13 44-12 38-9.5 26-7 14-10Z"/></g><g fill="#7d4826" stroke="#d6a273" stroke-width=".9"><ellipse cx="30" cy="-20" rx="3.2" ry="2.3"/><ellipse cx="-14" cy="-10" rx="2.5" ry="1.7"/><ellipse cx="38" cy="-19" rx="1.7" ry="1.2"/></g></svg>`;
};
const soga = (izq, der, k) => {
 const u = uid(), z = f1(31 * k), d = `M${f1(-izq - 17)} ${z}C${f1(-izq - 6)} ${z} ${f1(-izq - 9)} 0 ${f1(-izq)} 0H${f1(der)}C${f1(der + 9)} 0 ${f1(der + 6)} ${z} ${f1(der + 17)} ${z}`;
 let t = ''; for (let x = -izq + 2; x < der; x += 6.4) t += `M${f1(x)} 3.4q1.6-4.4 4.4-6.8`;
 return `<svg class="fie-soga" viewBox="-200 -20 400 60"${OC}><defs><linearGradient id="${u}r" gradientUnits="userSpaceOnUse" x1="0" y1="-5" x2="0" y2="5">${st(`0 #ffe7b0|.45 #e9b766|1 #a5682c`)}</linearGradient></defs><g fill="none"><path d="${d}" stroke="#7a4517" stroke-width="9.6"/><path d="${d}" stroke="#d9a253" stroke-width="7.8"/><path d="M${-izq} 0H${der}.01" stroke="url(#${u}r)" stroke-width="7.8"/><path d="${t}" stroke="#8d5520" stroke-width="1.5"/></g></svg>`;
};
const panuelo = () => { const u = uid(); return `<svg class="fie-panu" viewBox="-20 -10 40 44"${OC}><defs><linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1">${st(`0 #ff7a70|.45 #f0213a|1 #a00a2c`)}</linearGradient></defs><path d="M-2 3C-6 12-14 18-15 27-10 25-7 27-4 31-2 22 1 14 2 4Z" fill="url(#${u})" stroke="#7d0a24" stroke-width=".8"/><path d="M0 3C3 12 8 15 13 24 8 24 5 26 3 30-1 22-3 12-3 4Z" fill="url(#${u})" stroke="#7d0a24" stroke-width=".8"/><rect x="-6.5" y="-7.5" width="13" height="15" rx="6" fill="url(#${u})" stroke="#7d0a24" stroke-width=".8"/><ellipse cx="-2.2" cy="-3.2" rx="2" ry="2.8" fill="#fff" opacity=".7"/></svg>`; };

export const cuerda = (caja, { equipos = [[], []], quieto = false } = {}) => {
 const eq = [0, 1].map((i) => (equipos[i] || []).slice(0, 4)), max = Math.max(1, eq[0].length, eq[1].length);
 const [K, INI, PASO] = [[], [1.42, 50, 0], [1.22, 42, 45], [1, 35, 32], [0.86, 30, 24.5]][max], SUELO = -42, VA = [0, 34, 22, 16, 14][max];
 const e = nodo('fie-esc fie-cuerda' + (quieto ? ' fie-quieto' : ''), `<div class="fie-mundo">${feria()}<div class="fie-tira"><div class="fie-rope" style="top:${SUELO - 33 * K}px"><div class="fie-tiron">${soga(...eq.map((g) => INI + PASO * Math.max(0, g.length - 1) + 4 * K), K)}${panuelo()}</div></div></div><div class="fie-salpica"${OC}></div><svg class="fie-frente" viewBox="-70 -20 140 20"${OC}><path d="M-58-15C-44-11-30-12-20-9-6-12 10-8 20-10 34-9 46-13 57-14 58-11 56-10 53-9 42-2 24-4 12-3-4 0-24-2-34-4-50-4-57-9-58-15Z" fill="#7b4825"/><path d="M-46-9.6Q-34-7-22-6M8-5.4Q22-5.4 34-8" stroke="#c98a55" stroke-width="2.2" fill="none" opacity=".8"/></svg></div>`);
 e.setAttribute('role', 'img'); caja.textContent = ''; caja.append(e);
 const mundo = e.querySelector('.fie-mundo'), tira = e.querySelector('.fie-tira'), sal = e.querySelector('.fie-salpica');
 const gente = eq.flatMap((g, s) => g.map((p, i) => { const L = i % 2 ? 12 : 0, m = muneco(p, coloresCuerda[s], L), d = s ? 1 : -1; Object.assign(m, { s, i, d, x: d * (INI + PASO * i), n: g.length }); m.el.style.zIndex = i % 2 ? 1 : 3; m.el.style.setProperty('--fie-d', d); m.el.style.setProperty('--fie-t', `${(s ? -0.32 : 0) - i * 0.05}s`); tira.append(m.el); return m; }));
 let vivo = true, unida = caja.isConnected, raf = 0, antes = 0, px = 0, meta = 0, fase = '', gana, primera = true, anim = [], t0 = [];
 const pinta = () => { tira.style.transform = `translate3d(${f1(px * VA * 10) / 10}px,0,0)`; };
 const paso = (t) => { raf = 0; if (!vivo) return; if (!e.isConnected && unida) return quita(); const dt = Math.min(60, t - (antes || t - 16)); antes = t; px += (meta - px) * (1 - Math.exp(-dt / 130)); if (Math.abs(meta - px) < 0.002) { px = meta; antes = 0; } pinta(); if (px !== meta) raf = requestAnimationFrame(paso); };
 const mide = () => { if (!vivo) return; if (e.isConnected) unida = true; else if (unida) return quita(); const w = e.clientWidth, h = e.clientHeight; if (w) mundo.style.transform = `scale(${Math.min(w / 320, h / 210)})`; };
 const ro = new ResizeObserver(mide); ro.observe(e); mide();
 const limpia = () => { anim.forEach((a) => a.cancel()); anim = []; t0.forEach(clearTimeout); t0 = []; sal.innerHTML = ''; e.querySelector('.fie-conf')?.remove(); };
 const chapuzon = (x) => { let s = ''; for (let i = 0; i < 7; i++) { const a = (i - 3) / 3; s += `<i style="left:${f1(x + a * 20)}px;--fie-x:${f1(a * 34)}px;--fie-y:${-30 - (i * 13) % 26}px;width:${5 + i % 3 * 2.5}px;height:${5 + i % 3 * 2.5}px"></i>`; } sal.insertAdjacentHTML('beforeend', s); };
 const acomoda = () => {
  limpia(); e.dataset.fase = fase; e.dataset.gana = gana;
  for (const m of gente) {
   const pierde = fase === 'fin' && gana >= 0 && m.s !== gana, lleva = fase === 'fin' && gana === m.s;
   const lugar = (x, y, k) => `translate(${f1(x)}px,${f1(y)}px) scale(${f1(k * 100) / 100})`;
   m.el.classList.toggle('fie-lodo', pierde); m.el.classList.toggle('fie-gana', lleva);
   m.el.style.transform = lugar(m.x, SUELO, K);
   if (fase !== 'fin') { m.el.style.zIndex = m.i % 2 ? 1 : 3; m.pon('jala', fase === 'jala' ? 'fuerza' : 'feliz'); }
   else if (lleva) { m.pon('gana', 'feliz'); }
   else if (!pierde) { m.pon('cae', 'cansa'); }
   else {
    const xm = (m.i - (m.n - 1) / 2) * [0, 0, 44, 32, 25][m.n], ym = -13 + (m.i % 2 ? -5 : 0), km = [0, 1.25, 1.12, 0.98, 0.88][m.n], fin = lugar(xm - meta * VA, ym, km), de = lugar(m.x, SUELO, K);
    const listo = () => { m.pon('lodo', 'mareo'); m.el.style.zIndex = 20 + (m.i % 2 ? 0 : 2); };
    if (primera || quieto) { listo(); m.el.style.transform = fin; if (quieto && !primera) anim.push(m.el.animate([{ opacity: 0 }, { opacity: 1 }], 450)); }
    else {
     const dl = m.i * 110, g = -m.d;
     anim.push(m.el.animate([{ transform: de, easing: 'cubic-bezier(.3,0,.6,1)' }, { transform: lugar((m.x + xm - meta * VA) / 2, SUELO - 44, K * 1.05), offset: 0.48, easing: 'cubic-bezier(.4,0,.9,.6)' }, { transform: fin }], { duration: 620, delay: dl, fill: 'backwards' }));
     anim.push(m.a.animate([[0, 0], [200, 0.55], [360, 0.8], [360, 0.86, '1.2,.72'], [360, 0.93, '.93,1.1'], [360, 1]].map(([r, offset, s = 1]) => ({ offset, transform: `translateY(-34px) rotate(${g * r}deg) translateY(34px) scale(${s})` })), { duration: 780, delay: dl, fill: 'backwards' }));
     m.el.style.transform = fin; t0.push(setTimeout(listo, dl + 260), setTimeout(() => chapuzon(xm), dl + 590));
    }
   }
  }
  if (fase === 'fin' && gana >= 0) e.insertAdjacentHTML('beforeend', confeti(16));
  const [a, b] = eq.map(lista), dos = `${a ? ': ' + a : ''} contra ${b || 'el otro equipo'}`;
  e.setAttribute('aria-label', fase === 'fin' ? (gana >= 0 ? `Ganó el equipo de la ${gana ? 'derecha' : 'izquierda'}: ${[a, b][gana]}. El otro equipo cayó al lodo.` : 'Empate. Nadie cayó al lodo.') : `Jalar la cuerda${dos}${fase === 'jala' ? '. Los dos equipos jalan.' : '. Todos listos.'}`);
 };
 const quita = () => { if (!vivo) return; vivo = false; cancelAnimationFrame(raf); ro.disconnect(); limpia(); e.remove(); };
 const pon = ({ x = 0, fase: f = 'listos', gana: g = -1 } = {}) => {
  if (!vivo) return; const nx = Number.isFinite(+x) ? Math.max(-1, Math.min(1, +x)) : 0; meta = f === 'fin' ? (g === 0 ? -1 : g === 1 ? 1 : nx) : nx;
  const gg = f === 'fin' ? (g === 0 || g === 1 ? g : -1) : -1;
  if (f !== fase || gg !== gana) { fase = f; gana = gg; acomoda(); }
  if (primera) { px = meta; primera = false; pinta(); } else if (px !== meta && !raf) raf = requestAnimationFrame(paso);
 };
 return { pon, quita };
};

// ---------- Las sillas ----------
// Reparte n sillas (1 a 7). Los lugares sirven tal cual en puestos[i].x y puestos[i].y.
const AW = 216, AH = 133, SX = 60, SY = 61;
export const lugares = (n, azar) => {
 n = Math.max(0, Math.min(7, Math.floor(n) || 0)); const r3 = (v) => Math.round(v * 1000) / 1000;
 const cabe = (l, x, y, dx, dy) => l.every((q) => Math.abs(q.x - x) * AW >= dx || Math.abs(q.y - y) * AH >= dy);
 for (let v = 0; v < 48; v++) { const aire = Math.max(0, (7 - n) * 4 - (v >> 2)), l = []; for (let k = 0; k < n * 30 && l.length < n; k++) { const x = r3(azar()), y = r3(azar()); if (cabe(l, x, y, SX + aire, SY + aire)) l.push({ x, y }); } if (l.length === n) return l; }
 // Si el azar no acomodó todas, filas parejas con un poco de desorden.
 const filas = { 1: [1], 2: [2], 3: [2, 1], 4: [2, 2], 5: [2, 1, 2], 6: [2, 2, 2], 7: [2, 3, 2] }[n] || [];
 return filas.flatMap((c, j) => Array.from({ length: c }, (_, i) => { const z = (azar() - 0.5) * (c === 3 ? 0.18 : 0.3); return { x: r3(c === 1 ? 0.5 + z : c === 2 ? 0.22 + i * 0.56 + z * 0.8 : Math.max(0, Math.min(1, i * 0.5 + z))), y: r3(filas.length === 1 ? 0.5 : j / (filas.length - 1)) }; }));
};
const silla = (c) => { const u = uid(), o = oscuro(c, 0.45); return `<svg viewBox="0 0 58 60"${OC}><defs><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1">${st(`0 ${claro(c, 0.45)}|.4 ${c}|1 ${o}`)}</linearGradient><radialGradient id="${u}b" cx=".35" cy=".2" r=".9">${st(`0 ${claro(c, 0.75)}|.5 ${claro(c, 0.18)}|1 ${oscuro(c, 0.25)}`)}</radialGradient></defs><ellipse cx="29" cy="55.5" rx="24" ry="4" fill="#2b0626" opacity=".45"/><g fill="none"><path d="M17 42 15 51M41 42 43 51" stroke="${oscuro(c, 0.6)}" stroke-width="5"/><path d="M13 42 10 54M45 42 48 54" stroke="${o}" stroke-width="7"/><path d="M13 42 10 54M45 42 48 54" stroke="${c}" stroke-width="4.8"/><path d="M12 43 9.8 51M44 43 46 51"${bl(1.3)} opacity=".6"/></g><path d="M13 35C9 18 11 2.5 29 2.5S49 18 45 35Z" fill="url(#${u}a)" stroke="${o}" stroke-width="1.2"/><path d="M18 33C15.5 19 17 8.6 29 8.6S42.5 19 40 33Z" fill="url(#${u}b)"/><path d="M15.4 20Q15.6 8.5 25 5.8"${bl(2.6)} fill="none" opacity=".85"/><rect x="6" y="33" width="46" height="13.5" rx="6.7" fill="${o}"/><rect x="6" y="30.5" width="46" height="13" rx="6.5" fill="url(#${u}a)"/><ellipse cx="29" cy="33.8" rx="20.5" ry="4.4" fill="url(#${u}b)"/><path d="M12 38.5Q18 40 25 40.2"${bl(1.8)} fill="none" opacity=".7"/></svg>`; };
const salon = () => {
 const u = uid(); let duelas = ''; for (let i = -9; i <= 9; i++) duelas += `<path d="M${i * 24 + 200} 0L${i * 44 + 200} 300" stroke="#8d2a4e" stroke-width="1.4" opacity=".4"/>`;
 return `<svg class="fie-piso" viewBox="0 0 400 300" preserveAspectRatio="none"${OC}><defs><linearGradient id="${u}p"${VE}>${st(`0 #b8375f|.5 #e05f63|1 #f58f5a`)}</linearGradient><radialGradient id="${u}s" cx=".5" cy=".5" r=".72"><stop offset=".45" stop-color="#3a0530" stop-opacity="0"/><stop offset="1" stop-color="#3a0530" stop-opacity=".62"/></radialGradient></defs><rect width="400" height="300" fill="url(#${u}p)"/>${duelas}<rect width="400" height="300" fill="url(#${u}s)"/></svg><svg class="fie-pared" viewBox="0 0 400 44" preserveAspectRatio="none"${OC}><defs><linearGradient id="${u}w"${VE}>${st(`0 #48104f|1 #7a1f68`)}</linearGradient></defs><rect width="400" height="39" fill="url(#${u}w)"/><rect y="37" width="400" height="6" fill="#ffc64a"/><rect y="37.5" width="400" height="1.8" fill="#fff3bd"/></svg>`;
};
const tapete = () => { const u = uid(); let fl = ''; for (let i = 0; i < 44; i++) { const a = i * Math.PI / 22; fl += `M${f1(100 + 91 * Math.cos(a))} ${f1(52 + 42 * Math.sin(a))}L${f1(100 + 98 * Math.cos(a))} ${f1(52 + 47.5 * Math.sin(a))}`; } let pt = ''; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; pt += `<circle cx="${f1(100 + 71 * Math.cos(a))}" cy="${f1(52 + 31.5 * Math.sin(a))}" r="3.4" fill="${i % 2 ? '#fff' : '#ffd23f'}"/>`; } return `<svg class="fie-tapete" viewBox="0 0 200 106"${OC}><defs><radialGradient id="${u}" cx=".4" cy=".3" r=".8">${st(`0 #fff2a8|1 #ffb21f`)}</radialGradient></defs><ellipse cx="100" cy="56" rx="97" ry="47" fill="#3a0530" opacity=".4"/><path d="${fl}" stroke="#ffe08a" stroke-width="3"/><ellipse cx="100" cy="52" rx="92" ry="43" fill="#0fa7a4"/><ellipse cx="100" cy="51" rx="80" ry="36.5" fill="#e8276f"/>${pt}<ellipse cx="100" cy="51" rx="60" ry="26" fill="#6a35d8"/><ellipse cx="100" cy="51" rx="44" ry="18.5" fill="url(#${u})"/><path d="M100 36 104.5 46 119 46.8 107.5 53 112 63 100 57 88 63 92.5 53 81 46.8 95.5 46Z" fill="#ff5a4d"${bl(1.6)}/><path d="M26 34Q52 15 92 13"${bl(3)} fill="none" opacity=".4"/></svg>`; };
const picado = () => { let s = '', foc = ''; for (let i = 0; i < 9; i++) { const c = PAPEL[i % 6]; s += `<svg viewBox="0 0 40 34" style="left:${f1(i * 11.11)}%"${OC}><path fill-rule="evenodd" d="M2 2H38V25Q35 31 32 25 29 31 26 25 23 31 20 25 17 31 14 25 11 31 8 25 5 31 2 25ZM20 7.5Q25 9 23.5 14 20 19 16.5 14 15 9 20 7.5ZM8.5 8A2.2 2.2 0 1 0 8.6 8ZM31.5 8A2.2 2.2 0 1 0 31.6 8ZM9 17.5 12 20.5 9 23.5 6 20.5ZM31 17.5 34 20.5 31 23.5 28 20.5Z" fill="${c}"/><path d="M2 2H38V4.6H2Z" fill="#fff" opacity=".5"/></svg>`; } for (let i = 0; i < 10; i++) foc += `<i style="left:${i * 10 + 5}%;--fie-c:${PAPEL[(i * 5 + 1) % 6]};animation-delay:${i % 2 ? -0.45 : 0}s"></i>`; return `<div class="fie-picado"${OC}>${s}</div><div class="fie-focos"${OC}>${foc}</div>`; };
const notas = () => { const N = ['M9 24A5 4 0 1 1 9 23.9V5L25 2V20A5 4 0 1 1 25 19.9V9L12 11.5V24Z', 'M14 24A5.5 4.4 0 1 1 14 23.9V3Q17 9 23 11 25 15 22 19 22 13 17 12V24Z']; let s = ''; for (let i = 0; i < 7; i++) s += `<svg viewBox="-3 -1 32 32" style="left:${[8, 80, 46, 24, 66, 90, 36][i]}%;top:${[58, 50, 40, 34, 30, 74, 66][i]}%;animation-delay:${-i * 0.53}s"${OC}><path d="${N[i % 2]}" fill="${PAPEL[(i * 5 + 1) % 6]}"${bl(1.8)} paint-order="stroke"/></svg>`; return `<div class="fie-notas"${OC}>${s}</div>`; };

export const sillas = (caja, { quieto = false, toca = () => {} } = {}) => {
 const e = nodo('fie-esc fie-sala' + (quieto ? ' fie-quieto' : ''), `${salon()}${tapete()}<div class="fie-luz"${OC}><i></i><i></i></div>${picado()}<div class="fie-pista"></div>${notas()}`);
 // Es un grupo y no una imagen, porque adentro hay botones y un lector de pantalla debe encontrarlos.
 e.setAttribute('role', 'group'); caja.textContent = ''; caja.append(e);
 const pista = e.querySelector('.fie-pista'), gente = new Map(), bot = [];
 let vivo = true, unida = caja.isConnected, W = 0, H = 0, raf = 0, antes = 0, est = null, fase = '', letrero = '';
 const mide = () => { if (!vivo) return; if (e.isConnected) unida = true; else if (unida) return quita(); W = e.clientWidth; H = e.clientHeight; if (quieto && est) mueve(0, true); };
 const donde = (p) => { const a = Math.max(46, H * 0.4 - 54); return [32 + p.x * (W - 64), a + p.y * (H - 70 - a)]; };
 // A dónde va cada quien: [x, y de los pies, tamaño, capa]
 const destino = (m, t) => {
  const o = m.va; if (o.t === 'silla') { const [x, y] = donde(o.p); return [x, y + 12, 0.8, Math.round(35 + o.p.y * 192) + 1]; }
  if (o.t === 'orilla') { const s = Math.min(34, (W - 14) / o.de), x = 7 + s / 2 + o.i * s; return [o.der ? W - x : x, H - 7, 0.62, 900 + o.i]; }
  if (o.t === 'centro') { const k = [0, 1.75, 1.45, 1.1][o.de]; return [W / 2 + (o.i - (o.de - 1) / 2) * 50 * k, H * 0.58 + 26, k, 700 + o.i]; }
  const a = o.i / o.de * Math.PI * 2 + (quieto ? 0.4 : t / 1500), y = Math.sin(a), cy = (86 + H - 50) / 2; return [W / 2 + Math.cos(a) * (W / 2 - 34), cy + y * (H - 50 - cy), 0.84 + y * 0.1, Math.round(100 + y * 60)];
 };
 const mueve = (dt, ya) => { if (!W) return; const t = Date.now() % 9424778; for (const m of gente.values()) { const [x, y, k, z] = destino(m, t); if (ya || m.x === undefined) { m.x = x; m.y = y; m.k = k; } else { const q = 1 - Math.exp(-dt / (m.va.t === 'ronda' ? 110 : 85)); m.x += (x - m.x) * q; m.y += (y - m.y) * q; m.k += (k - m.k) * q; } const tr = `translate3d(${f1(m.x)}px,${f1(m.y)}px,0) scale(${m.k.toFixed(3)})`; if (tr !== m.tr) m.el.style.transform = m.tr = tr; if (z !== m.z) m.el.style.zIndex = m.z = z; } };
 const paso = (t) => { raf = 0; if (!vivo) return; if (e.isConnected) unida = true; else if (unida) return quita(); mueve(Math.min(80, t - (antes || t - 16))); antes = t; raf = requestAnimationFrame(paso); };
 const boton = (i) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'fie-silla'; b.innerHTML = silla(VIVOS[i % 7]); b.hidden = true; let ult = -1e9;
  const va = () => { const t = performance.now(); if (b.disabled || !vivo || t - ult < 350) return; ult = t; if (!quieto) b.firstChild.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.1,.84)' }, { transform: 'scale(1)' }], 220); toca(i); };
  b.addEventListener('pointerdown', (v) => { if (v.isPrimary === false && v.pointerType === 'mouse') return; va(); });
  b.addEventListener('click', (v) => { if (v.detail === 0) va(); }); // teclado y lectores de pantalla
  pista.append(b); return b;
 };
 const cambia = (o, k, v) => { if (o[k] !== v) o[k] = v; };
 const pon = (s) => {
  if (!vivo || !s) return; const primera = !est; est = s; const nueva = s.fase !== fase; fase = s.fase;
  const gn = s.gente || [], fuera = new Set(s.fuera || []), pu = fase === 'sienta' ? s.puestos || [] : [], sent = new Map();
  pu.forEach((p, i) => { if (p.id !== null && p.id !== undefined && p.id !== '') sent.set(p.id, i); });
  if (nueva) e.dataset.fase = fase;
  while (bot.length < pu.length) bot.push(boton(bot.length));
  bot.forEach((b, i) => {
   const p = pu[i]; if (!p) { cambia(b, 'hidden', true); return; }
   const xy = p.x + ',' + p.y; if (b.dataset.xy !== xy) { b.dataset.xy = xy; b.style.left = `calc(32px + ${p.x} * (100% - 64px))`; b.style.top = `calc(max(46px,40% - 54px) + ${p.y} * (100% - 70px - max(46px,40% - 54px)))`; b.style.zIndex = Math.round(35 + p.y * 192); }
   const de = gn.find((g) => sent.get(g.id) === i), oc = [...sent.values()].includes(i), et = oc ? `Silla ocupada${de?.n ? ' por ' + de.n : ''}` : 'Silla libre';
   cambia(b, 'disabled', oc || !s.puedo); if (b.getAttribute('aria-label') !== et) b.setAttribute('aria-label', et); cambia(b, 'hidden', false);
  });
  const hay = new Set(gn.map((g) => g.id)); for (const [id, m] of gente) if (!hay.has(id)) { m.el.remove(); gente.delete(id); }
  const viv = gn.filter((g) => !fuera.has(g.id)), esperan = viv.filter((g) => !sent.has(g.id)), hayF = gn.filter((g) => fuera.has(g.id));
  gn.forEach((g, i) => {
   let m = gente.get(g.id); if (!m) { m = muneco(g, null); if (!colorDe(m.fi)) m.cab.style.setProperty('--fie-c', VIVOS[i % 8]); m.a.style.animationDelay = `${-(i * 0.17)}s`; gente.set(g.id, m); pista.append(m.el); }
   if (g.html !== m.html) { m.html = g.html; m.fi.innerHTML = g.html || ''; }
   const yo = g.id === s.yo; if (yo !== !!m.yo) { m.yo = yo; m.el.classList.toggle('fie-yo', yo); m.el.querySelector('.fie-tu')?.remove(); if (yo) m.cab.insertAdjacentHTML('beforeend', '<b class="fie-tu">Tú</b>'); }
   const antesT = m.va?.t; let pose, cara;
   if (fuera.has(g.id)) { m.va = { t: 'orilla', i: hayF.indexOf(g), de: gn.length }; pose = 'cae'; cara = 'triste'; }
   else if (sent.has(g.id)) { m.va = { t: 'silla', p: pu[sent.get(g.id)] }; pose = 'sienta'; cara = 'feliz'; }
   else if (fase === 'fin' && viv.length <= 3) { m.va = { t: 'centro', i: viv.indexOf(g), de: viv.length }; pose = 'gana'; cara = 'feliz'; }
   else if (fase === 'sienta') { m.va = { t: 'orilla', der: 1, i: esperan.length - 1 - esperan.indexOf(g), de: gn.length }; pose = 'gana'; cara = 'busca'; }
   else { m.va = { t: 'ronda', i: viv.indexOf(g), de: viv.length }; pose = fase === 'fin' ? 'gana' : 'baila'; cara = 'feliz'; }
   m.pon(pose, cara); if (m.el.dataset.va !== m.va.t) m.el.dataset.va = m.va.t;
   if (antesT && antesT !== m.va.t) { if (quieto) m.el.animate([{ opacity: 0 }, { opacity: 1 }], 350); else if (m.va.t === 'silla') m.cab.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-9px)' }, { transform: 'translateY(4px)' }, { transform: 'translateY(0)' }], { duration: 380, easing: 'ease-out' }); }
  });
  if (nueva) { e.querySelector('.fie-conf')?.remove(); if (fase === 'fin') e.insertAdjacentHTML('beforeend', confeti(18)); }
  const libres = pu.length - sent.size, txt = fase === 'baila' ? `Suena la música. ${viv.length} personas bailan alrededor del tapete.` : fase === 'sienta' ? `Se calló la música. ${libres === 1 ? 'Queda 1 silla libre' : `Quedan ${libres} sillas libres`}.` : viv.length ? `Terminó el juego de las sillas. Ganó ${lista(viv)}.` : 'Terminó el juego de las sillas.';
  if (txt !== letrero) e.setAttribute('aria-label', letrero = txt);
  if (quieto) mueve(0, true); else { if (primera) mueve(0, true); if (!raf) { antes = 0; raf = requestAnimationFrame(paso); } }
 };
 const quita = () => { if (!vivo) return; vivo = false; cancelAnimationFrame(raf); ro.disconnect(); e.getAnimations?.({ subtree: true }).forEach((a) => a.cancel()); e.remove(); gente.clear(); };
 const ro = new ResizeObserver(mide); ro.observe(e); mide();
 return { pon, quita };
};

const gd = (n) => `rotate(calc(var(--fie-d)*${n}deg))`;
export const CSS = `
.fie-esc{position:relative;width:100%;height:min(230px,34dvh);overflow:hidden;border-radius:24px;isolation:isolate;contain:layout paint;font-family:Poppins,system-ui,sans-serif;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;background:#5fc53f;box-shadow:0 10px 24px #0006}
.fie-esc::after{content:"";position:absolute;inset:0;border-radius:24px;box-shadow:inset 0 0 0 2px #ffffff38,inset 0 3px 8px #ffffff40,inset 0 -8px 16px #1a052a38;pointer-events:none;z-index:9}
.fie-esc svg,.fie-esc i{position:absolute}
.fie-esc svg{display:block;overflow:visible;stroke-linecap:round;stroke-linejoin:round}
.fie-mundo{position:absolute;left:50%;bottom:0;width:0;height:0;transform-origin:0 0}
.fie-fondo{left:-400px;top:-330px;width:800px;height:330px}
.fie-tira{will-change:transform;z-index:2}
.fie-rope{transition:opacity .35s,transform .35s cubic-bezier(.5,0,.9,.5)}
.fie-soga{left:-200px;top:-20px;width:400px;height:60px}
.fie-panu{left:-20px;top:-10px;width:40px;height:44px;transform-origin:20px 10px;animation:fie-onda 1.5s ease-in-out infinite alternate}
.fie-frente{left:-70px;top:-20px;width:140px;height:20px;z-index:3;opacity:0;transition:opacity .2s .45s}
.fie-cuerda[data-gana="0"] .fie-frente,.fie-cuerda[data-gana="1"] .fie-frente{opacity:1}
.fie-cuerda[data-fase=fin] .fie-rope{transform:translateY(30px);opacity:0}
.fie-m{will-change:transform;pointer-events:none}
.fie-somb{left:-19px;top:-5px;width:38px;height:10px;border-radius:50%;background:#1a052a;opacity:.28}
.fie-m,.fie-a,.fie-b,.fie-tira,.fie-rope{position:absolute;left:0;top:0;width:0;height:0}
.fie-cu{left:-40px;top:-66px;width:80px;height:74px}
.fie-cuerda .fie-m[style*="--fie-d: 1"] .fie-cu,.fie-cuerda .fie-m[style*="--fie-d:1"] .fie-cu{transform:scaleX(-1)}
.fie-cab{position:absolute;left:-19px;margin-top:-19px;width:38px;height:38px;border-radius:50%;background:#fff;box-shadow:0 0 0 2.5px var(--fie-c,#ffcf3f),0 3px 6px 1px #2b062666}
.fie-cab::after{content:"";position:absolute;inset:0;border-radius:50%;background:radial-gradient(ellipse 46% 26% at 34% 18%,#ffffffb8,#fff0),radial-gradient(circle at 40% 32%,#0000 56%,#2b062652);pointer-events:none}
.fie-fi{position:absolute;inset:0;border-radius:50%;overflow:hidden}
.fie-fi .ic{display:block!important;position:static!important;width:100%!important;height:100%!important;margin:0!important;padding:0!important;border:0!important;border-radius:50%!important;box-shadow:none!important;box-sizing:border-box!important;overflow:hidden;background:#fff;animation:none!important;translate:none!important}
.fie-fi svg.ic{padding:17%!important}
.fie-fi .ic img,.fie-fi>img{display:block!important;width:100%!important;height:100%!important;max-width:none;object-fit:cover;border-radius:50%}
.fie-cara{left:-5px;top:-9px;width:48px;height:52px;z-index:1}
.fie-cuerda .fie-a{transform:${gd(17)}}
.fie-cuerda .fie-cab{transform:${gd(-9)}}
.fie-cuerda[data-fase=listos] .fie-a{animation:fie-listo 1.1s ease-in-out var(--fie-t) infinite alternate}
.fie-cuerda[data-fase=jala] .fie-a{animation:fie-jala .32s cubic-bezier(.45,0,.4,1) var(--fie-t) infinite alternate}
.fie-cuerda[data-fase=jala] .fie-tiron{animation:fie-tiron .32s cubic-bezier(.45,0,.4,1) infinite alternate}
.fie-cuerda[data-fase=fin] .fie-a,.fie-cuerda[data-fase=fin] .fie-cab{transform:none}
.fie-cuerda[data-fase=fin] .fie-gana .fie-a{animation:fie-brinca .52s cubic-bezier(.3,.6,.5,1) var(--fie-t) infinite alternate}
.fie-cuerda[data-gana="-1"][data-fase=fin] .fie-a{animation:fie-resopla .7s ease-in-out var(--fie-t) infinite alternate}
.fie-lodo .fie-somb{opacity:0}
.fie-lodo[data-pose=lodo] .fie-cab{animation:fie-mareo .9s ease-in-out var(--fie-t) infinite alternate}
.fie-salpica{position:absolute;left:0;top:-16px;width:0;height:0;z-index:4}
.fie-salpica i{top:0;border-radius:50%;background:radial-gradient(circle at 35% 30%,#d49a64,#764220 55%,#4c2610);opacity:0;animation:fie-gota .62s linear both}
.fie-conf{position:absolute;inset:0;z-index:8;pointer-events:none;overflow:hidden}
.fie-conf i{top:-14px;width:8px;height:8px;opacity:0;animation:fie-cae 2.4s linear infinite}
.fie-sala{height:min(300px,44dvh);background:#e05f63}
.fie-piso{left:0;top:0;width:100%;height:100%}
.fie-pared{left:0;top:0;width:100%;height:min(44px,15%)}
.fie-tapete{left:50%;top:calc(50% + 14px);width:64%;height:auto;transform:translate(-50%,-50%)}
.fie-picado{position:absolute;left:0;right:0;top:-1px;height:30px}
.fie-picado svg{top:0;width:11.11%;height:30px;transform-origin:50% 0}
.fie-focos i{top:29px;width:9px;height:9px;margin-left:-4px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,var(--fie-c) 55%);box-shadow:0 0 9px 3px var(--fie-c);animation:fie-foco .45s ease-in-out infinite alternate}
.fie-luz i{top:20px;width:46%;height:120%;left:27%;transform-origin:50% 0;background:linear-gradient(#fff6b5a6,#fff6b500 82%);clip-path:polygon(46% 0,54% 0,100% 100%,0 100%);opacity:0;transition:opacity .15s}
.fie-luz i:first-child{left:-2%}.fie-luz i:last-child{left:56%;background:linear-gradient(#a8f6ffa6,#a8f6ff00 82%)}
.fie-sala[data-fase=baila] .fie-luz i{opacity:.7;animation:fie-luz 1.9s ease-in-out infinite alternate}
.fie-sala[data-fase=baila] .fie-luz i:last-child{animation-delay:-1.9s}
.fie-sala[data-fase=sienta] .fie-focos i{animation:none}
.fie-pista{position:absolute;inset:0;z-index:2;isolation:isolate}
.fie-notas{position:absolute;inset:0;z-index:3;pointer-events:none;opacity:0;transition:opacity .12s}
.fie-sala[data-fase=baila] .fie-notas{opacity:1}
.fie-notas svg{width:24px;height:24px;margin-left:-12px;opacity:0}
.fie-sala[data-fase=baila] .fie-notas svg{animation:fie-nota 3.7s ease-in-out infinite}
.fie-esc button.fie-silla{all:unset;position:absolute!important;box-sizing:border-box;width:58px!important;height:60px!important;min-width:56px!important;min-height:56px!important;margin:-30px 0 0 -29px!important;padding:0!important;background:none!important;box-shadow:none!important;border:0!important;opacity:1!important;cursor:pointer;touch-action:manipulation;animation:fie-pum .17s cubic-bezier(.3,.7,.4,1) both;transform-origin:50% 92%}
.fie-esc button.fie-silla[hidden]{display:none!important}
.fie-esc button.fie-silla:disabled{cursor:default}
.fie-esc button.fie-silla:focus-visible{outline:3px solid #fff;outline-offset:1px;border-radius:18px}
.fie-silla svg{left:0;top:0;width:58px;height:60px;pointer-events:none;transform-origin:50% 92%}
.fie-m[data-va=silla] .fie-somb{opacity:0}
.fie-m[data-va=ronda] .fie-a{animation:fie-baila .44s ease-in-out infinite alternate}
.fie-m[data-va=orilla][data-pose=gana] .fie-a{animation:fie-nervio .2s ease-in-out infinite alternate}
.fie-m[data-va=centro] .fie-a{animation:fie-brinca .52s cubic-bezier(.3,.6,.5,1) infinite alternate}
.fie-m[data-pose=cae][data-va=orilla] .fie-a{animation:fie-llora 1.3s ease-in-out infinite alternate}
.fie-lag{animation:fie-lagrima 1.1s ease-in infinite}
.fie-pie{top:-20px;width:28px;height:24px}
.fie-piei{left:-20px}.fie-pied{left:-8px}
.fie-m[data-va=ronda] .fie-pie{animation:fie-pisa .44s ease-in-out infinite alternate}
.fie-m[data-va=ronda] .fie-pied{animation-delay:-.44s}
.fie-yo .fie-cab{box-shadow:0 0 0 3px #ffd83a,0 0 0 5px #fff,0 3px 10px 3px #2b062680}
.fie-tu{position:absolute;left:50%;top:-31px;transform:translateX(-50%);z-index:2;padding:1px 8px 2px;border-radius:99px;background:linear-gradient(#ffe978,#ffbe1f);color:#4a1500;font:800 12px/15px Poppins,system-ui,sans-serif;box-shadow:0 2px 4px #2b062680,inset 0 1px 0 #fff}
.fie-m[data-va=silla] .fie-tu,.fie-m[data-va=centro] .fie-tu{top:40px}
.fie-quieto *,.fie-quieto button.fie-silla{animation:none!important}
.fie-quieto button.fie-silla{animation:fie-ve .17s linear both!important}
.fie-quieto .fie-notas svg{opacity:.9}
.fie-quieto .fie-conf i{opacity:.95;top:var(--fie-h)}
@keyframes fie-listo{from{transform:${gd(14)}}to{transform:${gd(17)}}}
@keyframes fie-jala{from{transform:${gd(12)}}to{transform:${gd(21)}}}
@keyframes fie-tiron{from{transform:translate(-1.5px,.6px)}to{transform:translate(1.5px,-.6px)}}
@keyframes fie-onda{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}
@keyframes fie-brinca{0%{transform:translateY(0) scale(1.09,.9)}25%{transform:translateY(-3px) scale(.96,1.05)}100%{transform:translateY(-15px)}}
@keyframes fie-resopla{from{transform:scale(1,1)}to{transform:scale(1.04,.95)}}
@keyframes fie-mareo{from{transform:rotate(-13deg)}to{transform:rotate(13deg)}}
@keyframes fie-gota{0%{transform:scale(.2);opacity:1}45%{transform:translate(calc(var(--fie-x)*.55),var(--fie-y));opacity:1}85%{opacity:1}100%{transform:translate(var(--fie-x),6px);opacity:0}}
@keyframes fie-cae{0%{transform:translateY(0) rotate(0);opacity:1}85%{opacity:1}100%{transform:translateY(310px) rotate(var(--fie-g));opacity:0}}
@keyframes fie-foco{from{opacity:.4}to{opacity:1}}
@keyframes fie-luz{from{transform:rotate(-20deg)}to{transform:rotate(20deg)}}
@keyframes fie-nota{0%{transform:translateY(14px) rotate(-14deg) scale(.6);opacity:0}20%{opacity:1}50%{transform:translateY(-16px) rotate(12deg) scale(1)}80%{opacity:1}100%{transform:translateY(-48px) rotate(-12deg) scale(.9);opacity:0}}
@keyframes fie-pum{0%{transform:scale(.3,.1);opacity:1}60%{transform:scale(.94,1.2)}100%{transform:none;opacity:1}}
@keyframes fie-ve{from{opacity:.3}to{opacity:1}}
@keyframes fie-baila{0%{transform:translateY(0) rotate(-9deg) scale(1.04,.95)}50%{transform:translateY(-5px) rotate(0)}100%{transform:translateY(0) rotate(9deg) scale(1.04,.95)}}
@keyframes fie-pisa{from{transform:translateY(0)}to{transform:translateY(-6px)}}
@keyframes fie-nervio{from{transform:translateX(-1.5px)}to{transform:translateX(1.5px) translateY(-3px)}}
@keyframes fie-llora{from{transform:rotate(-5deg)}to{transform:rotate(5deg) scale(1,.96)}}
@keyframes fie-lagrima{0%{transform:translateY(-2px);opacity:0}25%{opacity:1}75%{opacity:1}100%{transform:translateY(12px);opacity:0}}
`;
