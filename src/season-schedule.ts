export type DateRange = readonly [start: string, end: string]

export const seasons = [
  {
    id: 'summer',
    label: 'Summer',
    title: 'Summer 2026–27',
    competitionYear: 2027,
    tryouts: ['2026-09-14', '2026-09-18'],
    schoolHolidays: ['2026-09-19', '2026-10-05'],
    openingWeek: '2026-10-06',
    midSeasonHolidays: ['2026-12-12', '2027-01-26'],
    restartWeek: '2027-02-01',
    finalsWeek: '2027-03-08',
  },
  {
    id: 'winter',
    label: 'Winter',
    title: 'Winter 2027',
    competitionYear: 2027,
    tryouts: ['2027-03-22', '2027-03-25'],
    schoolHolidays: ['2027-03-26', '2027-04-11'],
    openingWeek: '2027-04-12',
    midSeasonHolidays: ['2027-06-26', '2027-07-11'],
    restartWeek: '2027-07-12',
    finalsWeek: '2027-08-30',
  },
] as const

export type Season = (typeof seasons)[number]

const brisbaneDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Australia/Brisbane', year: 'numeric', month: '2-digit', day: '2-digit',
})

export function playerInfoSeasons(now = new Date()) {
  const parts = brisbaneDate.formatToParts(now)
  const year = Number(parts.find(part => part.type === 'year')?.value)
  const month = parts.find(part => part.type === 'month')?.value
  const day = parts.find(part => part.type === 'day')?.value
  const today = `${year}-${month}-${day}`

  function seasonFor(id: Season['id'], competitionYear: number) {
    const scheduled = seasons.find(season => season.id === id && season.competitionYear === competitionYear)
    const summer = id === 'summer'
    const startYear = summer ? competitionYear - 1 : competitionYear
    return {
      competitionYear,
      title: scheduled?.title ?? (summer ? `Summer ${startYear}–${String(competitionYear).slice(-2)}` : `Winter ${competitionYear}`),
      opening: scheduled?.openingWeek ?? `${startYear}-${summer ? '10' : '04'}-01`,
      end: scheduled ? weeklyDates(scheduled.finalsWeek, 2)[1][1] : `${competitionYear}-${summer ? '03-31' : '09-30'}`,
    }
  }

  const summer = seasonFor('summer', year + 1)
  const winter = seasonFor('winter', year)
  if (today >= summer.opening) return { today, current: summer, next: seasonFor('winter', year + 1) }
  if (today >= winter.opening) return { today, current: winter, next: summer }
  return { today, current: seasonFor('summer', year), next: winter }
}

export type TimelineRound = {
  label: string
  dates: DateRange
  info?: 'medals'
}

export type TimelineStage = {
  title: string
  dates: DateRange
  info?: 'tryouts' | 'grading' | 'regularSeason' | 'restart' | 'finals'
  rounds?: TimelineRound[]
}

function weeklyDates(firstDay: string, count: number): DateRange[] {
  let start = new Date(firstDay)
  return Array.from({ length: count }, () => {
    const end = new Date(start)
    end.setUTCDate(start.getUTCDate() + (7 - start.getUTCDay()) % 7)

    const dates = [start.toISOString().slice(0, 10), end.toISOString().slice(0, 10)] as const
    start = end
    start.setUTCDate(start.getUTCDate() + 1)
    return dates
  })
}

function roundStage(title: string, info: TimelineStage['info'], weeks: DateRange[], label = 'Round') {
  const rounds: TimelineRound[] = weeks.map((dates, index) => ({ label: `${label} ${index + 1}`, dates }))
  return { title, info, dates: [weeks[0][0], weeks[weeks.length - 1][1]] as const, rounds }
}

export function getTimeline(season: Season): TimelineStage[] {
  const opening = weeklyDates(season.openingWeek, 9)
  const finals = roundStage('Finals', 'finals', weeklyDates(season.finalsWeek, 2))
  finals.rounds[1].info = 'medals'

  return [
    { title: 'Tryouts', dates: season.tryouts, info: 'tryouts' },
    { title: 'School holidays', dates: season.schoolHolidays },
    roundStage('Grading', 'grading', opening.slice(0, 4), 'Grading round'),
    roundStage('Regular season', 'regularSeason', opening.slice(4)),
    {
      title: season.id === 'summer' ? 'Mid-season christmas holidays' : 'Mid-season school holidays',
      dates: season.midSeasonHolidays,
    },
    roundStage('Season restart', 'restart', weeklyDates(season.restartWeek, 5)),
    finals,
  ]
}
