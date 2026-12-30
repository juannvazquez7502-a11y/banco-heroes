// La caminata de una ficha en el mapa 3D. El banco y los celulares usan estas mismas cuentas, así todos la ven al mismo tiempo.
// Un trozo: { t: tablero, de: casilla donde empieza, k: pasos (negativo es para atrás), a: casilla donde termina }.
// Entre un trozo y otro: si cambia el tablero, cruza por portales; si no, brinca.
export const LLEGA = 500, QUEDA = 900, ENTRA = 550, VUELO = 1100, BRINCO = 900;
export const paso = (k) => (k ? Math.max(80, Math.min(280, Math.round(3200 / Math.abs(k)))) : 0);
export const tramos = (l) => l.flatMap((s, i) => {
  const a = l[i - 1], r = []; if (a && a.t !== s.t) r.push({ que: 'cruza', a, s, ms: 2 * ENTRA + VUELO }); else if (a && a.a !== s.de) r.push({ que: 'brinca', a, s, ms: BRINCO });
  if (s.k) r.push({ que: 'anda', s, ms: Math.abs(s.k) * paso(s.k) }); return r;
});
export const duraPaseo = (l) => (tramos(l).length ? LLEGA + QUEDA + tramos(l).reduce((n, x) => n + x.ms, 0) : 0);
// Todas las caminatas de una jugada. Cada una dice después de cuántas cartas va (c).
export const duraVa = (va) => (va || []).reduce((n, v) => n + duraPaseo(v.s), 0);
// Junta lo que se anotó en la jugada con el lugar donde de verdad quedó la ficha. x e y: { t, a, sal } antes y después.
export const junta = (l, x, y, cartas = 0) => {
  const R = []; for (const { c, ...s } of l) { const g = R.at(-1); if (g && g.c === c) g.s.push(s); else R.push({ c, s: [s] }); }
  const u = R.at(-1)?.s.at(-1), en = u ? { t: u.t, a: u.a } : x, pon = (...s) => { const g = R.at(-1); if (g && g.c === cartas) g.s.push(...s); else R.push({ c: cartas, s: u ? [{ t: u.t, de: u.a, k: 0, a: u.a }, ...s] : s }); };
  if (en.t !== y.t || en.a !== y.a) {
    // Esperaba en Salida: desde ahí sigue lo que le faltaba, en este tablero o en el que escogió.
    const sigue = !u && x.sal && y.a > 0 && y.a <= 24; if (en.t === y.t && sigue) pon({ t: y.t, de: 0, k: y.a, a: y.a });
    else pon(...(u ? [] : [{ t: en.t, de: en.a, k: 0, a: en.a }]), sigue ? { t: y.t, de: 0, k: y.a, a: y.a } : { t: y.t, de: y.a, k: 0, a: y.a });
  }
  return R.filter((v) => duraPaseo(v.s) > 0);
};
