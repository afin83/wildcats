grant select (ends_on) on wildcats_private.seasons to anon, authenticated;

create or replace view public.wildcats_seasons with (security_invoker = true) as
select season.id, season.label, season.starts_on, season.is_current,
       season.ends_on < (now() at time zone 'Australia/Brisbane')::date as is_complete
from wildcats_private.seasons as season
where season.is_current
   or season.starts_on <= current_date
   or exists (
     select 1
     from wildcats_private.team_entries as team
     where team.season_id = season.id
   );
