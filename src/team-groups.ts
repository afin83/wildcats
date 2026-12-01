import { sitePages } from './site-pages'

export type TeamSeason = {
  id: string
  label: string
  isCurrent: boolean
}

export type TeamDivision = 'Boys' | 'Girls' | 'Mixed'
export type DivisionFilter = TeamDivision | 'All'

export function getTeamDivisions(teams: readonly { division: TeamDivision }[]) {
  const divisions: readonly TeamDivision[] = ['Boys', 'Girls', 'Mixed']
  return divisions.filter(division => teams.some(team => team.division === division))
}
export type TeamMedal = 'gold' | 'silver' | 'bronze'
export type TeamOutcome = TeamMedal | 'none'
export type Team = {
  id: string
  name: string
  division: TeamDivision
  coach: string
  assistantCoach?: string
  training?: string
  venue?: string
  outcome?: TeamOutcome
  venueHref?: string
  players: readonly string[]
  facebookHref?: string
}

export type TeamGroup = { age: number; gameDay: string }

export const teamGroups: readonly TeamGroup[] = [
  { age: 10, gameDay: 'Saturdays' },
  { age: 12, gameDay: 'Saturdays' },
  { age: 14, gameDay: 'Saturdays' },
  { age: 16, gameDay: 'Friday nights' },
  { age: 18, gameDay: 'Tuesday nights' },
  { age: 21, gameDay: 'Tuesday nights' },
]

export function teamGroupPath(age: number, season?: string) {
  const path = `${sitePages.teams.path}/under-${age}s`
  return season ? `${path}?${new URLSearchParams({ season })}` : path
}

export function hallOfFamePath(age?: number, season?: string) {
  const path = age === undefined ? sitePages.hallOfFame.path : `${sitePages.hallOfFame.path}/under-${age}s`
  return season ? `${path}?${new URLSearchParams({ season })}` : path
}

export function normalisePlayerName(name: string) {
  return name.normalize('NFD').replace(/[\p{M}'’‘]/gu, '').toLowerCase()
}
