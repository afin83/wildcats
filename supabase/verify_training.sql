-- Synthetic fixtures only. Run after all migrations on an isolated database.
begin;
insert into storage.objects values ('hall-of-fame-photos','private.jpg');
grant select on storage.objects to anon, authenticated;
grant usage on schema storage to anon, authenticated;
create policy fixture_broad_read on storage.objects for select to anon, authenticated using (true);
update wildcats_training.settings set origin='https://example.test';
insert into wildcats_private.seasons(id,label,starts_on,ends_on) values
 ('active','Test',current_date-5,current_date+10),
 ('past','Past',current_date-20,current_date-10),
 ('next','Next',current_date+20,current_date+40);
insert into wildcats_private.team_entries(id,season_id,name,age_group,division,coach,training,venue,venue_url)
select ('10000000-0000-4000-8000-00000000000'||i)::uuid,
  case i when 3 then 'past' when 4 then 'next' else 'active' end,
  'Team '||i,10+2*i,'Mixed','Coach','Secret day','Secret place','https://maps.google.com/secret'
from generate_series(1,4) i;
insert into wildcats_private.players(first_name,last_name,publication)
values ('Fixture','Example','searchable'),('Private','Example','private');
insert into wildcats_private.roster_memberships(team_entry_id,player_id)
select t.id,p.id from wildcats_private.team_entries t cross join wildcats_private.players p;
insert into wildcats_private.finals_results(team_entry_id,medal,photo_path,photo_alt_text)
select id,'gold','private.jpg','Private photo' from wildcats_private.team_entries where season_id='past';

do $$
begin
  if exists(select from storage.buckets where id='hall-of-fame-photos' and public) then raise exception 'Public bucket'; end if;
end;
$$;
set local role anon;
set local request.method = 'POST';
do $$
declare visitor text;
begin
  foreach visitor in array array['anon','authenticated'] loop
    perform set_config('role',visitor,true);
    if exists(select from storage.objects where bucket_id='hall-of-fame-photos')
      or has_function_privilege(visitor,'public.wildcats_search_players(text)','execute')
      or has_table_privilege(visitor,'wildcats_private.team_roster_player_names','select')
      or has_column_privilege(visitor,'wildcats_private.team_entries','training','select')
      or has_column_privilege(visitor,'wildcats_private.finals_results','photo_path','select')
      or has_schema_privilege(visitor,'wildcats_training','usage') then raise exception 'Visitor grants'; end if;
    if exists(select from public.wildcats_team_directory where
      num_nonnulls(assistant_coach,training,venue,venue_url,photo_path,photo_alt_text)>0 or cardinality(player_names)>0)
      or not exists(select from public.wildcats_get_teams('past',null) where player_count=2 and cardinality(player_names)=0
        and photo_path is null and training is null)
      or not exists(select from public.wildcats_seasons where id='active' and not training_available)
      then raise exception 'Directory exposure or count error'; end if;
  end loop;
end;
$$;
reset role;

create temp table issued as select * from wildcats_training.manage('active','issue_missing');
select * from wildcats_training.manage('active','open');
grant select on issued to wildcats_training_runtime;
set local role wildcats_training_runtime;
do $$
declare
  a text := (select replace(access_code,'-','') from issued where age=12);
  b text := (select split_part(magic_link,'#access=',2) from issued where age=14);
  result jsonb;
begin
  if has_function_privilege(current_user,'wildcats_training.manage(text,text,uuid,int,text)','execute')
    or has_function_privilege(current_user,'wildcats_training.personal_code(text,text)','execute')
    or has_table_privilege(current_user,'wildcats_training.credentials','select') then raise exception 'Excess runtime grants'; end if;
  if wildcats_training.details('active',12,null) ? 'teams'
    or wildcats_training.search('Fixture',null,'192.0.2.1') is not null
    or wildcats_training.photo('10000000-0000-4000-8000-000000000003',null) is not null then raise exception 'Missing session'; end if;
  for i in 1..5 loop
    if wildcats_training.unlock('active','BAD',null,'client','bad',null)->>'status'<>'401' then raise exception 'Bad attempt'; end if;
  end loop;
  if wildcats_training.unlock('active',a,null,'client','bad',null)->>'status'<>'429' then raise exception 'Quota'; end if;
  if wildcats_training.unlock('active',a,null,'one','A',null)->>'status'<>'200'
    or wildcats_training.unlock('active',null,b,'two','B',null)->>'status'<>'200' then raise exception 'Redemption'; end if;
  result:=wildcats_training.details('active',14,'A');
  if result#>>'{teams,0,training}' is distinct from 'Secret day'
    or result#>'{teams,0,players}' is distinct from '["Fixture E."]'::jsonb
    or wildcats_training.details('next',18,'A') ? 'teams'
    or wildcats_training.details('past',16,'A')#>>'{teams,0,photoAlt}' is distinct from 'Private photo'
    or wildcats_training.photo('10000000-0000-4000-8000-000000000003','B') is distinct from 'private.jpg'
    or wildcats_training.search('Fixture','A','192.0.2.1')#>>'{0,display_name}' is distinct from 'Fixture E.'
    or wildcats_training.search('Fixture','A','192.0.2.1')::text like '%Next%'
    then raise exception 'Incorrect team scope or publication'; end if;
