-- A single choice prevents a private player being independently marked searchable.
create type wildcats_private.player_publication as enum ('private', 'roster', 'searchable');

alter table wildcats_private.players
  add column publication wildcats_private.player_publication not null default 'private',
  add column publication_changed_at timestamptz;

comment on column wildcats_private.players.publication is
  'All seasons. private hides the player, roster lists their masked name, searchable also publishes team and medal history in search.';

create function wildcats_private.record_publication_change()
returns trigger language plpgsql security invoker set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    -- Preserve the original timestamp during a club database restore.
    if new.publication_changed_at is null and new.publication <> 'private' then
      new.publication_changed_at := statement_timestamp();
    end if;
  elsif new.publication is distinct from old.publication then
    new.publication_changed_at := statement_timestamp();
  end if;
  return new;
end;
$$;

revoke all on function wildcats_private.record_publication_change() from public, anon, authenticated;
create trigger record_publication_change
before insert or update of publication on wildcats_private.players
for each row execute function wildcats_private.record_publication_change();

-- Invoker views need this column only on rows visible to the caller.
grant select (publication) on wildcats_private.players to anon, authenticated;
alter policy public_read on wildcats_private.players
  using (publication in ('roster', 'searchable'));
alter policy public_read on wildcats_private.roster_memberships
  using (exists (select 1 from wildcats_private.players p where p.id = player_id));
alter policy public_read on wildcats_private.medal_recipients
  using (exists (select 1 from wildcats_private.players p where p.id = player_id and p.publication = 'searchable'));

-- Also filter explicitly when an administrator previews public views with RLS bypassed.
create or replace view wildcats_private.team_roster_player_names
with (security_invoker = true, security_barrier = true) as
select membership.team_entry_id, membership.player_id, membership.display_order, player.display_name
from wildcats_private.roster_memberships as membership
join wildcats_private.team_entries as team on team.id = membership.team_entry_id
join wildcats_private.seasons as season on season.id = team.season_id
join wildcats_private.players as player on player.id = membership.player_id
where player.publication in ('roster', 'searchable')
  and (not season.is_current or membership.left_on is null or membership.left_on >= current_date);

create or replace view wildcats_private.player_directory_names
with (security_invoker = true, security_barrier = true) as
select player.id, player.display_name
from wildcats_private.players as player
where player.publication = 'searchable'
  and (exists (select 1 from wildcats_private.roster_memberships where player_id = player.id)
    or exists (select 1 from wildcats_private.medal_recipients where player_id = player.id));
