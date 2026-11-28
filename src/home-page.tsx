import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { ButtonLink } from '../packages/design-system/button'
import gamePhoto from './assets/home/game-desktop.png'
import voucherPhoto from './assets/home/voucher-game.png'
import playOnMobile from './assets/home/play-on-mobile.svg'
import teamHoverPhoto from './assets/home/team-under-18.png'
import centralLogo from './assets/home/capalaba-central.png'
import cinemasLogo from './assets/home/capalaba-cinemas.png'
import { sitePages } from './site-pages'
import { useReducedMotion } from './use-reduced-motion'
import './home-page.css'

const gallery = [
  { photo: teamHoverPhoto, description: 'Wildcats basketball players on court' },
  { photo: gamePhoto, description: 'Junior basketball players contest a shot at the hoop' },
  { photo: voucherPhoto, description: 'A junior basketball player dribbles past a defender' },
]

const initialPhoto = 1
const desktopFeatureMedia = '(min-width: 68rem)'

const teams = [
  { age: 10, gameDay: 'Saturdays' },
  { age: 12, gameDay: 'Saturdays' },
  { age: 14, gameDay: 'Saturdays' },
  { age: 16, gameDay: 'Friday nights' },
  { age: 18, gameDay: 'Tuesday nights' },
  { age: 21, gameDay: 'Tuesday nights' },
] as const

const sponsors = [
  { name: 'Capalaba Central Shopping Centre', logo: centralLogo, width: 646, height: 233 },
  { name: 'Capalaba Central Cinemas', logo: cinemasLogo, width: 811, height: 183 },
]

