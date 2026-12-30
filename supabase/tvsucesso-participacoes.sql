-- Inscrições, pedidos, cartas e interesses enviados pelo site. Só o servidor lê e escreve: os contactos nunca ficam públicos
begin;
create table if not exists tvsucesso.participacoes (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('inscricao', 'terapia', 'porta', 'interesse')),
  dados jsonb not null default '{}',
  anexos jsonb not null default '[]',
  estado text not null,
  resultado text not null default '—',
  created_at timestamptz not null default now()
);
create index if not exists idx_participacoes_data on tvsucesso.participacoes (created_at desc);
alter table tvsucesso.participacoes enable row level security;
revoke all on tvsucesso.participacoes from anon, authenticated;
grant all on tvsucesso.participacoes to service_role;
notify pgrst, 'reload schema';
commit;
