import { CaretDownIcon, CheckIcon } from '@phosphor-icons/react'
import { useEffect, useId, useState, type ReactNode } from 'react'
import { AngledHeading } from '../packages/design-system/angled-heading'
import { Button } from '../packages/design-system/button'
import { Icon } from '../packages/design-system/icon'
import { Modal } from '../packages/design-system/modal'
import ageGroupsPhoto from './assets/age-groups/basketball-game.jpg'
import teamPhoto from './assets/new-players/intro-team.jpg'
import seasonsPhoto from './assets/new-players/season-game.jpg'
import trainingPhoto from './assets/new-players/training-and-games.jpg'
import tryoutsPhoto from './assets/new-players/tryouts.jpg'
import basketball from './assets/new-players/nav-basketball.svg'
import ageGroups from './assets/new-players/nav-age-groups.svg'
import seasons from './assets/new-players/nav-seasons.svg'
import tryouts from './assets/new-players/nav-tryouts.svg'
import training from './assets/new-players/nav-training.svg'
import { newPlayerPages, sitePages } from './site-pages'
import '../packages/design-system/form-controls.css'
import './mobile-page-navigation.css'
import './new-players-layout.css'

const sectionLinks = [
  { ...sitePages.newToBasketball, label: 'New players', icon: basketball },
  { ...newPlayerPages.ageGroups, icon: ageGroups },
  { ...newPlayerPages.seasons, icon: seasons },
  { ...newPlayerPages.tryOuts, icon: tryouts },
  { ...newPlayerPages.trainingAndGames, icon: training },
]

const pagePhotos: Partial<Record<string, { src: string; alt: string; position: string }>> = {
  [newPlayerPages.ageGroups.path]: {
    src: ageGroupsPhoto,
    alt: 'Junior basketball players running down an indoor court during a game',
    position: '50% 58%',
  },
  [newPlayerPages.seasons.path]: {
    src: seasonsPhoto,
    alt: 'A player drives past a defender during an indoor basketball game',
    position: '50% 54%',
  },
  [newPlayerPages.tryOuts.path]: {
    src: tryoutsPhoto,
    alt: 'A basketball coach high-fives junior players gathered around him',
    position: '50% 36%',
  },
  [newPlayerPages.trainingAndGames.path]: {
    src: trainingPhoto,
    alt: 'A junior basketball player carries the ball past a defender on an indoor court',
    position: '50% 34%',
  },
}

export function NewPlayersLayout({ path, title, children }: { path: string; title: string; children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const drawerId = useId()
  const photo = pagePhotos[path]

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 68rem)')
    const closeDrawer = () => setDrawerOpen(false)
    desktop.addEventListener('change', closeDrawer)
    window.addEventListener('popstate', closeDrawer)
    return () => {
      desktop.removeEventListener('change', closeDrawer)
      window.removeEventListener('popstate', closeDrawer)
    }
  }, [])

  return (
    <div className="new-players-layout">
      <div className="new-players-layout__mobile-navigation">
        <div className="mobile-page-navigation__body">
          <Button variant="text" tone="neutral" size="sm" className="mobile-page-navigation__trigger text-ds-caption-strong!" endIcon={CaretDownIcon}
            aria-haspopup="dialog" aria-expanded={drawerOpen} aria-controls={drawerId} onClick={() => setDrawerOpen(true)}>
            New players pages
          </Button>
          <Modal id={drawerId} open={drawerOpen} onClose={() => setDrawerOpen(false)} title="New players pages" presentation="sheet">
            <nav aria-label="New players section">
              <ul className="ds-select__drawer-options" role="list">
                {sectionLinks.map(({ path: href, label }) => (
                  <li key={href}>
                    <a className="ds-select__option text-body" href={href} aria-current={href === path ? 'true' : undefined} onClick={event => {
                      if (!event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) setDrawerOpen(false)
                    }}>
                      {label}
                      {href === path && <Icon icon={CheckIcon} weight="bold" size={20} />}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </Modal>
        </div>
      </div>
      <div className="new-players-layout__hero">
        <AngledHeading
          className="new-players-layout__heading"
          title={title}
          backgroundWords={['Wildcats', 'Wildcats']}
          trackClassName="text-ds-angled-banner min-[68rem]:text-ds-angled-banner-wide"
        />
        <img
          className="new-players-layout__photo"
          src={photo?.src ?? teamPhoto}
          width="1274"
          height="421"
          alt={photo?.alt ?? 'Junior basketball players in a team huddle on court'}
          style={{ objectPosition: photo?.position }}
        />
      </div>
      <div className="new-players-layout__columns">
        <nav className="new-players-layout__navigation" aria-label="New players section">
          <ul role="list">
            {sectionLinks.map(({ path: href, label, icon }) => (
              <li key={href}>
                <a className="text-body" href={href} aria-current={href === path ? 'page' : undefined}>
                  <span className="new-players-layout__nav-icon" style={{ maskImage: `url("${icon}")` }} aria-hidden="true" />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="new-players-layout__content">{children}</div>
      </div>
    </div>
  )
}
