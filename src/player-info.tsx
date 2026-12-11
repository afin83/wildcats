import { useState, type ReactNode } from 'react'
import { TextInput } from '../packages/design-system/form-controls'
import { competitionAgeGroup } from './competition-age'
import { playerInfoSeasons, type PlayerSeason } from './season-schedule'
import './player-info.css'

const dateFormat = /^(\d{1,2})\s*[/.-]\s*(\d{1,2})\s*[/.-]\s*(\d{4})$|^(\d{2})(\d{2})(\d{4})$/

function readBirthDate(value: string, today: string) {
  const match = value.trim().match(dateFormat)
  if (!match) return { error: 'Enter a date of birth in DD / MM / YYYY format.' }

  const day = (match[1] ?? match[4]).padStart(2, '0')
  const month = (match[2] ?? match[5]).padStart(2, '0')
  const year = match[3] ?? match[6]
  const iso = `${year}-${month}-${day}`
  const parsed = new Date(iso)
  if (year === '0000' || Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== iso) {
    return { error: 'Enter a valid date of birth.' }
  }
  if (iso > today) return { error: 'Enter a date of birth that is today or earlier.' }
  return { iso, display: `${day} / ${month} / ${year}` }
}

export function playerSeasonGroup(birthDate: string, season: PlayerSeason) {
  const { group } = competitionAgeGroup(birthDate, season.competitionYear) ?? {}
  const fifthBirthday = `${Number(birthDate.slice(0, 4)) + 5}${birthDate.slice(4)}`
  if (fifthBirthday > season.end) {
    return { message: 'Players must turn five by the end of the season.' }
  }
  return group ? { group } : { message: 'This player is above the Wildcats junior age range.' }
}

export function playerBallSize(ageGroup: number) {
  if (ageGroup <= 12) return '5'
  if (ageGroup === 14) return '6'
  if (ageGroup <= 18) return '6 / 7'
  return undefined
}

function PlayerStat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="player-info__stat">
      <dt className="text-small">{label}</dt>
      <dd className="player-info__value font-club-display font-bold">{children}</dd>
    </div>
  )
}

function SeasonResult({ heading, season, birthDate }: {
  heading: string
  season: PlayerSeason
  birthDate: string
}) {
  const { group, message } = playerSeasonGroup(birthDate, season)
  const ballSize = group && playerBallSize(group.age)

  return (
    <section className="grid gap-4">
      <h3 className="text-ds-small font-bold">{heading}: {season.title}</h3>
      {group ? (
        <dl className="player-info__stats">
          <PlayerStat label="Age group">U{group.age}</PlayerStat>
          <PlayerStat label="Ball size">
            {ballSize === '6 / 7' ? (
              <>6 / 7<span className="player-info__detail text-caption">Girls / Boys</span></>
            ) : ballSize ?? <span className="text-ds-small font-ui font-semibold">Check with the club</span>}
          </PlayerStat>
          <PlayerStat label={group.gameDay.endsWith('nights') ? 'Game night' : 'Game day'}>
            <span aria-hidden="true">{group.gameDay.slice(0, 3).toUpperCase()}</span>
            <span className="sr-only">{group.gameDay}</span>
          </PlayerStat>
        </dl>
      ) : (
        <p className="text-small">{message}</p>
      )}
    </section>
  )
}

export function NumericBirthDateInput({ today, initialDate = '', onDateChange }: {
  today: string
  initialDate?: string
  onDateChange: (date: string) => void
}) {
  const [value, setValue] = useState(() => initialDate.split('-').reverse().join(' / '))
  const [showError, setShowError] = useState(false)
  const birth = readBirthDate(value, today)

  function confirmDate() {
    if (birth.display) setValue(birth.display)
    setShowError(true)
  }

  return (
    <TextInput
      label="Player’s date of birth"
      name="birthDate"
      placeholder="DD / MM / YYYY"
      inputMode="numeric"
      autoComplete="off"
      value={value}
      error={showError && value.trim() ? birth.error : undefined}
      onChange={event => {
        const nextValue = event.currentTarget.value
        setValue(nextValue)
        setShowError(false)
        onDateChange(readBirthDate(nextValue, today).iso ?? '')
      }}
      onBlur={confirmDate}
      onKeyDown={event => {
        if (event.key === 'Enter') confirmDate()
      }}
    />
  )
}

export function PlayerInfo() {
  const [birthDate, setBirthDate] = useState('')
  const { today, current, next } = playerInfoSeasons()

  return (
    <div className="player-info">
      <NumericBirthDateInput today={today} onDateChange={setBirthDate} />
      <div className="player-info__results" aria-live="polite" aria-atomic="true">
        {birthDate && (
          <>
            <SeasonResult heading="Current season" season={current} birthDate={birthDate} />
            <SeasonResult heading="Next season" season={next} birthDate={birthDate} />
          </>
        )}
      </div>
    </div>
  )
}
