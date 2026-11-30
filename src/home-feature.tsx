import { CaretLeftIcon, CaretRightIcon, PauseIcon, PlayIcon } from '@phosphor-icons/react'
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ButtonLink, IconButton } from '../packages/design-system/button'
import { firstDribble } from './feature-concepts/first-dribble'
import { fullCourt } from './feature-concepts/full-court'
import { hangTime } from './feature-concepts/hang-time'
import { PencilStrokes } from './feature-concepts/pencil-strokes'
import { theGather } from './feature-concepts/the-huddle'
import { drawFeatureSketch, eraseFeatureSketch, type FeaturePace } from './home-feature-motion'
import { sitePages } from './site-pages'
import { useReducedMotion } from './use-reduced-motion'
import './home-feature.css'

const slides = [
  {
    id: 'first-dribble',
    title: 'Find your',
    emphasis: 'place on court.',
    intro: 'Learn the game and find your team. Junior basketball in Capalaba.',
    action: 'Get started',
    href: sitePages.newToBasketball.path,
    sketch: firstDribble,
  },
  {
    id: 'hang-time',
    title: 'Ready to',
    emphasis: 'play ball?',
    intro: 'New to the Wildcats? Tell us you’re interested in playing and we’ll be in touch about available places.',
    action: sitePages.signUp.label,
    href: sitePages.signUp.path,
    sketch: hangTime,
  },
  {
    id: 'the-gather',
    title: 'Know where',
    emphasis: 'to hit the court.',
    intro: 'Find the courts where the Wildcats train and play.',
    action: 'Find our venues',
    href: sitePages.locations.path,
    sketch: theGather,
  },
  {
    id: 'full-court',
    title: 'Game day',
    emphasis: 'starts here.',
    intro: 'Find the season information your team needs for training and game day.',
    action: 'View our teams',
    href: sitePages.teams.path,
    sketch: fullCourt,
  },
]

const rotationDelay = 8_000
type Frame = { id: number; index: number; pace: FeaturePace }

const FeatureArtwork = memo(function FeatureArtwork({ frame, reduceMotion }: { frame: Frame; reduceMotion: boolean }) {
  const { sketch } = slides[frame.index]
  const svgRef = useRef<SVGSVGElement>(null)

  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!svg || reduceMotion) return
    return drawFeatureSketch(svg, frame.pace)
  }, [frame, reduceMotion])

  return (
    <svg
      className="home-feature__drawing"
      data-drawing={frame.id}
      data-animated={reduceMotion ? undefined : ''}
      ref={svgRef}
      width={sketch.width}
      height={sketch.height}
      viewBox={`0 0 ${sketch.width} ${sketch.height}`}
      aria-hidden="true"
    >
      {sketch.layers.map((layer, index) => (
        <PencilStrokes
          key={layer.role}
          layer={layer}
          timing={sketch.animations?.['one-line'].timing[index]}
        />
      ))}
    </svg>
  )
})

