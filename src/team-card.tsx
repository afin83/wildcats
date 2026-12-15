import { useId, useLayoutEffect, useRef, useState } from 'react'
import { ImageIcon } from '@phosphor-icons/react'
import { Button, ButtonLink } from '../packages/design-system/button'
import { Icon } from '../packages/design-system/icon'
import facebookIcon from './assets/team-groups/facebook.png'
import mapPin from './assets/team-groups/map-pin.svg'
import type { TeamPhoto } from './team-data'
import type { Team, TeamMedal } from './team-groups'
import './team-card.css'

type TeamCardProps = {
  age: number
  team: Team
  headingLevel?: 'h2' | 'h3'
  medal?: TeamMedal
  photo?: TeamPhoto
}

function getMobileMapHref(href: string, userAgent: string) {
  const isAndroid = /Android/i.test(userAgent)
  const isAppleMobile = /iPhone|iPad|iPod/i.test(userAgent)
  if (!isAndroid && !isAppleMobile) return

  let query: string | null
  try {
    query = new URL(href).searchParams.get('query')
  } catch {
    return
  }
  if (!query) return

  const destination = encodeURIComponent(query)
  return isAndroid ? `geo:0,0?q=${destination}` : `https://maps.apple.com/search?query=${destination}`
}

export function TeamCard({ age, team, headingLevel: Heading = 'h2', medal, photo }: TeamCardProps) {
  const headingId = useId()
  const cardId = `team-${team.id}`
  const card = useRef<HTMLElement>(null)
  const [failedPhotoUrl, setFailedPhotoUrl] = useState<string>()
  const mobileMapHref = !medal && team.venueHref ? getMobileMapHref(team.venueHref, navigator.userAgent) : undefined
  const venueContent = <><img src={mapPin} width="24" height="24" alt="" />{team.venue}</>
  const facebookContent = <><img src={facebookIcon} width="32" height="32" alt="" />Join the Facebook Group</>
  const facebookClass = 'team-card__facebook-button text-center'
  const showFacebook = !medal && (team.facebookHref || team.training || team.venue)

  useLayoutEffect(() => {
    if (window.location.hash !== `#${cardId}`) return
    card.current?.focus({ preventScroll: true })
    card.current?.scrollIntoView()
  }, [cardId])

  return (
    <article ref={card} id={cardId} tabIndex={-1} className="team-card" data-division={team.division} data-medal={medal} aria-labelledby={headingId}>
      {medal && (photo && photo.url !== failedPhotoUrl ? (
        <img className="team-card__photo" src={photo.url} alt={photo.alt} loading="lazy" decoding="async" onError={() => setFailedPhotoUrl(photo.url)} />
      ) : (
        <div className="team-card__photo-placeholder">
          <Icon icon={ImageIcon} size={40} weight="light" />
          <p className="text-small">Team photo coming soon</p>
        </div>
      ))}
      <div className="team-card__main">
        <header className="team-card__heading">
          {medal && (
            <p className="team-card__medal text-ds-small font-bold">
              <span className="capitalize">{medal}</span> medal
            </p>
          )}
          <Heading id={headingId} className="font-club-display text-ds-club-card-title font-bold uppercase @max-[34rem]/team-card:text-ds-section-loose">
            {team.name} <span className="font-light">U{age} {team.division}</span>
          </Heading>
          <div className="team-card__details">
            <div className="grid gap-1 text-body">
              <p>Coach: <strong>{team.coach}</strong></p>
              {team.assistantCoach && <p>Assistant coach: <strong>{team.assistantCoach}</strong></p>}
              {!medal && team.training && <p>Training: <strong>{team.training}</strong></p>}
            </div>
            {!medal && team.venue && (team.venueHref ? (
              <a
                className="team-card__venue text-ds-body font-bold"
                href={mobileMapHref ?? team.venueHref}
                target={mobileMapHref ? undefined : '_blank'}
                rel={mobileMapHref ? undefined : 'noopener noreferrer'}
              >
                {venueContent}
              </a>
            ) : (
              <span className="team-card__venue text-ds-body font-bold">{venueContent}</span>
            ))}
          </div>
        </header>
        {team.players.length > 0 && (
          <ul className="team-card__players" role="list" aria-label="Players">
            {team.players.map((player, index) => (
              <li key={`${index}-${player}`} className="team-card__player text-ds-body font-bold">
                {player}
              </li>
            ))}
          </ul>
        )}
      </div>
      {showFacebook && <footer className="team-card__facebook">
        {team.facebookHref ? (
          <ButtonLink variant="outline" className={facebookClass} href={team.facebookHref} target="_blank" rel="noopener noreferrer">
            {facebookContent}
          </ButtonLink>
        ) : (
          <Button variant="outline" className={facebookClass} disabled aria-label="Facebook group link unavailable">{facebookContent}</Button>
        )}
      </footer>}
    </article>
  )
}
