import { useEffect, useState } from 'react'
import { AngledHeading } from '../packages/design-system/angled-heading'
import directoryArrow from './assets/team-groups/directory-arrow.svg'
import { PlayerSearch } from './player-search'
import { getTeamSeasons } from './team-data'
import { teamGroupPath, teamGroups, type TeamSeason } from './team-groups'
import './teams-landing-page.css'

export function TeamsLandingPage() {
  const [season, setSeason] = useState<TeamSeason>()

  useEffect(() => {
    const controller = new AbortController()

    getTeamSeasons(controller.signal).then(
      seasons => {
        if (!controller.signal.aborted) setSeason(seasons.find(item => item.isCurrent) ?? seasons[0])
      },
      () => { /* The age-group links can still open their own season view. */ },
    )

    return () => controller.abort()
  }, [])

  return (
    <div className="teams-landing" data-theme="light">
      <AngledHeading
        className="teams-landing__banner"
        trackClassName="text-ds-angled-banner min-[68rem]:text-ds-angled-banner-wide"
        title="Our Teams"
        backgroundWords={['Wildcats', 'Wildcats']}
      />
      <section className="teams-landing__directory" aria-labelledby="teams-landing-season">
        <div className="teams-landing__tools">
          <h2 id="teams-landing-season" className="font-club-display text-ds-club-section font-bold uppercase min-[68rem]:text-ds-club-section-wide">
            {season?.label ?? 'Current season'}
          </h2>
          <PlayerSearch />
        </div>
        <nav aria-label="Team age groups">
          <ul className="teams-landing__groups">
            {teamGroups.map(({ age }) => (
              <li key={age}>
                <a className="teams-landing__group" href={teamGroupPath(age, season?.id)}>
                  <span className="teams-landing__group-copy">
                    <span className="font-club-display text-ds-club-section min-[68rem]:text-ds-club-heading">
                      <span className="font-thin uppercase">Under</span>{' '}<strong>{age}s</strong>
                    </span>
                    <span className="text-small min-[68rem]:text-body">
                      {age === 10 ? 'Mixed (boys and girls) teams' : 'Boys and Girls teams'}
                    </span>
                  </span>
                  <span className="teams-landing__arrow" aria-hidden="true">
                    <img src={directoryArrow} width="32" height="32" alt="" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </section>
    </div>
  )
}
