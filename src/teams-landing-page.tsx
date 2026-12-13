import { useEffect, useState, type ReactNode } from 'react'
import { AngledHeading } from '../packages/design-system/angled-heading'
import { NativeSelect } from '../packages/design-system/form-controls'
import directoryArrow from './assets/team-groups/directory-arrow.svg'
import { PlayerSearch } from './player-search'
import { getTeamSeasons } from './team-data'
import { teamGroupPath, teamGroups, type TeamSeason } from './team-groups'
import './teams-landing-page.css'

export function WildcatsBanner({ title, mobileTitleLines, className, appearance }: {
  title: string
  mobileTitleLines?: readonly [string, string]
  className?: string
  appearance?: 'light' | 'dark'
}) {
  return (
    <AngledHeading
      className={className ? `teams-landing__banner ${className}` : 'teams-landing__banner'}
      trackClassName={[
        'text-ds-angled-banner',
        'min-[68rem]:text-ds-angled-banner-wide',
        mobileTitleLines && 'max-[40rem]:text-ds-angled-banner-stacked',
      ].filter(Boolean).join(' ')}
      title={title}
      mobileTitleLines={mobileTitleLines}
      appearance={appearance}
    />
  )
}

export function TeamsDirectoryLayout({ title, sectionTitle, reserveSeasonTitle, mobileTitleLines, theme = 'light', tools, children }: {
  title: string
  sectionTitle?: string
  reserveSeasonTitle?: boolean
  mobileTitleLines?: readonly [string, string]
  theme?: 'light' | 'dark'
  tools: ReactNode
  children: ReactNode
}) {
  return (
    <div className="teams-landing" data-theme={theme}>
      <WildcatsBanner title={title} mobileTitleLines={mobileTitleLines} appearance={theme} />
      <section className="teams-landing__directory" aria-labelledby={sectionTitle ? 'teams-landing-season' : undefined} aria-label={sectionTitle ? undefined : `${title} directory`}>
        <div className="teams-landing__tools">
          {(sectionTitle || reserveSeasonTitle) && (
            <div className={[
              'font-club-display text-ds-club-section font-bold uppercase min-[68rem]:text-ds-club-section-wide',
              reserveSeasonTitle && 'min-h-[1lh] max-[30rem]:min-h-[2lh]',
            ].filter(Boolean).join(' ')}>
              {sectionTitle && <h2 id="teams-landing-season">{sectionTitle}</h2>}
            </div>
          )}
          {tools}
        </div>
        {children}
      </section>
    </div>
  )
}

export function TeamDirectoryControls({ seasons, selectedSeason, onSeasonChange, hallOfFame, loadingSeason }: {
  seasons?: readonly TeamSeason[] | null
  selectedSeason?: string
  onSeasonChange: (season: string) => void
  hallOfFame?: boolean
  loadingSeason?: boolean
}) {
  return (
    <PlayerSearch hallOfFame={hallOfFame} seasonControl={loadingSeason || seasons?.length ? (
      <NativeSelect label={null} aria-label="Season" className="teams-player-search__season" value={selectedSeason ?? ''} disabled={loadingSeason} onChange={event => onSeasonChange(event.currentTarget.value)}>
        {loadingSeason && <option value="">Loading seasons…</option>}
        {seasons?.map(season => <option key={season.id} value={season.id}>{season.label}</option>)}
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
              <a className="teams-landing__group club-card-link" href={destination} role={destination ? undefined : 'link'} aria-disabled={destination ? undefined : true}>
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
  const [seasons, setSeasons] = useState<TeamSeason[] | null>()
  const loadingSeason = seasons === undefined
  const season = seasons?.find(item => item.id === seasonId) ?? seasons?.find(item => item.isCurrent) ?? seasons?.[0]

  useEffect(() => {
    const controller = new AbortController()

    getTeamSeasons(controller.signal).then(
      items => {
        if (!controller.signal.aborted) setSeasons(items)
      },
      () => { if (!controller.signal.aborted) setSeasons(null) },
    )

    return () => controller.abort()
  }, [])

  return (
    <TeamsDirectoryLayout
      title="Our Teams"
      sectionTitle={loadingSeason ? undefined : season?.label ?? 'Current season'}
      reserveSeasonTitle
      tools={<TeamDirectoryControls seasons={seasons} selectedSeason={season?.id} onSeasonChange={onSeasonChange} loadingSeason={loadingSeason} />}
    >
      <TeamAgeGroupLinks
        href={age => teamGroupPath(age, season?.id)}
        description={age => age === 10 ? 'Mixed (boys and girls) teams' : 'Boys and Girls teams'}
      />
    </TeamsDirectoryLayout>
  )
}
