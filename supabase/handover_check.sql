-- Run as an administrator on each project. Keep results in the private cutover record.
-- No names, IDs, object paths or credentials are returned.
begin read only;
set local time zone 'UTC';
set local datestyle = 'ISO, YMD';

with records(source_table, row_data) as (
  select 'seasons', to_jsonb(t) from wildcats_private.seasons t union all
  select 'team_entries', to_jsonb(t) from wildcats_private.team_entries t union all
  select 'players', to_jsonb(t) - 'display_name' - 'roster_labels' from wildcats_private.players t union all
  select 'roster_memberships', to_jsonb(t) from wildcats_private.roster_memberships t union all
  select 'finals_results', to_jsonb(t) from wildcats_private.finals_results t union all
  select 'medal_recipients', to_jsonb(t) from wildcats_private.medal_recipients t
), hashes as (
  select source_table, encode(sha256(convert_to(row_data::text, 'UTF8')), 'hex') as digest
  from records
)
select name, count(digest) as rows,
       encode(sha256(convert_to(coalesce(string_agg(digest, '' order by digest collate "C"), ''), 'UTF8')), 'hex') as fingerprint
from unnest(array['seasons','team_entries','players','roster_memberships','finals_results','medal_recipients']) as tables(name)
left join hashes on hashes.source_table = tables.name
group by name order by name;

select count(*) filter (where publication = 'private') as private_players,
       count(*) filter (where publication = 'roster') as roster_only,
       count(*) filter (where publication = 'searchable') as searchable,
       (select count(*) from wildcats_private.seasons where is_current) as current_seasons
from wildcats_private.players;

select (select count(*) from storage.objects where bucket_id = 'hall-of-fame-photos') as stored_objects,
       count(*) as references_to_photos,
       count(*) filter (where o.name is null) as missing_objects
from wildcats_private.finals_results f
left join storage.objects o on o.bucket_id = 'hall-of-fame-photos' and o.name = f.photo_path
where f.photo_path is not null;

select visitor,
       (select public from storage.buckets where id='hall-of-fame-photos') as public_photos,
       has_schema_privilege(visitor,'wildcats_training','usage') as private_access,
       has_column_privilege(visitor,'wildcats_private.team_entries','training','select') as training_read,
       has_column_privilege(visitor,'wildcats_private.finals_results','photo_path','select') as photo_read,
       has_column_privilege(visitor, 'wildcats_private.players', 'last_name', 'select') as surname_read,
       has_column_privilege(visitor, 'wildcats_private.players', 'roster_labels', 'select') as prefixes_read,
       has_column_privilege(visitor, 'wildcats_private.players', 'publication', 'update') as publication_write,
       has_schema_privilege(visitor, 'wildcats_limits', 'usage') as counter_access,
       pg_has_role(visitor, 'wildcats_label_reader', 'member') as label_role_member,
       coalesce(has_function_privilege(visitor, to_regprocedure('public.rls_auto_enable()'), 'execute'), false) as trigger_execute,
       has_function_privilege(visitor, 'public.wildcats_get_teams(text,integer)', 'execute') as roster_rpc,
       has_function_privilege(visitor, 'public.wildcats_search_players(text)', 'execute') as search_rpc
from unnest(array['anon','authenticated']) as roles(visitor);
rollback;
