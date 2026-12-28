// La pantalla de los eventos que se juegan en vivo. Los dibujos vienen de gallos, luchas, volados y fiesta.
import { BARAJA, FERIA, VUELA, nLados, nomLado, LADOS, FICHAS, TOPE, DURA, DUELO, JALA, LUNA, CONAPUESTA, PATIO, SABER, VUELO, momios, sube, tarda, jalan, tira3 } from './juegos.mjs';
import { gallo, pelea, CSS as c1 } from './gallos.mjs'; import { luchador, lucha, CSS as c2 } from './luchas.mjs';
import { cohete, porteria, penal, CSS as c3 } from './volados.mjs'; import { cuerda, sillas, CSS as c4 } from './fiesta.mjs'; import { feria, lado, palo, CSS as c5 } from './feria.mjs';
import * as barrio from './barrio.mjs'; import * as kermes from './kermes.mjs'; import { vuelos, CSS as c8 } from './sube.mjs'; import * as recreo from './recreo.mjs'; import * as patiob from './patiob.mjs'; import { JUEGO as saber } from './saber.mjs'; import { JUEGO as cata } from './catafixia.mjs'; import { cinta, funcion, prepara, sirve } from './cinta.mjs';
export const ESTILO = c1 + c2 + c3 + c4 + c5;
const F0 = { lado, juega: feria }, DE = (k) => [barrio, kermes].find((m) => m.K.includes(k)) || F0, VUELAN = { cohete, palo, ...vuelos }, RECREO = { ...recreo.JUEGO, ...patiob.JUEGO, ...saber, ...cata };
const PREGUNTA = { bolita: '¿Dónde va a quedar?', corre: '¿Qué carta sale primero?', pinata: '¿Con cuántos golpes se rompe?', toro: '¿Aguanta 8 segundos?', volado: '¿Qué va a caer?', pares: '¿Cómo sale la suma?', trajineras: '¿Cuál llega primero?', trompos: '¿Cuál gira más tiempo?', tacos: '¿Quién come más?', canicas: '¿Cuál queda más cerca?', rana: '¿Dónde cae la ficha?', globos: '¿Cuál va a tronar?', rehilete: '¿Qué dibujo sale?', cucaracha: '¿En qué hoyo se mete?' };

