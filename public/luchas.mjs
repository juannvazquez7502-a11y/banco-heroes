// Lucha libre de caricatura. Todo es SVG/CSS; nada toca document al importar.
let cuenta = 0;

/* ---------- color ---------- */
const mez = (c, d, q) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - q) + parseInt(d.slice(i, i + 2), 16) * q).toString(16).padStart(2, '0')).join('');
const claro = (c, q = 0.45) => mez(c, '#ffffff', q), oscuro = (c, q = 0.42) => mez(c, '#2b0836', q);

/* ---------- dibujos chicos ---------- */
const estrella = (x, y, r, f, g = 0, n = 5, q = 0.48) => { let p = ''; for (let i = 0; i < n * 2; i++) { const a = Math.PI * i / n - Math.PI / 2 + g, k = i % 2 ? r * q : r; p += (i ? 'L' : 'M') + (x + k * Math.cos(a)).toFixed(1) + ',' + (y + k * Math.sin(a)).toFixed(1); } return `<path d="${p}Z" fill="${f}" stroke="${f}" stroke-width="${(r * 0.22).toFixed(1)}" stroke-linejoin="round"/>`; };
const flor = (x, y, r, c, m) => { let s = ''; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; s += `<circle cx="${(x + r * 0.62 * Math.cos(a)).toFixed(1)}" cy="${(y + r * 0.62 * Math.sin(a)).toFixed(1)}" r="${(r * 0.48).toFixed(1)}" fill="${i % 2 ? c : claro(c, 0.18)}"/>`; } return `<circle cx="${x}" cy="${y}" r="${r}" fill="${oscuro(c, 0.3)}" opacity=".55"/>` + s + `<circle cx="${x}" cy="${y}" r="${(r * 0.36).toFixed(1)}" fill="${m}"/>`; };
const linea = (d, c, w, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const forma = (d, f, o = 1) => `<path d="${d}" fill="${f}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const espinas = (l, c = '#fdf6d8') => l.map(([x, y]) => linea(`M${x},${y - 4}v7M${x - 3},${y - 2.5}l6,4M${x + 3},${y - 2.5}l-6,4`, c, 1.5)).join('');

/* ---------- los ocho ----------
 m máscara, o contorno de ojos, ti tinta de la cara, p piel, to torso (sin él: pecho al aire), br brazo, gu guante,
 pi pierna, bo bota, tr calzón, ca capa, sw/bw hombros y panza, t grueso de brazo, e tamaño, hr cabeza */
const L = {
 tigre: { n: 'Tigre', m: '#ff8a1c', o: '#fff3dc', p: '#d99a6c', gu: '#fff0d6', pi: '#ff8a1c', bo: '#1fae9c', tr: '#3a2030', ca: '#17a398', sw: 34, bw: 22, t: 19, e: 1, hocico: 1, hr: [44, 41],
 cola: linea('M70,150C40,158 30,136 40,118', '#d96a0c', 11) + linea('M70,150C40,158 30,136 40,118', '#ff9a35', 7) + linea('M57,153l-3,-9M44,148l7,-6M37,136l9,-1', '#3a2030', 4) + linea('M38,124L40,118', '#3a2030', 9),
 atras: (g) => `<circle cx="70" cy="28" r="17" ${g('#ff8a1c')}/><circle cx="70" cy="29" r="9.5" fill="#ffc9a8"/><circle cx="138" cy="28" r="16" ${g('#ff8a1c')}/><circle cx="138" cy="29" r="9" fill="#ffc9a8"/>`,
 cara: () => forma('M99,21Q106,34 104,43Q112,34 111,21Z', '#3a2030') + forma('M82,26Q90,34 91,43Q95,33 92,22Z', '#3a2030') + forma('M121,22Q119,33 122,43Q127,34 129,26Z', '#3a2030') + forma('M60,58Q71,58 78,64Q70,66 60,65Z', '#3a2030') + forma('M62,75Q73,72 80,75Q73,81 65,83Z', '#3a2030') + forma('M148,58Q144,60 142,64Q145,66 148,65Z', '#3a2030')
 + '<ellipse cx="115" cy="88" rx="24" ry="14" fill="#fff3dc"/>' + forma('M109,75Q115,72 121,75Q119,81 115,81Q111,81 109,75Z', '#e2557a'),
 pierna: () => linea('M-10,2l9,3M-10,10l8,2M10,4l-7,3', '#3a2030', 3.6) },
 mole: { n: 'Mole', m: '#7a4022', o: '#ffeccb', p: '#c98a5e', to: '#7a4022', gu: '#ffe3b5', pi: '#c98a5e', bo: '#5c2c16', tr: '#7a4022', ca: '#ffe3b5', sw: 38, bw: 37, t: 23, e: 1, hr: [47, 40],
 cara: () => forma('M61,45C66,16 142,16 147,45C146,53 139,53 138,45C137,39 130,39 129,45C128,49 121,49 120,43C118,36 109,37 109,45C109,58 98,58 97,46C96,38 87,39 86,46C85,56 76,55 75,48C74,42 69,43 68,49C66,55 60,52 61,45Z', '#ffe9c2') + linea('M72,36C82,25 96,22 106,22', '#ffffff', 5, 0.8)
 + [[66, 68], [74, 82], [84, 94], [143, 76], [96, 28], [122, 30], [68, 60]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="1.8" fill="${i > 3 && i < 6 ? '#c98a4e' : '#ffe9c2'}" transform="rotate(${i * 47} ${x} ${y})"/>`).join(''),
 torso: () => '<ellipse cx="106" cy="133" rx="25" ry="20" fill="#ffe3b5"/><ellipse cx="100" cy="126" rx="14" ry="8" fill="#fff" opacity=".45"/>' + linea('M106,138q2,3 4,0', '#b98a55', 2.5) },
 trueno: { n: 'Trueno', m: '#1f6bff', o: '#ffffff', p: '#e7b088', gu: '#ffd21f', pi: '#1f6bff', bo: '#ffd21f', tr: '#ffd21f', ca: '#ffc414', sw: 36, bw: 20, t: 20, e: 1.01, hr: [42, 41],
 atras: () => forma('M66,42L42,20L64,24L58,4L84,18L92,2L106,18L122,4L124,22Z', '#e09a00') + forma('M68,40L48,22L67,27L63,9L86,22L93,7L106,22L119,9L122,24Z', '#ffd92e'),
 cara: () => forma('M94,19L122,19L111,40L125,40L97,78L103,53L88,53Z', '#e09a00') + forma('M96,20L118,20L108,42L121,42L100,71L105,50L91,50Z', '#ffe03a') + forma('M62,60L74,68L68,71L78,82L64,76L68,72Z', '#ffe03a'),
 torso: () => forma('M69,103L83,97L126,146L112,152Z', '#ffd21f') + forma('M72,102L79,99L122,147L116,150Z', '#fff0a0', 0.7), pierna: () => forma('M-2,-4L7,-4L3,6L8,6L-4,20L-1,9L-6,9Z', '#ffe03a') },
 calaca: { n: 'Calaca', m: '#3b3350', o: '#251d38', ti: '#ffffff', p: '#fff4dc', to: '#3b3350', br: '#3b3350', gu: '#fff4dc', pi: '#3b3350', bo: '#e93d8f', tr: '#e93d8f', ca: '#a22be0', sw: 31, bw: 18, t: 16, e: 1, hr: [43, 42],
 cara: (g) => `<path d="M76,58C76,36 90,30 114,30C138,30 146,44 145,62C144,74 138,78 137,86C136,98 124,102 113,102C100,102 94,98 92,88C90,80 76,76 76,58Z" ${g('#fff4dc')}/>` + forma('M110,75L116,66L121,75Q115,79 110,75Z', '#251d38') + linea('M108,38q6,5 12,0M114,34v4', '#e93d8f', 2.6) + '<circle cx="83" cy="73" r="2.6" fill="#1fc7b6"/><circle cx="140" cy="73" r="2.4" fill="#1fc7b6"/>'
 + flor(76, 27, 14, '#ff9a1c', '#ffe27a') + flor(101, 18, 13, '#f0418f', '#ffe27a') + flor(126, 23, 12, '#ff9a1c', '#ffe27a'),
 torso: () => linea('M102,104v34', '#fff4dc', 5) + linea('M82,109q20,-7 40,0M83,118q19,-7 38,0M86,127q16,-6 32,0', '#fff4dc', 4.4), hueso: 1 },
 nopal: { n: 'Nopal', m: '#35b34a', o: '#f4ffd9', p: '#2a9d41', to: '#35b34a', br: '#35b34a', gu: '#ff4f9a', pi: '#35b34a', bo: '#b5651d', tr: '#ff4f9a', ca: '#ff4f9a', sw: 32, bw: 28, t: 21, e: 1, hr: [42, 44],
 atras: (g) => `<circle cx="50" cy="9" r="6.5" ${g('#ff3d8f')}/><circle cx="166" cy="29" r="5.5" ${g('#ff3d8f')}/><ellipse cx="63" cy="30" rx="14" ry="25" transform="rotate(-36 63 30)" ${g('#2fa344')}/><ellipse cx="150" cy="42" rx="10" ry="20" transform="rotate(50 150 42)" ${g('#2fa344')}/>` + espinas([[55, 20], [64, 30], [156, 37]]),
 cara: (g) => `<ellipse cx="108" cy="17" rx="12" ry="14.5" ${g('#ff3d8f')}/>` + forma('M97,8Q102,1 105,6Q108,-1 111,6Q115,1 119,8Q108,14 97,8Z', '#ffd0e4') + '<circle cx="104" cy="19" r="1.6" fill="#ffd0e4"/><circle cx="112" cy="22" r="1.6" fill="#ffd0e4"/>' + espinas([[78, 44], [90, 34], [126, 38], [72, 62], [74, 82], [88, 97], [141, 52], [143, 82]]) + '<ellipse cx="88" cy="80" rx="6" ry="4" fill="#ff7fb0" opacity=".7"/><ellipse cx="139" cy="80" rx="5" ry="4" fill="#ff7fb0" opacity=".7"/>',
 torso: () => espinas([[84, 114], [102, 112], [120, 115], [92, 128], [111, 129], [83, 138], [122, 138]]), brazo: () => espinas([[0, 8], [0, 18]]), pierna: () => espinas([[-3, 6], [5, 12]]) },
 cosmo: { n: 'Cosmo', m: '#7b35e8', o: '#d8fbff', p: '#efb893', to: '#7b35e8', br: '#7b35e8', gu: '#1fd3e6', pi: '#7b35e8', bo: '#1fd3e6', tr: '#5418b8', ca: '#24c4e8', sw: 30, bw: 21, t: 17, e: 0.97, hr: [45, 43],
 atras: (g) => linea('M86,28Q80,12 72,8M124,28Q130,12 138,8', '#4b169f', 6) + linea('M86,28Q80,12 72,8M124,28Q130,12 138,8', '#b98aff', 2.4) + `<circle cx="71" cy="9" r="8.5" ${g('#ffd21f')}/><circle cx="139" cy="9" r="8.5" ${g('#ffd21f')}/>`,
 cara: () => estrella(107, 34, 10, '#ffd92e') + estrella(76, 44, 5, '#ffffff', 0.4) + estrella(70, 68, 4, '#ffd92e') + estrella(80, 86, 5.5, '#ffffff', 0.2) + estrella(136, 40, 4.4, '#ffffff') + estrella(142, 82, 4, '#ffd92e') + '<circle cx="90" cy="32" r="2" fill="#9ff3ff"/><circle cx="67" cy="55" r="1.8" fill="#9ff3ff"/>',
 torso: () => '<ellipse cx="104" cy="121" rx="15" ry="6" fill="none" stroke="#1fd3e6" stroke-width="4" transform="rotate(-18 104 121)"/><circle cx="104" cy="121" r="9.5" fill="#ffd21f"/><circle cx="101" cy="118" r="3" fill="#fff" opacity=".8"/>' + linea('M90,126Q103,127 118,117', '#1fd3e6', 4), brazo: () => estrella(0, 12, 4, '#ffd92e') },
 toro: { n: 'Toro', m: '#e3202e', o: '#ffe9d2', p: '#c07a4e', gu: '#ffb51f', pi: '#e3202e', bo: '#ffb51f', tr: '#e3202e', ca: '#6a35a8', sw: 43, bw: 29, t: 25, e: 1.04, hr: [42, 38], hocico: 1,
 atras: () => forma('M72,52C44,54 28,38 32,14C40,30 54,34 78,32Z', '#d9b98a') + forma('M72,46C48,48 32,36 32,14C42,30 56,32 78,31Z', '#fff2d8') + forma('M136,52C164,54 180,38 176,14C168,30 154,34 130,32Z', '#d9b98a') + forma('M136,46C160,48 176,36 176,14C166,30 152,32 130,31Z', '#fff2d8') + forma('M66,54q-20,2 -22,14q14,4 24,-4Z', '#b01422') + forma('M142,54q18,2 20,13q-12,4 -22,-4Z', '#b01422'),
 cara: (g) => forma('M92,24Q96,12 104,20Q106,8 113,18Q121,12 119,25Q113,40 106,42Q96,38 92,24Z', '#5a1626') + `<ellipse cx="116" cy="86" rx="27" ry="15" ${g('#ffb59a')}/><ellipse cx="107" cy="79" rx="3.4" ry="2.6" fill="#8a2a30"/><ellipse cx="124" cy="79" rx="3.4" ry="2.6" fill="#8a2a30"/>` + linea('M109,81a7,6 0 0 0 13,0', '#c98a00', 4) + linea('M109,81a7,6 0 0 0 13,0', '#ffdd55', 2.2),
 torso: () => linea('M70,100L128,146M134,100L78,146', '#3a1620', 8) + `<circle cx="102" cy="124" r="9" fill="#d99a00"/><circle cx="101" cy="123" r="6.6" fill="#ffe066"/>` },
 luna: { n: 'Luna', m: '#c9d3ea', o: '#ff5fa8', p: '#eab896', to: '#ff5fa8', gu: '#e6ebf8', pi: '#eab896', bo: '#e6ebf8', tr: '#ff5fa8', ca: '#8a7bff', sw: 27, bw: 20, t: 14.5, e: 0.96, hr: [43, 41], dama: 1,
 atras: (g) => `<path d="M72,34C38,18 18,44 26,78C28,94 18,102 12,104C34,114 52,100 50,78C49,62 58,56 74,56Z" ${g('#5a2b78')}/>` + linea('M60,38C40,38 32,56 36,78', '#a56cc8', 4, 0.8) + `<circle cx="66" cy="42" r="8" ${g('#ff5fa8')}/>`,
 cara: () => forma('M113,17A17,17 0 1 0 124,43A14,14 0 1 1 113,17Z', '#d99a00') + forma('M112,18A16,16 0 1 0 122,41A14,14 0 1 1 112,18Z', '#ffe36a') + estrella(119, 29, 5, '#ff5fa8') + forma('M62,58Q74,58 84,66Q74,74 63,71Q70,65 62,58Z', '#ff8fc4') + estrella(76, 86, 4, '#ffffff') + estrella(140, 40, 3.6, '#ffffff'),
 torso: () => forma('M99,110A12,12 0 1 0 110,130A10,10 0 1 1 99,110Z', '#ffffff') + estrella(111, 117, 4, '#ffe36a') },
};

