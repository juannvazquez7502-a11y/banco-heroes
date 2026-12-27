// Datos compartidos por el servidor y los celulares.
// ini = dinero inicial, sal = cobro por Salida, en la moneda de esa caja. Con ok 0 no hay dato confiable: es la escala de sus precios, y la app decide con cuánto empiezan.
// ok: 2 = instructivo o varias fuentes, 1 = una sola fuente, 0 = leer el instructivo.
export const EDICIONES = [
  ['m-super', 'Monopoly', 'Súper Banco Electrónico', 'M', 1500, 200, 1, 'Hasbro E8978, tarjetas de recompensas'],
  ['m-clasico', 'Monopoly', 'Clásico', '$', 1500, 200, 2, 'Billetes de $1 a $500'],
  ['m-banco15', 'Monopoly', 'Banco Electrónico (millones)', 'M', 15000000, 2000000, 2, 'Hasbro A7444, cuentas en K y M'],
  ['m-mundo', 'Monopoly', 'Edición Mundial (ciudades)', 'M', 15000000, 2000000, 2, 'Aquí y Ahora de 2008, de Gdynia a Montreal'],
  ['m-ultimate', 'Monopoly', 'Banco Electrónico Ultimate', 'M', 1500, 200, 1, 'Hasbro B6677, tarjetas de evento'],
  ['m-hoy15', 'Monopoly', 'Aquí y Ahora (millones)', '$', 15000000, 2000000, 1, 'Versión antigua, billetes de 10K a 5M'],
  ['m-hoy', 'Monopoly', 'Aquí y Ahora (nuevo)', '$', 1500, 200, 1, 'Billetes de $20, $100 y $500'],
  ['m-tramposos', 'Monopoly', 'Tramposos', '$', 1500, 200, 1, 'Billetes desde $10'],
  ['m-millonario', 'Monopoly', 'Millonario', '$', 372000, 150000, 2, 'Billetes de $1,000 a $100,000. Subes de nivel y cobras más en Salida'],
  ['m-empire', 'Monopoly', 'Empire', '$', 1000000, 50000, 1, 'El instructivo lo escribe como 1000K'],
  ['m-junior', 'Monopoly', 'Junior', '$', 20, 2, 1, '20 con 2 jugadores, 18 con 3 y 16 con 4'],
  ['m-juniorb', 'Monopoly', 'Junior Banco Electrónico', '$', 18, 2, 1, 'Hasbro E1842'],
  ['m-mexico', 'Monopoly', 'México', '$', 1500, 200, 1, 'Edición de 2016'],
  ['m-mex85', 'Monopoly', 'México, edición de 1985', '$', 150000, 20000, 0, 'De Calle Colón a Avenida Insurgentes'],
  ['m-marvel', 'Monopoly', 'Marvel 80 aniversario', '$', 1500, 200, 2, 'Las propiedades son portadas de cómics'],
  ['m-avengers', 'Monopoly', 'Marvel Avengers', '$', 1500, 200, 2, 'Con los hijos de Thanos'],
  ['m-spider', 'Monopoly', 'Marvel Spider-Man', '$', 30, 2, 1, 'Se juega con redes'],
  ['m-wakanda', 'Monopoly', 'Marvel Wakanda por siempre', '$', 30, 4, 1, 'Se juega con vibranium'],
  ['m-mario', 'Monopoly', 'Súper Mario Bros. La Película', '$', 30, 2, 1, 'Se juega con monedas'],
  ['t-marvel3', 'Turista', 'Marvel holográfico', 'C', 1500, 200, 1, 'Universo de Super Héroes, la caja con casillas VS y artefactos'],
  ['t-marvel', 'Turista', 'Marvel, Universo de Super Héroes', 'C', 1500, 200, 1, 'La caja anterior, con casillas POW y gemas'],
  ['t-fm', 'Turista', 'Mundial de Fotorama ($1,500)', '$', 1500, 200, 1, 'Caja con 200 billetes, de $5 a $500'],
  ['t-mex', 'Turista', 'Mexicano de Fotorama', '$', 150000, 20000, 2, 'Estados de la República. Caja con 200 billetes, de $500 a $50,000'],
  ['t-fm150', 'Turista', 'Mundial de Fotorama ($150,000)', '$', 150000, 20000, 1, 'Billetes de $500 a $50,000'],
  ['t-fmele', 'Turista', 'Mundial Electrónico de Fotorama', '$', 150000, 20000, 1, 'Con sorpresas digitales'],
  ['t-monte', 'Turista', 'Mundial de Montecarlo', '$', 1500, 200, 1, 'Restaurantes, hoteles y aviones'],
  ['t-novelty', 'Turista', 'Mundial de Novelty', '$', 150000, 20000, 0, 'Con followers y terminales de aeropuerto'],
  ['t-suerte', 'Turista', 'De la Suerte', '$', 50000000, 2000000, 1, 'Novelty. Aquí no hay propiedades'],
  ['t-lol', 'Turista', 'Fashion L.O.L. Surprise', '$', 1500, 200, 1, 'Novelty'],
  ['t-dbz', 'Turista', 'Mundial Dragon Ball Z', '$', 1500, 200, 1, 'Se juega con créditos Z'],
  ['t-mexch', 'Turista', 'Mexicano de Chateau', '$', 1500, 200, 1, 'De Puebla a Mazatlán'],
  ['otra', 'Otro', 'Otro juego de propiedades', '$', 1500, 200, 0, 'Bancopoly, Estanciero y similares'],
].map(([id, marca, n, sim, ini, sal, ok, nota]) => ({ id, marca, n, sim, ini, sal, ok, nota }));

// Los personajes y sus poderes tienen su propio archivo.
export { HEROES } from './poderes.mjs';

