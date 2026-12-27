// Luces que respiran en la orilla de la pantalla, con una pastilla arriba que dice qué pasó. No tapan ni se tocan.
// Solo se mueve la opacidad: no cansa a los celulares lentos ni gasta pila cuando no pasa nada.
export const COLOR = { entra: '#1fd67c', sale: '#ff4f5e', cobran: '#ff9a1f', trato: '#a56bff', evento: '#ffc928' };
export const halos = () => {
  const vacio = { luz() {}, apaga() {} }; if (!globalThis.HTMLElement?.prototype.showPopover || !globalThis.Element?.prototype.animate) return vacio;
  const e = document.createElement('div'); e.id = 'halo'; e.setAttribute('popover', 'manual'); e.innerHTML = '<i class="ha-l"></i><div class="ha-p" role="status"></div>'; document.body.append(e);
  const l = e.firstChild, p = e.lastChild, cola = []; let ya = null, fin = 0, an = [];
  const cierra = () => { clearTimeout(fin); fin = 0; an.forEach((a) => a.cancel()); an = []; ya = null; p.innerHTML = ''; try { e.hidePopover(); } catch {} };
  const sigue = () => { cierra(); let x = cola.shift(); while (x?.vale && !x.vale()) x = cola.shift(); if (x) pon(x); }; // lo que ya no es cierto no sale
  const pon = (x) => {
    ya = x; const calma = matchMedia('(prefers-reduced-motion:reduce)').matches, n = calma ? 1 : x.veces || 2, d = calma ? 2400 : 1500, dura = Math.max(n * d, x.tx ? 2600 : 0);
    e.style.setProperty('--c', x.color); p.className = `ha-p${x.tx ? '' : ' no'}`; if (x.tx) p.innerHTML = `${x.ico || ''}<span><b>${x.tx}</b>${x.sub ? `<small>${x.sub}</small>` : ''}</span>${x.cuanto ? `<strong>${x.cuanto}</strong>` : ''}`;
    try { e.hidePopover(); } catch {} try { e.showPopover(); } catch { ya = null; return; }
    const f = x.fuerza || 1; an.push(l.animate([{ opacity: 0 }, { opacity: f, offset: 0.42 }, { opacity: f, offset: calma ? 0.7 : 0.5 }, { opacity: 0 }], { duration: d, iterations: n, easing: 'ease-in-out', fill: 'both' }));
    if (x.tx) an.push(p.animate(calma ? [{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }] : [{ opacity: 0, transform: 'translateY(-34px) scale(.7)' }, { opacity: 1, transform: 'translateY(4px) scale(1.03)', offset: 0.1 }, { opacity: 1, transform: 'none', offset: 0.16 }, { opacity: 1, transform: 'none', offset: 0.9 }, { opacity: 0, transform: 'translateY(-20px) scale(.9)' }], { duration: dura, easing: 'ease-out', fill: 'both' }));
    fin = setTimeout(sigue, dura + 60);
  };
  return {
    // k: qué es. La misma cosa otra vez cambia a la anterior; cosas distintas salen una tras otra.
    luz(k, x) { if (document.hidden) return; const y = { ...x, k }, i = cola.findIndex((z) => z.k === k); if (i >= 0) cola[i] = y; else if (!ya || ya.k === k || !ya.tx) { cierra(); pon(y); } else { cola.push(y); if (cola.length > 2) cola.shift(); } },
    apaga(k) { if (k) { const i = cola.findIndex((z) => z.k === k); if (i >= 0) cola.splice(i, 1); if (ya?.k === k) sigue(); return; } cola.length = 0; cierra(); },
  };
};
