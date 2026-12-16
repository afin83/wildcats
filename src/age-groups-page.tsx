import { ArrowRightIcon, PlayIcon } from '@phosphor-icons/react'
import { MediaGallery } from './media-gallery'
import { MobileYouTube, useTouchPlayback, type MobilePlayback } from './mobile-youtube'
import gamePoster from './assets/age-groups/u14-game.jpg'
import { GuideQuestion } from './new-to-basketball'
import { ageGroupPages, calculatorPage, photos } from './age-group-guides'
import contentDivider from './assets/new-players/content-divider.svg'
import { Alert } from '../packages/design-system/alert'
import { useRef, useState } from 'react'
import { DateOfBirthPicker } from '../packages/design-system/form-controls'
import calendarDivider from './assets/age-groups/calendar-divider.svg'
import changeDivider from './assets/age-groups/change-divider.svg'
import { competitionAgeGroup } from './competition-age'
import { playerBallSize, playerSeasonGroup } from './player-info'
import { playerInfoSeasons, upcomingPlayerSeasons, type PlayerSeason } from './season-schedule'
import { sitePages } from './site-pages'
import { teamGroups } from './team-groups'
import './age-groups-page.css'

function ageGroupSeasons(birthDate: string, current: PlayerSeason) {
  const currentGroup = competitionAgeGroup(birthDate, current.competitionYear)?.group
  if (!currentGroup) return []

  const currentIndex = teamGroups.indexOf(currentGroup)
  const lastGroup = teamGroups[currentIndex + 2] ?? teamGroups[teamGroups.length - 1]
  const birthYear = Number(birthDate.slice(0, 4))
  const results = []

  for (const season of upcomingPlayerSeasons(current)) {
    if (season.competitionYear - birthYear >= lastGroup.age) break

    const { group } = playerSeasonGroup(birthDate, season)
    if (group) {
      results.push({
        season, group, ball: playerBallSize(group.age),
        accent: (teamGroups.indexOf(group) - currentIndex) % 2 === 0,
      })
    }
  }

  return results
}

function seasonName(season: PlayerSeason, includeSeason = false) {
  const year = season.competitionYear
  const name = season.id === 'summer' ? 'Summer' : 'Winter'
  const years = season.id === 'summer' ? `${year - 1}/${String(year).slice(-2)}` : year
  return `${name}${includeSeason ? ' Season' : ''} ${years}`
}

function ballLabel(ball: string | undefined) {
  if (ball === '6 / 7') return 'Size 6 (girls) / 7 (boys)'
  return ball ? `Size ${ball}` : 'Check with the club'
}

function AgeGroupCalendar({ results, today }: { results: ReturnType<typeof ageGroupSeasons>; today: string }) {
  const tracks: string[] = []
  const years: { year: number; row: number }[] = []
  const firstSeason = results[0].season
  years.push({ year: Number(firstSeason.opening.slice(0, 4)), row: 1 })

  const cards = results.map(({ season, group, ball, accent }, index) => {
    const previous = results[index - 1]
    const movesUp = previous && previous.group !== group
    const ballChanges = movesUp && ball && previous.ball !== ball
    const summer = season.id === 'summer'
    const year = season.competitionYear
    const breakRow = tracks.length + 1
    if (previous) tracks.push('auto')
    const changeRow = tracks.length + 1
    if (movesUp) tracks.push('auto')
    const cardRow = tracks.length + 1
    tracks.push(summer ? 'var(--summer-half)' : 'auto')
    // Each summer card spans January 1, where the next sticky year starts.
    if (summer) {
      years.push({ year, row: cardRow + 1 })
      tracks.push('var(--summer-half)')
    }

    const isCurrent = today >= season.opening && today <= season.end

    return (
      <li key={season.title} className="age-groups__season" data-accent={accent || undefined} role="listitem">
        {previous && (
          <div className="age-groups__break text-caption" style={{ gridRow: breakRow }}>
            {summer ? `September school holidays ${year - 1}` : `Easter school holidays ${year}`}
          </div>
        )}
        {movesUp && (
          <p className="age-groups__change text-ds-caption font-bold" style={{ gridRow: changeRow }}>
            <span>Moves to U{group.age}s</span>
            {ballChanges && (
              <>
                <img src={changeDivider} width="4" height="4" alt="" />
                <span>Ball change: {ballLabel(ball)}</span>
              </>
            )}
          </p>
        )}
        <div className="age-groups__card" data-change={movesUp || undefined} style={{ gridRow: `${cardRow} / span ${summer ? 2 : 1}` }}>
          <div className="grid gap-0.5">
            {isCurrent && <p className="age-groups__current text-ds-caption font-bold">Current season</p>}
            <h3 className="text-body">{seasonName(season, true)} <strong>Under {group.age}s</strong></h3>
          </div>
          <div className="text-caption">
            <p>Ball: {ballLabel(ball)}</p>
            <p>Game days: {group.gameDay}</p>
          </div>
        </div>
      </li>
    )
  })

  return (
    <div className="age-groups__calendar" style={{ gridTemplateRows: tracks.join(' ') }}>
      {years.map(({ year, row }, index) => (
        <div key={year} className="age-groups__year-track" aria-hidden="true" style={{ gridRow: `${row} / ${years[index + 1]?.row ?? tracks.length + 1}` }}>
          <span className="age-groups__year text-caption">{year}</span>
        </div>
      ))}
      <ol className="age-groups__seasons" aria-label="Age groups by season" role="list">{cards}</ol>
    </div>
  )
}

