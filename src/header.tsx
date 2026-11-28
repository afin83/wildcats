import { useId, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { Button, ButtonLink, ButtonSummary, IconButton, type ButtonAppearance } from '../packages/design-system/button'
import {
  ArrowLeftIcon, BasketballIcon, CaretDownIcon, CaretRightIcon, CurrencyCircleDollarIcon,
  EnvelopeSimpleIcon, Icon, InfoIcon, ListIcon, TShirtIcon, UserCirclePlusIcon, XIcon,
  type IconProps,
} from '../packages/design-system/icon'
import { HouseIcon } from '@phosphor-icons/react'
import { Logo } from '../packages/design-system/logo'
import { sitePages } from './site-pages'
import './header.css'

type NavLink = { label: string; path: string; icon: IconProps['icon'] }
type MenuName = 'New players' | 'About us'

const home: NavLink = { label: 'Home', path: '/', icon: HouseIcon }
const costs: NavLink = { ...sitePages.costs, icon: CurrencyCircleDollarIcon }
const uniforms: NavLink = { ...sitePages.uniforms, icon: TShirtIcon }
const teams: NavLink = { ...sitePages.teams, icon: BasketballIcon }
const contact: NavLink = { ...sitePages.contact, icon: EnvelopeSimpleIcon }
const mainLinks = [costs, teams]
const menus = {
  'New players': {
    icon: UserCirclePlusIcon,
    links: [
      { ...sitePages.newToBasketball, icon: InfoIcon },
      uniforms,
      { ...sitePages.locations, icon: BasketballIcon },
    ],
  },
  'About us': {
    icon: InfoIcon,
    links: [{ ...sitePages.committee, icon: InfoIcon }],
  },
}

function DesktopMenu({ name, group, appearance, labelClassName, renderLink }: { name: MenuName; group: string; appearance: ButtonAppearance; labelClassName?: string; renderLink: (link: NavLink, appearance: ButtonAppearance) => ReactNode }) {
  return (
    <details name={group} className="club-header__dropdown" onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
    }} onKeyDown={event => {
      if (event.key === 'Escape' && event.currentTarget.open) {
        event.currentTarget.open = false
        event.currentTarget.querySelector('summary')?.focus()
      }
    }}>
      <ButtonSummary className={labelClassName} variant="text" size="sm" appearance={appearance} endIcon={CaretDownIcon}>{name}</ButtonSummary>
      <ul className="club-header__dropdown-links">
        {menus[name].links.map(link => <li key={link.path}>{renderLink(link, 'default')}</li>)}
      </ul>
    </details>
  )
}

type HeaderProps = {
  currentPath: string
  navigationOrigin?: string
  appearance?: 'primary' | 'white'
  homeLayout?: boolean
}

export function Header({ currentPath, navigationOrigin = '', appearance = 'primary', homeLayout = false }: HeaderProps) {
  const drawer = useRef<HTMLDialogElement>(null)
  const back = useRef<HTMLButtonElement>(null)
  const menuButtons = useRef<Partial<Record<MenuName, HTMLButtonElement | null>>>({})
  const [menu, setMenu] = useState<MenuName | null>(null)
  const dialogId = useId()
  const homeHref = navigationOrigin + home.path
  const joinHref = navigationOrigin + sitePages.signUp.path
  const navAppearance = appearance === 'primary' ? 'inverse' : 'default'
  const primaryLinks = homeLayout ? [costs, { ...teams, label: 'Current teams' }] : mainLinks
  const contactLink = homeLayout ? { ...contact, label: 'Contact' } : contact
  const navLabelClass = homeLayout ? 'text-ds-club-action!' : undefined

  function desktopLink(link: NavLink, linkAppearance: ButtonAppearance) {
    return <ButtonLink key={link.path} className={navLabelClass} href={navigationOrigin + link.path} variant="text" size="sm" appearance={linkAppearance} aria-current={link.path === currentPath ? 'page' : undefined}>{link.label}</ButtonLink>
  }

  function openDrawer() {
    setMenu(null)
    drawer.current?.showModal()
  }

  function closeForNavigation(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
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

  function drawerLink(link: NavLink) {
    const current = link.path === currentPath
    return (
      <a key={link.path} href={navigationOrigin + link.path} aria-current={current ? 'page' : undefined} onClick={closeForNavigation}>
        <Icon icon={link.icon} size={24} weight={current ? 'fill' : 'regular'} />
        {link.label}
      </a>
    )
  }

  function drawerMenu(name: MenuName) {
    return (
      <button type="button" ref={element => { menuButtons.current[name] = element }} onClick={() => openMenu(name)}>
        <Icon icon={menus[name].icon} size={24} />
        {name}
        <Icon icon={CaretRightIcon} size={20} className="ms-auto" />
      </button>
    )
  }

  return (
    <header className="club-header" data-appearance={appearance} data-home-layout={homeLayout || undefined} data-theme={appearance === 'white' ? 'light' : undefined}>
      <div className="club-header__bar">
        <a href={homeHref} className="club-header__logo" aria-label="Capalaba Wildcats home"><Logo alt="" /></a>
        <nav aria-label="Main navigation" className="club-header__desktop">
          <div className="club-header__main-links">
            <DesktopMenu name="New players" group={dialogId} appearance={navAppearance} labelClassName={navLabelClass} renderLink={desktopLink} />
            {primaryLinks.map(link => desktopLink(link, navAppearance))}
          </div>
          <div className="club-header__secondary-links">
            <DesktopMenu name="About us" group={dialogId} appearance={navAppearance} labelClassName={navLabelClass} renderLink={desktopLink} />
            {desktopLink(contactLink, navAppearance)}
          </div>
        </nav>
        <a href={joinHref} className={`club-header__signup font-bold ${navLabelClass ?? 'text-ds-small'}`}>Sign up</a>
        <IconButton className="club-header__menu-toggle" appearance={navAppearance} variant="outline" size="xs" icon={ListIcon} label="Open navigation" aria-haspopup="dialog" aria-controls={dialogId} onClick={openDrawer} />
      </div>
      <dialog id={dialogId} ref={drawer} aria-label="Site navigation" className="club-header__drawer" data-theme="light" onClick={event => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}>
        <div className="club-header__drawer-top">
          <a href={homeHref} aria-label="Capalaba Wildcats home" onClick={closeForNavigation}><Logo variant="training" alt="" width={170} /></a>
          <Button size="xs" variant="text" endIcon={XIcon} onClick={() => drawer.current?.close()}>Close</Button>
        </div>
        <nav key={menu ?? 'root'} aria-label={menu ?? 'Mobile navigation'} className="club-header__drawer-nav" data-submenu={menu ? '' : undefined}>
          {menu && (
            <>
              <Button ref={back} startIcon={ArrowLeftIcon} variant="outline" size="sm" className="club-header__back" onClick={goBack}>Back</Button>
              <h2 className="px-4 pb-3 pt-6 text-ds-small font-bold">{menu}</h2>
            </>
          )}
          <div className="club-header__drawer-links text-ds-body font-medium">
            {menu ? menus[menu].links.map(drawerLink) : (
              <>
                {drawerLink(home)}
                {drawerMenu('New players')}
                {primaryLinks.map(drawerLink)}
                {drawerMenu('About us')}
                {drawerLink(contactLink)}
              </>
            )}
          </div>
        </nav>
        <div className="club-header__drawer-bottom">
          <a href={joinHref} className="club-header__drawer-signup text-ds-body font-bold" onClick={closeForNavigation}>New player sign up</a>
        </div>
      </dialog>
    </header>
  )
}
