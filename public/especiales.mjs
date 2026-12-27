// Cartas, habilidades y objetos de cada edición. Los textos son resúmenes propios, no los impresos.
// Carta: [título, texto, tipo, valor, valor2], con montos en la moneda de esa caja.
// Tipos: m banco (+ cobra, - paga), e con cada rival, p % de tu dinero, h se guarda ('libre' = salir de la cárcel), j a la cárcel,
// v avanza a la casilla, n mueve casillas, q avanza al siguiente transporte ('f') o servicio ('s'), k paga por casa y por hotel, t solo texto,
// X efecto que pide escoger: [título, texto, 'X', qué pide, efecto, monto en escala de 1,500 o dato]. En v, j y e el valor2 es dinero extra del banco.
// ej: 1 = mazo de ejemplo, porque la lista real de esa caja no está publicada. de: total de cartas de la caja cuando solo se conoce una parte.
const libre = ['Salida de la cárcel', 'Guárdala para salir de la cárcel sin pagar.', 'h', 'libre'];
const detenido = ['Detenido', 'Ve a la cárcel sin cobrar Salida.', 'j'], aSalida = ['Directo a Salida', 'Avanza a Salida y cobra.', 'v', 0];
const NAR = '#f59a23', CEL = '#8cc8ee';
const fortuna = (f, ej) => ({ id: 'fortuna', n: 'Fortuna', c: NAR, cas: ['F'], ej, cartas: [
  ['Paseo al Muelle', 'Avanza hasta El Muelle.', 'v', 39], ['Vuelta completa', 'Avanza a Salida y cobra.', 'v', 0],
  ['Viaje a Illinois', 'Avanza a Avenida Illinois. Si pasas por Salida, cobra.', 'v', 24], ['Rumbo a San Carlos', 'Avanza a Plaza San Carlos. Si pasas por Salida, cobra.', 'v', 11],
  ['Próxima estación', 'Avanza al siguiente ferrocarril. Si tiene dueño, paga renta doble.', 'q', 'f'], ['Transbordo', 'Avanza al siguiente ferrocarril. Si tiene dueño, paga renta doble.', 'q', 'f'],
  ['Corte de servicio', 'Avanza al siguiente servicio. Si tiene dueño, paga 10 veces los dados.', 'q', 's'], ['Dividendos', 'El banco te da parte de lo que ganó.', 'm', 50 * f],
  libre, ['Pasos atrás', 'Retrocede 3 casillas.', 'n', -3], detenido,
  ['Reparaciones generales', 'Paga por cada casa y cada hotel que tengas.', 'k', 25 * f, 100 * f], ['Exceso de velocidad', 'Paga la multa.', 'm', -15 * f], ['Primer tren', 'Avanza al Ferrocarril Reading. Si pasas por Salida, cobra.', 'v', 5],
  ['Nuevo presidente', 'Ahora tú mandas en la empresa: paga a cada rival.', 'e', -50 * f], ['Te pagan un préstamo', 'Te regresan un dinero que prestaste.', 'm', 150 * f],
] });
const arca = (f, ej) => ({ id: 'arca', n: 'Arca Comunal', c: CEL, cas: ['A'], ej, cartas: [
  aSalida, ['Error del banco', 'El error salió a tu favor.', 'm', 200 * f], ['Consulta médica', 'Paga al doctor.', 'm', -50 * f], ['Venta de acciones', 'Vendiste a buen precio.', 'm', 50 * f],
  libre, detenido, ['Ahorro vacacional', 'Tu fondo ya venció.', 'm', 100 * f], ['Devolución de impuestos', 'Te devuelven una parte.', 'm', 20 * f],
  ['Es tu cumpleaños', 'Cada rival te da un regalo.', 'e', 10 * f], ['Seguro de vida', 'Cobras tu póliza.', 'm', 100 * f], ['Cuenta del hospital', 'Paga tu tratamiento.', 'm', -100 * f], ['Colegiatura', 'Paga la escuela.', 'm', -50 * f],
  ['Consultoría', 'Cobras por tus consejos.', 'm', 25 * f], ['Arreglo de calles', 'Paga por cada casa y cada hotel que tengas.', 'k', 40 * f, 115 * f], ['Concurso de belleza', 'Quedaste en segundo lugar.', 'm', 10 * f], ['Herencia', 'Recibes una herencia.', 'm', 100 * f],
] });
// Junior: casillas gratis por color. i = una propiedad fija.
const gratis = (n, ...c) => ['Casilla gratis: ' + n, 'Avanza a una casilla de ese color. Si está libre es tuya gratis; si no, pagas la renta.', 'X', 'gratis', 'gratis', { c }];
const va = (n, i) => ['Paseo: ' + n, 'Avanza ahí. Si está libre es tuya gratis; si no, pagas la renta.', 'X', 'gratis', 'gratis', { i }];
const ficha = (n) => ['Carta para ' + n, 'Dásela a quien juega con esa ficha: en su turno compra la casilla libre que quiera.', 't'];
const junior = (e) => ({ id: 'suerte', n: 'Suerte', c: NAR, cas: ['F'], de: e ? 20 : undefined, cartas: [
  ...(e ? [] : [gratis('café o amarilla', 0, 5)]), gratis('celeste o roja', 1, 4), gratis('rosa o azul', 2, 7), gratis('naranja o verde', 3, 6), ...(e ? [gratis('café o amarilla', 0, 5)] : [gratis('naranja', 3)]), gratis('celeste', 1), gratis('roja', 4),
  e ? va('Go-karts', 6) : va('Parque de patinetas', 6), ...(e ? [] : [va('El Muelle', 15)]), ['Hiciste la tarea', 'El banco te da 2.', 'm', 2], e ? ['Es tu cumpleaños', 'El banco te da 2.', 'm', 2] : ['Es tu cumpleaños', 'Cada rival te da 1.', 'e', 1], ['Demasiados dulces', 'Paga 2 al banco.', 'm', -2],
  aSalida, ['Avanza 1 u otra carta', 'Escoge: avanza 1 casilla o toma otra carta.', 'X', 'pasos', 'pasos', 1], ...(e ? [] : [['Hasta 5 casillas', 'Avanza de 1 a 5 casillas, tú decides.', 'X', 'pasos', 'pasos', 5]]), libre,
  ficha('la gatita'), ficha('el perrito'), ficha('el coche'), ficha('el barco'),
] });
const viaje = ['Viaje libre', 'Ve a la propiedad que quieras para comprarla o visitarla.', 'X', 'casilla', 'viaje'];
const cambio = ['Intercambio', 'Cambia una propiedad tuya por una de un rival.', 'X', 'trueque', 'trueque'], bono = ['Bono compartido', 'Escoge a un rival: los dos cobran 200.', 'X', 'rival', 'bono', 200];
// x = [qué cambia, 1 si la propiedad tiene que ser tuya]
const nv = (n, d, k, mio) => [n, d, 'X', 'nivel', 'nivel', [k, mio]];
const minima = nv('Renta mínima', 'Escoge cualquier propiedad con dueño: baja al nivel 1.', 'min', 0), vecinas = nv('Sube la tuya', 'Una propiedad tuya sube 1 nivel y sus dos vecinas bajan 1.', 'v', 1), sube = nv('Sube tu color', 'Escoge una propiedad tuya: todo su color sube 1 nivel.', 'c+', 1);

