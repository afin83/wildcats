import { CaretDownIcon, CheckIcon, DeviceMobileCameraIcon } from '@phosphor-icons/react'
import { useEffect, useId, useState, type ReactNode } from 'react'
import { AngledHeading, type AngledHeadingProps } from '../packages/design-system/angled-heading'
import { Button } from '../packages/design-system/button'
import { Icon, type IconProps } from '../packages/design-system/icon'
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
import paginationArrow from './assets/new-players/pagination-arrow.svg'
import { newPlayerPages, sitePages } from './site-pages'
import '../packages/design-system/form-controls.css'
import './mobile-page-navigation.css'
import './new-players-layout.css'

const sectionLinks = [
  { ...sitePages.newToBasketball, label: 'New players', icon: basketball, description: 'All the information you need to get started' },
  { ...newPlayerPages.ageGroups, icon: ageGroups, description: 'Find your age group, ball size, game days and more' },
  { ...newPlayerPages.seasons, icon: seasons, description: 'Find out how the basketball seasons run' },
  { ...newPlayerPages.tryOuts, icon: tryouts, description: 'Find out when tryouts are on and what to expect' },
  { ...newPlayerPages.trainingAndGames, icon: training, description: 'See how training and game days work' },
  { ...newPlayerPages.basketballConnect, icon: DeviceMobileCameraIcon, description: 'Find fixtures, results and team information in the app' },
]

type HeroPhoto = { src: string; alt: string; position?: string }
type SectionLink = { path: string; label: string; icon: string | IconProps['icon'] }
type PageLink = Pick<SectionLink, 'path' | 'label'> & { description: string }

const teamHuddle: HeroPhoto = { src: teamPhoto, alt: 'Junior basketball players in a team huddle on court' }
const pagePhotos: Partial<Record<string, HeroPhoto>> = {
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
    position: '50% 8%',
  },
  [newPlayerPages.trainingAndGames.path]: {
    src: trainingPhoto,
    alt: 'A junior basketball player carries the ball past a defender on an indoor court',
    position: '50% 34%',
  },
}

function SectionPageLink({ page, direction }: { page: PageLink; direction: 'prev' | 'next' }) {
  return (
    <a className="section-page-links__link" href={page.path} rel={direction}>
      <img className="section-page-links__arrow" src={paginationArrow} width={32} height={32} alt="" />
      <span className="section-page-links__copy">
        <span className="text-ds-small min-[48rem]:text-ds-body font-bold">
          <span className="sr-only">{direction === 'prev' ? 'Previous: ' : 'Next: '}</span>{page.label}
        </span>
        <span className="hidden text-caption min-[48rem]:block">{page.description}</span>
      </span>
    </a>
  )
}

export function SectionPageLinks({ previous, next }: { previous?: PageLink; next?: PageLink }) {
  if (!previous && !next) return null

  return (
    <nav className="section-page-links" aria-label="Previous and next pages">
      {previous && <SectionPageLink page={previous} direction="prev" />}
      {previous && next && (
        <span className="section-page-links__divider" aria-hidden="true" />
      )}
      {next && <SectionPageLink page={next} direction="next" />}
    </nav>
  )
}

export function NewPlayersLayout({ path, title, showPageLinks, children }: {
  path: string
  title: string
  showPageLinks?: boolean
  children: ReactNode
}) {
  const isTrainingAndGames = path === newPlayerPages.trainingAndGames.path
  const stackTitleOnMobile = isTrainingAndGames || path === sitePages.newToBasketball.path || path === newPlayerPages.ageGroups.path
  const twoLines = path === newPlayerPages.basketballConnect.path || (stackTitleOnMobile ? 'mobile' : undefined)
  const pageIndex = sectionLinks.findIndex(link => link.path === path)

  return (
    <SectionPageLayout path={path} title={isTrainingAndGames ? 'train & <br> Play' : title} twoLines={twoLines}
      photo={pagePhotos[path] ?? teamHuddle} navigationLabel="New players pages" sectionLabel="New players section" links={sectionLinks}
      bottomNavigation={showPageLinks && pageIndex >= 0
        ? <SectionPageLinks previous={sectionLinks[pageIndex - 1]} next={sectionLinks[pageIndex + 1]} />
        : undefined}>
      {children}
    </SectionPageLayout>
  )
}

export function SectionPageLayout({ path, title, twoLines, photo, navigationLabel, sectionLabel, links, bottomNavigation, children }: {
  path: string
  title: string
  twoLines?: AngledHeadingProps['twoLines']
  photo?: HeroPhoto
  navigationLabel: string
  sectionLabel: string
  links: readonly SectionLink[]
  bottomNavigation?: ReactNode
  children: ReactNode
}) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const drawerId = useId()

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
            {navigationLabel}
          </Button>
          <Modal id={drawerId} open={drawerOpen} onClose={() => setDrawerOpen(false)} title={navigationLabel} presentation="sheet">
            <nav aria-label={sectionLabel}>
              <ul className="ds-select__drawer-options" role="list">
                {links.map(({ path: href, label }) => (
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
        <AngledHeading title={title} noWrap twoLines={twoLines} />
        {photo && (
          <img
            className="new-players-layout__photo"
            src={photo.src}
            width="1274"
            height="421"
            alt={photo.alt}
            style={{ objectPosition: photo.position }}
          />
        )}
      </div>
      <div className="new-players-layout__columns">
        <nav className="new-players-layout__navigation" aria-label={sectionLabel}>
          <ul role="list">
            {links.map(({ path: href, label, icon }) => (
              <li key={href}>
                <a className="text-body" href={href} aria-current={href === path ? 'page' : undefined}>
                  {typeof icon === 'string' ? (
                    <span className="new-players-layout__nav-icon" style={{ maskImage: `url("${icon}")` }} aria-hidden="true" />
                  ) : <Icon icon={icon} size={28} className="shrink-0" />}
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="new-players-layout__content">{children}</div>
      </div>
      {bottomNavigation}
    </div>
  )
}
