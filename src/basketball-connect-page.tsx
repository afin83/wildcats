import { AppleLogoIcon, GooglePlayLogoIcon } from '@phosphor-icons/react'
import { ButtonLink } from '../packages/design-system/button'
import appIcon from './assets/new-players/basketball-connect-icon.png'
import contentDivider from './assets/new-players/content-divider.svg'
import arrow from './assets/new-players/connect-arrow.svg'
import start from './assets/new-players/connect-start.svg'
import fees from './assets/new-players/connect-fees.svg'
import games from './assets/new-players/connect-games.svg'
import uniforms from './assets/new-players/connect-uniforms.svg'
import { newPlayerPages, sitePages } from './site-pages'

const parent = newPlayerPages.basketballConnect

export const basketballConnectTasks = ([
  { slug: 'getting-started', title: 'Getting started', description: 'Setting up the app', icon: start },
  { slug: 'paying-fees-and-registrations', title: 'Paying fees and registrations', description: 'All fees and registration payments are handled through the app', icon: fees },
  { slug: 'game-times', title: 'Game times', description: 'How to view game times and results', icon: games },
  { slug: 'order-uniforms', title: 'Order uniforms', description: 'We use the app to manage all uniform orders', icon: uniforms },
] as const).map(task => ({ ...task, label: task.title, path: `${parent.path}/${task.slug}` }))

export function BasketballConnectPage() {
  return (
    <>
      <section className="grid gap-6" aria-labelledby="basketball-connect-heading">
        <div className="flex items-center gap-4">
          <img src={appIcon} width="88" height="88" alt="BasketballConnect app icon" className="shrink-0 rounded-2xl border border-border-subtle" />
          <h2 id="basketball-connect-heading" className="text-section-title">Get the app</h2>
        </div>
        <p className="text-body sm:text-lead">BasketballConnect is the app every Wildcats family needs once the season is underway. Download it and follow your team so you can check the latest fixture before you leave for a game.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <ButtonLink href="https://apps.apple.com/au/app/basketballconnect/id1546570930" startIcon={AppleLogoIcon}>App store</ButtonLink>
          <ButtonLink href="https://play.google.com/store/apps/details?id=com.wsa.basketball" startIcon={GooglePlayLogoIcon}>Play store</ButtonLink>
        </div>
      </section>
      <img className="justify-self-center" src={contentDivider} width="56" height="8" alt="" />
      <section className="grid gap-6" aria-labelledby="basketball-connect-features">
        <h2 id="basketball-connect-features" className="text-section">What you can do in the app</h2>
        <ul className="list-disc space-y-3 ps-5 text-body">
          <li><strong>Check fixtures.</strong> Find your next game’s date, time, venue and court.</li>
          <li><strong>Follow scores and results.</strong> Keep up with live scores and check the final result.</li>
          <li><strong>See the ladder.</strong> Check where your team sits in its division.</li>
          <li><strong>Get game updates.</strong> Turn on notifications to hear about changes such as moved or cancelled games.</li>
          <li><strong>Order uniforms.</strong> Tap More, then Shop, and search for Capalaba Wildcats. See our <a href={sitePages.uniforms.path}>uniform ordering guide</a> for step-by-step instructions.</li>
        </ul>
        <p className="text-body">To keep your team’s fixtures handy, open <strong>Draws</strong> and use <strong>Add Team</strong> to add it to your watchlist.</p>
      </section>
      <img className="justify-self-center" src={contentDivider} width="56" height="8" alt="" />
      <TaskNavigation />
    </>
  )
}

export function TaskNavigation() {
  return (
    <nav className="grid max-w-[41.5rem] gap-6" aria-labelledby="basketball-connect-tasks">
      <h2 id="basketball-connect-tasks" className="text-ds-lead font-bold">Using the Basketball Connect app</h2>
      <ul className="grid gap-4" role="list">
        {basketballConnectTasks.map(({ path, icon, title, description }) => (
          <li key={path}>
            <a href={path} className="club-card-link flex items-center gap-3 border border-line p-3 focus-visible:outline-focus-width focus-visible:outline-interaction-focus focus-visible:outline-offset-2 sm:gap-6 sm:p-6">
              <span className="grid size-control shrink-0 place-items-center rounded-full border border-ink/20 bg-surface-default">
                <img src={icon} width="32" height="32" alt="" />
              </span>
              <span className="flex-1">
                <span className="block text-ds-body font-bold">{title}</span>
                <span className="block text-caption">{description}</span>
              </span>
              <img className="shrink-0 rotate-180" src={arrow} width="32" height="32" alt="" />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
