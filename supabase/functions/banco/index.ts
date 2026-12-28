// Función de Supabase. Guarda cada mesa solo si nadie la cambió mientras tanto. Las mesas se borran a los 14 días.
import postgres from 'npm:postgres@3.4.5';
import { nube } from '../../../src/nube.mjs';
const sql = postgres(Deno.env.get('SUPABASE_DB_URL')!, { max: 2, prepare: false, idle_timeout: 20 });
const almacen = {
  leer: async (c: string) => { const [r] = await sql`select m, v from banco_heroes.mesas where code = ${c}`; return r ? { M: r.m, marca: r.v } : null; },
  guardar: async (c: string, M: any, marca: number | null) => (marca === null
    ? await sql`insert into banco_heroes.mesas (code, v, m) values (${c}, ${M.v}, ${sql.json(M)}) on conflict do nothing`
    : await sql`update banco_heroes.mesas set v = ${marca + 1}, m = ${sql.json(M)} where code = ${c} and v = ${marca}`).count === 1,
  borrar: async (c: string) => { await sql`delete from banco_heroes.mesas where code = ${c}`; },
  leeFoto: async (k: string) => (await sql`select img from banco_heroes.fotos where clave = ${k}`)[0]?.img || '',
  // nueva: solo se guarda si nadie puso otra antes.
  ponFoto: async (k: string, x: string, nueva?: number) => { if (nueva) await sql`insert into banco_heroes.fotos (clave, code, img) values (${k}, ${k.slice(0, 5)}, ${x}) on conflict (clave) do nothing`; else await sql`insert into banco_heroes.fotos (clave, code, img) values (${k}, ${k.slice(0, 5)}, ${x}) on conflict (clave) do update set img = excluded.img`; },
  leePaquete: async (k: string) => (await sql`select datos from banco_heroes.paquetes where clave = ${k}`)[0]?.datos || null,
  leeCara: async (k: string, id: string) => (await sql`select img from banco_heroes.caras where clave = ${k} and id = ${id}`)[0]?.img || '',
  cabe: async () => { await sql`delete from banco_heroes.mesas where creada < now() - interval '14 days'`; const [r] = await sql`select count(*)::int as n from banco_heroes.mesas where creada > now() - interval '1 day'`; return r.n < 60; },
};
Deno.serve(nube(almacen, ['https://juannvazquez7502-a11y.github.io']));
