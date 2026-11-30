import { useId } from 'react'
import { ButtonLink } from '../packages/design-system/button'
import { sitePages } from './site-pages'
import './club-signup.css'

export function ClubSignup() {
  const titleId = useId()

  return (
    <section className="club-signup" aria-labelledby={titleId}>
      <h2 id={titleId} className="font-club-display text-ds-club-section-wide min-[64rem]:text-ds-club-heading font-bold uppercase">
        Run wild with the <mark className="club-signup__highlight">Wildcats</mark>
      </h2>
      <p className="text-body">New to the club? Tell us who’s interested in playing and we’ll be in touch about available places and upcoming tryouts.</p>
      <ButtonLink className="club-signup__button text-ds-club-action!" href={sitePages.signUp.path} appearance="inverse">{sitePages.signUp.label}</ButtonLink>
    </section>
  )
}
