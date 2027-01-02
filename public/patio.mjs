// Juegos del patio: nadie apuesta y quien pierde paga, como en la papa caliente. Aquí van las reglas; los dibujos están en recreo y patiob.
export const PATIO = ['calabaza', 'chancla', 'simon', 'semaforo', 'cronos', 'brinca', 'jarrito', 'cocodrilo', 'dulces', 'embiste', 'vasos', 'quien', 'trivia', 'catafixia'], SABER = ['quien', 'trivia'], COBRAN = [...SABER, 'vasos'], TURNOS = ['jarrito', 'cocodrilo'], CUENTAN = ['calabaza', 'chancla', 'brinca'];
export const PASOS = 45, CORREN = 18000, CAZAN = 12000, COLORES = 4, MUESTRA = 650, CONTESTA = 11000, TURNO = 7000, MIRAN = 4000, DICEN = 13000, RESPUESTA = 5500; // lo que se ve la respuesta
// La Catafixia: cuánto dura contestar, ver la respuesta, escoger y abrir. PREMIO es el porcentaje del dinero inicial: grande, mediano y de broma.
export const CATA = { hola: 7700, pre: 17000, ver: 4500, pausa: 2600, elige: 15000, abre: 11900, peso: 2100, nadie: 4500, pasan: 2 }, PREMIO = [12, 6, 2];
const TARDE = 900, GRACIA = 1300, ANTES = 3000;
const semilla = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// Lo que pasa en cada juego sale de la misma semilla: todos ven lo mismo. Los tiempos van en milisegundos desde que empieza.
// La calabaza: ratos en que voltea a ver, [desde, hasta].
export const miradas = (sem) => { const z = semilla(sem), l = []; let t = 0; for (;;) { t += 1500 + z() * 2100; const b = t + 1100 + z() * 900; if (b > CORREN) return l; l.push([Math.round(t), Math.round(b)]); t = b; } };
const libre = (sem, ms) => Math.max(0, ms) - miradas(sem).reduce((a, [x, y]) => a + Math.max(0, Math.min(ms, y) - x), 0);
// Los bichos: { t: cuándo sale, d: cuánto dura, x, y: dónde, de 0 a 1 }.
export const bichos = (sem) => { const z = semilla(sem), l = []; for (let t = 300; t < CAZAN - 900; t += 330 + z() * 260) l.push({ t: Math.round(t), d: Math.round(850 + z() * 450 - t / 40), x: Math.round(10 + z() * 80) / 100, y: Math.round(12 + z() * 76) / 100 }); return l; };
// La cuerda: en qué momento pasa por el piso. Cada vez más rápido.
export const vueltas = (sem) => { const z = semilla(sem), l = []; let t = 1500, d = 1250; for (let i = 0; i < 26; i++) { l.push(Math.round(t)); d = Math.max(470, d * 0.955); t += d * (0.94 + z() * 0.12); } return l; };
export const brincan = (sem) => vueltas(sem).at(-1) + 600;

// Los vasos: cinco lugares y dos canicas. Se ven, se tapan y se cambian de lugar cada vez más rápido. en: dónde empiezan. cam: los cambios. ya: cuándo se puede escoger. fin: dónde quedan.
export const MIRAV = 2800, ESCOGEV = 13000;
export const vasosDe = (sem) => {
  const z = semilla(sem), sobres = z() < 0.45, a0 = Math.floor(z() * 5), en = [a0, (a0 + 1 + Math.floor(z() * 4)) % 5], cam = [], lug = [0, 1, 2, 3, 4]; let t = MIRAV + 650, ant = '';
  while (cam.length < 9) { const a = Math.floor(z() * 5), b = (a + 1 + Math.floor(z() * 4)) % 5, k = [a, b].sort().join(''); if (k === ant || (cam.length % 3 === 0 && !en.some((e) => [lug[a], lug[b]].includes(e)))) continue; ant = k; const d = Math.round(700 - cam.length * 40); cam.push({ t: Math.round(t), d, a, b }); [lug[a], lug[b]] = [lug[b], lug[a]]; t += d + 70; }
  return { sobres, en, cam, ya: Math.round(t) + 150, fin: en.map((e) => lug.indexOf(e)).sort() };
};

