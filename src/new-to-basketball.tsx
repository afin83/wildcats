import { useEffect, useId, useRef, useState } from 'react'
import { IconButton } from '../packages/design-system/button'
import { CaretRightIcon, Icon, InfoIcon } from '../packages/design-system/icon'
import { Modal } from '../packages/design-system/modal'
import { Tabs } from '../packages/design-system/tabs'
import { getTimeline, seasons, type DateRange, type Season } from './season-schedule'
import { sitePages } from './site-pages'
import { useReducedMotion } from './use-reduced-motion'
import './new-to-basketball.css'

const details = {
  tryouts: {
    title: 'How tryouts work',
    text: 'Tryouts give coaches a chance to meet players and see them take part in drills and short games. Bring a water bottle and shoes you can play in. The club will share the session for your age group and let you know what happens next.',
  },
  grading: {
    title: 'How grading works',
    text: 'Your team plays four grading games. RedCity Roar reviews how teams perform and can move them between divisions so they play against teams of a similar level.',
  },
  regularSeason: {
    title: 'The regular season',
    text: 'After grading, your team begins playing regular games in its division. Results count towards the ladder, which ranks teams in that division. Check your team’s fixture for the time and venue each week.',
  },
  restart: {
    title: 'Returning after the break',
    text: 'Games resume after the school holidays and regular-season results continue to count towards the ladder. Check the new fixtures and confirm your training time with your coach before you return.',
  },
  finals: {
    title: 'How finals work',
    text: 'The top four teams on the ladder qualify for finals. In round 1, the first-placed team plays fourth and the second-placed team plays third.',
  },
  medals: {
    title: 'Finals round 2',
    text: 'The two winners from round 1 play for gold. The two teams that lost in round 1 play for bronze.',
  },
}

type InfoTopic = keyof typeof details

const dateFormat = new Intl.DateTimeFormat('en-AU', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

function formatDates([start, end]: DateRange) {
  return dateFormat.formatRange(new Date(start), new Date(end))
}

function SeasonTimeline({ season }: { season: Season }) {
  const timeline = useRef<HTMLOListElement>(null)
  const dialogId = useId()
  const reducedMotion = useReducedMotion()
  const [info, setInfo] = useState<{ topic: InfoTopic; open: boolean }>({ topic: 'tryouts', open: false })

  useEffect(() => {
    if (!timeline.current || reducedMotion || !('IntersectionObserver' in window)) return
    const entries = Array.from(timeline.current.querySelectorAll<HTMLElement>('[data-timeline-entry]'))
      .filter(entry => entry.getBoundingClientRect().top >= window.innerHeight)

    const observer = new IntersectionObserver(changes => {
      for (const { isIntersecting, target } of changes) {
        if (!isIntersecting) continue
        target.setAttribute('data-revealed', '')
        target.removeAttribute('data-pending')
        observer.unobserve(target)
      }
    })

    for (const entry of entries) {
      entry.setAttribute('data-pending', '')
      observer.observe(entry)
    }
    return () => {
      observer.disconnect()
      for (const entry of entries) {
        entry.removeAttribute('data-pending')
        entry.removeAttribute('data-revealed')
      }
    }
  }, [reducedMotion])

  function infoButton(topic: InfoTopic, label: string) {
    return (
      <IconButton
        icon={InfoIcon}
        label={label}
        size="xs"
        variant="text"
        shape="circle"
        aria-haspopup="dialog"
        aria-controls={dialogId}
        onClick={() => setInfo({ topic, open: true })}
      />
    )
  }

  return (
    <>
      <h3 className="season-timeline-title">{season.title}</h3>
      <p className="season-timeline-note">
        These guide dates follow Queensland state school terms. Check your team’s game day, time and venue in{' '}
        <a href="https://www.queensland.basketball/resources/basketball-connect">BasketballConnect</a>.
      </p>
      <ol ref={timeline} className="season-timeline" role="list" aria-label={`${season.title} timeline`}>
        {getTimeline(season).map(stage => (
          <li key={stage.title} className="season-timeline-stage" data-break={stage.info ? undefined : ''}>
            <div
              className="season-timeline-card"
              data-stage={stage.info}
              data-theme={stage.info === 'tryouts' || stage.info === 'grading' ? 'light' : undefined}
              data-timeline-entry
            >
              <div className="season-timeline-stage-heading">
                <div>
                  <h4>{stage.title}</h4>
                  <p className="season-timeline-date">{formatDates(stage.dates)}</p>
                </div>
                {stage.info && infoButton(stage.info, `About ${stage.title.toLowerCase()}`)}
              </div>
              {stage.rounds && (
                <ol className="season-timeline-rounds" role="list">
                  {stage.rounds.map(round => (
                    <li key={round.label} className="season-timeline-round">
                      <span>{round.label}</span>
                      <div className="season-timeline-round-details">
                        <span className="season-timeline-date">{formatDates(round.dates)}</span>
                        {round.info && infoButton(round.info, 'About finals round 2')}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </li>
        ))}
      </ol>
      <Modal
        id={dialogId}
        open={info.open}
        onClose={() => setInfo(current => ({ ...current, open: false }))}
        title={details[info.topic].title}
      >
        <p>{details[info.topic].text}</p>
      </Modal>
    </>
  )
}

const quickLinks = [sitePages.costs, sitePages.uniforms, sitePages.training, sitePages.locations]

export function NewToBasketball() {
  const [activeSeason, setActiveSeason] = useState<Season['id']>('summer')

  return (
    <div className="new-player-guide">
      <p className="new-player-guide-intro text-body">{sitePages.newToBasketball.intro}</p>
      <section aria-labelledby="season-heading" className="new-player-guide-schedule">
        <h2 id="season-heading">What a season looks like</h2>
        <p>
          Wildcats basketball runs year-round, with a summer season from October to March and a winter season from April to September.
          Games pause during the school holidays.
        </p>
        <Tabs
          label="Season schedule"
          value={activeSeason}
          onValueChange={setActiveSeason}
          tabs={seasons.map(season => ({
            value: season.id,
            label: season.label,
            content: season.id === activeSeason ? <SeasonTimeline season={season} /> : null,
          }))}
        />
      </section>
      <aside aria-labelledby="quick-links-heading" className="new-player-guide-links">
        <h2 id="quick-links-heading">Quick links</h2>
        <ul role="list">
          {quickLinks.map(({ label, path }) => (
            <li key={path}>
              <a href={path}>
                {label}
                <Icon icon={CaretRightIcon} />
              </a>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}
