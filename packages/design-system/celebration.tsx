import type { CSSProperties } from 'react'
import { CheckIcon, Icon } from './icon'
import './celebration.css'

export const starburstDefaults = {
  easing: 'cubic-bezier(0.12, 0.68, 0.32, 1)',
  duration: 880,
  spread: 90,
  size: 95,
  count: 84,
  stagger: 34,
  fade: 80,
}

export function Celebration({ play = true, settings = starburstDefaults, particleStyles }: {
  play?: boolean
  settings?: typeof starburstDefaults
  particleStyles?: readonly CSSProperties[]
}) {
  const style = {
    '--starburst-duration': `${settings.duration}ms`,
    '--starburst-stagger': `${settings.stagger}ms`,
    '--starburst-easing': settings.easing,
    '--starburst-spread': settings.spread / 100,
    '--starburst-size': settings.size / 100,
    '--starburst-fade': settings.fade / 100,
  } as CSSProperties

  return (
    <div className="ds-celebration" data-playing={play || undefined} aria-hidden="true" style={style}>
      {play && (
        <div className="ds-celebration__burst">
          {Array.from({ length: settings.count }, (_, index) => (
            <span key={index} className="ds-celebration__confetti" style={{ '--confetti-index': index, ...particleStyles?.[index] } as CSSProperties} />
          ))}
        </div>
      )}
      <div className="ds-celebration__badge">
        <Icon icon={CheckIcon} size={44} weight="bold" />
      </div>
    </div>
  )
}
