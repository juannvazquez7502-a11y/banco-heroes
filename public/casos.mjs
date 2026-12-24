// Qué pasa con las casas cuando una propiedad tiene varios dueños. Lo leen las reglas y el manual.
import { CON_PARTE, COLCHON } from './equilibrio.mjs';
const CASOS = [
  ['Mandas en todas las del color', 'Puedes poner casas y hotel, aunque tengas socios.'],
  ['Mandas en unas y tienes una parte de las demás', `Puedes poner hasta ${CON_PARTE} casas, solo en las que mandas. Si en tu caja solo hay una mejora, puedes ponerla.`],
  ['No tienes nada de una del color', 'No puedes construir. Compra aunque sea una parte.'],
  ['Tienes una parte, pero no mandas', 'No decides las casas de ahí. Sí cobras tu parte de la renta.'],
  ['Hay que pagar una casa', 'Cada socio paga según su parte. Lo que nadie ha comprado lo paga quien manda.'],
  ['A un socio le queda poco dinero', `Si pagar lo deja con menos de ${COLCHON} % del dinero inicial, no paga. Lo suyo lo pone quien manda.`],
  ['Quien manda quiere construir mucho', 'Con socios, cada propiedad sube solo un nivel por tiro.'],
  ['Se vende una casa', 'El dinero se reparte según las partes.'],
  ['Cambia quien manda', 'Las casas se quedan y siguen cobrando. Ahora decide quien manda.'],
  ['Vendes tu parte de una del color', 'Tus casas se quedan. Ya no puedes poner más hasta que vuelvas a tener una parte.'],
  ['Una del color está hipotecada', 'Nadie pone casas en ese color hasta quitar la hipoteca.'],
  ['Un socio cae en bancarrota', 'Su parte regresa al banco y cualquiera la puede comprar. Las casas se quedan.'],
];
export const casosObra = () => `<table class="iz"><thead><tr><th>Qué pasó</th><th>Qué se puede hacer</th></tr></thead><tbody>${CASOS.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table>`;
