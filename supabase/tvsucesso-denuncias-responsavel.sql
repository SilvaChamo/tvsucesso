-- Pauta: a conta que segue cada assunto
alter table tvsucesso.denuncias add column if not exists responsavel text not null default '';
notify pgrst, 'reload schema';
