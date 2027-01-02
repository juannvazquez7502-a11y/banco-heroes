// El narrador: dice bien los nombres, las casillas y lo que pasó, sin huecos.
import test from 'node:test'; import assert from 'node:assert/strict'; import { cuenta, turno, texto, audios, conocido, conocidos, parecidos, NOMBRES, DICE, GRABADOS, llave, numero, lana, anuncio, incursionDicha, CARTAS_DICHAS, alMano } from '../public/narrador.mjs'; import { anuncia } from '../src/juego.mjs'; import { mesa } from './mesa.mjs';
const pl = ['Juan', 'Marisol', 'Juan Carlos', 'José'].map((n) => ({ n })), di = (...m) => texto(cuenta(m.map((x) => ({ k: x[0], m: x[1], ini: x[2] })), pl, 0), pl);
test('los nombres del grupo y sus otras formas de escribirse', () => {
  assert.ok(NOMBRES.length >= 300); assert.equal(new Set(NOMBRES.map(llave)).size, NOMBRES.length, 'repetidos');
  for (const n of 'Juan Marisol David Camileshon Cami Camila Ángel Yami Yamileth Janet Jan Rod Rodrigo Roy Monse Mónica Selene Sherlin Víctor Andolza Gerónimo Gerito Patricio Patric Omar Rocío'.split(' ')) assert.equal(conocido(n), n);
  for (const [a, b] of [['Juann', 'Juan'], ['ROSIO', 'Rocío'], ['Jeronimo', 'Gerónimo'], ['patrick', 'Patric'], ['yamilet', 'Yamileth'], ['monica', 'Mónica'], ['Uno', ''], ['', ''], ['😀', '']]) assert.equal(conocido(a), b, a);
  assert.deepEqual(conocidos('Juan Carlos'), ['Juan', 'Carlos']); assert.ok(parecidos('cam').includes('Camileshon')); assert.equal(parecidos('').length, 6);
});
test('cuenta la jugada con nombre y casilla, y no confunde a Juan con Juan Carlos', () => {
  assert.equal(di(['turno', 'Juan avanza 5'], ['turno', 'Juan cayó en Avenida Oriental y puede comprarla por {$}']), 'Juan sacó cinco y avanza a la casilla de Avenida Oriental. ¡Está libre y puede comprarla!');
  assert.equal(di(['turno', 'Juan Carlos avanza 4'], ['cobro', 'Juan Carlos le va a pagar {$} a José: renta de Sonora']), 'Juan Carlos sacó cuatro y avanza a la casilla de Sonora. ¡Le toca pagarle renta a José!');
  assert.match(di(['compra', '¡Vaquita! Marisol puso 20 % de Plaza Park. Queda 80 % para el más rápido']), /vaquita! Marisol .*Plaza Park\. ¡Todavía falta el ochenta por ciento! ¡Preparen su dinero!/);
  assert.equal(di(['compra', 'José puso un hotel en Jalisco']), '¡José puso un hotel en Jalisco! ¡Pon la pieza en el tablero! ¡Ahora la renta cuesta más!'); assert.equal(di(['compra', 'José puso una casa en Jalisco']), '¡José puso casa en Jalisco! ¡Pon la pieza en el tablero! ¡Ahora la renta cuesta más!');
  assert.equal(di(['turno', 'José avanza 1']), 'José avanza una casilla.'); assert.equal(di(['turno', 'José avanza 7']), 'José avanza siete casillas.');
  assert.equal(di(['evento', 'Quién es', 1]), '¡Atención todos! ¡Viene un evento!'); assert.equal(di(['evento', 'Juan recibe {$}']), '');
  assert.match(texto(turno(1, 0), pl), /Marisol!$/);
});
test('cada pedazo tiene su frase y su audio con nombre válido', () => {
  const f = cuenta([{ k: 'turno', m: 'Juan avanza 12' }, { k: 'turno', m: 'Juan cayó en Chihuahua / Coahuila y puede comprarla por {$}' }], pl, 0); for (const a of audios(f, pl)) assert.match(a, /^(_a|n[nlfepcj][a-z0-9]+)$/); assert.deepEqual(audios(turno(2, 0), pl).slice(1), ['nnjuan', 'nncarlos']);
  assert.ok(Object.values(DICE).every((x) => x && x.length < 80)); assert.equal(audios([[{ f: 'y' }], [{ f: 'a' }]], pl).join(), 'nfy,nfa', 'una frase tras otra'); assert.ok(Object.entries(GRABADOS).every(([x, d]) => /^(_a|n[nlfepcj][a-z0-9]+)$/.test(x) && d > 100 && d < 9500));
});

