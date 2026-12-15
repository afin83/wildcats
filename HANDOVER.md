# Moving Wildcats to club-owned environments

Use this guide when the club is ready to take over. The move has **not started**. The recommended route is to preserve Git history, build fresh club infrastructure alongside the existing site, then switch traffic after a rehearsal. Keep the current site available for rollback.

This repository is public. Keep the completed checklist, account identifiers, contact details, DNS records, backup locations, query results and approval records in a private club workspace. Never commit player data, exports, credentials or recovery codes.

## 1. Record the starting point

Observed 13 December 2026. Recheck before the move.

| Area | Current state | What the club needs |
| --- | --- | --- |
| Source | Personal GitHub repository `afin83/wildcats`, public, branch `main` | Club GitHub organisation, nominated maintainers and a reviewed release commit |
| Hosting | Personal Vercel project `wildcats`, Vite, Node 26.x configured, Supabase variables scoped to Production | Club Vercel team and project, Node 24 to match CI and `package.json`, separate Preview settings |
| Data | Personal Supabase project `wildcats-dev`, Free plan, PostgreSQL 17. Despite the name, treat it as containing real player data. | Club Supabase organisation with separate production and non-production projects |
| Files | Previously public `hall-of-fame-photos` bucket. 12 stored objects, 11 finals records with paths and no missing references at review. | Approved files, original relative paths, private session-checked download and admin-only upload |
| Domain | Personal preview subdomain and Vercel alias. Club registrar, DNS host and final hostname still need confirmation. | Club control of registration, DNS, TLS, renewal and billing |
| Working copy | Database migrations applied to the source. Security changes, frontend and CI were still local at review. | Include the reviewed local files in the release. Verify the exact commit deployed. |

At review the source had 3 seasons, 34 teams, 172 players, 261 memberships, 20 finals results and 99 medal credits. All 172 players were private. These are historical counts. Compare with a **fresh source snapshot** during the move.

**Release checkpoint.** Run `git status --short` and review untracked files. At review there were 17 SQL migrations through `20261213013936_wildcats_deny_direct_counter_access.sql`. Include the full migration chain, RPC client, shared privacy helper, tests, workflow and Vercel configuration. Compare migration versions with the source dashboard. A clone of the old remote alone will miss local changes. The optional `design-system-preview/` is Git-ignored. Transfer it separately if the club needs the local reference. The deployed app does not require it.

## 2. Establish ownership before copying data

