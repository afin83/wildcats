import { useDirectoryScope } from './team-access'
import { Alert } from '../packages/design-system/alert'
import { useEffect, useLayoutEffect, useState } from 'react'
import { sitePages } from './site-pages'
import { TeamCard } from './team-card'
import { DirectoryRateLimitError, getTeams, getTeamSeasons } from './team-data'
import { TeamDivisionFilters, TeamGroupLayout } from './team-group-layout'
import { TeamGroupNavigation } from './team-group-navigation'
import { getTeamDivisions, type DivisionFilter, type Team, type TeamGroup, type TeamSeason } from './team-groups'

type TeamGroupPageProps = {
  group: TeamGroup
  seasonId: string | null
  scrollOnReady: boolean
}

const seasonAliases: Record<string, string> = { summer: 'summer-2026-27', winter: 'winter-2027' }
let cachedSeasons: TeamSeason[] | undefined

type LoadedRoster = { age: number; season: TeamSeason; teams: Team[] | null; error?: string }

function TeamDirectory({ age, teams, division, isCurrent }: { age: number; teams: Team[]; division: DivisionFilter; isCurrent: boolean }) {
  const visibleTeams = teams.filter(team => division === 'All' || team.division === division)

  if (!teams.length && age === 21) {
    return (
      <Alert variant="info" role="status">
        Looking to play Under 21s? We don’t currently have a team listed for this season, but we’d love to hear from you. <a className="underline" href={sitePages.contact.path}>Contact us</a>.
      </Alert>
    )
  }

  if (!teams.length) return <p className="text-body">No teams are listed for Under {age}s this season yet.</p>

  return (
    <div className="team-directory">
      <p role="status" className="sr-only">{`${visibleTeams.length} ${visibleTeams.length === 1 ? 'team' : 'teams'} shown.`}</p>
      {visibleTeams.map(team => (
        <TeamCard key={team.id} age={age} team={team} headingLevel="h3" showFacebook={isCurrent} />
      ))}
    </div>
  )
}

function TeamRosterPlaceholder() {
  return (
    <div role="status">
      <span className="sr-only">Loading teams…</span>
      <div className="team-roster-placeholder" aria-hidden="true">
        <div className="team-roster-placeholder__card">
          <div className="team-roster-placeholder__heading"><span /><span /></div>
          <div className="team-roster-placeholder__players"><span /><span /><span /></div>
        </div>
      </div>
    </div>
  )
}

export function TeamGroupPage({ group, seasonId, scrollOnReady }: TeamGroupPageProps) {
  const [seasons, setSeasons] = useState<TeamSeason[] | null | undefined>(() => cachedSeasons)
  const { age } = group
  const requestedSeason = seasonId && (seasonAliases[seasonId] ?? seasonId)
  const season = seasons?.find(item => item.id === requestedSeason) ?? seasons?.find(item => item.isCurrent) ?? seasons?.[0]
  useDirectoryScope(season?.id, age)
  const [roster, setRoster] = useState<LoadedRoster>()
  const [divisionSelection, setDivisionSelection] = useState<{ roster: LoadedRoster; division: DivisionFilter }>()
  const division = divisionSelection && divisionSelection.roster === roster ? divisionSelection.division : 'All'
  const availableDivisions = getTeamDivisions(roster?.teams ?? [])

  useEffect(() => {
    if (cachedSeasons) return
    const controller = new AbortController()
    getTeamSeasons(controller.signal).then(
      seasons => {
        if (controller.signal.aborted) return
        cachedSeasons = seasons
        setSeasons(seasons)
      },
      () => { if (!controller.signal.aborted) setSeasons(null) },
    )
    return () => controller.abort()
  }, [])

  const waitingForRoster = Boolean(season && (roster?.age !== age || roster?.season.id !== season.id))
  const loading = seasons === undefined || waitingForRoster
  const displayedAge = roster?.age ?? age
  const displayedSeason = roster?.season ?? season

  useEffect(() => {
    if (!season) return
    const controller = new AbortController()
    getTeams(age, season.id, controller.signal).then(
      teams => {
        if (controller.signal.aborted) return
        setRoster({ age, season, teams })
      },
      error => {
        if (!controller.signal.aborted) setRoster({
          age, season, teams: null, error: error instanceof DirectoryRateLimitError ? error.message : undefined,
        })
      },
    )
    return () => controller.abort()
  }, [age, season])

  useLayoutEffect(() => {
    document.title = `U${displayedAge}s Teams | Capalaba Wildcats`
  }, [displayedAge])

  useLayoutEffect(() => {
    if (scrollOnReady && !loading) window.scrollTo(0, 0)
  }, [age, seasonId, scrollOnReady, loading])

  return (
    <div className="team-group-page" data-theme="light">
      {displayedSeason && seasons && <TeamGroupNavigation age={displayedAge} season={displayedSeason} seasons={seasons} />}
      {seasons === undefined && <div className="team-group-navigation team-group-navigation--loading" aria-hidden="true" />}
      <p className="sr-only" role="status">{roster && waitingForRoster ? 'Loading the selected teams…' : ''}</p>
      <TeamGroupLayout age={displayedAge} season={displayedSeason} backLink={{ href: sitePages.teams.path, label: 'Teams' }}
        divisionFilters={roster && availableDivisions.includes('Girls') && (
          <TeamDivisionFilters divisions={availableDivisions} division={division} onChange={division => setDivisionSelection({ roster, division })} />
        )}>
        {roster ? (
          <div className="team-roster-content" key={`${roster.age}-${roster.season.id}`}>
            {roster.teams ? <TeamDirectory age={roster.age} teams={roster.teams} division={division} isCurrent={roster.season.isCurrent} /> : (
              <Alert variant="error" role="alert">{roster.error ?? 'Teams could not be loaded. Try refreshing the page.'}</Alert>
            )}
          </div>
        ) : loading ? <TeamRosterPlaceholder /> : (
          seasons === null ? <Alert variant="error" role="alert">Teams could not be loaded. Try refreshing the page.</Alert>
            : <p className="text-body">No seasons are listed yet.</p>
        )}
      </TeamGroupLayout>
    </div>
  )
}
