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
// Sin dados rojos nadie regresa, así que en vez de avanzar o regresar se apuesta a que sale mucho o poco.
export const APUESTAS_B = [['alto', 'De 8 para arriba', 'salida', 2.3, 'Sus dos dados suman 8 o más.'], ['bajo', 'De 6 para abajo', 'zapato', 2.3, 'Sus dos dados suman 6 o menos.'], ...APUESTAS.slice(2)], apuestasDe = (rojos) => (rojos === 0 ? APUESTAS_B : APUESTAS);
// [valor, nombre, explicación]
export const DADOS_ROJOS = [[1, 'Sí, pueden salir negativos', 'Cada dado puede salir blanco o rojo. El blanco avanza y el rojo regresa.'], [0, 'No, siempre avanzas', 'Los dos dados salen blancos. Nadie regresa por los dados.']];
export const atina = (k, [x, y]) => ({ alto: Math.abs(x) + Math.abs(y) > 7, bajo: Math.abs(x) + Math.abs(y) < 7, avanza: x + y > 0, regresa: x + y < 0, dobles: Math.abs(x) === Math.abs(y), seis: Math.abs(x) === 6 || Math.abs(y) === 6 }[k]);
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
