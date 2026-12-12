import { sitePages } from './site-pages'
import { normalisePlayerName, teamGroupPath, teamGroups } from './team-groups'

const pages = [
  { path: '/', title: 'Home', label: 'Capalaba Wildcats home', intro: 'Welcome to Capalaba Wildcats Basketball Club.' },
  ...Object.values(sitePages),
  ...teamGroups.map(({ age }) => ({
    path: teamGroupPath(age),
    title: `Under ${age}s Teams`,
    label: `Under ${age} U${age} U${age}s`,
    intro: `View the Under ${age}s teams, rosters and season information.`,
  })),
].map(page => ({
  ...page,
  keywords: normalisePlayerName(`${page.title} ${page.label} ${page.path.replace(/[-/]/g, ' ')}`),
  summary: normalisePlayerName(`${'searchKeywords' in page ? page.searchKeywords : ''} ${page.intro}`),
}))

export function searchSitePages(query: string) {
  const terms = normalisePlayerName(query).match(/[\p{L}\p{N}]+/gu)
  if (!terms?.length) return []

  return pages.flatMap(page => {
    if (!terms.every(term => page.keywords.includes(term) || page.summary.includes(term))) return []
    const score = terms.reduce((total, term) => total + (page.keywords.includes(term) ? 1 : 0), 0)
    return [{ page, score }]
  }).sort((first, second) => second.score - first.score)
    .slice(0, 6)
    .map(({ page }) => ({ id: page.path, name: page.title, subtitle: page.intro, href: page.path }))
}
