// El banco en internet. almacen: leer, guardar, leeFoto, ponFoto y cabe() (si aún se pueden crear mesas).
import { atender } from './api.mjs';
export const nube = (almacen, origenes) => async (req) => {
  const o = req.headers.get('origin') || '', h = { 'cache-control': 'no-store', vary: 'origin', 'access-control-allow-origin': origenes.includes(o) ? o : origenes[0], 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST', 'access-control-max-age': '86400' }, di = (n, j) => new Response(JSON.stringify(j), { status: n, headers: { ...h, 'content-type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  if (req.method !== 'POST') return di(405, { error: 'Solo se aceptan jugadas' });
  if (o && !origenes.includes(o)) return di(403, { error: 'Abre la app desde su dirección' });
  const s = await req.text(); if (s.length > 120000) return di(413, { error: 'Es demasiado grande' });
  let d; try { d = JSON.parse(s); } catch { return di(400, { error: 'No se entendió la jugada' }); }
  try { if (d?.a === 'crear' && !(await almacen.cabe())) return di(429, { error: 'Se crearon muchas mesas hoy. Intenta más tarde' }); return di(...(await atender(almacen, d))); } catch (e) { console.error(e); return di(500, { error: 'El banco no respondió. Intenta otra vez' }); }
};
