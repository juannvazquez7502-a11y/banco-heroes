// Para no gastar pila: los adornos se mueven cuando tocas y descansan si nadie toca. Lo que tapa una ventana tampoco se mueve.
const DESCANSA = 4000, H = globalThis.document?.documentElement; let toque = 0, ahorra = false;
const ahora = () => performance.now(), pon = (k, x) => { if (H?.classList && H.classList.contains(k) !== x) H.classList.toggle(k, x); };
export const revisa = () => { pon('calma', ahorra || ahora() - toque > DESCANSA); pon('debajo', !!document.querySelector('dialog[open]')); };
// Si el celular batalla dos veces seguidas para dibujar, los fondos se quedan quietos solos.
let lento = null, malas = 0, mide = 0; const vigila = () => { if (!lento || ahorra || ahora() < 8000 || ahora() - mide < 5000 || !globalThis.requestAnimationFrame) return; mide = ahora(); let ant = 0; const l = [], paso = (t) => { if (document.hidden) return; if (ant) l.push(t - ant); ant = t; if (l.length < 50) return requestAnimationFrame(paso); l.sort((a, b) => a - b); malas = l[25] > 30 ? malas + 1 : 0; if (malas > 1) lento(); }; requestAnimationFrame(paso); };
export const mueve = () => { toque = ahora(); if (!ahorra) pon('calma', false); vigila(); }, quieta = () => ahorra;
export const turno = () => { let u = -99; return (t) => { if (ahorra && t - u < 28) return false; u = t; return true; }; };
export const sinTocar = () => ahora() - toque, ahorrar = (x) => { ahorra = !!x; if (H) { pon('ahorra', ahorra); revisa(); } };
export const empieza = (siLento) => { lento = siLento; toque = ahora(); for (const e of ['pointerdown', 'keydown']) document.addEventListener(e, mueve, { passive: true }); document.addEventListener('visibilitychange', () => { if (!document.hidden) mueve(); }); setInterval(revisa, 500); };
