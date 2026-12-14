import { useEffect, useRef, useState, type CSSProperties } from 'react'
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

const colours = ['#F24E49', '#FFC57E', '#FF9E7D', '#FFD66B', '#8ED2F5', '#0051FF', '#FFFFFF']

function createParticle(_: unknown, index: number): CSSProperties {
  const width = 9 + Math.random() * 13
  return {
    width,
    height: Math.random() < 0.45 ? width : width * 0.42,
    borderRadius: Math.random() < 0.3 ? '50%' : 2,
    backgroundColor: colours[index % colours.length],
    '--drift': `${Math.random() * 100 - 50}vw`,
    '--rise': 0.14 + Math.random() * 0.44,
    '--fall': `${50 + Math.random() * 50}vh`,
    '--spin': `${Math.random() * 1800 - 900}deg`,
    animationDuration: `${2 + Math.random() * 1.6}s`,
    animationDelay: `${420 + Math.random() * 140}ms`,
  } as CSSProperties
}

function Confetti() {
  const origin = useRef<HTMLDivElement>(null)
  const [particles, setParticles] = useState<CSSProperties[]>([])

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)')
    if (!motion.matches || !origin.current) return

    const { x, y } = origin.current.getBoundingClientRect()
    origin.current.style.setProperty('--origin-x', `${x}px`)
    origin.current.style.setProperty('--origin-y', `${y}px`)
    setParticles(Array.from({ length: 90 }, createParticle))

    const clear = () => setParticles([])
    const timeout = window.setTimeout(clear, 4200)
    motion.addEventListener('change', clear)
    return () => {
      window.clearTimeout(timeout)
      motion.removeEventListener('change', clear)
    }
  }, [])

  return (
    <div ref={origin} className="ds-celebration__origin">
      {particles.length > 0 && (
        <div className="ds-celebration__flight">
          {particles.map((style, index) => <span key={index} style={style} />)}
        </div>
      )}
    </div>
  )
}

export function Celebration({ effect = 'starburst', play = true, settings = starburstDefaults, particleStyles }: {
  effect?: 'starburst' | 'confetti'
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
      {play && effect === 'confetti' && <Confetti />}
      {play && effect === 'starburst' && (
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