/* ---------- luchador ---------- */
const rot = (g) => `style="transform:rotate(${g}deg)"`;
const rr = (x, y, w, h, r, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${f}/>`;

export const luchador = (k) => {
 const c = L[k] || L.tigre, n = ++cuenta, mapa = {}; let defs = '';
 const g = (col) => { if (!mapa[col]) { mapa[col] = `luc${n}-${Object.keys(mapa).length}`; defs += `<radialGradient id="${mapa[col]}" cx=".34" cy=".24" r=".88"><stop offset="0" stop-color="${claro(col, 0.5)}"/><stop offset=".38" stop-color="${col}"/><stop offset=".74" stop-color="${oscuro(col, 0.2)}"/><stop offset="1" stop-color="${oscuro(col, 0.5)}"/></radialGradient>`; } return `fill="url(#${mapa[col]})"`; };
 const T = c.t, { sw, bw } = c, br = c.br || c.p, ti = c.ti || '#2b1428', [rx, ry] = c.hr;
 const brazo = (x, y, s, e, cl) => `<g transform="translate(${x} ${y})"><g class="luc-${cl}" ${rot(s)}><g transform="translate(0 24)"><g class="luc-${cl}c" ${rot(e)}>`
 + rr(-T * 0.43, -T * 0.43, T * 0.86, 26 + T * 0.3, T * 0.43, g(br)) + (c.hueso ? linea('M0,3V14', '#fff4dc', 4.5) : '')
 + rr(-T * 0.5 - 1, 11, T + 2, 9, 4.5, g(oscuro(c.gu, 0.12))) + `<circle cx="0" cy="26" r="${(T * 0.36 + 5.4).toFixed(1)}" ${g(c.gu)}/>` + linea(`M${T * 0.1 + 3},23q5,3 1,8`, oscuro(c.gu, 0.45), 2.2, 0.6) + `<ellipse cx="-4" cy="22.5" rx="3.6" ry="2.4" fill="#fff" opacity=".75"/>`
 + `</g></g>` + rr(-T / 2, -T / 2, T, 24 + T, T / 2, g(br)) + `<circle cx="0" cy="1" r="${(T * 0.62).toFixed(1)}" ${g(br)}/>` + (c.hueso ? linea('M0,8V22', '#fff4dc', 4.5) : '') + (c.brazo ? c.brazo() : '') + `<ellipse cx="${(-T * 0.2).toFixed(1)}" cy="${(-T * 0.22).toFixed(1)}" rx="${(T * 0.2).toFixed(1)}" ry="${(T * 0.13).toFixed(1)}" fill="#fff" opacity=".6"/></g></g>`;
 const W = 10 + T * 0.13, pierna = (x, s, cl) => `<g transform="translate(${x} 152)"><g class="luc-${cl}" ${rot(s)}>` + rr(-W, -10, W * 2, 38, W * 0.9, g(c.pi)) + (c.pierna ? c.pierna() : '') + (c.hueso ? linea('M0,0V12', '#fff4dc', 5) : '')
 + `<path d="M${-W - 1},16H${W + 1}V25Q${W + 13},27 ${W + 13},35Q${W + 13},39 ${W + 9},39H${-W + 2}Q${-W - 2},39 ${-W - 2},35Z" ${g(c.bo)}/>` + rr(-W - 2.5, 13, W * 2 + 5, 7, 3.5, g(claro(c.bo, 0.25))) + rr(-W - 2, 35.5, W * 2 + 15, 4.5, 2.2, 'fill="#fff6e6"') + linea(`M${W - 6},25l6,-2M${W - 4},30l6,-2`, '#ffffff', 2, 0.85) + '</g></g>';
 const ojo = (x, r) => `<ellipse cx="${x}" cy="64" rx="${r}" ry="${r + 2}" fill="#fff"/><ellipse cx="${x + 2.6}" cy="65" rx="${r * 0.62}" ry="${r * 0.74}" fill="#27122e"/><circle cx="${x + 5}" cy="61" r="${r * 0.27}" fill="#fff"/><circle cx="${x}" cy="69" r="${r * 0.13}" fill="#fff"/>`;
 const parche = `<path d="M80,60Q78,46 94,48Q109,50 109,64Q109,80 95,80Q82,79 80,60Z" fill="${c.o}"/><path d="M146,60Q148,47 134,48Q120,50 120,64Q120,79 132,79Q144,78 146,60Z" fill="${c.o}"/>`;
 const esp = (x) => linea(`M${x},64c0,-3 5,-3 5,1c0,5 -10,5 -10,-1c0,-8 15,-8 15,1c0,5 -3,8 -7,9`, ti, 2.8);
 const boca = `<path d="M96,88Q97,79 115,80Q133,79 134,88Q132,99 115,99Q98,99 96,88Z" fill="${c.hueso ? '#fff4dc' : k === 'nopal' ? '#d9f5a8' : c.p}"/>`;
 const cejas = c.dama ? linea('M82,53L77,48M87,50L84,44M142,53L147,48M137,50L140,44', '#2b1428', 3) : c.hueso ? '' : linea('M84,49L105,55M143,49L123,55', ti, 5.4);
 const centro = (s) => `<g transform="translate(102 191) scale(${c.e}) translate(-102 -191)">${s}</g>`;
 const cuello = rr(88, 92, 28, 16, 8, g(c.to || c.p));
 const cuerpo = `<path d="M${102 - sw},110Q${102 - sw},97 ${116 - sw},97H${88 + sw}Q${102 + sw},97 ${102 + sw},110C${102 + sw},130 ${102 + bw},136 ${102 + bw},152Q102,164 ${102 - bw},152C${102 - bw},136 ${102 - sw},130 ${102 - sw},110Z" ${g(c.to || c.p)}/>`
 + (c.to ? '' : linea(`M${106 - sw * 0.68},118q${sw * 0.34},10 ${sw * 0.68},1q${sw * 0.34},9 ${sw * 0.62},-1`, oscuro(c.p, 0.4), 2.6, 0.6) + linea('M104,130v8M94,131q4,3 7,0M108,131q4,3 7,0', oscuro(c.p, 0.4), 2.2, 0.45) + `<ellipse cx="${108 - sw * 0.6}" cy="109" rx="${sw * 0.2}" ry="3.4" fill="#fff" opacity=".45"/>`)
 + (c.torso ? c.torso() : '')
 + `<path d="M${101 - bw},147H${103 + bw}Q${105 + bw},158 ${98 + bw},162Q102,172 ${106 - bw},162Q${99 - bw},158 ${101 - bw},147Z" ${g(c.tr)}/>` + rr(100 - bw, 142, bw * 2 + 4, 9, 4.5, g('#ffc21f')) + `<ellipse cx="105" cy="146.500" rx="12" ry="8" ${g('#ffc21f')}/><ellipse cx="105" cy="146.500" rx="7" ry="4.400" fill="#fff0a8"/>`;
 const dentro = centro(
 `<g class="luc-cp"><path d="M${106 - sw},100C${72 - sw * 0.4},116 32,146 20,184Q33,178 43,188Q55,179 68,189Q82,180 96,188L132,150L${98 + sw},100Z" ${g(c.ca)}/>` + linea('M64,122Q46,152 43,184M80,130Q68,160 68,185', oscuro(c.ca, 0.45), 3.4, 0.5) + linea('M52,130Q36,152 30,174', '#ffffff', 3.4, 0.5) + '</g>'
 + (c.cola || '')
 + brazo(100 + sw * 0.8, 110, -50, -100, 'bf') + pierna(102 + bw * 0.55, -13, 'lf') + pierna(102 - bw * 0.52, 13, 'ln') + cuello + cuerpo
 + `<g class="luc-cp"><path d="M${108 - sw},99Q102,113 ${96 + sw},99L${98 + sw},106Q102,121 ${104 - sw},106Z" ${g(c.ca)}/><circle cx="107" cy="112" r="6" ${g('#ffc21f')}/></g>`
 + `<g transform="translate(102 102)"><g class="luc-h"><g transform="translate(-102 -102)">${c.atras ? c.atras(g) : ''}<ellipse cx="104" cy="62" rx="${rx}" ry="${ry}" ${g(c.m)}/>`
 + linea(`M${104 + rx * 0.5},${(62 + ry * 0.8).toFixed(1)}Q${104 + rx * 0.9},${62 + ry * 0.55} ${104 + rx * 0.94},${62 + ry * 0.12}`, claro(c.m, 0.6), 2.6, 0.55)
 + (c.cara ? c.cara(g) : '') + parche + (c.hocico ? '' : boca)
 + linea(`M${104 - rx * 0.76},${62 - ry * 0.3}Q${104 - rx * 0.62},${62 - ry * 0.68} ${104 - rx * 0.3},${62 - ry * 0.82}`, '#ffffff', 6.5, 0.62) + `<circle cx="${104 - rx * 0.8}" cy="${62 - ry * 0.06}" r="3.2" fill="#fff" opacity=".62"/>`
 + `<g class="luc-c0">${ojo(97, 10.5)}${ojo(131, 9.8)}${cejas}${c.hueso ? linea('M99,89Q115,99 131,89M104,87v8M110,89v8M116,90v8M122,89v8M127,87v7', '#251d38', 2.6) : forma('M103,87Q116,91 128,86Q126,97 115,97Q105,97 103,87Z', '#6e1530') + forma('M105,88Q116,92 126,87.5L125,91Q116,95 106,91.5Z', '#ffffff')}</g>`
 + `<g class="luc-c1" opacity="0">${linea('M88,56L102,64L88,72M140,56L126,64L140,72', ti, 5)}<ellipse cx="116" cy="90" rx="8" ry="7" fill="#6e1530"/><ellipse cx="116" cy="94" rx="5" ry="2.6" fill="#ff7f95"/></g>`
 + `<g class="luc-c2" opacity="0">${esp(95)}${esp(132)}${linea('M103,90q4,-5 8,0t8,0t8,0', '#6e1530', 3.4)}<path d="M117,91h9v5a4.5,4.5 0 0 1 -9,0Z" fill="#ff7f95"/></g>`
 + `<g class="luc-c3" opacity="0">${linea('M86,68Q95,53 104,68M124,68Q132,53 141,68', ti, 5)}${forma('M100,84Q115,89 131,83Q130,100 115,100Q102,100 100,84Z', '#6e1530')}${forma('M102,85.5Q115,90 129,84.5L128,88.5Q115,93 103,89Z', '#ffffff')}<ellipse cx="116" cy="96.5" rx="7" ry="3" fill="#ff7f95"/></g></g></g></g>`
 + brazo(102 - sw * 0.82, 112, 25, -130, 'bn'));
 return `<svg class="luc-s" viewBox="0 0 200 200" width="100%" height="100%" overflow="visible" aria-hidden="true" focusable="false"><defs>${defs}</defs>${dentro}</svg>`;
};

/* ---------- estilo ---------- */
export const CSS = `
.luc-e{position:relative;width:100%;height:min(230px,34dvh);font-size:min(23px,3.4dvh);line-height:1;overflow:hidden;border-radius:24px;isolation:isolate;contain:strict;background:radial-gradient(90% 80% at 50% 34%,#b5348f 0,#5b1b78 46%,#22103f 100%);user-select:none;-webkit-user-select:none;font-family:Poppins,system-ui,sans-serif}
.luc-e *{box-sizing:border-box}
.luc-e svg{display:block}
.luc-s{overflow:visible}
.luc-m,.luc-p,.luc-x{position:absolute;inset:0}
.luc-esc{z-index:0;isolation:isolate}.luc-ef{z-index:1}
.luc-m{transform-origin:50% 84%;transform:scale(1.04);will-change:transform}
.luc-p{will-change:transform;pointer-events:none}
.luc-luz{position:absolute;top:-1em;width:5em;height:9.4em;transform-origin:50% 0;background:linear-gradient(#fff6c8,rgba(255,220,130,0) 92%);clip-path:polygon(42% 0,58% 0,100% 100%,0 100%);opacity:.36;animation:luc-luz 5.2s ease-in-out infinite alternate}
.luc-foco{position:absolute;top:-.34em;width:1.5em;height:.9em;border-radius:.3em .3em .75em .75em;background:radial-gradient(circle at 50% 85%,#fffbe0 0 26%,#ffd95e 46%,#5b5470 50%,#2a2440)}
.luc-pub{position:absolute;left:0;width:100%;height:3.9em}
.luc-pub i{position:absolute;inset:0;animation:luc-pub 1s ease-in-out infinite alternate}
.luc-pub i+i{animation-duration:.74s;animation-delay:-.4s}
.luc-ring{position:absolute;inset:0;width:100%;height:100%}
.luc-poste{position:absolute;top:36.5%;width:.72em;height:3.7em;margin-left:-.36em;border-radius:.36em;background:linear-gradient(90deg,#ff9ac2,#f0307f 40%,#8d0f4d)}
.luc-poste:before{content:"";position:absolute;left:50%;top:-.52em;width:.98em;height:.98em;margin-left:-.49em;border-radius:50%;background:radial-gradient(circle at 34% 28%,#fffbe0 0 12%,#ffd43b 40%,#c47a00)}
.luc-poste:after{content:"";position:absolute;left:-.12em;right:-.12em;top:.75em;height:.34em;border-radius:.2em;background:linear-gradient(#fff,#d5cfe8);box-shadow:0 .9em 0 #e9e4f6,0 1.8em 0 #e9e4f6}
.luc-som{position:absolute;left:0;top:81.4%;width:4.3em;height:.86em;margin-left:-2.15em;border-radius:50%;background:radial-gradient(closest-side,rgba(40,8,50,.62),rgba(40,8,50,.4) 55%,rgba(40,8,50,0))}
.luc-f{position:absolute;left:0;bottom:14.2%;width:5.5em;height:5.5em;margin-left:-2.75em}
.luc-v{transform:scaleX(-1)}
.luc-g,.luc-i{position:absolute;inset:0}
.luc-g{transform-origin:50% 60%;will-change:transform}
.luc-i{transform-origin:50% 95%;animation:luc-resp .62s ease-in-out infinite alternate}
.luc-v .luc-i{animation-delay:-.3s}
.luc-fx{position:absolute;width:3.5em;height:3.5em;margin:-1.75em 0 0 -1.75em;opacity:0;pointer-events:none}
.luc-polvo{position:absolute;width:1.1em;height:1.1em;margin:-.55em 0 0 -.55em;border-radius:50%;background:radial-gradient(circle at 36% 30%,#fff,#e3cdf0);opacity:0}
.luc-num{position:absolute;left:50%;top:4%;width:5.4em;height:5.4em;margin-left:-2.7em;opacity:0}
.luc-oro{position:absolute;top:-6%;width:8.6em;height:9.4em;margin-left:-4.3em;background:linear-gradient(rgba(255,246,190,.95),rgba(255,214,90,.16));clip-path:polygon(40% 0,60% 0,100% 100%,0 100%);opacity:0}
.luc-conf{position:absolute;top:-.6em;width:.42em;height:.62em;border-radius:.14em;opacity:0}
.luc-aro{position:absolute;top:0;left:0;width:3.6em;height:1.5em;margin-left:-1.8em;opacity:0}
.luc-aro b{position:absolute;inset:0;animation:luc-orb 1.5s linear infinite}
.luc-aro b+b{animation-delay:-.5s}.luc-aro b+b+b{animation-delay:-1s}
.luc-aro svg{position:absolute;left:50%;top:50%;width:.95em;height:.95em;margin:-.47em}
.luc-q .luc-luz,.luc-q .luc-pub i,.luc-q .luc-i,.luc-q .luc-aro b{animation:none}
.luc-q .luc-aro b{transform:translate(-1.3em,.1em)}.luc-q .luc-aro b+b{transform:translate(0,-.35em)}.luc-q .luc-aro b+b+b{transform:translate(1.3em,.1em)}
@keyframes luc-luz{from{transform:rotate(-11deg)}to{transform:rotate(13deg)}}
@keyframes luc-pub{from{transform:translateY(.1em)}to{transform:translateY(-.12em)}}
@keyframes luc-resp{from{transform:scale(1,1)}to{transform:scale(1.018,.972)}}
@keyframes luc-orb{0%{transform:translate(-1.4em,0) scale(.85)}25%{transform:translate(0,.42em) scale(1.1)}50%{transform:translate(1.4em,0) scale(.85)}75%{transform:translate(0,-.42em) scale(.6)}100%{transform:translate(-1.4em,0) scale(.85)}}
`;

/* ---------- escenario ---------- */
const azar = (s) => { let a = (Number(s) | 0) ^ 0x5bd1e995; const f = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f(); return f; };

const fila = (al, y, r, col, luz) => { let s = ''; const N = (v) => v.toFixed(1), rama = (...p) => p.map((v) => typeof v === 'string' ? v : N(v)).join(' ');
 for (let x = -6; x < 350; x += r * 1.95 + al() * r * 0.5) { const h = y + al() * 7, q = al(), P = (a) => x + r * a, H = (a) => h + r * a;
 if (q > 0.2 && q < 0.5) s += linea(rama('M', P(-1), H(1.3), 'L', P(-1.25), H(-1.1), 'M', P(1), H(1.3), 'L', P(1.2), H(-1.2)), luz, r * 0.46 + 1.6) + linea(rama('M', P(-1), H(1.3), 'L', P(-1.25), H(-1.1), 'M', P(1), H(1.3), 'L', P(1.2), H(-1.2)), col, r * 0.46);
 s += `<path d="${rama('M', P(-1.05), 100, 'V', H(1.9), 'Q', P(-1), H(0.95), x, H(0.95), 'Q', P(1), H(0.95), P(1.05), H(1.9), 'V', 100, 'Z')}" fill="${col}"/><circle cx="${N(x)}" cy="${N(h)}" r="${N(r * 0.8)}" fill="${col}" stroke="${luz}" stroke-width="1.2"/>`;
 if (q < 0.2) s += `<path d="${rama('M', P(-0.7), H(-0.4), 'C', P(-0.6), H(-1.7), P(0.6), H(-1.7), P(0.7), H(-0.4), 'Q', P(1.4), H(-0.5), P(1.7), H(-0.9), 'Q', P(1.5), H(0.05), x, H(0.05), 'Q', P(-1.5), H(0.05), P(-1.7), H(-0.9), 'Q', P(-1.4), H(-0.5), P(-0.7), H(-0.4), 'Z')}" fill="${col}" stroke="${luz}" stroke-width="1.2"/>`; } return s; };

const estallido = (t, c1, c2, n) => `<svg viewBox="-50 -50 100 100" width="100%" height="100%" overflow="visible" aria-hidden="true">${estrella(0, 0, 43, '#5a1030', 0.12, 11, 0.7)}${estrella(0, 0, 38, c1, 0.12, 11, 0.7)}${estrella(0, 0, 27, c2, 0.3, 11, 0.76)}<text x="0" y="8.5" text-anchor="middle" font-size="${n}" font-weight="900" fill="#fff" stroke="#5a1030" stroke-width="7" stroke-linejoin="round" style="paint-order:stroke" transform="rotate(-8)">${t}</text></svg>`;

/* poses: [hombro, codo] del brazo cercano y del lejano, piernas cercana y lejana, cabeza */
const PO = {
 guardia: [25, -130, -50, -100, 13, -13, 0], candado: [-72, -22, -84, -14, 24, -16, -5], gloria: [146, 12, -146, -12, 14, -14, -4],
 empuja: [-88, -4, -94, 0, 30, -22, 5], atras: [30, -150, -8, -150, 18, -8, -9], flota: [118, 24, -124, -24, 34, -36, 8],
 vuela: [-168, 0, -178, 0, 6, -6, -14], plancha: [104, 0, -104, 0, 18, -18, -8], tirado: [112, 14, -108, -14, 20, -20, 4],
 carga: [-190, 0, -172, 0, 20, -20, -6], corre1: [42, -95, -58, -85, 36, -36, 4], corre2: [-45, -95, 34, -85, -32, 32, 4],
 cansado: [8, -14, -12, -12, 15, -15, 9], agacha: [48, -60, -40, -70, 20, -24, 8], golpea: [-96, 0, 24, -120, 32, -26, 6],
};
const SUAVE = 'cubic-bezier(.45,0,.35,1)', SALE = 'cubic-bezier(.16,.8,.3,1)', ENTRA = 'cubic-bezier(.55,0,.9,.5)';
const YO = [33, 67];

/* guion: lista de cuadros clave por luchador, más cámara, golpes y sonidos. No usa «gana» antes de FIN */
const guion = (ms, sem, gana) => {
 const al = azar(sem), F = ms >= 5000 ? ms - 2200 : ms * 0.7, qf = (ms - F) / 2200;
 const cl = [[], []], cam = [], fx = [], so = [], pv = [];
 const pon = (i, t, o) => { const l = cl[i], a = l[l.length - 1] || { t: -1, x: 50, y: 0, r: 0, d: 1, sx: 1, sy: 1, p: 'guardia', c: 0, z: 1, e: SUAVE }; l.push({ ...a, sx: 1, sy: 1, e: SUAVE, ...o, ...(o.x === undefined ? {} : { x: i ? 100 - o.x : o.x }), t: Math.max(t, a.t + 1) }); };
 const X = (i, x) => i ? 100 - x : x;
 const corre = (i, t0, t1, x0, x1, d) => { const n = Math.max(2, Math.round((t1 - t0) / 95)); for (let j = 0; j <= n; j++) pon(i, t0 + (t1 - t0) * j / n, { x: x0 + (x1 - x0) * j / n, y: j % 2 && j < n ? -3 : 0, r: 9, d, p: j % 2 ? 'corre1' : 'corre2', e: 'linear' }); };
 const golpe = (t, x, y, txt, tipo = 0, fuerte = 1) => { fx.push({ t, x, y, txt, tipo }); so.push([t, 'golpe']); cam.push([t, 'q', fuerte]); };
 const zoom = (t, s, x = 0) => cam.push([t, s, x]);

 /* entran */
 zoom(0, 1.03);
 for (const i of [0,1]) {const m = i * 90;corre(i,0,560+m,-22,31,1);pon(i,640+m,{x:33,r:0,p:'agacha',sx:1.07,sy:0.92});pon(i,800+m,{p:'gloria',c:3,y:-4,e:SALE});pon(i,960,{p:'gloria',c:3,y:0});pon(i,1120,{p:'guardia',c:0});}
 so.push([1100,'campana']);

 /* jugadas */
 const llave = (t,yo) => {const s = al() < 0.5 ? 1 :-1;zoom(t,1.05);zoom(t+380,1.2);zoom(t+950,1.22);zoom(t+1200,1.06);
 for (const i of [0,1]) {const k = i === yo ? 1 :-1;pon(i,t,{x:33,p:'atras'});pon(i,t+220,{x:39,p:'candado',r:9,c:0,e:ENTRA});
 [[420,5],[620,-4],[820,6],[980,-2]].forEach(([q,m],j) => pon(i,t+q,{x:39+k * s * m,r:9+k * s * m * 0.9,y:0,p:'candado',c:(k * s * m < 0) ? 1 :0,sy:j % 2 ? 0.97 :1}));
 pon(i,t+1130,{x:30,r:-8,p:'flota',c:1,y:-3,e:SALE});pon(i,t+1200,{x:33,r:0,y:0,p:'guardia',c:0});}
 golpe(t+225,50,25,'¡ZAS!',1,0.6);return 1200;};
 const empuje = (t,yo) => {const tu = 1 - yo;zoom(t,1.06);zoom(t+300,1.13);
 pon(yo,t,{x:33});pon(yo,t+190,{x:30,r:-9,p:'atras'});pon(yo,t+310,{x:47,r:13,p:'empuja',e:ENTRA});pon(yo,t+520,{x:47,r:8});pon(yo,t+800,{x:33,r:0,p:'guardia'});
 pon(tu,t+290,{x:33,p:'guardia'});pon(tu,t+340,{x:29,r:-10,p:'flota',c:1,e:SALE});pon(tu,t+560,{x:21,r:-18,y:0,p:'flota',c:1,e:SALE});pon(tu,t+690,{x:22,r:6,p:'cansado',c:2});pon(tu,t+800,{x:28,r:0,p:'guardia',c:0});pon(tu,t+850,{x:33});
 golpe(t+312,X(yo,60),25,'¡PUM!',0);return 860;};
 const cargada = (t,yo) => {const tu = 1 - yo;zoom(t,1.05);zoom(t+420,1);zoom(t+760,1);
 pon(yo,t,{x:33});pon(yo,t+200,{x:46,p:'agacha',sy:0.9,sx:1.06});pon(yo,t+430,{x:46,p:'carga',e:SALE,z:1});pon(yo,t+560,{x:43,r:-4});pon(yo,t+700,{x:48,r:5});pon(yo,t+810,{x:51,r:14,p:'empuja',e:ENTRA});pon(yo,t+1050,{x:40,r:0,p:'gloria',c:3});pon(yo,t+1280,{x:33,p:'guardia',c:0});
 pon(tu,t+190,{x:33,c:0});pon(tu,t+250,{x:42,c:1,p:'flota',z:3});pon(tu,t+440,{x:54,y:-36,r:-88,e:SALE});pon(tu,t+560,{x:57,y:-36,r:-94});pon(tu,t+700,{x:52,y:-36,r:-84});pon(tu,t+800,{x:40,y:-31,r:-120,e:ENTRA});pon(tu,t+930,{x:28,y:4,r:-90,p:'tirado',e:'linear',sx:0.94,sy:1.05});pon(tu,t+1010,{y:-2,r:-84});pon(tu,t+1090,{y:5,r:-90,c:2});pon(tu,t+1280,{x:30,y:0,r:-8,p:'cansado',c:2,z:1});pon(tu,t+1380,{x:33,r:0,p:'guardia',c:0});
 so.push([t+430,'uy']);golpe(t+932,X(yo,74),40,'¡PAF!',2,1.3);pv.push([t+932,X(yo,75)]);return 1400;};
 const cuerdas = (t,yo) => {const tu = 1 - yo,giro = al() < 0.5;zoom(t,1.06);zoom(t+330,1);zoom(t+700,1.1);zoom(t+1150,1.05);
 pon(yo,t,{x:33});corre(yo,t+80,t+340,31,15,-1);pon(yo,t+420,{x:10,y:0,r:-16,d:-1,p:'flota',c:0,sx:0.88,sy:1.05,e:SALE});pon(yo,t+490,{x:14,d:1,r:8,p:'corre1',e:ENTRA});corre(yo,t+500,t+680,17,36,1);
 pon(yo,t+790,{x:50,y:-11,r:66,p:'vuela',c:0,e:'linear',z:3});pon(yo,t+960,{x:53,y:5,r:88,p:'plancha',e:ENTRA});pon(yo,t+1160,{x:42,y:0,r:20,p:'agacha'});pon(yo,t+1320,{x:33,r:0,p:'guardia',z:1});
 pon(tu,t+500,{x:33});pon(tu,t+760,{x:32,r:-5,p:'atras',c:1});
 if (giro) {pon(tu,t+800,{x:30,p:'flota'});pon(tu,t+930,{x:24,y:-20,r:-190,e:SALE});pon(tu,t+1070,{x:18,y:0,r:-360,e:ENTRA,p:'agacha',sy:0.88,sx:1.08});pon(tu,t+1071,{x:18,r:0,c:2,sy:0.88,sx:1.08});pon(tu,t+1230,{x:20,p:'cansado'});}
 else {pon(tu,t+800,{x:30,p:'flota'});pon(tu,t+950,{x:28,y:5,r:-90,p:'tirado',e:ENTRA});pon(tu,t+1030,{y:1,r:-82});pon(tu,t+1100,{y:5,r:-90,c:2});pon(tu,t+1290,{x:24,y:0,r:-4,p:'cansado'});}
 pon(tu,t+1420,{x:33,r:0,p:'guardia',c:0});
 fx.push({t:t+400,x:X(yo,14),y:27,txt:'¡TOING!',tipo:1});golpe(t+795,X(yo,62),25,'¡ZAS!',0,1.2);pv.push([t+960,X(yo,74)]);return 1440;};
 const esquina = (t,yo) => {const tu = 1 - yo;zoom(t,1.05);zoom(t+420,1);zoom(t+1150,1);zoom(t+1300,1.12);zoom(t+1650,1.05);
 pon(yo,t,{x:33});corre(yo,t+60,t+280,31,17,-1);pon(yo,t+380,{x:15,y:-14,d:-1,r:0,p:'agacha',e:SALE});pon(yo,t+500,{x:17,y:-32,p:'corre1',e:SALE});pon(yo,t+590,{x:17,y:-32,d:1,p:'agacha'});pon(yo,t+710,{p:'gloria',c:3,e:SALE});pon(yo,t+880,{p:'gloria',c:3});pon(yo,t+990,{p:'agacha',c:0,sy:0.9,sx:1.06,r:8,z:3});
 pon(yo,t+1170,{x:36,y:-35,r:42,p:'vuela',e:SALE});pon(yo,t+1330,{x:58,y:-8,r:88,p:'plancha',e:ENTRA});pon(yo,t+1440,{x:58,y:0,r:88});pon(yo,t+1640,{x:43,y:0,r:10,p:'agacha'});pon(yo,t+1780,{x:33,r:0,p:'guardia',z:1});
 pon(tu,t+120,{x:34,r:0,p:'cansado',c:2});pon(tu,t+420,{x:37,r:7});pon(tu,t+720,{x:34,r:-7});pon(tu,t+1020,{x:37,r:5});pon(tu,t+1180,{x:38,r:-4,p:'flota',c:1});pon(tu,t+1290,{x:38,r:-14});pon(tu,t+1400,{x:34,y:5,r:-90,p:'tirado',e:ENTRA});pon(tu,t+1600,{c:2,y:5,r:-88});pon(tu,t+1780,{x:33,y:0,r:-4,p:'cansado'});pon(tu,t+1860,{r:0,p:'guardia',c:0});
 so.push([t+720,'uy']);golpe(t+1330,X(yo,63),30,'¡CUAS!',2,1.5);pv.push([t+1340,X(yo,63)]);return 1880;};

 const quien = al() < 0.5 ? 0 : 1, orden = al() < 0.5 ? [quien, 1 - quien, quien] : [quien, 1 - quien, 1 - quien];
 const jug = [[al() < 0.5 ? empuje : cargada, orden[0]], [cuerdas, orden[1]], [esquina, orden[2]]];
 for (let i = 2; i > 0; i--) { const j = Math.floor(al() * (i + 1)); [jug[i], jug[j]] = [jug[j], jug[i]]; }
 let t = 1160; t += llave(t, quien); for (const [f, q] of jug) t += f(t, q);

 /* encoge o estira lo anterior para caber justo antes del suspenso */
 const mide = t, S = F - 560 * Math.min(1, F / 6800), q = S / mide;
 for (const l of cl) for (const k of l) k.t *= q; for (const k of fx) k.t *= q; for (const l of [so, cam, pv]) for (const k of l) k[0] *= q;

 /* suspenso: los dos cansados, frente a frente */
 zoom(S, 1.06); zoom(F - 60, 1.24); for (const i of [0, 1]) { pon(i, S, { x: 33, r: 0, y: 0, p: 'guardia', c: 0 }); pon(i, S + (F - S) * 0.4, { x: 36, p: 'cansado', sy: 0.95 }); pon(i, S + (F - S) * 0.75, { x: 35, p: 'cansado' }); pon(i, F, { x: 34, p: 'atras', r: -5 }); }

 /* final: aquí se decide */
 const G = gana ? 1 : 0, P = 1 - G, f = (m) => F + m * qf;
 zoom(f(60), 1.22); zoom(f(300), 1.12); zoom(f(560), 1); zoom(f(800), 1); zoom(f(900), 1.16); zoom(f(1650), 1.2); zoom(f(1950), 1.05); zoom(ms, 1.05);
 pon(G,f(170),{x:43,r:12,p:'golpea',c:0,e:ENTRA});pon(P,f(165),{x:40,r:9,p:'golpea',e:ENTRA});
 pon(G,f(330),{x:44,r:8,p:'golpea'});pon(P,f(290),{x:36,y:-15,r:-50,p:'flota',c:1,e:SALE});pon(P,f(430),{x:34,y:5,r:-90,p:'tirado',e:ENTRA});pon(P,f(500),{y:1,r:-84});pon(P,f(570),{x:33,y:5,r:-90,c:2});
 pon(G,f(520),{x:38,r:0,p:'agacha',sy:0.86,sx:1.08,z:3});pon(G,f(700),{x:48,y:-33,r:38,p:'vuela',e:SALE});pon(G,f(860),{x:55,y:-12,r:82,p:'plancha',e:ENTRA});
 pon(P,f(850),{x:33,y:5,r:-90,c:2});pon(P,f(890),{y:6,r:-90,c:1,sx:1.05,sy:0.96});
 pon(G,f(950),{y:-16,r:78});pon(G,f(1030),{y:-12,r:82});
 for (const m of [1000,1290,1580]) {pon(P,f(m),{y:5,r:-90,p:'tirado'});pon(P,f(m+130),{y:4,r:-86,p:'flota'});}
 pon(P,f(1760),{x:33,y:5,r:-90,p:'tirado',c:2});
 pon(G,f(1660),{x:55,y:-12,r:82});pon(G,f(1830),{x:34,y:-12,r:10,p:'agacha',c:0,e:SALE});pon(G,f(1950),{x:27,y:0,r:0,p:'agacha',sy:0.88,sx:1.07,c:3,e:ENTRA});pon(G,f(2080),{x:27,y:-5,p:'gloria',c:3,e:SALE});pon(P,f(2080),{x:29,y:5,r:-90,c:2});pon(G,ms,{x:27,y:0,p:'gloria',c:3});pon(P,ms,{x:29});
 golpe(f(172),50,25,'¡PUM!',0,1.3);pv.push([f(430),X(G,68)]);golpe(f(862),X(G,70),24,'¡PLANCHA!',2,1.8);pv.push([f(866),X(G,64)]);so.push([f(440),'uy']);
 const nums = [1000, 1290, 1580].map(f); for (const n of nums) so.push([n, 'golpe']); so.push([f(1800), 'campana'], [f(1960), 'aplauso']);
 return { cl, cam, fx, so, pv, nums, F, S, G, fin: f(1950) };
};

export const lucha = (caja, d) => {
 const { a, b, gana = 0, ms = 9000, ya = 0, sem = 1, suena, quieto } = d || {};
 const n = ++cuenta, doc = caja.ownerDocument, g = guion(ms, sem, gana), al = azar(sem + 77), nom = (k) => (L[k] || L.tigre).n;
 const anims = [], relojes = []; let vivo = true, visto = false, ronda = 0;
 const t0 = Date.now() - ya;

 const cuerda = (y, y2, c) => `<path d="M9,${y}H91" stroke="${oscuro(c, 0.45)}" stroke-width="6"/><path d="M9,${y}H91" stroke="${c}" stroke-width="4"/><path d="M9,${y - 0.4}H91" stroke="${claro(c, 0.65)}" stroke-width="1.3"/><path d="M9,${y}L-6,${y2}M91,${y}L106,${y2}" stroke="${oscuro(c, 0.45)}" stroke-width="7"/><path d="M9,${y}L-6,${y2}M91,${y}L106,${y2}" stroke="${c}" stroke-width="5"/>`;
 const luch = (k, i) => `<div class="luc-p" data-p="${i}"><div class="luc-f${i ? ' luc-v' : ''}"><div class="luc-g"><div class="luc-i">${luchador(k)}</div></div></div></div>`;
 const colores = ['#ffd43b', '#ff4f9a', '#29d3e6', '#7ee04b', '#ffffff', '#ff8a1c'];
 caja.innerHTML = `<div class="luc-e${quieto ? ' luc-q' : ''}" role="img" aria-label="Lucha libre: ${nom(a)} contra ${nom(b)}"><div class="luc-m">
<div class="luc-luz" style="left:2%"></div><div class="luc-luz" style="left:38%;animation-delay:-2s;animation-duration:6.4s"></div><div class="luc-luz" style="left:70%;animation-delay:-3.6s"></div>
<div class="luc-foco" style="left:10%"></div><div class="luc-foco" style="left:46%"></div><div class="luc-foco" style="left:80%"></div>
<div class="luc-pub" style="top:28%"><i><svg viewBox="0 0 340 60" width="100%" height="100%" preserveAspectRatio="xMidYMin slice">${fila(al, 12, 9.5, '#7a2a86', '#c65fc0')}</svg></i><i><svg viewBox="0 0 340 60" width="100%" height="100%" preserveAspectRatio="xMidYMin slice">${fila(al, 27, 12.5, '#451560', '#8b3a9c')}</svg></i></div>
<svg class="luc-ring" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="luc${n}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9c8f2"/><stop offset=".35" stop-color="#fff7ea"/><stop offset="1" stop-color="#ffe3b8"/></linearGradient><linearGradient id="luc${n}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4f9a"/><stop offset="1" stop-color="#8d0f4d"/></linearGradient></defs>
<path d="M8,66H92L112,92H-12Z" fill="url(#luc${n}m)"/><ellipse cx="50" cy="80" rx="27" ry="8" fill="none" stroke="#ff9fc6" stroke-width="5" vector-effect="non-scaling-stroke" opacity=".6"/><path d="M-12,91.500H112V101H-12Z" fill="url(#luc${n}f)"/><path d="M-12,92.300H112" stroke="#ffd43b" stroke-width="4" vector-effect="non-scaling-stroke"/><g fill="none" class="luc-c">${(cuerda(43, 38, '#ff4f9a') + cuerda(51.5, 50, '#ffffff') + cuerda(60, 63, '#21c7b8')).replace(/<path /g, '<path vector-effect="non-scaling-stroke" ')}</g></svg>
<div class="luc-poste" style="left:9%"></div><div class="luc-poste" style="left:91%"></div>
<div class="luc-x luc-esc"><div class="luc-oro" style="left:${g.G ? 73 : 27}%"></div><div class="luc-p" data-s="0"><div class="luc-som"></div></div><div class="luc-p" data-s="1"><div class="luc-som"></div></div>${luch(a, 0)}${luch(b, 1)}</div>
<div class="luc-x luc-ef">${g.pv.map(([, x]) => [0, 1, 2, 3].map(() => `<div class="luc-polvo" style="left:${x}%;top:82%"></div>`).join('')).join('')}${g.fx.map((q) => `<div class="luc-fx" style="left:${Math.min(80, Math.max(20, q.x))}%;top:${q.y}%">${estallido(q.txt, ['#ffb800', '#29d3e6', '#ff4f9a'][q.tipo], ['#ffe45c', '#c9fbff', '#ffb3d4'][q.tipo], q.txt.length > 7 ? 20 : q.txt.length > 6 ? 24 : 30)}</div>`).join('')}<div class="luc-aro" style="left:${g.G ? 16 : 84}%;top:49%">${`<b><svg viewBox="-12 -12 24 24">${estrella(0, 0, 10, '#c47a00')}${estrella(0, -0.6, 8, '#ffe04a')}</svg></b>`.repeat(3)}</div></div></div>
${[1, 2, 3].map((q) => `<div class="luc-num" style="left:${g.G ? 74 : 26}%"><svg viewBox="0 0 100 100" width="100%" height="100%" overflow="visible"><defs><linearGradient id="luc${n}n${q}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbd0"/><stop offset=".5" stop-color="#ffd92e"/><stop offset="1" stop-color="#ff8a00"/></linearGradient></defs><text x="50" y="80" text-anchor="middle" font-size="88" font-weight="900" fill="#5a1030" stroke="#5a1030" stroke-width="17" stroke-linejoin="round">${q}</text><text x="50" y="76" text-anchor="middle" font-size="88" font-weight="900" fill="url(#luc${n}n${q})" stroke="#fff" stroke-width="5" stroke-linejoin="round" style="paint-order:stroke">${q}</text></svg></div>`).join('')}
${quieto ? '' : Array.from({ length: 16 }, (_, i) => `<div class="luc-conf" style="left:${(3 + i * 6.1).toFixed(0)}%;background:${colores[i % 6]}"></div>`).join('')}</div>`;

 const esc = caja.firstElementChild, $ = (s, r = esc) => r.querySelector(s), $$ = (s, r = esc) => [...r.querySelectorAll(s)];
 const an = (el, kf, o) => { if (!el || !el.animate) return; const x = el.animate(kf, { fill: 'both', ...o }); x.currentTime = Math.max(0, Date.now() - t0); anims.push(x); };
 /* pista: convierte cuadros en animación; e es la curva para LLEGAR a cada cuadro */
 const pista = (el, l, f) => { const kf = l.map((k, i) => ({ offset: Math.min(1, Math.max(0, k.t / ms)), ...f(k), easing: l[i + 1] ? (l[i + 1].e || 'linear') : 'linear' })); kf[0].offset = 0; kf[kf.length - 1].offset = 1; an(el, kf, { duration: ms }); };

 /* con menos movimiento: cuadros fijos que cambian con fundido */
 let cl = g.cl;
 if (quieto) {
 const F = g.F, q = (ms - F) / 2200, i1 = al() < 0.5 ? 0 : 1, m = (i, o) => ({ x: i ? 67 : 33, y: 0, r: 0, d: 1, sx: 1, sy: 1, p: 'guardia', c: 0, z: 1, ...o, ...(o && o.x !== undefined ? { x: i ? 100 - o.x : o.x } : {}) });
 const dos = (y, f1, f2) => [0, 1].map((i) => m(i, i === y ? f1 : f2)), G = g.G;
 const cae = { x: 28, y: 5, r: -90, p: 'tirado', c: 1 };
 const esce = [[0, dos(0, { p: 'gloria', c: 3 }, { p: 'gloria', c: 3 })], [0.17, dos(0, { x: 38, p: 'candado', r: 8 }, { x: 38, p: 'candado', r: 8 })], [0.37, dos(i1, { x: 44, p: 'empuja', r: 10 }, { x: 22, p: 'flota', r: -14, c: 1 })], [0.58, dos(1 - i1, { x: 30, p: 'gloria', c: 3 }, cae)], [0.79, dos(i1, { x: 30, p: 'gloria', c: 3 }, cae)]].map(([t, e]) => [t * g.S, e]);
 esce.push([g.S, dos(0, { x: 36, p: 'cansado' }, { x: 36, p: 'cansado' })], [F + 350 * q, dos(G, { x: 55, y: -12, r: 82, p: 'plancha', z: 3 }, { x: 33, y: 5, r: -90, p: 'tirado', c: 1 })], [F + 1850 * q, dos(G, { x: 27, p: 'gloria', c: 3 }, { x: 29, y: 5, r: -90, p: 'tirado', c: 2 })]);
 cl = [0, 1].map((i) => esce.map(([t, e]) => ({ ...e[i], t, e: 'step-end' })).concat({ ...esce[7][1][i], t: ms, e: 'step-end' }));
 const kf = [{ offset: 0, opacity: 1 }]; esce.slice(1).forEach(([t]) => kf.push({ offset: (t - 130) / ms, opacity: 1 }, { offset: (t - 5) / ms, opacity: 0 }, { offset: (t + 5) / ms, opacity: 0 }, { offset: (t + 170) / ms, opacity: 1 })); kf.push({ offset: 1, opacity: 1 }); an($('.luc-esc'), kf, { duration: ms });
 }

 /* cuerpos */
 for (const i of [0,1]) {
 const p = $(`[data-p="${i}"]`), l = cl[i], g1 = (v) => ({ transform: `rotate(${v}deg)` });
 pista(p, l, (k) => ({ transform: `translate(${k.x.toFixed(2)}%,${k.y.toFixed(2)}%)` }));
 pista($('.luc-g', p), l, (k) => ({ transform: `scaleX(${k.d}) rotate(${k.r.toFixed(1)}deg) scale(${k.sx},${k.sy})` }));
 ['bn', 'bnc', 'bf', 'bfc', 'ln', 'lf', 'h'].forEach((c, j) => pista($('.luc-' + c, p), l, (k) => g1(PO[k.p][j])));
 const pasos = (el, f) => an(el, l.map((k, j) => ({ offset: j === 0 ? 0 : j === l.length - 1 ? 1 : Math.min(1, k.t / ms), ...f(k), easing: 'step-end' })), { duration: ms });
 [0, 1, 2, 3].forEach((c) => pasos($('.luc-c' + c, p), (k) => ({ opacity: k.c === c ? 1 : 0 })));
 pasos(p, (k) => ({ zIndex: k.z }));
 pista($(`[data-s="${i}"]`), l, (k) => ({ transform: `translate(${k.x.toFixed(2)}%,0)` }));
 pista($(`[data-s="${i}"] .luc-som`), l, (k) => { const s = Math.max(0.5, 1 + Math.min(0, k.y) / 70) * (Math.abs(k.r % 360) > 60 && k.y > -9 ? 1.22 : 1); return { transform: `scale(${s.toFixed(2)})`, opacity: Math.max(0.4, 1 + Math.min(0, k.y) / 55) }; });
 /* la capa se va con la campana */
 const cp = 1080 * Math.min(1, ms / 9000);
 $$('.luc-cp', p).forEach((e) => an(e, quieto ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, transform: 'translate(0,0) rotate(0deg)' }, { opacity: 1, transform: 'translate(-26px,-22px) rotate(12deg)', offset: 0.45 }, { opacity: 0, transform: 'translate(-90px,-8px) rotate(34deg)' }], { delay: cp, duration: 420, easing: 'ease-out' }));
 if (!quieto && i === g.G) an($('.luc-i', p), [{ transform: 'translateY(0) scale(1.05,.94)' }, { transform: 'translateY(-7%) scale(.98,1.03)', offset: 0.5, easing: 'ease-in' }, { transform: 'translateY(0) scale(1.05,.94)' }], { delay: ms + 60, duration: 620, iterations: Infinity, easing: 'ease-out', fill: 'none' });
 }

 /* cámara */
 if (!quieto) {
 const base = g.cam.filter((c) => c[1] !== 'q').sort((p, q) => p[0] - q[0]), en = (t) => { let j = 0; while (j < base.length - 1 && base[j + 1][0] <= t) j++; const p = base[j], q = base[j + 1] || p, w = q[0] > p[0] ? Math.min(1, Math.max(0, (t - p[0]) / (q[0] - p[0]))) : 0; return p[1] + (q[1] - p[1]) * w; };
 const ks = base.map((c) => ({ t: c[0], s: c[1], x: 0, y: 0 }));
 for (const [t, , f] of g.cam.filter((c) => c[1] === 'q')) [[0, 0, 0], [45, -0.7, 1.1], [100, 0.6, -0.7], [160, -0.35, 0.5], [230, 0, 0]].forEach(([m, x, y]) => ks.push({ t: t + m, s: Math.max(1.03, en(t + m)), x: x * f, y: y * f }));
 ks.sort((p, q) => p.t - q.t);
 pista($('.luc-m'), ks.filter((k) => k.t <= ms), (k) => ({ transform: `translate(${k.x.toFixed(2)}%,${k.y.toFixed(2)}%) scale(${k.s.toFixed(3)})` }));
 }

 /* efectos */
 if (!quieto) {
 $$('.luc-fx').forEach((e, i) => an(e, [{ opacity: 0, transform: 'scale(.3) rotate(-14deg)' }, { opacity: 1, transform: 'scale(1.12) rotate(4deg)', offset: 0.22 }, { opacity: 1, transform: 'scale(1) rotate(0deg)', offset: 0.68 }, { opacity: 0, transform: 'scale(1.12) rotate(3deg)' }], { delay: g.fx[i].t, duration: 480, easing: 'ease-out' }));
 $$('.luc-polvo').forEach((e, i) => { const k = i % 4, dx = [-3.1, -1.7, 1.7, 3.1][k]; an(e, [{ opacity: 0.95, transform: 'translate(0,0) scale(.5)' }, { opacity: 0, transform: `translate(${dx}em,${k % 3 ? -0.9 : -0.35}em) scale(1.5)` }], { delay: g.pv[i >> 2][0], duration: 460, easing: 'ease-out', fill: 'forwards' }); });
 $$('.luc-conf').forEach((e, i) => { const x = (al() * 3 - 1.5).toFixed(1), v = 1500 + al() * 1100; an(e, [{ opacity: 1, transform: 'translate(0,0) rotate(0deg)' }, { opacity: 1, transform: `translate(${x}em,8em) rotate(${360 + i * 40}deg) rotateX(400deg)`, offset: 0.8 }, { opacity: 0, transform: `translate(${x}em,10.6em) rotate(${480 + i * 50}deg) rotateX(540deg)` }], { delay: g.fin + i * 47 % 600, duration: v, iterations: 3, fill: 'none' }); });
 }
 const pq = (ms - g.F) / 2200;
 $$('.luc-num').forEach((e, i) => an(e, quieto ? [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }] : [{ opacity: 0, transform: 'scale(2.1) rotate(-10deg)' }, { opacity: 1, transform: 'scale(.92) rotate(2deg)', offset: 0.26 }, { opacity: 1, transform: 'scale(1) rotate(0deg)', offset: 0.42 }, { opacity: 1, transform: 'scale(1.02)', offset: 0.82 }, { opacity: 0, transform: 'scale(.8)' }], { delay: g.nums[i] - 40, duration: 300 * pq }));
 an($('.luc-oro'), [{ opacity: 0 }, { opacity: 0.55 }], { delay: g.fin, duration: 300 });
 an($('.luc-aro'), [{ opacity: 0 }, { opacity: 1 }], { delay: g.fin, duration: 250 });

 /* sonidos y aviso final */
 const quita = () => { if (!vivo) return; vivo = false; relojes.forEach(clearTimeout); clearInterval(ronda); anims.forEach((x) => { try { x.cancel(); } catch { /* ya no está */ } }); anims.length = 0; if (esc.parentNode === caja) caja.innerHTML = ''; };
 const cuando = (t, f) => { const falta = t - (Date.now() - t0); if (falta < -40) return; relojes.push(setTimeout(() => { if (vivo && caja.isConnected && Date.now() - t0 - t < 250) f(); }, Math.max(0, falta))); };
 if (typeof suena === 'function') for (const [t, k] of (quieto ? g.so.filter((s) => s[0] >= g.nums[0] - 5 || s[1] === 'campana') : g.so)) cuando(t, () => suena(k));
 const dice = () => vivo && esc.setAttribute('aria-label', `Lucha libre: ganó ${nom(gana ? b : a)} contra ${nom(gana ? a : b)}`);
 if (ya >= g.fin) dice(); else relojes.push(setTimeout(dice, g.fin - ya));
 ronda = setInterval(() => { if (caja.isConnected) visto = true; else if (visto) quita(); }, 500);
 if (caja.isConnected) visto = true;
 return { quita };
};
