import { directoryLink } from './directory-privacy'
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
  assistant_coach: string | null
  training: string
  venue: string
  venue_url: string | null
  facebook_url: string | null
  player_names: string[]
  outcome?: TeamOutcome | null
  photo_path?: string | null
  photo_alt_text?: string | null
}

function directoryTeam(row: TeamRow): Team {
  return {
    id: row.id,
    name: row.name,
    division: row.division,
    coach: row.coach,
    assistantCoach: row.assistant_coach ?? undefined,
    training: row.training === 'Closed' ? undefined : row.training,
    venue: row.venue === 'Closed' ? undefined : row.venue,
    outcome: row.outcome ?? undefined,
    venueHref: row.venue_url ?? undefined,
    facebookHref: directoryLink(row.facebook_url, 'facebook'),
    players: row.player_names,
  }
}

export async function getTeams(age: number, season: string, signal: AbortSignal): Promise<Team[]> {
  const rows = await readDirectory<TeamRow[]>('rpc/wildcats_get_teams', signal, {
    requested_season: season, requested_age: age,
  })
  return rows.map(directoryTeam)
}

export type TeamPhoto = { url: string; alt: string }
export type MedalTeam = Team & { age: number; outcome: TeamMedal; photo?: TeamPhoto }

export async function getMedalTeams(season: string, signal: AbortSignal): Promise<MedalTeam[]> {
  const rows = await readDirectory<TeamRow[]>('rpc/wildcats_get_teams', signal, {
    requested_season: season, requested_age: null,
  })
  return rows.flatMap(row => {
    const outcome = row.outcome
    if (outcome !== 'gold' && outcome !== 'silver' && outcome !== 'bronze') return []
    const photo = row.photo_path && row.photo_alt_text ? {
      url: `${projectUrl}/storage/v1/object/public/hall-of-fame-photos/${row.photo_path.split('/').map(encodeURIComponent).join('/')}`,
      alt: row.photo_alt_text,
    } : undefined
    return [{ ...directoryTeam(row), age: row.age_group, outcome, photo }]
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
  id: string
  display_name: string
  teams: (PlayerTeam & { is_current: boolean })[]
  medals: (PlayerTeam & { medal: 'gold' | 'silver' | 'bronze' })[]
}

export function searchPlayers(query: string, signal: AbortSignal): Promise<PlayerSearchResult[]> {
  return readDirectory('rpc/wildcats_search_players', signal, { search_term: query })
}