const TITULO = { vasos: '¿Dónde quedaron las canicas? Primero mira y luego escoge las dos', calabaza: 'Un, dos, tres, calabaza: avanza cuando no te vea', chancla: 'La chancla: aplasta más cucarachas que los demás', simon: 'Simón dice: repite los colores en orden', semaforo: 'El semáforo: toca en cuanto se ponga verde', brinca: 'Brinca la cuerda: que no te pegue', jarrito: 'El jarrito: que no se derrame en tu turno', cocodrilo: 'El cocodrilo: que no te muerda', dulces: '¿Cuántos dulces hay? Quien quede más lejos paga', embiste: 'Ahí viene el toro: aguanta, pero que no te alcance', quien: '¿Quién es el personaje? Mira bien y escoge', trivia: '¿Qué sabes de México? Escoge la respuesta correcta', catafixia: '¡La Catafixia! Contesta bien dos de tres y escoge una cortina' };
const otraQ = (r, ids, ini, pau) => { const { bien, dato, pre, ops, voz, tema } = r.qs[r.nq]; Object.assign(r, { et: 'p', ini, pau, dur: CATA.pre, bien, dato, pre, ops, voz, tema, sv: '', re: {}, faltan: ids, ver: 0, fin: ini + CATA.pre + GRACIA }); };
export const armaP = (M, x, k, v, t) => {
  const ini = t + ANTES, sem = x.azar(1e9), n = v.length, b = { j: 1, fase: 2, ini, sem, re: {} }, hasta = (ms, d, res = 'Quien pierda paga', m = TITULO[k]) => [(ANTES + ms) / 1000, { ...b, ...d }, m, res];
  if (k === 'calabaza') return hasta(CORREN + GRACIA, { ja: {} }); if (k === 'chancla') return hasta(CAZAN + GRACIA, { ja: {} }); if (k === 'brinca') return hasta(brincan(sem) + GRACIA, { ja: {} });
  if (k === 'simon') { const co = Array.from({ length: 6 }, () => x.azar(COLORES)); return hasta(co.length * MUESTRA + CONTESTA + GRACIA, { co }); }
  if (k === 'vasos') return hasta(vasosDe(sem).ya + ESCOGEV + GRACIA, {}, 'Primero mira y luego escoge');
  if (SABER.includes(k)) { const q = x.pregunta(k); return hasta(q.dur + GRACIA, q, 'Quien le atine cobra'); }
  if (k === 'catafixia') { const q = { ...b, ini: ini + CATA.hola, ...x.pregunta(k), nq: 0, pun: {}, sal: {}, esc: {}, cl: [] }; otraQ(q, v.map((p) => p.id), q.ini, -CATA.hola); const { fin, faltan, ...z } = q; return [(fin - t) / 1000, z, TITULO[k], 'Dos buenas y escoges']; }
  if (k === 'semaforo') { const ve = 2200 + x.azar(5300); return hasta(ve + 2500 + GRACIA, { ve }); }
  if (k === 'cronos') { const num = 5 + x.azar(5); return hasta(num * 1000 + 4500 + GRACIA, { num }, `Párenlo en ${num} segundos`, `Para el reloj: lo más cerca de ${num} segundos`); }
  if (k === 'dulces') return hasta(MIRAN + DICEN + GRACIA, { num: 18 + x.azar(43) });
  if (k === 'embiste') { const bum = 3500 + x.azar(9500); return hasta(bum + TARDE + GRACIA + 700, { bum }); }
  const or = x.mezcla(v.map((p) => p.id)), tu = or[0], q = { or, tu, nt: 1, faltan: [] }, em = `Empieza ${v.find((p) => p.id === tu).n}`;
  return k === 'jarrito' ? hasta(TURNO, { ...q, ll: 0, des: [], tope: 5 + n + x.azar(8 + n) }, em) : hasta(TURNO, { ...q, nd: Math.min(16, Math.max(8, n * 2 + 2)), di: [], mala: 0 }, em);
};
export const sorteaDiente = (r, x) => { if (r.nd) r.mala = x.azar(r.nd); return r; };

