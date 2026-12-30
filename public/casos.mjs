// Qué pasa con las casas cuando una propiedad tiene varios dueños. Lo leen las reglas y el manual.
import { CON_PARTE, COLCHON } from './equilibrio.mjs';
// Las tres maneras de poner casas. Se escoge al crear la mesa.
export const MODOS = [
  ['libre', 'En cualquier momento', `No tienes que estar en la propiedad ni tener todo el color. Así pones hasta ${CON_PARTE} casas. Para más casas y el hotel, completa el color.`],
  ['caer', 'Solo cuando caigo ahí', `Tu ficha tiene que estar en esa propiedad. Sin todo el color pones hasta ${CON_PARTE} casas. Para más casas y el hotel, completa el color.`],
  ['color', 'Solo si tengo el color', 'No tienes que estar en la propiedad, pero sí tener una parte de todas las de ese color.'],
];
const CASOS = [
  ['Mandas en todas las del color', 'Puedes poner casas y hotel, aunque tengas socios.'],
  ['Mandas en unas y tienes una parte de las demás', `Tú solo puedes poner hasta ${CON_PARTE} casas, y nada más en las que mandas. Si en tu juego solo se puede poner una mejora, puedes ponerla. Para poner más, propónselo a tus socios.`],
  ['Quieres más casas o un hotel y hay socios', 'Cualquiera que tenga una parte lo puede proponer. Todas las de ese color deben tener dueño y ninguna puede estar hipotecada. Escoges la propiedad, y una casa más o de una vez el hotel.'],
  ['Alguien propone construir', 'A cada socio le sale cuánto le toca pagar. Se cobra según la parte de cada quien. Lo que nadie ha comprado lo paga quien propuso. Quien tiene otra del color también debe aceptar, pero no paga.'],
  ['Una empresa tiene propiedades de ese color', 'Los socios de la empresa también tienen que aceptar. Lo que le toca a la empresa sale de su caja.'],
  ['Todos los socios aceptan', 'La app cobra y construye en esa propiedad. Desde ahí todos cobran más renta según su parte.'],
  ['Un socio no quiere', 'No se construye y nadie paga. Se puede volver a proponer después.'],
  ['No tienes nada de una del color', `Depende de la regla que escogieron. Si no se pide el color, pones hasta ${CON_PARTE} casas. Si se pide, primero compra aunque sea una parte.`],
  ['Tienes una parte, pero no mandas', 'No puedes construir sin permiso, pero sí proponerlo. También cobras tu parte de la renta.'],
  ['Hay que pagar una casa', 'Cada socio paga según su parte. Lo que nadie ha comprado lo paga quien manda.'],
  ['A un socio le queda poco dinero', `Si pagar lo deja con menos de ${COLCHON} % del dinero inicial, no paga. Lo suyo lo pone quien manda.`],
  ['Quien manda construye sin preguntar', 'Con socios, en cada propiedad solo pone una casa más, o el hotel, por tiro. Si todos aceptan una propuesta, puede subir más de una vez.'],
  ['Se vende una casa', 'El dinero se reparte según las partes.'],
  ['Cambia quien manda', 'Las casas se quedan y siguen cobrando. Ahora decide quien manda.'],
  ['Vendes tu parte de una del color', 'Tus casas se quedan. Para poner más, es como si nunca hubieras tenido esa parte.'],
  ['Una del color está hipotecada', 'Nadie pone casas en ese color hasta quitar la hipoteca. Si la regla de la mesa no pide el color, solo cuentan las hipotecadas donde tú mandas.'],
  ['Un socio cae en bancarrota', 'Su parte regresa al banco y cualquiera la puede comprar. Las casas se quedan.'],
];
export const casosObra = () => `<p><b>Cómo se ponen las casas.</b> Se escoge antes de crear la mesa. El administrador lo puede cambiar en Mesa, Administrar.</p><ul>${MODOS.map(([, n, x]) => `<li><b>${n}.</b> ${x}</li>`).join('')}</ul><table class="iz"><thead><tr><th>Qué pasó</th><th>Qué se puede hacer</th></tr></thead><tbody>${CASOS.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table>`;
