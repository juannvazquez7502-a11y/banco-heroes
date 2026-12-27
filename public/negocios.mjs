// Empresas, tarjeta de crédito, ahorro, tanda y barrios: lo que comparten el banco y el celular.
export const MES = 4; // un mes son 4 tiros por cada jugador
import { AHORRO } from './economia.mjs';
export const GRUPOS = [
  ['emp', 'Empresas', 'Abres tu empresa, vendes partes y compras partes de otras.', 'banco'],
  ['cre', 'Tarjeta de crédito', 'Compras hoy y pagas después.', 'billetes'],
  ['aho', 'Tanda y Guardadito', 'Ahorras tú solo o entre todos.', 'billetes'],
  ['bar', 'Barrios de moda', 'El precio de cada color sube y baja.', 'casa'],
];
// --- Empresas
// [clave, nombre, qué hace que gane, lo fijo del mes, lo que da cada cosa, qué cuenta]. En % de lo que se le metió al abrirla.
export const GIROS = {
  tec: ['Tecnología', 'Gana lo mismo cada mes.', 8, 0, ''],
  luc: ['Lucha libre', 'Unos meses gana mucho y otros casi nada. Sale al azar.', 1, 14, 'azar'],
  com: ['Comida', 'Gana más cuando los jugadores cobran Salida.', 2, 17, 'sal'],
  tra: ['Transporte', 'Gana más cuando a los jugadores les salen dobles.', 2, 9, 'dob'],
  tie: ['Tiendas', 'Gana más cuando los jugadores compran algo.', 2, 7, 'com'],
  con: ['Construcción', 'Gana más cuando los jugadores ponen casas.', 6, 12, 'cas'],
};
export const MARCAS = {
  telcel: ['Telcel', 'tec'], steren: ['Steren', 'tec'], aaa: ['AAA', 'luc'], cmll: ['CMLL', 'luc'], bimbo: ['Bimbo', 'com'], costena: ['La Costeña', 'com'],
  aeromexico: ['Aeroméxico', 'tra'], ado: ['ADO', 'tra'], oxxo: ['OXXO', 'tie'], elektra: ['Elektra', 'tie'], cemex: ['Cemex', 'con'], interceramic: ['Interceramic', 'con'],
};
export const CAPITAL = [10, 20, 30]; // % del dinero inicial que se le puede meter al abrirla
export const GASTO = 3, SUSTO = 10, TOPEMES = 20; // gastos del mes; cuánto pega un mes muy bueno o muy malo; lo más que gana en un mes. En % del capital
export const CASABOLSA = 2; // % que cobra el banco cuando le vendes partes
export const REGALIA = 20; // de las rentas de quien manda, este % se reparte entre los socios según sus partes
export const MULT = [100, 125, 150, 200]; // cuánto se ofrece por las partes de alguien
export const TROZOS = [5, 10, 25, 50];
export const REVISAR = 15; // en la escala de 1,500
// Lo que hace un héroe contratado. [cómo ayuda, texto]. Montos en la escala de 1,500; {} es dinero.
export const SUELDO = 60, CONTRATO = 5; // cuesta 60 y se queda 5 meses
export const AYUDAS = {
  fija: 'Cada mes le da {17} a la empresa.', suerte: 'Cada mes se tira un dado. La empresa gana {5} por cada punto.',
  dobles: 'Cada vez que a alguien le salen dobles, la empresa gana dinero.', barato: 'Cada mes le da {10} a la empresa. También baja 20 % el precio de las propiedades que compre la empresa.',
};
export const HACE = { panther: 'fija', widow: 'fija', maleta: 'fija', pasaporte: 'fija', wanda: 'suerte', boleto: 'suerte', starlord: 'suerte', camara: 'suerte', spider: 'dobles', jean: 'dobles', coche: 'dobles', avion: 'dobles', brujula: 'dobles', iron: 'barato', wolverine: 'barato', dedal: 'barato' };
// --- Tarjeta
export const BURO = 50, PUNTUAL = 10, TARDE = 15, RECARGO = 10; // calificación con la que empiezan; lo que sube y baja; % que crece lo atrasado
export const PLAZO = [1, 3, 6]; // de contado al otro mes, o en pagos
export const PLASTICOS = [['verde', 'Básico', 0, 1], ['oro', 'Dorado', 70, 2], ['negra', 'Negro', 90, 3]]; // [clave, nombre, desde qué calificación, % que regresa]
// Los bancos de cada nivel. Los del mismo nivel dan exactamente lo mismo: así la suerte no le da ventaja a nadie.
export const BANCOS = { azteca: ['Banco Azteca', 'verde'], coppel: ['Coppel', 'verde'], stori: ['Stori', 'verde'], nu: ['Nu', 'oro'], plata: ['Plata', 'oro'], volaris: ['Volaris', 'oro'], bbva: ['BBVA', 'negra'], santander: ['Santander', 'negra'], amex: ['American Express', 'negra'] };
export const bancosDe = (n) => Object.keys(BANCOS).filter((k) => BANCOS[k][1] === n);
export const caraB = (k, c = '') => `<span class="bk5 bk-${k} ${c}" aria-hidden="true"></span>`;
export const plasticoDe = (s) => PLASTICOS.findLast((x) => s >= x[2]);
export const limite = (inicio, s) => Math.round((inicio * (5 + s / 2)) / 100);
export const AGUANTA = 2; // meses atrasados antes de que llegue el cobrador
// --- Guardadito y tanda
export const GUARDA = { 3: 12, 6: 28 }, TOPEGUARDA = 50; // meses: % de ganancia; lo más que cabe, en % del dinero inicial
export const CUOTAS = [3, 5, 8]; // lo que pone cada quien, en % del dinero inicial
// --- Barrios
export const BARRIO = { piso: 0.6, techo: 1.7, paso: 0.03, moda: 0.015, brinco: 0.15, cada: 3 };
export const ARREGLO = { sube: 0.08, cuesta: 5, veces: 3 }; // sube 8 % y cuesta 5 % del precio de cada propiedad
export const ALBANCO = 85; // % del precio de hoy que da el banco por una propiedad
export const deHoy = (price, x) => { if (!x || x === 1) return price; const v = price * x, d = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 2); return Math.round(v / d) * d; };
// Las reglas, en palabras sencillas. m() escribe una cantidad de la escala de 1,500 en el dinero de quien lee.
export const REGLAS5 = (m) => [
  ['El mes', [`Un mes termina cuando la mesa hace ${MES} tiros por cada jugador. Al terminar el mes se cobra y se paga todo lo de Negocios.`, 'Está en Dinero, en la parte de Negocios. Cada quien usa solo lo que quiere.', 'En Cuenta ves cuánto tienes, cuánto debes y cuándo te toca pagar.', 'Quien crea la mesa puede apagar los grupos que no quieran usar.']],
  ['Empresas', ['Puedes abrir una empresa. Escoges cuál es, le pones nombre y le metes dinero.', ...Object.values(GIROS).map(([n, t]) => `<b>${n}.</b> ${t}`), 'Cada mes la empresa también tiene gastos. A veces le va muy bien o muy mal, al azar.', 'Los demás pueden comprar partes. El precio cambia cada 10 segundos.', 'Quien tiene más de la mitad de las partes manda en la empresa, aunque no la haya abierto.', 'Quien manda decide si la ganancia se reparte entre los socios o se queda en la empresa.', `Cuando quien manda cobra una renta suya, los socios reciben ${REGALIA} % de esa renta. Quien tiene más partes recibe más.`, 'La empresa compra propiedades con su propio dinero. La renta es de los socios, según sus partes.', `La empresa puede contratar a un héroe que nadie usa. Le paga ${m(SUELDO)} y trabaja ${CONTRATO} meses.`, 'Dos empresas se pueden juntar si quienes mandan están de acuerdo.', `Por ${m(REVISAR)} puedes ver el dinero de la empresa de otro hasta que termine el mes.`, 'Si la empresa se queda sin dinero, quiebra. Se subastan sus propiedades. Primero paga lo que debe y lo que sobra es para los socios.']],
  ['Tarjeta de crédito', ['Sirve para comprar propiedades y casas. Hoy no sale dinero de tu cuenta.', 'Lo que compras este mes lo pagas durante el siguiente.', 'También puedes pagar en 3 o 6 meses. Son pagos iguales, uno cada mes. No te cuesta más.', `Si no pagas a tiempo, lo que te faltó pagar crece ${RECARGO} % cada mes. Tu tarjeta no sirve hasta que pagues.`, `Tu buró de crédito son puntos por pagar a tiempo. Va de 0 a 100. Todos empiezan en ${BURO}. Pagar a tiempo sube ${PUNTUAL} puntos. Atrasarte baja ${TARDE}. Con más puntos te prestan más.`, 'La app te da una tarjeta al azar, según tu nivel. Si cambias de nivel, te toca otra.', ...PLASTICOS.map(([k, n, d, x]) => `<b>Nivel ${n}.</b> ${d ? `Se gana con ${d} puntos. ` : 'Es el primero. '}Puede tocarte ${bancosDe(k).map((b) => BANCOS[b][0]).join(', ').replace(/, ([^,]*)$/, ' o $1')}. Te regresa ${x} % de lo que gastas con ella.`), `Si te atrasas ${AGUANTA} meses, viene el cobrador. Se lleva el dinero o pone en subasta una propiedad tuya.`]],
  ['Guardadito', ['Es tu ahorro en Banco Azteca. Hay dos formas de guardar.', `<b>Sin plazo.</b> Crece ${AHORRO} % cada vez que cobras Salida. Lo sacas cuando quieras. Cabe lo mismo que el dinero con el que empezaste.`, `<b>Por meses.</b> No lo puedes gastar. A los 3 meses regresa con ${GUARDA[3]} % más. A los 6 meses, con ${GUARDA[6]} % más.`, 'Si lo sacas antes, regresa lo mismo que guardaste, sin ganancia.']],
  ['La tanda', ['Todos los que entran ponen lo mismo cada mes. Cada mes se lo lleva todo una persona.', 'El orden sale al azar. Puedes vender tu lugar.', 'Si no te alcanza para poner tu parte, el banco la pone por ti. Después te cobra un poco más. También pierdes puntos de tu buró.']],
  ['Barrios de moda', ['El precio de cada color sube y baja solo. Las rentas no cambian.', `Puedes venderle al banco una propiedad sin casas por ${ALBANCO} % de lo que cuesta hoy.`, 'Si la compraste más barata, en una subasta o con descuento, el banco también te da menos.', `Los dueños de un color pueden arreglarlo entre todos. Cada quien pone según lo que tiene ahí. Todo el color sube ${Math.round(ARREGLO.sube * 100)} % para siempre. Se puede ${ARREGLO.veces} veces. Si un dueño no quiere, no se hace.`]],
];