// Le toca a la siguiente persona. Quien echó mucho descansa una vez.
const pasa = (r, x, t) => { const esta = (id) => x.vivos.some((q) => q.id === id), l = r.or; let i = l.indexOf(r.tu); for (let n = 0; n < l.length * 2 + 1; n++) { i = (i + 1) % l.length; const id = l[i]; if (!esta(id)) continue; const d = r.des?.indexOf(id) ?? -1; if (d >= 0) { r.des.splice(d, 1); continue; } r.tu = id; break; } r.nt++; r.fin = t + TURNO; };
const jugada = (r, v, x, t) => {
  r.ul = [r.tu, v]; if (r.k === 'jarrito') { r.ll += v; if (r.ll > r.tope) r.pi = r.tu; else if (v === 3) r.des.push(r.tu); } else { r.di.push(v); if (v === r.mala) r.pi = r.tu; }
  if (r.pi) r.fin = t + 2300; else pasa(r, x, t);
};
const cierto = (r, o, t) => { const va = t - r.ini; return Number.isFinite(o.ms) ? Math.min(va, Math.max(o.ms, va - TARDE)) : va; };
const listo = (r, id, z, t, espera = 900) => { r.re[id] = z; r.faltan = r.faltan.filter((q) => q !== id); if (!r.faltan.length) r.fin = Math.min(r.fin, t + espera); };
const ABSURDO = 6; // un celular adelantado se pasa por poquito; más que eso no es un celular jugando
const tope = (r, va) => (r.k === 'calabaza' ? Math.min(PASOS, Math.ceil((libre(r.sem, Math.min(va, CORREN)) / 1000) * 14) + 3) : r.k === 'chancla' ? bichos(r.sem).filter((b) => b.t <= va).length : vueltas(r.sem).filter((z) => z <= va + 60).length);

