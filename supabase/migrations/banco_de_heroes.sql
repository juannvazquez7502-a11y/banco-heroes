-- Todo vive en un esquema propio que la API pública de Supabase no expone. Solo entra la función "banco".
create schema if not exists banco_heroes;
revoke all on schema banco_heroes from public, anon, authenticated;
create table if not exists banco_heroes.mesas (code text primary key check (code ~ '^[A-Z]{5}$'), v integer not null, m jsonb not null, creada timestamptz not null default now());
create table if not exists banco_heroes.fotos (clave text primary key, code text not null references banco_heroes.mesas (code) on delete cascade, img text not null check (length(img) < 120000));
create index if not exists mesas_creada on banco_heroes.mesas (creada);
create index if not exists fotos_code on banco_heroes.fotos (code);
create table if not exists banco_heroes.paquetes (clave text primary key check (clave ~ '^[a-z0-9]{24}$'), datos jsonb not null);
alter table banco_heroes.paquetes enable row level security;
alter table banco_heroes.mesas enable row level security;
alter table banco_heroes.fotos enable row level security;
revoke all on all tables in schema banco_heroes from public, anon, authenticated;
