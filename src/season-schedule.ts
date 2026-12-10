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

function seasonFor(id: Season['id'], competitionYear: number) {
  const scheduled = seasons.find(season => season.id === id && season.competitionYear === competitionYear)
  const summer = id === 'summer'
  const startYear = summer ? competitionYear - 1 : competitionYear
  return {
    id,
    competitionYear,
    title: scheduled?.title ?? (summer ? `Summer ${startYear}–${String(competitionYear).slice(-2)}` : `Winter ${competitionYear}`),
    opening: scheduled?.openingWeek ?? `${startYear}-${summer ? '10' : '04'}-01`,
    end: scheduled ? weeklyDates(scheduled.finalsWeek, 2)[1][1] : `${competitionYear}-${summer ? '03-31' : '09-30'}`,
  }
}

export type PlayerSeason = ReturnType<typeof seasonFor>

function offsetSeason(season: PlayerSeason, offset: number) {
  // Summer and winter belong to the same competition year, in that order.
  const position = offset + (season.id === 'winter' ? 1 : 0)
  return seasonFor(position % 2 === 0 ? 'summer' : 'winter', season.competitionYear + Math.floor(position / 2))
}

export function playerInfoSeasons(now = new Date()) {
  const parts = brisbaneDate.formatToParts(now)
  const year = Number(parts.find(part => part.type === 'year')?.value)
  const month = parts.find(part => part.type === 'month')?.value
  const day = parts.find(part => part.type === 'day')?.value
  const today = `${year}-${month}-${day}`

  const summer = seasonFor('summer', year + 1)
  const winter = seasonFor('winter', year)
  const current = today >= summer.opening ? summer : today >= winter.opening ? winter : seasonFor('summer', year)
  return { today, current, next: offsetSeason(current, 1) }
}

export function playerSeasonTimeline(now = new Date()) {
  const { today, current } = playerInfoSeasons(now)
  return {
    today,
    seasons: Array.from({ length: 6 }, (_, index) => offsetSeason(current, index - 1)),
  }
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
