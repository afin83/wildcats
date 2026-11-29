import { useState } from 'react'
import { AngledHeading } from '../packages/design-system/angled-heading'
import { Button, ButtonLink } from '../packages/design-system/button'
import searchIcon from './assets/team-groups/search.svg'
import { ClubSignup } from './club-signup'
import { TeamCard } from './team-card'
import { TeamGroupNavigation, TeamGroupSidebar } from './team-group-navigation'
import { teamGroupPath, teamGroups, type TeamDivision, type TeamGroup, type TeamSeason } from './team-groups'
import './team-group-page.css'

type TeamGroupPageProps = {
  group: TeamGroup
  season: TeamSeason
}

const divisions: readonly TeamDivision[] = ['Boys', 'Girls', 'Mixed']

function normalisePlayerName(name: string) {
  return name.normalize('NFD').replace(/[\p{M}'’‘]/gu, '').toLowerCase()
}

function TeamDirectory({ group, season }: TeamGroupPageProps) {
  const [division, setDivision] = useState<TeamDivision | 'All'>('All')
  const [search, setSearch] = useState('')
  const query = normalisePlayerName(search.trim())
  const teams = group.teamsBySeason?.[season.id] ?? []
  const filters = ['All', ...divisions.filter(item => teams.some(team => team.division === item))] as const
  const visibleTeams = teams.flatMap(team => {
    if (division !== 'All' && division !== team.division) return []
    const matchingPlayers = query ? team.players.filter(player => normalisePlayerName(player).includes(query)) : undefined
    return matchingPlayers?.length === 0 ? [] : [{ team, matchingPlayers }]
  })

  if (!teams.length) return <p className="text-body">No teams are listed for Under {group.age}s this season yet.</p>

  return (
    <div className="team-directory">
      <div className="team-directory__controls">
        <div className="team-directory__filters" role="group" aria-label="Filter by division">
          {filters.map(filter => (
            <Button key={filter} size="sm" variant={filter === division ? 'filled' : 'text'}
              className="text-ds-club-action!" aria-pressed={filter === division} onClick={() => setDivision(filter)}>
              {filter}
            </Button>
          ))}
        </div>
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
        <TeamCard key={team.id} age={group.age} team={team} matchingPlayers={matchingPlayers} headingLevel="h3" />
      ))}
    </div>
  )
}

export function TeamGroupPage({ group, season }: TeamGroupPageProps) {
  return (
    <div className="team-group-page" data-theme="light">
      <TeamGroupNavigation age={group.age} season={season} />
      <div className="team-group-layout">
        <div className="team-group-main">
          <AngledHeading className="team-group-pattern" title={`U${group.age}s`} accessibleTitle={`Under ${group.age}s Teams`} backgroundWords={['Wildcats', 'Teams']} />
          <section className="team-group-rosters" aria-labelledby="team-group-season-title">
            <h2 id="team-group-season-title" className="team-group-section-title text-ds-club-section min-[68rem]:text-ds-club-section-wide">{season.label}</h2>
            <TeamDirectory key={`${group.age}-${season.id}`} group={group} season={season} />
          </section>
        </div>
        <TeamGroupSidebar age={group.age} season={season} />
      </div>
      <ClubSignup teamGroup />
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
