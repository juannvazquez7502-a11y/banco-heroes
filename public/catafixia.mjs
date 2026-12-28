// La Catafixia: tres preguntas y, quien pase, escoge una de tres cortinas. El banco dice en qué etapa va: p pregunta, e escoger, a abrir.
// La voz son audios grabados en voz/. Si uno no llegó a tiempo, lo dice la voz del celular.
import { habla, calla, voz, trae } from './sonidos.mjs';
const LET = ['A', 'B', 'C'], sano = (v, a, b) => Math.max(a, Math.min(b, v)), ORDEN = ['Primera', 'Segunda', 'Tercera'], GRUPO = { mate: '🧮 Matemáticas', cultura: '🌎 Cultura general', acertijo: '🧩 Acertijo' };
export const PRIMERA = 2700, CADA = 3000; // cuándo se abre la primera cortina y cada cuánto las demás
const DICHOS = { cxhola: '¡Bienvenidos a La Catafixia! Tres preguntas. ¡Aquí va la primera!', cxdos: '¡Segunda pregunta!', cxtres: '¡Tercera y última pregunta!', cxbien: '¡Muy bien contestado!', cxmal: '¡Nadie le atinó!', cxcual: '¿Cuál catafixia quieres? ¿La uno, la dos o la tres?', cxabre: '¡Vamos a ver qué hay en las catafixias!', cxpeso: '¡Y para los demás, un peso!', cxnadie: '¡Nadie pasó a la catafixia! ¡Un peso para cada quien!' };
const pieza = (caja, x) => {
  const e = document.createElement('div'), abajo = x.dado(); e.className = `sb ct${x.quieto ? ' q' : ''}`; e.setAttribute('role', 'group');
  let mio = -1, etapa = '', hecho = '', fuera = 0, tic = -1; const dichas = new Set();
  e.innerHTML = '<div class="ct-ho"></div><div class="sb-ba" aria-hidden="true"><i></i></div>'; caja.replaceChildren(e); const ho = e.querySelector('.ct-ho'), ba = e.querySelector('.sb-ba i');
  for (const k of Object.keys(DICHOS)) trae(k);
  // Cada frase suena una vez, a su hora. Si el celular llegó muy tarde, ya no la dice.
  const di = (ms, a, id, t) => { const k = `${etapa}/${id}`; if (ms < a || dichas.has(k)) return; if (ms > a + 2500) return void dichas.add(k); if (voz(id)) return void dichas.add(k); if (ms > a + 700) { dichas.add(k); habla(t || DICHOS[id]); } };
  const suelta = (era) => { const r = x.r(); if (fuera || etapa !== era || mio < 0 || !r || r.ver) return; if (r.et === 'e' ? r.esc[x.yo] === undefined : !r.re[x.yo]) { mio = -1; pinta(); } };
  const manda = (q, v) => { mio = v; navigator.vibrate?.(18); x.suena('carta'); const era = etapa; pinta(); Promise.resolve(x.op({ q, v, nq: x.r().nq })).catch(() => 0).then(() => setTimeout(suelta, 900, era)); };
  const toca = (q) => { const b = q.target.closest?.('[data-sb]'), r = x.r(); if (!b || b.disabled || mio >= 0 || r.et !== 'p' || r.ver || r.re[x.yo] || x.ms() < 0) return; manda('sabe', Number(b.dataset.sb)); };
  const abre = (q) => { const b = q.target.closest?.('[data-ct]'), r = x.r(); if (!b || mio >= 0 || r.et !== 'e' || !r.cl.includes(x.yo) || r.esc[x.yo] !== undefined || x.ms() < 0) return; manda('cata', Number(b.dataset.ct)); };
  abajo.addEventListener('click', toca); e.addEventListener('click', abre);
  const pon = (z, h) => { if (z.dataset.h !== h) { z.dataset.h = h; z.innerHTML = h; } };
  // Las tres cortinas. Se dibujan una vez y luego solo se abren, para que la tela se mueva.
  const puertas = (r, n, puedo) => {
    if (!ho.querySelector('.ct-pu')) { delete ho.dataset.h; ho.innerHTML = `<div class="ct-fo"><div class="ct-pu">${[0, 1, 2].map((i) => `<button type="button" class="ct-p" data-ct="${i}" aria-label="Catafixia ${i + 1}"><span class="ct-ca"><span class="ct-pr"></span><i></i><i></i><b>${i + 1}</b></span><em></em></button>`).join('')}</div></div>`; }
    ho.querySelectorAll('.ct-p').forEach((b, i) => {
      const z = r.pz?.[i], ab = !!z && i < n, ids = x.vivos().filter((id) => (r.esc?.[id] ?? (id === x.yo && r.et === 'e' && mio >= 0 ? mio : -1)) === i), mia = ids.includes(x.yo);
      if (z) pon(b.querySelector('.ct-pr'), `<u>${z[1]}</u>`); b.classList.toggle('ab', ab); b.classList.toggle('mia', mia); b.classList.toggle('toca', !!puedo); b.disabled = !puedo;
      b.setAttribute('aria-label', `Catafixia ${i + 1}${ab ? ': ' + z[2] : ''}`); pon(b.querySelector('em'), ab ? `<small>${x.esc(z[2])}</small>${ids.map((id) => x.cara(id)).join('')}` : ids.map((id) => x.cara(id)).join(''));
    });
  };
  const focos = (r) => `<div class="ct-fc" aria-label="Llevas ${r.pun[x.yo] || 0} buenas">${[0, 1, 2].map((i) => { const s = r.sal[x.yo]?.[i]; return `<i class="${s === 1 ? 'si' : s === 0 ? 'no' : i === r.nq ? 'va' : ''}">${s === 1 ? '✓' : s === 0 ? '✕' : i + 1}</i>`; }).join('')}</div>`;
  const pinta = () => {
    const r = x.r(); if (!r) return; const ms = x.ms(), y = x.yo, et = `${r.et}${r.nq}${r.ver ? 'v' : ''}`, dur = r.dur, clase = r.cl?.includes(y);
    if (et !== etapa) { etapa = et; if (!r.ver) mio = -1; tic = -1; if (r.voz) trae(r.voz); if (r.sv) trae(r.sv); for (const z of r.pz || []) trae('px' + z[0]); if (r.ver) x.suena(r.re[y]?.v === r.bien ? 'bueno' : 'malo'); else if (r.et === 'e') x.suena('campana'); }
    const v = r.re[y] ? r.re[y].v : r.ver ? -1 : mio, corre = !r.ver && r.et !== 'a'; ba.style.transform = `scaleX(${corre ? sano(1 - Math.max(0, ms) / dur, 0, 1).toFixed(3) : 0})`; ba.parentNode.classList.toggle('poco', corre && ms > dur - 5000); ba.parentNode.classList.toggle('fuera', !corre);
    let meta = '', h = '<div class="sb-op esp"></div>';
    if (r.et === 'p') {
      if (ms < 0 && !r.ver) {
        if (r.nq) { di(ms, r.pau + 250, r.nq === 1 ? 'cxdos' : 'cxtres'); pon(ho, `<div class="ct-pg ct-an">${focos(r)}<strong>${ORDEN[r.nq]} pregunta</strong><span>${GRUPO[r.tema]}</span></div>`); meta = 'Prepárate'; }
        else { di(ms, r.pau + 100, 'cxhola'); puertas(r, 0, 0); meta = 'Contesta bien dos de tres y escoges una catafixia'; h = ''; }
      } else {
        if (!r.ver) di(ms, 0, r.voz, r.pre); if (r.ver) di(ms - r.vio, 500, x.vivos().some((id) => r.re[id]?.v === r.bien) ? 'cxbien' : 'cxmal');
        pon(ho, `<div class="ct-pg">${focos(r)}<small>${GRUPO[r.tema]}</small><p class="sb-pr">${x.esc(r.pre)}</p>${r.ver ? `<p class="sb-da">${x.esc(r.dato || '')}</p>` : ''}</div>`);
        meta = r.ver ? (v === r.bien ? '¡Muy bien!' : v >= 0 ? 'Esa no era' : 'No contestaste') : v >= 0 ? 'Ya contestaste' : 'Escoge la correcta';
        h = `<div class="sb-op">${r.ops.map((t, i) => `<button data-sb="${i}" class="${r.ver ? (i === r.bien ? 'si' : i === v ? 'mal' : 'gris') : v === i ? 'mia' : v >= 0 ? 'gris' : ''}"${r.ver || v >= 0 ? ' disabled' : ''}><i>${r.ver && i === r.bien ? '✓' : r.ver && i === v ? '✕' : LET[i]}</i><span>${x.esc(t)}</span>${r.ver ? `<em>${x.vivos().filter((id) => r.re[id]?.v === i).map((id) => x.cara(id)).join('')}</em>` : ''}</button>`).join('')}</div>`;
      }
    } else if (r.et === 'e') {
      const ya = r.esc[y] !== undefined || mio >= 0; di(ms, 200, 'cxcual'); puertas(r, 0, clase && !ya); meta = clase ? (ya ? '¡Ya escogiste!' : '¿Cuál catafixia quieres?') : 'Escogen quienes pasaron';
      h = `<div class="ct-ab"><strong>${clase ? (ya ? 'A ver qué te toca' : '¡Pasaste! Toca una cortina') : 'Esta vez no pasaste'}</strong><span>${clase ? (ya ? 'Faltan los demás' : 'Una esconde el premio grande') : 'Te llevas un peso'}</span></div>`;
    } else {
      const n = r.cl.length ? sano(Math.floor((ms - PRIMERA) / CADA) + 1, 0, 3) : 0; puertas(r, n, 0);
      if (r.cl.length) { di(ms, 100, 'cxabre'); for (let i = 0; i < 3; i++) di(ms, PRIMERA + i * CADA + 350, 'px' + r.pz[i][0], `¡${r.pz[i][2]}!`); if (r.cl.length < x.vivos().length) di(ms, PRIMERA + 3 * CADA, 'cxpeso'); if (n !== tic) { if (n > 0 && tic >= 0) x.suena(r.esc[y] === n - 1 ? 'bueno' : 'campana'); tic = n; } } else di(ms, 200, 'cxnadie');
      const m = r.esc[y], z = m !== undefined && m < n ? r.pz[m] : null; meta = !r.cl.length ? 'Nadie pasó esta vez' : z ? `¡Te llevas ${z[2]}!` : clase ? `Escogiste la ${m + 1}` : '¡Se abren las cortinas!';
      h = `<div class="ct-ab${z ? ' gana' : ''}"><strong>${z ? `${z[1]} ¡Es para ti!` : clase ? 'Ya casi…' : 'Un peso para ti'}</strong><span>${z ? 'Se te paga en dinero' : clase ? 'Mira tu cortina' : '🪙 Suerte para la próxima'}</span></div>`;
    }
    x.meta(meta); if (h !== hecho) { hecho = h; x.abajo(h); }
  };
  return { pon: pinta, paso: pinta, quita() { fuera = 1; calla(); abajo.removeEventListener('click', toca); e.remove(); } };
};
export const JUEGO = { catafixia: pieza };
