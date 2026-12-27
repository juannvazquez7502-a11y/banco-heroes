// Lo que pasa entre jugadores: préstamos, apuestas y las cuentas para las medallas. Las herramientas del banco llegan prestadas.
import { INTERES, PLAZOS, MONTOS, apuestasDe, MEDALLAS, atina } from '../public/juntos.mjs';
import { PULSO } from '../public/economia.mjs';

export const motorJuntos = ({ no, mov, vivos, jug, aviso, cantidad, fortuna, junta, tab, monto, mejorDe, billes, valen, sumaL }) => {
  const nota = (p) => (p.st ??= { cobro: 0, sal: 0, trato: 0, tm: '', apuesta: 0 });
  const fuera = (M, r) => { M.pres = M.pres.filter((x) => x !== r); };
  // Lo que ya se movió se cuenta aparte: así no se confunde con el aviso de otro pago.
  const calla = (M, g) => { const l = M.tmp?.mvs; if (M.tmp) M.tmp.mvs = []; g(); if (M.tmp) M.tmp.mvs = l || []; };
  const paga = (M, r, c) => { const a = jug(M, r.a), de = jug(M, r.de); mov(M, a, de, c, 'Pago de préstamo', { real: 1, callado: 1, seco: 1, a: r.k }); r.t -= c; if (r.t < 1) fuera(M, r); return [a, de]; };
  const devuelve = (M, l, por) => { for (const b of l) { const p = vivos(M).find((x) => x.id === b.p); M.ap = M.ap.filter((x) => x !== b); if (!p) continue; if (b.d) { b.l = valen(M, b.d); b.c = sumaL(b.l); } calla(M, () => mov(M, null, p, b.c, 'Apuesta devuelta', { real: 1, callado: 1, seco: 1, d: b.l })); if (por) aviso(M, `${p.n} recupera su apuesta: ${por}`, { c: b.c, de: p.id }); } };

  return {
    nota,
    // Cada pago entre jugadores o al banco deja su huella para las medallas.
    cuenta: (a, b, c, por, x) => {
      const renta = /^(Renta|Tajada)/.test(por); if (b && a && renta) nota(b).cobro += c; if (a && b && por.startsWith('Tajada')) { nota(a).cobro -= c; return; } // la tajada sale de una renta que ya se contó
      if (a && (renta || por === 'Evento' || (!b && !x.seco && !/^(Compra|Subasta|Construir|Quitar hipoteca|Tienda|Bancarrota|Traspaso|Inversión|Vuelo|Visa|Boleto|Cuota)/.test(por)))) nota(a).sal += c;
    },
    trato: (p, g, m) => { const s = nota(p); g = Math.round(g); if (g > s.trato) { s.trato = g; s.tm = m; } },
    ops: {
      // Prestar u ofrecer: lo propone uno y lo acepta el otro. El interés se suma una sola vez.
      presta(M, p, o) {
        const q = jug(M, o.a); if (q === p) no('Elige a otro jugador'); if (!INTERES.includes(o.pct)) no('Escoge el interés'); if (!PLAZOS.includes(o.n)) no('Escoge cuándo se paga');
        if (M.pres.filter((r) => r.por === p.id && !r.ok).length > 3) no('Tienes muchas propuestas pendientes');
        const c = cantidad(M, p, o.x), de = o.pide ? q : p, a = o.pide ? p : q; if (!Number.isInteger(c)) no('Revisa la cantidad'); if (!o.pide && c > p.bal) no('No te alcanza para prestar eso'); if (c > M.inicio) no('Es mucho: presta hasta lo mismo con lo que empezaron');
        if (M.pres.filter((r) => r.ok && r.a === a.id).length > 2) no(a === p ? 'Ya debes tres préstamos. Paga uno primero' : `${a.n} ya debe tres préstamos`);
        M.pres.push({ id: 'd' + M.seq++, de: de.id, a: a.id, por: p.id, c, t: M.uni ? Math.round((c * (100 + o.pct)) / 10000) * 100 : Math.round((c * (100 + o.pct)) / 100), pct: o.pct, n: o.n, k: p.tab, ok: 0, en: 0 });
      },
      prestado(M, p, o) {
        const r = M.pres.find((x) => x.id === o.id && !x.ok) || no('Esa propuesta ya no existe'), mia = r.por === p.id; if (![r.de, r.a].includes(p.id) || (mia && o.ok)) no('Esa propuesta no es para ti'); if (!o.ok) { fuera(M, r); if (!mia) aviso(M, `${p.n} no aceptó el préstamo de ${jug(M, r.por).n}`); return; }
        const de = jug(M, r.de), a = jug(M, r.a); if (r.c > de.bal) no(de === p ? 'No te alcanza para prestar eso' : `A ${de.n} ya no le alcanza`); if (M.pres.filter((x) => x.ok && x.a === a.id).length > 2) no(a === p ? 'Ya debes tres préstamos. Paga uno primero' : `${a.n} ya debe tres préstamos`);
        mov(M, de, a, r.c, 'Préstamo', { real: 1, callado: 1, seco: 1, a: r.k }); r.ok = 1; r.en = (a.nt || 0) + r.n; aviso(M, `${de.n} le prestó {$} a ${a.n}`, { k: 'pago', c: r.c, de: de.id });
      },
      // Pagar antes de tiempo, todo o lo que se tenga.
      pagapres(M, p, o) {
        const r = M.pres.find((x) => x.id === o.id && x.ok && x.a === p.id) || no('Ese préstamo ya no existe'); if (r.t > p.bal) no('No te alcanza para pagarlo completo');
        const c = r.t, [, de] = paga(M, r, c); aviso(M, `${p.n} le pagó {$} a ${de.n} y ya no le debe`, { k: 'pago', c, de: p.id }); return { folio: M.tx[0].f };
      },
      // Se paga al apostar. Si le atinas a los dados de esa persona, el banco te paga.
      apuesta(M, p, o) {
        const q = jug(M, o.a); if (q === p) no('No puedes apostar a tus propios dados'); if (!apuestasDe(M.rojos).some((x) => x[0] === o.k)) no('Escoge qué va a salir'); if (!MONTOS.includes(o.m)) no('Escoge cuánto apuestas');
        if (M.ap.some((b) => b.p === p.id)) no('Ya tienes una apuesta. Espera a que tiren'); if (tab(M, q.tab).mesa) no(`${q.n} está en un tablero que se juega con los dados de la caja`);
        const c = monto(M, p, o.m, o.con); if (c > p.bal) no('No te alcanza para esa apuesta'); calla(M, () => mov(M, p, null, c, 'Apuesta', { real: 1, seco: 1, de: o.con || mejorDe(M, p, c) })); M.ap.push({ id: 'b' + M.seq++, p: p.id, a: q.id, k: o.k, c, d: billes(M, M.tx[0].uso) }); aviso(M, `${p.n} apostó {$} a los dados de ${q.n}`, { c, de: p.id });
      },
      noapuesta(M, p) { const l = M.ap.filter((b) => b.p === p.id); if (!l.length) no('No tienes una apuesta'); devuelve(M, l); },
    },
    // Después de cada jugada: tiros contados, apuestas resueltas y préstamos que ya tocaba pagar.
    alJugar(M, tiro, tiros) {
      const x = M.tiro; if (tiro) {
        const [id, d, blanco] = tiro, q = M.pl.find((z) => z.id === id), l = M.ap.filter((b) => b.a === id), pierden = [];
        for (const b of l) {
          if (!apuestasDe(M.rojos).some((z) => z[0] === b.k)) { devuelve(M, [b], 'cambió la regla de los dados'); continue; }
          if (blanco && ['avanza', 'regresa'].includes(b.k)) { devuelve(M, [b], 'los dados iban arreglados'); continue; }
          M.ap = M.ap.filter((z) => z !== b); const p = vivos(M).find((z) => z.id === b.p); if (!p) continue;
          if (!atina(b.k, d)) { nota(p).apuesta -= b.c; pierden.push(p.n); continue; }
          const por = apuestasDe(M.rojos).find((z) => z[0] === b.k)[3], l = b.d && valen(M, b.d, por), c = l ? sumaL(l) : Math.round(b.c * por); nota(p).apuesta += c - b.c; mov(M, null, p, c, 'Apuesta ganada', { real: 1, callado: 1, d: l }); aviso(M, `${p.n} le atinó a los dados de ${q.n} y cobra {$}`, { k: 'pago', c, de: p.id });
        }
        if (pierden.length) aviso(M, `No le atinaron a los dados de ${q.n}: ${pierden.join(', ')}`);
      }
      const nuevo = x && x.n !== tiros && !x.salto && M.pl.find((z) => z.id === x.p);
      if (nuevo) {
        nuevo.nt = (nuevo.nt || 0) + 1;
        for (const r of M.pres.filter((z) => z.ok && z.a === nuevo.id && nuevo.nt >= z.en)) { junta(M, nuevo, r.t); const c = Math.min(r.t, nuevo.bal); if (!(c > 0)) continue; /* sin cantidad: diría cuánto tenía */ if (c < r.t) { calla(M, () => paga(M, r, c)); aviso(M, `${nuevo.n} pagó una parte de su préstamo a ${jug(M, r.de).n} y todavía le debe`, { k: 'turno', de: nuevo.id }); continue; } const [a, de] = paga(M, r, c); aviso(M, `Se cobró el préstamo: ${a.n} le paga {$} a ${de.n}`, { k: 'pago', c, de: a.id }); }
      }
      // Quien ya no puede tirar con la app no deja apuestas en el aire.
      if (M.ap.length) devuelve(M, M.ap.filter((b) => { const q = vivos(M).find((z) => z.id === b.a); return M.fin || !q || !vivos(M).some((z) => z.id === b.p) || tab(M, q.tab).mesa; }), M.fin ? '' : 'ya no van a tirar');
      if (M.fin && M.pres.length) { /* varias pasadas: quien cobra al último también paga lo suyo */ for (let v = M.pres.length, va = 1; v-- > 0 && va;) { va = 0; for (const r of [...M.pres]) { const a = vivos(M).find((z) => z.id === r.a); if (r.ok && a && vivos(M).some((z) => z.id === r.de)) { const c = Math.min(r.t, Math.floor(Math.max(0, fortuna(M, a)))); if (c > 0) { paga(M, r, c); va = 1; } } } } M.pres = []; }
    },
    // Quien quiebra paga primero lo que le prestaron, hasta donde alcance. Lo que le debían pasa a quien se queda con sus cosas.
    quiebra(M, p, jefe) {
      devuelve(M, M.ap.filter((b) => b.p === p.id)); for (const r of M.pres.filter((z) => z.ok && z.a === p.id)) { junta(M, p, r.t); const c = Math.min(r.t, Math.max(0, p.bal)); if (c > 0 && vivos(M).some((z) => z.id === r.de)) paga(M, r, c); }
      for (const r of M.pres) if (r.ok && r.de === p.id && jefe && r.a !== jefe.id) r.de = jefe.id;
      M.pres = M.pres.filter((r) => r.de !== p.id && r.a !== p.id); M.ap = M.ap.filter((b) => b.p !== p.id); devuelve(M, M.ap.filter((b) => b.a === p.id), `${p.n} ya no juega`);
    },
    // Una medalla por logro. Si nadie lo hizo, esa medalla no sale. Con empate se la llevan los dos.
    medallas: (M) => MEDALLAS.map(([k]) => { const v = (p) => (k === 'vueltas' ? p.vuelta || 0 : p.st?.[k] || 0), m = Math.max(...M.pl.map(v)), l = m > 0 ? M.pl.filter((p) => v(p) === m) : []; return l.length ? { k, ids: l.map((p) => p.id), c: m, ...(k === 'trato' ? { m: l[0].st.tm } : {}) } : null; }).filter(Boolean),
    resumen: (M) => ({ min: Math.max(1, Math.round(((M.rel?.n || 0) * PULSO) / 60)), tiros: M.pl.reduce((a, p) => a + (p.nt || 0), 0), rentas: M.pl.reduce((a, p) => a + (p.st?.cobro || 0), 0), props: Math.max(M.vend || 0, M.props.length) }),
  };
};