// Lo que hace cada persona. Devuelve el motivo si no se puede.
export const juegaP = (M, x, p, o, t) => {
  const r = M.sorp.r, k = r.k, va = t - r.ini, q = { simon: 'simon', semaforo: 'toca', cronos: 'para', dulces: 'dice', vasos: 'vasos', embiste: 'corre', brinca: 'cae', jarrito: 'echa', cocodrilo: 'diente', quien: 'sabe', trivia: 'sabe', catafixia: r.et === 'e' ? 'cata' : 'sabe' }[k];
  if (o.q !== q) return 'Acción desconocida'; if (va < 0) return 'Todavía no empieza'; if (t >= r.fin || r.ver) return 'Se acabó el tiempo';
  if (TURNOS.includes(k)) {
    if (r.pi) return 'Ya se acabó'; if (r.tu !== p.id) return 'Espera tu turno'; if (o.nt !== undefined && o.nt !== r.nt) return 'Ese turno ya pasó'; const v = o.v; if (!Number.isInteger(v) || (k === 'jarrito' ? v < 1 || v > 3 : v < 0 || v >= r.nd)) return k === 'jarrito' ? 'Escoge cuánta agua echas' : 'Escoge un diente'; if (k === 'cocodrilo' && r.di.includes(v)) return 'Ese diente ya lo tocaron'; return void jugada(r, v, x, t);
  }
  if (k === 'catafixia' && (r.et === 'a' || (o.nq !== undefined && o.nq !== r.nq))) return 'Se acabó el tiempo';
  if (k === 'catafixia' && r.et === 'e') { if (!r.cl.includes(p.id)) return 'Escogen quienes pasaron'; if (Object.hasOwn(r.esc, p.id)) return 'Ya escogiste'; if (![0, 1, 2].includes(o.v)) return 'Escoge una catafixia'; r.esc[p.id] = o.v; r.faltan = r.faltan.filter((q) => q !== p.id); if (!r.faltan.length) r.fin = Math.min(r.fin, t + 1200); return; }
  if (Object.hasOwn(r.re, p.id)) return 'Ya jugaste'; const ms = cierto(r, o, t);
  if (SABER.includes(k) || k === 'catafixia') { if (!Number.isInteger(o.v) || !r.ops[o.v]) return 'Escoge una respuesta'; return void listo(r, p.id, { v: o.v }, t, 700); }
  if (k === 'brinca') { const h = tope(r, va); if (Number.isInteger(o.n) && o.n > (r.ja[p.id] || 0) && o.n <= h + ABSURDO) r.ja[p.id] = Math.min(o.n, h); return void listo(r, p.id, { ya: 1 }, t, 1300); }
  if (k === 'simon') { if (va < r.co.length * MUESTRA) return 'Primero mira los colores'; if (!Array.isArray(o.l) || o.l.length > r.co.length || !o.l.every(Number.isInteger)) return 'Toca los colores'; return void listo(r, p.id, { ok: r.co.every((c, i) => c === o.l[i]) ? 1 : 0, ms: Math.max(ms, r.co.length * MUESTRA) }, t); }
  if (k === 'vasos') { if (va < vasosDe(r.sem).ya) return 'Primero mira dónde quedan'; if (!Array.isArray(o.l) || o.l.length !== 2 || o.l[0] === o.l[1] || !o.l.every((i) => Number.isInteger(i) && i >= 0 && i < 5)) return 'Escoge dos'; return void listo(r, p.id, { l: [...o.l] }, t, 700); }
  if (k === 'dulces') { if (va < MIRAN) return 'Primero mira el frasco'; if (!Number.isInteger(o.v) || o.v < 1 || o.v > 99) return 'Escoge un número'; return void listo(r, p.id, { v: o.v }, t); }
  // Si ya lo había alcanzado, no se le avisa todavía: solo queda anotado.
  if (k === 'embiste') { if (r.tar?.includes(p.id)) return 'Ya jugaste'; if (ms >= r.bum) { if (va >= r.bum + TARDE) return 'Ya te había alcanzado'; (r.tar ??= []).push(p.id); return; } return void listo(r, p.id, { ms }, t, 700); }
  listo(r, p.id, { ms: k === 'semaforo' && Number.isFinite(o.ms) && o.ms < r.ve ? Math.min(va, Math.max(0, o.ms)) : ms }, t); // si dice que tocó antes del verde, se le cree
};
// Lo que se cuenta tocando rápido llega sumado: si un envío se pierde, el siguiente trae todo.
export const jalaP = (r, id, n, t) => { if (!CUENTAN.includes(r.k) || !r.va.includes(id) || !Number.isInteger(n)) return 0; const va = t - r.ini; if (va < 0 || t >= r.fin || Object.hasOwn(r.re, id)) return 0; const h = tope(r, va), x = Math.min(n, h); if (n > h + ABSURDO) return 0; if (x <= (r.ja[id] || 0)) return 0; r.ja[id] = x; if (r.k === 'calabaza' && x >= PASOS) listo(r, id, { ya: 1 }, t); return 1; };
export const vivoP = (r, t) => (r.ja ? { ja: r.ja } : r.k === 'embiste' && t >= r.ini + r.bum + TARDE ? { pum: 1 } : undefined);
// Lo que cada quien puede ver: ni las respuestas de los demás, ni cuándo llega el toro, ni cuánto le cabe al jarrito, ni el diente malo, ni cuál es la respuesta correcta.
export const tapaP = (r, id, t) => { const { bum, tope: _, mala, tar, bien, dato, qs, pz, ...z } = r; return { ...z, ...(r.ver ? { bien, dato } : {}), ...(r.et === 'a' && pz ? { pz } : {}), ...(r.k === 'embiste' ? { fin: 0 } : {}), ...(r.pi && r.nd ? { mala } : {}), re: Object.fromEntries(Object.entries(r.re).map(([q, a]) => [q, q === id || r.k === 'embiste' || r.ver ? a : { ya: 1 }])), ya: t - r.ini }; };

