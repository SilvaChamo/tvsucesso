-- Denúncias para cobertura de reportagem (pauta do dia). Só o servidor lê e escreve: o contacto nunca fica público
begin;
create table if not exists tvsucesso.denuncias (
  id uuid primary key default gen_random_uuid(),
  assunto text not null,
  local text not null default '',
  contacto text not null default '',
  notas text not null default '',
  data date not null,
  estado text not null default 'nova' check (estado in ('nova', 'pauta', 'coberta')),
  created_at timestamptz not null default now()
);
create index if not exists idx_denuncias_data on tvsucesso.denuncias (data);
alter table tvsucesso.denuncias enable row level security;
revoke all on tvsucesso.denuncias from anon, authenticated;
grant all on tvsucesso.denuncias to service_role;
notify pgrst, 'reload schema';
commit;
