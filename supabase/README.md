# Wildcats team directory

Use the [team access guide](../TRAINING_ACCESS.md) for the project setup, private photo proxy, session behaviour and [administrator SQL templates](admin/training_access.sql).

The `wildcats_private` schema holds the club’s seasons, team entries, players, roster memberships and finals results. Keep that schema, `wildcats_training` and `wildcats_limits` out of the Data API’s exposed schemas. The app reads `wildcats_seasons` and calls `wildcats_get_teams` via POST. Only the private session API can run player search. Only use player IDs in the admin dashboard.

Copy `.env.example` to `.env.local` for local development and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from the project's Connect panel. Use a `sb_publishable_` key. Production builds use these same variable names with the club project’s values. Keep database credentials, player files and database exports outside Git.

## Updating the directory

Use the Supabase Dashboard as a club admin. Select `wildcats_private` in the Table Editor or use the SQL Editor.

- Add a row to `seasons` for each new season. When the season changes, set the old season’s `is_current` to `false` and the new season’s to `true` in the same transaction.
- Add each season’s teams to `team_entries` and link the players in `roster_memberships`. Reuse each player’s `players.id` across teams and seasons. Confirm identity before reusing a player record that has a similar name. When a player leaves a team mid-season, set `left_on` to their final day on the roster to preserve their history. `display_order` controls the order of team cards and player names.
- After confirming the season roster, insert one row in `finals_results` with the team entry ID and `gold`, `silver`, `bronze` or a null medal for a confirmed no-medal finish. Leave the row absent while the outcome is unknown. Recording a medal snapshots the season roster as `medal_recipients`. Changing the medal colour preserves the credits, clearing the medal removes the credits, and later roster edits leave the snapshot intact.

### Player publication permissions

Applying the player publication migration makes **every existing player private**. New players also start private. Team details and results remain public even if no names are listed. Review permissions before rollout and only publish players whose approval covers the selected scope across all seasons, including future seasons.

In the Supabase Dashboard, open **Table Editor → wildcats_private → players**. Confirm the player by ID and team membership, edit `publication`, and save.

| Setting | Team and Hall of Fame rosters | Player search, including past teams and medals |
| --- | --- | --- |
| `private` | Hidden | Hidden |
| `roster` | Masked roster name | Hidden |
| `searchable` | Masked roster name | First name and surname initial with history |

After unlock, rosters start with the first name and surname initial. When visible teammates share a label, the roster uses up to three surname characters to distinguish them, always hiding at least one character. If necessary, it falls back to numbered labels such as “Alex L. (1)” and “Alex L. (2)”. Numbers can change when the roster changes. Search never uses extended prefixes or numbers. One-character surnames are omitted everywhere in the directory.

Only unlocked browsers can see approved player names. A roster-only player can still be found by browsing unlocked teams. The database records the latest setting change in `publication_changed_at`. Keep evidence of approval separately in the club’s private records.

To withdraw publication, change the setting to `private` and save. Verify the team page and search in both locked and newly unlocked sessions. Existing open pages and previously downloaded copies can retain earlier information. Leave memberships and medal records intact. Review photos, captions and other manually written content separately. This setting only controls directory names and search results.

### Directory database permissions

The private views `team_roster_player_names` and `player_directory_names` use the permissions of `wildcats_label_reader`. This non-login role reads the masked candidates under row-level security. Keep the views owned by that role with `security_barrier` enabled. Do not grant visitors membership in the role or access to `players.roster_labels`. Run `supabase/verify_team_directory.sql` in development after changing these permissions.

### Request limits

The database allows 60 searches and 30 roster requests per fixed minute per IPv4 address or IPv6 /64. Team pages and Hall of Fame share the roster quota. Shared networks share a quota. The app displays a retry message on HTTP 429. Season lists and team metadata remain public. The GET view and POST directory both omit names and training details.

The counter uses the gateway's Cloudflare client address or the first forwarded address, with a shared fallback when neither is present. Only use this behind a gateway that controls those headers. Counters contain a salted, minute-specific hash and expire on subsequent requests. These limits slow bulk requests but cannot prevent copying published data or requests from many addresses.

### Security checks and recovery

The GitHub Actions database job builds a disposable PostgreSQL 17 database, applies all migrations, and runs the directory and rate-limit checks. The CI bootstrap and rate-limit tests are for isolated databases only. Never point them at a club project.

Administrators should enrol their own authenticator in [Supabase account security](https://supabase.com/dashboard/account/security), save recovery codes separately and verify a fresh sign-in. Review organisation membership and remove access when an administrator leaves.

For ongoing backups, follow the [export and recovery procedure](../HANDOVER.md#4-copy-the-directory-and-storage). Store a separately protected off-device copy. Test a restore into a fresh, isolated database and compare all six tables, including publication permissions and medal credits. Keep Storage files separate. Request counters are disposable and should stay out of the backup.

### Hall of Fame photos

Upload approved images through Dashboard Storage to the private `hall-of-fame-photos` bucket. Use a path such as `winter-2026/<team-entry-id>/team-photo.jpg` and enter the relative path and descriptive alt text in `finals_results.photo_path` and `finals_results.photo_alt_text` for that entry. Use a new filename when replacing an image so browsers fetch the new version. To withdraw a photo, clear both fields and remove the file from Storage.

When moving to the club project, copy the Hall of Fame images through Storage too, preserving their object paths so the restored finals records can resolve them.

## Moving to the club project

Use the [club handover guide](../HANDOVER.md) for ownership, migration, release and rollback. Compare both projects with [handover_check.sql](handover_check.sql). Run the fixture-based tests only in an isolated test database.