// La Catafixia pasa de etapa: pregunta, respuesta, otra pregunta, escoger, abrir y pagar.
const sigueC = (M, x, t, h, v) => {
  const r = M.sorp.r, ids = v.map((p) => p.id), { nom, s2 } = h;
  if (r.et === 'p' && !r.ver) { r.ver = 1; r.vio = t - r.ini; r.faltan = []; r.fin = t + CATA.ver; for (const id of ids) { const ok = r.re[id]?.v === r.bien ? 1 : 0; r.pun[id] = (r.pun[id] || 0) + ok; (r.sal[id] ??= []).push(ok); } r.sv = r.qs[r.nq + 1]?.voz || ''; return 1; }
  if (r.et === 'p' && r.nq < 2) { r.nq++; otraQ(r, ids, t + CATA.pausa, -CATA.pausa); return 1; }
  if (r.et === 'p') { r.cl = ids.filter((id) => r.pun[id] >= CATA.pasan); r.ver = 0; r.re = {}; r.ini = t; if (r.cl.length) Object.assign(r, { et: 'e', dur: CATA.elige, faltan: [...r.cl], fin: t + CATA.elige + GRACIA }); else Object.assign(r, { et: 'a', dur: CATA.nadie, faltan: [], fin: t + CATA.nadie }); return 1; }
  if (r.et === 'e') { r.cl = r.cl.filter((id) => ids.includes(id)); for (const id of r.cl) r.esc[id] ??= x.azar(3); const d = r.cl.length ? CATA.abre + (r.cl.length < ids.length ? CATA.peso : 0) : CATA.nadie; Object.assign(r, { et: 'a', ini: t, dur: d, faltan: [], fin: t + d }); return 1; } // quien no escogió: la app escoge al azar
  const g = v.filter((p) => r.cl.includes(p.id)), b = v.filter((p) => !g.includes(p)), pz = (p) => r.pz[r.esc[p.id]], vale = (p) => Math.round((M.inicio * PREMIO[pz(p)[3]]) / 100 / 1000) * 1000, cs = {}; h.sigue();
  if (g.length) { for (const p of g) { cs[p.id] = vale(p); x.paga(p, cs[p.id], `La Catafixia: ${pz(p)[2]}`); } h.di('gana', g.length > 1 ? g.map((p) => `${p.n} se lleva ${pz(p)[2]}`).join('. ') : `${g[0].n} abrió la catafixia ${r.esc[g[0].id] + 1} y se lleva ${pz(g[0])[2]}. Vale {$}`, Math.max(...Object.values(cs)), g, { res: g.length > 1 ? '¡Se llevan su catafixia!' : `${pz(g[0])[1]} ¡Se lleva ${pz(g[0])[2]}!`, cs }); }
  if (b.length) { const uno = {}, ck = {}; for (const p of b) { uno[p.id] = x.pesito(p); ck[p.id] = p.tab; } h.di('gana', `${nom(b)} no ${s2(b, 'pasó', 'pasaron')} a la catafixia y ${s2(b, 'recibe', 'reciben')} un peso`, Math.max(...Object.values(uno)), b, { res: '🪙 ¡Un peso!', cs: uno, ck }); }
  return 1;
};
export const sigueP = (M, x, t, h) => {
  const r = M.sorp.r, k = r.k, v = x.vivos.filter((p) => r.va.includes(p.id)), { nom, s2 } = h; if (v.length < 2) { h.sigue(); return 0; }
  if (COBRAN.includes(k) && !r.corte && !r.ver) { r.ver = 1; r.faltan = []; r.fin = t + (k === 'vasos' ? 4000 : RESPUESTA); return 1; } // primero se ve la respuesta; luego se paga
  if (k === 'catafixia') { // si se cortó la conexión, la pregunta empieza otra vez y nadie pierde su premio
    if (r.corte) { delete r.corte; if (r.et === 'p' && !r.ver) { const z = r.nq ? CATA.pausa : CATA.hola; r.ini = t + z; r.pau = -z; r.fin = r.ini + r.dur + GRACIA; return 1; } }
    return sigueC(M, x, t, h, v);
  }
  if (r.corte) { h.sigue(); h.di('nada', 'Se cortó la conexión a medio juego: nadie paga', 0, v); return 1; }
  if (TURNOS.includes(k) && !r.pi) { if (!v.some((p) => p.id === r.tu)) { pasa(r, x, t); return 1; } const l = k === 'cocodrilo' ? Array.from({ length: r.nd }, (_, i) => i).filter((i) => !r.di.includes(i)) : [1, 2, 3]; jugada(r, l[x.azar(l.length)], x, t); return 1; } // quien no juega a tiempo: la app escoge al azar
  const re = (p) => r.re[p.id], no = v.filter((p) => !re(p)), si = v.filter(re), peor = (l, f) => { const m = Math.max(...l.map(f)); return [l.filter((p) => f(p) === m), l.every((p) => f(p) === m)]; };
  if (SABER.includes(k)) {
    const g = v.filter((p) => re(p)?.v === r.bien), b = v.filter((p) => !g.includes(p)), res = `Era ${r.ops[r.bien]}`, pt = /[!?.…]$/.test(res) ? '' : '.'; h.sigue();
    if (g.length) h.di('gana', `${res}${pt} ${nom(g)} ${s2(g, 'le atinó y cobra', 'le atinaron y cobran')} {$}`, h.paga(g), g, { res }); if (b.length) h.pierden(b, `${res}${pt} ${nom(b)} no ${s2(b, 'le atinó y paga', 'le atinaron y pagan')} {$}`, { res }); return 1;
  }
  if (k === 'vasos') {
    const { fin } = vasosDe(r.sem), g = si.filter((p) => fin.every((i) => re(p).l.includes(i))), b = v.filter((p) => !g.includes(p)), res = `Estaban en el ${fin[0] + 1} y el ${fin[1] + 1}`; h.sigue();
    if (g.length) h.di('gana', `${res}. ${nom(g)} ${s2(g, 'le atinó a las dos y cobra', 'le atinaron a las dos y cobran')} {$}`, h.paga(g), g, { res }); if (b.length) h.pierden(b, `${res}. ${nom(b)} no ${s2(b, 'le atinó y paga', 'le atinaron y pagan')} {$}`, { res }); return 1;
  }
  let b = [], res = '', m = '', nada = '¡Todos se salvaron! Nadie paga'; const seg = (ms) => (ms / 1000).toFixed(2);
  if (TURNOS.includes(k)) { b = v.filter((p) => p.id === r.pi); res = k === 'jarrito' ? '¡Se derramó!' : '¡Lo mordió!'; m = k === 'jarrito' ? `A ${nom(b)} se le derramó el jarrito y paga {$}` : `El cocodrilo mordió a ${nom(b)}, que paga {$}`; }
  else if (CUENTAN.includes(k)) { const n = (p) => r.ja[p.id] || 0, [l, todos] = peor(v, (p) => -n(p)); if (!todos || !n(v[0])) b = l; const c = b.length ? n(b[0]) : 0, f = { calabaza: ['avanzó menos', 'avanzaron menos'], chancla: ['aplastó menos', 'aplastaron menos'], brinca: ['brincó menos', 'brincaron menos'] }[k]; if (b.length) { res = k === 'calabaza' ? `Avanzó ${Math.round((c / PASOS) * 100)} %` : k === 'chancla' ? `Aplastó ${c}` : `Brincó ${c}`; if (b.length > 1) res = res.replace(/ó /, 'aron '); m = c ? `${nom(b)} ${s2(b, ...f)} y ${s2(b, 'paga', 'pagan')} {$}` : `${nom(b)} no ${{ calabaza: s2(b, 'avanzó', 'avanzaron') + ' nada', chancla: s2(b, 'aplastó', 'aplastaron') + ' ninguna', brinca: s2(b, 'brincó', 'brincaron') + ' ninguna vez' }[k]} y ${s2(b, 'paga', 'pagan')} {$}`; } }
  else if (k === 'embiste') { if (no.length) { b = no; res = '¡Los alcanzó!'; if (b.length < 2) res = '¡Lo alcanzó!'; m = `El toro alcanzó a ${nom(b)}: ${s2(b, 'paga', 'pagan')} {$}`; } else { const [l, todos] = peor(v, (p) => -re(p).ms); b = todos ? [] : l; res = 'Todos corrieron a tiempo'; m = `${nom(b)} ${s2(b, 'corrió', 'corrieron')} primero y ${s2(b, 'paga', 'pagan')} {$}`; } }
  else {
    const mal = k === 'simon' ? si.filter((p) => !re(p).ok) : k === 'semaforo' ? si.filter((p) => re(p).ms < r.ve) : []; b = [...mal, ...no];
    if (k === 'simon') { if (b.length) { res = 'Se equivocaron'; if (b.length < 2) res = 'Se equivocó'; m = `${nom(b)} no ${s2(b, 'repitió', 'repitieron')} los colores y ${s2(b, 'paga', 'pagan')} {$}`; } else { const [l, todos] = peor(v, (p) => re(p).ms); b = todos ? [] : l; res = 'Todos acertaron'; m = `Todos acertaron. ${nom(b)} ${s2(b, 'tardó', 'tardaron')} más y ${s2(b, 'paga', 'pagan')} {$}`; } }
    else if (k === 'semaforo') { if (b.length) { res = mal.length ? 'Tocó antes del verde' : 'No tocó'; if (b.length > 1) res = !no.length ? 'Tocaron antes del verde' : mal.length ? 'No tocaron en verde' : 'No tocaron a tiempo'; m = `${nom(b)} no ${s2(b, 'tocó', 'tocaron')} en verde y ${s2(b, 'paga', 'pagan')} {$}`; } else { const [l, todos] = peor(v, (p) => re(p).ms); b = todos ? [] : l; res = b.length ? `${s2(b, 'Tardó', 'Tardaron')} ${seg(re(b[0]).ms - r.ve)} segundos` : ''; m = `${nom(b)} ${s2(b, 'tardó', 'tardaron')} más y ${s2(b, 'paga', 'pagan')} {$}`; } }
    else if (b.length) { res = k === 'dulces' ? `Había ${r.num}` : `Eran ${r.num} segundos`; m = `${nom(b)} no ${k === 'cronos' ? s2(b, 'paró el reloj', 'pararon el reloj') : s2(b, 'contestó', 'contestaron')} y ${s2(b, 'paga', 'pagan')} {$}`; }
    else { const f = (p) => (k === 'dulces' ? Math.abs(re(p).v - r.num) : Math.abs(Math.round(re(p).ms / 10) - r.num * 100)), [l, todos] = peor(v, f); if (!todos || (f(v[0]) && v.length > 2 && k === 'cronos')) b = todos ? [] : l; const d = b[0] && re(b[0]); res = k === 'dulces' ? `Había ${r.num}` : `Eran ${r.num} segundos`; if (b.length) m = k === 'dulces' ? `Había ${r.num}. ${nom(b)} dijo ${b.length > 1 ? 'lo más lejos' : d.v}: ${s2(b, 'paga', 'pagan')} {$}`.replace(/ dijo lo/, ' dijeron lo') : b.length > 1 ? `${nom(b)} quedaron más lejos, a ${(f(b[0]) / 100).toFixed(2)} segundos, y pagan {$}` : `${nom(b)} lo paró en ${seg(d.ms)} y paga {$}`; }
  }
  h.sigue(); if (b.length) h.pierden(b, m, { res }); else h.di('nada', nada, 0, v, { res }); return 1;
};
export const revisaP = (M, x, t) => {
  const r = M.sorp.r, esta = (id) => x.vivos.some((q) => q.id === id); r.faltan = r.faltan.filter(esta);
  if (x.vivos.filter((p) => r.va.includes(p.id)).length < 2) { r.fin = Math.min(r.fin, t + 300); return; }
  if (TURNOS.includes(r.k)) { if (r.pi ? !esta(r.pi) : !esta(r.tu)) { if (r.pi) { delete r.pi; if (r.nd) { const l = Array.from({ length: r.nd }, (_, i) => i).filter((i) => !r.di.includes(i)); r.mala = l[x.azar(l.length)] ?? 0; if (!l.length) { r.di = []; r.mala = x.azar(r.nd); } } else { r.ll = 0; } r.tu = r.or.find(esta) || r.tu; r.nt++; r.fin = t + TURNO; } else pasa(r, x, t); } }
  else if (!r.faltan.length && !r.ver && r.et !== 'a') r.fin = Math.min(r.fin, t + (r.k === 'brinca' ? 1300 : 900));
};

