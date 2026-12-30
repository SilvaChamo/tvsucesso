-- Histórico das edições de cada foto (recorte, luz, nitidez…), para reabrir e voltar atrás
alter table tvsucesso.media_details add column if not exists edicao jsonb;
notify pgrst, 'reload schema';
