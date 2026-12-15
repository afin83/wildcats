import arrow from './assets/new-players/connect-arrow.svg'

export function GuideCardLink({ href, icon, title, description }: {
  href: string
  icon: string
  title: string
  description: string
}) {
  return (
    <a href={href} className="club-card-link flex items-center gap-3 border border-line p-3 focus-visible:outline-focus-width focus-visible:outline-interaction-focus focus-visible:outline-offset-2 sm:gap-6 sm:p-6">
      <span className="grid size-control shrink-0 place-items-center rounded-full border border-ink/20 bg-surface-default">
        <img src={icon} width="32" height="32" alt="" />
      </span>
      <span className="flex-1">
        <span className="block text-ds-body font-bold">{title}</span>
        <span className="block text-caption">{description}</span>
      </span>
      <img className="shrink-0 rotate-180" src={arrow} width="32" height="32" alt="" />
    </a>
  )
}
