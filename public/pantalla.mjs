// Pantalla completa, y que el celular no apague la pantalla mientras se juega.
const D = globalThis.document, raiz = D?.documentElement;
export const instalada = () => !!(globalThis.navigator?.standalone || globalThis.matchMedia?.('(display-mode:standalone),(display-mode:fullscreen)').matches && !D.fullscreenElement);
export const puede = () => !!(raiz?.requestFullscreen && D.fullscreenEnabled) || !!raiz?.webkitRequestFullscreen;
export const llena = () => !!(D?.fullscreenElement || D?.webkitFullscreenElement);
export const llenar = async (si) => { try { if (si && !llena()) await (raiz.requestFullscreen ? raiz.requestFullscreen({ navigationUI: 'hide' }) : raiz.webkitRequestFullscreen()); else if (!si && llena()) await (D.exitFullscreen || D.webkitExitFullscreen).call(D); return true; } catch { return false; } };
export const alCambiar = (f) => { for (const k of ['fullscreenchange', 'webkitfullscreenchange']) D?.addEventListener(k, f); };

// El permiso para dejar la pantalla prendida se pierde cada vez que la app se esconde: se pide otra vez al regresar.
// Si en una hora nadie toca nada ni pasa nada en la mesa, se suelta: así un celular olvidado no se queda sin pila.
export const HORA = 36e5;
export const vigilia = (nav = globalThis.navigator, doc = D, ahora = () => Date.now()) => {
  let quiere = false, llave = null, pidiendo = false, vivo = ahora(), marca = '';
  const suelta = () => { const l = llave; llave = null; l?.release?.().catch?.(() => {}); };
  const revisa = async () => {
    const va = quiere && !doc.hidden && ahora() - vivo < HORA; if (!va) return suelta(); if (llave || pidiendo || !nav?.wakeLock) return; pidiendo = true;
    try { const l = await nav.wakeLock.request('screen'); llave = l; l.addEventListener('release', () => { if (llave === l) llave = null; }); } catch {} pidiendo = false; if (llave && (!quiere || doc.hidden)) suelta();
  };
  return { sirve: () => !!nav?.wakeLock, prendida: () => !!llave, revisa, toca() { vivo = ahora(); return revisa(); }, pon(si, m = '') { quiere = !!si; if (m !== marca) { marca = m; vivo = ahora(); } return revisa(); } };
};
