-- Supabase installs this event trigger on hosted projects. Plain PostgreSQL
-- installations may not have it. Leave automatic RLS enabled for new tables.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end;
$$;
