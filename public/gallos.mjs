// Pelea de gallos de caricatura. SVG/CSS por capas;prefijo "gal-". Exporta CSS, gallo(k) y pelea(caja,d).
let cuenta=0;
const R='fill="none" stroke-linecap="round" stroke-linejoin="round"';

const G={
giro: {n: 'Giro',c: ['#6fdc7c','#1f9d55','#0b5c39'],h: ['#ffd15c','#ff8a1f','#c94f07'],o: '#0a3f2a',oh: '#8a3503',g: ['#ff8d80','#e8202f','#8f0a1c'],q: ['#ff7a6b','#e3192c','#990d20'],t: ['#0f7a48','#ff9a26','#17a05a','#ffc23d','#0b5c39'],cr: 'sierra',co: 'arco'},
diablo: {n: 'Diablo',c: ['#ff7a5c','#dd1f2b','#850a1c'],h: ['#ff9a4a','#f0401f','#a3120f'],o: '#5a0613',oh: '#6d0a10',g: ['#7a6a8c','#33263f','#120a1a'],q: ['#ffb347','#ff6a13','#c23404'],t: ['#7d0a1b','#ff6a1f','#c3152a','#ff9d2e','#5a0613'],cr: 'flama',co: 'flama'},
pinto: {n: 'Pinto',c: ['#ffffff','#f1ece4','#b3a698'],h: ['#ffffff','#f6f1ea','#bfb2a4'],o: '#4a3f3a',oh: '#4a3f3a',g: ['#7fd0ff','#1c83e0','#0b3f86'],q: ['#ff7a6b','#e3192c','#990d20'],t: ['#1f1b22','#fbf7f1','#2c2731','#fbf7f1','#1f1b22'],cr: 'bola',co: 'abanico'},
nieve: {n: 'Nieve',c: ['#ffffff','#eaf4ff','#9fbfe6'],h: ['#ffffff','#f3f9ff','#b5cfee'],o: '#5b7fae',oh: '#5b7fae',g: ['#ffa3cf','#ee3f91','#96184f'],q: ['#ff9db5','#f0486f','#a81d44'],t: ['#dcebff','#ffffff','#e8f2ff','#ffffff','#dcebff'],cr: 'copete',co: 'nube'},
rayo: {n: 'Rayo',c: ['#6fd6ff','#1277ff','#08309c'],h: ['#8ff0ff','#22b4ff','#0a5fc4'],o: '#071f66',oh: '#073a86',g: ['#fff08a','#ffc400','#b36b00'],q: ['#fff59a','#ffd21a','#d98a00'],t: ['#0a3fc4','#ffd21a','#1a8cff','#ffd21a','#0a3fc4'],cr: 'rayo',co: 'rayo'},
oro: {n: 'Oro',c: ['#fff3a0','#f6b81c','#a86105'],h: ['#fffbd0','#ffd84a','#c98508'],o: '#7a4303',oh: '#8a5204',g: ['#8ef0b0','#12a861','#065a34'],q: ['#ff8878','#e3192c','#990d20'],t: ['#c97f08','#ffe27a','#e9a512','#fff0a8','#c97f08'],cr: 'corona',co: 'pavo'},
punk: {n: 'Punk',c: ['#d49bff','#8a35dd','#451083'],h: ['#f0a8ff','#c04be8','#701a9c'],o: '#330a63',oh: '#4d0f70',g: ['#ffb066','#ff7a12','#a84300'],q: ['#c9ff6b','#5fd81a','#23800a'],t: ['#7d2ad0','#5fd81a','#a855f0','#a9f53f','#7d2ad0'],cr: 'picos',co: 'picos'},
abuelo: {n: 'Abuelo',c: ['#dfe3ea','#98a1af','#545c6b'],h: ['#f7f8fb','#c9cfd9','#858e9d'],o: '#39404d',oh: '#525a68',g: ['#d99a6c','#a3562a','#5c2a10'],q: ['#f59a90','#d14b50','#8c252e'],t: ['#6d7686','#b9c0cc','#858e9d'],cr: 'caida',co: 'pocas'},
};
const cual=(k)=>(Object.hasOwn(G,k)?k : 'giro');

const grad=(id,[a,b,c])=>`<radialGradient id="${id}" cx=".36" cy=".24" r=".88"><stop offset="0" stop-color="${a}"/><stop offset=".48" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
const brillo=(x,y,rx,ry,g=0,o=0.6)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}" transform="rotate(${g} ${x} ${y})"/>`;

const cresta=(p,i)=>{
const f=`fill="url(#${i}q)" stroke="${p.q[2]}" stroke-width="2"`;
switch (p.cr) {
case 'flama': return `<path ${f} d="M96 48C88 32 98 26 98 12c11 5 13 11 14 17 2-8 4-15 11-22 4 9 5 14 4 21 4-4 7-6 12-7-2 10 2 16-3 27z"/>`;
case 'bola': return `<path ${f} d="M90 46c-9-8-3-19 6-18 1-11 15-12 18-3 5-8 18-5 18 5 9-2 15 8 8 16z"/>${brillo(101,30,5,3,-30)}${brillo(121,27,4,2.5,-20)}`;
case 'copete': return `<path ${f} d="M104 40c-3-9 4-14 9-11 3-8 14-6 14 2 7-1 9 7 4 11z"/><path fill="#fff" stroke="${p.o}" stroke-width="2" d="M84 50c-9-3-9-14-1-16-1-9 10-13 15-7 4-8 15-5 14 4 6 1 8 8 3 13z"/>`;
case 'rayo': return `<path ${f} d="M92 48 84 24l15 7-1-21 17 15 6-20 9 20 15-9-5 32z"/>${brillo(119,21,2.4,7,14)}`;
case 'corona': return `<path ${f} d="M91 47 83 25c-1-4 3-6 6-3l12 9 8-21c2-4 7-4 9 0l8 20 13-9c4-2 7 1 6 5l-7 22z"/><g fill="#ffe04a" stroke="#a86105" stroke-width="1.6"><circle cx="85" cy="22" r="5"/><circle cx="113" cy="10" r="6"/><circle cx="143" cy="22" r="5"/></g>`;
case 'picos': return `<path ${f} d="M85 56 62 45l20-3L66 21l25 11L88 5l18 20 9-23 9 23 17-15-4 32z"/><path d="M92 38 90 16M113 32l2-20M130 34l6-13" stroke="#eaffb0" stroke-width="3" opacity=".75"/>`;
case 'caida': return `<path ${f} d="M100 42c-3-12 5-20 13-17 4-8 16-7 18 1 12-3 21 6 18 17-2 8-11 9-13 2-9-6-22-9-36-3z"/>${brillo(119,26,6,2.6,-10,.5)}`;
default: return `<path ${f} d="M90 48c-8-9-6-23 6-22-1-15 17-19 21-6 5-12 22-9 20 6 11-3 14 11 5 20z"/>${brillo(99,32,3,6,22)}${brillo(119,22,3,6,18)}`;
}
};