const homeButtonClass = 'home-button text-ds-club-action!'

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
    kicker: 'In good hands',
    title: 'Qualified coaches and referees',
    paragraphs: [
      'Our volunteer coaches share a passion for basketball and have completed coaching courses to help players develop their skills, build confidence and reach their potential in a supportive environment.',
      'Our referees, both juniors and adults, undertake structured training to develop their knowledge of the game and ensure competition is fair, safe and enjoyable for everyone.',
    ],
    action: sitePages.newToBasketball.label,
    href: sitePages.newToBasketball.path,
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
      track.scrollLeft = photoPosition(track, initialPhoto)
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
          const step = photoPosition(track, 1) - photoPosition(track, 0)
          if (step > 0) setIndex(Math.min(gallery.length - 1, Math.max(0, Math.round(track.scrollLeft / step))))
        }}
        onKeyDown={event => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
          event.preventDefault()
          const next = Math.min(gallery.length - 1, Math.max(0, index + (event.key === 'ArrowRight' ? 1 : -1)))
          event.currentTarget.scrollLeft = photoPosition(event.currentTarget, next)
        }}
      >
        {gallery.map(({ photo, description }, photoIndex) => (
          <li className="home-gallery__slide" data-active={photoIndex === index || undefined} key={photo}>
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

function HomeHero() {
  const [pageLoaded, setPageLoaded] = useState(() => document.readyState === 'complete')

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

  return (
    <section className="home-hero" aria-labelledby="home-title">
      <div className="home-hero__copy">
        <h1 id="home-title" className="uppercase">
          <span className="home-hero__kicker font-club-hero-copy text-ds-club-hero-kicker min-[68rem]:text-ds-club-intro font-extralight">Capalaba</span>{' '}
          <span className="home-hero__title font-club-display text-ds-club-hero min-[68rem]:text-ds-club-hero-wide font-bold">Wildcats</span>
        </h1>
        <p className="home-hero__intro font-club-hero-copy text-ds-body min-[68rem]:text-ds-club-intro">
          We're a local Redlands basketball club for every ability and ambition. Play, develop and be part of the Wildcats community.
        </p>
        <div className="home-hero__actions">
          <a className="home-voucher" href="https://www.qld.gov.au/recreation/sports/funding/playon/apply">
            <span className="font-club-hero-copy text-ds-club-voucher font-medium uppercase">We accept</span>
            <img src={playOnMobile} width="111" height="31" alt="Play On! Sports Vouchers" />
          </a>
          <ButtonLink className={homeButtonClass} href={sitePages.signUp.path} appearance="inverse">Sign up today!</ButtonLink>
        </div>
      </div>
      <PhotoGallery />
      <div className="home-hero__placeholders" data-page-loaded={pageLoaded || undefined} aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => <div key={index} />)}
      </div>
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

function HomeTeams() {
  return (
    <section className="home-teams" aria-labelledby="home-teams-title">
      <SectionLettering title="Teams." id="home-teams-title" />
      <div className="home-wide home-teams__panel">
        <ul className="home-teams__grid">
          {teams.map(({ age, gameDay }) => (
            <li key={age}>
              <a className="home-team" href={sitePages.teams.path}>
                <img className="home-team__photo" src={teamHoverPhoto} alt="" width="2731" height="4096" loading="lazy" decoding="async" />
                <h3 className="home-team__age font-club-display">
                  <span className="text-ds-club-age min-[64rem]:text-ds-club-age-prefix-wide font-light uppercase">Under</span>{' '}
                  <span className="text-ds-club-age min-[64rem]:text-ds-club-age-wide font-bold">{age}s</span>
                </h3>
                <div className="home-team__details">
                  <div>
                    <p className="text-body">{age === 10 ? 'Mixed teams (boys and girls)' : 'Boys and girls teams'}</p>
                    <p className="home-subdued text-body hidden min-[40rem]:block">Games played on {gameDay}</p>
                  </div>
                  <span className="home-arrow home-arrow--circle" aria-hidden="true" />
                </div>
              </a>
            </li>
          ))}
        </ul>
        <a className="home-teams__help" href={sitePages.newToBasketball.path}>
          <div>
            <h3 className="font-club-display text-ds-club-callout min-[64rem]:text-ds-club-section font-bold uppercase">New &amp; not sure which team?</h3>
            <p className="text-body">Find out the right age group for you and more</p>
          </div>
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
        <h2 id="home-sponsors-title" className="font-club-display text-ds-club-section min-[64rem]:text-ds-club-section-wide font-bold uppercase">Support those that support us</h2>
        <p className="font-club-support text-ds-body">We rely on the support of our volunteers and community sponsors. Supporting those that support us goes a long way.</p>
        <ButtonLink className={homeButtonClass} href={sitePages.contact.path} variant="outline">Support us</ButtonLink>
      </div>
      <div className="home-sponsors__logos">
        {sponsors.map(({ name, logo, width, height }) => (
          <figure className="home-sponsor" key={name}>
            <div className="home-sponsor__plate">
              <img src={logo} alt="" width={width} height={height} loading="lazy" />
            </div>
            <figcaption className="font-club-support text-ds-caption">{name}</figcaption>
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

function HomeCompetition() {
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
                  <h2 className="font-club-display text-ds-club-heading max-[23rem]:text-ds-club-section-wide font-bold uppercase">{title}</h2>
                </div>
                <div className="home-competition__description text-body">
                  {paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                </div>
                <ButtonLink className={homeButtonClass} href={href} variant="outline">{action}</ButtonLink>
              </article>
            ))}
            </div>
          </div>
          <div className="home-competition__media" aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}

function HomeSignup() {
  return (
    <section className="home-signup" aria-labelledby="home-signup-title">
      <h2 id="home-signup-title" className="font-club-display text-ds-club-section-wide min-[64rem]:text-ds-club-heading font-bold uppercase">
        Run wild! <mark className="home-highlight">Sign up</mark> today
      </h2>
      <p className="text-body">Get in on the action and become a Wildcat! Discover the excitement of basketball, make new friends, develop your game and be part of a club that brings out the best in every player.</p>
      <ButtonLink className={homeButtonClass} href={sitePages.signUp.path} appearance="inverse">Sign up to the Wildcats today!</ButtonLink>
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
      <HomeSignup />
    </div>
  )
}
