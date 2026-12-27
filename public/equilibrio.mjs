// Equilibrio de la app: no se amarra a lo que dice cada caja. Lo leen el banco y la pantalla.
export const ARRANQUE = [1800, 1800, 2200, 2400]; // con 1, 2, 3 y 4 tableros o más, en la escala de 1,500. Se reparte entre las tarjetas
export const EXTRA_CASAS = 200, TIENDA = 1.2; // se suma esto por cada uno donde se ponen casas, porque construir cuesta. Con Todo a la Venta se empieza con 20 % más
const conCasas = (t) => !!t.cat?.some((q) => q.hc > 0 && (q.hm ?? 5) > 1);
export const arranque = (l, tienda) => Math.round(((ARRANQUE[Math.min(l.length, 4) - 1] + EXTRA_CASAS * Math.min(4, l.filter(conCasas).length)) * (tienda ? TIENDA : 1)) / l.length / 50) * 50 * l.length;
// Rentas muy altas: desde 20 % del dinero inicial crecen más despacio y nunca llegan a 50 %. Así una visita no te saca del juego, y cada casa siempre suma.
export const SUAVE = 20, RENTA_MAX = 50, escala = (t) => (t.ini < 200 ? 0.5 : 10 ** Math.max(0, Math.round(Math.log10(t.ini / 1500))));
export const suaviza = (x, inicio, t) => { const uno = (inicio * t.ini * (t.pod || 1)) / 1500 / 1e4, h = SUAVE * uno, w = (RENTA_MAX - SUAVE) * uno, u = t.ini < 200 ? 10 : 1 / escala(t); return x <= h ? x : Math.floor((h + (w * (x - h)) / (x - h + w)) * u) / u; }; // inicio va en centavos; x y el resultado, en billetes de esa caja
export const CON_PARTE = 2; // casas que puedes poner donde mandas, si de las demás del color solo tienes una parte
export const COLCHON = 10; // % del dinero inicial: a un socio no se le cobra una obra si quedaría con menos
export const RINDE = 0.7; // lo que debe rendir en promedio una propiedad por visita, contra su precio
export const CADA = 0.7, PASO = 0.5, TOPE = 4; // cada tantas Salidas por jugador, las rentas suben medio tanto
export const REMONTA = 2; // quien va en último lugar cobra doble su Salida y paga las rentas sin la subida
export const calorDe = (salidas, jugadores) => Math.min(TOPE, 1 + PASO * Math.floor(salidas / Math.max(1, jugadores) / CADA));
const lindo = (x, u) => { const v = x / u; return (v < 20 ? Math.max(1, Math.round(v)) : Math.round(v / 5) * 5) * u; };
// Ajusta las rentas de una caja para que ningún tablero sea mucho mejor negocio que otro. Los precios no cambian.
export const empareja = (t) => {
  const l = t.cat.filter((q) => q.price > 0 && 'cdfn'.includes(q.k) && q.rs?.[0] > 0); if (!l.length || t.mesa) return;
  const medio = (q) => { const r = q.rs; return (q.k === 'n' ? r.reduce((a, b) => a + b, 0) / r.length : r.length > 2 && 'cd'.includes(q.k) ? 0.94 * r[0] + 0.06 * r[2] : 'cd'.includes(q.k) ? 0.92 * r[0] + 0.08 * r.at(-1) : 0.7 * r[0] + 0.3 * r.at(-1)) / q.price; /* donde solo se mejora una vez, casi siempre se cobra la renta sola */ };
  const f = Math.max(0.4, Math.min(8, RINDE / (l.reduce((a, q) => a + medio(q), 0) / l.length))), u = escala(t);
  // La renta sola sube completa; con casas sube menos, porque esas ya pegan fuerte.
  const w = (i, q) => 1 + (f - 1) * ('fn'.includes(q.k) ? 1 : [1, 0.5, 0.25, 0.1][i] ?? 0);
  for (const q of t.cat) if ('cdfn'.includes(q.k) && q.rs?.[0] > 0) { const n = q.rs.length; q.rs = q.rs.map((r, i) => lindo(r * w(i, q), u)); if (q.g) q.g = lindo(q.g * f, u); for (let i = 1; i < n; i++) q.rs[i] = Math.max(q.rs[i], q.rs[i - 1]); if (n > 2 && 'cd'.includes(q.k)) for (let i = 1; i < n; i++) q.rs[i] = Math.max(q.rs[i], lindo(Math.max(q.g ?? 0, q.rs[0] * 2) * (1 + i * 0.25), u));
    // Cada casa que pagas sube la renta: si varias quedaron iguales, se reparten entre la de abajo y la de arriba.
    if (n > 2 && 'cd'.includes(q.k)) for (let i = n - 2; i > 0; i--) if (q.rs[i] >= q.rs[i + 1]) { let j = i - 1; while (j > 0 && q.rs[j] >= q.rs[i + 1]) j--; q.rs[i] = lindo(q.rs[j] + ((q.rs[i + 1] - q.rs[j]) * (i - j)) / (i + 1 - j), u); }
    if (n > 2 && 'cd'.includes(q.k)) for (let i = 1; i < n; i++) if (q.rs[i - 1] > 200 * u) q.rs[i] = Math.max(q.rs[i], Math.ceil((q.rs[i - 1] * 1.035) / (5 * u)) * 5 * u); }
};
// Cuánto compra el dinero de cada caja: lo que cuesta en promedio una propiedad de su tablero contra la de referencia (204 en la escala de 1,500).
// Si casi es igual, se queda en 1. También ajusta la Salida, para que dar una vuelta rinda parecido en todos.
export const REFERENCIA = 204;
// Con un solo dinero los precios se quedan como en la caja. Se empieza con más si esos tableros son caros, y la Salida paga lo mismo en todos.
const caro = (t) => { const l = (t.cat || []).filter((q) => q.price > 0 && 'cdfn'.includes(q.k)); return l.length < 8 || t.mesa ? 1 : Math.max(0.5, Math.min(2, ((l.reduce((a, q) => a + q.price, 0) / l.length) * 1500) / t.ini / REFERENCIA)); };
export const carestia = (l) => l.reduce((a, t) => a + caro(t), 0) / l.length;
export const arranqueUno = (l, tienda) => Math.round((arranque(l, tienda) * carestia(l)) / 50) * 50;
export const salidaUno = (t, k) => (Math.max(1, Math.round((200 * k) / 50)) * 50 * t.ini) / 1500; // la misma en todos, diga lo que diga la caja
export const mide = (t) => {
  const l = (t.cat || []).filter((q) => q.price > 0 && 'cdfn'.includes(q.k)); if (l.length < 8 || t.mesa || t.ed === 'otra') return;
  const x = ((l.reduce((a, q) => a + q.price, 0) / l.length) * 1500) / t.ini / REFERENCIA, k = Math.round(Math.max(0.5, Math.min(2, x)) * 10) / 10; if (Math.abs(k - 1) < 0.08) return;
  t.pod = k; t.sm = 1; t.sal = lindo((t.ini * 2 * k) / 15, t.ini < 200 ? 1 : escala(t));
};
// Cada tarjeta de la mesa tiene su propio símbolo.
export const SIMBOLOS = ['⚡', 'M', '$', '●', '▲', '■', '✦', '⬢', '✚'];
export const simbolo = (t, usados) => { const a = t.sim === 'C' || /marvel|aveng/.test(t.ed || t.id || '') ? '⚡' : t.sim; return usados.includes(a) ? SIMBOLOS.find((s) => !usados.includes(s) && !'⚡M$'.includes(s)) : a; };
