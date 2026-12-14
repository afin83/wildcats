-- Keep all views security-invoker. Only pre-masked labels are readable by
-- directory roles, never the underlying surname. A one-letter name has no safe initial.
alter table wildcats_private.players add column roster_labels text[] generated always as (
  array[
    case when char_length(normalize(last_name)) > 1
      then first_name || ' ' || upper(left(normalize(last_name), 1)) || '.' else first_name end,
    case when char_length(normalize(last_name)) > 2
      then first_name || ' ' || upper(left(normalize(last_name), 1)) || substr(normalize(last_name), 2, 1) || '.' end,
    case when char_length(normalize(last_name)) > 3
      then first_name || ' ' || upper(left(normalize(last_name), 1)) || substr(normalize(last_name), 2, 2) || '.' end
  ]
) stored;
grant select (roster_labels) on wildcats_private.players to anon, authenticated;

create or replace view wildcats_private.team_roster_player_names
with (security_invoker = true, security_barrier = true) as
with visible as (
  select m.team_entry_id, m.player_id, m.display_order,
         p.roster_labels[1] as initial, p.roster_labels[2] as two, p.roster_labels[3] as three
  from wildcats_private.roster_memberships m
  join wildcats_private.team_entries t on t.id = m.team_entry_id
  join wildcats_private.seasons s on s.id = t.season_id
  join wildcats_private.players p on p.id = m.player_id
  where p.publication in ('roster', 'searchable')
    and (not s.is_current or m.left_on is null or m.left_on >= current_date)
), chosen as (
  -- Expand a prefix only when every teammate sharing it can safely take that step.
  select *,
    case
      when count(*) over one_letter = 1 then initial
      when not bool_and(two is not null) over one_letter then null
      when count(*) over two_letters = 1 then two
      when bool_and(three is not null) over two_letters
        and count(*) over three_letters = 1 then three
    end as distinct_label
  from visible
  window one_letter as (partition by team_entry_id, lower(initial)),
         two_letters as (partition by team_entry_id, lower(two)),
         three_letters as (partition by team_entry_id, lower(three))
)
select team_entry_id, player_id, display_order,
       coalesce(distinct_label, initial || ' (' || row_number() over (
         partition by team_entry_id, lower(initial), distinct_label is null
         order by display_order, player_id
       ) || ')') as display_name
from chosen;

create or replace view wildcats_private.player_directory_names
with (security_invoker = true, security_barrier = true) as
select player.id, player.roster_labels[1] as display_name
from wildcats_private.players as player
where player.publication = 'searchable'
  and (exists (select 1 from wildcats_private.roster_memberships where player_id = player.id)
    or exists (select 1 from wildcats_private.medal_recipients where player_id = player.id));

revoke select (display_name) on wildcats_private.players from anon, authenticated;
