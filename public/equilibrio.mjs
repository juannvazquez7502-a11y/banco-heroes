// Equilibrio de la app: no se amarra a lo que dice cada caja. Lo leen el banco y la pantalla.
export const ARRANQUE = [1500, 2400, 3000, 3600]; // con 1, 2, 3 y 4 tableros o más, en la escala de 1,500. Se reparte entre las tarjetas
export const RINDE = 0.6; // lo que debe rendir en promedio una propiedad por visita, contra su precio
export const CADA = 0.7, PASO = 0.5, TOPE = 4; // cada tantas Salidas por jugador, las rentas suben medio tanto
export const REMONTA = 2; // quien va en último lugar cobra doble su Salida y paga las rentas sin la subida
export const calorDe = (salidas, jugadores) => Math.min(TOPE, 1 + PASO * Math.floor(salidas / Math.max(1, jugadores) / CADA));
const lindo = (x, u) => { const v = x / u; return (v < 20 ? Math.max(1, Math.round(v)) : Math.round(v / 5) * 5) * u; };
// Ajusta las rentas de una caja para que ningún tablero sea mucho mejor negocio que otro. Los precios no cambian.
export const empareja = (t) => {
  const l = t.cat.filter((q) => q.price > 0 && 'cdfn'.includes(q.k) && q.rs?.[0] > 0); if (!l.length || t.mesa) return;
  const medio = (q) => { const r = q.rs; return (q.k === 'n' ? r.reduce((a, b) => a + b, 0) / r.length : r.length > 2 && 'cd'.includes(q.k) ? 0.94 * r[0] + 0.06 * r[2] : 0.7 * r[0] + 0.3 * r.at(-1)) / q.price; };
  const f = Math.max(0.4, Math.min(8, RINDE / (l.reduce((a, q) => a + medio(q), 0) / l.length))), u = t.ini < 200 ? 0.5 : 10 ** Math.max(0, Math.round(Math.log10(t.ini / 1500)));
  // La renta sola sube completa; con casas sube menos, porque esas ya pegan fuerte.
  const w = (i, q) => 1 + (f - 1) * ('fn'.includes(q.k) ? 1 : [1, 0.5, 0.25, 0.1][i] ?? 0);
  for (const q of t.cat) if ('cdfn'.includes(q.k) && q.rs?.[0] > 0) { const n = q.rs.length; q.rs = q.rs.map((r, i) => lindo(r * w(i, q), u)); if (q.g) q.g = lindo(q.g * f, u); for (let i = 1; i < n; i++) q.rs[i] = Math.max(q.rs[i], q.rs[i - 1]); if (n > 2 && 'cd'.includes(q.k)) for (let i = 1; i < n; i++) q.rs[i] = Math.max(q.rs[i], lindo(Math.max(q.g ?? 0, q.rs[0] * 2) * (1 + i * 0.25), u));
    // Cada casa que pagas sube la renta: si dos quedaron iguales, la de abajo se pone a la mitad.
    if (n > 2 && 'cd'.includes(q.k)) for (let i = n - 2; i > 0; i--) if (q.rs[i] >= q.rs[i + 1]) q.rs[i] = lindo((q.rs[i - 1] + q.rs[i + 1]) / 2, u); }
};
// Cada tarjeta de la mesa tiene su propio símbolo. ◆ es la internacional.
export const SIMBOLOS = ['★', 'M', '$', '●', '▲', '■', '✦', '⬢', '✚'];
export const simbolo = (t, usados) => { const a = t.sim === 'C' || /marvel|aveng/.test(t.ed || t.id || '') ? '★' : t.sim; return usados.includes(a) ? SIMBOLOS.find((s) => !usados.includes(s) && !'★M$'.includes(s)) : a; };
