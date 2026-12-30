-- Subscrições: leitores, pedidos e notícias exclusivas. Só o servidor lê e escreve leitores e pedidos
begin;
alter table tvsucesso.noticias add column if not exists exclusiva boolean not null default false;
-- Quem não é administrador não lê o texto de uma exclusiva pela API da base
drop policy if exists ler on tvsucesso.noticias;
create policy ler on tvsucesso.noticias for select using (estado = 'publicado' and not exclusiva);

-- Os leitores não são contas do login do site: assim nunca recebem uma sessão válida na base partilhada
create table if not exists tvsucesso.leitores (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  nome text not null,
  senha text not null,
  subscricao jsonb,
  created_at timestamptz not null default now()
);
create table if not exists tvsucesso.pedidos (
  id uuid primary key default gen_random_uuid(),
  leitor_id uuid not null references tvsucesso.leitores(id) on delete cascade,
  plano_id text not null,
  plano_nome text not null,
  preco numeric,
  meses int not null,
  referencia text not null,
  estado text not null default 'pendente' check (estado in ('pendente','aprovado','rejeitado')),
  nota text,
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
create unique index if not exists pedidos_um_pendente on tvsucesso.pedidos (leitor_id) where estado = 'pendente';
alter table tvsucesso.leitores enable row level security;
alter table tvsucesso.pedidos enable row level security;
revoke all on tvsucesso.leitores, tvsucesso.pedidos from anon, authenticated;
grant all on tvsucesso.leitores, tvsucesso.pedidos to service_role;
notify pgrst, 'reload schema';
commit;
