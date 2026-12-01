import './angled-heading.css'

export type AngledHeadingProps = {
  title: string
  mobileTitleLines?: readonly [string, string]
  accessibleTitle?: string
  backgroundWords: readonly [string, string]
  as?: 'h1' | 'h2' | 'h3'
  className?: string
  trackClassName?: string
}

export function AngledHeading({ title, mobileTitleLines, accessibleTitle = title, backgroundWords, as: Heading = 'h1', className, trackClassName = 'text-ds-angled-heading' }: AngledHeadingProps) {
  const [brand, subject] = backgroundWords

  function titleLine(text: string, className: string) {
    return (
      <span className={`ds-angled-heading__title-line ${className}`}>
        <span className="ds-angled-heading__row ds-angled-heading__row--before" aria-hidden="true">
          <span>{subject}</span><span>{brand}</span>
        </span>
        {text}
        <span className="ds-angled-heading__row ds-angled-heading__row--after" aria-hidden="true">
          <span>{subject}</span><span>{brand}</span><span>{subject}</span>
        </span>
      </span>
    )
  }

  return (
    <div className={['ds-angled-heading', className].filter(Boolean).join(' ')} data-mobile-title={mobileTitleLines ? '' : undefined}>
      <div className="ds-angled-heading__frame">
        <div className={`ds-angled-heading__track ${trackClassName}`}>
          <div className="ds-angled-heading__row ds-angled-heading__row--above" aria-hidden="true">
            <span>{brand}</span><span>{subject}</span><span>{brand}</span><span>{subject}</span>
          </div>
          <Heading className="ds-angled-heading__title" aria-label={accessibleTitle}>
            {titleLine(title, 'ds-angled-heading__title-line--full')}
            {mobileTitleLines && (
              <>
                {titleLine(mobileTitleLines[0], 'ds-angled-heading__title-line--mobile')}
                {titleLine(mobileTitleLines[1], 'ds-angled-heading__title-line--mobile ds-angled-heading__title-line--second')}
              </>
            )}
          </Heading>
          <div className="ds-angled-heading__row ds-angled-heading__row--below" aria-hidden="true">
            <span className="ds-angled-heading__row ds-angled-heading__row--before">
              <span>{brand}</span><span>{subject}</span>
            </span>
            <span>{brand}</span><span>{subject}</span><span>{brand}</span><span>{subject}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