export const COMOP = [
  ['Un, dos, tres, calabaza', ['Tocas rápido para avanzar mientras la calabaza canta de espaldas.', 'Cuando voltea, no toques. Si te ve moverte, te quedas congelado un ratito.', 'Quien avance menos paga. Si todos llegan a la meta, nadie paga.']],
  ['La chancla', ['Salen cucarachas por toda la pantalla. Las aplastas tocándolas.', 'Quien aplaste menos paga.']],
  ['Simón dice', ['Se prenden seis colores en orden. Los repites igual.', 'Quien se equivoque o no termine paga. Si todos aciertan, paga quien tardó más.']],
  ['El semáforo', ['Esperas a que se ponga verde y tocas lo más rápido que puedas.', 'Si tocas antes, pagas. Si nadie se adelanta, paga quien tardó más.']],
  ['Para el reloj', ['La app dice cuántos segundos. El reloj empieza y luego se tapa. Lo paras cuando creas que ya llegó.', 'Quien quede más lejos paga.']],
  ['Brinca la cuerda', ['Tocas para brincar justo antes de que la cuerda pase por tus pies. Va cada vez más rápido.', 'Si te pega, sales. Quien brinque menos veces paga.']],
  ['El jarrito', ['Por turnos, cada quien le echa agua a un jarrito: poquita, regular o mucha. Nadie sabe cuánta le cabe.', 'Si echas mucha y no se derrama, descansas tu siguiente turno.', 'Si se derrama en tu turno, pagas.']],
  ['El cocodrilo', ['Por turnos, cada quien toca un diente. Uno hace que muerda y nadie sabe cuál es.', 'Si te muerde, pagas.']],
  ['¿Dónde quedaron las canicas?', ['Hay cinco vasos. A veces son cinco sobres. Dos tienen una canica.', 'Primero ves dónde están las dos. Luego se tapan y se cambian de lugar, cada vez más rápido.', 'Cuando se quedan quietos, tocas los dos que crees que las tienen. No se puede escoger antes.', 'Si le atinas a las dos, cobras. Si fallas o no escoges, pagas.']],
  ['¿Cuántos dulces hay?', ['Ves un frasco con dulces por unos segundos. Luego se tapa y dices cuántos había.', 'Quien quede más lejos paga.']],
  ['Ahí viene el toro', ['Viene un toro por todos. Toca ¡Corro! cuando quieras correr.', 'Si el toro te alcanza, pagas. Si todos corren a tiempo, paga quien corrió primero.']],
  ['¿Quién es el personaje?', ['Es alguien muy famoso. A veces sale su silueta negra, y con los más difíciles sale una pista que también se oye. A veces salen tres emojis, uno por uno, y al final una pista que también se oye. Si es cantante, suena un ritmo como el de su música. Escoges quién es entre tres nombres.', 'Quien le atina cobra. Quien falla o no contesta paga.']],
  ['¿Qué sabes de México?', ['Sale una pregunta de comida, fiestas, lugares, animales o historia de México. A veces viene con emojis o con tres pistas. Escoges una de tres respuestas.', 'Quien le atina cobra. Quien falla o no contesta paga.']],
  ['La Catafixia', ['El presentador hace tres preguntas: de matemáticas, de cultura general o acertijos. Cada quien contesta en su celular.', 'Quien conteste bien dos o más escoge una de tres cortinas. Detrás hay un premio grande, uno mediano y uno de broma. El premio se paga en dinero.', 'Quien no pase recibe un peso. Aquí nadie paga.', 'Si pasas y no escoges, la app escoge por ti al azar.']],
  ['Si no juegas', ['En estos juegos nadie apuesta. Quien pierde paga y los demás no cobran. Solo en las canicas, en las preguntas y en La Catafixia se cobra.', 'Todos juegan. Si no tocas nada, cuenta como que perdiste. En los juegos por turnos, la app juega por ti al azar.']],
];
