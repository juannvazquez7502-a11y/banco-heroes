// La entrada de cada evento: primero el dibujo de su grupo y luego el dibujo y el nombre de ese evento.
import { EVENTOS, evento, tono, clase } from './eventos.mjs';
import { D } from './iconos.mjs';
const LETRERO = { quien: ['ADIVINA', 'EL PERSONAJE'], apuesta: ['HAGAN SUS', 'APUESTAS'], pregunta: ['HORA DE', 'PREGUNTAS'], ojo: ['OJO DE', 'ÁGUILA'], elige: ['ESCOGE', 'BIEN'], reto: ['JUEGOS', 'DEL PATIO'], dado: ['A TIRAR', 'LOS DADOS'], bueno: ['GOLPE DE', 'SUERTE'], malo: ['¡QUÉ', 'MALA PATA!'], voto: ['HORA DE', 'VOTAR'] };
// El sonido de cada grupo. Los que llevan magia de fondo dicen cuál.
export const SUENA = { quien: 'foco', apuesta: 'feria', pregunta: 'tele', ojo: 'aguila', elige: 'cortina', reto: 'recreo', dado: 'todosd', bueno: 'gemas', malo: 'doom', voto: 'urna' }, MAGIA = ['bueno'];
const az = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const llueve = (n, f) => Array.from({ length: n }, (_, i) => f(i, `left:${(4 + az(i, 1) * 88).toFixed(1)}%;--d:${(az(i, 2) * 0.7).toFixed(2)}s;--g:${Math.round(az(i, 3) * 720 - 360)}deg`)).join('');
const PUNTOS = { 1: [4], 3: [0, 4, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const dado = (n) => `<svg viewBox="0 0 60 60"><rect x="2" y="2" width="56" height="56" rx="14" fill="#fff" stroke="#c9d2e6" stroke-width="2"/>${PUNTOS[n].map((k) => `<circle cx="${15 + (k % 3) * 15}" cy="${15 + Math.floor(k / 3) * 15}" r="5.500" fill="#1d1a45"/>`).join('')}</svg>`;
const boleta = (si) => `<svg viewBox="0 0 60 76"><rect x="2" y="2" width="56" height="72" rx="8" fill="#fff" stroke="#c9d2e6" stroke-width="2"/><path d="${si ? 'M15 38l11 12 20-26' : 'M17 24l26 28M43 24 17 52'}" fill="none" stroke="${si ? '#1c9a4b' : '#d6131c'}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const trebol = '<svg viewBox="-30 -30 60 66"><path d="M0 6Q2 24 12 34" fill="none" stroke="#0c6b35" stroke-width="5" stroke-linecap="round"/>' + [0, 90, 180, 270].map((g) => `<path transform="rotate(${g})" d="M0-1C-15-8-15-27-5-26Q0-25 0-20 0-25 5-26C15-27 15-8 0-1z" fill="${g % 180 ? '#7dff9f' : '#4fe57d'}" stroke="#0c6b35" stroke-width="1.500"/>`).join('') + '</svg>';
const huella = '<svg viewBox="-30 -30 60 60"><g fill="#ff5a6a"><path d="M0-2C12-2 19 9 17 17 15 24 6 21 0 21S-15 24-17 17C-19 9-12-2 0-2z"/><ellipse cx="-19" cy="-5" rx="5.500" ry="8" transform="rotate(-24 -19 -5)"/><ellipse cx="-7" cy="-16" rx="5.500" ry="8.500"/><ellipse cx="7" cy="-16" rx="5.500" ry="8.500"/><ellipse cx="19" cy="-5" rx="5.500" ry="8" transform="rotate(24 19 -5)"/></g></svg>';
const pelota = (a, b) => `<svg viewBox="-30 -30 60 60"><circle r="27" fill="${a}" stroke="#15151f" stroke-width="2.500"/><path d="M-27 0Q0-13 27 0 0 13-27 0zM0-27Q13 0 0 27-13 0 0-27z" fill="${b}" stroke="#15151f" stroke-width="1.500"/></svg>`;
const ARTE = {
  ojo: () => `<div class="ar9">${D.ojo}</div><div class="oj9 a"></div><div class="oj9 b"></div>`,
  elige: () => [6, 37.500, 69].map((x, i) => `<div class="el9" style="left:${x}%;--d:${(i * 0.13).toFixed(2)}s">?</div>`).join(''),
  quien: () => `<div class="fo9 a"></div><div class="fo9 b"></div><div class="ar9"><div class="si9">${D.quien}</div></div>${[['12%', '20%'], ['76%', '16%'], ['8%', '66%'], ['82%', '64%'], ['44%', '7%']].map(([x, y], i) => `<p class="q9" style="left:${x};top:${y};--d:${i * 0.13}s">?</p>`).join('')}`,
  apuesta: () => `<div class="fc9">${Array.from({ length: 28 }, (_, i) => { const l = i % 4, p = 7 + Math.floor(i / 4) * 14.2; return `<em class="${i % 2 ? 'x' : ''}" style="${['top', 'bottom', 'left', 'right'][l]}:10px;${l < 2 ? 'left' : 'top'}:${p.toFixed(1)}%"></em>`; }).join('')}</div>${llueve(16, (i, s) => `<div class="mo9" style="${s}">${D[i % 4 ? 'moneda' : 'billetes']}</div>`)}<div class="ar9 bo9">${D.bolsa}</div>`,
  pregunta: () => '<div class="ar9"><p class="qq9">?</p></div><div class="te9 a"></div><div class="te9 b"></div>',
  dado: () => `${[6, 5, 3, 1, 5, 6].map((n, i) => `<div class="da9" style="left:${8 + i * 15}%;--d:${(i * 0.09).toFixed(2)}s;--g:${i % 2 ? 540 : -540}deg;--h:${i % 2 ? -7 : 7}vh">${dado(n)}</div>`).join('')}<div class="ar9">${D.dados}</div>`,
  voto: () => `${llueve(9, (i, s) => `<div class="pa9" style="${s}">${boleta(i % 3)}</div>`)}<div class="ar9"><div class="ur9">${boleta(1)}<div></div></div></div>`,
  reto: () => `<div class="pp9">${['#ff3f8e', '#ffd23f', '#12a66a', '#ff7a2e', '#7c4dff', '#22b8cf'].map((k, i) => `<i style="--k:${k};--d:${(i * 0.05).toFixed(2)}s"></i>`).join('')}</div>${[['#ff3b4a', '#fff'], ['#ffd23f', '#2f62c9'], ['#21b35c', '#fff'], ['#ff7ac0', '#ffe14a']].map((z, i) => `<div class="ba9" style="left:${7 + i * 22}%;--d:${(i * 0.1).toFixed(2)}s;--x:${i % 2 ? 60 : -60}vw">${pelota(...z)}</div>`).join('')}`,
  bueno: () => llueve(12, (i, s) => `<div class="tr9" style="${s}">${trebol}</div>`), malo: () => `<div class="al9"></div>${[[8, 74, 20], [27, 60, -8], [16, 42, 24], [40, 30, 4], [62, 18, 30], [78, 34, 12], [70, 60, -14]].map(([x, y, g], i) => `<div class="hu9" style="left:${x}%;top:${y}%;--g:${g}deg;--d:${(i * 0.09).toFixed(2)}s">${huella}</div>`).join('')}`,
};
export const entrada = (k, ya = 0) => {
  const c = clase(k), [a, b] = LETRERO[c], [, , n, ic] = evento(k), m = Math.max(0, EVENTOS.findIndex((e) => e[0] === k)) % 8;
  return `<div class="curso c-${c} ${tono(k)}" role="status" style="--y:-${Math.max(0, Math.round(ya))}ms;--l:${Math.max(a.length, b.length)}">${MAGIA.includes(c) ? '<i class="luz"></i><i class="ond"></i>' : ''}${ARTE[c]()}<div class="en9"><div class="ic9 m${m}">${D[ic] || ''}</div><b><span>${a}</span><span>${b}</span></b><em class="no9">${n}</em></div></div>`;
};
