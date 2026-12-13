import { useId, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { Button, ButtonLink, ButtonSummary, IconButton, type ButtonAppearance } from '../packages/design-system/button'
import {
  ArrowLeftIcon, BasketballIcon, CaretDownIcon, CaretRightIcon, CurrencyCircleDollarIcon, DribbbleLogoIcon,
  EnvelopeSimpleIcon, Icon, InfoIcon, ListIcon, TShirtIcon, UserCirclePlusIcon, XIcon,
  type IconProps,
} from '../packages/design-system/icon'
import { CalendarBlankIcon, CourtBasketballIcon, DeviceMobileCameraIcon, HouseIcon, MagnifyingGlassIcon, PersonSimpleRunIcon, TrophyIcon, UsersFourIcon } from '@phosphor-icons/react'
import { Logo } from '../packages/design-system/logo'
import { aboutSectionPages } from './about-section'
import { PlayerSearchDialog } from './player-search'
import { newPlayerPages, sitePages } from './site-pages'
import './header.css'

type NavLink = { label: string; path: string; icon: IconProps['icon'] }
const home: NavLink = { label: 'Home', path: '/', icon: HouseIcon }
const costs: NavLink = { ...sitePages.costs, icon: CurrencyCircleDollarIcon }
const uniforms: NavLink = { ...sitePages.uniforms, icon: TShirtIcon }
const contact: NavLink = { ...sitePages.contact, label: 'Contact', icon: EnvelopeSimpleIcon }
const menus = {
  'New Players': {
    icon: UserCirclePlusIcon,
    links: [
      { ...sitePages.newToBasketball, icon: BasketballIcon },
      { ...newPlayerPages.ageGroups, icon: UsersFourIcon },
      { ...newPlayerPages.seasons, icon: CalendarBlankIcon },
      { ...newPlayerPages.tryOuts, icon: PersonSimpleRunIcon },
      { ...newPlayerPages.trainingAndGames, icon: CourtBasketballIcon },
      { ...newPlayerPages.basketballConnect, icon: DeviceMobileCameraIcon },
    ],
  },
  Teams: {
    icon: BasketballIcon,
    links: [
      { ...sitePages.teams, icon: DribbbleLogoIcon },
      { ...sitePages.hallOfFame, icon: TrophyIcon },
    ],
  },
  'About us': {
    icon: InfoIcon,
    links: aboutSectionPages,
  },
}

type MenuName = keyof typeof menus

const menuRoutes = (Object.keys(menus) as MenuName[])
  .flatMap(name => menus[name].links.map(({ path }) => ({ path, name })))
  .sort((first, second) => second.path.length - first.path.length)

function DesktopMenu({ name, group, appearance, current, renderLink }: {
  name: MenuName
  group: string
  appearance: ButtonAppearance
  current: boolean
  renderLink: (link: NavLink) => ReactNode
}) {
  return (
    <details name={group} className="club-header__dropdown" onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
    }} onKeyDown={event => {
      if (event.key === 'Escape' && event.currentTarget.open) {
        event.currentTarget.open = false
        event.currentTarget.querySelector('summary')?.focus()
      }
    }}>
      <ButtonSummary className="text-ds-club-action!" variant="text" size="sm" appearance={appearance} endIcon={CaretDownIcon} aria-current={current || undefined}>{name}</ButtonSummary>
      <ul className="club-header__dropdown-links text-body" data-theme="light">
        {menus[name].links.map(link => <li key={link.path}>{renderLink(link)}</li>)}
      </ul>
    </details>
  )
}

type HeaderProps = {
  currentPath: string
  navigationOrigin?: string
  appearance?: 'primary' | 'white'
}

