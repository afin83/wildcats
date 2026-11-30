create schema wildcats_private;

create table wildcats_private.seasons (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  label text not null check (btrim(label) <> ''),
  starts_on date not null,
  ends_on date not null check (ends_on >= starts_on),
  is_current boolean not null default false
);

create unique index seasons_one_current_idx on wildcats_private.seasons (is_current) where is_current;

create table wildcats_private.team_entries (
  id uuid primary key default gen_random_uuid(),
  season_id text not null references wildcats_private.seasons (id),
  name text not null check (btrim(name) <> ''),
  age_group smallint not null check (age_group > 0),
  division text not null check (division in ('Boys', 'Girls', 'Mixed')),
  coach text not null,
  assistant_coach text,
  training text not null,
  venue text not null,
  venue_url text check (venue_url ~ '^https://'),
  facebook_url text check (facebook_url ~ '^https://'),
  display_order integer not null default 0
);

create index team_entries_season_age_idx on wildcats_private.team_entries (season_id, age_group, display_order);

create table wildcats_private.players (
  id uuid primary key default gen_random_uuid(),
  first_name text not null check (first_name = btrim(first_name) and first_name <> ''),
  last_name text not null check (last_name = btrim(last_name) and last_name <> ''),
  display_name text generated always as (first_name || ' ' || upper(left(last_name, 1)) || '.') stored
);

create table wildcats_private.roster_memberships (
  team_entry_id uuid not null references wildcats_private.team_entries (id),
  player_id uuid not null references wildcats_private.players (id),
  display_order integer not null default 0,
  joined_on date,
  left_on date check (left_on >= joined_on),
  primary key (team_entry_id, player_id)
);

create index roster_memberships_player_idx on wildcats_private.roster_memberships (player_id);

create table wildcats_private.finals_results (
  team_entry_id uuid primary key references wildcats_private.team_entries (id),
  medal text not null check (medal in ('gold', 'silver', 'bronze')),
  awarded_on date
);

create table wildcats_private.medal_recipients (
  team_entry_id uuid not null references wildcats_private.finals_results (team_entry_id) on delete cascade,
  player_id uuid not null references wildcats_private.players (id),
  primary key (team_entry_id, player_id)
);

create index medal_recipients_player_idx on wildcats_private.medal_recipients (player_id);

-- Credit the entire season roster, including players who left before the finals.
-- Keep the credits independent of later changes to roster memberships.
create function wildcats_private.capture_finals_medal_recipients()
returns trigger language plpgsql security invoker set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if new.team_entry_id <> old.team_entry_id then
      raise exception 'A finals result cannot be moved to another team';
    end if;
    return new;
  end if;

  insert into wildcats_private.medal_recipients (team_entry_id, player_id)
  select team_entry_id, player_id
  from wildcats_private.roster_memberships
  where team_entry_id = new.team_entry_id;

  return new;
end;
$$;

revoke all on function wildcats_private.capture_finals_medal_recipients() from public, anon, authenticated;

create trigger capture_finals_medal_recipients
after insert or update of team_entry_id on wildcats_private.finals_results
for each row execute function wildcats_private.capture_finals_medal_recipients();

-- This schema stays outside the Data API. Its views and search function use
-- caller permissions, including the column grant that excludes full names.
revoke all on schema wildcats_private from public, anon, authenticated;
grant usage on schema wildcats_private to anon, authenticated;
revoke all on all tables in schema wildcats_private from public, anon, authenticated;

alter table wildcats_private.seasons enable row level security;
alter table wildcats_private.team_entries enable row level security;
alter table wildcats_private.players enable row level security;
alter table wildcats_private.roster_memberships enable row level security;
alter table wildcats_private.finals_results enable row level security;
alter table wildcats_private.medal_recipients enable row level security;

create policy public_read on wildcats_private.seasons for select to anon, authenticated using (true);
create policy public_read on wildcats_private.team_entries for select to anon, authenticated using (true);
create policy public_read on wildcats_private.players for select to anon, authenticated using (true);
create policy public_read on wildcats_private.roster_memberships for select to anon, authenticated using (true);
create policy public_read on wildcats_private.finals_results for select to anon, authenticated using (true);
create policy public_read on wildcats_private.medal_recipients for select to anon, authenticated using (true);

grant select (id, label, starts_on, is_current) on wildcats_private.seasons to anon, authenticated;
grant select (id, season_id, name, age_group, division, coach, assistant_coach, training, venue, venue_url, facebook_url, display_order)
  on wildcats_private.team_entries to anon, authenticated;
grant select (id, display_name) on wildcats_private.players to anon, authenticated;
grant select (team_entry_id, player_id, display_order, left_on) on wildcats_private.roster_memberships to anon, authenticated;
grant select (team_entry_id, medal) on wildcats_private.finals_results to anon, authenticated;
grant select (team_entry_id, player_id) on wildcats_private.medal_recipients to anon, authenticated;

create view public.wildcats_seasons with (security_invoker = true) as
select id, label, starts_on, is_current from wildcats_private.seasons;

create view public.wildcats_team_directory with (security_invoker = true) as
select team.id, team.season_id, team.name, team.age_group, team.division, team.coach, team.assistant_coach,
       team.training, team.venue, team.venue_url, team.facebook_url, team.display_order,
       array(
         select player.display_name
         from wildcats_private.roster_memberships as membership
         join wildcats_private.players as player on player.id = membership.player_id
         where membership.team_entry_id = team.id
           and (not season.is_current or membership.left_on is null or membership.left_on >= current_date)
         order by membership.display_order, player.display_name, player.id
       ) as player_names
from wildcats_private.team_entries as team
join wildcats_private.seasons as season on season.id = team.season_id;

revoke all on public.wildcats_seasons, public.wildcats_team_directory from public, anon, authenticated;
grant select on public.wildcats_seasons, public.wildcats_team_directory to anon, authenticated;

create function wildcats_private.normalise_player_search(value text)
returns text language sql immutable strict set search_path = ''
as $$
  select regexp_replace(lower(normalize(value, nfd)), U&'[\0300-\036f\0027\2018\2019\002e]', '', 'g');
$$;

revoke all on function wildcats_private.normalise_player_search(text) from public, anon, authenticated;
grant execute on function wildcats_private.normalise_player_search(text) to anon, authenticated;

create function public.wildcats_search_players(search_term text)
returns table (id uuid, display_name text, teams jsonb, medals jsonb)
language sql stable security invoker set search_path = ''
as $$
  with matches as (
    select player.id, player.display_name
    from wildcats_private.players as player
    cross join (select wildcats_private.normalise_player_search(btrim(search_term)) as term) as search
    where length(search.term) between 2 and 70
      and strpos(wildcats_private.normalise_player_search(player.display_name), search.term) > 0
      and (exists (select 1 from wildcats_private.roster_memberships where player_id = player.id)
           or exists (select 1 from wildcats_private.medal_recipients where player_id = player.id))
    order by player.display_name, player.id
    limit 40
  )
  select player.id, player.display_name,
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
$$;

revoke all on function public.wildcats_search_players(text) from public, anon, authenticated;
grant execute on function public.wildcats_search_players(text) to anon, authenticated;