type GroupPage = typeof ageGroupPages[number]

function GuideLink({ page, label }: { page: { path: string; label: string }; label?: string }) {
  return (
    <a href={page.path} className="club-card-link text-ds-body font-bold flex items-center justify-between gap-3 border border-border-subtle p-4 sm:p-6">
      {label ?? page.label}
      <ArrowRightIcon aria-hidden="true" size={24} className="shrink-0" />
    </a>
  )
}

export function AgeGroupsPage() {
  return (
    <>
      <section className="grid gap-6">
        <h2 className="text-section-title">A spot for everyone</h2>
        <p className="text-lead">At Wildcats, we believe everyone should have the chance to learn, play and enjoy basketball, all while making friends and having fun.</p>
        <nav aria-label="Explore age groups" className="grid gap-4 sm:mt-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {ageGroupPages.map(page => <GuideLink key={page.path} page={page} />)}
          </div>
          <GuideLink page={calculatorPage} label="Find your age group" />
        </nav>
      </section>
      <img className="justify-self-center" src={contentDivider} width="56" height="8" alt="" />
      <GuideQuestion title="Is it ever too late to start playing basketball?"
        followUp="We have different divisions for a range of skill levels. Whether you’re picking up a basketball for the first time or you’re an experienced player, we’ll help you find a team that suits you.">
        You can start in any of our age groups. You don’t need to have played since Under 10s to get involved and enjoy the game.
      </GuideQuestion>
      <GuideQuestion title="Can you play in a different age group?"
        followUp={<>Experienced players looking for a challenge may be able to play up an age group. <a href={sitePages.contact.path}>Talk to us</a> about what might suit your child.</>}>
        In some circumstances, yes. For players new to basketball, we can apply for an exemption to play in a younger age group, provided their size and skill level don’t give them an unfair advantage.
      </GuideQuestion>
      <GuideQuestion title="What happens when you move up an age group?">
        It’s normal to feel nervous about moving up. If your child is unsure, ask us about training with an older group or filling in for a game where possible. It’s a chance to meet the coaches and see a few familiar faces when it’s time to move up.
      </GuideQuestion>
    </>
  )
}

function Under14Game() {
  const touch = useTouchPlayback()
  const player = useRef<MobilePlayback>(null)
  const videoId = 'ii_ztE_4fBw'
  const title = 'Wildcats Under 14s Division 2 vs RedCity Roar Under 12s'

  return (
    <>
      <p className="mb-4 text-body">
        Get a feel for game day as our Under 14s Division 2 team takes on the RedCity Roar Under 12s representative team.
        You’ll see some of our more skilled players in action, but you don’t need to play at this level to join the Wildcats.
      </p>
      {touch ? (
        <>
          <button type="button" aria-label={`Play ${title}`} onClick={event => player.current?.play(event.currentTarget)}
            className="relative grid aspect-video w-full cursor-pointer place-items-center overflow-hidden">
            <img className="absolute size-full object-cover" loading="lazy" src={gamePoster} alt="" />
            <span className="relative rounded-full bg-interaction-primary p-4 text-white"><PlayIcon size={28} weight="fill" /></span>
          </button>
          <MobileYouTube ref={player} videoId={videoId} />
        </>
      ) : (
        <iframe className="aspect-video w-full" title={title} loading="lazy"
          src={`https://www.youtube-nocookie.com/embed/${videoId}`}
          referrerPolicy="strict-origin-when-cross-origin"
          allow="encrypted-media; picture-in-picture" allowFullScreen />
      )}
    </>
  )
}

