-- Run as the database owner in development. The fixtures are rolled back.
begin;

do $$
declare
  visitor text;
begin
  foreach visitor in array array['anon', 'authenticated'] loop
    if has_column_privilege(visitor, 'wildcats_private.players', 'roster_labels', 'select')
       or has_column_privilege(visitor, 'wildcats_private.players', 'display_name', 'select')
       or pg_has_role(visitor, 'wildcats_label_reader', 'member') then
      raise exception '% can access intermediate player labels', visitor;
    end if;
  end loop;
  if exists (select 1 from pg_roles where rolname = 'wildcats_label_reader'
             and (rolcanlogin or rolbypassrls or rolsuper))
     or has_schema_privilege('wildcats_label_reader', 'wildcats_private', 'create')
     or has_column_privilege('wildcats_label_reader', 'wildcats_private.players', 'last_name', 'select') then
    raise exception 'Label reader has excessive privileges';
  end if;
end;
$$;

insert into wildcats_private.seasons (id, label, starts_on, ends_on)
values ('directory-check', 'Directory check', '2000-01-01', '2000-12-31');

insert into wildcats_private.team_entries (id, season_id, name, age_group, division, coach, training, venue)
values ('99a13073-8a6a-4e6f-b196-5f7747ba6a40', 'directory-check', 'Directory Check', 14, 'Mixed', 'Coach', 'Tuesday', 'Gym'),
       ('160499b9-1739-4c57-9e5e-ab1a0ffa773b', 'directory-check', 'Other Team', 16, 'Mixed', 'Coach', 'Tuesday', 'Gym');

insert into wildcats_private.players (id, first_name, middle_names, last_name)
values ('d717fea3-d309-48d3-ad43-ddded5cd5d32', 'Zéno’x', 'HiddenMiddle', 'HiddenSurname'),
       ('210bddda-14e4-44fd-9c7c-979ba3cd0120', 'Rostered', null, 'Example'),
       ('089a0182-719a-4710-8e30-705dceb89e38', 'Late', null, 'Example'),
       ('fe22a44a-e5f5-4984-bb1e-0270044c7d2e', 'Zéno’x', null, 'Hedge');

insert into wildcats_private.roster_memberships (team_entry_id, player_id, joined_on, left_on)
values ('99a13073-8a6a-4e6f-b196-5f7747ba6a40', 'd717fea3-d309-48d3-ad43-ddded5cd5d32', '2000-01-01', '2000-02-01'),
       ('99a13073-8a6a-4e6f-b196-5f7747ba6a40', '210bddda-14e4-44fd-9c7c-979ba3cd0120', null, null);

insert into wildcats_private.finals_results (team_entry_id, medal, awarded_on)
values ('99a13073-8a6a-4e6f-b196-5f7747ba6a40', 'gold', '2000-12-01');

update wildcats_private.roster_memberships
set team_entry_id = '160499b9-1739-4c57-9e5e-ab1a0ffa773b'
where team_entry_id = '99a13073-8a6a-4e6f-b196-5f7747ba6a40'
  and player_id = '210bddda-14e4-44fd-9c7c-979ba3cd0120';

insert into wildcats_private.roster_memberships (team_entry_id, player_id)
values ('99a13073-8a6a-4e6f-b196-5f7747ba6a40', '089a0182-719a-4710-8e30-705dceb89e38'),
       ('99a13073-8a6a-4e6f-b196-5f7747ba6a40', 'fe22a44a-e5f5-4984-bb1e-0270044c7d2e');

do $$
declare
  other_team constant uuid := '160499b9-1739-4c57-9e5e-ab1a0ffa773b';
begin
  if (select outcome from public.wildcats_team_directory where id = other_team) is not null then
    raise exception 'A team without a result has a recorded outcome';
  end if;

  insert into wildcats_private.finals_results (team_entry_id, medal) values (other_team, null);
  if exists (select 1 from wildcats_private.medal_recipients where team_entry_id = other_team) then
    raise exception 'A no-medal result created medal credits';
  end if;

  update wildcats_private.finals_results set medal = 'silver' where team_entry_id = other_team;
  if (select count(*) from wildcats_private.medal_recipients where team_entry_id = other_team) <> 1 then
    raise exception 'Awarding a medal did not capture the roster';
  end if;

  update wildcats_private.finals_results set medal = null where team_entry_id = other_team;
  if exists (select 1 from wildcats_private.medal_recipients where team_entry_id = other_team) then
    raise exception 'Correcting a medal to a no-medal result left medal credits';
  end if;
end;
$$;

