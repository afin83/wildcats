-- The two private views need candidate labels, but visitors must only see
-- the selected label. Give the views a read-only owner subject to the same RLS.
create role wildcats_label_reader nologin noinherit nobypassrls;
grant wildcats_label_reader to current_user;
grant usage on schema wildcats_private to wildcats_label_reader;
grant select (id, publication, roster_labels) on wildcats_private.players to wildcats_label_reader;
grant select (player_id, team_entry_id, display_order, left_on)
  on wildcats_private.roster_memberships to wildcats_label_reader;
grant select (id, season_id) on wildcats_private.team_entries to wildcats_label_reader;
grant select (id, is_current) on wildcats_private.seasons to wildcats_label_reader;
grant select (player_id) on wildcats_private.medal_recipients to wildcats_label_reader;

alter policy public_read on wildcats_private.players to anon, authenticated, wildcats_label_reader;
alter policy public_read on wildcats_private.roster_memberships to anon, authenticated, wildcats_label_reader;
alter policy public_read on wildcats_private.team_entries to anon, authenticated, wildcats_label_reader;
alter policy public_read on wildcats_private.seasons to anon, authenticated, wildcats_label_reader;
alter policy public_read on wildcats_private.medal_recipients to anon, authenticated, wildcats_label_reader;

-- CREATE is required only for the ownership transfer. The public directory
-- and search function still use caller permissions.
grant create on schema wildcats_private to wildcats_label_reader;
alter view wildcats_private.team_roster_player_names owner to wildcats_label_reader;
alter view wildcats_private.player_directory_names owner to wildcats_label_reader;
revoke create on schema wildcats_private from wildcats_label_reader;
alter view wildcats_private.team_roster_player_names set (security_invoker = false, security_barrier = true);
alter view wildcats_private.player_directory_names set (security_invoker = false, security_barrier = true);

revoke select (roster_labels) on wildcats_private.players from public, anon, authenticated;
