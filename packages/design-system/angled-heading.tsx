import { useLayoutEffect, useRef, type ComponentPropsWithRef } from 'react'
import './angled-heading.css'

export type AngledHeadingProps = {
  title: string
  noWrap?: boolean
  twoLines?: boolean | 'mobile'
  mobileTitleLines?: readonly [string, string]
  accessibleTitle?: string
  backgroundWords?: readonly [string, string]
  appearance?: 'light' | 'dark'
  as?: 'h1' | 'h2' | 'h3'
  className?: string
  trackClassName?: string
  headingProps?: Pick<ComponentPropsWithRef<'h1'>, 'id' | 'ref' | 'tabIndex'>
}

export function getAngledHeadingLineBreak(title: string): readonly [string, string] | undefined {
  const lines = title.split(/<br\s*\/?>/i).map(line => line.trim())
  if (lines.length === 2 && lines[0] && lines[1]) return [lines[0], lines[1]]
}

export function AngledHeading({
  title, noWrap, twoLines, mobileTitleLines, accessibleTitle, backgroundWords = ['Wildcats', 'Wildcats'],
  appearance = 'light', as: Heading = 'h1', className, trackClassName, headingProps,
}: AngledHeadingProps) {
  const [brand, subject] = backgroundWords
  const frameRef = useRef<HTMLDivElement>(null)
  const explicitLines = getAngledHeadingLineBreak(title)
  const fullTitle = explicitLines?.join(' ') ?? title
  const lines = explicitLines ?? title.trim().split(/\s+/)
  const stacked = lines.length === 2 && (twoLines ?? Boolean(explicitLines))
  const trackTypography = trackClassName ?? [
    'text-ds-angled-banner min-[68rem]:text-ds-angled-banner-wide',
    stacked && 'max-[40rem]:text-ds-angled-banner-two-lines',
  ].filter(Boolean).join(' ')

  useLayoutEffect(() => {
    const frame = frameRef.current
    if ((!noWrap && !stacked) || !frame) return
    const selector = noWrap
      ? '.ds-angled-heading__title-line--full, .ds-angled-heading__title-line--stacked, .ds-angled-heading__title-line--mobile'
      : '.ds-angled-heading__title-line--stacked'
    const lines = [...frame.querySelectorAll<HTMLElement>(selector)]

    const fitLines = () => {
      const styles = getComputedStyle(frame)
      const width = Math.max(0, ...lines.map(line => line.offsetLeft + line.offsetWidth))
      const available = frame.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight)
      if (width > available && available > 0) {
        frame.style.setProperty('--ds-angled-heading-fit', String(available / width))
      } else {
        frame.style.removeProperty('--ds-angled-heading-fit')
      }
    }

    fitLines()
    const resize = new ResizeObserver(fitLines)
    resize.observe(frame)
    for (const line of lines) resize.observe(line)
    return () => {
      resize.disconnect()
      frame.style.removeProperty('--ds-angled-heading-fit')
    }
  }, [mobileTitleLines, noWrap, stacked, title])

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
    <div className={['ds-angled-heading', className].filter(Boolean).join(' ')} data-appearance={appearance} data-no-wrap={noWrap ? '' : undefined}
      data-mobile-title={!stacked && mobileTitleLines ? '' : undefined} data-two-lines={stacked === 'mobile' ? 'mobile' : stacked ? 'all' : undefined}>
      <div ref={frameRef} className="ds-angled-heading__frame">
        <div className={`ds-angled-heading__track ${trackTypography}`}>
          <div className="ds-angled-heading__row ds-angled-heading__row--above" aria-hidden="true">
            <span>{brand}</span><span>{subject}</span><span>{brand}</span><span>{subject}</span>
          </div>
          <Heading {...headingProps} className="ds-angled-heading__title" aria-label={accessibleTitle ?? fullTitle}>
            {stacked !== true && titleLine(fullTitle, 'ds-angled-heading__title-line--full')}
            {stacked && (
              <>
                {titleLine(lines[0], 'ds-angled-heading__title-line--stacked')}
                {titleLine(lines[1], 'ds-angled-heading__title-line--stacked ds-angled-heading__title-line--second')}
              </>
            )}
            {!stacked && mobileTitleLines && (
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
