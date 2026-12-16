import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { ButtonLink } from '../packages/design-system/button'
import drivePhoto from './assets/home/wildcats-1.jpg'
import layupPhoto from './assets/home/wildcats-2.jpg'
import jerseyPhoto from './assets/home/wildcats-3.jpg'
import teammatesPhoto from './assets/home/wildcats-4.jpg'
import tipoffPhoto from './assets/home/wildcats-5.jpg'
import coachingPhoto from './assets/home/coaching.jpg'
import basketballCover from './assets/home/why-basketball.png'
import juiceCover from './assets/home/special-juice.jpg'
import { MediaDialog } from './media-gallery'
import { MobileYouTube, type MobilePlayback } from './mobile-youtube'
import playOnMobile from './assets/home/play-on-mobile.svg'
import centralLogo from './assets/home/capalaba-central.png'
import cinemasLogo from './assets/home/capalaba-cinemas.png'
import { ClubSignup } from './club-signup'
import { sitePages } from './site-pages'
import { teamGroupPath, teamGroups } from './team-groups'
import { useReducedMotion } from './use-reduced-motion'
import './home-page.css'

const gallery = [
  { photo: jerseyPhoto, description: 'Close-up of a white Capalaba jersey with the number 32' },
  { photo: drivePhoto, description: 'Wildcats player number 80 dribbles past a defender' },
  { photo: layupPhoto, description: 'Two defenders contest a layup by a player in white' },
  { photo: teammatesPhoto, description: 'Three Wildcats teammates in purple walk onto the court' },
  { photo: tipoffPhoto, description: 'Two Wildcats players leap for the ball at tip-off' },
]

const initialPhoto = 2
const mobileSlides = [...gallery, ...gallery, ...gallery]
const desktopFeatureMedia = '(min-width: 68rem)'
const desktopPanelCount = 5
// Wrap to the first photos to fill any empty panels in the last set.
const desktopPhotoSets = Array.from(
  { length: Math.ceil(gallery.length / desktopPanelCount) },
  (_, setIndex) => Array.from({ length: desktopPanelCount }, (_, panel) =>
    gallery[(setIndex * desktopPanelCount + panel) % gallery.length]
  )
)
const canRotate = desktopPhotoSets.length > 1
const desktopPhotoInterval = 6000

const sponsors = [
  { name: 'Capalaba Central Shopping Centre', logo: centralLogo, width: 646, height: 233 },
  { name: 'Capalaba Central Cinemas', logo: cinemasLogo, width: 811, height: 183 },
]

const competitionTopics = [
  {
    id: 'local-competition',
    kicker: 'Close to home',
    title: 'Local competition',
    paragraphs: [
      'All Wildcats teams compete in the RedCity Roar competition, with games played right here in the Redlands across venues in Capalaba PCYC, Cleveland High and Redlands College.',
      "With basketball close to home, it's easy to make game day part of your family's weekend and enjoy being part of the local sporting community.",
    ],
    action: 'Training and game venues',
    href: sitePages.locations.path,
  },
  {
    id: 'year-round-fun',
    kicker: 'Rain or shine',
    title: 'Year round fun',
    paragraphs: [
      'With both summer and winter competitions, basketball keeps kids active, connected and playing the sport they love throughout the year.',
      "Played indoors, there's no standing in the rain, worrying about sunburn or planning around the weather. Just great basketball and comfortable courtside spectating for the whole family.",
    ],
    action: sitePages.newToBasketball.label,
    href: sitePages.newToBasketball.path,
  },
  {
    id: 'coaches-and-referees',
    photo: coachingPhoto,
    kicker: 'In good hands',
    title: 'Qualified coaches and referees',
    paragraphs: [
      'Our volunteer coaches share a passion for basketball and have completed coaching courses to help players develop their skills, build confidence and reach their potential in a supportive environment.',
      'Our referees, both juniors and adults, undertake structured training to develop their knowledge of the game and ensure competition is fair, safe and enjoyable for everyone.',
    ],
    action: sitePages.coaches.label,
    href: sitePages.coaches.path,
  },
]

