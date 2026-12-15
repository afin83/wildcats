import type { ReactNode } from 'react'
import { AngledHeading } from '../packages/design-system/angled-heading'
import { Button, BackLink } from '../packages/design-system/button'
import { ageGroupPages } from './age-group-guides'
import ageGroupIcon from './assets/new-players/nav-age-groups.svg'
import { GuideCardLink } from './guide-card-link'
import { PlayerSearch } from './player-search'
import { TeamGroupSidebar } from './team-group-navigation'
import type { DivisionFilter, TeamDivision, TeamSeason } from './team-groups'
import './team-group-page.css'

export function TeamDivisionFilters({ divisions, division, onChange }: {
  divisions: readonly TeamDivision[]
  division: DivisionFilter
  onChange: (division: DivisionFilter) => void
}) {
  const filters = ['All', ...divisions] as const

  return (
    <div className="team-directory__filters" role="group" aria-label="Filter by division">
      {filters.map(filter => (
        <Button key={filter} size="sm" variant={filter === division ? 'filled' : 'text'}
          className="text-ds-action!" aria-pressed={filter === division} onClick={() => onChange(filter)}>
          {filter}
        </Button>
      ))}
    </div>
  )
}

type TeamGroupLayoutProps = {
  age: number
  season?: TeamSeason
  groupPath?: (age: number, season: string) => string
  isGroupDisabled?: (age: number) => boolean
  backLink: { href: string; label: string }
  accessibleTitle?: string
  sectionTitle?: string
  hallOfFame?: boolean
  divisionFilters?: ReactNode
  children: ReactNode
}

export function TeamGroupLayout({
  age, season, groupPath, isGroupDisabled, backLink, accessibleTitle = `Under ${age}s Teams`, sectionTitle = season?.label ?? 'Teams', hallOfFame, divisionFilters, children,
}: TeamGroupLayoutProps) {
  const guide = !hallOfFame && ageGroupPages.find(page => page.age === age)

  return (
    <div className="team-group-layout">
      <div className="team-group-main">
        <BackLink className="team-group-back-link" href={backLink.href}>
          {backLink.label}
        </BackLink>
        <AngledHeading
          className="team-group-pattern"
          title={`U${age}s`}
          accessibleTitle={accessibleTitle}
          backgroundWords={[hallOfFame ? 'Hall of Fame' : 'Wildcats', 'Teams']}
          appearance={hallOfFame ? 'dark' : 'light'}
          trackClassName="text-ds-angled-heading"
        />
        <section className="team-group-rosters" aria-labelledby="team-group-season-title">
          {guide && (
            <GuideCardLink href={guide.path} icon={ageGroupIcon} title={`New to ${guide.label}?`}
              description="See what to expect at training and on game day." />
          )}
          <h2 id="team-group-season-title" className="text-section min-[68rem]:text-ds-section-wide">{sectionTitle}</h2>
          <div className="team-group-rosters__controls">
            {divisionFilters}
            <PlayerSearch hallOfFame={hallOfFame} triggerLabel="Search for players" />
          </div>
          {children}
        </section>
      </div>
      {season && <TeamGroupSidebar age={age} season={season} groupPath={groupPath} isGroupDisabled={isGroupDisabled} />}
    </div>
  )
}
