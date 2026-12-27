// La lotería de boletos: cuánto cuesta, qué se gana y su pantalla. La usan el banco y la app.
// Las cantidades van en la escala de 1,500, como el boleto de la ruleta.
export const BOLETO = 50, MAYOR = 4000, TOPEMAYOR = 8000, NUMS = 1000, JUNTA = 40, CADA = 3, MAXB = 5; // JUNTA: % de cada boleto que hace crecer el Premio Mayor. CADA: vueltas de tiros entre sorteos.
export const PAGA = { junto: 1500, par: 1000, final: 200, inicio: 50 };
export const dos = (n) => String(n).padStart(3, '0');
// Qué ganó un boleto. Solo cuenta el premio más grande.
export const premioDe = (n, g) => (n === g ? 'mayor' : [1, NUMS - 1].includes(Math.abs(n - g)) ? 'junto' : n % 100 === g % 100 ? 'par' : n % 10 === g % 10 ? 'final' : Math.floor(n / 100) === Math.floor(g / 100) ? 'inicio' : '');
export const LISTA = [['mayor', 'Tu número es el que cayó'], ['junto', 'Tu número está justo antes o justo después'], ['par', 'Los dos últimos números son iguales'], ['final', 'El último número es igual'], ['inicio', 'El primer número es igual']];
export const REGLAS6 = (m) => [`Cada boleto cuesta ${m(BOLETO)} y tiene un número del 000 al 999. Puedes escogerlo o pedirlo al azar.`, `Puedes tener hasta ${MAXB} boletos en cada sorteo. No hay dos boletos con el mismo número.`, `Hay un sorteo cada vez que todos tiran ${CADA} veces. Si nadie compró boletos, se espera al siguiente.`, 'El número que cae sale al azar. Nadie lo escoge.', 'Hay 1,000 números y solo uno se lleva el Premio Mayor. Es muy difícil ganarlo.', `El Premio Mayor empieza en ${m(MAYOR)}. Crece con cada boleto que se vende, hasta ${m(TOPEMAYOR)}. Si nadie lo gana, se guarda para el siguiente sorteo.`, `Si tu número está justo antes o justo después del que cayó, ganas ${m(PAGA.junto)}. El 999 y el 000 están juntos.`, `Si los dos últimos números son iguales, ganas ${m(PAGA.par)}.`, `Si solo el último es igual, ganas ${m(PAGA.final)}.`, `Si el primero es igual, te regresan ${m(PAGA.inicio)}, lo que costó.`, 'Cada boleto gana un solo premio: el más grande.', 'Si la partida termina antes del sorteo, te regresan lo que pagaste.'];

