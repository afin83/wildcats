# Wildcats team directory

The `wildcats_private` schema holds the club’s seasons, team entries, players, roster memberships and finals results. Keep that schema out of the Data API’s exposed schemas. The app reads two public views and calls `wildcats_search_players`. Roster labels use first name and last initial by default. When visible teammates share that label, each surname is shortened to the fewest letters needed to distinguish it from the other surnames. Teammates with identical names still share a label. Search results show the first name and last initial alongside team and season. Use the full player ID to access or update individual records.

Copy `.env.example` to `.env.local` for local development and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from the project's Connect panel. Use a `sb_publishable_` key. Production builds use these same variable names with the club project’s values. Keep database credentials, player files and database exports outside Git.

## Updating the directory

Use the Supabase Dashboard as a club admin. Select `wildcats_private` in the Table Editor or use the SQL Editor.

- Add a row to `seasons` for each new season. When the season changes, set the old season’s `is_current` to `false` and the new season’s to `true` in the same transaction.
- Add each season’s teams to `team_entries` and link the players in `roster_memberships`. Reuse each player’s `players.id` across teams and seasons. Confirm identity before reusing a player record that has a similar name. When a player leaves a team mid-season, set `left_on` to their final day on the roster to preserve their history. `display_order` controls the order of team cards and player names.
- After confirming the season roster, insert one row in `finals_results` with the team entry ID and `gold`, `silver`, `bronze` or a null medal for a confirmed no-medal finish. Leave the row absent while the outcome is unknown. Recording a medal snapshots the season roster as `medal_recipients`. Changing the medal colour preserves the credits, clearing the medal removes the credits, and later roster edits leave the snapshot intact.

### Hall of Fame photos

Upload approved public images through Dashboard Storage to the `hall-of-fame-photos` bucket. Use a path such as `winter-2026/<team-entry-id>/team-photo.jpg` and enter the relative path and descriptive alt text in `finals_results.photo_path` and `finals_results.photo_alt_text` for that entry. Use a new filename when replacing an image so browsers fetch the new version. To withdraw a photo, clear both fields and remove the file from Storage.

When moving to the club project, copy the Hall of Fame images through Storage too, preserving their object paths so the restored finals records can resolve them.

## Moving to the club project

1. Create a new project in the club-owned Supabase organisation. Enable the Data API and leave automatic API grants off.
2. Recreate the schema in the empty project with the checked-in migrations. With Supabase CLI v3, run the following from the repo root in PowerShell. Set `WILDCATS_CLUB_DATABASE_URL` securely for the club project’s Postgres connection. Use a direct or session pooler connection to the database.

   ```powershell
   supabase db push --remote=$env:WILDCATS_CLUB_DATABASE_URL
   ```

3. Export the approved directory data from development and restore it into the empty club schema. Take the export after pausing roster and result edits so the copy represents the intended cutover data. Set `WILDCATS_DEV_DATABASE_URL` to the development database connection and `WILDCATS_DIRECTORY_DUMP` to a secured SQL export path outside the repo. Use compatible PostgreSQL client tools. Disabling the snapshot trigger only for the restore preserves the original medal credits and player IDs.

   ```powershell
   pg_dump --dbname=$env:WILDCATS_DEV_DATABASE_URL --schema=wildcats_private --data-only --no-owner --no-privileges --file=$env:WILDCATS_DIRECTORY_DUMP
   psql --dbname=$env:WILDCATS_CLUB_DATABASE_URL --single-transaction --set=ON_ERROR_STOP=1 -c 'alter table wildcats_private.finals_results disable trigger capture_finals_medal_recipients' -f $env:WILDCATS_DIRECTORY_DUMP -c 'alter table wildcats_private.finals_results enable trigger capture_finals_medal_recipients'
   ```

4. Verify counts, current and historical teams, medal credits, and anonymous access to the masked names. The development check below validates medal snapshots and roster access with temporary fixtures that are rolled back.

   ```powershell
   psql --dbname=$env:WILDCATS_DEV_DATABASE_URL --set=ON_ERROR_STOP=1 -f supabase/verify_team_directory.sql
   ```

5. Set the club URL and publishable key in the production hosting environment, build and redeploy, and check a team page and player search against the club project. If Auth, Storage or Edge Functions are added later, document their project settings and transfer steps alongside their implementation.
