import { LockSimpleIcon } from '@phosphor-icons/react'
import { Button } from '../packages/design-system/button'
import { useTeamAccess } from './team-access'

export function TeamSeasonHeading({ id, title, reserveSpace }: {
  id: string
  title?: string
  reserveSpace?: boolean
}) {
  const { issuerSeason, availableSeason, forget, show } = useTeamAccess()

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:[&>button]:w-48 sm:[&>button]:shrink-0">
      <h2 id={id} className={[
        'min-w-0 text-section min-[68rem]:text-ds-section-wide [text-box:trim-both_cap_alphabetic]',
        !title && reserveSpace && 'min-h-[1lh] max-[30rem]:min-h-[2lh]',
      ].filter(Boolean).join(' ')}>{title}</h2>
      {title && (issuerSeason ? (
        <Button size="sm" variant="tonal" onClick={forget}>Forget access</Button>
      ) : availableSeason && (
        <Button size="sm" startIcon={LockSimpleIcon} aria-haspopup="dialog" onClick={show}>Show team info</Button>
      ))}
    </div>
  )
}
