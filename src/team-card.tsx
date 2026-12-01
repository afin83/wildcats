import { useId } from 'react'
import { Button, ButtonLink } from '../packages/design-system/button'
import facebookIcon from './assets/team-groups/facebook.png'
import mapPin from './assets/team-groups/map-pin.svg'
import type { Team } from './team-groups'
import './team-card.css'

const outcomeLabels = {
  gold: 'Gold medal',
  silver: 'Silver medal',
  bronze: 'Bronze medal',
  none: 'No medal',
}

type TeamCardProps = {
  age: number
  team: Team
  matchingPlayers?: readonly string[]
  headingLevel?: 'h2' | 'h3'
}

export function TeamCard({ age, team, matchingPlayers, headingLevel: Heading = 'h2' }: TeamCardProps) {
  const headingId = useId()
  const venueContent = <><img src={mapPin} width="24" height="24" alt="" />{team.venue}</>
  const facebookContent = <><img src={facebookIcon} width="32" height="32" alt="" />Join the Facebook Group</>
  const facebookClass = 'team-card__facebook-button text-center'
  const showFacebook = team.facebookHref || team.training || team.venue

  return (
    <article className="team-card" data-division={team.division} aria-labelledby={headingId}>
      <div className="team-card__main">
        <header className="team-card__heading">
          <Heading id={headingId} className="font-club-display text-ds-club-card-title font-bold uppercase @max-[34rem]/team-card:text-ds-club-age">
            {team.name} <span className="font-light">U{age} {team.division}</span>
          </Heading>
          <div className="team-card__details">
            <div className="grid gap-1 text-body">
              <p>Coach: <strong>{team.coach}</strong></p>
              {team.assistantCoach && <p>Assistant coach: <strong>{team.assistantCoach}</strong></p>}
              {team.training && <p>Training: <strong>{team.training}</strong></p>}
              {team.outcome && <p>Season result: <strong>{outcomeLabels[team.outcome]}</strong></p>}
            </div>
            {team.venue && (team.venueHref ? (
              <a className="team-card__venue text-ds-body font-bold" href={team.venueHref}>{venueContent}</a>
            ) : (
              <span className="team-card__venue text-ds-body font-bold">{venueContent}</span>
            ))}
          </div>
        </header>
        <ul className="team-card__players" role="list" aria-label="Players">
          {team.players.map((player, index) => (
            <li key={`${index}-${player}`} className="team-card__player text-ds-body font-bold" data-match={matchingPlayers?.includes(player) || undefined}>
              {player}
            </li>
          ))}
        </ul>
      </div>
      {showFacebook && <footer className="team-card__facebook">
        {team.facebookHref ? (
          <ButtonLink variant="outline" className={facebookClass} href={team.facebookHref}>{facebookContent}</ButtonLink>
        ) : (
          <Button variant="outline" className={facebookClass} disabled aria-label="Facebook group link unavailable">{facebookContent}</Button>
        )}
      </footer>}
    </article>
  )
}
