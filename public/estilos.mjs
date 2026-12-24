// Diseños de dados y ruletas. Son puro adorno: no cambian los números ni las probabilidades.
// En todos los diseños el dado rojo retrocede, así que ningún diseño usa el rojo vivo como color propio.
const Z = (d, c, w, o = 1, x = '') => `<path d='${d}' fill='none' stroke='${c}' stroke-width='${w}' opacity='${o}' stroke-linecap='round' stroke-linejoin='round'${x}/>`;
const F = (d, c, o) => `<path d='${d}' fill='${c}' opacity='${o}'/>`;
const luz = (d, c, w = 2) => Z(d, c, w * 3.2, 0.22) + Z(d, c, w, 0.85);
const serie = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const suerteFija = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }; // solo acomoda dibujos, siempre igual
const punto = (x, y, r, c, o) => `<circle cx='${x.toFixed(1)}' cy='${y.toFixed(1)}' r='${r.toFixed(1)}' fill='${c}' opacity='${o}'/>`;

// Dibujo de cada cara, en un cuadro de 100 × 100.
export const TEXTURAS = {
  liso: () => '',
  rayo: (c) => luz('M-4 22 24 34 16 48 46 52 38 70 72 74 64 90 104 96', c) + luz('M62 -4 54 20 74 26 66 44 104 40', c, 1.5),
  grieta: (c) => luz('M50 -4 46 18 58 34 44 52 52 68 40 84 46 104M58 34 80 42 104 36M44 52 22 56 -4 48M52 68 76 78 84 104M46 18 24 12 14 -4', c, 1.8),
  circuito: (c) => Z('M0 20H26L36 30V56M100 34H76L66 44V72H44M20 100V80L32 68M80 100V86L70 78M50 0V18H64M0 62H18L26 54', c, 2, 0.75) + [[36, 56], [44, 72], [32, 68], [70, 78], [64, 18], [26, 54]].map(([x, y]) => punto(x, y, 3.4, c, 1)).join(''),
  estrellas: (c) => serie(26, (i) => punto(suerteFija(i, 1) * 100, suerteFija(i, 2) * 100, 0.6 + suerteFija(i, 3) * 1.6, i % 3 ? '#ffffff' : c, 0.9)) + F('M-5 70C20 40 60 66 105 26V48C66 84 30 60 -5 92z', c, 0.22),
  olas: (c) => serie(5, (i) => Z(`M-5 ${12 + i * 20}C15 ${-2 + i * 20} 30 ${-2 + i * 20} 50 ${12 + i * 20}S85 ${26 + i * 20} 105 ${12 + i * 20}`, c, 3, 0.5)),
  panal: (c) => serie(12, (i) => { const x = (i % 4) * 30 + (Math.floor(i / 4) % 2 ? 15 : 0), y = 14 + Math.floor(i / 4) * 34; return Z(`M${x} ${y - 17}l14.500 8.500v17l-14.500 8.500-14.500-8.500v-17z`, c, 1.8, 0.55); }),
  runas: (c) => luz('M14 14V34M14 14 24 22 14 28M78 12V34M78 12 90 18M78 22 90 28M16 72V92M8 78 24 86M8 86 24 78M80 72 90 92M90 72 80 92M46 6 54 14 46 22 38 14zM46 80V96M40 86 46 80 52 86', c, 1.5),
  remolino: (c) => [44, 34, 24, 14].map((r, i) => `<circle cx='50' cy='50' r='${r}' fill='none' stroke='${c}' stroke-width='${3 - i * 0.4}' stroke-dasharray='${r * 1.7} ${r * 0.5}' transform='rotate(${i * 50} 50 50)' opacity='${0.75 - i * 0.08}'/>`).join(''),
  escamas: (c) => serie(24, (i) => { const f = Math.floor(i / 6), x = (i % 6) * 20 + (f % 2 ? 0 : -10), y = f * 26 + 4; return Z(`M${x} ${y}a10 14 0 0 0 20 0`, c, 1.8, 0.6); }),
  cristal: (c) => F('M0 0H46L28 38z', '#ffffff', 0.34) + F('M46 0H100L66 34 28 38z', c, 0.26) + F('M100 0V58L66 34z', '#ffffff', 0.2) + F('M0 0 28 38 16 74 0 60z', c, 0.36) + F('M66 34 100 58 74 80 28 38z', '#ffffff', 0.13) + F('M16 74 28 38 74 80 50 100H0z', c, 0.2) + F('M100 58V100H50L74 80z', '#ffffff', 0.28),
  fuego: (c) => F('M0 100V66C8 74 12 62 10 46 24 58 24 70 30 74 36 60 30 44 40 28 42 48 58 54 56 74 64 68 66 56 64 46 78 56 82 68 88 72 92 66 94 58 92 48 100 58 100 70 100 100z', c, 0.45) + F('M0 100V84C12 88 16 80 18 70 28 80 34 88 40 88 48 82 46 70 50 62 60 76 64 88 72 88 80 82 80 74 82 68 90 78 96 86 100 84V100z', '#fff3b0', 0.4),
  rejilla: (c) => serie(9, (i) => Z(`M${i * 25 - 100} 0 ${i * 25} 100M${i * 25} 0 ${i * 25 - 100} 100`, c, 1, 0.4)),
  marmol: (c) => Z('M-4 30C20 20 26 50 48 42S80 10 104 22M-4 78C24 92 40 60 62 70S88 96 104 84M30 -4C34 14 20 30 34 52', c, 1.6, 0.6) + Z('M48 42C54 58 74 56 80 72M12 104C16 92 8 84 14 74', c, 0.9, 0.6),
  malla: (c) => Z('M50 50 0 0M50 50 100 0M50 50 100 100M50 50 0 100M50 50V-4M50 50V104M50 50H-4M50 50H104', c, 1.3, 0.65) + [14, 28, 42].map((r) => { const d = r * 0.72, m = r * 0.62; return Z(`M50 ${50 - r}Q${50 + m * 0.55} ${50 - m} ${50 + d} ${50 - d}Q${50 + m} ${50 - m * 0.55} ${50 + r} 50Q${50 + m} ${50 + m * 0.55} ${50 + d} ${50 + d}Q${50 + m * 0.55} ${50 + m} 50 ${50 + r}Q${50 - m * 0.55} ${50 + m} ${50 - d} ${50 + d}Q${50 - m} ${50 + m * 0.55} ${50 - r} 50Q${50 - m} ${50 - m * 0.55} ${50 - d} ${50 - d}Q${50 - m * 0.55} ${50 - m} 50 ${50 - r}z`, c, 1.3, 0.65); }).join(''),
  billete: (c) => Z('M7 7H93V93H7zM12 12H88V88H12z', c, 1.4, 0.7) + serie(8, (i) => `<ellipse cx='50' cy='50' rx='34' ry='12' fill='none' stroke='${c}' stroke-width='.9' opacity='.6' transform='rotate(${i * 22.5} 50 50)'/>`),
  madera: (c) => serie(9, (i) => Z(`M-4 ${6 + i * 11.500}C26 ${1 + i * 11.500} 40 ${14 + i * 11.500} 62 ${7 + i * 11.500}S92 ${3 + i * 11.500} 104 ${8 + i * 11.500}`, c, 1.6, 0.5)) + `<ellipse cx='68' cy='36' rx='9' ry='5' fill='none' stroke='${c}' stroke-width='1.6' opacity='.6'/>`,
  puntos: (c) => serie(49, (i) => punto(8 + (i % 7) * 14, 8 + Math.floor(i / 7) * 14, 1 + Math.floor(i / 7) * 0.6, c, 0.5)),
  garras: (c) => [0, 24, 48].map((x) => F(`M${x + 10} 6Q${x + 26} 46 ${x + 12} 96 ${x + 34} 48 ${x + 10} 6z`, c, 0.55)).join(''),
  burbujas: (c) => serie(12, (i) => `<circle cx='${(suerteFija(i, 4) * 100).toFixed(1)}' cy='${(suerteFija(i, 5) * 100).toFixed(1)}' r='${(3 + suerteFija(i, 6) * 9).toFixed(1)}' fill='${c}' fill-opacity='.16' stroke='${c}' stroke-width='1.2' opacity='.7'/>`),
};
export const textura = (k, c) => { const t = TEXTURAS[k](c); return t ? `url(data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'>${t}</svg>`).replace(/['()]/g, (x) => '%' + x.charCodeAt(0).toString(16))})` : 'none'; };

export const GRUPOS = [['doom', 'Doom'], ['rayos', 'Rayos'], ['gemas', 'Gemas'], ['mundos', 'Universos'], ['elem', 'Elementos'], ['banco', 'Banco']];
// id, nombre, grupo, cara clara, cara oscura, orilla, puntos, brillo, textura, alrededor, golpe al caer, luz de la cara
export const DADOS = [
  ['clasico', 'Clásico', 'banco', '#ffffff', '#dfe4dd', '#111111', '#111111', '#ffffff', 'liso', 'nada', 'nada', 'nada'],
  // Doom
  ['mascara', 'Máscara de Doom', 'doom', '#c3d0d4', '#7f9097', '#12301f', '#06281a', '#39ff9a', 'rejilla', 'rayos', 'rayo', 'barrido'],
  ['rayod', 'Rayo de Doom', 'doom', '#0f2a1e', '#04100b', '#2dff8f', '#c9ffe2', '#2dff8f', 'rayo', 'rayos', 'rayo', 'pulso'],
  ['capucha', 'Capucha verde', 'doom', '#1f7a48', '#0b3d22', '#062012', '#eafff3', '#4dffa0', 'olas', 'humo', 'onda', 'barrido'],
  ['trono', 'Trono de Doom', 'doom', '#434a52', '#1c2024', '#caa24a', '#ffe39a', '#42e08a', 'runas', 'runas', 'onda', 'pulso'],
  ['magia', 'Magia negra', 'doom', '#241640', '#0a0618', '#8a5cff', '#d9ffe9', '#5dffb0', 'remolino', 'anillo', 'portal', 'pulso'],
  ['latveria', 'Latveria', 'doom', '#12583a', '#0a3322', '#d9b451', '#ffe9a8', '#ffd964', 'billete', 'destello', 'estallido', 'barrido'],
  ['battle', 'Battleworld', 'doom', '#3a2c58', '#140d28', '#ff9b3d', '#ffe6c9', '#ff9b3d', 'grieta', 'orbita', 'estallido', 'pulso'],
  ['titanio', 'Armadura', 'doom', '#e6edf0', '#a9b9c2', '#24343c', '#10301f', '#4dffa0', 'panal', 'pulso', 'onda', 'barrido'],
  ['doombot', 'Doombot', 'doom', '#4f6a5c', '#26382f', '#0d1a14', '#eafff2', '#6bffb0', 'circuito', 'chispas', 'rayo', 'pulso'],
  ['diosdoom', 'Dios Doom', 'doom', '#ffffff', '#cfe9dc', '#1f7a48', '#0b4a2c', '#7dffbf', 'cristal', 'destello', 'rayo', 'arcoiris'],
  // Rayos
  ['trueno', 'Trueno', 'rayos', '#123a7a', '#071a3d', '#6cc4ff', '#e8f6ff', '#6cc4ff', 'rayo', 'rayos', 'rayo', 'pulso'],
  ['tormenta', 'Tormenta', 'rayos', '#4a5a70', '#1f2937', '#c5d8ee', '#f3f8ff', '#a8d4ff', 'rayo', 'humo', 'rayo', 'barrido'],
  ['neon', 'Neón', 'rayos', '#1c0f38', '#0b0518', '#b45cff', '#f1deff', '#b45cff', 'circuito', 'rayos', 'onda', 'pulso'],
  ['relampago', 'Relámpago dorado', 'rayos', '#3a2c06', '#161002', '#ffd23d', '#fff2b8', '#ffd23d', 'rayo', 'rayos', 'rayo', 'barrido'],
  ['plasma', 'Plasma', 'rayos', '#0d4d55', '#04222a', '#3df2ff', '#ddfdff', '#3df2ff', 'remolino', 'orbita', 'onda', 'pulso'],
  ['laser', 'Láser', 'rayos', '#101318', '#05070a', '#7dff3d', '#e4ffd6', '#7dff3d', 'rejilla', 'destello', 'estallido', 'barrido'],
  ['electro', 'Corriente', 'rayos', '#f2f7ff', '#c3d5f0', '#1f4fd0', '#12309a', '#4d8dff', 'circuito', 'rayos', 'rayo', 'pulso'],
  ['pulsar', 'Pulsar', 'rayos', '#2b0f3f', '#0f0418', '#ff6bf0', '#ffe3fc', '#ff6bf0', 'puntos', 'pulso', 'onda', 'arcoiris'],
  // Gemas
  ['espacio', 'Gema del Espacio', 'gemas', '#1a53c9', '#0a2468', '#8fc0ff', '#ffffff', '#5aa2ff', 'cristal', 'orbita', 'portal', 'barrido'],
  ['mente', 'Gema de la Mente', 'gemas', '#ffe27a', '#e0a90e', '#6b4a00', '#3a2700', '#ffe14d', 'cristal', 'pulso', 'onda', 'barrido'],
  ['realidad', 'Gema de la Realidad', 'gemas', '#3a0b1c', '#16040a', '#ff5a7d', '#ffe1e8', '#ff5a7d', 'cristal', 'humo', 'portal', 'arcoiris'],
  ['poder', 'Gema del Poder', 'gemas', '#6c22b0', '#2f0a55', '#d59bff', '#ffffff', '#c46bff', 'cristal', 'rayos', 'estallido', 'pulso'],
  ['tiempo', 'Gema del Tiempo', 'gemas', '#117a3c', '#063a1b', '#8dffb5', '#ffffff', '#4dff8e', 'remolino', 'runas', 'portal', 'barrido'],
  ['alma', 'Gema del Alma', 'gemas', '#ffb35c', '#de7414', '#5a2a00', '#331700', '#ffa53d', 'cristal', 'llamas', 'onda', 'pulso'],
  ['guante', 'Guantelete', 'gemas', '#f5cf6a', '#b98216', '#4a3000', '#2e1d00', '#ffe08a', 'panal', 'orbita', 'estallido', 'barrido'],
  ['infinito', 'Infinito', 'gemas', '#1b1638', '#080616', '#ffffff', '#ffffff', '#b9a4ff', 'estrellas', 'destello', 'estallido', 'arcoiris'],
  // Universos
  ['portal', 'Portal místico', 'mundos', '#40210a', '#170a02', '#ff9d2e', '#ffeccf', '#ff9d2e', 'remolino', 'anillo', 'portal', 'pulso'],
  ['multi', 'Multiverso', 'mundos', '#22307a', '#0c1236', '#ff8af0', '#ffffff', '#7de3ff', 'panal', 'anillo', 'portal', 'arcoiris'],
  ['galaxia', 'Galaxia', 'mundos', '#1c1a4a', '#090820', '#8f8cff', '#ffffff', '#a89cff', 'estrellas', 'orbita', 'onda', 'barrido'],
  ['agujero', 'Agujero negro', 'mundos', '#15151a', '#000000', '#ffb14d', '#fff0d9', '#ffb14d', 'remolino', 'anillo', 'portal', 'nada'],
  ['nebulosa', 'Nebulosa', 'mundos', '#5a2580', '#1f0c3a', '#ffb3ec', '#ffffff', '#ff9be8', 'estrellas', 'humo', 'estallido', 'arcoiris'],
  ['vibranio', 'Vibranio', 'mundos', '#2a2636', '#100e18', '#a678ff', '#ede3ff', '#a678ff', 'garras', 'pulso', 'onda', 'pulso'],
  ['asgard', 'Asgard', 'mundos', '#e9eef7', '#aebfd8', '#8a6a1c', '#3b2a05', '#ffd873', 'runas', 'destello', 'rayo', 'barrido'],
  ['red', 'Telaraña', 'mundos', '#1f56c4', '#0e2a6b', '#0a1838', '#ffffff', '#9cc2ff', 'malla', 'chispas', 'onda', 'barrido'],
  // Elementos
  ['lava', 'Lava', 'elem', '#33221c', '#120a07', '#ff7a1c', '#ffe3c4', '#ff7a1c', 'grieta', 'llamas', 'estallido', 'pulso'],
  ['hielo', 'Hielo', 'elem', '#f3fcff', '#a9dcf0', '#2a7ea3', '#0b4460', '#a8ecff', 'cristal', 'copos', 'estallido', 'barrido'],
  ['oceano', 'Océano', 'elem', '#0f7fa0', '#064056', '#8fe9ff', '#ffffff', '#5fe0ff', 'olas', 'burbujas', 'onda', 'barrido'],
  ['fuegoa', 'Fuego azul', 'elem', '#101a3a', '#050918', '#5cb8ff', '#e2f3ff', '#5cb8ff', 'fuego', 'llamas', 'estallido', 'pulso'],
  ['bosque', 'Bosque', 'elem', '#4d7a2a', '#23420f', '#16290a', '#f6ffe9', '#b6f27a', 'madera', 'hojas', 'onda', 'nada'],
  ['arena', 'Desierto', 'elem', '#f4deb0', '#d3ae6c', '#6b4a1c', '#3d2708', '#ffe2a0', 'olas', 'chispas', 'onda', 'barrido'],
  ['niebla', 'Niebla', 'elem', '#dfe6ee', '#a4b2c2', '#4a5a6c', '#1c2937', '#ffffff', 'marmol', 'humo', 'portal', 'nada'],
  ['veneno', 'Veneno', 'elem', '#2a3a0a', '#0f1602', '#b8ff1f', '#f3ffd0', '#b8ff1f', 'burbujas', 'burbujas', 'estallido', 'pulso'],
  // Banco
  ['oro', 'Lingote de oro', 'banco', '#ffe48a', '#d59a16', '#5c3d00', '#3a2500', '#ffe07a', 'escamas', 'chispas', 'estallido', 'barrido'],
  ['plata', 'Plata', 'banco', '#f7f9fb', '#b3bec8', '#3c4853', '#18222c', '#ffffff', 'liso', 'chispas', 'onda', 'barrido'],
  ['billete', 'Billete', 'banco', '#d8f0d0', '#8fc191', '#1f5a32', '#0d3a1c', '#a8f0b0', 'billete', 'monedas', 'onda', 'nada'],
  ['marmol', 'Mármol', 'banco', '#ffffff', '#dcdfe4', '#8a6d2a', '#2a2a30', '#ffe6a6', 'marmol', 'destello', 'onda', 'barrido'],
  ['madera', 'Madera fina', 'banco', '#a8703a', '#5a3413', '#2e1806', '#fff3df', '#ffcf94', 'madera', 'nada', 'onda', 'barrido'],
  ['magnate', 'Magnate', 'banco', '#24242a', '#0a0a0d', '#e0b64a', '#ffe9ad', '#ffd35c', 'rejilla', 'monedas', 'estallido', 'barrido'],
  ['diamante', 'Diamante', 'banco', '#ffffff', '#bfe6f5', '#5a9ab5', '#123c50', '#d6f6ff', 'cristal', 'chispas', 'estallido', 'arcoiris'],
  ['boveda', 'Bóveda', 'banco', '#5b6876', '#2a333d', '#10161c', '#ffffff', '#9fd0ff', 'panal', 'anillo', 'onda', 'barrido'],
];
// id, nombre, borde claro, borde oscuro, focos, centro, dibujo del centro, flecha, alrededor
export const RULETAS = [
  ['clasica', 'Clásica', '#2a2a2a', '#5c0a0e', '#ffdf2b', '#ffffff', 'estrella', '#ffffff', 'nada'],
  ['rdoom', 'Doom', '#2c6b48', '#0a2918', '#6bffb0', '#c3d0d4', 'mascara', '#6bffb0', 'rayos'],
  ['rrayo', 'Rayo de Doom', '#0c1f16', '#020a06', '#2dff8f', '#0c1f16', 'rayo', '#2dff8f', 'rayos'],
  ['rtrueno', 'Trueno', '#12377a', '#061533', '#8fd4ff', '#e8f6ff', 'rayo', '#8fd4ff', 'rayos'],
  ['rportal', 'Portal místico', '#4a2408', '#1c0c02', '#ffa53d', '#ffecd0', 'espiral', '#ffa53d', 'anillo'],
  ['rinf', 'Infinito', '#c99a2b', '#6b4a08', '#ffffff', '#fff3cc', 'gema', '#ffe08a', 'orbita'],
  ['rgalaxia', 'Galaxia', '#25215f', '#0b0926', '#c9c2ff', '#1c1a4a', 'estrella', '#c9c2ff', 'chispas'],
  ['rlava', 'Lava', '#4a2415', '#1a0a04', '#ff8a2b', '#2a140b', 'llama', '#ff8a2b', 'llamas'],
  ['rhielo', 'Hielo', '#8fcfe6', '#2a7ea3', '#ffffff', '#f3fcff', 'copo', '#e4f9ff', 'copos'],
  ['roceano', 'Océano', '#0f7fa0', '#053a50', '#b6f3ff', '#e3fbff', 'espiral', '#b6f3ff', 'burbujas'],
  ['roro', 'Oro', '#e8b93c', '#8a5c08', '#fff6cf', '#fff0b3', 'moneda', '#ffe48a', 'destello'],
  ['rmagnate', 'Magnate', '#1c1c21', '#000000', '#e0b64a', '#e0b64a', 'corona', '#e0b64a', 'monedas'],
  ['rneon', 'Neón', '#1c0f38', '#07030f', '#ff6bf0', '#1c0f38', 'gema', '#6bf0ff', 'pulso'],
  ['rasgard', 'Asgard', '#c9d3e4', '#76869f', '#ffd873', '#ffffff', 'rayo', '#ffd873', 'destello'],
  ['rruna', 'Runas', '#2f343b', '#101317', '#5dffb0', '#1c2024', 'espiral', '#5dffb0', 'runas'],
  ['rboveda', 'Bóveda', '#7c8a99', '#333e49', '#ffffff', '#dfe6ee', 'moneda', '#dfe6ee', 'anillo'],
  ['rbattle', 'Battleworld', '#3a2c58', '#120b22', '#ff9b3d', '#ffe6c9', 'mascara', '#ff9b3d', 'orbita'],
];
export const CENTROS = {
  estrella: ['#d6131c', 'm0-10 2.700 6.600 7 .5-5.400 4.500 1.700 6.900L0 4.800l-6 3.700 1.700-6.900-5.400-4.500 7-.5z'],
  mascara: ['#0b3d22', 'M-9-9Q0-13 9-9V2Q7 9 0 11-7 9-9 2zM-6-4-1-2V0L-6-1zM6-4 1-2V0L6-1zM-4 5H4V7H-4z'],
  rayo: ['#1f9d5a', 'M3-12-8 2H-1L-4 12 8-3H1z'],
  espiral: ['#d0701a', 'M0-11A11 11 0 1 1-11 0H-7A7 7 0 1 0 0-7 5 5 0 1 0 5 0H2A2 2 0 1 1 0-3 5 5 0 0 1 5 0H9A9 9 0 0 0 0-9z'],
  gema: ['#8a3ddb', 'M-6-9H6L11-2 0 11-11-2zM-6-2H6L0 7z'],
  llama: ['#ff8a2b', 'M1-12C3-5 9-3 8 4 7 9 3 11 0 11-4 11-8 8-8 3-8 0-6-3-4-4-4-1-3 0-2 0-2-4-2-8 1-12z'],
  copo: ['#2a7ea3', 'M-1.300-11H1.300V-6L4-8 5-6 1.300-3V-2L9-7 10-5 5-2 8 0 7 2 2 0 7 3 9 5 8 7 1.300 3V6L4 8 3 10 1.300 9V11H-1.300V9L-3 10-4 8-1.300 6V3L-8 7-9 5-7 3-2 0-7 2-8 0-5-2-10-5-9-7-1.300-2V-3L-5-6-4-8-1.300-6z'],
  moneda: ['#9a6a08', 'M0-11A11 11 0 1 0 .1-11zM0-8.500A8.500 8.500 0 1 1-.1-8.500zM-1.200-6H1.200V-4.600Q4-4 4-2H1.600Q1.500-3 0-3-1.700-3-1.700-2T0-.8Q4.200-.2 4.200 2.400 4.200 4.400 1.200 5V6.200H-1.200V5Q-4.200 4.500-4.200 2H-1.800Q-1.700 3.300 0 3.300 1.800 3.300 1.800 2.300T0 1Q-4-.1-4-2.200-4-4-1.200-4.600z'],
  corona: ['#1c1c21', 'M-11-6-5-1 0-9 5-1 11-6 8 7H-8z'],
};
export const DADO = Object.fromEntries(DADOS.map((x) => [x[0], x])), RULETA = Object.fromEntries(RULETAS.map((x) => [x[0], x]));

// Lo que se mueve alrededor. Todo es adorno: no recibe toques y los lectores de pantalla no lo leen.
const RAYOS = ['M50 50 38 34 44 26 24 12 28 4', 'M50 50 66 38 62 28 84 18 82 8', 'M50 50 68 62 64 72 88 80 90 92', 'M50 50 34 62 38 72 14 82 12 94', 'M50 50 26 48 20 56 2 50', 'M50 50 74 50 80 42 98 48'];
const PIEZA = {
  copos: "<path d='M10 0V20M0 10H20M3 3 17 17M17 3 3 17' stroke='currentColor' stroke-width='2.500' stroke-linecap='round'/>",
  burbujas: "<circle cx='10' cy='10' r='8' fill='currentColor' fill-opacity='.25' stroke='currentColor' stroke-width='2'/><circle cx='7' cy='7' r='2' fill='#fff'/>",
  hojas: "<path d='M2 18C0 6 8 0 19 1 20 12 14 20 2 18zM2 18 14 7' fill='currentColor' stroke='#2f5a14' stroke-width='1'/>",
  monedas: "<circle cx='10' cy='10' r='9' fill='#ffd35c' stroke='#8a5c08' stroke-width='2'/><path d='M10 5V15M7 7H13M7 13H13' stroke='#8a5c08' stroke-width='2'/>",
  chispas: "<path d='M10 0 12.500 7.500 20 10 12.500 12.500 10 20 7.500 12.500 0 10 7.500 7.500z' fill='currentColor'/>",
  llamas: "<path d='M10 0C13 7 18 9 16 15 14 20 6 20 4 15 3 10 9 8 10 0z' fill='currentColor'/>",
};
const pieza = (k) => `<svg viewBox="0 0 20 20">${PIEZA[k]}</svg>`;
export const AURAS = {
  nada: () => '',
  rayos: () => `${RAYOS.map((d) => `<svg viewBox="0 0 100 100"><path d="${d}"/><path d="${d}"/></svg>`).join('')}`,
  anillo: () => '<i></i><i></i><i></i>',
  orbita: () => '<b><i></i><i></i><i></i></b><b><i></i><i></i></b>',
  pulso: () => '<i></i><i></i><i></i>',
  destello: () => '<i></i><i></i>',
  humo: () => '<i></i>'.repeat(5),
  runas: () => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="38"/>${serie(12, (i) => `<path transform="rotate(${i * 30} 50 50)" d="${['M48 5V11M48 5 52 8', 'M50 5V11M47 8H53', 'M48 5 52 11M52 5 48 11', 'M48 11V5L52 9V5'][i % 4]}"/>`)}</svg>`,
  chispas: () => `<b>${pieza('chispas')}</b>`.repeat(7), llamas: () => `<b>${pieza('llamas')}</b>`.repeat(8), copos: () => `<b>${pieza('copos')}</b>`.repeat(8), burbujas: () => `<b>${pieza('burbujas')}</b>`.repeat(8), hojas: () => `<b>${pieza('hojas')}</b>`.repeat(7), monedas: () => `<b>${pieza('monedas')}</b>`.repeat(6),
};
const CAEN = ['copos', 'hojas', 'monedas'], SUBEN = ['llamas', 'burbujas'];
export const aura = (k) => (k === 'nada' ? '' : `<div class="aur u-${k}${CAEN.includes(k) ? ' u-cae' : SUBEN.includes(k) ? ' u-sube' : ''}" aria-hidden="true">${AURAS[k]()}</div>`);
export const golpe = (k) => (k === 'nada' ? '' : `<div class="glp g-${k}" aria-hidden="true">${k === 'rayo' ? '<svg viewBox="0 0 60 300" preserveAspectRatio="none"><path d="M34 0 18 70 38 78 14 160 40 168 22 236 36 242 30 300"/><path d="M34 0 18 70 38 78 14 160 40 168 22 236 36 242 30 300"/></svg><i></i>' : k === 'estallido' ? serie(10, (i) => `<b style="rotate:${i * 36}deg"></b>`) : '<i></i><i></i>'}</div>`);
const dado = (id) => DADO[id] || DADO.clasico, ruleta = (id) => RULETA[id] || RULETA.clasica;
export const visteDado = (id) => { const x = dado(id); return { v: `--a0:${x[3]};--b0:${x[4]};--e0:${x[5]};--p0:${x[6]};--g:${x[7]};--t:${textura(x[8], x[7])}`, aura: aura(x[9]), golpe: golpe(x[10]), luz: 'f-' + x[11], simple: x[0] === 'clasico' }; };
export const visteRuleta = (id) => { const x = ruleta(id); return { v: `--ra:${x[2]};--rb:${x[3]};--rf:${x[4]};--rc:${x[5]};--rp:${x[7]};--g:${x[4]}`, aura: aura(x[8]), centro: CENTROS[x[6]] }; };