const CONF = Array.from({ length: 22 }, (_, i) => `<i style="left:${(i * 61.8) % 100}%;--c:${['#ffc81f', '#e5484d', '#1aa564', '#2f6fed', '#d6409f'][i % 5]};animation-delay:${(i * 137) % 900}ms"></i>`).join('');
export const sorteoUI = ({ V, $, esc, nom, plata, dib, conq, abrir, op }) => {
  let sel = [0, 0, 0]; const R = () => V().rifa, P = (x) => plata(x * 100), precio = (n) => BOLETO * 100 * n, quedan = () => MAXB - R().mios.length;
  const bol = (n, c = '') => `<span class="bo6 ${c}"><b>${dos(n)}</b></span>`;
  const html = () => {
    const r = R(); if (!r) return ''; const u = r.u, corto = V().yo.bal < precio(1), no = corto || quedan() < 1, gan = u?.mis.reduce((a, x) => a + x[2], 0) || 0;
    return `<section class="panel"><h2>Sorteo de la Lotería</h2><div class="may6"><span>Premio Mayor</span><b>${plata(r.b)}</b><small>${r.falta > 1 ? `Faltan ${r.falta} tiros para el sorteo` : 'El sorteo es en el siguiente tiro'}</small></div>
    ${u ? `<div class="avi5"><span class="uno6">${bol(u.num, 'gan')}</span><span><b>Cayó el ${dos(u.num)}</b><small>${u.may ? `${u.may === V().yo.id ? 'Tú ganaste' : `${nom(u.may)} ganó`} el Premio Mayor` : 'Nadie ganó el Premio Mayor'}${gan ? `. Tú ganaste ${plata(gan)}` : ''}</small></span></div>` : ''}
    ${r.mios.length ? `<p class="et">Tus boletos</p><div class="bos6">${r.mios.map((n) => bol(n)).join('')}</div>` : '<p>Compra un boleto. Si cae tu número, te llevas el Premio Mayor. Solo uno de los 1,000 números lo gana.</p>'}
    ${no ? `<p class="mut">${corto ? 'No te alcanza para otro boleto.' : 'Ya tienes todos tus boletos para este sorteo.'}</p>` : `<div class="dos5b"><button class="go" data-a="bazar">Al azar: ${plata(precio(1))}</button><button data-a="bnum">Escoger número</button></div>${conq(precio(1))}`}
    <details><summary>¿Qué se gana?</summary>${LISTA.map(([k, t]) => `<div class="li"><div>${t}</div><strong>${k === 'mayor' ? plata(r.b) : P(PAGA[k])}</strong></div>`).join('')}</details></section>`;
  };
  const mio6 = () => sel[0] * 100 + sel[1] * 10 + sel[2], pie = () => { const c = precio(1), n = mio6(), ya = R().v.includes(n), no = ya || c > V().yo.bal; [0, 1, 2].forEach((i) => { $('#bd' + i).textContent = sel[i]; }); $('#bpie').innerHTML = `${conq(c)}<button class="go" data-a="bcompra" style="width:100%"${no ? ' disabled' : ''}>${ya ? `El ${dos(n)} ya tiene dueño` : c > V().yo.bal ? 'No te alcanza' : `Comprar el ${dos(n)} por ${plata(c)}`}</button>`; };
  const acciones = {
    bazar() { op({ t: 'boleto' }, 'Ya tienes tu boleto. ¡Suerte!'); },
    bnum() { abrir(`<h2>Escoge tu número</h2><p>Sube o baja cada bola.</p><div class="pon6">${['primera', 'segunda', 'tercera'].map((t, i) => `<div><button data-a="bgira" data-v="${i}" data-w="1" aria-label="Subir la ${t} bola">▲</button><b id="bd${i}" aria-live="polite">0</b><button data-a="bgira" data-v="${i}" data-w="9" aria-label="Bajar la ${t} bola">▼</button></div>`).join('')}</div><div class="err" role="alert"></div><div id="bpie"></div>`); pie(); },
    bgira(i, d) { sel[i] = (sel[i] + Number(d)) % 10; pie(); },
    bcompra() { op({ t: 'boleto', n: [mio6()] }, 'Ya es tuyo. ¡Suerte!'); },
  };
  // El sorteo en grande: dos bolas giran y se paran en el número.
  const tira = (d, i) => `<span class="bola6"><span style="--n:${d};--t:${1.1 + i * 0.6}s">${Array.from({ length: 21 }, (_, k) => `<b>${k === 20 ? d : (k * 7 + d + i) % 10}</b>`).join('')}</span></span>`;
  const escena = (m) => {
    const r = /^Sorteo de la Lotería: cayó el (\d)(\d)(\d)$/.exec(m); if (r) return `<div class="esce sor6"><p class="oir">${esc(m)}</p><b class="tit3">Sorteo de la Lotería</b><div class="bols6" aria-hidden="true">${tira(Number(r[1]), 0)}${tira(Number(r[2]), 1)}${tira(Number(r[3]), 2)}</div></div>`;
    return /^¡.+ ganó el Premio Mayor de .+!$/.test(m) ? `<div class="esce sor6 may"><div class="conf6" aria-hidden="true">${CONF}</div><div class="gran3"><i></i>${dib('corona').replace(/^<i class="dib">|<\/i>$/g, '')}</div><b class="tit3">${esc(m)}</b></div>` : '';
  };
  return { html, acciones, escena };
};
