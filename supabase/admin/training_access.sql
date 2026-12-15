-- Templates for a club administrator. Run ONE selected statement at a time.
-- Substitute the actual season slug, team UUID, current version and HTTPS origin.
-- Never paste generated codes, links or passwords into the query or save its results in Git.

-- One-time project configuration. No trailing slash. Confirm the destination project first.
update wildcats_training.settings set origin='https://club.example';

-- Read status before every change. Null version means credentials have never been issued.
select * from wildcats_training.status('season-slug');

-- Optional independent personal code. Select only one statement.
-- Issue and reset display a new secret once. Keep it out of team emails.
select wildcats_training.personal_code('season-slug','issue');
select wildcats_training.personal_code('season-slug','reset');
select wildcats_training.personal_code('season-slug','revoke');

-- Initial distribution and new teams. Only missing teams are returned.
select * from wildcats_training.manage('season-slug','issue_missing');

-- After private email distribution, enable access for this season.
select * from wildcats_training.manage('season-slug','open');

-- Replace both credentials and invalidate sessions for ONE issuer, or reactivate it.
select * from wildcats_training.manage('season-slug','reset_team','<team-uuid>',1);

-- Disable one issuer. Replace 1 with its current version.
select * from wildcats_training.manage('season-slug','disable_team','<team-uuid>',1);

-- Temporarily pause access and end all sessions. Opening again retains the codes.
select * from wildcats_training.manage('season-slug','close');

-- Incident response. Revoke the whole season. Check both season values.
select * from wildcats_training.manage('season-slug','revoke_season',confirm_season=>'season-slug');

-- Separately generate replacements for a suspended season. Disabled teams stay disabled.
-- Distribute privately, then run the open statement above.
select * from wildcats_training.manage('season-slug','reissue_season',confirm_season=>'season-slug');