test('dice los números y las cantidades como se ven escritas', () => {
  const d = (n) => numero(n).map((k) => DICE[k]).join(' '), p = (s) => lana(s).map((y) => DICE[y.f]).join(' ');
  for (const [n, x] of [[1, 'un'], [21, 'veintiún'], [30, 'treinta'], [45, 'cuarenta y cinco'], [100, 'cien'], [120, 'ciento veinte'], [555, 'quinientos cincuenta y cinco'], [1000, 'mil'], [1500, 'mil quinientos'], [21000, 'veintiún mil'], [150000, 'ciento cincuenta mil'], [2300500, 'dos millones trescientos mil quinientos']]) assert.equal(d(n), x);
  for (let n = 1; n < 3000; n++) assert.ok(numero(n).every((k) => DICE[k]), n);
  for (const [s, x] of [['$1,500', 'mil quinientos pesos'], ['M200', 'doscientos pesos'], ['150 créditos', 'ciento cincuenta créditos'], ['$1.5 millones', 'un millón quinientos mil pesos'], ['$2 millones', 'dos millones de pesos'], ['$20 mil', 'veinte mil pesos'], ['$1', 'un peso'], ['$0', '']]) assert.equal(p(s), x);
});
test('dice precios, dados, tableros y eventos', () => {
  const o = { lana: () => '$200', tabla: () => 'México' }, d2 = (l, s = 0) => texto(cuenta(l, pl.map((p, i) => ({ ...p, id: 'p' + i })), s, o), pl);
  assert.equal(d2([{ k: 'turno', m: 'Juan avanza 6' }, { k: 'turno', m: 'Juan cayó en Sonora y puede comprarla por {$}', c: 9 }]), 'Juan sacó seis y avanza a la casilla de Sonora. ¡Está disponible! La puede comprar por doscientos pesos.');
  assert.equal(d2([{ k: 'turno', m: 'Juan retrocede 3' }, { k: 'turno', m: 'Juan cayó en Sonora y puede comprarla por {$}', c: 9 }]), 'Juan camina para atrás tres casillas. y cae en Sonora. ¡Está disponible! La puede comprar por doscientos pesos.'.replace('casillas. y', 'casillas y'));
  assert.equal(d2([{ k: 'pago', m: 'Juan le pagó {$} a José: Renta', c: 9 }]), 'Juan le pagó doscientos pesos a José.');
  assert.equal(d2([{ k: 'pago', m: 'Juan cobró {$} en Salida y se fue a Mexicano', c: 9 }]), '¡Juan ya cobró su Salida! ¡Son doscientos pesos! ¡Y se cambia de tablero! ¡Se abre el portal entre los mundos! ¡Próximo destino! ¡México! ¡Tierra de fiesta y sabor!');
  assert.equal(d2([{ k: 'evento', m: 'x', c: 9, ini: true, e: { k: 'papa', fase: 'reto', ids: ['p0'] }, pa: 'p1' }]), '¡Juegos del patio! ¡Papa caliente! ¡La bomba la tiene Marisol! ¡Pásala rápido!');
  assert.equal(d2([{ k: 'evento', m: 'x', c: 9, e: { k: 'mayor', fase: 'gana', ids: ['p0', 'p3'] } }, { k: 'evento', m: 'y', c: 9, e: { k: 'mayor', fase: 'pierde', modo: 'lana', ids: ['p1'] } }]), '¡Juan y José ganan y se llevan doscientos pesos! Marisol pierde y paga doscientos pesos.');
  assert.equal(texto(anuncio('puja', 1, 1, '$300'), pl), 'Marisol ofrece trescientos pesos.'); assert.match(texto(anuncio('espera', 0), pl), /Juan.*esperando! ¡Tira los dados!/); assert.match(texto(anuncio('diez', -1), pl), /Prepárense/);
});
test('el banco pone la hora de cada anuncio y quita los que ya no van', () => {
  const t = 1e6, M = { ...structuredClone(mesa(2).M), hasta: 0, orden: null, tiro: null, sorp: null, nar: undefined }, otro = M.pl.pop(), ks = () => M.nar.l.map((x) => x.k); anuncia(M, t); assert.deepEqual(ks(), ['llega']); assert.equal(anuncia(M, t), 0, 'no repite');
  M.pl[0].id = 'a'; otro.id = 'b'; M.pl.push(otro); anuncia(M, t); M.orden = ['a', 'b']; assert.equal(anuncia(M, t), 1); assert.deepEqual(ks().slice(-2), ['inicio', 'turno']);
  M.tiro = { p: 'b', n: 1, d: 0 }; M.eq = 1; M.sorp = { t: t + 22000, r: null }; anuncia(M, t + 5000); assert.ok(!ks().includes('diez')); assert.equal(anuncia(M, t + 10500), 1); assert.equal(M.nar.l.find((x) => x.k === 'diez').t, t + 12000);
  M.sub = { id: 'u1', p: 'b', c: 50, fin: t + 17000 }; anuncia(M, t + 11000); assert.ok(!ks().includes('diez'), 'con subasta ya no sale'); assert.ok(ks().includes('puja')); anuncia(M, t + 11500); assert.equal(M.nar.l.find((x) => x.k === 'martillo').t, t + 13900);
  M.sub = { ...M.sub, p: 'a', c: 60, fin: t + 24000 }; assert.equal(anuncia(M, t + 12000), 1); assert.ok(!ks().includes('martillo'), 'ofrecieron más'); assert.equal(M.nar.l.filter((x) => x.k === 'puja').length, 1);
  M.sub = null; M.sorp = null; anuncia(M, t + 14000); anuncia(M, t + 62000); assert.equal(ks().at(-1), 'espera'); assert.equal(anuncia(M, t + 64000), 0, 'una sola vez'); M.fin = t + 80000; anuncia(M, t + 80000); assert.deepEqual(ks(), ['fin']); assert.equal(anuncia(M, t + 80100), 0);
});

