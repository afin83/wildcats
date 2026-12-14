-- Always use the generated public label, including when teammates share a name.
create or replace view wildcats_private.team_roster_player_names
with (security_invoker = true, security_barrier = true) as
select membership.team_entry_id, membership.player_id, membership.display_order, player.display_name
from wildcats_private.roster_memberships as membership
join wildcats_private.team_entries as team on team.id = membership.team_entry_id
join wildcats_private.seasons as season on season.id = team.season_id
join wildcats_private.players as player on player.id = membership.player_id
where not season.is_current or membership.left_on is null or membership.left_on >= current_date;

-- Changing the return type requires recreating the function. Keep IDs internal to the joins.
drop function public.wildcats_search_players(text);
create function public.wildcats_search_players(search_term text)
returns table (display_name text, teams jsonb, medals jsonb)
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
$$;

revoke all on function public.wildcats_search_players(text) from public, anon, authenticated;
grant execute on function public.wildcats_search_players(text) to anon, authenticated;
