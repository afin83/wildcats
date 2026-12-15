import { CheckIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Icon, type IconProps } from '../packages/design-system/icon'
import './section-navigation.css'

export type SectionLink = {
  path: string
  label: ReactNode
  icon: string | IconProps['icon']
  disabled?: boolean
  children?: readonly Pick<SectionLink, 'path' | 'label'>[]
}

export function SectionNavigation({ links, path, onClose, iconSize = 28, iconWeight }: {
  links: readonly SectionLink[]
  path: string
  onClose?: () => void
  iconSize?: number
  iconWeight?: IconProps['weight']
}) {
  const drawer = Boolean(onClose)
  return (
    <ul className={drawer ? 'section-navigation ds-select__drawer-options' : 'section-navigation'} role="list">
      {links.map(({ path: href, label, icon, disabled, children }) => (
        <li key={href}>
          <a className={drawer ? 'ds-select__option text-body' : 'text-body'}
            href={disabled ? undefined : href} role={disabled ? 'link' : undefined}
            aria-disabled={disabled || undefined} aria-current={href === path ? 'page' : undefined}
            onClick={onClose && !disabled ? event => {
              if (!event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) onClose()
            } : undefined}>
            {!drawer && (typeof icon === 'string' ? (
              <span className="section-navigation__icon" style={{ maskImage: `url("${icon}")` }} aria-hidden="true" />
            ) : <Icon icon={icon} size={iconSize} weight={iconWeight} className="shrink-0" />)}
            {label}
            {drawer && href === path && <Icon icon={CheckIcon} weight="bold" size={20} />}
          </a>
          {children && (href === path || children.some(child => child.path === path)) && (
            <ul className="section-navigation__children" role="list">
              {children.map(child => (
                <li key={child.path}>
                  <a href={child.path} aria-current={child.path === path ? 'page' : undefined}
                    className={child.path === path ? 'text-ds-body font-bold' : 'text-body'}
                    onClick={onClose}>
                    {child.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  )
}
