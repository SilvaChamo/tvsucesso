-- Visitas do site público. Sem cookies nem dados pessoais: o visitante é um hash diário. Só o servidor lê e escreve
begin;
create table if not exists tvsucesso.site_hits (
  id bigint generated always as identity primary key,
  path text not null,
  news_slug text,
  visitor text not null,
  country text,
  device text,
  referrer text,
  created_at timestamptz not null default now()
);
create index if not exists idx_site_hits_data on tvsucesso.site_hits (created_at);
create index if not exists idx_site_hits_leitor on tvsucesso.site_hits (visitor, news_slug, created_at);
alter table tvsucesso.site_hits enable row level security;
revoke all on tvsucesso.site_hits from anon, authenticated;
grant all on tvsucesso.site_hits to service_role;
notify pgrst, 'reload schema';
commit;