export const arena = (h) => {
  const $ = (s, e = document) => e.querySelector(s), quieto = () => matchMedia('(prefers-reduced-motion:reduce)').matches, ahora = () => performance.now();
  const guardado = {}, una = (k, f) => (guardado[k] ??= f()); // los dibujos se arman una vez: si no, cambiarían en cada consulta
  let sel = {}, foro = null, cual = '', mira = 0, golpes = 0, listo = null, dado = { ja: {}, pum: 0 }, son = { ron: 0, n: -1, fin: 0 };
  const pone = (e, k, x) => { const z = $(`[data-p=${k}]`, e); if (z && z.dataset.h !== x) { z.dataset.h = x; z.innerHTML = x; return 1; } return 0; };
  const cierra = () => { clearInterval(mira); mira = 0; foro?.quita?.(); foro = null; cual = ''; };
  const ya = (r) => (r.ya || 0) + Date.now() - (r.t0 ??= h.V().t0), cara = (id) => h.icono(h.J(id).h), n1 = (id) => (id === h.V().yo.id ? 'Tú' : h.esc(h.J(id).n));
  const caja = (e, k) => { const id = `${e.dataset.reto}/${k}`; if (cual === id && foro && $('.foro5', e)) return null; cierra(); cual = id; pone(e, 'caras', `<div class="foro5" data-k="${k}"></div>`); return $('.foro5', e); };
  const cada = (ms, f) => { clearInterval(mira); f(); mira = setInterval(() => { if (!$('#dlg[open] .juego4')) return cierra(); f(); }, ms); };
  const yo = () => h.V().yo.id, base = () => ({ inicio: h.V().tope }), pone1 = () => h.pcI(FICHAS[0], h.con()), pobre = () => h.V().yo.bal < pone1();
  // Lo que de verdad llega: si la casa puso la apuesta, esa parte no es tuya.
  const gana = (b, m, r) => { const riv = r?.fase === 2 && b.mo && r.ap[yo() === r.tira ? r.para : r.tira]; if (!b.d) return h.plata(Math.max(0, Math.round(b.c * m) - (b.casa ? b.c : 0))); if (!riv?.d) return h.billes(b.d, b.casa ? m - 1 : m); const d = b.casa ? {} : { ...b.d }; for (const [k, n] of Object.entries(riv.d)) d[k] = (d[k] || 0) + n; return h.billes(d); };
  // Cuánto se apuesta: cuatro botones o la cantidad que quieras.
  const fichas = () => (pobre() ? `<b class="dale4">${h.V().yo.bal + (h.V().yo.inv?.ahorro?.v || 0) >= pone1() ? "Sale de tu Guardadito" : "El banco pone tu apuesta"}: ${h.plata(pone1())}</b>` : h.monq() + (sel.otra ? `<div class="otr4"><input id="jux" inputmode="decimal" autocomplete="off" placeholder="Cantidad" aria-label="Cuánto apuestas"><button data-a="juOtra" data-v="0" aria-label="Volver">✕</button><small id="juz" aria-live="polite"></small></div>` : `<div class="dar4 fic5">${FICHAS.map((m) => `<button data-a="juM" data-v="${m}" aria-pressed="${sel.m === m}"${h.pcI(m) > h.V().yo.bal ? ' disabled' : ''}>${h.platk(h.pcI(m))}</button>`).join('')}<button data-a="juOtra" data-v="1">Otra cantidad</button></div>`));
  const cuanto = () => (pobre() ? pone1() : sel.otra ? 0 : h.pcI(sel.m)), boton = (listoYa) => `<button data-a="juVa" class="go5"${listoYa ? '' : ' disabled'}>${pobre() ? '¡Va!' : 'Apostar'}</button>`;
  const van = (r, i) => `<span class="van5">${Object.entries(r.ap).filter(([id, b]) => b.v === i && h.J(id)).map(([id]) => cara(id)).join('')}</span>`;
  const espera = (r, t) => `<strong class="res4">Ya apostaste ${r.ap[yo()].d ? h.billes(r.ap[yo()].d) : h.plata(r.ap[yo()].c)}</strong><small class="esp4">${t ? `${t}. ` : ''}${r.faltan.length ? 'Esperando a los demás' : '¡Ahí va!'}</small>`;
  // Cuánto te dan si ganas, ya en dinero. Si todavía no hay cantidad, queda el multiplicador.
  const dan = (m, b) => { const c = cuanto(), q = b || (c > 0 && { c, casa: pobre() }); return q ? `Te dan ${gana(q, m)}` : `Te da x${m}`; };
  const campo = () => { const z = $('#jux'); if (z && !z.oninput) { const ve = () => { const e = $('#juz'), c = h.vista('jux'); if (e) e.textContent = c ? `Apuestas ${c}` : 'Escribe la cantidad completa'; }; z.value = sel.x || ''; z.oninput = () => { sel.x = z.value; ve(); }; ve(); z.onkeydown = (q) => { if (q.key === 'Enter') { q.preventDefault(); h.A().juVa(); } }; if (!sel.x) z.focus({ preventScroll: true }); } };

  const versus = (r, e) => {
    const G = r.k === 'gallos', F = FERIA.includes(r.k), N = nLados(r), todos = Array.from({ length: N }, (_, i) => i), nm = (i) => nomLado(r, i), dib = (i) => (F ? DE(r.k).lado(r.k, r.pe, i, nm(i)) : (G ? gallo : luchador)(r.pe[i])), mio = r.ap[yo()], vas = (i) => (r.pe && r.k !== 'corre' ? `Le vas a ${nm(i)}` : `Escogiste: ${nm(i)}`);
    if (r.fase === 2) {
      const c = caja(e, 'pelea'); if (c && F) { const o = { k: r.k, pe: r.pe, noms: todos.map(nm), todas: BARAJA, gana: r.gan, par: r.par, gol: r.gol, mio: mio ? mio.v : -1, ms: DURA[r.k], ya: Math.max(0, ya(r)), sem: r.sem, suena: h.suena, quieto: quieto() }, dib = (ya2) => DE(r.k).juega(c, { ...o, ya: ya2 }); foro = funcion(c, { ...o, dibujo: dib }, r.k === 'pinata' ? r.gol - 1 : r.gan) || dib(o.ya); } else if (c) foro = (G ? pelea : lucha)(c, { a: r.pe[0], b: r.pe[1], gana: r.gan, ms: DURA[r.k], ya: Math.max(0, ya(r)), sem: r.sem, suena: h.suena, quieto: quieto() });
      pone(e, 'meta', `<div class="mar5 n${N}${F ? ' fe' : ''}">${todos.map((i) => `<span${mio?.v === i ? ' class="mio"' : ''}><b>${nm(i)}</b><small>x${r.mo[i]}</small></span>`).join(F ? '' : '<i>VS</i>')}</div>`);
      return pone(e, 'dado', mio ? `<strong class="res4">${vas(mio.v)}</strong><small class="esp4">Si gana, te dan ${gana(mio, mio.mo || r.mo[mio.v], r)}</small>` : '<strong class="res4">¡A ver qué sale!</strong>');
    }
    const mo = momios(base(), r); if (cual !== 'escoge' + r.id) { cierra(); cual = 'escoge' + r.id; prepara(r.k); }
    pone(e, 'meta', `<em class="num3">${PREGUNTA[r.k] || '¿A quién le vas?'}</em>`);
    pone(e, 'caras', `<div class="lados5 n${N}${F ? ' fe' : ''}">${todos.map((i) => `<button data-a="juV" data-v="${i}" aria-pressed="${(mio ? mio.v : sel.v) === i}"${mio ? ' disabled' : ''}><span class="dib5 d${i}">${una(`${r.id}/${i}`, () => dib(i))}</span><b>${nm(i)}</b><strong>${mio && mio.v !== i ? `Da x${mo[i]}` : dan(mo[i], mio)}</strong>${van(r, i)}</button>`).join('')}</div>`);
    pone(e, 'dado', mio ? espera(r, vas(mio.v)) : `<div class="trat4">${fichas()}${boton(sel.v !== undefined)}</div>`); campo();
  };

  const vuela = (r, e) => {
    const y = yo(), mio = r.ap[y], f = (q = r) => Object.entries(q.ap).filter(([id, b]) => b.m && h.J(id)).map(([id, b]) => ({ html: cara(id), n: h.J(id).n, m: b.m })), P = VUELO[r.k], c = caja(e, r.k); if (c) { const dib = () => VUELAN[r.k](c, { quieto: quieto() }); if (!quieto() && sirve()) { prepara(r.k, r.fase === 1 ? 0 : ya(r)); foro = cinta(c, r.k, VUELO[r.k].aviso, dib); } else foro = dib(); }
    if (r.fase === 1) { clearInterval(mira); mira = 0; foro.pon({ fase: 'espera', m: 1, fichas: [] }); pone(e, 'meta', `<em class="num3">Bájate antes de que ${P.antes}</em>`); pone(e, 'dado', mio ? espera(r) : `<div class="trat4">${fichas()}${boton(1)}</div>`); return void campo(); }
    foro.r = r; pone(e, 'meta', `<em class="num3">${!mio ? 'Esta vez no apostaste' : mio.m ? 'Te bajaste a tiempo' : '¿Le sigues o te bajas?'}</em>`); if (mira && foro.v === r.fase + '' + !!mio?.m) return; foro.v = r.fase + '' + !!mio?.m;
    cada(50, () => {
      const q = foro.r, ms = ya(q), b = q.ap[y], pum = dado.pum && dado.de === q.id, m = pum ? dado.pum : Math.min(LUNA, sube(ms)), meta = !!(pum && dado.meta); foro.pon({ fase: ms < 0 ? 'espera' : pum && !meta ? 'boom' : 'vuela', m, ms, meta, fichas: f(q) });
      if (pum && !foro.pum) { foro.pum = 1; h.suena(meta ? 'aplauso' : P.son); if (!meta && b && !b.m) navigator.vibrate?.(300); }
      foro.ms = ms; const t = b?.m ? `<strong class="res4">Cobras ${gana(b, b.m)}</strong><small class="esp4">${pum ? '' : 'Mira hasta dónde llega'}</small>` : !b ? '<strong class="res4">Mira hasta dónde llega</strong>' : pum && !meta ? `<strong class="res4">${P.pum}</strong><small class="esp4">${b.casa ? 'No pagas: el banco puso tu apuesta' : 'Perdiste tu apuesta'}</small>` : null;
      if (t !== null) return void pone(e, 'dado', t); pone(e, 'dado', '<button data-a="juBaja" class="go5 baja5">¡Me bajo!<small data-gano></small></button>'); const g = $('[data-gano]', e), x = `Te dan ${gana(b, m)}`; if (g && g.textContent !== x) g.textContent = x; $('.baja5', e).disabled = ms < 0;
    });
  };

  const tiro = (r, e) => {
    const y = yo(), mio = r.ap[y], soy = r.tira === y ? 0 : r.para === y ? 1 : -1, mo = r.mo || momios(base(), r);
    pone(e, 'meta', `<div class="mar5"><span class="${soy ? '' : 'mio'}">${cara(r.tira)}<b>Tira ${n1(r.tira)}</b><small>Gol x${soy ? mo[0] : DUELO[0]}</small></span><i>VS</i><span class="${soy === 1 ? 'mio' : ''}">${cara(r.para)}<b>Para ${n1(r.para)}</b><small>La para x${soy === 1 ? DUELO[1] : mo[1]}</small></span></div>`);
    if (r.fase === 2) { const c = caja(e, 'penal'); if (c) foro = penal(c, { tira: r.lt, para: r.lp, ms: DURA.penales, ya: Math.max(0, ya(r)), sem: r.sem, suena: h.suena, quieto: quieto(), fichaTira: cara(r.tira), fichaPara: cara(r.para) }); return pone(e, 'dado', mio ? `<strong class="res4">${mio.v ? 'Dices que la para' : 'Dices que es gol'}</strong><small class="esp4">Si pasa, te dan ${gana(mio, mio.mo || r.mo[mio.v], r)}</small>` : '<strong class="res4">¡A ver qué pasa!</strong>'); }
    if (cual !== 'escoge' + r.id) { cierra(); cual = 'escoge' + r.id; } pone(e, 'caras', `<div class="foro5">${una(r.id + '/p', porteria)}</div>`);
    if (mio) return pone(e, 'dado', espera(r, soy === 0 ? `Tiras a: ${LADOS[mio.l].toLowerCase()}` : soy === 1 ? `Te avientas a: ${LADOS[mio.l].toLowerCase()}` : mio.v ? 'Dices que la para' : 'Dices que es gol'));
    pone(e, 'dado', `<div class="trat4"><b class="dale4">${soy === 0 ? '¿A dónde tiras? Nadie lo ve' : soy === 1 ? '¿A dónde te avientas? Nadie lo ve' : '¿Qué va a pasar?'}</b><div class="esq5 n${soy < 0 ? 2 : 3}">${soy < 0 ? [['Es gol', 0], ['La para', 1]].map(([t, i]) => `<button data-a="juV" data-v="${i}" aria-pressed="${sel.v === i}">${t}<small data-mo="${i}"></small></button>`).join('') : LADOS.map((t, i) => `<button data-a="juL" data-v="${i}" aria-pressed="${sel.l === i}">${t}</button>`).join('')}</div>${fichas()}${boton(soy < 0 ? sel.v !== undefined : sel.l !== undefined)}</div>`); for (const z of e.querySelectorAll('[data-mo]')) { const x = dan(mo[z.dataset.mo]); if (z.textContent !== x) z.textContent = x; } campo();
  };

  // Jalones: se cuentan aquí y se mandan sumados hasta que el banco los tenga.
  let manda = 0; const envia = (r, urge) => { const y = yo(); if (golpes <= (dado.ja[y] || 0) || (!urge && ahora() - manda < 900)) return; manda = ahora(); h.api({ a: 'jala', n: golpes }).catch(() => {}); };
  const jalar = (r, e) => {
    const y = yo(), lado = r.eq.findIndex((l) => l.includes(y)), c = caja(e, 'cuerda'); if (c) { dado.ja = r.ja || {}; golpes = dado.ja[y] || 0; foro = cuerda(c, { quieto: quieto(), equipos: r.eq.map((l) => l.filter((id) => h.J(id)).map((id) => ({ html: cara(id), n: h.J(id).n }))) }); }
    if (mira) return; const total = () => { const ja = { ...dado.ja, [y]: Math.max(golpes, dado.ja[y] || 0) }; return { ...r, ja }; };
    pone(e, 'dado', '<button class="go5 jala5" disabled>¡JALA!</button><small class="esp4" data-jal></small>'); const b = $('.jala5', e), en = (q) => { q.preventDefault?.(); if (b.disabled) return; golpes++; h.suena('jalon'); foro?.pon({ x: tira3(total()), fase: 'jala' }); }; b.addEventListener('pointerdown', en); b.addEventListener('keydown', (q) => { if ((q.key === ' ' || q.key === 'Enter') && !q.repeat) en(q); });
    cada(120, () => {
      const ms = ya(r), q = total(), x = tira3(q), fin = ms >= JALA, [j1, j2] = jalan(q); b.disabled = ms < 0 || fin; pone(e, 'meta', `<em class="num3">${ms < 0 ? `Empieza en ${Math.ceil(-ms / 1000)}` : fin ? '¡Tiempo!' : `${lado ? 'Toca rápido, vas a la derecha' : 'Toca rápido, vas a la izquierda'}: ${Math.ceil((JALA - ms) / 1000)}`}</em>`);
      if (ms >= 0 && !foro.camp) { foro.camp = 1; h.suena('campana'); } if (fin && !foro.fin && ms > JALA + 1500) { foro.fin = 1; foro.pon({ x, fase: 'fin', gana: j1 === j2 ? -1 : j1 > j2 ? 0 : 1 }); } else if (!foro.fin) foro.pon({ x, fase: ms < 0 ? 'listos' : 'jala' });
      const t = $('[data-jal]', e), s = `Jalones: ${golpes}`; if (t && t.textContent !== s) t.textContent = s; if (ms > 0) envia(r, fin && ahora() - manda > 350);
    });
  };

  // Los juegos del patio: cada dibujo maneja sus botones. Un toque nunca se pierde: si el banco está ocupado, se manda en cuanto se pueda.
  const patio = (r, e) => {
    const c = caja(e, r.k); if (c) {
      const id = r.id; let q = r; dado.ja = { ...r.ja }; golpes = dado.ja[yo()] || 0; const vive = () => cual === `${id}/${r.k}` && $('.foro5', e) === c;
      const op = (o) => new Promise((ok) => { const va = () => { if (!vive()) return ok(); if (!h.libre()) return void setTimeout(va, 60); Promise.resolve(h.op({ t: 'juego', ...o })).then(ok, ok); }; va(); });
      const x = { r: () => q, ms: () => ya(q), yo: yo(), cara: (z) => (h.J(z) ? cara(z) : ''), nom: (z) => (h.J(z) ? n1(z) : ''), ico: h.icono, color: (s) => (h.V()?.dib ? h.api({ a: 'cara', s }).then((j) => j?.img || '', () => '') : Promise.resolve('')), esc: h.esc, vivos: () => q.va.filter((z) => h.J(z) && !h.J(z).out), quieto: quieto(), suena: h.suena, op, ja: () => dado.ja, pum: () => !!(dado.pum && dado.de === id), manda: (n) => { golpes = Math.max(golpes, n); envia(q, 1); }, meta: (t) => pone(e, 'meta', `<em class="num3">${t}</em>`), abajo: (t) => pone(e, 'dado', t), dado: () => $('[data-p=dado]', e) };
      foro = RECREO[r.k](c, x); foro.nuevo = (z) => { q = z; };
    }
    foro.nuevo(r); foro.pon?.(r); if (!mira) { const f = foro; cada(50, () => { const z = f.r || r; f.paso?.(ya(z)); if (z.ja && golpes > (dado.ja[yo()] || 0)) envia(z); }); }
  };

  const sentarse = (r, e) => {
    const y = yo(), c = caja(e, 'sillas'); if (c) foro = sillas(c, { quieto: quieto(), toca: (i) => { const q = foro.r; if (h.libre() && !q.pu[i]?.id) h.op({ t: 'juego', q: 'silla', v: i, ron: q.ron }); } });
    foro.r = r; if (mira) return foro.pinta?.(); const pinta = () => {
      const q = foro.r, ms = ya(q), baila = ms < q.cal, estoy = q.gente.includes(y), sent = q.pu.some((s) => s.id === y), lleno = q.pu.every((s) => s.id);
      if (baila && ms >= 0) { const n = Math.floor(ms / 180); if (son.ron !== q.id + '/' + q.ron || n !== son.n) { son = { ron: q.id + '/' + q.ron, n }; h.suena('compas', n); } }
      const de = (id) => ({ id, html: cara(id), n: h.J(id).n }), k = JSON.stringify([q.ron, baila, q.pu, q.gente, h.libre()]); if (foro.k !== k) { foro.k = k; foro.pon({ fase: baila ? 'baila' : 'sienta', gente: q.gente.concat(q.fuera).filter((id) => h.J(id)).map(de), puestos: q.pu.map((s) => ({ ...s, id: s.id || null })), fuera: q.fuera, yo: y, puedo: estoy && !sent && !baila }); }
      pone(e, 'meta', `<em class="num3">${!estoy ? 'Ya saliste. Mira quién gana' : baila ? 'Espera a que se calle la música' : sent ? '¡Te sentaste!' : lleno ? 'Te quedaste sin silla' : '¡Toca una silla!'}</em>`); pone(e, 'dado', `<strong class="res4">Ronda ${q.ron}</strong><small class="esp4">Quedan ${q.gente.length} personas. ${q.pu.length === 1 ? 'Hay una silla' : `Hay ${q.pu.length} sillas`}</small>`);
    }; foro.pinta = pinta; cada(60, pinta);
  };

  return {
    pinta(r, e) { if (sel.id !== r.id) { for (const k of Object.keys(guardado)) delete guardado[k]; sel = { id: r.id, m: 3 }; dado = { ja: {}, pum: 0 }; while (sel.m > 1 && h.pcI(sel.m) > h.V().yo.bal) sel.m = sel.m === 3 ? 1 : 0; } const eta = `${r.id}/${r.fase}/${r.ron}`; if (e.dataset.eta !== eta) { e.dataset.eta = eta; const z = $('.err', e); if (z) z.textContent = ''; } e.classList.add('juego4', 'k-' + r.k); e.classList.toggle('plena', r.fase === 2 || !CONAPUESTA.includes(r.k)); if (r.pum) dado = { ...dado, pum: r.pum, de: r.id, meta: r.meta };
      ({ penales: tiro, cuerda: jalar, sillas: sentarse }[r.k] || (PATIO.includes(r.k) ? patio : VUELA.includes(r.k) ? vuela : versus))(r, e); },
    // Lo que llega en cada consulta sin jugada nueva.
    vive(x, r) { if (!r?.j) return; if (x.ja) dado.ja = x.ja; if (x.pum) dado = { ...dado, pum: x.pum, meta: x.meta, de: r.id }; },
    cierra,
    pie: (r, plata) => ({ cuerda: `Si gana tu equipo, cobras ${plata(r.c)}. Si pierde, no pagas`, sillas: `Quien gane cobra ${plata(r.c)} y gira la ruleta de premios. El segundo lugar cobra la mitad`, penales: [r.tira, r.para].includes(yo()) ? 'Apuestan entre ustedes dos. Quien gana se lleva lo que apostó la otra persona. Si alguien puso de más, le regresan lo que sobra' : '' }[r.k] || VUELO[r.k]?.pie || (SABER.includes(r.k) && `Si le atinas, cobras ${plata(r.c)}. Si no, pagas ${plata(r.pena)}`) || (r.k === 'catafixia' && `El premio grande vale ${plata(r.c)}. Aquí nadie paga`) || (PATIO.includes(r.k) && `Quien pierda paga ${plata(r.pena)}`) || 'Si fallas, pierdes lo que apostaste'),
    A: { juV(v) { sel.v = Number(v); h.otra(); }, juL(v) { sel.l = Number(v); h.otra(); }, juM(v) { sel.m = Number(v); h.otra(); }, juOtra(v) { sel.otra = Number(v); sel.x = ''; h.otra(); },
      juVa() { const o = { t: 'juego', q: 'apuesta', v: sel.v, l: sel.l, con: h.con() }; if (sel.otra && !pobre()) { const x = h.num('jux'); if (!(x > 0)) return h.falla('Escribe cuánto apuestas'); h.op({ ...o, x }); } else h.op({ ...o, m: pobre() ? 1 : sel.m || 1 }); },
      juBaja() { h.op({ t: 'juego', q: 'baja', ms: Math.round(foro?.ms ?? 0) }); } },
  };
};
