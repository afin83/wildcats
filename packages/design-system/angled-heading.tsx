import './angled-heading.css'

export type AngledHeadingProps = {
  title: string
  accessibleTitle?: string
  backgroundWords: readonly [string, string]
  as?: 'h1' | 'h2' | 'h3'
  className?: string
  trackClassName?: string
}

export function AngledHeading({ title, accessibleTitle = title, backgroundWords, as: Heading = 'h1', className, trackClassName = 'text-ds-angled-heading' }: AngledHeadingProps) {
  const [brand, subject] = backgroundWords

  return (
    <div className={['ds-angled-heading', className].filter(Boolean).join(' ')}>
      <div className="ds-angled-heading__frame">
        <div className={`ds-angled-heading__track ${trackClassName}`}>
          <div className="ds-angled-heading__row ds-angled-heading__row--above" aria-hidden="true">
            <span>{brand}</span><span>{subject}</span><span>{brand}</span><span>{subject}</span>
          </div>
          <Heading className="ds-angled-heading__title" aria-label={accessibleTitle}>
            <span className="ds-angled-heading__row ds-angled-heading__row--before" aria-hidden="true">
              <span>{subject}</span><span>{brand}</span>
            </span>
            {title}
            <span className="ds-angled-heading__row ds-angled-heading__row--after" aria-hidden="true">
              <span>{subject}</span><span>{brand}</span><span>{subject}</span>
            </span>
          </Heading>
          <div className="ds-angled-heading__row ds-angled-heading__row--below" aria-hidden="true">
            <span>{brand}</span><span>{subject}</span><span>{brand}</span><span>{subject}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
