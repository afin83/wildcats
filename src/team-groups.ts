import { sitePages } from './site-pages'
import { seasons } from './season-schedule'

const teamSeasonLabels = {
  summer: '2026/27 Summer Season',
  winter: '2027 Winter Season',
}

export const teamSeasons = seasons.map(({ id }) => ({ id, label: teamSeasonLabels[id] }))
export type TeamSeason = (typeof teamSeasons)[number]
export const currentTeamSeason = teamSeasons[0]

export type TeamDivision = 'Boys' | 'Girls' | 'Mixed'

export type Team = {
  id: string
  name: string
  division: TeamDivision
  coach: string
  training: string
  venue: string
  venueHref?: string
  players: readonly string[]
  facebookHref?: string
}

export type TeamGroup = {
  age: number
  gameDay: string
  teamsBySeason?: Partial<Record<TeamSeason['id'], readonly Team[]>>
}

const capalabaPcycMapsUrl = 'https://www.google.com/maps/search/?api=1&query=PCYC%20Redlands%2C%20Mount%20Cotton%20Road%20and%20Degen%20Road%2C%20Capalaba%20QLD%204157'

export const teamGroups: readonly TeamGroup[] = [
  { age: 10, gameDay: 'Saturdays' },
  { age: 12, gameDay: 'Saturdays' },
  {
    age: 14,
    gameDay: 'Saturdays',
    // The Figma artboard supplies the same sample roster for both teams.
    teamsBySeason: {
      summer: [
        {
          id: 'leopards-boys',
          name: 'Leopards',
          division: 'Boys',
          coach: 'Mike Remme',
          training: 'Tuesday 5.00pm - 6.00pm',
          venue: 'Capalaba PCYC',
          venueHref: capalabaPcycMapsUrl,
          facebookHref: '#',
          players: [
            'Dylan Remme',
            'Joseph Binil',
            'Hugo Cavanough',
            'Finn O’Connor',
            'Enoch Ye',
            'Coston Trevethan-Staats',
            'Sol Cook',
            'Ronald Ewing',
          ],
        },
        {
          id: 'leopards-girls',
          name: 'Leopards',
          division: 'Girls',
          coach: 'Mike Remme',
          training: 'Tuesday 5.00pm - 6.00pm',
          venue: 'Capalaba PCYC',
          venueHref: capalabaPcycMapsUrl,
          facebookHref: '#',
          players: [
            'Dylan Remme',
            'Joseph Binil',
            'Hugo Cavanough',
            'Finn O’Connor',
            'Enoch Ye',
            'Coston Trevethan-Staats',
            'Sol Cook',
            'Ronald Ewing',
          ],
        },
      ],
    },
  },
  { age: 16, gameDay: 'Friday nights' },
  { age: 18, gameDay: 'Tuesday nights' },
  { age: 21, gameDay: 'Tuesday nights' },
]

export function teamGroupPath(age: number, season = currentTeamSeason.id) {
  const path = `${sitePages.teams.path}/under-${age}s`
  return season === currentTeamSeason.id ? path : `${path}?season=${season}`
}
