do $$
declare actual text;
begin
  select substring(c from 'pgrst.db_schemas=(.*)') into actual from pg_roles r, unnest(r.rolconfig) c where r.rolname='authenticator' and c like 'pgrst.db_schemas=%';
  if actual is not null and actual !~ '\mtvsucesso\M' then
    execute format('alter role authenticator set pgrst.db_schemas = %L', actual || ', tvsucesso');
  end if;
end $$;
notify pgrst, 'reload config';
notify pgrst, 'reload schema';
