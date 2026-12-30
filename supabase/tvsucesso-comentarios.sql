-- Comentários das notícias. Só o servidor (chave de serviço) lê e escreve: o correio do leitor nunca fica público
begin;
create table if not exists tvsucesso.comments (
  id uuid primary key default gen_random_uuid(),
  news_slug text not null,
  name text not null,
  email text not null,
  website text,
  content text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'spam', 'trash')),
  ip_hash text,
  created_at timestamptz not null default now()
);
create index if not exists idx_comments_slug_status on tvsucesso.comments (news_slug, status, created_at);
alter table tvsucesso.comments enable row level security;
revoke all on tvsucesso.comments from anon, authenticated;
grant all on tvsucesso.comments to service_role;
notify pgrst, 'reload schema';
commit;
