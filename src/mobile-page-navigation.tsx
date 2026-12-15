import { CaretDownIcon } from '@phosphor-icons/react'
import { Button } from '../packages/design-system/button'
import './mobile-page-navigation.css'

export function NavigationTrigger({ label, drawerId, expanded, onOpen }: {
  label: string
  drawerId: string
  expanded: boolean
  onOpen: () => void
}) {
  return (
    <Button variant="text" tone="neutral" size="sm" className="mobile-page-navigation__trigger text-ds-caption-strong!"
      endIcon={CaretDownIcon} aria-haspopup="dialog" aria-expanded={expanded} aria-controls={drawerId} onClick={onOpen}>
      {label}
    </Button>
  )
}
