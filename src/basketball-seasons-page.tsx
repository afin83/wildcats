import { TextButtonLink } from '../packages/design-system/button'
import { newPlayerPages } from './site-pages'
import './season-timeline.css'

const stages = [
  {
    title: 'Tryouts',
    highlighted: true,
    description: 'Players attend a one-hour session for their age group. Coaches use the session to get to know the players and help place them in suitable teams.',
    link: { href: newPlayerPages.tryOuts.path, label: 'More about tryouts' },
  },
  {
    title: 'Grading',
    description: 'Once teams are formed, the club places each team in the division it thinks best matches the team’s skill level. The first four games are grading games. They help confirm whether the team is in the right division or would be better matched in another one.',
    details: 'Expect a little less notice for match times during grading. RedCity reviews each game’s results and may move teams before the next round, so match times usually come out around the start of each grading week.',
  },
  {
    title: 'Regular season',
    description: 'Once grading is complete, teams play in their allocated divisions. There may still be a few adjustments to division allocations after grading. All fixtures through to the mid-season break are published in advance, giving families time to plan around game times, venues and opponents.',
  },
  {
    title: 'Mid-season break',
    highlighted: true,
    description: 'Regular games pause for the June school holidays in winter and for the Christmas and New Year holidays in summer.',
    details: 'Look out for the new fixture schedule the week before games resume. It lists all remaining regular-season games before finals.',
  },
  {
    title: 'Return to regular season',
    description: 'Regular games resume after the holidays, and the ladder is worth keeping an eye on. Points from the remaining games can decide who finishes in the top four in each division and earns a finals spot.',
  },
  {
    title: 'Finals',
    highlighted: true,
    description: 'The top four teams in each division play for gold, silver and bronze. Where your team finishes on the ladder decides who you’ll play first. First meets fourth, and second meets third. The winners go through to the grand final to play for gold and silver, while the other two teams play for bronze. You’ll usually find out who you’re playing and what time a few days before the game.',
  },
]

export function BasketballSeasonsPage() {
  return (
    <section className="grid gap-8" aria-labelledby="basketball-seasons-heading">
      <h2 id="basketball-seasons-heading" className="font-club-display text-ds-barlow-h3 font-bold uppercase">How the season runs</h2>
      <ol className="season-timeline" aria-label="Season stages" role="list">
        {stages.map(({ title, description, details, highlighted, link }) => (
          <li key={title} className="season-timeline__stage" data-highlighted={highlighted || undefined}>
            <div className="season-timeline__stage-copy">
              <h3 className="text-ds-club-intro font-bold">{title}</h3>
              <p className="text-body-relaxed">{description}</p>
              {details && <p className="text-body-relaxed">{details}</p>}
              {link && <TextButtonLink className="justify-self-start" href={link.href}>{link.label}</TextButtonLink>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
