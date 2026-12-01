import type { Team, TeamDivision, TeamOutcome, TeamSeason } from './team-groups'

const projectUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/+$/, '')
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

async function readDirectory<Result>(path: string, signal: AbortSignal, body?: object): Promise<Result> {
  if (!projectUrl || !publishableKey) throw new Error('Supabase is not configured')

  const response = await fetch(`${projectUrl}/rest/v1/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { apikey: publishableKey, ...(body && { 'Content-Type': 'application/json' }) },
    body: body && JSON.stringify(body),
    signal,
  })
  if (!response.ok) throw new Error(`Team directory request failed (${response.status})`)
  return response.json()
}

export async function getTeamSeasons(signal: AbortSignal): Promise<TeamSeason[]> {
  const rows = await readDirectory<{ id: string; label: string; is_current: boolean }[]>(
    'wildcats_seasons?select=id,label,is_current&order=starts_on.desc', signal,
  )
  return rows.map(({ id, label, is_current }) => ({ id, label, isCurrent: is_current }))
}

type TeamRow = {
  id: string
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
}

export async function getTeams(age: number, season: string, signal: AbortSignal): Promise<Team[]> {
  const params = new URLSearchParams({ season_id: `eq.${season}`, age_group: `eq.${age}`, order: 'display_order,name,id' })
  const rows = await readDirectory<TeamRow[]>(`wildcats_team_directory?${params}`, signal)
  return rows.map(row => ({
    id: row.id,
    name: row.name,
    division: row.division,
    coach: row.coach,
    assistantCoach: row.assistant_coach ?? undefined,
    training: row.training === 'Closed' ? undefined : row.training,
    venue: row.venue === 'Closed' ? undefined : row.venue,
    outcome: row.outcome ?? undefined,
    venueHref: row.venue_url ?? undefined,
    facebookHref: row.facebook_url ?? undefined,
    players: row.player_names,
  }))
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
