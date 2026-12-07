import { teamGroups } from './team-groups'

export function competitionAgeGroup(birthDate: string, competitionYear: number) {
  const date = new Date(`${birthDate}T00:00:00`)
  if (Number.isNaN(date.getTime()) || date > new Date()) return

  const age = competitionYear - date.getFullYear()
  const group = teamGroups.find(({ age: limit }) => age < limit)
  return { age, group, label: group ? `Under ${group.age}’s` : 'Outside junior age groups' }
}