end;
$$;
reset role;

do $$
declare a uuid := (select team_id from issued where age=12);
  personal text := upper(replace(wildcats_training.personal_code('active','issue'),'-',''));
begin
  if wildcats_training.unlock('active',personal,null,'me','P',null)->>'status' is distinct from '200'
    or not wildcats_training.details('past',16,'P') ? 'teams'
    or wildcats_training.details('next',18,'P') ? 'teams'
    then raise exception 'Personal access'; end if;
  perform wildcats_training.personal_code('active','revoke');
  if wildcats_training.details('active',12,'P') ? 'teams'
    or wildcats_training.unlock('active',personal,null,'me','P',null)->>'status'<>'401'
    or not wildcats_training.details('active',12,'A') ? 'teams'
    then raise exception 'Personal revocation'; end if;
  personal:=upper(replace(wildcats_training.personal_code('active','issue'),'-',''));
  perform wildcats_training.unlock('active',personal,null,'me','P',null);
  if exists(select from wildcats_training.manage('active','issue_missing')) then raise exception 'Repeated issuance'; end if;
  perform * from wildcats_training.manage('active','reset_team',a,1);
  if wildcats_training.details('active',12,'A') ? 'teams'
    or not wildcats_training.details('active',12,'B') ? 'teams'
    or wildcats_training.unlock('active',(select replace(access_code,'-','') from issued where age=12),null,
      'one','C',null)->>'status'<>'401'
    or wildcats_training.unlock('active',null,(select split_part(magic_link,'#access=',2) from issued where age=12),
      'one','C',null)->>'status'<>'401' then raise exception 'Reset'; end if;
  if wildcats_training.search('Fixture','A','192.0.2.1') is not null
    or wildcats_training.photo('10000000-0000-4000-8000-000000000003','A') is not null
    then raise exception 'Revoked session retained search or photos'; end if;
  begin
    perform * from wildcats_training.manage('active','reset_team',a,1);
    raise exception 'Stale reset accepted';
  exception when raise_exception then
    if sqlerrm <> 'Check team, season and current version' then raise; end if;
  end;
  perform * from wildcats_training.manage('active','disable_team',a,2);
  perform wildcats_training.forget('B');
  if wildcats_training.details('past',16,'B') ? 'teams' then raise exception 'Forget'; end if;
  perform wildcats_training.unlock('active',null,(select split_part(magic_link,'#access=',2) from issued where age=14),
    'two','B',null);
  if not wildcats_training.details('past',16,'B') ? 'teams' then raise exception 'Re-entry after forget'; end if;
  perform * from wildcats_training.manage('active','revoke_season',confirm_season=>'active');
  if exists(select from wildcats_training.season_access where season='active' and personal_hash is not null)
    or exists(select from wildcats_training.sessions where personal_season='active')
    then raise exception 'Personal season revoke'; end if;
  if wildcats_training.details('past',16,'B') ? 'teams' then raise exception 'Revocation'; end if;
  if (select count(*) from wildcats_training.manage('active','reissue_season',confirm_season=>'active'))<>1
    or wildcats_training.available('active') then raise exception 'Reissue'; end if;
  perform * from wildcats_training.manage('active','open');
  update wildcats_private.seasons set ends_on=current_date-1 where id='active';
  if wildcats_training.available('active') then raise exception 'Expiry'; end if;
end;
$$;
rollback;
