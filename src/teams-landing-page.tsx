import { useEffect, useState, type ReactNode } from 'react'
import { AngledHeading } from '../packages/design-system/angled-heading'
import { NativeSelect } from '../packages/design-system/form-controls'
import directoryArrow from './assets/team-groups/directory-arrow.svg'
import { PlayerSearch } from './player-search'
import { getTeamSeasons } from './team-data'
import { teamGroupPath, teamGroups, type TeamSeason } from './team-groups'
import './teams-landing-page.css'

export function TeamsDirectoryLayout({ title, sectionTitle, mobileTitleLines, theme = 'light', tools, children }: {
  title: string
  sectionTitle?: string
  mobileTitleLines?: readonly [string, string]
  theme?: 'light' | 'dark'
  tools: ReactNode
  children: ReactNode
}) {
  return (
    <div className="teams-landing" data-theme={theme}>
      <AngledHeading
        className="teams-landing__banner"
        trackClassName={[
          'text-ds-angled-banner',
          'min-[68rem]:text-ds-angled-banner-wide',
          mobileTitleLines && 'max-[40rem]:text-ds-angled-banner-stacked',
        ].filter(Boolean).join(' ')}
        title={title}
        mobileTitleLines={mobileTitleLines}
        backgroundWords={['Wildcats', 'Wildcats']}
      />
      <section className="teams-landing__directory" aria-labelledby={sectionTitle ? 'teams-landing-season' : undefined} aria-label={sectionTitle ? undefined : `${title} directory`}>
        <div className="teams-landing__tools">
          {sectionTitle && <h2 id="teams-landing-season" className="font-club-display text-ds-club-section font-bold uppercase min-[68rem]:text-ds-club-section-wide">{sectionTitle}</h2>}
          {tools}
        </div>
        {children}
      </section>
    </div>
  )
}

export function TeamDirectoryControls({ seasons, selectedSeason, onSeasonChange, hallOfFame }: {
  seasons?: readonly TeamSeason[] | null
  selectedSeason?: string
  onSeasonChange: (season: string) => void
  hallOfFame?: boolean
}) {
  return (
    <PlayerSearch hallOfFame={hallOfFame} seasonControl={seasons?.length ? (
      <NativeSelect label={null} aria-label="Season" className="teams-player-search__season" value={selectedSeason} onChange={event => onSeasonChange(event.currentTarget.value)}>
        {seasons.map(season => <option key={season.id} value={season.id}>{season.label}</option>)}
      </NativeSelect>
    ) : undefined} />
  )
}

export function TeamAgeGroupLinks({ href, description }: {
  href: (age: number) => string | undefined
  description: (age: number) => string
}) {
  return (
    <nav aria-label="Team age groups">
      <ul className="teams-landing__groups">
        {teamGroups.map(({ age }) => {
          const destination = href(age)
          return (
            <li key={age}>
              <a className="teams-landing__group" href={destination} role={destination ? undefined : 'link'} aria-disabled={destination ? undefined : true}>
                <span className="teams-landing__group-copy">
                  <span className="font-club-display text-ds-club-section min-[68rem]:text-ds-club-heading">
                    <span className="font-thin uppercase">Under</span>{' '}<strong>{age}s</strong>
                  </span>
                  <span className="text-small min-[68rem]:text-body">{description(age)}</span>
                </span>
                {destination && (
                  <span className="teams-landing__arrow" aria-hidden="true">
                    <img src={directoryArrow} width="32" height="32" alt="" />
                  </span>
                )}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export function TeamsLandingPage({ seasonId, onSeasonChange }: {
  seasonId: string | null
  onSeasonChange: (season: string) => void
}) {
  const [seasons, setSeasons] = useState<TeamSeason[]>()
  const season = seasons?.find(item => item.id === seasonId) ?? seasons?.find(item => item.isCurrent) ?? seasons?.[0]

  useEffect(() => {
    const controller = new AbortController()

    getTeamSeasons(controller.signal).then(
      items => {
        if (!controller.signal.aborted) setSeasons(items)
      },
      () => { /* The age-group links can still open their own season view. */ },
    )

    return () => controller.abort()
  }, [])

  return (
    <TeamsDirectoryLayout
      title="Our Teams"
      sectionTitle={season?.label ?? 'Current season'}
      tools={<TeamDirectoryControls seasons={seasons} selectedSeason={season?.id} onSeasonChange={onSeasonChange} />}
    >
      <TeamAgeGroupLinks
        href={age => teamGroupPath(age, season?.id)}
        description={age => age === 10 ? 'Mixed (boys and girls) teams' : 'Boys and Girls teams'}
      />
    </TeamsDirectoryLayout>
  )
}
