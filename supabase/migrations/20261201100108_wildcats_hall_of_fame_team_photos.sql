alter table wildcats_private.finals_results
  add column photo_path text,
  add column photo_alt_text text,
  add constraint finals_results_photo_metadata check (
    (photo_path is null and photo_alt_text is null)
    or (
      photo_path is not null
      and photo_path ~ '^([A-Za-z0-9][A-Za-z0-9_-]*/)*[A-Za-z0-9][A-Za-z0-9_-]*\.(jpg|jpeg|png|webp)$'
      and photo_alt_text is not null
      and btrim(photo_alt_text) <> ''
    )
  );

grant select (photo_path, photo_alt_text) on wildcats_private.finals_results to anon, authenticated;

create or replace view public.wildcats_team_directory with (security_invoker = true) as
select team.id, team.season_id, team.name, team.age_group, team.division, team.coach, team.assistant_coach,
       team.training, team.venue, team.venue_url, team.facebook_url, team.display_order,
       array(
         select player.display_name
         from wildcats_private.roster_memberships as membership
         join wildcats_private.players as player on player.id = membership.player_id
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

-- Public downloads are served by Storage. Club admins manage files in the Dashboard.
insert into storage.buckets (id, name, public, allowed_mime_types)
values ('hall-of-fame-photos', 'hall-of-fame-photos', true, array['image/jpeg', 'image/png', 'image/webp']);