function GroupMedia({ page }: { page: GroupPage }) {
  const { video, hero } = page.guide
  const poster = hero === 'tipoff' ? photos.huddle : photos.tipoff

  return (
    <section className="grid gap-4">
      <h3 className="text-h5">On court with the Wildcats</h3>
      {page.age === 14 ? <Under14Game /> : <MediaGallery label={`${page.label} on court`} items={[
        { ...poster, video },
        photos.drive,
        poster === photos.huddle ? photos.tipoff : photos.huddle,
        photos.shot,
      ]} />}
    </section>
  )
}

export function AgeGroupGuide({ page }: { page: GroupPage }) {
  const { age, gameDay, guide } = page
  return (
    <>
      <section className="grid gap-5">
        <h2 className="text-section-title">{guide.heading}</h2>
        <p className="text-lead">{guide.intro}</p>
      </section>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 bg-surface-highlight p-4 sm:gap-x-8 sm:px-6">
        {[['Training', 'One hour on a weekday afternoon'], ['Games', gameDay], ['Basketball', ballLabel(playerBallSize(age))]].map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-ds-body font-bold text-interaction-primary">{label}</dt>
            <dd className="text-body">{value}</dd>
          </div>
        ))}
      </dl>
      {guide.sections.map(({ title, paragraphs }) => (
        <section key={title} className="grid gap-5">
          <h3 className="text-h5">{title}</h3>
          {paragraphs.map(paragraph => <p key={paragraph} className="text-body">{paragraph}</p>)}
        </section>
      ))}
      <GroupMedia page={page} />
    </>
  )
}

export function AgeGroupCalculator() {
  const { today, current } = playerInfoSeasons()
  const [birthDate, setBirthDate] = useState('')
  const pickerField = useRef<HTMLDivElement>(null)
  const eligibility = birthDate ? playerSeasonGroup(birthDate, current) : undefined
  const guide = ageGroupPages.find(page => page.age === eligibility?.group?.age)
  const results = birthDate ? ageGroupSeasons(birthDate, current) : []
  const firstChange = results.find(({ group }) => group !== eligibility?.group)

  function scrollToPicker() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    pickerField.current?.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'instant' : 'smooth' })
  }

  return (
    <section className="age-groups" aria-labelledby="age-groups-heading">
      <div className="age-groups__intro">
        <h2 id="age-groups-heading" className="text-section-title">Age group calculator</h2>
        <p className="text-lead">Enter your child’s date of birth to see their current age group, which ball to bring and when they’ll move up.</p>
      </div>
      <div className="age-groups__lookup" data-result={birthDate ? '' : undefined}>
        <div className="age-groups__intro">
          <div ref={pickerField} className="age-groups__picker">
            <DateOfBirthPicker label="Player’s date of birth" today={today} value={birthDate} onValueChange={setBirthDate}
              onSelectionComplete={scrollToPicker} />
          </div>
          <div className="age-groups__summary" role="status" aria-atomic="true">
            {eligibility && (
              <Alert>
                {eligibility.group ? (
                  <>
                    <p>Current age group: <strong>Under {eligibility.group.age}s</strong></p>
                    <p>Current ball: <strong>{ballLabel(playerBallSize(eligibility.group.age))}</strong></p>
                    {firstChange && <p>Changes age group: {seasonName(firstChange.season)} to Under {firstChange.group.age}s</p>}
                  </>
                ) : (
                  <>
                    <p>{eligibility.message}</p>
                    {firstChange && <p>First eligible season: {seasonName(firstChange.season)} in Under {firstChange.group.age}s</p>}
                  </>
                )}
              </Alert>
            )}
          </div>
          {guide && <GuideLink page={guide} label={`Explore ${guide.label}`} />}
          {birthDate && (
            <p className="text-caption">
              If you’re new to the game and you’re worried the age group might not be right for your child, please let us know when you register, or <a href={sitePages.contact.path}>contact us</a> to see how we might be able to help.
            </p>
          )}
        </div>
        {results.length > 0 && (
          <div className="age-groups__results">
            <div className="age-groups__divider" aria-hidden="true">
              <img src={calendarDivider} width="741" height="1" alt="" />
            </div>
            <h3 className="text-h5">Upcoming seasons</h3>
            <AgeGroupCalendar results={results} today={today} />
          </div>
        )}
      </div>
    </section>
  )
}