export function HomeFeature() {
  const reduceMotion = useReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const artRef = useRef<HTMLDivElement>(null)
  const requested = useRef(0)
  const take = useRef(0)
  const [frame, setFrame] = useState<Frame>({ id: 0, index: 0, pace: 'auto' })
  const [retiring, setRetiring] = useState<{ frame: Frame; linger: number } | null>(null)
  const [transition, setTransition] = useState<FeaturePace | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focusWithin, setFocusWithin] = useState(false)
  const [onScreen, setOnScreen] = useState(true)
  const [pageVisible, setPageVisible] = useState(() => !document.hidden)
  const slide = slides[frame.index]
  const drawings = retiring && !reduceMotion ? [retiring.frame, frame] : [frame]

  const requestSlide = useCallback((index: number, pace: FeaturePace) => {
    if (index === requested.current) return
    requested.current = index
    // While the current sketch retracts, subsequent clicks update the destination in place.
    setTransition(pending => pending === 'manual' ? pending : pace)
  }, [])

  useLayoutEffect(() => {
    if (!transition) return
    const pace = transition

    function handOff(linger: number) {
      const index = requested.current
      setRetiring(linger > 0 ? { frame, linger } : null)
      setFrame({ id: ++take.current, index, pace })
      setTransition(null)
      setAnnouncement(pace === 'manual' ? `${slides[index].title} ${slides[index].emphasis}` : '')
    }

    const drawing = artRef.current?.querySelector<SVGSVGElement>(`[data-drawing="${frame.id}"]`)
    if (reduceMotion || !drawing) {
      handOff(0)
      return
    }

    const { handoff, linger } = eraseFeatureSketch(drawing, pace)
    const timer = window.setTimeout(() => handOff(linger), handoff)
    return () => window.clearTimeout(timer)
  }, [frame, reduceMotion, transition])

  useEffect(() => {
    if (!retiring) return
    const timer = window.setTimeout(() => setRetiring(null), retiring.linger)
    return () => window.clearTimeout(timer)
  }, [retiring])

  useEffect(() => {
    const section = sectionRef.current
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.intersectionRatio >= 0.2), { threshold: 0.2 })
    if (section) observer.observe(section)

    function updateVisibility() {
      setPageVisible(!document.hidden)
    }

    document.addEventListener('visibilitychange', updateVisibility)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', updateVisibility)
    }
  }, [])

  useEffect(() => {
    if (reduceMotion || paused || hovered || focusWithin || !onScreen || !pageVisible || transition) return
    const timer = window.setTimeout(() => requestSlide((frame.index + 1) % slides.length, 'auto'), rotationDelay)
    return () => window.clearTimeout(timer)
  }, [frame, focusWithin, hovered, onScreen, pageVisible, paused, reduceMotion, requestSlide, transition])

  function step(direction: number) {
    requestSlide((requested.current + direction + slides.length) % slides.length, 'manual')
  }

  return (
    <section
      className="home-feature"
      data-feature={slide.id}
      aria-label="Wildcats highlights"
      aria-roledescription="carousel"
      ref={sectionRef}
      onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true) }}
      onPointerLeave={event => { if (event.pointerType === 'mouse') setHovered(false) }}
      onFocusCapture={() => setFocusWithin(true)}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false)
      }}
    >
      <div className="home-feature__layout">
        <div aria-live="polite" className="sr-only">{announcement}</div>
        <div className="home-feature__copy" key={frame.id}>
          <p className="home-feature__eyebrow text-ds-caption font-bold">Capalaba Wildcats</p>
          <h1 className="home-feature__title font-ui text-ds-display font-extrabold min-[72rem]:text-ds-display-wide">
            {slide.title} <span>{slide.emphasis}</span>
          </h1>
          <p className="home-feature__intro text-body">{slide.intro}</p>
          <ButtonLink href={slide.href} appearance="inverse" size="lg">{slide.action}</ButtonLink>
        </div>
        <div className="home-feature__art" ref={artRef} aria-hidden="true">
          {drawings.map(drawing => <FeatureArtwork key={drawing.id} frame={drawing} reduceMotion={reduceMotion} />)}
        </div>
        <div className="home-feature__controls" role="group" aria-label="Slideshow controls">
          <IconButton appearance="inverse" variant="outline" shape="circle" size="xs" icon={CaretLeftIcon} label="Previous feature" onClick={() => step(-1)} />
          <div className="home-feature__positions">
            {slides.map(({ id, title, emphasis }, index) => (
              <button
                key={id}
                type="button"
                aria-current={frame.index === index ? 'true' : undefined}
                aria-label={`Show ${title} ${emphasis}`}
                onClick={() => requestSlide(index, 'manual')}
              />
            ))}
          </div>
          <IconButton appearance="inverse" variant="outline" shape="circle" size="xs" icon={CaretRightIcon} label="Next feature" onClick={() => step(1)} />
          {!reduceMotion && (
            <IconButton
              appearance="inverse"
              variant="text"
              shape="circle"
              size="xs"
              icon={paused ? PlayIcon : PauseIcon}
              label={paused ? 'Play slideshow' : 'Pause slideshow'}
              onClick={() => setPaused(value => !value)}
            />
          )}
        </div>
      </div>
    </section>
  )
}