const competitionScrollSteps = competitionTopics.length - 1
const competitionTabsMedia = '(width < 40rem)'

function PhotoGallery() {
  const trackRef = useRef<HTMLUListElement>(null)
  const [index, setIndex] = useState(initialPhoto)

  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track) return
    const desktop = window.matchMedia(desktopFeatureMedia)

    function showInitialPhoto() {
      if (desktop.matches || !track) return
      track.scrollLeft = photoPosition(track, gallery.length + initialPhoto)
      setIndex(initialPhoto)
    }

    showInitialPhoto()
    desktop.addEventListener('change', showInitialPhoto)
    return () => desktop.removeEventListener('change', showInitialPhoto)
  }, [])

  return (
    <div className="home-gallery" role="group" aria-roledescription="carousel" aria-label="Basketball photos">
      <ul
        className="home-gallery__track"
        ref={trackRef}
        tabIndex={0}
        aria-label="Swipe or use the left and right arrow keys to browse photos"
        onScroll={({ currentTarget: track }) => {
          const step = (photoPosition(track, gallery.length) - photoPosition(track, 0)) / gallery.length
          if (step <= 0) return
          const slide = Math.max(0, Math.min(mobileSlides.length - 1, Math.round(track.scrollLeft / step)))
          const photoIndex = slide % gallery.length
          setIndex(photoIndex)

          // Once a copy snaps into place, return to its identical position in the middle set.
          const middle = gallery.length + photoIndex
          if (slide !== middle && Math.abs(track.scrollLeft - photoPosition(track, slide)) <= 1) {
            track.scrollLeft = photoPosition(track, middle)
          }
        }}
        onKeyDown={event => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
          event.preventDefault()
          const next = gallery.length + index + (event.key === 'ArrowRight' ? 1 : -1)
          event.currentTarget.scrollLeft = photoPosition(event.currentTarget, next)
        }}
      >
        {mobileSlides.map(({ photo, description }, slide) => (
          <li
            className="home-gallery__slide"
            data-active={slide % gallery.length === index || undefined}
            aria-hidden={slide < gallery.length || slide >= 2 * gallery.length || undefined}
            key={slide}
          >
            <img src={photo} alt={description} loading="lazy" decoding="async" draggable={false} />
          </li>
        ))}
      </ul>
      <span className="sr-only" role="status">Photo {index + 1} of {gallery.length}. {gallery[index].description}</span>
    </div>
  )
}

function photoPosition(track: HTMLUListElement, index: number) {
  const slide = track.children[index] as HTMLLIElement
  return slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2
}