test('vuelo, cambio forzado, lector de fortuna e incursión', () => {
  const o = (t) => ({ lana: () => '$200', tabla: () => t }), d2 = (m, t = '', s = 0) => texto(cuenta([{ k: 'turno', m }], pl, s, o(t)), pl);
  assert.equal(d2('Juan voló a Sonora'), '¡Abrochen sus cinturones! ¡Vamos a despegar! ¡Juan voló hasta Sonora! ¡Aterrizaje perfecto! ¡Gracias por volar con Puro Billete!');
  assert.match(d2('Juan voló a Sonora, de Mexicano. Al volar no se cobra Salida', 'México'), /Juan voló hasta Sonora! ¡México! ¡Tierra de fiesta y sabor! .*no se cobra la Salida/);
  assert.match(d2('Juan cambió Sonora por Jalisco'), /Cambio forzado! ¡Juan se queda con Jalisco! ¡Y a cambio entrega Sonora! ¡Ni modo/); assert.match(d2('Juan cambió Sonora por Jalisco. El banco le regresó a José lo que costó lo construido ahí'), /con Jalisco! ¡Y a cambio entrega Sonora! ¡Ni modo/);
  assert.match(d2('A Juan le salió la carta Tesoro en Asgard'), /Juan sacó una carta.*destino.*Tesoro en Asgard/); assert.ok(!/Lanza/.test(d2('A Juan le tocó Lanza telaraña y se lo quita a José')) || GRABADOS.nclanzatelarana, 'sin audio no la lee'); assert.ok(Object.keys(GRABADOS).filter((k) => k.startsWith('nc')).length >= 12); assert.match(d2('A Juan le salió la carta Algo nuevo'), /Juan sacó una carta/); assert.match(d2('Juan cambió a X sin pasar por Salida'), /tablero desconocido/);
  assert.ok(Object.keys(CARTAS_DICHAS).length > 40); const t = (a, b) => incursionDicha(a, b).map((f) => texto(f, pl)); assert.match(t(['México', 'Marvel'])[0], /incursión.*Dos tableros.*México! ¡Marvel!/); assert.match(t(['México', 'Marvel', 'Monopoly'], ['Monopoly'])[0], /nuevo tablero.*Monopoly!$/); assert.match(t(['', '', ''])[0], /Tres tableros.*desconocido!$/); assert.match(t(['México', 'Marvel'])[2], /un solo mundo/);
});

