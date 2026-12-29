-- TV Sucesso: esquema próprio na Supabase partilhada. Só acrescenta; pode voltar a correr-se
begin;
create schema if not exists tvsucesso;
grant usage on schema tvsucesso to anon, authenticated, service_role;
set local search_path = tvsucesso, extensions;

create or replace function tvsucesso.e_admin() returns boolean language sql stable as $f$
  -- só sessões do login próprio: a chave que assina as sessões é comum a todos os sites
  select coalesce(auth.jwt() ->> 'iss' = 'tvsucesso-login' and auth.jwt() -> 'app_metadata' ->> 'tv_role' = 'administrador', false)
$f$;

create table if not exists noticias (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text not null default '',
  body text[] not null default '{}',
  image text not null,
  date_label text not null,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  estado text not null default 'publicado',
  views integer not null default 0,
  categorias text[] not null default '{}',
  destaque boolean not null default true,
  legenda text not null default '',
  recorte jsonb,
  autor text
);
alter table noticias add column if not exists autor text;
create table if not exists definicoes (chave text primary key, valor jsonb, updated_at timestamptz not null default now());
create table if not exists media_details (
  id uuid primary key default gen_random_uuid(),
  file_name text not null unique, alt_text text, title text, caption text, description text,
  updated_at timestamptz not null default now()
);

create or replace function incrementar_visualizacao_noticia(noticia_slug text) returns void
language sql security definer set search_path = tvsucesso as $f$
  update noticias set views = views + 1 where slug = noticia_slug and estado = 'publicado';
$f$;

grant select on noticias, media_details to anon;
grant select, insert, update, delete on noticias, media_details to authenticated;
grant all on noticias, definicoes, media_details to service_role;
grant execute on all functions in schema tvsucesso to anon, authenticated, service_role;

alter table noticias enable row level security;
alter table definicoes enable row level security;  -- sem políticas: só a chave de serviço
alter table media_details enable row level security;
drop policy if exists ler on noticias;
drop policy if exists gerir on noticias;
drop policy if exists ler on media_details;
drop policy if exists gerir on media_details;
create policy ler on noticias for select using (estado = 'publicado');
create policy gerir on noticias for all to authenticated using (tvsucesso.e_admin()) with check (tvsucesso.e_admin());
create policy ler on media_details for select using (true);
create policy gerir on media_details for all to authenticated using (tvsucesso.e_admin()) with check (tvsucesso.e_admin());

insert into storage.buckets (id, name, public) values ('tvsucesso-media', 'tvsucesso-media', true) on conflict (id) do nothing;
drop policy if exists tvsucesso_media_ler on storage.objects;
drop policy if exists tvsucesso_media_gerir on storage.objects;
create policy tvsucesso_media_ler on storage.objects for select using (bucket_id = 'tvsucesso-media');
create policy tvsucesso_media_gerir on storage.objects for all to authenticated
  using (bucket_id = 'tvsucesso-media' and tvsucesso.e_admin()) with check (bucket_id = 'tvsucesso-media' and tvsucesso.e_admin());
commit;
