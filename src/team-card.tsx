import { useId, useLayoutEffect, useRef, useState } from 'react'
import { ImageIcon, LockSimpleIcon, StarIcon } from '@phosphor-icons/react'
import { Button, ButtonLink } from '../packages/design-system/button'
import { Icon } from '../packages/design-system/icon'
import facebookIcon from './assets/team-groups/facebook.png'
import mapPin from './assets/team-groups/map-pin.svg'
import { useTeamAccess } from './team-access'
import { directoryLink } from './directory-privacy'
import type { Team, TeamMedal } from './team-groups'
import './team-card.css'

type TeamCardProps = {
  age: number
  team: Team
  headingLevel?: 'h2' | 'h3'
  medal?: TeamMedal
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

export function TeamCard({ age, team, headingLevel: Heading = 'h2', medal }: TeamCardProps) {
  const headingId = useId()
  const cardId = `team-${team.id}`
  const card = useRef<HTMLElement>(null)
  const [failedPhotoUrl, setFailedPhotoUrl] = useState<string>()
  const { teams, availableSeason, show } = useTeamAccess()
  const details = teams?.find(item => item.id === team.id)
  const countLabel = team.playerCount == null ? 'Team roster'
    : `${team.playerCount} ${team.playerCount === 1 ? 'superstar' : 'superstars'} on this team`
  const photo = details?.photoAlt ? { url: '/api/training/photo?team=' + team.id, alt: details.photoAlt } : undefined
  const venueHref = directoryLink(details?.venue_url ?? null, 'venue')
  const mobileMapHref = !medal && venueHref ? getMobileMapHref(venueHref, navigator.userAgent) : undefined
  const venueContent = <><img src={mapPin} width="24" height="24" alt="" />{details?.venue}</>
  const facebookContent = <><img src={facebookIcon} width="32" height="32" alt="" />Join the Facebook Group</>
  const facebookClass = 'team-card__facebook-button text-center'

  useLayoutEffect(() => {
    if (window.location.hash !== `#${cardId}`) return
    card.current?.focus({ preventScroll: true })
    card.current?.scrollIntoView()
  }, [cardId])

  return (
    <article ref={card} id={cardId} tabIndex={-1} className="team-card" data-division={team.division} data-medal={medal} aria-labelledby={headingId}>
      {medal && details && (photo && photo.url !== failedPhotoUrl ? (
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
              {details?.assistantCoach && <p>Assistant coach: <strong>{details.assistantCoach}</strong></p>}
              {!medal && details?.training && <p>Training: <strong>{details.training}</strong></p>}
            </div>
            {!details && availableSeason && (
              <Button variant="outline" appearance={medal ? 'default' : 'inverse'} size="sm"
                startIcon={LockSimpleIcon} aria-haspopup="dialog" onClick={show}>Show team details</Button>
            )}
            {!medal && details?.venue && (venueHref ? (
              <a
                className="team-card__venue text-ds-body font-bold"
                href={mobileMapHref ?? venueHref}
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
        {!details?.players.length ? (
          <div className="team-card__players text-ds-body font-bold">
            {details ? <p className="team-card__player text-center">{countLabel}</p> : (
              <button type="button" className="team-card__player flex items-center justify-center gap-2"
                aria-haspopup="dialog" onClick={show}>
                <StarIcon weight="fill" size={22} aria-hidden />
                {countLabel}
                <span className="sr-only"> — Unlock {team.name} team details</span>
              </button>
            )}
          </div>
        ) : (
          <ul className="team-card__players" role="list" aria-label="Players">
            {details.players.map((player, index) => (
              <li key={`${index}-${player}`} className="team-card__player text-ds-body font-bold">
                {player}
              </li>
            ))}
          </ul>
        )}
      </div>
      {team.facebookHref && <footer className="team-card__facebook">
        <ButtonLink variant="outline" className={facebookClass} href={team.facebookHref} target="_blank" rel="noopener noreferrer">
          {facebookContent}
        </ButtonLink>
      </footer>}
    </article>
  )
}
