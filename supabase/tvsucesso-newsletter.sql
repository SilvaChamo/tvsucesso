-- Subscritores da newsletter. Só o servidor lê e escreve: a lista de correios nunca fica pública
begin;
create table if not exists tvsucesso.newsletter (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  ip_hash text,
  created_at timestamptz not null default now()
);
alter table tvsucesso.newsletter enable row level security;
revoke all on tvsucesso.newsletter from anon, authenticated;
grant all on tvsucesso.newsletter to service_role;
notify pgrst, 'reload schema';
commit;
