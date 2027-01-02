// Lo que se toma de la caja: en qué casillas toca una carta y en cuáles hay una pelea con un villano.
// La app solo avisa y pregunta qué salió. Nunca saca la carta por ti.
import { nomCas } from './escrituras.mjs';
import { MAZOS } from './especiales.mjs';
const DICE = /^(Saca|Toma) (una|la) carta/;
const SECRETAS = ['Here & Now', 'Empire']; // estas no se leen en voz alta
export const fisicaDe = (t, i) => {
  const c = t?.cas?.[i]; if (c === undefined || typeof c === 'number') return null; const n = nomCas(t, c, i);
  if (c === 'N' && ['t-marvel', 't-marvel3'].includes(t.ed) && [11, 27].includes(i)) return { k: 'vs', n };
  if (!'FA'.includes(c) && !DICE.test(t.esp?.[i]?.[1] || '')) return null;
  return { k: 'carta', n, ...(SECRETAS.includes(n) ? { s: 1 } : {}), c: (MAZOS[t.ed] || []).find((m) => m.cas?.includes(c))?.c || (c === 'A' ? '#8cc8ee' : '#f59a23') };
};
// Lo que puede pedir una carta: [clave, dibujo, letrero].
export const PIDE = [['cobro', 'cobrar', 'Cobro dinero'], ['pago', 'enviar', 'Pago dinero'], ['todos', 'bolsa', 'Todos me pagan'], ['doy', 'billetes', 'Les pago a todos'], ['anda', 'zapato', 'Avanzo o regreso'], ['va', 'salida', 'Voy a una casilla'], ['carcel', 'carcel', 'Voy a la cárcel'], ['tira', 'dados', 'Tiro otra vez'], ['turno', 'reloj', 'Pierdo un turno'], ['guarda', 'cofre', 'La guardo'], ['nada', 'regla', 'No pasa nada']];
