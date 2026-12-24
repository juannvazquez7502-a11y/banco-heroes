// El final de la partida: podio de tres lugares, corona y confeti. La fortuna es dinero + propiedades (según tu porcentaje) + inversiones.
import { D } from './iconos.mjs';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
export const COLOR = [['bal', 'Dinero', 'billetes'], ['props', 'Propiedades', 'hipoteca'], ['inv', 'Inversiones', 'grafica']];
// Con el mismo total comparten lugar. Quien ganó con una carta de victoria va primero aunque tenga menos.
export const lugares = (l, gano, sinProps) => l.reduce((a, r, i) => { const t = r.bal + (sinProps ? 0 : r.props) + r.inv, b = a[i - 1]; a.push({ ...r, t, lugar: b && b.t === t && b.id !== gano && !b.out === !r.out ? b.lugar : i + 1 }); return a; }, []).slice(0, 3);
export const barra = (r) => { const s = COLOR.reduce((a, [k]) => a + Math.max(0, r[k]), 0) || 1; return COLOR.map(([k], i) => (r[k] > 0 ? `<i class="p${i}" style="flex:${(r[k] / s).toFixed(4)}"></i>` : '')).join(''); };
export const partes3 = (r, f) => COLOR.map(([k, n, i]) => `<div>${D[i]}<b style="--n:${f(r[k]).length}">${f(r[k])}</b><small>${n}</small></div>`).join('');

// d: { dinero(c), icono(id), nombre(id), yo }
export const podio = (caja, l, d) => {
  const uno = l.filter((r) => r.lugar === 1), yo = uno.some((r) => r.id === d.yo), tit = uno.length > 1 ? '¡Empate!' : yo ? '¡Ganaste!' : `¡Ganó ${d.nombre(l[0].id)}!`, orden = [l[1], l[0], l[2]].filter(Boolean);
  caja.innerHTML = `<div class="ev-c pod"><canvas aria-hidden="true"></canvas><h2 id="evt">${esc(tit)}</h2><div class="gradas n${l.length}">${orden.map((r) => `<button class="gr g${r.lugar}" data-a="podQuien" data-v="${r.id}" aria-pressed="${r === l[0]}" aria-label="${esc(`Lugar ${r.lugar}: ${d.nombre(r.id)}, ${d.dinero(r.t)}`)}">${r.lugar === 1 ? `<span class="cor">${D.corona}</span>` : ''}<span class="car">${d.icono(r.id)}</span><b>${esc(d.nombre(r.id))}</b><span class="tot">${esc(d.dinero(r.t))}</span><span class="blq"><span class="bar" aria-hidden="true">${barra(r)}</span><strong>${r.lugar}</strong></span></button>`).join('')}</div><div class="mos3" id="podd" aria-live="polite">${partes3(l[0], d.dinero)}</div><button class="go ev-g" data-a="podYa" autofocus>Ver detalles</button></div>`;
};

// Confeti de colores de Monopoly y billetes. Se detiene solo a los 10 segundos o al cerrar.
export const confeti = (caja, espera = 0) => {
  const c = caja.querySelector('canvas'); if (!c || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const w = (c.width = caja.clientWidth), h = (c.height = caja.clientHeight), x = c.getContext('2d'), col = ['#d6131c', '#ffdf2b', '#1fb25a', '#0a72ef', '#f28c1e', '#d63a8e', '#a6dcf5', '#52e08f', '#ffffff'], bi = new Image(); bi.src = 'ic/billetes.webp';
  const r = (a, b) => a + Math.random() * (b - a), P = [];
  // Dos cañones a los lados y luego lluvia desde arriba.
  for (let i = 0; i < 130; i++) { const z = i % 2; P.push({ t: r(0, 0.35), x: z ? w + 5 : -5, y: h * 0.62, vx: (z ? -1 : 1) * r(90, 430), vy: -r(420, 860) }); }
  for (let i = 0; i < 150; i++) P.push({ t: r(0.7, 6), x: r(0, w), y: -30, vx: r(-30, 30), vy: r(60, 150) });
  P.forEach((p, i) => { p.c = col[i % col.length]; p.b = i % 14 === 0; p.s = r(6, 12); p.g = r(0, 6.3); p.vg = r(-7, 7); p.f = r(2, 6); });
  const T0 = performance.now() + espera; let ult = T0;
  const cuadro = (n) => {
    if (!c.isConnected || !caja.open || n - T0 > 10000) return x.clearRect(0, 0, w, h); requestAnimationFrame(cuadro); const s = (n - T0) / 1000, dt = Math.min(0.04, Math.max(0, (n - ult) / 1000)); ult = n; if (s < 0) return; x.clearRect(0, 0, w, h);
    for (const p of P) {
      if (s < p.t || p.y > h + 40) continue; p.vy = Math.min(p.vy + 620 * dt, p.vy < 0 ? 1e9 : 190); p.vx *= 1 - 0.9 * dt; p.x += (p.vx + Math.sin(s * p.f + p.g) * 24) * dt; p.y += p.vy * dt; p.g += p.vg * dt;
      x.save(); x.translate(p.x, p.y); x.rotate(p.g); if (p.b && bi.complete && bi.naturalWidth) x.drawImage(bi, -17, -17, 34, 34); else { x.scale(1, Math.cos(s * p.f + p.g)); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66); } x.restore();
    }
  };
  requestAnimationFrame(cuadro);
};
