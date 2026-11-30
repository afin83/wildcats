import { useEffect, useLayoutEffect, useState } from 'react'
import { AngledHeading } from '../packages/design-system/angled-heading'
import { Button, ButtonLink } from '../packages/design-system/button'
import searchIcon from './assets/team-groups/search.svg'
import { sitePages } from './site-pages'
import { TeamCard } from './team-card'
import { getTeams, getTeamSeasons } from './team-data'
import { TeamGroupNavigation, TeamGroupSidebar } from './team-group-navigation'
import { normalisePlayerName, teamGroupPath, teamGroups, type Team, type TeamDivision, type TeamGroup, type TeamSeason } from './team-groups'
import './team-group-page.css'

type TeamGroupPageProps = {
  group: TeamGroup
  seasonId: string | null
  scrollOnReady: boolean
}

const divisions: readonly TeamDivision[] = ['Boys', 'Girls', 'Mixed']
const seasonAliases: Record<string, string> = { summer: 'summer-2026-27', winter: 'winter-2027' }
let cachedSeasons: TeamSeason[] | undefined
const cachedRosters = new Map<string, Team[]>()

type LoadedRoster = { age: number; season: TeamSeason; teams: Team[] | null }

function TeamDirectory({ age, teams }: { age: number; teams: Team[] }) {
  const [division, setDivision] = useState<TeamDivision | 'All'>('All')
  const [search, setSearch] = useState('')
  const query = normalisePlayerName(search.trim())

  const availableDivisions = divisions.filter(item => teams.some(team => team.division === item))
  const filters = ['All', ...availableDivisions] as const
  const visibleTeams = teams.flatMap(team => {
    if (division !== 'All' && division !== team.division) return []
    const matchingPlayers = query ? team.players.filter(player => normalisePlayerName(player).includes(query)) : undefined
    return matchingPlayers?.length === 0 ? [] : [{ team, matchingPlayers }]
  })

  if (!teams.length) return <p className="text-body">No teams are listed for Under {age}s this season yet.</p>

  return (
    <div className="team-directory">
      <div className="team-directory__controls">
        {availableDivisions.includes('Girls') && (
          <div className="team-directory__filters" role="group" aria-label="Filter by division">
            {filters.map(filter => (
              <Button key={filter} size="sm" variant={filter === division ? 'filled' : 'text'}
                className="text-ds-club-action!" aria-pressed={filter === division} onClick={() => setDivision(filter)}>
                {filter}
              </Button>
            ))}
          </div>
        )}
        <label className="team-directory__search text-ds-club-action">
          <img src={searchIcon} width="24" height="24" alt="" />
          <span className="sr-only">Search for player</span>
          <input type="search" placeholder="Search for player" value={search} onChange={event => setSearch(event.target.value)} />
        </label>
      </div>
      <p role="status" className={visibleTeams.length ? 'sr-only' : 'text-body'}>
        {visibleTeams.length === 0 ? 'No teams match your search.' : `${visibleTeams.length} ${visibleTeams.length === 1 ? 'team' : 'teams'} shown.`}
      </p>
      {visibleTeams.map(({ team, matchingPlayers }) => (
        <TeamCard key={team.id} age={age} team={team} matchingPlayers={matchingPlayers} headingLevel="h3" />
      ))}
    </div>
  )
}

function TeamRosterPlaceholder() {
  return (
    <div role="status">
      <span className="sr-only">Loading teams…</span>
      <div className="team-roster-placeholder" aria-hidden="true">
        <div className="team-roster-placeholder__search" />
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
  const [roster, setRoster] = useState<LoadedRoster | undefined>(() => {
    if (!season) return undefined
    const teams = cachedRosters.get(`${age}-${season.id}`)
    return teams && { age, season, teams }
  })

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
    const key = `${age}-${season.id}`
    const cached = cachedRosters.get(key)
    if (cached) {
      setRoster({ age, season, teams: cached })
      return
    }

    const controller = new AbortController()
    getTeams(age, season.id, controller.signal).then(
      teams => {
        if (controller.signal.aborted) return
        cachedRosters.set(key, teams)
        setRoster({ age, season, teams })
      },
      () => { if (!controller.signal.aborted) setRoster({ age, season, teams: null }) },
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
      <div className="team-group-layout">
        <div className="team-group-main">
          <AngledHeading className="team-group-pattern" title={`U${displayedAge}s`} accessibleTitle={`Under ${displayedAge}s Teams`} backgroundWords={['Wildcats', 'Teams']} />
          <section className="team-group-rosters" aria-labelledby="team-group-season-title">
            <h2 id="team-group-season-title" className="team-group-section-title text-ds-club-section min-[68rem]:text-ds-club-section-wide">{displayedSeason?.label ?? 'Teams'}</h2>
            {roster ? (
              <div className="team-roster-content" key={`${roster.age}-${roster.season.id}`}>
                {roster.teams ? <TeamDirectory age={roster.age} teams={roster.teams} /> : (
                  <p className="text-body" role="alert">Teams could not be loaded. Try refreshing the page.</p>
                )}
              </div>
            ) : loading ? <TeamRosterPlaceholder /> : (
              seasons === null ? <p className="text-body" role="alert">Teams could not be loaded. Try refreshing the page.</p>
                : <p className="text-body">No seasons are listed yet.</p>
            )}
            <a className="mt-5 inline-block text-body underline" href={`${sitePages.teams.path}#player-search`}>Search player history and medals</a>
          </section>
        </div>
        {displayedSeason && <TeamGroupSidebar age={displayedAge} season={displayedSeason} />}
      </div>
    </div>
  )
}

export function TeamGroupList() {
  return (
    <ul className="mx-auto flex max-w-[82rem] flex-wrap gap-3 px-5 py-10" aria-label="Team age groups">
      {teamGroups.map(({ age }) => (
        <li key={age}><ButtonLink variant="outline" href={teamGroupPath(age)}>Under {age}s</ButtonLink></li>
      ))}
    </ul>
  )
}
