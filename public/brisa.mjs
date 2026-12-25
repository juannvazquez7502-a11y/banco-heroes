// Para no gastar pila: los adornos se mueven cuando tocas y descansan si nadie toca. Lo que tapa una ventana tampoco se mueve.
const DESCANSA = 6000, H = globalThis.document?.documentElement; let toque = 0, ahorra = false;
const ahora = () => performance.now(), pon = (k, x) => { if (H?.classList && H.classList.contains(k) !== x) H.classList.toggle(k, x); };
export const revisa = () => { pon('calma', ahorra || ahora() - toque > DESCANSA); pon('debajo', !!document.querySelector('dialog[open]')); };
export const mueve = () => { toque = ahora(); if (!ahorra) pon('calma', false); };
export const sinTocar = () => ahora() - toque, ahorrar = (x) => { ahorra = !!x; if (H) revisa(); };
export const empieza = () => { toque = ahora(); for (const e of ['pointerdown', 'keydown']) document.addEventListener(e, mueve, { passive: true }); document.addEventListener('visibilitychange', () => { if (!document.hidden) mueve(); }); setInterval(revisa, 500); };
