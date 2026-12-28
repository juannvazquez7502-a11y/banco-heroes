// Eventos de preguntas: ¿Quién es el personaje? y ¿Qué sabes de México? Las preguntas viven en el banco: aquí solo llega la que toca.
// Hay cuatro formas: silueta negra (sil), emojis con una pista al final (emo y ult), tres pistas escritas (pis) y pregunta (pre).
import { habla, calla, voz, trae } from './sonidos.mjs';
const LET = ['A', 'B', 'C'], sano = (v, a, b) => Math.max(a, Math.min(b, v));
const pieza = (caja, x) => {
  const e = document.createElement('div'), K = x.r().k, abajo = x.dado(); e.className = `sb sb-${K}${x.quieto ? ' q' : ''}`; e.setAttribute('role', 'group');
  let mio = -1, tic = -1, sono = 0, pregunto = 0, vistas = 0, hecho = '', fuera = 0, foto = '';
  const emos = (l, n) => `<div class="sb-em">${l.map((z, i) => `<span class="${i < n ? 'ya' : ''}${i === n - 1 ? ' nu' : ''}">${i < n ? z : '?'}</span>`).join('')}</div>`;
  const sil = (r, ya) => `<div class="sb-po${ya ? ' ya' : ''}${ya && foto ? ' col' : ''}"><img class="sb-si" src="ic/${ya && r.det ? 't' : 's'}-${r.sil}.webp" alt="${ya ? '' : 'Silueta negra'}" draggable="false">${ya && foto ? '<img class="sb-si sb-co" alt="" draggable="false">' : ''}${ya ? '' : '<b aria-hidden="true">?</b>'}</div>`;
  e.innerHTML = '<div class="sb-ho"></div><div class="sb-ba" aria-hidden="true"><i></i></div>'; caja.replaceChildren(e);
  const ho = e.querySelector('.sb-ho'), ba = e.querySelector('.sb-ba i'); if (x.r().sil) new Image().src = `ic/s-${x.r().sil}.webp`;
  // La voz de las tres opciones se baja antes: así grita el nombre al instante y nadie sabe cuál es.
  const grita = K === 'quien'; if (grita) for (const n of ['quiensera', ...(x.r().ops || [])]) trae(n);
  // El personaje a color se pide antes, para que salga al instante con la respuesta.
  if (x.r().col) x.color(x.r().sil).then((s) => { if (fuera || !/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(s)) return; const i = new Image(); i.src = s; i.decode().then(() => { foto = s; if (!fuera) pinta(); }, () => 0); });
  // Si la respuesta no llegó al banco, se puede tocar otra vez.
  const suelta = () => { if (!fuera && mio >= 0 && x.r() && !x.r().ver && !x.r().re[x.yo]) { mio = -1; pinta(); } };
  const toca = (q) => {
    const b = q.target.closest?.('[data-sb]'); if (!b || b.disabled || mio >= 0) return; const r = x.r(); if (r.ver || r.re[x.yo] || x.ms() < 0) return;
    mio = Number(b.dataset.sb); navigator.vibrate?.(18); x.suena('carta'); pinta(); Promise.resolve(x.op({ q: 'sabe', v: mio })).catch(() => 0).then(() => setTimeout(suelta, 500));
  };
  abajo.addEventListener('click', toca);
  const pon = (z, h) => { if (z.dataset.h !== h) { z.dataset.h = h; z.innerHTML = h; return 1; } return 0; };
  // La respuesta con su dibujo y un dato.
  const sabe = (r) => `<div class="sb-ya${r.sil ? ' sbgde' : ' solo'}">${r.sil ? sil(r, 1) : ''}<div><strong>${x.esc(r.ops[r.bien])}</strong>${r.emo ? `<span class="sb-ee" aria-hidden="true">${r.emo.join(' ')}</span>` : ''}${x.esc(r.dato || '')}</div></div>`;
  const pinta = () => {
    const r = x.r(); if (!r) return; const ms = x.ms(), yo = r.re[x.yo], ver = !!r.ver, v = yo ? yo.v : ver ? -1 : mio, dur = r.dur;
    ba.style.transform = `scaleX(${ver ? 0 : sano(1 - Math.max(0, ms) / dur, 0, 1).toFixed(3)})`; ba.parentNode.classList.toggle('poco', !ver && ms > dur - 6000); ba.parentNode.classList.toggle('fuera', ver);
    if (ms < 0) { const s = Math.min(3, Math.ceil(-ms / 1000)); if (s !== tic) { tic = s; x.suena('tic', (3 - s) / 3); } if (grita && !pregunto && ms > -2900) { if (voz('quiensera')) pregunto = 1; else if (ms > -1300) { pregunto = 1; habla('¿Quién será este personaje?'); } } pon(ho, `<div class="sb-ca">${s}</div>`); }
    else {
      if (tic > 0) { tic = 0; x.suena(r.son && !ver ? 'es-' + r.son : 'campana'); }
      const n = r.cad ? Math.min(4, 1 + Math.floor(ms / r.cad)) : 0; let h;
      if (r.pre) h = `<p class="sb-pr">${x.esc(r.pre)}</p>${r.emo ? emos(r.emo, 3) : ''}${ver ? `<p class="sb-da">${x.esc(r.dato || '')}</p>` : ''}`;
      else if (ver) h = sabe(r);
      else if (r.sil) h = sil(r) + (r.ult ? `<p class="sb-vo${n > 1 ? '' : ' es'}">${x.esc(r.ult)}</p>` : '');
      else if (r.pis) h = `<ol class="sb-pi">${r.pis.slice(0, n).map((t, i) => `<li${i && i === n - 1 ? ' class="nu"' : ''}><i>${i + 1}</i>${x.esc(t)}</li>`).join('')}</ol>`;
      else h = `${emos(r.emo, Math.min(3, n))}${n > 3 ? `<p class="sb-vo">${x.esc(r.ult)}</p>` : ''}`;
      if (pon(ho, h) && ver && foto) { const c = ho.querySelector('.sb-co'); if (c) c.src = foto; } if (!ver && n > vistas) { if (vistas) { if (r.ult && n === (r.sil ? 2 : 4)) habla(r.ult); else if (n < 4 && !r.sil) x.suena('tic', 0.5); } vistas = n; }
    }
    if (ver && !sono) { sono = 1; calla(); x.suena(v === r.bien ? 'bueno' : 'malo'); if (grita) setTimeout(() => { if (!fuera && !voz(r.ops[r.bien])) habla(`¡${/^Los /.test(r.ops[r.bien]) ? 'Son' : 'Es'} ${r.ops[r.bien]}!`); }, 420); }
    x.meta(ms < 0 ? 'Prepárate' : ver ? (v === r.bien ? '¡Le atinaste!' : v >= 0 ? 'Esa no era' : 'No contestaste') : v >= 0 ? 'Ya contestaste' : r.pre ? 'Escoge la correcta' : '¿Quién es?');
    const h = ms < 0 ? '<div class="sb-op esp"></div>' : `<div class="sb-op">${r.ops.map((t, i) => `<button data-sb="${i}" class="${ver ? (i === r.bien ? 'si' : i === v ? 'mal' : 'gris') : v === i ? 'mia' : v >= 0 ? 'gris' : ''}"${ver || v >= 0 ? ' disabled' : ''}><i>${ver && i === r.bien ? '✓' : ver && i === v ? '✕' : LET[i]}</i><span>${x.esc(t)}</span>${ver ? `<em>${x.vivos().filter((id) => r.re[id]?.v === i).map((id) => x.cara(id)).join('')}</em>` : ''}</button>`).join('')}</div>`;
    if (h !== hecho) { hecho = h; x.abajo(h); }
  };
  return { pon: pinta, paso: pinta, quita() { fuera = 1; calla(); abajo.removeEventListener('click', toca); e.remove(); } };
};
export const JUEGO = { quien: pieza, trivia: pieza };
