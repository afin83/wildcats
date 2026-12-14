import { CaretDownIcon, CaretRightIcon, CheckIcon } from '@phosphor-icons/react'
import { useEffect, useId, useState, type MouseEvent } from 'react'
import { Button, ButtonSummary } from '../packages/design-system/button'
import { Icon } from '../packages/design-system/icon'
import { Modal } from '../packages/design-system/modal'
import { SectionNavigation } from './section-navigation'
import { teamGroupPath, teamGroups, type TeamSeason } from './team-groups'
import '../packages/design-system/form-controls.css'
import './mobile-page-navigation.css'

type TeamGroupNavigationProps = {
  age: number
  season: TeamSeason
  groupPath?: (age: number, season: string) => string
  isGroupDisabled?: (age: number) => boolean
}

function AgeGroupLinks({ age, season, groupPath = teamGroupPath, isGroupDisabled, onClose }: TeamGroupNavigationProps & { onClose?: () => void }) {
  const links = teamGroups.map(group => ({
    path: groupPath(group.age, season.id),
    label: <span>Under <strong className="font-bold">{group.age}s</strong></span>,
    icon: CaretRightIcon,
    disabled: isGroupDisabled?.(group.age),
  }))
  return <SectionNavigation links={links} path={groupPath(age, season.id)} iconSize={20} iconWeight="bold" onClose={onClose} />
}

function isNavigationClick(event: MouseEvent<HTMLAnchorElement>) {
  return !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
}

export function TeamGroupNavigation({ age, season, seasons, groupPath = teamGroupPath, isGroupDisabled }: TeamGroupNavigationProps & { seasons: TeamSeason[] }) {
  const [drawer, setDrawer] = useState<'Season' | 'Teams'>('Season')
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

  const seasonOptions = seasons.map(({ id, label }) => ({
    label, href: groupPath(age, id), current: id === season.id,
  }))

  return (
    <nav className="team-group-navigation" aria-label="Season and teams">
      <details className="team-group-navigation__dropdown" onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
      }} onKeyDown={event => {
        if (event.key !== 'Escape' || !event.currentTarget.open) return
        event.currentTarget.open = false
        event.currentTarget.querySelector('summary')?.focus()
      }}>
        <ButtonSummary variant="text" tone="neutral" endIcon={CaretDownIcon}>
          {season.label}
        </ButtonSummary>
        <ul className="team-group-navigation__dropdown-links text-small">
          {seasonOptions.map(option => (
            <li key={option.href}>
              <a href={option.href} aria-current={option.current ? 'page' : undefined} onClick={event => {
                if (!isNavigationClick(event)) return
                const details = event.currentTarget.closest('details')
                if (details) details.open = false
                details?.querySelector('summary')?.focus()
              }}>
                {option.label}
                {option.current && <Icon icon={CheckIcon} weight="bold" size={20} />}
              </a>
            </li>
          ))}
        </ul>
      </details>
      <div className="team-group-navigation__mobile mobile-page-navigation__body">
        <div className="team-group-navigation__triggers">
          {(['Season', 'Teams'] as const).map(label => (
            <Button key={label} variant="text" tone="neutral" size="sm" className="mobile-page-navigation__trigger text-ds-caption-strong!"
              endIcon={CaretDownIcon} aria-haspopup="dialog" aria-expanded={drawerOpen && drawer === label}
              aria-controls={drawerId} onClick={() => {
                setDrawer(label)
                setDrawerOpen(true)
              }}>
              {label}
            </Button>
          ))}
        </div>
        <p className="text-caption">U{age}’s {season.label}</p>
      </div>
      <Modal id={drawerId} open={drawerOpen} onClose={() => setDrawerOpen(false)} title={drawer} presentation="sheet">
        {drawer === 'Teams' ? (
          <AgeGroupLinks age={age} season={season} groupPath={groupPath} isGroupDisabled={isGroupDisabled} onClose={() => setDrawerOpen(false)} />
        ) : (
          <ul className="ds-select__drawer-options">
            {seasonOptions.map(option => (
              <li key={option.href}>
                <a className="ds-select__option text-body" href={option.href} aria-current={option.current ? 'true' : undefined}
                  onClick={event => { if (isNavigationClick(event)) setDrawerOpen(false) }}>
                  {option.label}
                  {option.current && <Icon icon={CheckIcon} weight="bold" size={20} />}
                </a>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </nav>
  )
}

export function TeamGroupSidebar({ age, season, groupPath = teamGroupPath, isGroupDisabled }: TeamGroupNavigationProps) {
  return (
    <aside className="team-group-sidebar">
      <nav aria-labelledby="team-group-sidebar-title">
        <h2 id="team-group-sidebar-title" className="team-group-section-title text-ds-club-section-wide">Teams</h2>
        <p className="text-caption">{season.label}</p>
        <AgeGroupLinks age={age} season={season} groupPath={groupPath} isGroupDisabled={isGroupDisabled} />
      </nav>
    </aside>
  )
}