function DesktopPhotoGallery() {
  const [pageLoaded, setPageLoaded] = useState(() => !canRotate || document.readyState === 'complete')
  const [rotation, setRotation] = useState<{
    index: number
    target: number
    phase: 'entering' | 'idle' | 'exiting'
  }>({ index: 0, target: 0, phase: canRotate ? 'entering' : 'idle' })
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const reduceMotion = useReducedMotion()
  const { index, target, phase } = rotation

  useEffect(() => {
    if (pageLoaded) return

    const onLoad = () => setPageLoaded(true)
    if (document.readyState === 'complete') {
      onLoad()
      return
    }

    window.addEventListener('load', onLoad, { once: true })
    return () => window.removeEventListener('load', onLoad)
  }, [pageLoaded])

  useLayoutEffect(() => {
    if (reduceMotion && phase !== 'idle') {
      setRotation({ index: target, target, phase: 'idle' })
    }
  }, [phase, reduceMotion, target])

  useEffect(() => {
    if (!canRotate || !pageLoaded || phase !== 'idle' || reduceMotion || hovered || focused) return

    let timer: number
    function scheduleRotation() {
      window.clearTimeout(timer)
      if (document.hidden) return
      timer = window.setTimeout(() => {
        const next = (index + 1) % desktopPhotoSets.length
        setRotation(current => current.phase === 'idle' ? { ...current, target: next, phase: 'exiting' } : current)
      }, desktopPhotoInterval)
    }

    scheduleRotation()
    document.addEventListener('visibilitychange', scheduleRotation)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', scheduleRotation)
    }
  }, [focused, hovered, index, pageLoaded, phase, reduceMotion])

  function selectSet(next: number) {
    setRotation(current => {
      if (reduceMotion) return { index: next, target: next, phase: 'idle' }
      if (next === current.target) return current
      return {
        ...current,
        target: next,
        phase: current.phase === 'idle' ? 'exiting' : current.phase,
      }
    })
  }

  return (
    <div
      className="home-hero__gallery"
      role="group"
      aria-roledescription={canRotate ? 'carousel' : undefined}
      aria-label="Basketball photos"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      }}
    >
      {canRotate && (
        <div className="home-hero__gallery-controls" role="group" aria-label="Photo sets">
          {desktopPhotoSets.map((_, setIndex) => (
            <button
              key={setIndex}
              type="button"
              aria-label={`Show photo set ${setIndex + 1} of ${desktopPhotoSets.length}`}
              aria-pressed={setIndex === target}
              onClick={() => selectSet(setIndex)}
            />
          ))}
        </div>
      )}
      <div
        key={index}
        className="home-hero__gallery-panels"
        data-page-loaded={pageLoaded || undefined}
        data-phase={phase}
        onAnimationEnd={event => {
          const panels = event.currentTarget
          if (event.animationName === 'home-hero-tile-exit' && event.target === panels.children[2]) {
            setRotation(current => ({ ...current, index: current.target, phase: 'entering' }))
          } else if (event.animationName === 'home-hero-tile-enter' && event.target === panels.lastElementChild) {
            setRotation(current => ({ ...current, phase: current.index === current.target ? 'idle' : 'exiting' }))
          }
        }}
      >
        {desktopPhotoSets[index].map(({ photo, description }, panelIndex) => (
          <img
            key={panelIndex}
            src={photo}
            alt={description}
            draggable={false}
          />
        ))}
      </div>
    </div>
  )
}

export function HomeGallery() {
  const [desktop, setDesktop] = useState(() => window.matchMedia(desktopFeatureMedia).matches)

  useEffect(() => {
    const media = window.matchMedia(desktopFeatureMedia)
    const update = () => setDesktop(media.matches)
    media.addEventListener('change', update)
    update()
    return () => media.removeEventListener('change', update)
  }, [])

  return (
    <>
      <PhotoGallery />
      {desktop && <DesktopPhotoGallery />}
    </>
  )
}

const featureVideos = [
  // Temporary until the Why basketball? video is available.
  { alt: 'Why basketball?', subtitle: 'Ask our Wildcats.', src: basketballCover, youtubeId: 'M-6IY1mJJDc' },
  { alt: 'Wildcats Special Juice', src: juiceCover, youtubeId: 'M-6IY1mJJDc' },
]

const videoIds = [...new Set(featureVideos.map(video => video.youtubeId))]