export function Header({ currentPath, navigationOrigin = '', appearance = 'primary' }: HeaderProps) {
  const drawer = useRef<HTMLDialogElement>(null)
  const back = useRef<HTMLButtonElement>(null)
  const menuButtons = useRef<Partial<Record<MenuName, HTMLButtonElement | null>>>({})
  const [menu, setMenu] = useState<MenuName | null>(null)
  const showSiteSearch = false
  const [searchOpen, setSearchOpen] = useState(false)
  const dialogId = useId()
  const searchDialogId = `${dialogId}-search`
  const hallOfFame = sitePages.hallOfFame.path
  const homeHref = navigationOrigin + home.path
  const joinHref = navigationOrigin + sitePages.signUp.path
  const navAppearance = appearance === 'primary' ? 'inverse' : 'default'
  const activeMenu = [costs, uniforms, contact].some(({ path }) => path === currentPath)
    ? undefined
    : menuRoutes.find(({ path }) => currentPath === path || currentPath.startsWith(`${path}/`))?.name
  function desktopLink(link: NavLink) {
    return <ButtonLink key={link.path} className="text-ds-club-action!" href={navigationOrigin + link.path} variant="text" size="sm" appearance={navAppearance} aria-current={link.path === currentPath ? 'page' : undefined}>{link.label}</ButtonLink>
  }

  function openDrawer() {
    setMenu(null)
    drawer.current?.showModal()
  }

  function openSearch(event: MouseEvent<HTMLButtonElement>) {
    event.currentTarget.focus({ preventScroll: true })
    // Open and focus during the tap so mobile browsers can show the keyboard.
    flushSync(() => setSearchOpen(true))
  }

  function closeForNavigation(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const dropdown = event.currentTarget.closest('details')
    if (dropdown) {
      dropdown.open = false
      dropdown.querySelector('summary')?.focus()
    }
    drawer.current?.close()
  }

  function openMenu(name: MenuName) {
    setMenu(name)
    requestAnimationFrame(() => back.current?.focus())
  }

  function goBack() {
    const previous = menu
    setMenu(null)
    if (previous) requestAnimationFrame(() => menuButtons.current[previous]?.focus())
  }

  function menuLink(link: NavLink, iconWeight?: IconProps['weight']) {
    const current = link.path === currentPath
    return (
      <a key={link.path} href={navigationOrigin + link.path} aria-current={current ? 'page' : undefined} onClick={closeForNavigation}>
        <Icon icon={link.icon} size={24} weight={iconWeight ?? (current ? 'fill' : 'regular')} className="shrink-0" />
        {link.label}
      </a>
    )
  }

  function drawerMenu(name: MenuName) {
    return (
      <button type="button" ref={element => { menuButtons.current[name] = element }} aria-current={activeMenu === name || undefined} onClick={() => openMenu(name)}>
        <Icon icon={menus[name].icon} size={24} />
        {name}
        <Icon icon={CaretRightIcon} size={20} className="ms-auto" />
      </button>
    )
  }

  return (
    <header className="club-header" data-appearance={appearance} data-theme={appearance === 'white' ? 'light' : undefined}>
      <div className="club-header__bar">
        <a href={homeHref} className="club-header__logo" aria-label="Capalaba Wildcats home"><Logo alt="" /></a>
        <nav aria-label="Main navigation" className="club-header__desktop">
          <div className="club-header__main-links">
            <DesktopMenu name="New Players" group={dialogId} appearance={navAppearance} current={activeMenu === 'New Players'} renderLink={menuLink} />
            <DesktopMenu name="Teams" group={dialogId} appearance={navAppearance} current={activeMenu === 'Teams'} renderLink={link => menuLink(link, 'regular')} />
            {desktopLink(costs)}
            {desktopLink(uniforms)}
            {showSiteSearch && (
              <IconButton icon={MagnifyingGlassIcon} label="Search site and players" appearance={navAppearance} variant="text" size="sm"
                aria-haspopup="dialog" aria-controls={searchDialogId} onClick={openSearch} />
            )}
          </div>
          <div className="club-header__secondary-links">
            <DesktopMenu name="About us" group={dialogId} appearance={navAppearance} current={activeMenu === 'About us'} renderLink={menuLink} />
            {desktopLink(contact)}
          </div>
        </nav>
        <ButtonLink className="club-header__signup" href={joinHref} appearance={navAppearance} size="sm">Sign up</ButtonLink>
        {showSiteSearch && (
          <IconButton className="club-header__mobile-search" appearance={navAppearance} variant="outline" size="md" icon={MagnifyingGlassIcon}
            label="Search site and players" aria-haspopup="dialog" aria-controls={searchDialogId} onClick={openSearch} />
        )}
        <IconButton className="club-header__menu-toggle" appearance={navAppearance} variant="outline" size="md" icon={ListIcon} label="Open navigation" aria-haspopup="dialog" aria-controls={dialogId} onClick={openDrawer} />
      </div>
      <dialog id={dialogId} ref={drawer} aria-label="Site navigation" className="club-header__drawer" data-theme="light" onClick={event => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}>
        <div className="club-header__drawer-top" tabIndex={-1} ref={element => { if (element) element.autofocus = true }}>
          <a href={homeHref} aria-label="Capalaba Wildcats home" onClick={closeForNavigation}><Logo variant="training" alt="" width={170} /></a>
          <Button size="md" variant="text" className="font-normal" endIcon={XIcon} onClick={() => drawer.current?.close()}>Close</Button>
        </div>
        <nav key={menu ?? 'root'} aria-label={menu ?? 'Mobile navigation'} className="club-header__drawer-nav" data-submenu={menu ? '' : undefined}>
          {menu && (
            <>
              <Button ref={back} startIcon={ArrowLeftIcon} variant="outline" size="sm" className="club-header__back" onClick={goBack}>Back</Button>
              <h2 className="px-4 pb-3 pt-6 text-ds-small font-bold">{menu}</h2>
            </>
          )}
          <div className="club-header__drawer-links text-ds-body font-medium">
            {menu ? menus[menu].links.map(link => menuLink(link)) : (
              <>
                {menuLink(home)}
                {drawerMenu('New Players')}
                {drawerMenu('Teams')}
                {menuLink(costs)}
                {menuLink(uniforms)}
                {drawerMenu('About us')}
                {menuLink(contact)}
              </>
            )}
          </div>
        </nav>
        <div className="club-header__drawer-bottom">
          <a href={joinHref} className="club-header__drawer-signup text-ds-body font-bold" onClick={closeForNavigation}>{sitePages.signUp.label}</a>
        </div>
      </dialog>
      {showSiteSearch && (
        <PlayerSearchDialog id={searchDialogId} open={searchOpen} onClose={() => setSearchOpen(false)} scope="global"
          hallOfFame={currentPath === hallOfFame || currentPath.startsWith(`${hallOfFame}/`)} />
      )}
    </header>
  )
}