insert into wildcats_private.players (id, first_name, last_name)
values ('00000000-0000-4000-8000-000000000001', 'Drew', 'Hart'),
       ('00000000-0000-4000-8000-000000000002', 'Drew', 'Hartley'),
       ('00000000-0000-4000-8000-000000000003', 'Drew', 'Harris'),
       ('00000000-0000-4000-8000-000000000004', 'Drew', 'Hudson'),
       ('00000000-0000-4000-8000-000000000005', 'Sam', 'Example'),
       ('00000000-0000-4000-8000-000000000006', 'Sam', 'Example'),
       ('00000000-0000-4000-8000-000000000007', 'Alex', 'Smith'),
       ('00000000-0000-4000-8000-000000000008', 'Alex', 'Smyth'),
       ('00000000-0000-4000-8000-000000000009', 'Alex', 'Lee'),
       ('00000000-0000-4000-8000-000000000010', 'Alex', 'Lees'),
       ('00000000-0000-4000-8000-000000000011', 'Shortcheck', 'X');

insert into wildcats_private.roster_memberships (team_entry_id, player_id)
select '99a13073-8a6a-4e6f-b196-5f7747ba6a40', id
from wildcats_private.players
where id between '00000000-0000-4000-8000-000000000001' and '00000000-0000-4000-8000-000000000011';

insert into wildcats_private.roster_memberships (team_entry_id, player_id)
values ('160499b9-1739-4c57-9e5e-ab1a0ffa773b', '00000000-0000-4000-8000-000000000002');

-- Check label selection privately. Visitor responses are tested separately below.
create temp view fixture_rosters as
select d.id,d.season_id,d.outcome,array(select r.display_name from wildcats_private.team_roster_player_names r
  where r.team_entry_id=d.id order by r.display_order,r.display_name,r.player_id) as player_names
from public.wildcats_team_directory d;

do $$
begin
  if not exists (select 1 from fixture_rosters
                 where season_id = 'directory-check' and outcome = 'gold' and cardinality(player_names) = 0)
     or exists (select 1 from public.wildcats_search_players('zenox')
                where teams @> '[{"season_id":"directory-check"}]') then
    raise exception 'A default-private player appeared in a roster or search';
  end if;
end;
$$;

reset role;
update wildcats_private.players set publication = 'roster'
where id = 'd717fea3-d309-48d3-ad43-ddded5cd5d32';


do $$
begin
  if not exists (select 1 from fixture_rosters
                 where season_id = 'directory-check' and outcome = 'gold' and player_names = array['Zéno’x H.'])
     or exists (select 1 from public.wildcats_search_players('zenox')
                where teams @> '[{"season_id":"directory-check"}]')
     then
    raise exception 'Roster-only label selection failed';
  end if;
end;
$$;

reset role;
update wildcats_private.players set publication = 'searchable'
where id in (
  select membership.player_id from wildcats_private.roster_memberships membership
  join wildcats_private.team_entries team on team.id = membership.team_entry_id
  where team.season_id = 'directory-check'
);

set local role anon;
do $$
begin
  if has_column_privilege('wildcats_private.players', 'last_name', 'select')
     or has_column_privilege('wildcats_private.players', 'publication', 'update')
     or has_column_privilege('wildcats_private.players', 'publication_changed_at', 'select')
     or has_column_privilege('wildcats_private.players', 'middle_names', 'select')
     or has_table_privilege('wildcats_private.roster_memberships', 'insert, update, delete')
     or has_table_privilege('wildcats_private.finals_results', 'insert, update, delete') then
    raise exception 'The anonymous role has access to private fields or write privileges';
  end if;

