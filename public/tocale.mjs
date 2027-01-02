// ¿A quién le tocará? Una ruleta con tres picos o unos dados con las caras de todos.
// El banco ya escogió al azar entre toda la mesa. Aquí se ve girar, igual en todos los celulares.
const quieto = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const semilla = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const revuelve = (l, z) => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const k = Math.floor(z() * (i + 1)); [r[i], r[k]] = [r[k], r[i]]; } return r; };
export const FRENA = 0.8; // parte del tiempo que gira; lo demás es para ver a quién le tocó
// Los pedazos de la ruleta. Cada persona sale el mismo número de veces, y cada pico cae en quien escogió el banco.
export const gajos = (todos, ids, sem) => {
  const z = semilla(sem), q = ids.length, n = todos.length, una = n % q === 0 && n / q > 1 && n > 5, B = una ? n / q : n * Math.ceil(6 / (n * q)), r = Math.floor(z() * B), L = [], otros = una ? revuelve(todos.filter((x) => !ids.includes(x)), z) : [];
  for (const id of ids) {
    if (una) { const s = otros.splice(0, B - 1); s.splice(r, 0, id); L.push(...s); continue; }
    const s = Array.from({ length: B / n }, () => revuelve(todos, z)).flat(), i = s.indexOf(id); [s[i], s[r]] = [s[r], s[i]]; L.push(...s);
  }
  return { L, B, r, giro: -((r + 0.5 + (z() - 0.5) * 0.56) * 360) / L.length };
};
// Las seis caras de cada dado: al frente queda quien escogió el banco.
export const caras = (todos, ids, sem) => { const z = semilla(sem); return ids.map((id) => { const o = revuelve(todos.filter((x) => x !== id), z); return Array.from({ length: 6 }, (_, i) => (i ? o[(i - 1) % o.length] : id)); }); };
const CARA = ['rotateY(0deg)', 'rotateY(180deg)', 'rotateY(90deg)', 'rotateY(-90deg)', 'rotateX(90deg)', 'rotateX(-90deg)'], PICO = ['#ff3b4a', '#2f8bff', '#21b35c'];
const pt = (g, r) => `${(r * Math.sin((g * Math.PI) / 180)).toFixed(2)} ${(-r * Math.cos((g * Math.PI) / 180)).toFixed(2)}`;

// h: { cara(id), color(id) }
export const sorteo = ({ ids, todos, modo }, sem, h) => {
  if (modo === 'dados') return `<div class="tl9 tl-d" aria-hidden="true" style="--q:${ids.length}">${caras(todos, ids, sem).map((l) => `<div class="tl-v"><div class="tl-c">${l.map((id, i) => `<div class="tl-f" style="transform:${CARA[i]} translateZ(calc(var(--s)/2));--k:${h.color(id)}">${h.cara(id)}</div>`).join('')}</div></div>`).join('')}</div>`;
  const { L, B, r, giro } = gajos(todos, ids, sem), a = 360 / L.length;
  return `<div class="tl9 tl-r" aria-hidden="true"><div class="tl-g" data-g="${giro.toFixed(2)}" style="transform:rotate(${giro.toFixed(2)}deg);--t:${Math.min(23, 205 / L.length).toFixed(1)}cqw"><svg viewBox="-100 -100 200 200" aria-hidden="true"><circle r="100" fill="#15151f"/>${L.map((id, i) => `<path d="M0 0L${pt(i * a, 95)}A95 95 0 0 1 ${pt((i + 1) * a, 95)}Z" fill="${h.color(id)}" stroke="#fff" stroke-width="1.500"/>`).join('')}<circle r="19" fill="#15151f"/><circle r="14" fill="#ffd23f"/></svg>${L.map((id, i) => `<span class="tl-p${i % B === r ? ' si' : ''}" style="--a:${((i + 0.5) * a).toFixed(2)}deg">${h.cara(id)}</span>`).join('')}</div>${ids.map((_, i) => `<i class="tl-x" style="--a:${(i * 360) / ids.length}deg;--k:${PICO[i % 3]}"></i>`).join('')}</div>`;
};
// Lo pone a girar. Quien entra tarde lo ve desde donde va.
export const echa = (caja, x, ya, ms) => {
  const e = caja.querySelector('.tl9'), G = ms * FRENA; caja.querySelector('.tl-s')?.style.setProperty('--f', `${Math.round(G - ya)}ms`); if (!e || quieto() || ya >= G) return;
  const va = (q, l, o) => { const w = q.animate(l, { fill: 'backwards', ...o }); w.currentTime = Math.max(0, ya); }, g = e.querySelector('.tl-g');
  if (g) return va(g, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${Number(g.dataset.g) + 2160}deg)` }], { duration: G, easing: 'cubic-bezier(.13,.6,.18,1)' });
  e.querySelectorAll('.tl-v').forEach((v, i) => {
    const d = G * (0.76 + i * 0.12), s = i % 2 ? -1 : 1;
    va(v.firstChild, [{ transform: `rotateX(${1080 * s}deg) rotateY(${-1440 * s}deg)` }, { transform: 'none' }], { duration: d, easing: 'cubic-bezier(.14,.6,.25,1)' });
    va(v, [{ transform: `translate(${-70 * s}vw,-52vh)` }, { transform: `translate(${-20 * s}vw,0)`, offset: 0.36 }, { transform: `translate(${-9 * s}vw,-13vh)`, offset: 0.56 }, { transform: 'none', offset: 0.8 }, { transform: 'translateY(-2vh)', offset: 0.89 }, { transform: 'none' }], { duration: d, easing: 'linear' });
  });
};
