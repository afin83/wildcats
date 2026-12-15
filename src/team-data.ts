import { trainingRequest } from './team-access'
import { directoryLink, rosterCount } from './directory-privacy'
import type { Team, TeamDivision, TeamMedal, TeamOutcome, TeamSeason } from './team-groups'

const projectUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/+$/, '')
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export class DirectoryRateLimitError extends Error {
  constructor() {
    super('Too many directory requests. Please wait a minute and try again.')
  }
}

async function readDirectory<Result>(path: string, signal: AbortSignal, body?: object): Promise<Result> {
  if (!projectUrl || !publishableKey) throw new Error('Supabase is not configured')

  const response = await fetch(`${projectUrl}/rest/v1/${path}`, {
    cache: 'no-store',
    method: body ? 'POST' : 'GET',
    headers: { apikey: publishableKey, ...(body && { 'Content-Type': 'application/json' }) },
    body: body && JSON.stringify(body),
    signal,
  })
  if (response.status === 429) throw new DirectoryRateLimitError()
  if (!response.ok) throw new Error(`Team directory request failed (${response.status})`)
  return response.json()
}

export async function getTeamSeasons(signal: AbortSignal, { completedOnly = false } = {}): Promise<TeamSeason[]> {
  const params = new URLSearchParams({ select: 'id,label,is_current', order: 'starts_on.desc' })
  if (completedOnly) params.set('is_complete', 'eq.true')
  const rows = await readDirectory<{ id: string; label: string; is_current: boolean }[]>(
    `wildcats_seasons?${params}`, signal,
  )
  return rows.map(({ id, label, is_current }) => ({ id, label, isCurrent: is_current }))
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

export async function getTeams(age: number, season: string, signal: AbortSignal): Promise<Team[]> {
  const rows = await readDirectory<TeamRow[]>('rpc/wildcats_get_teams', signal, {
    requested_season: season, requested_age: age,
  })
  return rows.map(directoryTeam)
}

export type MedalTeam = Team & { age: number; outcome: TeamMedal }

export async function getMedalTeams(season: string, signal: AbortSignal): Promise<MedalTeam[]> {
  const rows = await readDirectory<TeamRow[]>('rpc/wildcats_get_teams', signal, {
    requested_season: season, requested_age: null,
  })
  return rows.flatMap(row => {
    const outcome = row.outcome
    if (outcome !== 'gold' && outcome !== 'silver' && outcome !== 'bronze') return []
    return [{ ...directoryTeam(row), age: row.age_group, outcome }]
  })
}

type PlayerTeam = {
  team_id: string
  team_name: string
  age_group: number
  division: TeamDivision
  season_id: string
  season_label: string
}

export type PlayerSearchResult = {
  display_name: string
  teams: (PlayerTeam & { is_current: boolean })[]
  medals: (PlayerTeam & { medal: 'gold' | 'silver' | 'bronze' })[]
}

export function searchPlayers(query: string, signal: AbortSignal): Promise<PlayerSearchResult[]> {
  return trainingRequest<PlayerSearchResult[]>('search', { term: query }, signal).catch(error => {
    if (error.message === '429') throw new DirectoryRateLimitError()
    throw error
  })
}
