-- Preserve the old response shape for cached clients and the SETOF RPC.
revoke select (assistant_coach, training, venue, venue_url) on wildcats_private.team_entries from public, anon, authenticated;

-- Count memberships including unpublished players, without exposing their identities.
create function wildcats_private.team_size(team uuid) returns integer
language sql stable security definer set search_path = '' as $$
  select count(*)::integer from wildcats_private.roster_memberships m
  join wildcats_private.team_entries t on t.id=m.team_entry_id
  join wildcats_private.seasons s on s.id=t.season_id
  where t.id=team and (not s.is_current or m.left_on is null or m.left_on>=current_date)
$$;
revoke all on function wildcats_private.team_size(uuid) from public;
grant execute on function wildcats_private.team_size(uuid) to anon, authenticated;
revoke select (photo_path, photo_alt_text) on wildcats_private.finals_results from public, anon, authenticated;
revoke select on wildcats_private.team_roster_player_names, wildcats_private.player_directory_names
  from public, anon, authenticated;
revoke execute on function public.wildcats_search_players(text) from public, anon, authenticated;
update storage.buckets set public=false where id='hall-of-fame-photos';
-- A permissive policy on a different bucket must not accidentally allow these files.
create policy wildcats_private_medal_photos on storage.objects
  as restrictive for all to anon, authenticated
  using (bucket_id <> 'hall-of-fame-photos') with check (bucket_id <> 'hall-of-fame-photos');

create or replace view public.wildcats_team_directory with (security_invoker = true) as
select team.id, team.season_id, team.name, team.age_group, team.division, team.coach, null::text as assistant_coach,
       null::text as training, null::text as venue, null::text as venue_url, team.facebook_url, team.display_order,
       array[]::text[] as player_names,
       case when result.team_entry_id is not null then coalesce(result.medal, 'none') end as outcome,
       null::text as photo_path, null::text as photo_alt_text,
       wildcats_private.team_size(team.id) as player_count
from wildcats_private.team_entries as team
left join wildcats_private.finals_results as result on result.team_entry_id = team.id;
