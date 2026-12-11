import { useEffect, useState } from 'react'
import { DateOfBirthInput } from '../packages/design-system/form-controls'
import calendarDivider from './assets/age-groups/calendar-divider.svg'
import changeDivider from './assets/age-groups/change-divider.svg'
import { competitionAgeGroup } from './competition-age'
import { NumericBirthDateInput, playerBallSize, playerSeasonGroup } from './player-info'
import { playerInfoSeasons, upcomingPlayerSeasons, type PlayerSeason } from './season-schedule'
import { sitePages } from './site-pages'
import { teamGroups } from './team-groups'
import './age-groups-page.css'

const numericBirthDateQuery = '(width < 40rem), (pointer: coarse)'

function ageGroupSeasons(birthDate: string, current: PlayerSeason) {
  const currentGroup = competitionAgeGroup(birthDate, current.competitionYear)?.group
  if (!currentGroup) return []

  const currentIndex = teamGroups.indexOf(currentGroup)
  const lastGroup = teamGroups[currentIndex + 2] ?? teamGroups[teamGroups.length - 1]
  const birthYear = Number(birthDate.slice(0, 4))
  const results = []

  for (const season of upcomingPlayerSeasons(current)) {
    if (season.competitionYear - birthYear >= lastGroup.age) break

    const { group } = playerSeasonGroup(birthDate, season)
    if (group) {
      results.push({
        season, group, ball: playerBallSize(group.age),
        accent: (teamGroups.indexOf(group) - currentIndex) % 2 === 0,
      })
    }
  }

  return results
}

function seasonName(season: PlayerSeason, includeSeason = false) {
  const year = season.competitionYear
  const name = season.id === 'summer' ? 'Summer' : 'Winter'
  const years = season.id === 'summer' ? `${year - 1}/${String(year).slice(-2)}` : year
  return `${name}${includeSeason ? ' Season' : ''} ${years}`
}

function ballLabel(ball: string | undefined) {
  if (ball === '6 / 7') return 'Size 6 (girls) / 7 (boys)'
  return ball ? `Size ${ball}` : 'Check with the club'
}

function AgeGroupCalendar({ results, today }: { results: ReturnType<typeof ageGroupSeasons>; today: string }) {
  const tracks: string[] = []
  const years: { year: number; row: number }[] = []
  const firstSeason = results[0].season
  years.push({ year: Number(firstSeason.opening.slice(0, 4)), row: 1 })

  const cards = results.map(({ season, group, ball, accent }, index) => {
    const previous = results[index - 1]
    const movesUp = previous && previous.group !== group
    const ballChanges = movesUp && ball && previous.ball !== ball
    const summer = season.id === 'summer'
    const year = season.competitionYear
    const breakRow = tracks.length + 1
    if (previous) tracks.push('auto')
    const changeRow = tracks.length + 1
    if (movesUp) tracks.push('auto')
    const cardRow = tracks.length + 1
    tracks.push(summer ? 'var(--summer-half)' : 'auto')
    // Each summer card spans January 1, where the next sticky year starts.
    if (summer) {
      years.push({ year, row: cardRow + 1 })
      tracks.push('var(--summer-half)')
    }

    const isCurrent = today >= season.opening && today <= season.end

    return (
      <li key={season.title} className="age-groups__season" data-accent={accent || undefined} role="listitem">
        {previous && (
          <div className="age-groups__break text-caption" style={{ gridRow: breakRow }}>
            {summer ? `September school holidays ${year - 1}` : `Easter school holidays ${year}`}
          </div>
        )}
        {movesUp && (
          <p className="age-groups__change text-ds-caption font-bold" style={{ gridRow: changeRow }}>
            <span>Moves to U{group.age}s</span>
            {ballChanges && (
              <>
                <img src={changeDivider} width="4" height="4" alt="" />
                <span>Ball change: {ballLabel(ball)}</span>
              </>
            )}
          </p>
        )}
        <div className="age-groups__card" data-change={movesUp || undefined} style={{ gridRow: `${cardRow} / span ${summer ? 2 : 1}` }}>
          <div className="grid gap-0.5">
            {isCurrent && <p className="age-groups__current text-ds-caption font-bold">Current season</p>}
            <h3 className="text-body">{seasonName(season, true)} <strong>Under {group.age}s</strong></h3>
          </div>
          <div className="text-caption">
            <p>Ball: {ballLabel(ball)}</p>
            <p>Game days: {group.gameDay}</p>
          </div>
        </div>
      </li>
    )
  })

  return (
    <div className="age-groups__calendar" style={{ gridTemplateRows: tracks.join(' ') }}>
      {years.map(({ year, row }, index) => (
        <div key={year} className="age-groups__year-track" aria-hidden="true" style={{ gridRow: `${row} / ${years[index + 1]?.row ?? tracks.length + 1}` }}>
          <span className="age-groups__year text-caption">{year}</span>
        </div>
      ))}
      <ol className="age-groups__seasons" aria-label="Age groups by season" role="list">{cards}</ol>
    </div>
  )
}

