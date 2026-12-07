-- Give shared public names a code derived from the existing player ID.
-- The same label follows the player across rosters, seasons and search results.
create view wildcats_private.player_directory_names with (security_invoker = true) as
with listed as (
  select player.id, player.display_name,
         wildcats_private.normalise_player_search(player.display_name) as name_key,
         upper(replace(player.id::text, '-', '')) as code
  from wildcats_private.players as player
  where exists (select 1 from wildcats_private.roster_memberships where player_id = player.id)
     or exists (select 1 from wildcats_private.medal_recipients where player_id = player.id)
)
select id, case
  when count(*) over (partition by name_key) = 1 then display_name
  when count(*) over (partition by name_key, left(code, 6)) = 1
    then display_name || ' (' || left(code, 6) || ')'
  else display_name || ' (' || code || ')'
end as display_name
from listed;

revoke all on wildcats_private.player_directory_names from public, anon, authenticated;
grant select on wildcats_private.player_directory_names to anon, authenticated;

create or replace view public.wildcats_team_directory with (security_invoker = true) as
select team.id, team.season_id, team.name, team.age_group, team.division, team.coach, team.assistant_coach,
       team.training, team.venue, team.venue_url, team.facebook_url, team.display_order,
       array(
         select player.display_name
         from wildcats_private.roster_memberships as membership
         join wildcats_private.player_directory_names as player on player.id = membership.player_id
         where membership.team_entry_id = team.id
           and (not season.is_current or membership.left_on is null or membership.left_on >= current_date)
         order by membership.display_order, player.display_name, player.id
       ) as player_names,
       case when result.team_entry_id is not null then coalesce(result.medal, 'none') end as outcome,
       case when result.medal is not null then result.photo_path end as photo_path,
       case when result.medal is not null then result.photo_alt_text end as photo_alt_text
from wildcats_private.team_entries as team
join wildcats_private.seasons as season on season.id = team.season_id
left join wildcats_private.finals_results as result on result.team_entry_id = team.id;

create or replace function public.wildcats_search_players(search_term text)
returns table (id uuid, display_name text, teams jsonb, medals jsonb)
language sql stable security invoker set search_path = ''
as $$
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
