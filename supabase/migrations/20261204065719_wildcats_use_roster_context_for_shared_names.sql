create or replace view wildcats_private.player_directory_names with (security_invoker = true) as
select player.id, player.display_name
from wildcats_private.players as player
where exists (select 1 from wildcats_private.roster_memberships where player_id = player.id)
   or exists (select 1 from wildcats_private.medal_recipients where player_id = player.id);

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