- [ ] Name a club release lead, a person responsible for player permissions and a second administrator who can recover access. Record who can approve launch and rollback.
- [ ] Set up club-controlled email, billing, support contacts, password manager and domain renewal. Use named accounts, MFA and individual recovery methods. Verify a second administrator can sign in independently. Personal Supabase MFA was unverified at review. Check [Supabase account security](https://supabase.com/dashboard/account/security) for each administrator.
- [ ] Create club GitHub, Vercel and Supabase organisations. Review plans, costs, hosting eligibility, region, backup retention and access before accepting charges. Give each person only the access their role needs.
- [ ] Agree on repository visibility. Review history and tracked images for sensitive content before any change in visibility. A private destination cannot retract already published copies.
- [ ] Choose the GitHub move. A [repository transfer](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository) preserves issues and history. Review inherited collaborators, secrets, deploy keys, webhooks, Actions and app installations. If the old deployment must stay independently connected, first push the reviewed branches and tags to an empty club repository and separately account for issues, settings and integrations. Do not overwrite an existing club repository.
- [ ] Install the Vercel GitHub integration under club control for this repository. Confirm local remotes point to the chosen destination using `git remote -v`. Require review and passing checks on `main` where available. A club maintainer should demonstrate a change and preview deployment without the original owner's credentials.

The steps below assume **fresh projects**. If the club chooses an in-place [Supabase transfer](https://supabase.com/docs/guides/platform/project-transfer) or [Vercel transfer](https://vercel.com/docs/projects/transferring-projects), check current eligibility and dependencies first. Skip schema replay and import into a populated project. Recheck access, billing, integrations, environment scopes and backups after transfer. An in-place transfer also needs a separate recovery plan because the original project moves with it.

## 3. Rehearse on club infrastructure

Use a clean checkout of the release commit, Node 24, npm, Supabase CLI v3 and compatible PostgreSQL client tools. The commands below use PowerShell 7. Check CLI help at cutover if versions change.

```powershell
npm ci
npm run check:typography
node --experimental-strip-types --test scripts/directory-privacy.test.mjs
npm run build
npm audit --audit-level=high
```

Confirm both jobs in [Application checks](.github/workflows/typography.yml) pass on the club repository. The database job starts a disposable PostgreSQL 17 service and tests migrations, privacy, withdrawal, masking, grants and request limits. Never run the CI bootstrap or fixture scripts against a shared club database. The workflow needs no club database password.

| Environment | Database | Frontend configuration |
| --- | --- | --- |
| Local | Local or club development, synthetic players only | Git-ignored `.env.local` copied from `.env.example` |
| Preview | Separate club test project with synthetic records | Vercel Preview variables and preview access controls |
| Production | Club production only | Vercel Production variables from that project's Connect panel |

Create empty Supabase projects. Enable the Data API for the app's public endpoints, disable automatic API grants and keep `wildcats_private`, `wildcats_training` and `wildcats_limits` out of exposed schemas. Check for Auth users, Edge Functions, scheduled jobs, custom settings or integrations added since this guide was written. Follow the [team access migration and credential reissue steps](TRAINING_ACCESS.md#deploying-to-a-fresh-project). The app uses shared codes without individual member logins. Club administrators use the Dashboard.

Apply migrations first in non-production, then separately in empty production. Set `WILDCATS_TARGET_REF` to the verified **destination** project reference. Sign in to the CLI with club access and confirm the selected organisation.

```powershell
if (!$env:WILDCATS_TARGET_REF) { throw 'Set the destination project reference' }
supabase migration list --remote=$env:WILDCATS_TARGET_REF
supabase db push --dry-run --remote=$env:WILDCATS_TARGET_REF
```

Stop if the target is the source, the project is populated unexpectedly, or the plan differs from the release. After review run these commands and confirm local and remote versions match.

```powershell
supabase db push --remote=$env:WILDCATS_TARGET_REF
supabase migration list --remote=$env:WILDCATS_TARGET_REF
```

The migrations create the private schemas, limited label-reader role, security policies, roster and search functions, limits and photo bucket. If role creation or a grant fails, investigate the failed migration before proceeding. Never compensate by giving visitors broader permissions. See [directory administration](supabase/README.md) for the exact rules.

## 4. Copy the directory and Storage

1. Schedule a quiet cutover window. Pause roster, publication, finals and photo edits. Record urgent privacy withdrawals during the freeze and honour them on both sides before releasing traffic.
2. Use a trusted administrator workstation with encrypted storage. Set up separate PostgreSQL service profiles for the source and destination using direct or session pooler connections, verified TLS and a protected password file. Use different project references. The examples use local service names `wildcats_source` and `wildcats_club`. Confirm each host and project-specific username against its Connect panel. Keep credentials out of commands, logs and Git.
3. Run the [read-only comparison](supabase/handover_check.sql) on the frozen source and the migrated target. Save results privately. **All six destination tables must be empty before import.** Inspect any unexpected Storage objects too.

```powershell
$sourceDb = 'service=wildcats_source'
$clubDb = 'service=wildcats_club'
psql -X --dbname=$sourceDb -v ON_ERROR_STOP=1 -f supabase/handover_check.sql
psql -X --dbname=$clubDb -v ON_ERROR_STOP=1 -f supabase/handover_check.sql
```

4. Set `WILDCATS_DIRECTORY_DUMP` to a new absolute file path on an encrypted volume outside the checkout. The SQL file contains personal data in plaintext when opened. Only export the six approved directory tables. Review any future additions to the schema before using this procedure.

```powershell
$dump = $env:WILDCATS_DIRECTORY_DUMP
if (!$dump -or ![IO.Path]::IsPathFullyQualified($dump) -or (Test-Path -LiteralPath $dump)) {
  throw 'Choose a new absolute export path on encrypted storage'
}
pg_dump --dbname=$sourceDb --data-only --no-owner --no-privileges -B `
  --table=wildcats_private.seasons --table=wildcats_private.team_entries `
  --table=wildcats_private.players --table=wildcats_private.roster_memberships `
  --table=wildcats_private.finals_results --table=wildcats_private.medal_recipients --file=$dump
if ($LASTEXITCODE -ne 0) { throw 'Export failed. Do not import a partial file.' }
Get-FileHash -Algorithm SHA256 -LiteralPath $dump
```

5. Verify the file hash after any transfer. Restore into the empty migrated destination in a single transaction. Temporarily disabling only the medal snapshot trigger prevents duplicate credits and preserves historical recipients even after later roster edits. Keep player IDs, publication levels and change timestamps. Never copy the request counters, salt, personal credentials or source migration history.

```powershell
psql -X --dbname=$clubDb --single-transaction -v ON_ERROR_STOP=1 `
  -c 'alter table wildcats_private.finals_results disable trigger capture_finals_medal_recipients' `
  -f $dump `
  -c 'alter table wildcats_private.finals_results enable trigger capture_finals_medal_recipients'
if ($LASTEXITCODE -ne 0) { throw 'Restore failed. Inspect the target before retrying.' }
```

6. Copy approved files separately through Supabase Storage. Inventory the whole `hall-of-fame-photos` bucket, including unreferenced objects. Preserve relative paths, case, content types and file bytes. Compare a private path and checksum manifest. Investigate discrepancies before approving any omissions. Keep this bucket private on both projects. Verify anonymous reads, listing, upload, overwrite and deletion are disallowed, including via previously public URLs.
7. Rerun the comparison against both projects. Match the six counts **and fingerprints**, publication totals and current season. Expect zero missing photo references. For both visitor roles only `roster_rpc` should be true in the last result. Check the Supabase Security Advisor and confirm the medal trigger is enabled. Resolve differences before launch. A changed source requires a new consistent snapshot.
8. Establish club-managed recurring encrypted backups with a named owner, frequency, retention period, separate recovery key custody and off-device storage. Include Storage files and the matching Git revision. Prove a club administrator can restore into an isolated empty target and repeat the checks. See [Supabase backup coverage](https://supabase.com/docs/guides/platform/backups).

The 13 December 2026 recovery rehearsal used an encrypted JSON snapshot of the six tables. Its recovery key depends on the original Windows profile. The snapshot folder includes `Verify-Restore.ps1` for an isolated test. It excludes Storage files and predates the rate-limit migrations. Use a fresh export for handover. The local snapshot alone cannot provide independent club recovery.

## 5. Build and verify the club site

Deploy the [team-photo function](supabase/functions/team-photo/index.ts) and verify the [server environment and session checks](TRAINING_ACCESS.md#environment-and-runtime) on the destination before opening the new season. Database migrations alone do not transfer Edge Functions.

- [ ] Import the reviewed club repository into the club Vercel team. Use root directory `.`, Vite, Node 24, `npm ci`, `npm run build`, output `dist` and production branch `main`. Keep [vercel.json](vercel.json) for routing and security headers.
- [ ] Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` together in each environment. Use its own `sb_publishable_` key. Vite embeds these values at build time. Redeploy after changes and check the actual request hostname in browser developer tools. Database passwords, service-role keys and secret keys must never be in `VITE_*`.
- [ ] Verify the Content Security Policy allows the target Supabase API and photo origins. The current policy allows HTTPS subdomains of `supabase.co`. Adjust it if the club uses a custom API hostname. Check the browser console for blocked assets.
- [ ] Test the club production build on its temporary address before changing DNS. Confirm the commit, TLS, security headers and direct refreshes of `/team-information`, `/hall-of-fame`, `/new-players/basketball-seasons` and `/basketballconnect-registration`. Check mobile navigation, training links, photos and season changes.
- [ ] Check the public season list and `wildcats_get_teams`. Neither visitor roles nor direct RPC calls should return player names, training details or photo paths. Verify search, photos and rosters via the private API after unlocking. Reissue credentials on the new project. Keep the old project locked.
- [ ] Use synthetic players in non-production to verify all three publication settings, same-team collisions, withdrawal and retry messages. In production verify only approved names are visible. If all players are private, expect team cards with no names and empty player searches. Do not change real permissions to run a test.
- [ ] Confirm previews cannot read production data through their configured credentials. Public data remains internet-accessible. Keep preview access protected. The current site sends `X-Robots-Tag: noindex, nofollow, noimageindex`. Make any change to search visibility a separate club decision. This header provides no access control.

## 6. Switch traffic and handle rollback

1. Record the previous working deployment, source project, release commit, current DNS records and TTLs privately. Verify the old site still works after any repository transfer. Keep an independently accessible fallback until acceptance. If the club is launching a new hostname, agree where to send visitors if launch is paused.
2. Confirm the cutover lead accepts the comparison, restore test, access checks and privacy review. Add the approved club hostname to the club Vercel project. Follow the records shown for that project. Preserve unrelated mail, verification and other DNS records. If reusing a hostname, coordinate removal from the previous project with reassignment. Verify TLS, the preferred hostname and redirects.
3. Repeat the browser checks from a fresh session on the public hostname. Check response codes, database errors, unexpected rate limits, missing photos and requests to personal infrastructure. Keep edits frozen until the release lead accepts the result.
4. **Roll back** on exposed private information, mismatched data, broken search, missing critical routes or failed TLS. For a privacy incident restrict access to the affected deployment and API immediately. Only route back to a known-safe site. Restore the recorded DNS or project assignment and verify again. A frontend rollback alone does not revert the database or public Storage URLs.
5. If writes resumed, stop edits and reconcile changes before redirecting to an older database. Preserve withdrawals and newly recorded outcomes. Avoid overwriting either copy. Rebuild the failed destination separately before retrying.

## 7. Close the handover

Keep this sign-off record in the club's private workspace. Record the responsible person, evidence, date and outstanding issues for each line.

| Acceptance item | Evidence to retain |
| --- | --- |
| Ownership | Two working admin accounts, MFA and recovery checks, billing and domain renewal owners |
| Code and release | Club repository, release commit, CI result, Vercel project and deployment, production hostname |
| Data and privacy | Source and destination comparison, approval for any differences, photo manifest and permission review |
| Recovery | Verified restore date, backup location and retention, next restore drill, rollback owner and end date |
| Independence | A club administrator can deploy, manage publication, withdraw a photo and recover access without the original developer |
| Retirement | Approved disposal or retention of personal copies, old endpoints closed, credentials rotated and access reviewed |

After the rollback window and written club acceptance, inventory personal deployments, aliases, old Supabase APIs and public Storage URLs. Retire them under the club's retention decision. Removing DNS alone leaves direct service URLs reachable. Rotate any credentials carried over, revoke obsolete tokens and personal integrations, remove unnecessary personal access and recheck the site. Keep the club's recovery copies accessible before retiring the original Windows-bound backup.
