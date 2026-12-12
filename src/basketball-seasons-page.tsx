import { TextButtonLink } from '../packages/design-system/button'
import { newPlayerPages } from './site-pages'
import './season-timeline.css'

const stages = [
  {
    title: 'Tryouts',
    highlighted: true,
    description: 'Players attend a one-hour session for their age group. Coaches use the session to get to know the players and help place them in suitable teams.',
    timing: 'Tryouts usually take place between seasons, just before the school holidays. Summer season tryouts are usually before the September school holidays, and winter season tryouts are usually before the Easter school holidays.',
    link: { href: newPlayerPages.tryOuts.path, label: 'More about tryouts' },
  },
  {
    title: 'Grading',
    description: 'Once teams are formed, the club places each team in the division it thinks best matches the team’s skill level. The first four games are grading games. They help confirm whether the team is in the right division or would be better matched in another one.',
    details: <>Join your team’s Facebook group to stay in touch with your coach and teammates. Use the <a href={newPlayerPages.basketballConnect.path}>Basketball Connect app</a> to check your team’s game times, venues and courts.</>,
  },
  {
    title: 'Regular season',
    description: 'Once grading is complete, teams play in their allocated divisions. Most weeks include one training session and one game. Check BasketballConnect for game times and your coach for training details.',
  },
  {
    title: 'Mid-season break',
    highlighted: true,
    description: 'Regular games pause for the June school holidays in winter and for the Christmas and New Year holidays in summer. Check with your coach about any changes to training over the break.',
  },
  {
    title: 'Return to regular season',
    description: 'Regular games resume after the holidays and teams play towards finals. Check the fixture for your first game back and look for any updates from your coach.',
  },
  {
    title: 'Finals',
    highlighted: true,
    description: 'The top four teams in each division play for gold, silver and bronze. If your team qualifies, check BasketballConnect and your team messages for the time and venue.',
  },
]

export function BasketballSeasonsPage() {
  return (
    <section className="grid gap-8" aria-labelledby="basketball-seasons-heading">
      <h2 id="basketball-seasons-heading" className="font-club-display text-ds-barlow-h3 font-bold uppercase">How the season runs</h2>
      <ol className="season-timeline" aria-label="Season stages" role="list">
        {stages.map(({ title, description, details, timing, highlighted, link }) => (
          <li key={title} className="season-timeline__stage" data-highlighted={highlighted || undefined}>
            <div className="season-timeline__stage-copy">
              <h3 className="text-ds-club-intro font-bold">{title}</h3>
              <p className="text-body-relaxed">{description}</p>
              {details && <p className="text-body-relaxed">{details}</p>}
              {timing && <p className="text-body-relaxed">{timing}</p>}
              {link && <TextButtonLink className="justify-self-start" href={link.href}>{link.label}</TextButtonLink>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