test('con los nombres de la familia usa frases completas, con el nombre adentro', () => {
  const q = ['Juan', 'Marisol', 'José', 'El Forza Horizon', 'rosio', 'Juan Carlos'].map((n) => ({ n })), au = (m, o = {}) => cuenta(m.map((x) => ({ k: 'turno', m: x, c: 9 })), q, 0, { lana: () => '$200', ...o }).map((z) => audios([z], q).join('+'));
  assert.deepEqual(audios(turno(0, 0), q), ['njtocajuan']); assert.deepEqual(audios(turno(3, 1), q), ['njtocaelforzahorizon']); assert.deepEqual(audios(turno(4, 2), q), ['njtocarocio']); assert.equal(audios(turno(2, 0), q).length, 2, 'José va con pedazos'); assert.deepEqual(audios(turno(5, 0), q), ['nftoca0', 'nnjuan', 'nncarlos']);
  assert.equal(au(['Juan avanza 5', 'Juan cayó en Sonora y puede comprarla por {$}'])[0], 'njvajuan+nfn5+nfcas+nlsonora'); assert.deepEqual(au(['Juan avanza 5', 'Juan cayó en Sonora, de Marisol']).slice(0, 2), ['njvajuan+nfn5+nfcas+nlsonora', 'njrentamarisol']);
  assert.equal(au(['Marisol compró Sonora por {$}'])[0].split('+').slice(0, 2).join('+'), 'njcompromarisol+nlsonora'); assert.equal(au(['Juan puso un hotel en Sonora'])[0], 'njhoteljuan+nlsonora'); assert.equal(au(['Juan puso una casa en Sonora'])[0], 'njcasajuan+nlsonora');
  assert.equal(au(['Juan le pagó {$} a Marisol: Renta'])[0], 'njpagojuan+nfn200+nfpesos+njcobramarisol'); assert.ok(!/(^|\+)nj/.test(au(['Juan le pagó {$} a José: Renta'])[0]), 'no mezcla');
  assert.deepEqual(au(['Juan va a la cárcel']), ['njcarceljuan']); assert.deepEqual(audios(anuncio('fin', 1), q), ['njcampeonmarisol']); assert.deepEqual(audios(anuncio('espera', 0), q), ['njesperajuan']);
  assert.deepEqual(au(['Juan avanza 5', 'Juan pasó por Salida y va a cobrar {$}', 'Juan cayó en Sonora y puede comprarla por {$}']).slice(0, 2).map((x) => x.split('+')[0]).sort(), ['njpasasjuan', 'njvajuan']);
  const sub = au(['Marisol le pagó {$} a Juan: Subasta de Sonora', 'Marisol ganó la subasta de Sonora por {$}']); assert.match(sub[0], /cobrajuan$/); assert.match(sub[1], /^nnmarisol\+nfgana/, 'dice quién ganó');
  assert.match(au(['Marisol compró Subasta inmediata por {$}'])[0], /^nnmarisol\+nfcompro/, 'una carta no es propiedad');
  assert.equal(texto(cuenta([{ k: 'x', m: 'Juan cayó en bancarrota. Sus propiedades son de Marisol' }], q, 0), q), 'Juan cayó en bancarrota.'); assert.deepEqual(au(['Juan puso su ficha a mano en Gamora, de Marvel']), []);
  assert.equal(alMano(q.slice(0, 1)).length, 6); assert.equal(alMano([{ n: 'Uno' }]).length, 0);
});