const pluma=(d,col,o,luz=1)=>`<path d="${d}" fill="${col}" stroke="${o}" stroke-width="2.2"/>${luz?`<path d="${d}" stroke="#fff" stroke-width="3" opacity=".28" transform="translate(9 11) scale(.88)"/>` : ''}`;
const cola=(p)=>{
const t=p.t,o=p.o;
switch (p.co) {
case 'flama': return pluma('M74 146C44 150 24 140 12 118c12 4 18 2 24-2C22 108 14 94 14 76c12 11 20 14 30 14C36 74 38 58 46 44c6 18 16 30 36 58z',t[2],o,0)
+ pluma('M76 140c-22 2-36-6-44-18 10 1 15-1 20-5-9-8-13-17-13-28 10 9 20 11 28 13-4-10-4-18-1-28 7 14 12 22 20 36z',t[1],t[0],0) + pluma('M78 134c-13 0-22-5-27-13 8 0 12-3 14-7-4-5-6-9-6-14 9 7 16 9 26 12z','#ffd24a',t[1],0);
case 'abanico': return [[-74,0],[-50,1],[-26,2],[-2,3],[22,4]].map(([g,n])=>`<g transform="rotate(${g} 78 134) translate(10 18) scale(.88)">${pluma('M66 134C52 110 52 74 66 60c5-4 11-4 16 0 14 14 14 50 0 74z',t[n],o,0)}<path d="M74 124V78" stroke="${n % 2?'#c9bfb4' : '#6a6072'}" stroke-width="3"/></g>`).join('');
case 'nube': return `<g fill="#e3efff" stroke="${o}" stroke-width="2.2"><circle cx="30" cy="112" r="17"/><circle cx="34" cy="88" r="18"/><circle cx="54" cy="76" r="17"/><circle cx="46" cy="130" r="17"/></g><circle cx="50" cy="104" r="27" fill="#fbfdff"/>${brillo(38,84,9,6,-35,1)}${brillo(28,106,5,7,20,.9)}`;
case 'rayo': return pluma('M76 142 40 150l6-14-34 2 20-20-22-6 66-2z',t[0],o,0) + pluma('M80 128 44 112l12-6L18 86l24-1-14-23 58 48z',t[2],o,0) + pluma('M84 118 58 86l12-1L48 48l19 7-1-25 30 66z',t[1],'#b36b00',0);
case 'pavo': return [-84,-60,-36,-12,12].map((g,n)=>`<g transform="rotate(${g} 78 132) translate(12 22) scale(.84)">${pluma('M68 132C54 104 54 72 62 58c6-9 20-9 26 0 8 14 8 46-6 74z',t[n],o,0)}<circle cx="75" cy="66" r="8.5" fill="#12a861" stroke="#7a4303" stroke-width="2"/><circle cx="73.5" cy="64" r="3" fill="#d8ffe4"/></g>`).join('');
case 'picos': return pluma('M78 146 26 158l22-20-40-4 34-14-30-20 42 4-14-36 32 26 4-36 24 60z',t[0],o,0) + pluma('M80 138 42 142l18-14-30-6 28-8-18-18 28 8-5-24 22 26z',t[1],t[0],0);
case 'pocas': return pluma('M74 140C46 146 22 142 14 162c-4-26 14-44 58-42z',t[0],o) + pluma('M74 128C54 118 34 120 20 136c0-26 24-42 60-28z',t[1],o) + pluma('M80 118C68 98 52 94 36 102c8-20 34-24 54 0z',t[2],o);
default: return pluma('M76 146C44 156 18 146 12 122c14 8 34 6 62-4z',t[4],o) + pluma('M76 136C38 136 14 116 14 88c16 18 38 22 66 28z',t[3],'#b35a05') + pluma('M80 126C46 116 24 90 30 58c12 24 32 34 56 48z',t[2],o)
+ pluma('M84 118C56 98 44 68 56 38c6 26 20 42 40 58z',t[1],'#a84a05') + pluma('M90 112C72 88 68 62 84 42c0 22 6 36 20 50z',t[0],o);
}
};

const pata=(x,y)=>`<path d="M${x} ${y - 24}V${y - 2}" stroke="#a84f06" stroke-width="10"/><path d="M${x - 1} ${y - 24}V${y - 3}" stroke="#ffa928" stroke-width="6.5"/>
<path d="M${x - 11} ${y + 1}c0-5 5-7 9-6 3-5 11-5 13 0 5-3 14-1 14 5 0 4-4 5-7 5h-23c-4 0-6-1-6-4z" fill="#ffa928" stroke="#a84f06" stroke-width="2.2"/><path d="M${x + 3} ${y + 4}v-4M${x + 12} ${y + 4}v-4" stroke="#a84f06" stroke-width="2"/>${brillo(x - 3,y - 1,3.5,1.5,-10)}`;
const patas=()=>pata(110,184) + pata(84,188);
const planta=(x,y)=>`<g transform="translate(${x} ${y}) rotate(12)"><g fill="#ffa928" stroke="#a84f06" stroke-width="2.2"><ellipse cx="-7" cy="-9" rx="5" ry="9" transform="rotate(-24 -7 -9)"/><ellipse cx="8" cy="-9" rx="5" ry="9" transform="rotate(24 8 -9)"/><ellipse cx="0" cy="-12" rx="5.5" ry="10"/><circle r="9"/></g><circle r="5" fill="#ffd08a"/></g>`;
const sentadas=()=>`<path d="M112 174 148 178M92 180l38 8" stroke="#a84f06" stroke-width="11"/><path d="M112 173 148 177M92 179l38 8" stroke="#ffa928" stroke-width="7"/>${planta(156,176)}${planta(138,186)}`;

const cuerpo=(p,k,i)=>{
const f=`fill="url(#${i}c)" stroke="${p.o}" stroke-width="2.4"`;
let s=`<ellipse cx="110" cy="162" rx="14" ry="11" ${f}/><ellipse cx="83" cy="165" rx="16" ry="12" ${f}/>`;
if (k==='nieve') s += `<g ${f}><circle cx="58" cy="112" r="15"/><circle cx="52" cy="134" r="16"/><circle cx="66" cy="153" r="16"/><circle cx="92" cy="161" r="16"/><circle cx="118" cy="156" r="16"/><circle cx="136" cy="138" r="15"/><circle cx="138" cy="116" r="14"/></g><ellipse cx="95" cy="129" rx="43" ry="35" fill="url(#${i}c)"/>`;
else s += `<path ${f} d="M66 96c-20 14-25 50 2 65 24 13 62 9 74-15 9-19 2-42-13-52z"/>`;
if (k==='pinto') s += `<g fill="#26212a"><path d="M58 122c8-6 16 0 13 9-3 8-15 8-18 2-1-5 1-8 5-11z"/><path d="M80 152c7-5 17-1 15 6-3 5-15 6-19 2-1-3 1-6 4-8z"/><path d="M116 148c5-5 14-2 12 4-3 6-13 8-15 3-1-3 1-5 3-7z"/></g>`;
s += `<path d="M126 104c14 14 12 42-12 52 5-16 5-36-4-50z" fill="#fff" opacity=".2"/>${brillo(68,112,5,12,28,.38)}`;
s += `<path d="M62 146c10 16 46 22 68 4" stroke="#fff" stroke-width="3" opacity=".22"/>`;
return s;
};

const guante=(x,y,i,p,e=1)=>`<g transform="translate(${x} ${y}) scale(${e})"><rect x="-24" y="-9" width="13" height="21" rx="5" fill="#fff" stroke="${p.g[2]}" stroke-width="2" transform="rotate(-8 -18 0)"/><path d="M-13-9C-10-20 8-22 15-13c8 9 6 25-5 29-11 4-23 0-24-9z" fill="url(#${i}g)" stroke="${p.g[2]}" stroke-width="2.3"/><path d="M-9-7c-2-9 6-15 13-10 5 4 3 10-3 10-3 5-8 5-10 0z" fill="url(#${i}g)" stroke="${p.g[2]}" stroke-width="2"/>${brillo(9,-6,3,5.5,-35,.75)}</g>`;
const RAYITO='M8-20-10 3h9L-6 21 12-5H3z';
const ala=(p,k,i)=>{
let s=`<path fill="url(#${i}c)" stroke="${p.o}" stroke-width="2.4" d="M59 116c0-15 22-20 35-9 12 9 22 12 35 11l1 17c-8 9-20 12-28 9-3 9-15 10-20 3-8 4-18-2-17-11-6-4-7-13-6-20z"/>
<path d="M82 147c-1-7 3-12 8-15M65 136c1-6 5-10 11-12M102 144c-1-5 2-9 7-11" stroke="${p.o}" stroke-width="2.4" opacity=".7"/>${brillo(77,111,9,4,-12,.5)}`;
if (k==='pinto') s += '<path d="M84 118c6-5 15-1 12 5-3 5-11 6-14 2-1-3 0-5 2-7z" fill="#26212a"/>';
if (k==='rayo') s += `<path d="${RAYITO}" transform="translate(88 126) scale(.74)" fill="#ffd21a" stroke="#fff" stroke-width="3"/>`;
return `<g transform="translate(-1 15) scale(.97)">${s}${guante(143,124,i,p,1.1)}</g>`;
};
const ala2=(p,i)=>`<path fill="${p.c[2]}" stroke="${p.o}" stroke-width="2.4" d="M108 108c16-6 32-2 44 4l-2 16c-14 6-34 6-44-2z"/>${guante(168,112,i,p,0.98)}`;

