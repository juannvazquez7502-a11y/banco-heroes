// Préstamos, apuestas, votación y medallas: lo que usan igual el banco y el celular.
export const INTERES = [0, 10, 20, 30, 50], PLAZOS = [3, 5, 10];
// Porcentajes del dinero con el que empezó cada quien.
export const MONTOS = [1, 3, 5], CONVENCE = [1, 3, 5], GIRO = 4;
// [clave, nombre, icono, cuánto paga por cada 1 apostado, qué tiene que pasar]. Pagan un poquito menos de lo justo: así apostar no fabrica dinero.
export const APUESTAS = [
  ['avanza', 'Avanza', 'salida', 1.3, 'La suma de sus dados sale para adelante, aunque esté en la cárcel.'],
  ['regresa', 'Regresa', 'zapato', 4.3, 'La suma de sus dados sale para atrás, aunque esté en la cárcel.'],
  ['dobles', 'Dobles', 'dados', 5.7, 'Le salen dos números iguales.'],
  ['seis', 'Un 6', 'suerte', 3.1, 'Le sale por lo menos un 6.'],
];
export const atina = (k, [x, y]) => ({ avanza: x + y > 0, regresa: x + y < 0, dobles: Math.abs(x) === Math.abs(y), seis: Math.abs(x) === 6 || Math.abs(y) === 6 }[k]);
// [clave, nombre, icono, por qué se gana]. Todas salen de lo que pasó en la partida.
export const MEDALLAS = [
  ['cobro', 'Quien más cobró', 'cobrar', 'en rentas'],
  ['sal', 'La peor suerte', 'crisis', 'perdidos en rentas, multas y eventos'],
  ['trato', 'El mejor trato', 'trato', 'de ganancia'],
  ['vueltas', 'Quien más viajó', 'globo', 'vueltas'],
  ['apuesta', 'El mejor ojo', 'ojo', 'ganados en apuestas'],
  ['emp', 'La mejor empresa', 'banco', 'vale su empresa'],
  ['pun', 'Quien pagó más puntual', 'reloj', 'pagos a tiempo'],
  ['deu', 'Quien debió más', 'billetes', 'llegó a deber'],
];