const MAIL = [
  ['Completa tu color', 'Toma la propiedad que completa un color tuyo. Al dueño le pagas su renta; al banco, su precio menos 1,000.', 'X', 'bloque', 'bloque', 1000], ['Renta doble', 'La próxima renta que cobres vale el doble.', 'X', '', 'alza'],
  ['Concurso de maletas', 'Un rival te paga 10,000. Pierdes tu siguiente turno.', 'X', 'rival', 'quita', 100], ['Fila del museo', 'Repones tu entrada.', 'm', -1000], ['Clase de baile', 'Te caíste: paga al doctor.', 'm', -5000], ['Devolución de compra', 'Regresas tu última compra al banco y recibes la mitad.', 'X', '', 'devuelve'],
  ['El autobús se fue', 'Te compensan.', 'm', 5000], ['Ganga del mercado', 'Tu compra no pasó la revisión.', 'm', -2000], ['Foto grupal', 'Pagas la foto de cada rival.', 'e', -1000], ['Conexión perdida', 'Te compensan.', 'm', 5000], ['Diario de viaje', 'Ganas un premio.', 'm', 20000],
  ['Multa colectiva', 'Todos pagan 5,000 al banco.', 'X', '', 'todos', -50], ['Reservación con sol', 'El hotel te regresa dinero por el mal clima.', 'm', 5000], ['Te esperan en Alemania', 'Avanza a Alemania y paga 2,000 de trámite.', 'v', 39, -2000], ['Error de la agencia', 'La agencia te compensa.', 'm', 5000], ['Renovar instalaciones', 'Paga por cada casa y cada hotel que tengas.', 'k', 1000, 5000],
];
const MENSAJE = [
  ['Pase diplomático', 'Guárdalo para salir de la cárcel sin pagar.', 'h', 'libre'], ['Problema con tu pasaporte', 'Vas a la cárcel y pagas 10,000.', 'j', 0, -10000], ['Accidente en la alberca', 'Paga la limpieza.', 'm', -5000], ['Conexión exprés', 'Avanza a Salida y cobra.', 'v', 0], ['Reclamo de equipaje', 'Cobras tu reclamo.', 'm', 2000],
  ['Mala cena', 'El restaurante te regresa el dinero.', 'm', 10000], ['Concurso de postales', 'Ganas un premio.', 'm', 5000], ['Escala en Australia', 'Avanza a Australia y pierde dos turnos.', 'v', 20], ['Vaquita', 'Cada rival te da 1,000.', 'e', 1000], ['Pasa la autopista', 'Tu propiedad más cara regresa al banco y se subasta.', 'X', '', 'autopista'],
  ['Visa vencida', 'Vas a la cárcel y pagas 1,000.', 'j', 0, -1000], ['Vuelo de último minuto', 'Compras la siguiente aerolínea libre, 5,000 más cara.', 'X', '', 'aero', 5000], ['Maleta recuperada', 'Cobras por la demora.', 'm', 5000], ['Recuerdo gigante', 'Pagas equipaje extra.', 'm', -5000], ['Corrección de papeles', 'Pagas un trámite urgente.', 'm', -15000], ['Antojo de tacos', 'Avanza a México.', 'v', 14],
];
export const MAZOS = {
  'm-clasico': [fortuna(1), arca(1)], 'm-banco15': [fortuna(1e4, 1), arca(1e4, 1)],
  'm-mundo': [{ id: 'fortuna', n: 'Fortuna', c: NAR, cas: ['F'], de: 16, cartas: [
    ['Transporte más cercano', 'Avanza al siguiente transporte. Si tiene dueño, paga renta doble.', 'q', 'f'], ['Limpieza de la gran rueda', 'Pagas la limpieza en Londres.', 'm', -150000], ['Renovación de lujo', 'Paga por cada casa y cada hotel que tengas.', 'k', 250000, 1000000], aSalida,
    ['Ve a Londres', 'Si pasas por Salida, cobra.', 'v', 24], ['Hasta Montreal', 'Avanza a Montreal.', 'v', 39], ['Ronda de pagos', 'Paga a cada rival.', 'e', -500000], libre, detenido,
  ] }, { id: 'arca', n: 'Arca Comunal', c: CEL, cas: ['A'], de: 16, cartas: [
    ['Tu agencia de viajes triunfa', 'Cobras tus ganancias.', 'm', 2000000], aSalida, libre, detenido, ['Festival en Dublín', 'Pagas la organización.', 'm', -1000000], ['Casa de moda en París', 'Cobras tus ganancias.', 'm', 250000], ['Mercado de Múnich', 'Gastaste de más.', 'm', -500000], ['Salto en Queenstown', 'Cada rival te paga por atreverte.', 'e', 100000],
  ] }],
  'm-hoy15': [{ id: 'fortuna', n: 'Fortuna', c: NAR, cas: ['F'], de: 16, cartas: [
    ['Nuevo avalúo', 'Paga por cada casa y cada hotel que tengas.', 'k', 250000, 1000000], ['Ronda de pagos', 'Paga a cada rival.', 'e', -500000], aSalida, ['Parque olímpico', 'Avanza a Centennial Olympic Park.', 'v', 11], ['A Disney World', 'Avanza a Disney World.', 'v', 24], ['A Times Square', 'Avanza a Times Square.', 'v', 39],
    ["A O'Hare", "Avanza al Aeropuerto O'Hare.", 'v', 5], ['Aeropuerto más cercano', 'Avanza ahí. Si tiene dueño, paga renta doble.', 'q', 'f'], ['Servicio más cercano', 'Avanza ahí. Si tiene dueño, paga 10 veces los dados.', 'q', 's'], ['Pasos atrás', 'Retrocede 3 casillas.', 'n', -3],
  ] }, { id: 'arca', n: 'Arca Comunal', c: CEL, cas: ['A'], cartas: [
    ['Tu libro sale en la tele', 'Cobras regalías.', 'm', 1000000], ['Segundo lugar en un reality', 'Cobras el premio.', 'm', 100000], ['Noche de casino', 'Ganaste.', 'm', 1000000], ['Vendes tus abonos', 'Cobras la venta.', 'm', 200000], ['Jardines nuevos', 'Paga por cada casa y cada hotel que tengas.', 'k', 400000, 1150000], ['Quieres ser alcalde', 'Cada rival apoya tu campaña.', 'e', 500000],
    ['Impuestos atrasados', 'Paga las multas.', 'm', -1500000], ['Fideicomiso', 'Ya puedes cobrarlo.', 'm', 450000], ['Baile con famosos', 'Paga las clases.', 'm', -500000], ['Virus en la red', 'Paga la reparación.', 'm', -1000000], ['Día inaugural', 'Cobras por organizarlo.', 'm', 250000], ['Contrato en Hollywood', 'Varias películas, un solo cheque.', 'm', 2000000], aSalida, ['Indulto', 'Guárdalo para salir de la cárcel sin pagar.', 'h', 'libre'], ['Información privilegiada', 'Ve a la cárcel sin cobrar Salida.', 'j'], ['Ganas la lotería', 'Cobras el premio.', 'm', 1000000],
  ] }],
  'm-ultimate': [{ id: 'evento', n: 'Evento', c: NAR, cas: ['F'], cartas: [
    bono, bono, viaje, viaje, viaje, cambio, cambio, sube, sube, sube, vecinas, vecinas, minima, minima, minima, nv('Renta máxima', 'Una propiedad tuya sube al nivel 5.', 'max', 1), ['Cuota por propiedad', 'Paga 50 por cada propiedad que tengas aquí.', 'X', '', 'porprop', 50], ['Todos a Parada Libre', 'Todos van a Parada Libre sin cobrar Salida.', 'X', '', 'libres'],
    ['Rival a la cárcel', 'Escoge quién va a la cárcel.', 'X', 'rival', 'carcel'], nv('Baja tu color', 'Escoge una propiedad tuya: todo su color baja 1 nivel.', 'c-', 1), nv('Baja un lado', 'Escoge una propiedad tuya: todo ese lado del tablero baja 1 nivel.', 'l-', 1), ['Dos rentas mínimas', 'Tus próximas dos rentas se pagan al nivel 1.', 'X', '', 'baja', 2], nv('Sube un lado', 'Escoge cualquier propiedad con dueño: todo ese lado sube 1 nivel.', 'l+', 0),
  ] }],
  'm-millonario': [{ id: 'vida', n: 'Estilo de vida millonario', c: CEL, cas: ['A'], de: 14, cartas: [['Dinero en el paraíso', 'Cobras 10,000. Con peón de 3 estrellas son 25,000 y con 5 son 50,000.', 'm', 10000, 0, [10000, 25000, 50000]], ['Millonario del año', 'Cobras 50,000. Con peón de 3 estrellas son 100,000 y con 5 son 200,000.', 'm', 50000, 0, [50000, 100000, 200000]], libre] },
    { id: 'fortuna', n: 'Fortuna', c: NAR, prop: 1, de: 22, cartas: [
      ['Te sientes generoso', 'Dale 50,000 a un rival.', 'X', 'rival', 'dale', 200], ['Demanda', 'Un rival te paga 50,000.', 'X', 'rival', 'quita', 200], ['Viajecito', 'Avanza a la siguiente propiedad sin dueño.', 'X', '', 'allana'], ['Mal historial', 'La propiedad donde caíste sale a subasta. Tú también puedes ofrecer.', 't'], ['¡Di que no!', 'Guárdala. Anula un cobro o un robo en tu contra: enséñala en la mesa.', 'h', ''],
      ['Negocio furtivo', 'Quítale una propiedad a un rival.', 'X', 'suya', 'roba'], ['Trato forzoso', 'Cambia una propiedad tuya por una de un rival.', 'X', 'trueque', 'trueque'], ['Casa gratis', 'Construyes una casa sin pagar.', 'X', '', 'obra', 1], ['Paseo en limusina', 'Avanza a Salida y cobra.', 'v', 0],
    ] }],
  'm-empire': [{ id: 'suerte', n: 'Suerte', c: NAR, cas: ['F'], de: 14, cartas: [['Información privilegiada', 'Paga la multa.', 'm', -200000], ['Nuevo sitio web', 'Cobras las visitas.', 'm', 300000], ['Ventas por las nubes', 'Cobras las ganancias.', 'm', 300000], ['Aniversario del imperio', 'Cada rival te da un regalo.', 'e', 50000], ['Noche de casino', 'Reta a un rival. El número mayor gana 200,000.', 'X', 'rival', 'casino', 300], ['Buena publicidad', 'Cobras la campaña.', 'm', 100000], libre] }],
  'm-junior': [junior(0)], 'm-juniorb': [junior(1)],
  't-fm150': [{ id: 'mensaje', n: 'FAX', c: '#ffdf2b', cas: ['F'], ej: 1, cartas: MENSAJE }, { id: 'mail', n: 'E-MAIL', c: CEL, cas: ['A'], ej: 1, cartas: MAIL }],
  't-mex': [{ id: 'llamada', n: 'Llamada', c: '#ffdf2b', cas: ['F'], cartas: [
    ['Marcha en la capital', 'Avanza al Distrito Federal y pierde un turno.', 'v', 20], ['Limpia en Catemaco', 'Te quedas sin dinero y cada rival te coopera con 1,000.', 'X', '', 'limpia0', 10], ['Declaración de impuestos', 'Cobras la renta de tu propiedad más cara.', 'X', '', 'alquiler'], ['Visita a Chichén Itzá', 'Avanza a Yucatán y paga 7,000 de entrada.', 'v', 17, -7000],
    ['Clavado en la Quebrada', 'Escoge: paga 10,000 de hospital o pierde tres turnos.', 'X', 'opcion', 'opcion', 100], ['Se descompuso el camión', 'Avanza a Salida, cobra doble y pierde un turno.', 'v', 0, 'sal'], ['Mandril en Chapultepec', 'Asustó a los turistas: paga.', 'm', -2000],
  ] }, { id: 'carta', n: 'Carta', c: CEL, cas: ['A'], cartas: [
    ['Expropiación', 'Toma la propiedad que completa un color tuyo. Al dueño le pagas su renta. Al banco le pagas el precio menos 1,000.', 'X', 'bloque', 'bloque', 1000], ['Se perdió el burro cebra', 'Avanza a Baja California. Su dueño te da 2,500, o el banco si no tiene.', 'v', 1, 2500, 'd'], ['Carta libre', 'Guárdala para salir de la cárcel sin pagar.', 'h', 'libre'], ['Cámara en el Sumidero', 'Se la comió un cocodrilo.', 'm', -2000],
    ['Presidente legítimo', 'Te quitan 1,000 y vas a la cárcel.', 'j', 0, -1000], ['Momia de Guanajuato', 'La donaste al museo.', 'm', 5000], ['Volador de Papantla', 'Cobras 3,000 del banco y 1,000 de cada rival.', 'e', 1000, 3000], ['Discos piratas', 'Los compraste en el Metro: paga la multa.', 'm', -1500],
  ] }],
  // Junta las pocas cartas conocidas de dos cajas de Montecarlo; las antiguas iban en miles.
  't-monte': [{ id: 'sms', n: 'SMS', c: '#ffdf2b', cas: ['F'], ej: 1, cartas: [['Promoción turística', 'Cobras por tu apoyo.', 'm', 50], ['Salida de Groenlandia', 'Guárdala para salir sin pagar.', 'h', 'libre'], ['El Estado te debe', 'Cobras.', 'm', 50], ['Vendes tus fotos', 'Cobras.', 'm', 50], ['Llevas pasaje', 'Cobras el viaje.', 'm', 100], ['Seguro de accidente', 'Cobras tu póliza.', 'm', 100]] },
    { id: 'email', n: 'E-mail', c: CEL, cas: ['A'], ej: 1, cartas: [['Impuestos', 'Paga por cada restaurante y cada hotel que tengas.', 'k', 15, 80], ['Querías ahorrar', 'Salió más caro.', 'm', -150], ['Muchas maletas', 'Paga equipaje extra.', 'm', -100], ['Mal estacionado', 'Paga la multa.', 'm', -25], ['Viento a favor', 'Avanza 3 casillas.', 'n', 3], ['A Groenlandia', 'Vas directo, sin cobrar Salida.', 'j'], ['Traslado a Inglaterra', 'Avanza a Inglaterra.', 'v', 16], ['Siguiente línea aérea', 'Avanza ahí. Si tiene dueño, paga renta doble.', 'q', 'f']] }],
};
// Lo que se juega con las piezas de la caja y no en la app.
// Cajas que se juegan con cartas de la caja: ahí el banco no sabe si traes la de salir gratis.
export const cartaDeCaja = (t) => !!t.mesa || (!MAZOS[t.ed] && !['m-super', 't-marvel', 't-marvel3'].includes(t.ed));