const pico=(ab)=>ab
? `<path d="M134 86c10-2 22 1 27 7-2 11-19 14-26 5z" fill="#a3142b" stroke="#a04a00" stroke-width="2"/><path d="M137 94c5-3 14-2 17 2-3 6-14 7-17-2z" fill="#ff8fa3"/><path d="M134 97c8 5 19 4 27-4 2 11-11 18-20 14-5-2-8-6-7-10z" fill="#f08a12" stroke="#a04a00" stroke-width="2.2"/><path d="M127 78c4-10 23-13 34-6 9 5 14 11 13 17-13-6-29-5-42-1-5-1-7-5-5-10z" fill="#ffb52b" stroke="#a04a00" stroke-width="2.2"/>${brillo(147,74,9,3,6,.7)}`
: `<path d="M135 86c8-1 20 0 28 2-3 9-16 12-23 8-4-2-6-6-5-10z" fill="#f08a12" stroke="#a04a00" stroke-width="2.2"/><path d="M127 78c4-10 23-13 34-6 9 5 14 11 13 17-13-4-29-3-42-1-5-1-7-5-5-10z" fill="#ffb52b" stroke="#a04a00" stroke-width="2.2"/>${brillo(147,74,9,3,6,.7)}<path d="M157 78l4 2" stroke="#a04a00" stroke-width="2"/>`;
const espiral=(x,y)=>`<circle cx="${x}" cy="${y}" r="11.5" fill="#fff" stroke="#2a1a22" stroke-width="2.2"/><path d="M${x} ${y}c2-3 6 0 4 4-3 4-10 2-9-4 1-7 11-8 13-1" stroke="#2a1a22" stroke-width="2.6"/>`;
const cara=(tipo,k,p)=>{
const ce=k==='abuelo'?'#f7f8fb' : k==='pinto'?'#26212a' : k==='nieve'?'#5b7fae' : p.o,n='#1b1016';
const bl=k==='abuelo'?'stroke-width="8"' : 'stroke-width="5.5"';
if (tipo==='ma') return espiral(118,64) + espiral(141,62) + pico(1);
if (tipo==='au') return `<path d="M108 55l15 9-15 9M151 54l-14 9 14 8" stroke="${n}" stroke-width="5"/>${pico(1)}`;
if (tipo==='fe') return `<path d="M107 67c2-13 19-13 21 0M134 65c2-12 16-12 18 0" stroke="${n}" stroke-width="5"/>${pico(1)}`;
return `<g fill="#fff" stroke="#2a1a22" stroke-width="2"><ellipse cx="141" cy="62" rx="10.5" ry="13"/><ellipse cx="117" cy="63" rx="12.5" ry="15"/></g>
<g fill="${n}"><ellipse cx="122" cy="65" rx="6.5" ry="8"/><ellipse cx="144" cy="64" rx="5.5" ry="7"/></g><g fill="#fff"><circle cx="124.5" cy="61.5" r="2.6"/><circle cx="146" cy="61" r="2.2"/><circle cx="119.5" cy="69" r="1.4"/></g>
<path d="M104 48l21 7M154 47l-16 7" stroke="${k==='abuelo'?'#39404d' : '#fff'}" stroke-width="${k==='abuelo'?11 : 0}"/><path d="M104 48l21 7M154 47l-16 7" stroke="${ce}" ${bl}/>${pico(0)}`;
};