function VideoFeature() {
  const track = useRef<HTMLDivElement>(null)
  const players = useRef(new Map<string, MobilePlayback>())
  const [touch, setTouch] = useState(() => window.matchMedia('(pointer: coarse)').matches)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState<number | null>(null)
  const reducedMotion = useReducedMotion()
  const last = featureVideos.length - 1

  useEffect(() => {
    const pointer = window.matchMedia('(pointer: coarse)')
    const update = () => setTouch(pointer.matches)
    pointer.addEventListener('change', update)
    return () => pointer.removeEventListener('change', update)
  }, [])

  function show(next: number) {
    const row = track.current
    if (row) row.scrollTo({ left: (row.scrollWidth - row.clientWidth) * next / last })
  }

  useEffect(() => {
    if (reducedMotion || playing !== null) return
    const desktop = window.matchMedia(desktopFeatureMedia)
    const timer = window.setInterval(() => {
      if (!desktop.matches || document.hidden || track.current?.parentElement?.matches(':hover, :focus-within')) return
      show((index + 1) % featureVideos.length)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [index, playing, reducedMotion])

  return (
    <section className="home-videos" aria-label="Featured videos" aria-roledescription="carousel">
      <div className="home-videos__track" ref={track} onScroll={({ currentTarget: row }) => {
        setIndex(Math.round(row.scrollLeft * last / (row.scrollWidth - row.clientWidth)))
      }}>
        {featureVideos.map(({ alt, subtitle, src, youtubeId }, i) => (
          <button type="button" key={alt} className="home-videos__card text-caption"
            aria-label={`Play ${alt} ${subtitle ?? ''}`} aria-haspopup={touch ? undefined : 'dialog'}
            onClick={event => {
              const mobile = players.current.get(youtubeId)
              if (mobile) mobile.play(event.currentTarget)
              else setPlaying(i)
            }}>
            <span><strong className="block">{alt}</strong>{subtitle}</span>
            <span className="home-videos__thumbnail">
              <img src={src} alt="" />
            </span>
          </button>
        ))}
      </div>
      <button type="button" className="home-videos__arrow" aria-label="Previous video"
        disabled={index === 0} onClick={() => show(index - 1)} />
      <button type="button" className="home-videos__arrow" aria-label="Next video"
        disabled={index === last} onClick={() => show(index + 1)} />
      {touch && videoIds.map(id => (
        <MobileYouTube key={id} videoId={id} ref={player => {
          if (player) players.current.set(id, player)
          else players.current.delete(id)
        }} />
      ))}
      {playing !== null && <MediaDialog items={featureVideos} label="Featured videos" index={playing}
        onChange={next => {
          setPlaying(next)
          if (next !== null) show(next)
        }} />}
    </section>
  )
}

function HomeHero() {
  return (
    <section className="home-hero" aria-labelledby="home-title">
      <div className="home-hero__copy">
        <h1 id="home-title" className="uppercase">
          <span className="home-hero__kicker text-ds-club-hero-kicker min-[68rem]:text-ds-intro font-extralight">Capalaba</span>{' '}
          <span className="home-hero__title font-club-display text-ds-club-hero min-[68rem]:text-ds-club-hero-wide font-bold">Wildcats</span>
        </h1>
        <p className="home-hero__intro text-ds-body min-[68rem]:text-ds-intro">
          We're a local Redlands basketball club for every ability and ambition. Play, develop and be part of the Wildcats community.
        </p>
        <VideoFeature />
        <div className="home-hero__actions">
          <a className="home-voucher" href={sitePages.costs.path}>
            <span className="text-ds-club-voucher font-medium uppercase">We accept</span>
            <img src={playOnMobile} width="111" height="31" alt="Play On! Sports Vouchers" />
          </a>
          <ButtonLink className="home-hero__button" href={sitePages.signUp.path} appearance="inverse" size="md">Sign up today</ButtonLink>
        </div>
      </div>
      <HomeGallery />
    </section>
  )
}

function SectionLettering({ title, id }: { title: string; id?: string }) {
  return (
    <div className="home-lettering" aria-hidden={id ? undefined : true}>
      <div className="home-lettering__composition">
        <div className="home-lettering__type font-club-display text-ds-club-lettering min-[64rem]:text-ds-club-lettering-wide font-bold italic uppercase">
          {id ? <h2 id={id}>{title}</h2> : <span>{title}</span>}
          <div className="home-lettering__repeat" aria-hidden="true">
            {Array.from({ length: 8 }, (_, index) => <span key={index}>Wildcats</span>)}
          </div>
        </div>
      </div>
    </div>
  )
}

const teamPhotos: Record<number, string> = {
  10: teammatesPhoto,
  12: jerseyPhoto,
  14: drivePhoto,
  16: tipoffPhoto,
  18: layupPhoto,
  21: jerseyPhoto,
}

function HomeTeams() {
  return (
    <section className="home-teams" aria-labelledby="home-teams-title">
      <SectionLettering title="Teams." id="home-teams-title" />
      <div className="home-wide home-teams__panel">
        <ul className="home-teams__grid">
          {teamGroups.map(({ age, gameDay }) => (
            <li key={age}>
              <a className="home-team" href={teamGroupPath(age)}>
                <img className="home-team__photo" src={teamPhotos[age]} alt="" width="928" height="1282" loading="lazy" decoding="async" />
                <h3 className="home-team__age font-club-display">
                  <span className="text-ds-section-loose min-[64rem]:text-ds-section-wide font-light uppercase">Under</span>{' '}
                  <span className="text-ds-section-loose min-[64rem]:text-ds-club-age-wide font-bold">{age}s</span>
                </h3>
                <div className="home-team__details">
                  <div>
                    <p className="text-body">{age === 10 ? 'Mixed teams (boys and girls)' : 'Boys and girls teams'}</p>
                    <p className="text-body hidden min-[40rem]:block">Games played on {gameDay}</p>
                  </div>
                  <span className="home-arrow home-arrow--circle" aria-hidden="true" />
                </div>
              </a>
            </li>
          ))}
        </ul>
        <a className="home-teams__help w-full text-start" href={sitePages.newToBasketball.path}>
          <span>
            <span className="mb-2 block text-callout min-[64rem]:text-ds-section">New &amp; not sure which team?</span>
            <span className="block text-body">Find out the right age group for you and more</span>
          </span>
          <span className="home-arrow" aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}

function HomeSponsors() {
  return (
    <section className="home-narrow home-sponsors" aria-labelledby="home-sponsors-title">
      <div className="home-sponsors__copy">
        <h2 id="home-sponsors-title" className="text-section min-[64rem]:text-ds-section-wide">Support those that support us</h2>
        <p className="text-body">We rely on the support of our volunteers and community sponsors. Supporting those that support us goes a long way.</p>
        <ButtonLink size="action" href={sitePages.contact.path} variant="outline">Support us</ButtonLink>
      </div>
      <div className="home-sponsors__logos">
        {sponsors.map(({ name, logo, width, height }) => (
          <figure className="home-sponsor" key={name}>
            <div className="home-sponsor__plate">
              <img src={logo} alt="" width={width} height={height} loading="lazy" />
            </div>
            <figcaption className="text-caption">{name}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

function readCompetitionScroll(track: HTMLDivElement, stage: HTMLDivElement) {
  const trackBounds = track.getBoundingClientRect()
  const distance = trackBounds.height - stage.getBoundingClientRect().height
  return {
    offset: Number.parseFloat(getComputedStyle(stage).top) - trackBounds.top,
    step: distance / competitionScrollSteps,
  }
}

export function HomeCompetition() {
  const trackRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const controlsRef = useRef<HTMLDivElement>(null)
  const swipeStart = useRef<{ x: number; y: number } | null>(null)
  const [activeTopic, setActiveTopic] = useState(0)
  const [stageFits, setStageFits] = useState(false)
  const reduceMotion = useReducedMotion()
  const scrollDriven = stageFits && !reduceMotion

  useLayoutEffect(() => {
    const controls = controlsRef.current
    const topics = controls?.parentElement
    if (!controls || !topics) return

    const mobile = window.matchMedia(competitionTabsMedia)
    let frame = 0

    const updatePosition = () => {
      if (!mobile.matches) {
        delete controls.dataset.stickyState
        return
      }

      const inset = Number.parseFloat(getComputedStyle(controls).top)
      const { top, bottom } = topics.getBoundingClientRect()

      if (top > inset) {
        delete controls.dataset.stickyState
      } else {
        controls.dataset.stickyState = bottom < inset + controls.offsetHeight ? 'end' : 'pinned'
      }
    }

    const scheduleUpdate = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        updatePosition()
      })
    }

    const observer = new ResizeObserver(scheduleUpdate)
    observer.observe(topics)
    observer.observe(controls)
    mobile.addEventListener('change', scheduleUpdate)
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    updatePosition()
    return () => {
      observer.disconnect()
      mobile.removeEventListener('change', scheduleUpdate)
      window.removeEventListener('scroll', scheduleUpdate)
      window.cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const desktop = window.matchMedia('(min-width: 64rem)')

    const measureStage = () => {
      const inset = (window.innerHeight - stage.offsetHeight) / 2
      stage.style.setProperty('--competition-pin-inset', `${inset}px`)
      setStageFits(desktop.matches && inset >= 16)
    }

    const observer = new ResizeObserver(measureStage)
    observer.observe(stage)
    window.addEventListener('resize', measureStage)
    measureStage()
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measureStage)
    }
  }, [])

  useEffect(() => {
    const track = trackRef.current
    const stage = stageRef.current
    if (!scrollDriven || !track || !stage) return
    let frame = 0

    const scheduleUpdate = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        const { offset, step } = readCompetitionScroll(track, stage)
        if (step <= 0) return
        const index = Math.round(offset / step)
        setActiveTopic(Math.max(0, Math.min(competitionScrollSteps, index)))
      })
    }

    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    scheduleUpdate()
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
    }
  }, [scrollDriven])

  function selectTopic(index: number) {
    setActiveTopic(index)
    const track = trackRef.current
    const stage = stageRef.current
    if (!scrollDriven || !track || !stage) return

    const { offset, step } = readCompetitionScroll(track, stage)
    window.scrollBy({ top: index * step - offset, behavior: 'instant' })
  }

  return (
    <section className="home-competition" aria-label="Why play with the Wildcats">
      <SectionLettering title="Why." />
      <div
        className="home-competition__track"
        ref={trackRef}
        data-scroll-driven={scrollDriven || undefined}
        style={{ '--competition-scroll-steps': competitionScrollSteps } as CSSProperties}
      >
        <div className="home-narrow home-competition__layout" ref={stageRef}>
          <div className="home-competition__topics">
            <div className="home-competition__controls" ref={controlsRef} role="group" aria-label="Competition topics">
              {competitionTopics.map(({ id, title }, index) => (
                <button
                  key={id}
                  type="button"
                  aria-label={title}
                  aria-pressed={index === activeTopic}
                  aria-controls={`competition-${id}`}
                  title={title}
                  onClick={() => {
                    if (index !== activeTopic && controlsRef.current?.dataset.stickyState === 'pinned') {
                      stageRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
                    }
                    selectTopic(index)
                  }}
                >
                  <span>{['Local', 'All year', 'Coaches'][index]}</span>
                </button>
              ))}
            </div>
            <div
              className="home-competition__slides"
              onTouchStart={event => {
                const touch = event.touches[0]
                swipeStart.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null
              }}
              onTouchCancel={() => { swipeStart.current = null }}
              onTouchEnd={event => {
                const start = swipeStart.current
                swipeStart.current = null
                if (!start || !window.matchMedia(competitionTabsMedia).matches) return
                const touch = event.changedTouches[0]
                const dx = touch.clientX - start.x
                const dy = touch.clientY - start.y
                if (Math.abs(dx) < 48 || Math.abs(dx) < 1.5 * Math.abs(dy)) return
                const next = activeTopic + (dx < 0 ? 1 : -1)
                if (next >= 0 && next < competitionTopics.length) selectTopic(next)
              }}
            >
            {competitionTopics.map(({ id, kicker, title, paragraphs, action, href }, index) => (
              <article
                key={id}
                id={`competition-${id}`}
                className="home-competition__copy"
                data-active={index === activeTopic || undefined}
                inert={index !== activeTopic}
              >
                <div>
                  <p className="font-club-display text-ds-club-kicker font-light uppercase text-primary-main">{kicker}</p>
                  <h2 className="text-feature max-[23rem]:text-ds-section-wide">{title}</h2>
                </div>
                <div className="home-competition__description text-body">
                  {paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                </div>
                <ButtonLink size="action" href={href} variant="outline">{action}</ButtonLink>
              </article>
            ))}
            </div>
          </div>
          <div className="home-competition__media relative" aria-hidden="true">
            {competitionTopics[activeTopic].photo && (
              <img className="absolute inset-0 size-full object-cover" src={competitionTopics[activeTopic].photo} alt="" />
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default function HomePage() {
  return (
    <div className="wildcats-home">
      <HomeHero />
      <HomeTeams />
      <HomeSponsors />
      <HomeCompetition />
      <ClubSignup />
    </div>
  )
}
