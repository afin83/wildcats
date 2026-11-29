import { useId } from 'react'
import { ButtonLink } from '../packages/design-system/button'
import { sitePages } from './site-pages'
import './club-signup.css'

export function ClubSignup({ teamGroup = false }: { teamGroup?: boolean }) {
  const titleId = useId()

  return (
    <section className="club-signup" data-team-group={teamGroup || undefined} aria-labelledby={titleId}>
      <h2 id={titleId} className="font-club-display text-ds-club-section-wide min-[64rem]:text-ds-club-heading font-bold uppercase">
        Run wild! <mark className="club-signup__highlight">Sign up</mark> today
      </h2>
      <p className="text-body">Get in on the action and become a Wildcat! Discover the excitement of basketball, make new friends, develop your game and be part of a club that brings out the best in every player.</p>
      <ButtonLink className="club-signup__button text-ds-club-action!" href={sitePages.signUp.path} appearance="inverse">Sign up to the Wildcats today!</ButtonLink>
    </section>
  )
}
