import type { ReactNode } from 'react'
import caret from './assets/costs-caret.svg'
import playOnLogo from './assets/costs-play-on-logo.svg'
import shirt from './assets/costs-shirt.svg'
import { ClubInfoIntro } from './club-info-intro'
import { ClubSignup } from './club-signup'
import { sitePages } from './site-pages'
import { WildcatsBanner } from './teams-landing-page'
import { trialRegistration } from './trial-registration'
import { uniformLabel, uniformProducts } from './uniform-products'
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
  description?: string
  children: ReactNode
}) {
  return (
    <section className="grid gap-4" aria-labelledby={id}>
      <div className="grid gap-2">
        <h2 id={id} className="text-ds-club-intro font-bold">{title}</h2>
        {description && <p className="text-body">{description}</p>}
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
        <section className="grid gap-4" aria-labelledby="play-on-vouchers">
          <ClubInfoIntro title="What to budget for" />
          <div className="costs-page__voucher mt-2">
            <img className="shrink-0" src={playOnLogo} width="183" height="51" alt="" />
            <div className="grid gap-1">
              <h2 id="play-on-vouchers" className="text-ds-body font-bold">We accept Play On! Sports Vouchers</h2>
              <p className="text-small">Email us your voucher before you pay. We’ll send you a promo code to use at checkout to take the voucher amount off your fees.</p>
            </div>
          </div>
          <p className="text-caption">
            New to Play On? Visit the{' '}
            <a href="https://www.qld.gov.au/recreation/sports/funding/playon/apply">Qld Gov website</a>{' '}
            for more information.
          </p>
        </section>

        <FeeSection
          id="new-player-trials"
          title="New player trials"
          description={`Only players who are new to the Wildcats need short-term registration. It provides ${trialRegistration.coverDays} days of insurance cover so they can take part in tryouts.`}
        >
          <div className="costs-page__fees text-body">
            <FeeList fees={[['Short-term registration', trialRegistration.fee]]} />
          </div>
        </FeeSection>

        <FeeSection id="club-fees" title="Season club fees" description="These fees cover one season, which spans two school terms and includes about 20 weeks of games and training.">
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
          <ol className="mt-2 grid list-decimal gap-4 pl-5 text-small text-text-muted sm:mt-4">
            <li>Basketball Queensland registration is valid for 12 months and payable only by new players or those whose registration expires before the season ends.</li>
            <li>The RedCity Roar Association fee is payable each season by all players.</li>
          </ol>
        </FeeSection>

        <FeeSection id="uniform-fees" title="Uniforms">
          <div className="costs-page__fees text-body">
            <FeeList fees={uniformProducts.map(product => [uniformLabel(product), product.price] as const)} />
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