export function AgeGroupsPage() {
  const { today, current } = playerInfoSeasons()
  const [birthDate, setBirthDate] = useState('')
  const [useNumericInput, setUseNumericInput] = useState(() => window.matchMedia(numericBirthDateQuery).matches)
  const eligibility = birthDate ? playerSeasonGroup(birthDate, current) : undefined
  const results = birthDate ? ageGroupSeasons(birthDate, current) : []
  const firstChange = results.find(({ group }) => group !== eligibility?.group)

  useEffect(() => {
    const media = window.matchMedia(numericBirthDateQuery)
    const update = () => setUseNumericInput(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  return (
    <section className="age-groups" aria-labelledby="age-groups-heading">
      <div className="age-groups__intro">
        <h2 id="age-groups-heading" className="font-club-display text-ds-barlow-h3 font-bold uppercase">Find your age group</h2>
        <p className="text-body sm:text-lead">Enter your child’s date of birth to see which age group they can play in. Basketball Queensland’s rules use their age on 31 December of the year the season ends.</p>
        {useNumericInput ? (
          <NumericBirthDateInput today={today} initialDate={birthDate} onDateChange={setBirthDate} />
        ) : (
          <DateOfBirthInput
            label="Player’s date of birth"
            name="birthDate"
            autoComplete="off"
            defaultValue={birthDate}
            max={today}
            onChange={event => {
              const input = event.currentTarget
              setBirthDate(input.validity.valid ? input.value : '')
            }}
          />
        )}
        <div className="age-groups__summary text-body" aria-live="polite" aria-atomic="true">
          {eligibility?.group ? (
            <>
              <p>Current age group: <strong>Under {eligibility.group.age}s</strong></p>
              <p>Current ball: <strong>{ballLabel(playerBallSize(eligibility.group.age))}</strong></p>
              {firstChange && <p>Changes age group: {seasonName(firstChange.season)} to Under {firstChange.group.age}s</p>}
            </>
          ) : eligibility && (
            <>
              <p>{eligibility.message}</p>
              {firstChange && <p>First eligible season: {seasonName(firstChange.season)} in Under {firstChange.group.age}s</p>}
            </>
          )}
        </div>
        {birthDate && (
          <p className="text-caption">
            If you’re new to the game and you’re worried the age group might not be right for your child, please let us know when you register, or <a href={sitePages.contact.path}>contact us</a> to see how we might be able to help.
          </p>
        )}
      </div>
      {results.length > 0 && (
        <div className="age-groups__results">
          <div className="age-groups__divider" aria-hidden="true">
            <img src={calendarDivider} width="741" height="1" alt="" />
          </div>
          <AgeGroupCalendar results={results} today={today} />
        </div>
      )}
    </section>
  )
}
