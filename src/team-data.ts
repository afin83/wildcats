import { directoryLink, rosterCount } from './directory-privacy'
import type { Team, TeamDivision, TeamMedal, TeamOutcome, TeamSeason } from './team-groups'

const liveClub = import.meta.env.DEV && import.meta.env.VITE_LIVE_CLUB === 'true'
const projectUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/+$/, '')
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export class DirectoryRateLimitError extends Error {
  constructor() {
    super('Too many directory requests. Please wait a minute and try again.')
  }
}

async function readDirectory<Result>(path: string, signal: AbortSignal, body?: object): Promise<Result> {
  if (!liveClub && (!projectUrl || !publishableKey)) throw new Error('Supabase is not configured')

  const response = await fetch(liveClub ? path : `${projectUrl}/rest/v1/${path}`, {
    cache: 'no-store',
    method: body ? 'POST' : 'GET',
    headers: { ...(!liveClub && { apikey: publishableKey }), ...(body && { 'Content-Type': 'application/json' }) },
    body: body && JSON.stringify(body),
    signal,
  })
  if (response.status === 429) throw new DirectoryRateLimitError()
  if (!response.ok) throw new Error(`Team directory request failed (${response.status})`)
  return response.json()
}

export async function getTeamSeasons(signal: AbortSignal, { latestCompleted = false } = {}): Promise<TeamSeason[]> {
  const params = new URLSearchParams({ select: 'id,label,is_current', order: 'starts_on.desc' })
  if (latestCompleted) {
    params.set('is_complete', 'eq.true')
    params.set('limit', '1')
  }
  const rows = await readDirectory<{ id: string; label: string; is_current: boolean }[]>(
    liveClub ? (latestCompleted ? '/api/directory?completed=1' : '/api/directory') : `wildcats_seasons?${params}`, signal,
  )
  return (latestCompleted ? rows.slice(0, 1) : rows).map(({ id, label, is_current }) => ({ id, label, isCurrent: is_current }))
}

type TeamRow = {
  id: string
  age_group: number
  name: string
  division: TeamDivision
  coach: string
  player_count?: number | null
  player_names?: unknown[] | null
  facebook_url: string | null
  outcome?: TeamOutcome | null
}

function directoryTeam(row: TeamRow): Team {
  return {
    id: row.id,
    name: row.name,
    division: row.division,
    coach: row.coach,
    outcome: row.outcome ?? undefined,
    facebookHref: directoryLink(row.facebook_url, 'facebook'),
    playerCount: rosterCount(row),
  }
}

function readTeams(season: string, age: number | null, signal: AbortSignal) {
  return liveClub
    ? readDirectory<TeamRow[]>('/api/directory', signal, { season, age })
    : readDirectory<TeamRow[]>('rpc/wildcats_get_teams', signal, { requested_season: season, requested_age: age })
}

export async function getTeams(age: number, season: string, signal: AbortSignal): Promise<Team[]> {
  const rows = await readTeams(season, age, signal)
  return rows.map(directoryTeam)
}

export type MedalTeam = Team & { age: number; outcome: TeamMedal }

export async function getMedalTeams(season: string, signal: AbortSignal): Promise<MedalTeam[]> {
  const rows = await readTeams(season, null, signal)
  return rows.flatMap(row => {
    const outcome = row.outcome
    if (outcome !== 'gold' && outcome !== 'silver' && outcome !== 'bronze') return []
    return [{ ...directoryTeam(row), age: row.age_group, outcome }]
  })
}
