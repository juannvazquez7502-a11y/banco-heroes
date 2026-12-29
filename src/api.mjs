// Atiende las peticiones de los celulares. "almacen" guarda mesas: leer(code) -> {M, marca} | null, y guardar(code, M, marca) -> bool. borrar(code) quita la mesa y sus fotos.
import { randomInt } from 'node:crypto';
import { crear, unir, vuelvo, deja, operar, ver, foto, emote, emotes, tictac, vivoEv, jalon, estilo, borrable, reloj, precios, anuncia, Falla } from './juego.mjs';

import { FISICAS } from '../public/poderes.mjs';
// Quien ya estaba en una mesa vieja con otra ficha sí puede volver a entrar.
const deCaja = (d, M) => { if (!FISICAS.includes(d.h) && !M?.pl.some((p) => p.h === d.h)) throw new Falla('Elige una ficha de tus cajas'); };
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const codigo = () => Array.from({ length: 5 }, () => LETRAS[randomInt(LETRAS.length)]).join('');

// Toda respuesta dice a qué hora llegó y a qué hora salió, para poner en hora a los celulares.
export const atender = async (almacen, d) => { const a = Date.now(), r = await atiende(almacen, d); if (r[1] && typeof r[1] === 'object' && r[0] === 200 && d?.a !== 'paquete') Object.defineProperty(r[1], 'toJSON', { value() { return { ...this, hr: [a, Date.now()] }; } }); return r; };
const atiende = async (almacen, d) => {
  try {
    if (d?.a === 'crear') {
      for (let i = 0; i < 5; i++) {
        deCaja(d); const code = codigo(), M = crear(code, d.tableros, d.exp), r = unir(M, d);
        if (await almacen.guardar(code, M, null)) return [200, { ...r, code }];
      }
      return [503, { error: 'No se pudo crear la mesa. Intenta otra vez' }];
    }
    if (d?.a === 'paquete') { const k = String(d.k || ''), x = /^[a-z0-9]{24}$/.test(k) && await almacen.leePaquete?.(k); return x ? [200, x] : [404, { error: 'Ese enlace de dibujos no sirve' }]; }
    const code = String(d?.code || '').toUpperCase();
    if (!/^[A-Z]{5}$/.test(code)) throw new Falla('El código lleva 5 letras');
    for (let i = 0; i < 8; i++) {
      const g = await almacen.leer(code);
      if (!g) return [404, { error: 'No existe una mesa con ese código' }];
      const M = g.M;
      if (d.a === 'mesa') return [200, { ocupados: M.pl.map((p) => [p.h, p.n]), tableros: M.tab.map((t) => t.n), fin: M.fin }];
      // El personaje a color: solo el de la pregunta que está en juego, y solo si la mesa tiene la clave del enlace personal.
      if (d.a === 'cara') { if (!d.tok || !M.pl.some((p) => p.tok === d.tok)) throw new Falla('Vuelve a entrar a la mesa'); const r = M.sorp?.r; return [200, { img: (M.dib && r?.col && r.sil === d.s && await almacen.leeCara?.(M.dib.k, r.sil)) || '' }]; }
      if (d.a === 'vuelvo') return [200, vuelvo(M, d)];
      if (d.a === 'deja') { const falta = deja(M, d.tok, d); M.v++; if (await almacen.guardar(code, M, g.marca)) return [200, { vista: ver(M, d.tok), falta }]; continue; }
      if (d.a === 'borrar') { borrable(M, d.tok); await almacen.borrar(code); return [200, { ok: 1 }]; }
      if (d.a === 'ver') {
        // El reloj avanza con quien pregunta. Los precios nuevos no cuentan como jugada: solo bajan ellos.
        const r = reloj(M), an = anuncia(M); if (r > 1 || an) M.v++; if ((r || an) && !(await almacen.guardar(code, M, g.marca))) continue;
        const r2 = M.v !== d.v ? ver(M, d.tok) : d.b === undefined || d.b === (M.rel?.n || 0) ? { igual: 1 } : { igual: 1, ...precios(M, d.tok) }, em = emotes(M), rit = tictac(M), viv = vivoEv(M); return [200, { ...r2, ...(em.length ? { em } : {}), ...(rit === undefined ? {} : { rit }), ...(viv ? { viv } : {}) }];
      }
      // Los jalones de la cuerda no cuentan como jugada: van sumados y, si dos chocan, el siguiente envío lo arregla.
      if (d.a === 'jala') { if (jalon(M, d.tok, d.n) && !(await almacen.guardar(code, M, g.marca))) continue; return [200, { ok: 1 }]; }
      if (d.a === 'emote') { const ok = emote(M, d.tok, d.k); if (ok && !(await almacen.guardar(code, M, g.marca))) continue; const p = M.pl.find((q) => q.tok === d.tok).id; return [200, ok ? { ok: 1, en: emotes(M).find((e) => e.p === p).en } : { ok: 1 }]; }
      if (d.a === 'estilo') { if (estilo(M, d.tok, d)) { M.v++; if (!(await almacen.guardar(code, M, g.marca))) continue; } return [200, { ok: 1 }]; }
      if (d.a === 'foto') {
        const clave = `${code}-${d.id}`; foto(M, d.tok, String(d.id), d.img); if (d.img === undefined) return [200, { img: await almacen.leeFoto(clave) }];
        M.v++; await almacen.ponFoto(clave, d.img); if (await almacen.guardar(code, M, g.marca)) return [200, { vista: ver(M, d.tok) }]; continue;
      }
      // Los dibujos del enlace personal: los puede poner quien esté en la mesa y tenga la clave. No cambian las fotos que ya hay.
      if (d.a === 'dibujos') {
        const k = String(d.k || ''); if (!d.tok || !M.pl.some((p) => p.tok === d.tok)) throw new Falla('Vuelve a entrar a la mesa'); const x = /^[a-z0-9]{24}$/.test(k) && await almacen.leePaquete?.(k); if (!x) return [404, { error: 'Ese enlace de dibujos no sirve' }];
        const l = M.tab.filter((t) => t.ed === x.caja).flatMap((t) => Object.entries(x.fotos || {}).filter(([i, z]) => t.cat?.[i] && !M.fotos?.[`${t.id}_${i}`] && typeof z === 'string' && z.length < 110000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(z)).map(([i, z]) => [`${t.id}_${i}`, z]));
        if (!l.length) { if (M.dib) return [200, { vista: ver(M, d.tok) }]; M.dib = { k, c: x.caja }; M.v++; if (await almacen.guardar(code, M, g.marca)) return [200, { vista: ver(M, d.tok) }]; continue; } for (const [id, z] of l) await almacen.ponFoto(`${code}-${id}`, z, 1); // el 1 es: solo si nadie puso otra
        M.fotos ??= {}; for (const [id] of l) M.fotos[id] = M.v + 1; M.dib = { k, c: x.caja }; M.v++; if (await almacen.guardar(code, M, g.marca)) return [200, { vista: ver(M, d.tok) }]; continue;
      }
      let r;
      if (d.a === 'unir') { deCaja(d, M); r = unir(M, d); }
      else if (d.a === 'op') r = (reloj(M, Date.now(), 1), operar(M, d.tok, d.op, d.k));
      else throw new Falla('Petición desconocida');
      anuncia(M); M.v++;
      if (await almacen.guardar(code, M, g.marca)) return r.error ? [400, r] : [200, d.a === 'op' ? { ...r, vista: ver(M, d.tok) } : { ...r, code }];
    }
    return [503, { error: 'La mesa está ocupada. Intenta otra vez' }];
  } catch (e) {
    if (e instanceof Falla) return [400, { error: e.message }];
    console.error(e);
    return [500, { error: 'Algo falló en el banco' }];
  }
};