end;
$$;
reset role;
do $$
begin
  if not exists (
    select 1 from fixture_rosters
    where season_id = 'directory-check' and outcome = 'gold'
      and 'Late E.' = any(player_names)
      and player_names @> array['Zéno’x Hi.', 'Zéno’x He.', 'Drew Hu.',
          'Drew H. (1)', 'Drew H. (2)', 'Drew H. (3)', 'Sam E. (1)', 'Sam E. (2)',
          'Alex Smi.', 'Alex Smy.', 'Alex L. (1)', 'Alex L. (2)', 'Shortcheck']
      and cardinality(player_names) = 14
  ) then
    raise exception 'The private roster is missing the gold medal or safely disambiguated labels';
  end if;

  if (select count(*) from public.wildcats_search_players('alex')
      where teams @> '[{"season_id":"directory-check"}]' and display_name in ('Alex S.', 'Alex L.')) <> 4
     or not exists (select 1 from public.wildcats_search_players('shortcheck')
                    where teams @> '[{"season_id":"directory-check"}]' and display_name = 'Shortcheck') then
    raise exception 'Search must not include extended labels or one-letter surnames';
  end if;

  if not exists (
    select 1 from fixture_rosters
    where id = '160499b9-1739-4c57-9e5e-ab1a0ffa773b' and outcome = 'none'
      and player_names = array['Drew H.', 'Rostered E.']
  ) then
    raise exception 'The other roster is missing its no-medal outcome or gives a player a label from another team';
  end if;

  if exists (select 1 from public.wildcats_search_players('HiddenSurname')) then
    raise exception 'The public search matches a private surname';
  end if;

  if exists (
    select 1 from public.wildcats_search_players('zenox h.') as result
    where to_jsonb(result) ? 'id'
  ) then
    raise exception 'Player search returned an internal player ID';
  end if;

  if not exists (
    select 1 from public.wildcats_search_players('zenox h.')
    where display_name = 'Zéno’x H.'
      and teams @> '[{"season_id":"directory-check","is_current":false}]'
      and medals @> '[{"medal":"gold"}]'
  ) then
    raise exception 'The public search is missing the past team or season medal';
  end if;

  if (select count(*) from public.wildcats_search_players('zenox h.') where teams @> '[{"season_id":"directory-check"}]') <> 2 or not exists (
    select 1 from public.wildcats_search_players('zenox h.')
    where display_name = 'Zéno’x H.'
      and teams @> '[{"team_name":"Directory Check"}]'
      and medals = '[]'
  ) then
    raise exception 'Players with the same masked name were not returned with separate team and medal records';
  end if;

  if not exists (
    select 1 from public.wildcats_search_players('Rostered')
    where teams @> '[{"team_name":"Other Team"}]'
      and medals @> '[{"team_name":"Directory Check","medal":"gold"}]'
      and jsonb_array_length(medals) = 1
  ) or not exists (
    select 1 from public.wildcats_search_players('Late')
    where teams @> '[{"season_id":"directory-check"}]' and medals = '[]'
  ) then
    raise exception 'Medal credits changed with later roster edits';
  end if;
end;
$$;

-- Neither the GET view nor the POST RPC may include names.
set local role anon;
set local request.method = 'GET';
do $$
begin
  if exists (select 1 from public.wildcats_team_directory where cardinality(player_names) > 0) then
    raise exception 'Unmetered team request returned player names';
  end if;
  perform set_config('request.method', 'POST', true);
  if not exists (select 1 from public.wildcats_get_teams('directory-check', 16)
                 where player_count = 2 and cardinality(player_names) = 0)
     or (select count(*) from public.wildcats_get_teams('directory-check', null)
         where outcome = 'gold' and player_count = 14 and cardinality(player_names) = 0) <> 1 then
    raise exception 'Metered team or medal results were incorrect';
  end if;
end;
$$;
set local request.method = '';

reset role;
update wildcats_private.players set publication = 'private'
where id = 'd717fea3-d309-48d3-ad43-ddded5cd5d32';

set local role anon;
do $$
declare
  withdrawn constant uuid := 'd717fea3-d309-48d3-ad43-ddded5cd5d32';
begin
  if exists (select 1 from wildcats_private.players where id = withdrawn)
     or exists (select 1 from wildcats_private.roster_memberships where player_id = withdrawn)
     or exists (select 1 from wildcats_private.medal_recipients where player_id = withdrawn)
     then raise exception 'Private membership exposed'; end if;
end;
$$;
reset role;
do $$
begin
  if not exists (select 1 from fixture_rosters
                    where season_id = 'directory-check' and outcome = 'gold'
                      and cardinality(array_positions(player_names, 'Zéno’x H.')) = 1)
     or (select count(*) from public.wildcats_search_players('zenox')
         where teams @> '[{"season_id":"directory-check"}]') <> 1
     or exists (select 1 from public.wildcats_search_players('zenox')
                where medals @> '[{"season_id":"directory-check"}]') then
    raise exception 'Withdrawal failed or affected a teammate with the same label';
  end if;
end;
$$;

reset role;
do $$
begin
  if not exists (
    select 1 from wildcats_private.players p
    join wildcats_private.roster_memberships m on m.player_id = p.id
    join wildcats_private.medal_recipients r on r.player_id = p.id
    where p.id = 'd717fea3-d309-48d3-ad43-ddded5cd5d32'
      and p.publication = 'private' and p.publication_changed_at is not null
  ) then
    raise exception 'Withdrawal lost private history or the change timestamp';
  end if;
end;
$$;

rollback;
