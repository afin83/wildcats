import { useState } from 'react'
import { DateOfBirthInput } from '../packages/design-system/form-controls'
import { playerBallSize, playerSeasonGroup } from './player-info'
import { playerSeasonTimeline, type PlayerSeason } from './season-schedule'
import { newPlayerPages } from './site-pages'
import { TeamsDirectoryLayout } from './teams-landing-page'
import './season-timeline.css'
import './age-groups-page.css'

function AgeGroupTimeline({ birthDate, seasons, today }: { birthDate: string; seasons: PlayerSeason[]; today: string }) {
  const results = seasons.map(season => ({ season, ...playerSeasonGroup(birthDate, season) }))

  return (
    <>
      <ol className="season-timeline age-groups__timeline" aria-label="Age groups by season" role="list">
        {results.map(({ season, group, message }, index) => {
          if (season.end < today) return null

          const previousGroup = results[index - 1]?.group
          const ageGroupChanged = group && previousGroup && group.age !== previousGroup.age
          const ballSize = group && playerBallSize(group.age)

          return (
            <li key={season.title} className="season-timeline__stage" data-highlighted={ageGroupChanged || undefined}>
              <div className="season-timeline__stage-copy">
                {ageGroupChanged && <p className="age-groups__change text-ds-small font-bold">Moves from U{previousGroup.age} to U{group.age}</p>}
                <h3 className="text-ds-club-intro font-bold">{season.title}</h3>
                {group ? (
                  <dl className="age-groups__details">
                    <div>
                      <dt className="text-small">Age group</dt>
                      <dd className="text-ds-body font-bold">Under {group.age}</dd>
                    </div>
                    <div>
                      <dt className="text-small">Ball size</dt>
                      <dd className="text-ds-body font-bold">{ballSize === '6 / 7' ? '6 (girls) / 7 (boys)' : ballSize ?? 'Check with the club'}</dd>
                    </div>
                    <div>
                      <dt className="text-small">Usual game day</dt>
                      <dd className="text-ds-body font-bold">{group.gameDay}</dd>
                    </div>
                  </dl>
                ) : (
                  <p className="text-body">{message}</p>
                )}
              </div>
            </li>
          )
        })}
      </ol>
      <p className="text-small">Future seasons use the current age-group rules and usual game days. Check BasketballConnect for your team’s fixtures.</p>
    </>
  )
}

export function AgeGroupsPage() {
  const schedule = playerSeasonTimeline()
  const [birthDate, setBirthDate] = useState('')

  return (
    <TeamsDirectoryLayout
      title={newPlayerPages.ageGroups.title}
      sectionTitle="Find your age group"
      tools={
        <>
          <p className="text-body sm:text-lead">In RedCity Roar’s Basketball Queensland–sanctioned junior competition, players must be under the age group’s limit on 31 December of the year the season finishes. Summer and winter seasons that finish in the same year use the same cutoff.</p>
          <div className="age-groups__input">
            <DateOfBirthInput
              label="Player’s date of birth"
              name="birthDate"
              autoComplete="off"
              max={schedule.today}
              onChange={event => {
                const input = event.currentTarget
                setBirthDate(input.validity.valid ? input.value : '')
              }}
            />
          </div>
        </>
      }
    >
      <p className="sr-only" role="status">{birthDate ? 'Age groups shown for current and upcoming seasons.' : ''}</p>
      {birthDate && <AgeGroupTimeline birthDate={birthDate} seasons={schedule.seasons} today={schedule.today} />}
    </TeamsDirectoryLayout>
  )
}
