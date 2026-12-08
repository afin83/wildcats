-- Compute roster labels where the stored surnames are available. This private
-- view uses its owner's permissions and returns only the resulting public labels.
create view wildcats_private.team_roster_player_names
with (security_invoker = false, security_barrier = true) as
select membership.team_entry_id, membership.player_id, membership.display_order,
       case when prefix.letters = 1 then player.display_name
            else player.first_name || ' ' || upper(left(player.last_name, 1))
                 || substr(player.last_name, 2, prefix.letters - 1) || '.'
       end as display_name
from wildcats_private.roster_memberships as membership
join wildcats_private.team_entries as team on team.id = membership.team_entry_id
join wildcats_private.seasons as season on season.id = team.season_id
join wildcats_private.players as player on player.id = membership.player_id
cross join lateral (
  -- One extra position lets a shorter surname differ from a longer one that starts with it.
  select min(candidate.letters) as letters
  from generate_series(1, char_length(player.last_name) + 1) as candidate(letters)
  where not exists (
    select 1
    from wildcats_private.roster_memberships as teammate
    join wildcats_private.players as other on other.id = teammate.player_id
    where teammate.team_entry_id = membership.team_entry_id
      and (not season.is_current or teammate.left_on is null or teammate.left_on >= current_date)
      and lower(other.display_name) = lower(player.display_name)
      -- Revealing more letters cannot distinguish identical surnames.
      and lower(other.last_name) <> lower(player.last_name)
      and left(lower(other.last_name), candidate.letters) = left(lower(player.last_name), candidate.letters)
  )
) as prefix
where not season.is_current or membership.left_on is null or membership.left_on >= current_date;

revoke all on wildcats_private.team_roster_player_names from public, anon, authenticated;
grant select on wildcats_private.team_roster_player_names to anon, authenticated;

create or replace view public.wildcats_team_directory with (security_invoker = true) as
select team.id, team.season_id, team.name, team.age_group, team.division, team.coach, team.assistant_coach,
       team.training, team.venue, team.venue_url, team.facebook_url, team.display_order,
       array(
         select roster.display_name
         from wildcats_private.team_roster_player_names as roster
         where roster.team_entry_id = team.id
         order by roster.display_order, roster.display_name, roster.player_id
       ) as player_names,
       case when result.team_entry_id is not null then coalesce(result.medal, 'none') end as outcome,
       case when result.medal is not null then result.photo_path end as photo_path,
       case when result.medal is not null then result.photo_alt_text end as photo_alt_text
from wildcats_private.team_entries as team
left join wildcats_private.finals_results as result on result.team_entry_id = team.id;
