import type { ReactNode } from 'react'
import caret from './assets/costs-caret.svg'
import playOnLogo from './assets/costs-play-on-logo.svg'
import shirt from './assets/costs-shirt.svg'
import { ClubInfoIntro } from './club-info-intro'
import { ClubSignup } from './club-signup'
import { sitePages } from './site-pages'
import { WildcatsBanner } from './teams-landing-page'
import './costs-page.css'

function FeeList({ fees }: { fees: readonly (readonly [label: string, amount: string, note?: number])[] }) {
  return (
    <dl>
      {fees.map(([label, amount, note]) => (
        <div className="costs-page__fee" key={label}>
          <dt>{label}{note && <sup className="text-ds-caption">{note}</sup>}</dt>
          <dd className="shrink-0 font-bold tabular-nums">{amount}</dd>
        </div>
      ))}
    </dl>
  )
}

function FeeSection({ id, title, description, children }: {
  id: string
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <section className="grid gap-6 sm:gap-8" aria-labelledby={id}>
      <div className="grid gap-2">
        <h2 id={id} className="text-ds-club-intro font-bold">{title}</h2>
        <p className="text-body">{description}</p>
      </div>
      {children}
    </section>
  )
}

export function CostsPage() {
  return (
    <>
      <WildcatsBanner title={sitePages.costs.label} className="club-info-banner" />
      <div className="club-info-content">
        <ClubInfoIntro title="What to budget for" description={sitePages.costs.intro} />

        <section className="grid gap-4" aria-labelledby="play-on-vouchers">
          <div className="costs-page__voucher">
            <img className="shrink-0" src={playOnLogo} width="183" height="51" alt="" />
            <div className="grid gap-1">
              <h2 id="play-on-vouchers" className="text-ds-body font-bold">We accept Play On! Sports Vouchers</h2>
              <p className="text-small">Email us your voucher before you pay. We’ll send you a promo code to use at checkout to take the voucher amount off your fees.</p>
            </div>
          </div>
          <p className="text-caption">
            New to Play On? Visit the{' '}
            <a className="text-interaction-link underline underline-offset-2 hover:text-interaction-link-hover" href="https://www.qld.gov.au/recreation/sports/funding/playon/apply">Qld Gov website</a>{' '}
            for more information.
          </p>
        </section>

        <FeeSection id="club-fees" title="Season club fees" description="As a not-for-profit, your fees go towards training, equipment and running the club.">
          <div className="costs-page__fees text-body">
            <FeeList fees={[
              ['Under 10s', '$285'],
              ['Under 12s and older', '$380'],
            ]} />
          </div>
        </FeeSection>

        <FeeSection id="association-fees" title="State and association fees" description="These fees provide insurance cover and help support our basketball community.">
          <div className="costs-page__fees text-body">
            <FeeList fees={[
              ['Basketball Queensland Annual Fee', '$92', 1],
              ['RedCity Association Season Fee', '$40', 2],
              ['Wide World of Sport BQ Facility Fee', '$5.50'],
            ]} />
          </div>
          <ol className="grid list-decimal gap-4 pl-5 text-small text-text-muted">
            <li>Basketball Queensland registration is valid for 12 months and payable only by new players or those whose registration expires before the season ends.</li>
            <li>The RedCity Roar Association fee is payable each season by all players.</li>
          </ol>
        </FeeSection>

        <FeeSection id="uniform-fees" title="Uniforms" description="If your child outgrows their uniform, you can swap it for another size for free if it’s in good condition.">
          <div className="costs-page__fees text-body">
            <FeeList fees={[
              ['Wildcats reversible club singlet', '$62'],
              ['Wildcats club shorts', '$40'],
              ['Wildcats training singlet', '$33'],
            ]} />
            <a className="costs-page__uniform-link text-ds-club-action" href={sitePages.uniforms.path}>
              <span className="shrink-0 rounded-full bg-surface-default p-2"><img src={shirt} width="20" height="20" alt="" /></span>
              <span className="grow">Get more information on our uniforms and what you need to do</span>
              <img className="shrink-0 -rotate-90" src={caret} width="20" height="20" alt="" />
            </a>
          </div>
        </FeeSection>
      </div>
      <ClubSignup
        className="costs-page__signup"
        heading={<>Run wild! <mark className="club-signup__highlight">Sign up</mark> today</>}
        description="Get in on the action and become a Wildcat! Discover the excitement of basketball, make new friends, develop your game and be part of a club that brings out the best in every player."
        actionLabel="Sign up to the Wildcats today!"
      />
    </>
  )
}
