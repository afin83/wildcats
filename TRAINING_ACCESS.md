# Team access and club handover

## Local email sign-in

With `VITE_LIVE_CLUB=true` in `.env.development.local`, the Vite dev server on port 3000 uses the live club directory and parent service. **Show players** asks for a registered parent email, then a six-digit code. **Hide players** signs out. Approved addresses receive real emails and successful sign-in shows real rosters. Use a reserved `.invalid` address to check the two screens without sending mail.

The workstation admin launcher can serve this checkout by setting `WILDCATS_PUBLIC_ROOT` to its absolute path before starting the admin checkout. Use `http://localhost:3000/admin` for owner sign-in. The public dev server alone does not serve admin routes.

## Shared-code setup

The instructions below apply when local email sign-in is disabled and to this checkout's standalone production build.

The implementation covers **Our Teams and Hall of Fame**, including past seasons. The database schema and API names use `training` throughout. These controls take effect only after migration and deployment.

## What families can see

| Without a code | With a code or magic link |
| --- | --- |
| Team name, age and division, coaching details, roster count and available Facebook group link. Hall of Fame also identifies the medal. | All teams in the issuing season, including training and directions. Completed seasons include approved rosters and Hall of Fame photos. Historical schedules stay hidden. |

One browser holds one club session. A successful new unlock replaces the previous grant. Anyone with a shared credential can use it. These credentials do not verify identity. Keep group membership approval enabled and distribute only through registered parent channels. Existing [publication rules](supabase/README.md#player-publication-permissions) still apply after unlock. Counts include unpublished memberships. Photos and captions require their own consent review.

## Administrator quick guide

Use [the SQL templates](supabase/admin/training_access.sql) in the Supabase SQL Editor with an authorised administrator account and MFA. Confirm the project and run just the selected statement. A season normally stays closed until the club has sent the email referenced by the modal. No email automation is included.

1. Run `status` for the season ID. Confirm the team name, age, division, UUID and version. Only missing credentials have a null version.
2. Run `issue_missing`. Each row includes one team code and reusable link. This is the only display of those secrets. Check the team and website domain before sharing privately. Use restricted club storage for any distribution sheet. The same command covers teams added later.
3. Send the corresponding pair to each team's registered parents. Run `open` and check a code and private link in separate fresh browsers. Instruct families to select **Hide players** on shared devices.
4. For lost or shared credentials, verify the request against registration records. Run `reset_team` with the issuing team's UUID and latest version. Send the new pair to that team's families. The old code, link and every session they issued stop working on the next server check. Other issuers are unaffected. No deployment is required.
5. For an immediate block use `disable_team`. Use `reset_team` to reactivate. For a suspected leak of unknown origin use `revoke_season`, then separately `reissue_season`, redistribute and reopen. For maintenance use `close`, which revokes sessions but preserves credentials. Check the events table privately for timestamps, actions and revocation counts.
6. Access ends at midnight Brisbane time after the season end date. Expired credentials cannot unlock past seasons. Use the active season's code for history. When changing seasons, retire previous credentials before extending or reusing old dates.

## Deploying to a fresh project

Follow [the club handover checklist](HANDOVER.md). Use separate synthetic preview and production projects. Never build a preview against the temporary project's real children or point automated fixture tests at any hosted club project.

1. Apply all timestamped migrations in order. The first access migration strips private fields from both visitor directory paths, revokes search and marks the photo bucket private. Apply this protection to **the temporary source too** while it remains reachable. Review Storage policies and remove any independent visitor read or list grants. Verify old public image URLs and invalidate cached copies where possible. Previously saved copies cannot be recalled.
2. The migrations use pgcrypto in the extensions schema and create a new random code key in private settings per project. Keep wildcats_training, wildcats_private and wildcats_limits outside the Data API. Confirm the exact HTTPS site origin using the settings statement in the template. Changing the origin affects newly generated links only.
3. Provision the restricted wildcats_training_runtime role as a login using a secure admin connection. It starts NOLOGIN. Set a unique generated password using the interactive psql password prompt and enable LOGIN. Never use the database owner as the runtime. Confirm the role can execute only the session functions in the training schema and cannot read its tables or call manage. Use the project's verified TLS pooler connection for this role.
4. Set the environment values below. Use a distinct set for each deployment environment. Rebuild after changing the browser values. Do not expose server settings in VITE variables, logs, frontend bundles or shared screenshots.
5. Copy only the six directory tables and approved private Storage objects as described in the handover. Preserve UUIDs, relative file paths and season IDs. Freeze changes, compare the handover checks and keep the source locked. Do not migrate login passwords, keys, access rows, sessions, attempts or availability. Preserve required audit records separately.
6. Prefer issuing the first real credentials on the destination. If already live, notify families, revoke active seasons on the source, provision replacements on the closed destination and distribute the new pairs. Switch the API, Storage and browser configuration together. Verify the club hostname and open access after distribution. Families unlock once again.
7. If checks fail, close access and keep the privacy-safe public directory online. Never revert the privacy grants or reopen the bucket. After a full database restore revoke restored grants before exposing the project. Reissue from the confirmed destination.

### Environment and runtime

| Setting | Purpose |
| --- | --- |
| VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY | Public directory project and publishable key. The private photo proxy uses the same project URL. |
| TRAINING_DATABASE_URL | Server-only PostgreSQL URL with the restricted role, correctly URL-encoded password and project-specific pooler username and host. No TLS overrides. |
| TRAINING_DATABASE_CA | Optional trusted root PEM if the server certificate requires it. Certificate verification is required. |
| TRAINING_ORIGIN | Exact canonical website origin without trailing slash. Redirect aliases to it. Local testing uses http://127.0.0.1:3000 and an isolated database. |
| TRAINING_FINGERPRINT_KEY | Separate random server secret, at least 32 high-entropy characters. |
| TRAINING_STORAGE_KEY | Leave empty to use the team-photo function. Optional direct Storage mode uses a privileged server-only Supabase secret key. Never use a browser variable for this. |

For the default photo setup, deploy [team-photo](supabase/functions/team-photo/index.ts) to each destination project. Disable the gateway JWT check for this function only. It authenticates the opaque session itself, hashes it, and calls the private photo lookup before fetching an approved object with the built-in server credentials. Never log request bodies. Verify a missing or expired session returns 404, and a valid session can load an approved photo. In local development use the exact host in TRAINING_ORIGIN and restart Vite after environment changes.

Use the project's current connection settings. In an administrator psql session after migration, run these commands separately. Use the password prompt before enabling login.

```
\password wildcats_training_runtime
ALTER ROLE wildcats_training_runtime LOGIN;
```

### How requests work

- The directory still returns the established response shape with null schedule and photo fields, an empty names array and a new player_count. Visitor access to the search RPC is revoked. Only the server can request private data after checking a session.
- Vercel and the local Vite middleware run the same handlers. JSON POST requests require the configured origin. The unlock route accepts a season and either a normalised eight-character code or a 32-byte link token. The browser strips the link fragment before React mounts. Issuance and rotation lock the same season row as session creation.
- The browser receives an opaque Secure, HttpOnly, SameSite=Lax cookie. Codes and magic links automatically remember access until the season ends. Select **Hide players** to sign out earlier. Only the session digest is stored. The server verifies issuer version, availability and expiry on every private request. Visible pages refresh within five minutes and on return to the tab.
- The photo route accepts a team UUID, checks access and looks up the approved path server-side. It streams the image without returning a storage key or reusable public URL. The app has no player search endpoint. Private responses use no-store.
- Five failed attempts per client per season or twenty across seasons in a fixed minute lead to a retry message. Public directory limits remain separate. On Vercel use the platform's [forwarded client address](https://vercel.com/docs/headers/request-headers). Local development uses the socket address.

### Release verification

Run the isolated database job in [.github/workflows/typography.yml](.github/workflows/typography.yml), the Node tests, typography check and production build. In preview verify mobile and desktop, keyboard entry, bad links, email links, browser restart, Hide players, shared-device use, map links, expiry, single-team and season resets. Check direct visitor requests for search, photos, names, metadata and schedules, including historical teams. Confirm the browser never requests a protected image before unlock. Test a backup restore and cutover before distributing live credentials.

## Personal browser shortcut

Set `TRAINING_PERSONAL_CODE` and `TRAINING_PERSONAL_SHORTCUT` as sensitive production-only Vercel variables and redeploy. Use the full personal code issued by the destination database. Leave both unset to disable the shortcut. Keep these values out of public builds and Git.

Enter the full personal code once on a trusted browser. Successful login sets an HttpOnly browser cookie scoped to that season. The shortcut then uses the same database validation, rate limits and expiry as the personal code. Hide players ends the session but keeps the browser paired. Clear site cookies to unpair. Revoking or resetting the database personal code invalidates access from all paired browsers. After a reset, update the production variable and redeploy before pairing again.