// Artefactos del Turista Marvel holográfico, según su número en el dado: [nombre, icono, qué hace, cuándo se usa].
export const ARTEFACTOS = {
  1: ['Portal', 'salida', 'Te saca de la Zona Negativa.', 'Guárdalo. Si caes en la Zona Negativa, ahí mismo te sale el botón.'],
  2: ['Lanza telaraña', 'telarana', 'Le quitas a un jugador su billete más grande.', 'Úsala cuando quieras. Es mejor cuando un rival tiene mucho dinero.'],
  3: ['Propulsor', 'guante', 'Si pierdes contra un villano, tu tiro vale 2 puntos más.', 'Úsalo cuando pierdas una pelea por 2 puntos o menos.'],
  4: ['Nave', 'globo', 'Tiras un dado y cobras 200 por cada punto. Luego sigues desde Inicio.', 'Úsala cuando quieras, con tu ficha en el tablero de Marvel.'],
  5: ['Mjölnir', 'martillo', 'Un héroe tuyo tiene Poder Recargado gratis hasta que alguien te quite el martillo.', 'Dáselo a un héroe tuyo del tablero de Marvel para cobrar más renta.'],
  6: ['Escudo', 'escudo', 'No pagas una renta.', 'Guárdalo. Cuando te cobren renta, ahí mismo te sale el botón.'],
};
export const FISICO = {
  'm-tramposos': 'Las trampas, los dados, las cartas y las esposas se usan en la mesa. Si la app cobrara la renta sola o avisara qué carta salió, nadie podría hacer trampa. Aquí solo compras, pagas y cobras: tú escribes cuánto, y el rival decide si te cree.',
  'm-empire': 'Las torres, los rótulos y las cartas Empire se usan en la mesa. La renta es lo que marque la torre del dueño: él la escribe al cobrar. En Salida escribes lo que marca la tuya.',
  'm-hoy': 'El pasaporte, los sellos y las cartas Here & Now se usan en la mesa. Gana quien llene primero su pasaporte.',
  'm-millonario': 'Cambia tu peón cuando la app te suba de estrellas.',
  't-marvel3': 'Los villanos de las cartas VS se pelean con los dados en la mesa. Lo que ganes o pierdas pásalo con el botón Banco: si pagas estando en VS, se junta en BANG. Si una carta pide la ayuda de un héroe que nadie ha comprado, pierdes la pelea.',
  't-marvel': 'Los villanos de las cartas POW se pelean con los dados en la mesa. Lo que ganes o pierdas pásalo con el botón Banco: si pagas estando en POW, se junta en BANG. La gema de la Realidad termina el juego cuando su dueño quiera: díganle al administrador.',
  't-fmele': 'El dado que habla dicta los premios y castigos. Pásalos con el botón Banco.',
  't-novelty': 'Las tarjetas de Followers, el pin y la Inmunidad se usan en la mesa. Si tu renta sube por tus Followers, cobra la diferencia con el botón Cobrar.',
  't-lol': 'Falta la lista de boutiques: el administrador corrige nombres y precios una sola vez. Las fichas sorpresa, los mensajes y el desfile se juegan en la mesa.', 't-dbz': 'Las esferas, los villanos y las batallas se juegan en la mesa. Pasa premios y castigos con el botón Banco.', 't-suerte': 'Las apuestas y competencias se juegan en la mesa. Pasa lo que ganes o pierdas con el botón Banco.',
};
// [nombre, texto, clave si se elige como tarjeta de recompensa]
export const OBJETOS = {
  'm-super': [['Trotamundos (auto)', 'Cobra M50 cada vez que saques un 6.', 'trota'], ['Viajero frecuente (avión)', 'Tus vuelos son gratis.', 'viaja'], ['Súper ahorrador (caja fuerte)', 'Cobra M50 al caer en Fortuna.', 'ahorra'], ['Gran gastador (bolsas)', 'Cobra M50 por tu primera compra de cada color.', 'gasta']],
  'm-tramposos': [['Esposas', 'Las lleva puestas quien está preso. Si cae otro, el anterior queda libre.'], ['Hotel de Avenida Connecticut', 'Ya está construido al empezar: se lo queda quien compre la calle.'], ['Bandeja del banco', 'Pasa con los dados a quien tiene el turno.']],
  'm-empire': [['Torre', 'Guarda tus rótulos. Lo que marca es lo que cobras en Salida y de renta. Gana quien la llene.'], ['Oficina', 'Gratis al completar un color, o por 500,000. Sube tu torre.'], ['Dado de trueque', 'Con el símbolo puedes cambiar los rótulos de arriba de dos torres.'],
    ['Cartas Empire: contra todos', 'Caída de la bolsa, impuesto a rótulos y ¡Despedido!'], ['Cartas Empire: contra uno', 'Adquisición hostil, intercambio de cimas y renta inversa.'], ['Cartas Empire: para ti', 'Ganga, jet privado, bono por la torre más alta, rompetratos, ¡No tocar! y Solo di no.']],
  'm-hoy': [['Pasaporte', 'Apila ahí tus sellos. Gana quien rebase primero la línea de arriba.'], ['Sellos de Primera Clase', 'Cuestan 100. Al completar un color recibes uno gratis.'], ['Dado de trato furtivo', 'Con el símbolo cambias tu último sello por el de un rival.']],
  'm-millonario': [['Peón de 1 estrella', 'Es con el que empiezas. Cobras lo normal en Salida.'], ['Peón de 3 estrellas', 'Cobras más en Salida.'], ['Peón de 5 estrellas', 'Cobras lo máximo en Salida.']],
  'm-mundo': [['Botón de trato', 'Cronómetro sorpresa de 13 a 50 segundos. La app ya trae sus propias subastas.']],
  'm-ultimate': [['Casas de nivel', 'Marcan la renta del 1 al 5. La app las sube sola en cada visita.']],
  't-marvel3': [['Poder Recargado', 'Se compra para un héroe por lo mismo que costó. Lo que necesitas para ponerlo se escoge al crear la mesa. En la app es el botón Construir.'], ['Artefactos', '1 Portal: sales de la Zona Negativa. 2 Lanza telaraña: robas un billete. 3 Propulsor: 2 puntos más contra un villano. 4 Nave: cobras 200 por cada punto de un dado y sigues desde Inicio. 5 Mjölnir: Poder Recargado gratis mientras lo tengas. 6 Escudo: no pagas una renta.']],
  't-marvel': [['Poder Recargado', 'Se compra para un héroe por lo mismo que costó. Lo que necesitas para ponerlo se escoge al crear la mesa. En la app es el botón Construir.'], ['Gemas del Infinito', '1 Espacio: sales de la Zona Negativa. 2 Alma: un héroe gratis. 3 Realidad: termina el juego cuando quieras. 4 Tiempo: tiras un dado y cobras 200 por cada punto. 5 Poder: un Poder Recargado gratis, sin tener el color. 6 Mente: cada rival te da 50.'],
    ['Loki', 'Se vence con 19. Te ayuda Thor.'], ['Ultron', 'Se vence con 18. Te ayuda Iron Man.'], ['Venom', 'Se vence con 17. Te ayuda Spider-Man.'], ['Abomination', 'Se vence con 16.'], ['Barón Zemo', 'Se vence con 11. Te ayuda Winter Soldier.']],
  't-novelty': [['Followers', 'Hay 4 tipos. Mientras más juntes, más renta cobras.'], ['Pin de ubicación', 'Se pone al completar un color y sube la renta.'], ['Inmunidad', 'Se usa una vez y se devuelve.']],
  't-dbz': [['Esferas del dragón', 'Junta las 7 y pide un deseo.'], ['Semillas del ermitaño', 'Sirven para revivir.'], ['Tarjetas de batalla', 'Fortalecen a tu personaje contra los villanos.']],
  'm-spider': [['Símbolo de la Gran Responsabilidad', 'Lo toma quien pasa por Salida y activa su poder.']],
};