const cuello=(p,i)=>`<path fill="url(#${i}h)" stroke="${p.oh}" stroke-width="2.4" d="M90 72c-4 14-12 26-22 34 4 6 11 6 16 3 1 8 11 10 17 4 3 8 14 9 19 1 5 6 15 5 18-3 5 3 11 1 13-4-6-10-7-22-5-34z"/>`;
const adornoCuello=(k)=>{
if (k==='pinto') return '<path d="M78 104 66 92l-7 12 13 5-8 10 13 1z" fill="#c5142a" stroke="#7a0a18" stroke-width="2"/><path d="M76 98c22 12 48 12 72 1l2 11c-8 6-16 8-22 9l-16 17-14-16c-8-1-16-4-24-9z" fill="#e8202f" stroke="#7a0a18" stroke-width="2.2"/><g fill="#fff"><circle cx="88" cy="110" r="2.6"/><circle cx="101" cy="113" r="2.6"/><circle cx="115" cy="114" r="2.6"/><circle cx="129" cy="112" r="2.6"/><circle cx="142" cy="107" r="2.6"/><circle cx="108" cy="123" r="2.6"/><circle cx="118" cy="122" r="2.3"/></g>';
if (k==='nieve') return '<path d="M80 108c-12 4-20 16-20 34l16 3c0-14 4-22 12-28z" fill="#ff5c7a" stroke="#8c1f4e" stroke-width="2.2"/><path d="M62 128l16 3M60 138l16 3" stroke="#fff" stroke-width="4"/><path d="M74 100c-2 12 6 18 16 19 18 4 38 3 52-3 9-4 11-12 7-19-22 10-50 11-75 3z" fill="#ff5c7a" stroke="#8c1f4e" stroke-width="2.2"/><path d="M88 104l-2 13M106 107v14M125 106l2 13M141 102l4 11" stroke="#fff" stroke-width="5"/>';
if (k==='oro') return `<path d="M76 100c14 20 58 22 72 0" stroke="#7a4303" stroke-width="10"/><path d="M76 100c14 20 58 22 72 0" stroke="#ffe873" stroke-width="7" stroke-dasharray="1 8.5"/><circle cx="118" cy="117" r="13" fill="#ffd21a" stroke="#7a4303" stroke-width="2.6"/><path d="M118 108l2.7 5.7 6.2.8-4.5 4.3 1.1 6.2-5.5-3-5.5 3 1.1-6.2-4.5-4.3 6.2-.8z" fill="#fff8d0" stroke="#a86105" stroke-width="1.2"/>`;
if (k==='punk') return '<path d="M74 100c22 14 52 14 76 1l1 11c-24 12-54 12-80 0z" fill="#241433" stroke="#0f0718" stroke-width="2"/><g fill="#f0f4fa" stroke="#6a7486" stroke-width="1.5"><path d="M80 108l3 13 6-10zM96 112l5 13 6-12zM115 113l6 13 5-14zM133 111l8 10 2-13z"/></g>';
return '';
};
const adornoCabeza=(k,p)=>{
if (k==='giro') return '<path d="M90 50 70 40l-4 10 12 4-10 10 14 1z" fill="#c5142a" stroke="#7a0a18" stroke-width="2"/><path d="M88 57c2-10 8-17 16-20 14-5 30-4 40 4l5 8c-18-8-42-7-60 8z" fill="#fff" stroke="#7a0a18" stroke-width="2"/><path d="M89 52c16-15 40-17 57-7" stroke="#e8202f" stroke-width="5"/>';
if (k==='diablo') return '<g fill="#fff0c2" stroke="#8a5a1c" stroke-width="2.2"><path d="M88 54C76 46 74 30 82 18c2 12 10 18 20 22z"/><path d="M136 38c8-4 13-11 13-21 10 10 10 24 0 34z"/></g><path d="M82 42l8-5M150 38l-7-5" stroke="#d9a550" stroke-width="2.5"/>';
if (k==='pinto') return '<path d="M92 56c5-7 13-3 11 4-2 8-11 11-14 5-1-4 1-7 3-9z" fill="#26212a"/>';
if (k==='punk') return '<circle cx="93" cy="84" r="5" stroke="#fff3a0" stroke-width="3"/>';
return '';
};
const adornoCara=(k)=>(k==='abuelo'
? '<path d="M134 88c-10-6-20 0-21 9-5 0-8-2-10-5-1 12 12 19 23 13 5-3 8-8 11-11 5 4 11 9 18 8 10-1 14-9 12-18-3 4-7 5-10 4-5-7-15-7-23 0z" fill="#fff" stroke="#525a68" stroke-width="2.2"/><path d="M118 97c4 2 9 1 13-3M145 94c5 4 10 4 14 1" stroke="#aab2c0" stroke-width="2"/><g fill="#bfe6ff" fill-opacity=".22" stroke="#7a4a12" stroke-width="4"><circle cx="117" cy="64" r="16.5"/><circle cx="143" cy="63" r="13"/></g><path d="M101 60 86 56" stroke="#7a4a12" stroke-width="4"/><path d="M106 60l7-8M136 58l5-6" stroke="#fff" stroke-width="3" opacity=".9"/>'
: '');
const cabeza=(p,k,i,caras)=>{
const roja=k==='punk'?['#ff7a9a','#c2185b'] : ['#f03a3f','#990d20'];
return `${cresta(p,i)}${cuello(p,i)}${k==='nieve'?`<g fill="url(#${i}h)" stroke="${p.oh}" stroke-width="2.4"><circle cx="90" cy="60" r="12"/><circle cx="90" cy="80" r="12"/></g>` : ''}<ellipse cx="121" cy="68" rx="35" ry="33" fill="url(#${i}h)" stroke="${p.oh}" stroke-width="2.4"/>
<path d="M90 78c3 12 12 20 24 22" stroke="#fff" stroke-width="2.6" opacity=".3"/>${brillo(103,46,9,5,-36,.7)}${adornoCabeza(k,p)}${adornoCuello(k)}<ellipse cx="102" cy="82" rx="8" ry="5.5" fill="#ff5a6e" opacity=".42"/>
<path d="M136 93c-7 5-9 17-2 21 8 2 11-7 9-18z" fill="${roja[0]}" stroke="${roja[1]}" stroke-width="2"/><path d="M145 93c-3 6-3 15 3 17 7 0 7-9 4-17z" fill="${roja[0]}" stroke="${roja[1]}" stroke-width="2"/>${brillo(135,105,1.8,4,15)}
${caras.map((c)=>`<g class="gal-c-${c}"${c==='ok'?'' : ' opacity="0"'}>${cara(c,k,p)}</g>`).join('')}${adornoCara(k)}`;
};
const defs=(p,i)=>`<defs>${grad(i + 'c',p.c)}${grad(i + 'h',p.h)}${grad(i + 'g',p.g)}${grad(i + 'q',p.q)}</defs>`;
const SVG=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="100%" height="100%" ${R} aria-hidden="true" focusable="false">`;

export const gallo=(kk)=>{
const k=cual(kk),p=G[k],i=`gal${++cuenta}`;
return `${SVG}${defs(p,i)}<ellipse cx="98" cy="190" rx="50" ry="6" fill="#000" opacity=".2"/>${cola(p)}${ala2(p,i)}${patas()}${cuerpo(p,k,i)}${cabeza(p,k,i,['ok'])}${ala(p,k,i)}</svg>`;
};

const azar=(s)=>{let a=(Math.imul((Number(s)||0) ^ 0x5bd1e995,0x9e3779b1) ^ 0x2545f491) >>> 0;return ()=>{a=(a + 0x6d2b79f5) | 0;let t=Math.imul(a ^ (a >>> 15),1 | a);t=(t + Math.imul(t ^ (t >>> 7),61 | t)) ^ t;return ((t ^ (t >>> 14)) >>> 0) / 4294967296;};};
const FONDO=(cls,dentro)=>`<div class="gal-capa ${cls}"><svg viewBox="0 0 345 230" width="100%" height="100%" ${R} preserveAspectRatio="xMidYMax slice" aria-hidden="true">${dentro}</svg></div>`;
const fila=(y,r,paso,col,borde,s)=>{
const z=azar(s);let o='';
for (let x=-12;x < 360;x += paso) {
const px=(x + z()*5).toFixed(1),py=(y + z()*7 - 3).toFixed(1),q=z();
o += `<g transform="translate(${px} ${py})"><path d="M${-r*1.5} ${r*3.4}C${-r*1.6} ${r*1.1} ${r*1.6} ${r*1.1} ${r*1.5} ${r*3.4}z"/><circle r="${r}"/>`;
if (q < 0.32) o += `<ellipse cy="${-r*0.55}" rx="${r*2}" ry="${r*0.42}"/><path d="M${-r*0.8} ${-r*0.6}C${-r*0.6} ${-r*2.1} ${r*0.6} ${-r*2.1} ${r*0.8} ${-r*0.6}z"/>`;
else if (q < 0.55) o += `<path d="M${-r*1.1} ${r*1.6}L${-r*1.7} ${-r*0.9}M${r*1.1} ${r*1.6}L${r*1.7} ${-r*0.9}" stroke="${col}" stroke-width="${r*0.55}"/>`;
else if (q < 0.7) o += `<circle cx="${-r*0.75}" cy="${-r*0.8}" r="${r*0.5}"/><circle cx="${r*0.75}" cy="${-r*0.8}" r="${r*0.5}"/>`;
o += `<path d="M${-r*0.75} ${-r*0.72}A${r} ${r} 0 0 1 ${r*0.75} ${-r*0.72}" stroke="${borde}" stroke-width="1.4" opacity="${q < 0.32?0 : 0.7}"/></g>`;
}
return `<g fill="${col}">${o}</g>`;
};
const PAPEL=['#ff3d8b','#ffc21a','#19c8b4','#ff7a1a','#8b5cf6','#6ed62b'];
const picado=(y,comba,desf)=>{
let o=`<path d="M-10 ${y}Q172 ${y + comba*2} 355 ${y}" stroke="#fff4d6" stroke-width="1.5" opacity=".8"/>`;
for (let n=0;n < 9;n++) {
const x=2 + n*38.5,u=(x + 24) / 365,py=y + comba*4*u*(1 - u);
o += `<g transform="translate(${x.toFixed(1)} ${py.toFixed(1)}) rotate(${((0.5 - u)*comba*0.9).toFixed(1)})"><path fill-rule="evenodd" fill="${PAPEL[(n + desf) % 6]}" d="M0 0h31v20q-2.6 6-5.2 0-2.6 6-5.2 0-2.5 6-5.1 0-2.6 6-5.2 0-2.6 6-5.2 0Q2.6 26 0 20zM15.5 5l2 4 4.4.5-3.3 3 1 4.3-4.1-2.2-4.1 2.2 1-4.3-3.3-3 4.4-.5zM3 5.5a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM24 5.5a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM3 15a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM24 15a2 2 0 1 0 4 0 2 2 0 1 0-4 0z"/><path d="M0 0h31v2.5H0z" fill="#fff" opacity=".35"/></g>`;
}
return o;
};
const bulbos=()=>{let o='';for (let n=0;n < 15;n++) {const x=-4 + n*25,y=143 + ((x - 172) / 172) ** 2*-7;o += `<circle cx="${x}" cy="${y.toFixed(1)}" r="6" fill="#ffd66b" opacity=".25"/><circle cx="${x}" cy="${y.toFixed(1)}" r="2.8" fill="#fff3c0"/>`;} return o;};
const tablas=()=>{let o='';for (let n=0;n < 9;n++) {const x=20 + n*38,y=163 - ((x - 172) / 172) ** 2*7;o += `<path d="M${x} ${(y - 9).toFixed(1)}l9 9-9 9-9-9z" fill="${n % 2?'#ffb52b' : '#19b5a5'}" opacity=".9"/>`;} return o;};
const pumSvg=(txt,n,grande)=>{
let d='';const z=azar(n*77 + 5),P=13;
for (let k=0;k < P*2;k++) {const a=(k / (P*2))*6.2832 - 1.57,r=k % 2?44 : 60 + z()*16;d += `${k?'L' : 'M'}${(100 + Math.cos(a)*r*1.22).toFixed(1)} ${(75 + Math.sin(a)*r*0.88).toFixed(1)}`;}
const c=grande?['#ff3b30','#ffd21a'] : [['#ffb200','#fff2a8'],['#ff5a36','#ffe066'],['#e8338c','#ffe066']][n % 3];
return `<svg viewBox="0 0 200 150" width="100%" height="100%" ${R} aria-hidden="true"><path d="${d}z" fill="#3a0a14" transform="translate(4 6)" opacity=".55" stroke="#3a0a14" stroke-width="7"/><path d="${d}z" fill="${c[0]}" stroke="#fff" stroke-width="7"/><path d="${d}z" fill="${c[1]}" transform="translate(23 17.25) scale(.77)"/><text x="100" y="92" text-anchor="middle" font-size="46" font-weight="900" font-style="italic" font-family="inherit" textLength="${txt.length > 5?116 : 104}" lengthAdjust="spacingAndGlyphs" fill="#e01f2f" stroke="#fff" stroke-width="9" paint-order="stroke" transform="rotate(-7 100 75)">${txt}</text></svg>`;
};
const ESTRELLA=`<svg viewBox="0 0 24 24" width="100%" height="100%" ${R} aria-hidden="true"><path d="M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.8 9.2l7.1-.9z" fill="#ffd93b" stroke="#a86105" stroke-width="1.6"/><path d="M8.5 9.5 11 6" stroke="#fff" stroke-width="1.8"/></svg>`;
const plumita=(c,o)=>`<svg viewBox="0 0 24 34" width="100%" height="100%" ${R} aria-hidden="true"><path d="M12 2C2 9 2 22 11 28 22 22 22 9 12 2z" fill="${c}" stroke="${o}" stroke-width="1.8"/><path d="M12 9 11 33" stroke="${o}" stroke-width="1.8"/><path d="M7 13c0-3 2-5 3-6" stroke="#fff" stroke-width="2" opacity=".7"/></svg>`;

const CARAS=['ok','au','ma','fe'];
const capasGallo=(k)=>{
const p=G[k],i=`gal${++cuenta}`,c=(cls,d)=>`<div class="gal-p gal-${cls}">${SVG}${d}</svg></div>`;
return `<div class="gal-som"></div><div class="gal-y"><div class="gal-v"><div class="gal-w"><div class="gal-r"><div class="gal-i">${c('patas',defs(p,i) + patas())}<div class="gal-p gal-t">${c('cola',cola(p))}${c('ala2',ala2(p,i))}${c('cuerpo',cuerpo(p,k,i))}${c('cabeza',cabeza(p,k,i,CARAS))}${c('ala',ala(p,k,i))}</div>${c('sent',sentadas())}</div></div></div></div><div class="gal-orbita">${`<div class="gal-est">${ESTRELLA}</div>`.repeat(4)}</div></div>`;
};

export const CSS=`
.gal-esc{position:relative;width:100%;height:230px;height:min(230px,34dvh);overflow:hidden;border-radius:24px;background:#3a0f2c;isolation:isolate;contain:layout paint;box-sizing:border-box;user-select:none;-webkit-user-select:none}
.gal-esc *{box-sizing:border-box}
.gal-esc svg{display:block;overflow:visible;max-width:none}
.gal-cam{position:absolute;inset:0;transform-origin:50% 72%}
.gal-capa{position:absolute;inset:-5% -4% -2%;pointer-events:none}
.gal-luz{position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse 58% 62% at 50% 68%,rgba(20,4,18,0) 45%,rgba(20,4,18,.86) 100%)}
.gal-g{position:absolute;left:50%;bottom:5%;width:44%;width:min(44%,22dvh);aspect-ratio:1;transform:translateX(-50%)}
.gal-w{transform-origin:50% 58%}.gal-y,.gal-v,.gal-w,.gal-r,.gal-i,.gal-p{position:absolute;inset:0}
.gal-r{transform-origin:48% 94%}
.gal-v2{transform:scaleX(-1)}
.gal-som{position:absolute;left:20%;right:18%;bottom:1%;height:9%;border-radius:50%;background:rgba(70,26,10,.42)}
.gal-cola{transform-origin:36% 66%}
.gal-ala{transform-origin:40% 58%}
.gal-ala2{transform-origin:55% 58%}
.gal-cabeza{transform-origin:56% 54%}
.gal-sent{opacity:0}
.gal-orbita{position:absolute;left:53%;top:20%;width:0;height:0}.gal-b .gal-orbita{left:47%}
.gal-est{position:absolute;width:20px;height:20px;margin:-10px;opacity:0}
.gal-fx{position:absolute;left:50%;bottom:5%;width:44%;width:min(44%,22dvh);aspect-ratio:1;pointer-events:none;transform:translateX(-50%)}
.gal-pum{position:absolute;left:50%;top:32%;width:76%;margin:-28.5% 0 0 -38%;opacity:0;aspect-ratio:4/3}
.gal-pum.gal-gr{width:120%;margin:-45% 0 0 -60%}
.gal-pl{position:absolute;left:50%;top:42%;width:12px;height:17px;margin:-8px 0 0 -6px;opacity:0}
.gal-pol{position:absolute;left:50%;top:94%;width:22px;height:22px;margin:-11px;border-radius:50%;opacity:0;background:radial-gradient(circle at 38% 32%,#fff3d6,#e2b477)}
.gal-con{position:absolute;top:-12px;width:8px;height:11px;border-radius:3px;opacity:0}
.gal-foco{position:absolute;left:50%;top:0;bottom:3%;width:46%;margin-left:-23%;opacity:0;background:linear-gradient(180deg,rgba(255,240,180,.62),rgba(255,226,130,.1));clip-path:polygon(38% 0,62% 0,100% 100%,0 100%)}
.gal-gano{position:absolute;left:50%;top:6px;width:96px;margin-left:-48px;opacity:0;pointer-events:none}
.gal-gano b{display:block;font:italic 900 16px/1 Poppins,system-ui,sans-serif;letter-spacing:.3px;text-align:center;color:#7a1408;padding:5px 4px 6px;border-radius:99px;background:linear-gradient(180deg,#fff6b0,#ffc91f 55%,#f39a0c);box-shadow:inset 0 2px 0 rgba(255,255,255,.85),inset 0 -3px 0 rgba(160,70,0,.4),0 0 0 3px #fff,0 5px 10px rgba(0,0,0,.45)}
`;

const ESCENA=(a,b)=>`<div class="gal-cam">${FONDO('gal-pared',`<defs><radialGradient id="galf${cuenta}p" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#ff8a3d"/><stop offset=".45" stop-color="#b52a5c"/><stop offset="1" stop-color="#3d0f3a"/></radialGradient></defs><rect x="-20" y="-20" width="385" height="270" fill="url(#galf${cuenta}p)"/><g fill="#ffe9a8" opacity=".13"><path d="M40-10 0 170h110zM305-10l40 180H235z"/><path d="M172-20 110 170h125z"/></g>${fila(94,8.5,21,'#5e1a48','#ff9a5c',3)}`)}
${FONDO('gal-pub',fila(117,10.5,27,'#37102f','#e0587a',11))}
${FONDO('gal-piso',`<defs><linearGradient id="galf${cuenta}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a32a63"/><stop offset="1" stop-color="#54103a"/></linearGradient><radialGradient id="galf${cuenta}s" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#ffe0a0"/><stop offset=".6" stop-color="#efb35c"/><stop offset="1" stop-color="#b8702c"/></radialGradient></defs><path d="M-20 138Q172 150 365 138V250H-20z" fill="url(#galf${cuenta}v)"/>${tablas()}<path d="M-20 137Q172 150 365 137" stroke="#8a4a06" stroke-width="9"/><path d="M-20 136Q172 149 365 136" stroke="#ffc93a" stroke-width="6"/>${bulbos()}<path d="M-20 188Q172 162 365 188V260H-20z" fill="#4a1026" opacity=".55"/><path d="M-20 192Q172 167 365 192V260H-20z" fill="url(#galf${cuenta}s)"/><ellipse cx="172" cy="211" rx="138" ry="16" stroke="#fff6dc" stroke-width="3" opacity=".65"/><g fill="#a8642a" opacity=".45"><ellipse cx="40" cy="203" rx="5" ry="1.6"/><ellipse cx="300" cy="200" rx="6" ry="1.6"/><ellipse cx="180" cy="188" rx="4" ry="1.3"/><ellipse cx="94" cy="223" rx="6" ry="1.8"/><ellipse cx="256" cy="222" rx="5" ry="1.7"/></g>`)}
<div class="gal-foco"></div>${FONDO('gal-pic',picado(15,13,0) + picado(-4,10,3))}<div class="gal-luz"></div>
<div class="gal-g gal-a">${capasGallo(a)}</div><div class="gal-g gal-b">${capasGallo(b)}</div><div class="gal-fx"></div></div><div class="gal-gano"><b>¡GANÓ!</b></div>`;

const SAL='cubic-bezier(.2,.8,.3,1)',ENT='cubic-bezier(.6,0,.9,.4)',IO='cubic-bezier(.45,0,.55,1)',REB='cubic-bezier(.3,1.7,.5,1)';
const CANAL={
x: ['',(v)=>`translateX(${v[0] - 50}%)`,[0]],
y: ['.gal-y',(v)=>`translateY(${v[0]}%)`,[0]],
som: ['.gal-som',(v)=>`scale(${v[0]})`,[1]],
r: ['.gal-r',(v)=>`rotate(${v[0]}deg) scale(${v[1]},${v[2]})`,[0,1,1]],
t: ['.gal-t',(v)=>`translate(${v[0]}%,${v[1]}%) rotate(${v[2]}deg)`,[0,0,0]],
cb: ['.gal-cabeza',(v)=>`rotate(${v[0]}deg)`,[0]],
al: ['.gal-ala',(v)=>`translate(${v[0]}%,${v[1]}%) rotate(${v[2]}deg)`,[0,0,0]],
al2: ['.gal-ala2',(v)=>`translate(${v[0]}%,${v[1]}%) rotate(${v[2]}deg)`,[0,0,0]],
};

export const pelea=(caja,d)=>{
const {gana,sem,quieto}=d,ms=Math.max(4500,Number(d.ms)||9000),ya=Math.max(0,Number(d.ya)||0),W=gana?1 : 0,L=1 - W;
const ks=[cual(d.a),cual(d.b)],nom=ks.map((k)=>G[k].n),suena=typeof d.suena==='function'?d.suena : ()=>{};
const doc=caja.ownerDocument,esc=doc.createElement('div'),t0=performance.now() - ya;
cuenta++;esc.className='gal-esc';esc.setAttribute('role','img');
esc.setAttribute('aria-label',`Pelea de gallos de caricatura con guantes de box: ${nom[0]} contra ${nom[1]}`);
esc.innerHTML=ESCENA(ks[0],ks[1]);
caja.replaceChildren(esc);
const $=(q)=>esc.querySelector(q),g=[$('.gal-a'),$('.gal-b')],fx=$('.gal-fx'),cam=$('.gal-cam');
g[1].querySelector('.gal-v').classList.add('gal-v2');
const anis=new Set(),sones=[],z=azar(sem),S=[-1,1];

const pistas=[];
const pista=(el,prop,fmt,v0)=>{const p={el,prop,fmt,k: [{t: 0,v: v0,e: 'linear'}]};pistas.push(p);return p;};
const va=(p,a,b,v,e=IO)=>{let u=p.k.at(-1);a=Math.max(a,u.t);b=Math.max(b,a + 1);if (a > u.t) {u={t: a,v: u.v,e: 'linear'};p.k.push(u);} u.e=e;p.k.push({t: b,v,e: 'linear'});};
const opa=(el,v0)=>pista(el,'opacity',String,v0);
const C=g.map((el)=>{const o={};for (const [n,[q,f,v]] of Object.entries(CANAL)) o[n]=pista(q?el.querySelector(q) : el,'transform',f,v);o.op=opa(el,1);o.de=opa(el.querySelector('.gal-patas'),1);o.se=opa(el.querySelector('.gal-sent'),0);o.cara=CARAS.map((c)=>opa(el.querySelector('.gal-c-' + c),c==='ok'?1 : 0));return o;});
const camara=pista(cam,'transform',(v)=>`translate(${v[0]}px,${v[1]}px) scale(${v[2]})`,[0,0,1]),luz=opa($('.gal-luz'),0),pub=pista($('.gal-pub'),'transform',(v)=>`translateY(${v[0]}px)`,[0]);
const foco=opa($('.gal-foco'),0);
const mv=(n,canal,a,b,v,e)=>va(C[n][canal],a,b,[].concat(v),e);
const gesto=(n,t,c)=>C[n].cara.forEach((p,j)=>va(p,t,t + 1,CARAS[j]===c?1 : 0));
const suelta=(el,kf,t,dur,o={})=>{if (!o.iterations&&ya > t + dur) return;const a=el.animate(kf,{duration: dur,delay: t,fill: 'none',...o});a.currentTime=ya;anis.add(a);};
const nuevo=(cls,html,pon=fx)=>{const e=doc.createElement('div');e.className=cls;if (html) e.innerHTML=html;pon.append(e);return e;};
const son=(t,k)=>sones.push([t,k]);

let np=0;
const pum=(t,x,y,txt,grande)=>{
const e=nuevo('gal-pum' + (grande?' gal-gr' : ''),pumSvg(txt,np++,grande)),D=grande?820 : 520,q=`translate(${(x / 0.76).toFixed(1)}%,${(y / 0.57).toFixed(1)}%)`,qg='translate(0%,-6%)',p=grande?qg : q;
suelta(e,quieto?[{opacity: 0,transform: p},{opacity: 1,transform: p,offset: 0.25},{opacity: 1,transform: p,offset: 0.7},{opacity: 0,transform: p}]
: [{opacity: 0,transform: `${p} scale(.2) rotate(-18deg)`,easing: SAL},{opacity: 1,transform: `${p} scale(1.16) rotate(5deg)`,offset: 0.2},{opacity: 1,transform: `${p} scale(1) rotate(0deg)`,offset: 0.36},{opacity: 1,transform: `${p} scale(1.03) rotate(0deg)`,offset: 0.74},{opacity: 0,transform: `${p} scale(1.22) rotate(4deg)`}],t,quieto?D + 200 : D);
};
const plumas=(t,n,x,y,cuantas,dir)=>{
const p=G[ks[n]],col=[p.c[1],p.h[1],p.t[1]];
for (let j=0;j < cuantas;j++) {
const w=dir*(10 + z()*85) + (z() - 0.5)*60,h=-30 - z()*75,r=(z() - 0.5)*540,D=800 + z()*500,c=`translate(${(x*1.4).toFixed(0)}px,${(y*1.4).toFixed(0)}px)`;
suelta(nuevo('gal-pl',plumita(col[j % 3],p.o)),[{opacity: 1,transform: `${c} translate(0px,0px) rotate(0deg) scale(.6)`,easing: SAL},{opacity: 1,transform: `${c} translate(${(w*0.7).toFixed(0)}px,${h.toFixed(0)}px) rotate(${(r*0.6).toFixed(0)}deg) scale(1)`,offset: 0.38,easing: IO},{opacity: 1,transform: `${c} translate(${(w*1.05).toFixed(0)}px,${(h*0.25).toFixed(0)}px) rotate(${r.toFixed(0)}deg) scale(1)`,offset: 0.78},{opacity: 0,transform: `${c} translate(${(w*0.9).toFixed(0)}px,${(20 + z()*25).toFixed(0)}px) rotate(${(r*1.2).toFixed(0)}deg) scale(.9)`}],t,D);
}
};
const polvo=(t,x,n=3)=>{for (let j=0;j < n;j++) {const w=(j - (n - 1) / 2)*24,c=`translate(${(x*1.4).toFixed(0)}px,0px)`;suelta(nuevo('gal-pol'),[{opacity: 0.9,transform: `${c} scale(.3)`,easing: SAL},{opacity: 0,transform: `${c} translate(${w}px,${-8 - (j % 2)*7}px) scale(1.25)`}],t,460);}};
const tiembla=(t,f)=>{if (quieto) return;[[-f,f*0.5],[f*0.8,-f*0.4],[-f*0.5,0],[0,0]].forEach(([x,y],j)=>va(camara,t + j*45,t + j*45 + 45,[x,y,1]));va(pub,t,t + 120,[-7],SAL);va(pub,t + 120,t + 330,[0],ENT);};

const u=ms / 9000,f=Math.min(u,1.3),T1=1150*u,T2=2050*u,SUS=ms - 2950*f,CAR=ms - 2050*f,KO=ms - 1650*f,PISO=KO + 560*f;
const mitad=58;let centro=0;const base=(n)=>centro + S[n]*mitad;
const aleteo=(n,a,b,amp=1)=>{let k=0;for (let t=a;t + 80 < b;t += 90,k++) {const v=k % 2?24 : -58;mv(n,'al',t,t + 90,[0,0,v*amp],IO);mv(n,'al2',t,t + 90,[0,0,v*amp*0.8],IO);} mv(n,'al',b - 60,b,[0,0,0]);mv(n,'al2',b - 60,b,[0,0,0]);};
const salto=(n,a,b,alto)=>{const m=(a + b) / 2;mv(n,'y',a,m,-alto,SAL);mv(n,'y',m,b,0,ENT);mv(n,'som',a,m,0.62,SAL);mv(n,'som',m,b,1,ENT);};
const puno=(n,t,cual2=0)=>{const c=cual2?'al2' : 'al';mv(n,c,t - 150,t - 60,[-9,2,14],SAL);mv(n,c,t - 60,t,[17,-9,-18],ENT);mv(n,c,t + 60,t + 230,[0,0,0]);};

if (quieto) {
for (const n of [0,1]) {C[n].op.k[0].v=0;C[n].x.k[0].v=[base(n)];va(C[n].op,100,700*u,1);}
} else {
for (const n of [0,1]) {
C[n].x.k[0].v=[S[n]*190];const i0=60 + n*130,paso=(T1 - i0) / 3;
for (let j=0;j < 3;j++) {
const a=i0 + j*paso,b=a + paso;
mv(n,'x',a,b,S[n]*(190 - (132*(j + 1)) / 3),'linear');salto(n,a,b,15);
mv(n,'r',a,a + paso*0.5,[j % 2?7 : -5,0.96,1.05],SAL);mv(n,'r',a + paso*0.5,b,[0,1.09,0.9],ENT);polvo(b,S[n]*(190 - 44*(j + 1)),2);
}
mv(n,'r',T1 + n*130,T1 + n*130 + 160,[0,1,1],REB);aleteo(n,i0,T1 - 40,0.8);
const h=(T2 - T1) / 9,a=T1 + 170;
mv(n,'x',a,a + h*2.4,S[n]*47);mv(n,'r',a,a + h*2.4,[n?7 : 9,1,1]);mv(n,'cb',a,a + h*1.5,-12);
mv(n,'cb',a + h*(2.4 + n),a + h*(3.4 + n),10,REB);mv(n,'cb',a + h*(4 + n),a + h*(5 + n),-6);
mv(n,'x',T2 - h*2,T2,base(n),SAL);mv(n,'r',T2 - h*2,T2,[0,1,1]);mv(n,'cb',T2 - h*2,T2,0);
}
}
son(T2 - 60,'campana');

const N=Math.min(9,Math.max(2,Math.round((SUS - T2) / (840*u)))),D=(SUS - T2) / N;
const tipos=['gancho','brinco','aletazos','esquiva','choque'].map((v)=>[z(),v]).sort((p,q)=>p[0] - q[0]).map((p)=>p[1]);
const PAL=['¡PUM!','¡PAF!','¡ZAS!','¡POC!','¡TOMA!'].map((v)=>[z(),v]).sort((p,q)=>p[0] - q[0]).map((p)=>p[1]);
let at=z() < 0.5?0 : 1,seguidas=0;
const golpeado=(n,t,fin,emp,fuerte)=>{
gesto(n,t,'au');gesto(n,Math.min(fin - 60,t + 420*u),'ok');
if (quieto) return;
const x=C[n].x.k.at(-1).v[0];
mv(n,'x',t,t + 170,x + S[n]*emp,SAL);mv(n,'r',t,t + 90,[-24*fuerte,0.92,1.05],SAL);mv(n,'cb',t,t + 80,-20*fuerte,SAL);
mv(n,'al',t,t + 110,[0,0,-50],SAL);mv(n,'al2',t,t + 110,[0,0,-40],SAL);salto(n,t,t + 220,7*fuerte);
mv(n,'r',t + 170,t + 330,[6,1.03,0.97]);mv(n,'cb',t + 150,t + 330,0,REB);mv(n,'al',t + 170,t + 330,[0,0,0]);mv(n,'al2',t + 170,t + 330,[0,0,0]);mv(n,'r',t + 330,t + 420,[0,1,1]);
};
for (let e=0;e < N;e++) {
const t=T2 + e*D,fin=t + D,k=(p)=>t + p*D,tipo=tipos[e % 5],n=at,m=1 - n,ad=-S[n];// n ataca hacia ad
const toca=base(m) - ad*66,ex=base(m) - ad*24,ey=-4 + z()*8;let pega=n,h=k(0.42);
if (quieto) {
h=k(0.4);if (tipo==='esquiva') pega=m;
pum(h,S[1 - pega]*34,0,PAL[e % 5]);golpeado(1 - pega,h,fin,0,0);if (tipo==='choque') golpeado(pega,h,fin,0,0);son(h,'golpe');
} else if (tipo==='gancho') {
mv(n,'r',k(0.02),k(0.2),[-11,1.05,0.95]);mv(n,'x',k(0.02),k(0.2),base(n) - ad*6);mv(n,'x',k(0.22),h,toca,ENT);mv(n,'r',k(0.22),h,[13,1,1],ENT);puno(n,h);polvo(k(0.23),base(n),2);
golpeado(m,h,fin,11,1);pum(h,ex,ey,PAL[e % 5]);plumas(h,m,ex,0,4,ad);son(h,'golpe');tiembla(h,4);
} else if (tipo==='brinco') {
h=k(0.5);mv(n,'r',k(0.02),k(0.16),[0,1.14,0.8],SAL);mv(n,'x',k(0.17),h,toca,'linear');mv(n,'r',k(0.17),k(0.32),[-10,0.94,1.08],SAL);mv(n,'r',k(0.32),h,[20,1,1],ENT);
mv(n,'y',k(0.17),k(0.36),-27,SAL);mv(n,'y',k(0.38),h,-9,ENT);mv(n,'y',h,h + 130,0,ENT);mv(n,'som',k(0.17),k(0.36),0.55);mv(n,'som',k(0.38),h + 130,1,ENT);
aleteo(n,k(0.17),h - 150);puno(n,h);golpeado(m,h,fin,9,0.9);pum(h,ex,ey - 6,PAL[e % 5]);plumas(h,m,ex,-8,4,ad);son(h,'golpe');tiembla(h,4);
} else if (tipo==='aletazos') {
const hs=[0.27,0.42,0.57].map(k);mv(n,'x',k(0.05),hs[0],toca,ENT);mv(n,'r',k(0.05),hs[0],[10,1,1],ENT);
hs.forEach((q,j)=>{
if (j) mv(n,'x',q - 80,q,toca + ad*4*j,ENT);
mv(n,j % 2?'al2' : 'al',q - 60,q,[16,-8,-20],ENT);mv(n,j % 2?'al2' : 'al',q + 20,q + 110,[0,0,0]);
if (j < 2) {gesto(m,q,'au');mv(m,'x',q,q + 80,base(m) + ad*4*(j + 1),SAL);mv(m,'r',q,q + 60,[-12,1,1],SAL);mv(m,'r',q + 60,q + 110,[-4,1,1]);mv(m,'cb',q,q + 50,-14);mv(m,'cb',q + 50,q + 110,0);plumas(q,m,ex,-2,2,ad);}
son(q,'golpe');
});
h=hs[2];golpeado(m,h,fin,8,0.8);pum(h,ex + ad*8,ey,PAL[e % 5]);plumas(h,m,ex,0,3,ad);tiembla(h,3);
} else if (tipo==='esquiva') {
h=k(0.56);pega=m;const q=k(0.33);
mv(n,'r',k(0.02),k(0.14),[-11,1.05,0.95]);mv(n,'x',k(0.15),q,toca + ad*6,ENT);mv(n,'r',k(0.15),q,[20,1,1],ENT);puno(n,q);
mv(m,'r',q - 130,q - 20,[-6,1.2,0.62],SAL);mv(m,'r',h - 80,h,[12,0.95,1.08],ENT);mv(m,'x',h - 80,h,base(m) - ad*3,ENT);puno(m,h);mv(m,'r',h + 80,h + 250,[0,1,1]);
golpeado(n,h,fin,10,1.1);pum(h,toca + ad*26,ey - 5,PAL[e % 5]);plumas(h,n,toca + ad*20,0,4,-ad);son(h,'golpe');son(h + 90,'uy');tiembla(h,4);
} else {
h=k(0.46);
for (const j of [0,1]) {
mv(j,'r',k(0.02),k(0.15),[-6,1.12,0.82],SAL);mv(j,'x',k(0.16),h,centro + S[j]*34,'linear');mv(j,'y',k(0.16),h,-20,SAL);mv(j,'som',k(0.16),h,0.6,SAL);mv(j,'r',k(0.16),h,[15,1,1]);aleteo(j,k(0.16),h - 150);puno(j,h);
gesto(j,h,'au');gesto(j,h + 380*u,'ok');mv(j,'x',h,k(0.8),base(j),SAL);mv(j,'y',h,k(0.68),0,ENT);mv(j,'som',h,k(0.68),1,ENT);mv(j,'r',h,h + 110,[-20,1,1],SAL);mv(j,'r',h + 110,k(0.68),[0,1.1,0.88]);mv(j,'r',k(0.68),k(0.8),[0,1,1],REB);mv(j,'cb',h,h + 90,-16,SAL);mv(j,'cb',h + 90,k(0.75),0);plumas(h,j,centro,-18,3,S[j]);
}
pum(h,centro,-20,PAL[e % 5]);son(h,'golpe');son(h + 90,'uy');tiembla(h,5);pega=-1;
}
if (pega >= 0&&!quieto) centro=Math.max(-9,Math.min(9,centro - S[pega]*6));
if (!quieto) for (const j of [0,1]) {mv(j,'x',Math.max(h + 200,fin - 0.24*D),fin,base(j),IO);mv(j,'r',fin - 0.2*D,fin,[0,1,1]);}
if (z() < 0.62||seguidas >= 1) {at=1 - at;seguidas=0;} else seguidas++;
}

centro=0;
va(luz,SUS,SUS + 300,1);son(SUS + 160,'uy');
if (!quieto) {
va(camara,SUS,CAR,[0,0,1.07],IO);
for (const n of [0,1]) {
const h=(CAR - SUS) / 4;mv(n,'x',SUS,SUS + h*1.3,S[n]*62);mv(n,'cb',SUS,SUS + h,7);
for (let j=0;j < 2;j++) {mv(n,'r',SUS + h*(0.6 + j*1.2),SUS + h*(1.2 + j*1.2),[4,1.05,0.93]);mv(n,'r',SUS + h*(1.2 + j*1.2),SUS + h*(1.8 + j*1.2),[4,0.98,1.03]);}
mv(n,'r',SUS + h*3.1,CAR,[-15,1.08,0.9],SAL);mv(n,'al',SUS + h*3,CAR,[-10,2,20],SAL);mv(n,'al2',SUS + h*3,CAR,[-6,0,12],SAL);
mv(n,'x',CAR,KO,S[n]*34,ENT);mv(n,'y',CAR,KO,-20,SAL);mv(n,'som',CAR,KO,0.6,SAL);mv(n,'r',CAR,KO,[16,1,1],ENT);mv(n,'al',KO - 90,KO,[17,-9,-18],ENT);mv(n,'cb',CAR,KO,0);polvo(CAR,S[n]*60,3);
}
}
pum(KO,0,-10,'¡PUUUM!',1);son(KO,'golpe');son(KO + 120,'uy');va(luz,KO,KO + 250,0);
const xw=S[W]*47,xl=S[L]*56;
if (quieto) {
for (const n of [0,1]) va(C[n].op,KO,KO + 260,0);
const c=KO + 270;
mv(L,'x',c,c + 1,xl);mv(W,'x',c,c + 1,xw);
for (const n of [0,1]) va(C[n].op,c + 90,c + 450,1);
} else {
plumas(KO,L,0,-14,9,S[L]);
[[-8,4],[7,-4],[-5,2],[3,-1],[0,0]].forEach(([x,y],j)=>va(camara,KO + j*50,KO + j*50 + 50,[x,y,1 + 0.04*(1 - j / 4)]));
const m=KO + 210*f;gesto(L,KO,'au');
mv(L,'x',KO,PISO,xl,SAL);mv(L,'y',KO,m,-34,SAL);mv(L,'y',m,PISO,0,ENT);mv(L,'som',KO,m,0.5,SAL);mv(L,'som',m,PISO,1.12,ENT);
suelta(g[L].querySelector('.gal-w'),[{transform: 'rotate(0deg)'},{transform: 'rotate(-360deg)'}],KO,PISO - KO,{easing: 'cubic-bezier(.3,.3,.6,1)'});mv(L,'r',KO,KO + 120,[0,1,1]);mv(L,'al',KO,KO + 120,[0,0,-70],SAL);mv(L,'al2',KO,KO + 120,[0,0,-50],SAL);
mv(L,'r',PISO,PISO + 90,[0,1.16,0.8],SAL);mv(L,'r',PISO + 90,PISO + 330,[0,1,1],REB);polvo(PISO,xl,5);
mv(W,'x',KO,KO + 420*f,xw,SAL);mv(W,'y',KO,KO + 300*f,0,ENT);mv(W,'som',KO,KO + 300*f,1,ENT);mv(W,'r',KO,KO + 300*f,[0,1.1,0.88]);mv(W,'r',KO + 300*f,KO + 460*f,[0,1,1],REB);mv(W,'al',KO + 80,KO + 300*f,[0,0,0]);mv(W,'al2',KO + 80,KO + 300*f,[0,0,0]);
}
const Q=quieto?KO + 270 : PISO,dq=quieto?1 : 160;
gesto(L,Q,'ma');va(C[L].de,Q,Q + 1,0);va(C[L].se,Q,Q + 1,1);
mv(L,'t',Q,Q + dq,[-3,11,-7],SAL);mv(L,'al',Q,Q + dq + 60,[-3,-2,26],SAL);mv(L,'al2',Q,Q + dq + 60,[-3,0,24],SAL);mv(L,'cb',Q,Q + dq,8,SAL);
const F=quieto?Q : KO + 480*f;gesto(W,F,'fe');
mv(W,'al',F,F + dq + 40,[-3,-5,-92],REB);mv(W,'al2',F,F + dq + 40,[11,-15,-38],REB);mv(W,'cb',F,F + dq,-9,REB);
va(foco,F,F + 350,1);$('.gal-foco').style.left=`calc(50% + ${S[W]*20}%)`;
son(F + 60,'campana');son(PISO + 200,'aplauso');
const gano=$('.gal-gano'),G0=PISO + 120;gano.style.left=`${50 + S[W]*20}%`;
const pg=opa(gano,0);va(pg,G0,G0 + (quieto?350 : 120),1);
if (!quieto) {
suelta(gano,[{transform: 'scale(.3) rotate(-14deg)',easing: REB},{transform: 'scale(1) rotate(-3deg)'}],G0,380);
suelta(gano,[{transform: 'scale(1) rotate(-3deg)'},{transform: 'scale(1.06) rotate(2deg)'}],G0 + 380,520,{iterations: Infinity,direction: 'alternate',easing: 'ease-in-out'});
}

for (const p of pistas) {
const k=p.k;if (k.length===1) {p.el.style[p.prop]=p.fmt(k[0].v);continue;}
if (k.at(-1).t < ms) k.push({t: ms,v: k.at(-1).v});
const largo=k.at(-1).t,a=p.el.animate(k.map((q)=>({offset: q.t / largo,[p.prop]: p.fmt(q.v),easing: q.e||'linear'})),{duration: largo,fill: 'both'});
a.currentTime=Math.min(ya,largo);anis.add(a);
}

const est=[...g[L].querySelectorAll('.gal-est')];
if (quieto) {
est.forEach((e,j)=>{e.style.transform=`translate(${[-30,-11,11,30][j]}px,${[-2,-13,-13,-2][j]}px)`;const p=e.animate([{opacity: 0},{opacity: 1}],{duration: 350,delay: Q + 120,fill: 'both'});p.currentTime=ya;anis.add(p);});
} else {
for (const n of [0,1]) {
const i=g[n].querySelector('.gal-i'),P=230 + n*14;
suelta(i,[{transform: 'translateY(0%)'},{transform: 'translateY(-2.6%)'}],T1,P,{iterations: Math.floor((KO - T1) / P / 2)*2,direction: 'alternate',easing: 'ease-in-out'});
suelta(g[n].querySelector('.gal-cola'),[{transform: 'rotate(-5deg)'},{transform: 'rotate(6deg)'}],0,310 + n*40,{iterations: Infinity,direction: 'alternate',easing: 'ease-in-out'});
}
suelta(g[W].querySelector('.gal-i'),[{transform: 'translateY(0%) scale(1.07,.92)',easing: SAL},{transform: 'translateY(-13%) scale(.97,1.04)',offset: 0.45,easing: ENT},{transform: 'translateY(0%) scale(1.07,.92)'}],F + 120,520,{iterations: Infinity});
suelta(g[L].querySelector('.gal-i'),[{transform: 'rotate(-3deg)'},{transform: 'rotate(3deg)'}],PISO + 330,720,{iterations: Infinity,direction: 'alternate',easing: 'ease-in-out'});
g[L].querySelector('.gal-i').style.transformOrigin='48% 94%';g[W].querySelector('.gal-i').style.transformOrigin='48% 94%';
est.forEach((e,j)=>{
const kf=[];for (let q=0;q <= 12;q++) {const w=(q / 12 + j / 4)*6.28318,s=Math.sin(w);kf.push({transform: `translate(${(Math.cos(w)*34).toFixed(1)}px,${(s*9).toFixed(1)}px) scale(${(0.82 + s*0.24).toFixed(2)})`,opacity: +(0.8 + s*0.2).toFixed(2)});}
suelta(e,kf,PISO + 60,1500,{iterations: Infinity});
});
suelta($('.gal-pic'),[{transform: 'translateX(-3px) rotate(-.4deg)'},{transform: 'translateX(3px) rotate(.4deg)'}],0,1700,{iterations: Infinity,direction: 'alternate',easing: 'ease-in-out'});
suelta($('.gal-pub'),[{transform: 'translateY(0px)'},{transform: 'translateY(-7px)'}],PISO + 200,250,{iterations: Infinity,direction: 'alternate',easing: 'ease-in-out'});
for (let j=0;j < 16;j++) {
const e=nuevo('gal-con','',cam);e.style.left=`${(j*6.2 + z()*4).toFixed(1)}%`;e.style.background=PAPEL[j % 6];const w=(z() - 0.5)*50,r=260 + z()*460;
suelta(e,[{opacity: 1,transform: 'translate(0px,0px) rotate(0deg)'},{opacity: 1,transform: `translate(${w.toFixed(0)}px,125px) rotate(${(r*0.5).toFixed(0)}deg)`,offset: 0.5},{opacity: 1,transform: `translate(${(w*0.3).toFixed(0)}px,215px) rotate(${(r*0.88).toFixed(0)}deg)`,offset: 0.88},{opacity: 0,transform: `translate(0px,245px) rotate(${r.toFixed(0)}deg)`}],F + z()*900,1500 + z()*900,{iterations: Infinity});
}
}

const relojes=new Set();let fin=false,vista=caja.isConnected;
const quita=()=>{if (fin) return;fin=true;for (const r of relojes) clearTimeout(r);relojes.clear();clearInterval(guardia);for (const a of anis) a.cancel();anis.clear();if (esc.parentNode===caja) esc.remove();};
const guardia=setInterval(()=>{if (esc.isConnected) vista=true;else if (vista) quita();},300);
const alas=(t,h)=>{if (t <= ya) {if (h.siempre) h();return;} const r=setTimeout(()=>{relojes.delete(r);if (fin) return;if (!h.siempre&&(!esc.isConnected||performance.now() - t0 - t > 350)) return;h();},t - ya);relojes.add(r);};
for (const [t,k] of sones) alas(t,()=>{try {suena(k);} catch {/* sin sonido */}});
const di=()=>esc.setAttribute('aria-label',`Ganó ${nom[W]}. ${nom[L]} quedó sentado y mareado, con estrellitas`);di.siempre=true;alas(PISO + 200,di);
return {quita};
};