// tipo: m = banco (x Salida), e = cada rival te paga, p = % de tu dinero, r = el más rico te paga, h = se guarda, t = solo texto
export const CARTAS = [
  ['b1', 'Contrato con S.H.I.E.L.D.', 'Protegiste la ciudad.', 'm', 1],
  ['b2', 'Venta de tecnología', 'Tus inventos se venden muy bien.', 'm', 1.5],
  ['b3', 'Tesoro en Asgard', 'Encuentras oro entre las ruinas.', 'm', 2],
  ['b4', 'Recompensa ciudadana', 'Rescataste a un gatito. Todo cuenta.', 'm', 0.25],
  ['b5', 'Mina de vibranium', 'Recibes tu parte de la mina.', 'm', 0.75],
  ['b6', 'Daños a la ciudad', 'La batalla salió cara.', 'm', -1],
  ['b7', 'Reparar el traje', 'Nuevo traje, nueva deuda.', 'm', -0.5],
  ['b8', 'Multa por volar', 'No traías licencia.', 'm', -0.25],
  ['b9', 'Rescate millonario', 'Un villano secuestró tu nave.', 'm', -1.5],
  ['b10', 'Cumpleaños de héroe', 'Cada rival te da un regalo.', 'e', 0.25],
  ['b11', 'Cena del equipo', 'Pierdes la apuesta y pagas la cena de todos.', 'e', -0.25],
  ['b12', 'Héroe del año', 'Cada rival paga por tu autógrafo.', 'e', 0.5],
  ['b13', 'El chasquido', 'Pierdes la mitad de tu dinero.', 'p', -50],
  ['b14', 'Robo en la bóveda', 'Pierdes el 10% de tu dinero.', 'p', -10],
  ['b15', 'Inversión cósmica', 'Tu dinero crece 20%.', 'p', 20],
  ['b16', 'Justicia para todos', 'El jugador con más dinero te paga. Si eres tú, no pasa nada.', 'r', 1],
  ['b17', 'Fuga de prisión', 'Sales de la cárcel sin pagar.', 'h', 0],
  ['b18', 'Escudo invencible', 'No pagas una renta.', 'h', 0],
  ['b19', 'Contrato secreto', 'Compra una propiedad del banco a mitad de precio.', 'h', 0],
  ['b20', 'Espejo mágico', 'Pásale a otro jugador la carta que te salga.', 'h', 0],
  ['b21', 'Portal entre tableros', 'Pasa a la misma posición de otro tablero.', 't', 0],
  ['b22', 'Villano al ataque', 'Vas a la cárcel de tu tablero, sin cobrar Salida.', 't', 0],
  ['b23', 'Súper velocidad', 'Tira los dados otra vez.', 't', 0],
  ['b24', 'Congelado en hielo', 'Pierdes tu próximo turno.', 't', 0],
];

// El saldo se guarda en centésimas de una moneda común: el dinero inicial de cualquier edición vale 150,000 centésimas.
export const INICIO = 150000;
// t.fx dice cuánto vale hoy su moneda: 1 es lo de siempre.
// t.pod dice cuántos billetes de esa caja compran lo mismo que uno de referencia: donde todo cuesta más, hacen falta más billetes.
// Con t.u la mesa usa un solo dinero: todo se ve y se escribe en UNO, y siempre en pesos enteros.
export const UNO = { id: 'uno', n: 'Puro Billete', sim: '$', sg: '$', ini: 1500, u: 1 };
export const mon = (t) => (t?.u ? UNO : t);
export const peso = (c) => Math.round(c / 100) * 100;
export const aComun = (t, a) => { const c = Math.round((a * INICIO * (t.fx || 1)) / (t.ini * (t.pod || 1))); return t.u && Math.abs(c) >= 100 ? peso(c) : c; };
// Un porcentaje del dinero inicial en la moneda de un tablero. Aunque la moneda cambie de valor, la cantidad que se ve siempre es redonda.
export const monto = (t, inicio, n) => aComun(t, (Math.round((inicio * n * (t.pod || 1)) / 100 / 1000) * 1000 * t.ini) / INICIO);
export const deComun = (t0, c) => { const t = mon(t0); return (c * t.ini * (t.pod || 1)) / INICIO / (t.fx || 1); };

// La cantidad más redonda que vale exactamente esos centavos.
export const limpia = (t0, c) => { const t = mon(t0), v = deComun(t, c), u = t.ini / 1500; if (u < 1 || !Number.isInteger(c)) return v; for (const z of [100, 50, 10, 5, 1]) { const r = Math.round(v / (z * u)) * z * u; if (r && aComun(t, r) === c) return r; } return v; };
export const dinero = (t0, c) => {
  const t = mon(t0);
  const v0 = limpia(t, c), u0 = t.ini / 1500, v = u0 > 1 && t.ini < 999999 && Math.abs(v0) >= u0 * 10 ? Math.round(v0 / u0) * u0 : v0, s = v < 0 ? '−' : '', x = Math.abs(v);
  const f = (n, d) => n.toLocaleString('es-MX', { maximumFractionDigits: d });
  // M es el símbolo de moneda de Monopoly; los millones se escriben con palabra para no confundirlos.
  const pre = t.sg || (t.sim === 'C' ? '' : t.sim), pos = !t.sg && t.sim === 'C' ? ' créditos' : '';
  if (t.ini >= 999999) return s + (t.sg || '') + (x >= 1e6 ? f(x / 1e6, 2) + (f(x / 1e6, 2) === '1' ? ' millón' : ' millones') : f(x / 1e3, 0) + ' mil');
  return s + pre + f(x, t.ini < 200 ? 2 : 0) + pos;
};
