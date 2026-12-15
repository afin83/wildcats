-- Isolated test database only. Synthetic addresses, no network requests.
begin;
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    if has_function_privilege('anon', 'public.rls_auto_enable()', 'execute')
       or has_function_privilege('authenticated', 'public.rls_auto_enable()', 'execute') then
      raise exception 'Visitor can execute the automatic RLS trigger';
    end if;
  end if;
end;
$$;
set local role anon;
set local request.method = 'POST';
set local request.headers = '{"cf-connecting-ip":"192.0.2.1"}';
do $$
begin
  if has_schema_privilege(current_user, 'wildcats_limits', 'usage') then
    raise exception 'Visitor can access request counters';
  end if;
  for i in 1..60 loop
    perform wildcats_private.count_directory_request('search');
  end loop;
  for i in 1..30 loop
    perform * from public.wildcats_get_teams('directory-check', 14);
  end loop;
  perform set_config('role', 'authenticated', true);
  begin
    perform wildcats_private.count_directory_request('search');
    raise exception 'Search quota did not apply across roles';
  exception when sqlstate 'PT429' then null;
  end;
  begin
    perform * from public.wildcats_get_teams('directory-check', null);
    raise exception 'Team quota did not apply to medal listings';
  exception when sqlstate 'PT429' then null;
  end;
  perform set_config('request.headers', '{"cf-connecting-ip":"192.0.2.2"}', true);
  perform wildcats_private.count_directory_request('search');
  perform * from public.wildcats_get_teams('directory-check', 14);
  perform set_config('request.method', 'GET', true);
  begin
    perform wildcats_private.count_directory_request('search');
    raise exception 'Read-only search bypassed the counter';
  exception when sqlstate 'PT405' then null;
  end;
end;
$$;
rollback;
