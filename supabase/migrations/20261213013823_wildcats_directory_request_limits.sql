-- Keep transient counters out of directory exports and out of the Data API.
create schema wildcats_limits;
revoke all on schema wildcats_limits from public, anon, authenticated;
create table wildcats_limits.requests (
  minute timestamptz not null,
  bucket text not null,
  fingerprint bytea not null,
  hits integer not null,
  primary key (minute, bucket, fingerprint)
);
alter table wildcats_limits.requests enable row level security;
create table wildcats_limits.salt (value uuid primary key default gen_random_uuid());
alter table wildcats_limits.salt enable row level security;
insert into wildcats_limits.salt default values;

-- Only this small counter operation runs with owner rights. Never store raw
-- addresses or names. Both visitor roles share a quota for each endpoint.
create function wildcats_private.count_directory_request(bucket_name text)
returns void language plpgsql volatile security definer set search_path = ''
as $$
declare
  headers jsonb := nullif(current_setting('request.headers', true), '')::jsonb;
  client inet;
  window_start timestamptz := date_trunc('minute', statement_timestamp());
  max_hits int := case bucket_name when 'search' then 60 when 'teams' then 30 end;
  key_hash bytea;
  used int;
begin
  if max_hits is null then raise exception 'Unknown limit'; end if;
  if coalesce(current_setting('request.method', true), '') not in ('', 'POST') then
    raise sqlstate 'PT405' using message = 'Use POST';
  end if;
  client := nullif(trim(coalesce(headers->>'cf-connecting-ip',
    split_part(headers->>'x-forwarded-for', ',', 1))), '')::inet;
  if family(client) = 6 then client := network(set_masklen(client, 64)); end if;
  select sha256(convert_to(value::text || coalesce(host(client), 'unknown') || extract(epoch from window_start)::text, 'UTF8'))
    into strict key_hash from wildcats_limits.salt;
  delete from wildcats_limits.requests where minute < window_start - interval '1 minute';
  insert into wildcats_limits.requests as r values (window_start, bucket_name, key_hash, 1)
    on conflict (minute, bucket, fingerprint) do update set hits = r.hits + 1
    returning hits into used;
  if used > max_hits then
    raise sqlstate 'PT429' using message = 'Too many requests. Try again in a minute.';
  end if;
end;
$$;
revoke all on function wildcats_private.count_directory_request(text) from public;
grant execute on function wildcats_private.count_directory_request(text) to anon, authenticated;

-- POST is required for quota accounting. Do not expose an unmetered GET search.
create or replace function public.wildcats_search_players(search_term text)
returns table (display_name text, teams jsonb, medals jsonb)
language plpgsql volatile security invoker set search_path = ''
as $$
begin
  perform wildcats_private.count_directory_request('search');
  if search_term is null or length(search_term) not between 2 and 70 then return; end if;
  return query
  with matches as (
    select player.id, player.display_name
    from wildcats_private.player_directory_names as player
    cross join (select wildcats_private.normalise_player_search(btrim(search_term)) as term) as search
    where length(search.term) between 2 and 70
      and strpos(wildcats_private.normalise_player_search(player.display_name), search.term) > 0
    order by (wildcats_private.normalise_player_search(player.display_name) = search.term) desc,
             player.display_name, player.id
    limit 40
  )
  select player.display_name,
    coalesce((
      select jsonb_agg(jsonb_build_object(
        'team_id', team.id, 'team_name', team.name, 'age_group', team.age_group, 'division', team.division,
        'season_id', season.id, 'season_label', season.label,
        'is_current', season.is_current and (membership.left_on is null or membership.left_on >= current_date)
      ) order by season.starts_on desc, team.age_group, team.name, team.id)
      from wildcats_private.roster_memberships as membership
      join wildcats_private.team_entries as team on team.id = membership.team_entry_id
      join wildcats_private.seasons as season on season.id = team.season_id
      where membership.player_id = player.id
    ), '[]'::jsonb) as teams,
    coalesce((
      select jsonb_agg(jsonb_build_object(
        'team_id', team.id, 'team_name', team.name, 'age_group', team.age_group, 'division', team.division,
        'season_id', season.id, 'season_label', season.label, 'medal', result.medal
      ) order by season.starts_on desc, team.age_group, team.name, team.id)
      from wildcats_private.medal_recipients as recipient
      join wildcats_private.finals_results as result on result.team_entry_id = recipient.team_entry_id
      join wildcats_private.team_entries as team on team.id = result.team_entry_id
      join wildcats_private.seasons as season on season.id = team.season_id
      where recipient.player_id = player.id
    ), '[]'::jsonb) as medals
  from matches as player
  order by player.display_name, player.id;
end;
$$;

-- Existing GET clients retain team information, but only the metered RPC may
-- include player names in an API response. Direct admin SQL remains usable.
create or replace view public.wildcats_team_directory with (security_invoker = true) as
select team.id, team.season_id, team.name, team.age_group, team.division, team.coach, team.assistant_coach,
       team.training, team.venue, team.venue_url, team.facebook_url, team.display_order,
       case when coalesce(current_setting('request.method', true), '') = ''
              or current_setting('wildcats.roster_allowed', true) = 'yes'
         then array(
         select roster.display_name
         from wildcats_private.team_roster_player_names as roster
         where roster.team_entry_id = team.id
         order by roster.display_order, roster.display_name, roster.player_id
       ) else array[]::text[] end as player_names,
       case when result.team_entry_id is not null then coalesce(result.medal, 'none') end as outcome,
       case when result.medal is not null then result.photo_path end as photo_path,
       case when result.medal is not null then result.photo_alt_text end as photo_alt_text
from wildcats_private.team_entries as team
left join wildcats_private.finals_results as result on result.team_entry_id = team.id;

create function public.wildcats_get_teams(requested_season text, requested_age integer)
returns setof public.wildcats_team_directory
language plpgsql volatile security invoker set search_path = ''
as $$
begin
  perform wildcats_private.count_directory_request('teams');
  perform set_config('wildcats.roster_allowed', 'yes', true);
  return query
    select d.* from public.wildcats_team_directory d
    where d.season_id = requested_season
      and (d.age_group = requested_age or (requested_age is null and d.outcome in ('gold','silver','bronze')))
    order by d.age_group, d.display_order, d.name, d.id;
  perform set_config('wildcats.roster_allowed', '', true);
end;
$$;
revoke all on function public.wildcats_get_teams(text, integer) from public;
grant execute on function public.wildcats_get_teams(text, integer) to anon, authenticated;
