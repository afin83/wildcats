import { useId, type ReactNode } from 'react'
import { ButtonLink } from '../packages/design-system/button'
import { sitePages } from './site-pages'
import './club-signup.css'

type ClubSignupProps = {
  className?: string
  heading?: ReactNode
  description?: string
  actionLabel?: string
}

export function ClubSignup({
  className,
  heading = <>Run wild with the <mark className="club-signup__highlight">Wildcats</mark></>,
  description = 'New to the club? Tell us who’s interested in playing and we’ll be in touch about available places and upcoming tryouts.',
  actionLabel = sitePages.signUp.label,
}: ClubSignupProps) {
  const titleId = useId()

  return (
    <section className={className ? `club-signup ${className}` : 'club-signup'} aria-labelledby={titleId}>
      <h2 id={titleId} className="font-club-display text-ds-club-section-wide min-[64rem]:text-ds-club-heading font-bold uppercase">
        {heading}
      </h2>
      <p className="text-body">{description}</p>
      <ButtonLink className="club-signup__button text-ds-club-action!" href={sitePages.signUp.path} appearance="inverse">{actionLabel}</ButtonLink>
    </section>
  )
}
