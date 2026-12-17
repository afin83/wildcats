import { useDirectoryScope } from './team-access'
import { Alert } from '../packages/design-system/alert'
import { useEffect, useState, type ReactNode } from 'react'
import { sitePages } from './site-pages'
import { TeamCard } from './team-card'
import { DirectoryRateLimitError, getMedalTeams, getTeamSeasons, type MedalTeam } from './team-data'
import { TeamDivisionFilters, TeamGroupLayout } from './team-group-layout'
import { TeamGroupNavigation } from './team-group-navigation'
import { getTeamDivisions, hallOfFamePath, type DivisionFilter, type TeamSeason } from './team-groups'
import { TeamAgeGroupLinks, TeamsDirectoryLayout } from './teams-landing-page'
import './hall-of-fame-page.css'

type HallOfFamePageProps = {
  age?: number
}

const medalOrder = { gold: 0, silver: 1, bronze: 2 }

export function HallOfFamePage({ age }: HallOfFamePageProps) {
  const [seasons, setSeasons] = useState<TeamSeason[] | null>()
  const [results, setResults] = useState<{ season: string; teams: MedalTeam[] | null; error?: string }>()
  const [divisionSelection, setDivisionSelection] = useState<{ age: number; season: string; division: DivisionFilter }>()
  const season = seasons?.[0]
  const selectedSeason = season?.id
  useDirectoryScope(selectedSeason, age)
  const medalTeams = results?.season === selectedSeason ? results?.teams : undefined
  const medalCount = (groupAge: number) => medalTeams?.filter(team => team.age === groupAge).length
  const isGroupDisabled = (groupAge: number) => medalCount(groupAge) === 0
  const ageGroupTeams = medalTeams
    ?.filter(team => team.age === age)
    .sort((first, second) => medalOrder[first.outcome] - medalOrder[second.outcome])
  const availableDivisions = getTeamDivisions(ageGroupTeams ?? [])
  const showDivisionFilters = availableDivisions.includes('Boys') && availableDivisions.includes('Girls')
  const division = showDivisionFilters && divisionSelection && divisionSelection.age === age && divisionSelection.season === selectedSeason
    ? divisionSelection.division : 'All'

  useEffect(() => {
    const controller = new AbortController()
    getTeamSeasons(controller.signal, { latestCompleted: true }).then(
      items => { if (!controller.signal.aborted) setSeasons(items) },
      () => { if (!controller.signal.aborted) setSeasons(null) },
    )
    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (!selectedSeason) return
    const controller = new AbortController()
    getMedalTeams(selectedSeason, controller.signal).then(
      teams => { if (!controller.signal.aborted) setResults({ season: selectedSeason, teams }) },
      error => {
        if (!controller.signal.aborted) setResults({
          season: selectedSeason, teams: null, error: error instanceof DirectoryRateLimitError ? error.message : undefined,
        })
      },
    )
    return () => controller.abort()
  }, [selectedSeason])

  const medalError = <Alert variant="error" role="alert">{results?.error ?? 'Medal results could not be loaded. Try refreshing the page.'}</Alert>
  let content: ReactNode
  if (seasons === null) {
    content = <Alert variant="error" role="alert">Seasons could not be loaded. Try refreshing the page.</Alert>
  } else if (seasons === undefined) {
    content = <p className="text-body" role="status">Loading seasons…</p>
  } else if (!season) {
    content = <p className="text-body">No completed seasons are listed yet.</p>
  } else if (age === undefined) {
    content = (
      <>
        {medalTeams === null && medalError}
        <TeamAgeGroupLinks
          href={groupAge => isGroupDisabled(groupAge) ? undefined : hallOfFamePath(groupAge)}
          description={groupAge => {
            const count = medalCount(groupAge)
            if (count === undefined) return 'View medal winners'
            return `${count} medal-winning ${count === 1 ? 'team' : 'teams'}`
          }}
        />
      </>
    )
  } else if (medalTeams === null) {
    content = medalError
  } else if (!ageGroupTeams) {
    content = <p className="text-body" role="status">Loading medal winners…</p>
  } else if (!ageGroupTeams.length) {
    content = <p className="text-body">No medals are recorded for the Under {age}s this season.</p>
  } else {
    const visibleTeams = ageGroupTeams.filter(team => division === 'All' || team.division === division)
    content = (
      <div className="hall-of-fame__cards">
        <p role="status" className="sr-only">{`${visibleTeams.length} ${visibleTeams.length === 1 ? 'team' : 'teams'} shown.`}</p>
        {visibleTeams.map(team => <TeamCard key={team.id} age={age} team={team} medal={team.outcome} headingLevel="h3" />)}
      </div>
    )
  }

  if (age !== undefined) {
    return (
      <div className="team-group-page" data-theme="dark">
        {season && <TeamGroupNavigation age={age} season={season} groupPath={hallOfFamePath} isGroupDisabled={isGroupDisabled} />}
        {seasons === undefined && <div className="team-group-navigation team-group-navigation--loading" aria-hidden="true" />}
        <TeamGroupLayout
          age={age}
          season={season}
          groupPath={hallOfFamePath}
          isGroupDisabled={isGroupDisabled}
          backLink={{ href: hallOfFamePath(), label: sitePages.hallOfFame.label }}
          accessibleTitle={`Under ${age}s Hall of Fame`}
          sectionTitle={season?.label ?? sitePages.hallOfFame.title}
          hallOfFame
          divisionFilters={selectedSeason && showDivisionFilters && (
            <TeamDivisionFilters divisions={availableDivisions} division={division}
              onChange={division => setDivisionSelection({ age, season: selectedSeason, division })} />
          )}
        >
          {content}
        </TeamGroupLayout>
      </div>
    )
  }

  return (
    <TeamsDirectoryLayout
      title={sitePages.hallOfFame.title}
      sectionTitle={season?.label}
      mobileTitleLines={['Hall of', 'Fame']}
      theme="dark"
    >
      {content}
    </TeamsDirectoryLayout>
  )
}
