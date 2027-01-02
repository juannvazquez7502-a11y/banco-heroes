// La ventana de la cárcel, dibujada por la app de verdad con un documento de mentiras. No abre puertos ni navegador.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { mesa } from './mesa.mjs';

const nodo = () => new Proxy({ innerHTML: '', textContent: '', value: '', dataset: {}, style: {}, classList: { add() {}, remove() {}, toggle() {} }, open: false }, { get: (o, k) => (k in o ? o[k] : k === 'querySelector' ? () => null : k === 'querySelectorAll' ? () => [] : typeof k === 'string' ? () => {} : undefined), set: (o, k, v) => { o[k] = v; return true; } });
const N = {}; for (const k of ['#app', '#nav', '#dlg', '#ev', '#toast', '#alerta']) N[k] = nodo();
Object.assign(globalThis, { document: { querySelector: (s) => N[s] || null, querySelectorAll: () => [], baseURI: 'http://x/', addEventListener() {}, body: nodo(), activeElement: null, hidden: true, getElementById: () => null, createElement: nodo }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, location: { hash: '', href: 'http://x/', origin: 'http://x', pathname: '/', hostname: 'x' }, history: { replaceState() {} }, MutationObserver: class { observe() {} }, addEventListener() {}, scrollTo() {}, scrollY: 0, isSecureContext: false, matchMedia: () => ({ matches: false, addEventListener() {} }), window: globalThis });
globalThis.setInterval = () => 0; globalThis.setTimeout = () => 0;
const base = new URL('../public/', import.meta.url).href, src = fs.readFileSync(new URL('../public/app.mjs', import.meta.url), 'utf8').replace(/from '\.\//g, "from '" + base) + '\nexport const PR = { A, PEST, pon: (v) => { V = v; V.t0 = Date.now(); } };';
const { PR } = await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
const t = (ed) => [{ ed, n: ed, sim: '$', ini: 1500, sal: 200 }];
const celda = (h, exp, cel, ed = 'm-clasico') => { const S = mesa(2, exp, t(ed)); S.p(0).h = h; S.p(1).h = 'cap'; S.p(0).jail = 1; S.p(0).cel = cel ? S.p(1).id : ''; PR.pon(S.ver(0)); N['#dlg'].innerHTML = ''; PR.A.carcel(); return N['#dlg'].innerHTML; };

test('cárcel: Pasaporte siempre ve su botón, menos en la Súper Cárcel, y nadie más sale gratis', () => {
  for (const exp of [{}, { carcel: 1 }]) { assert.match(celda('pasaporte', exp), /data-a="poder">Pase diplomático/); assert.doesNotMatch(celda('pasaporte', exp, 1), /data-a="poder"/); const h = celda('iron', exp, 0, 't-marvel3'); assert.doesNotMatch(h, /data-a="(poder|libre)"/); assert.match(celda('iron', exp), /data-v="pagar"/); }
  assert.match(celda('iron', {}, 0, 'm-tramposos'), /data-a="libre"/); assert.match(celda('iron', {}), /Usé una carta de mi caja/);
});

test('la pestaña Mesa se dibuja en una mesa vieja sin el dato de la caja', () => {
  const S = mesa(2, {}, t('m-super')); for (const x of S.M.tab) { delete x.ed; delete x.cat; delete x.cas; delete x.cv; } PR.pon(S.ver(0)); for (const k of ['banco', 'tablero', 'mesa']) assert.doesNotMatch(PR.PEST[k](), /undefined|NaN/);
});
