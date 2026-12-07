import { useId, useState } from 'react'
import { Button, ButtonLink, TextButton, TextButtonLink } from '../packages/design-system/button'
import { Modal } from '../packages/design-system/modal'
import courtCircle from './assets/new-players/court-circle.png'
import seasonStripes from './assets/new-players/season-stripes.svg'
import seasonTop from './assets/new-players/season-top.svg'
import { ClubSignup } from './club-signup'
import { PlayerInfo } from './player-info'
import { getTimeline, seasons } from './season-schedule'
import { sitePages } from './site-pages'
import { WildcatsBanner } from './teams-landing-page'
import './new-to-basketball.css'

const joiningTopics: { title: string; description: string; links: { label: string; href?: string }[] }[] = [
  {
    title: 'Brand new or seasoned player',
    description: 'Anyone can play basketball, whatever your height, ability or experience. If you’d like to give it a go, sign up and we’ll help you find the right team for you.',
    links: [{ label: 'Sign up online', href: sitePages.signUp.path }],
  },
  {
    title: 'What do you need?',
    description: 'You don’t need much to play basketball. To get started, you’ll need a club singlet and shorts, a basketball and a pair of comfy sneakers.',
    links: [
      { label: 'Club uniforms', href: sitePages.uniforms.path },
      { label: 'What size ball do I need?' },
    ],
  },
  {
    title: 'What age group?',
    description: 'It can be tricky to work out which age group your child plays in. Our age group calculator can help you find out.',
    links: [{ label: 'Age group calculator' }],
  },
  {
    title: 'How much time and money?',
    description: 'Allow about two hours a week, with an hour for training and about an hour for game day. Training times are set at the start of the season. Games run for 40 minutes and are on the same day each week, though start times can vary. Our costs guide explains what to budget for.',
    links: [
      { label: 'Games and training', href: '#training-and-game-day' },
      { label: 'Costs', href: sitePages.costs.path },
    ],
  },
]

const seasonOverview = [
  { title: 'Summer season', terms: 'School terms 4–1', dates: 'October to March' },
  { title: 'Winter season', terms: 'School terms 2–3', dates: 'April to September' },
]

const seasonStages = [
  { title: 'Tryouts', description: 'One-hour tryouts for each age group help us place players in suitable teams.' },
  { title: 'Grading', description: 'The first four games help place teams in competitive divisions.' },
  { title: 'Season', description: 'Regular season games continue until the school term ends.' },
  { title: 'Break', description: 'Basketball breaks for the June and Christmas school holidays.' },
  { title: 'Season', description: 'The season resumes when school returns.' },
  { title: 'Finals', description: 'The top four teams compete in the finals for gold, silver and bronze.' },
]

const weeklyActivities = [
  {
    title: 'Training',
    description: 'Each week, teams spend an hour training with their coach, developing skills, building confidence and learning to play together. Discover what happens at training and how players grow throughout the season.',
  },
  {
    title: 'Game day',
    description: 'Each week, players come together for a 40-minute competitive game, with parents and carers cheering from the sidelines. From pre-game warm-ups to post-game team chats, find out what to expect on game day.',
  },
]

const sectionHeading = 'font-club-display text-ds-club-section md:text-ds-club-section-wide xl:text-ds-club-heading font-bold uppercase'
const seasonDateFormat = new Intl.DateTimeFormat('en-AU', { dateStyle: 'medium', timeZone: 'UTC' })

function JoiningGuide() {
  const calculatorId = useId()
  const [calculatorOpen, setCalculatorOpen] = useState(false)

  return (
    <div className="new-players-guide">
      <div className="new-players-guide__welcome">
        <section className="new-players-guide__intro" aria-labelledby="joining-guide-title">
          <h2 id="joining-guide-title" className={sectionHeading}>Thinking about club basketball?</h2>
          <p className="text-body md:text-lead">
            Not sure where to start? We’ve answered the most common questions and covered what you need to know before starting club basketball.
          </p>
        </section>
        <div className="new-players-guide__court" aria-hidden="true">
          <img src={courtCircle} width="476" height="476" alt="" />
        </div>
      </div>
      <div className="new-players-guide__topics">
        {joiningTopics.map(({ title, description, links }) => (
          <section key={title} className="grid justify-items-start gap-3">
            <h2 className="text-ds-club-intro font-bold">{title}</h2>
            <p className="text-body">{description}</p>
            <ul className="new-players-guide__links" role="list">
              {links.map(({ label, href }) => (
                <li key={label}>
                  {href ? (
                    <TextButtonLink href={href}>{label}</TextButtonLink>
                  ) : (
                    <TextButton aria-haspopup="dialog" aria-controls={calculatorId} onClick={() => setCalculatorOpen(true)}>{label}</TextButton>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <Modal id={calculatorId} className="player-info-dialog" open={calculatorOpen} onClose={() => setCalculatorOpen(false)} title="Age group calculator">
        <div className="grid gap-5">
          <p>Find your child’s age group, ball size and usual game day for this season and next. The calculator uses their age on 31 December of the competition year.</p>
          <PlayerInfo />
        </div>
      </Modal>
    </div>
  )
}

function BasketballSeasons() {
  const scheduleId = useId()
  const [scheduleOpen, setScheduleOpen] = useState(false)

  return (
    <section className="new-players-seasons" aria-labelledby="basketball-seasons-title">
      <img className="new-players-seasons__top" src={seasonTop} alt="" />
      <div className="new-players-seasons__content">
        <div className="new-players-seasons__summary">
          <div className="grid gap-4">
            <h2 id="basketball-seasons-title" className={sectionHeading}>Basketball seasons</h2>
            <p className="text-body">Juniors can enjoy basketball all year round, with both Summer and Winter seasons.</p>
          </div>
          <dl className="new-players-seasons__calendar">
            {seasonOverview.map(({ title, terms, dates }) => (
              <div key={title}>
                <dt className="text-h6">{title}</dt>
                <dd className="text-body">{terms}</dd>
                <dd className="text-small">{dates}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="new-players-seasons__timeline">
          <h3 className="text-h6">How the season runs</h3>
          <ol className="new-players-seasons__stages" role="list">
            {seasonStages.map(({ title, description }, index) => (
              <li key={description}>
                <span className="new-players-seasons__number font-club-display text-ds-club-season-number-mobile font-bold sm:text-ds-club-season-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <div className="grid content-start gap-1">
                  <h4 className="text-ds-body font-bold">{title}</h4>
                  <p className="text-small">{description}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="new-players-seasons__more">
            <Button className="new-players-seasons__action" size="lg" variant="outline" appearance="inverse" aria-haspopup="dialog" aria-controls={scheduleId} onClick={() => setScheduleOpen(true)}>
              More about our seasons
            </Button>
          </div>
        </div>
        <div className="new-players-seasons__questions">
          <section className="grid content-start gap-3">
            <h3 className="text-ds-club-intro font-bold">Can I join if the season is underway?</h3>
            <p className="text-body">Absolutely, if we have spots available! Complete our sign-up form and we’ll be in touch to discuss your options.</p>
          </section>
          <section className="grid content-start gap-3">
            <h3 className="text-ds-club-intro font-bold">Do we have to play both seasons?</h3>
            <p className="text-body">You can play in either the Summer or Winter season, or both if you like. Choose what works best for your family.</p>
          </section>
          <ButtonLink className="new-players-seasons__action col-span-full justify-self-center" href={sitePages.signUp.path} size="lg" variant="outline" appearance="inverse">
            Sign up online
          </ButtonLink>
        </div>
      </div>
      <img className="new-players-seasons__stripes" src={seasonStripes} alt="" />
      <Modal id={scheduleId} open={scheduleOpen} onClose={() => setScheduleOpen(false)} title="Season schedule">
        <div className="grid gap-6">
          <p className="text-small">Check your team’s fixtures for the game time and venue.</p>
          {seasons.map(season => (
            <section key={season.id} className="grid gap-3">
              <h3 className="text-h6">{season.title}</h3>
              <dl className="grid gap-2">
                {getTimeline(season).map(({ title, dates: [start, end] }) => (
                  <div key={title} className="flex flex-wrap justify-between gap-x-4 text-small">
                    <dt className="font-semibold">{title}</dt>
                    <dd>{seasonDateFormat.formatRange(new Date(start), new Date(end))}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
          <ButtonLink className="justify-self-start" href={sitePages.teams.path} variant="outline">Find your team</ButtonLink>
        </div>
      </Modal>
    </section>
  )
}

export function NewToBasketball() {
  return (
    <div className="new-players-landing">
      <WildcatsBanner title={sitePages.newToBasketball.title} mobileTitleLines={['New', 'Players']} className="new-players-landing__banner" />
      <JoiningGuide />
      <BasketballSeasons />
      <section id="training-and-game-day" className="new-players-training" aria-labelledby="training-and-game-day-title">
        <h2 id="training-and-game-day-title" className={sectionHeading}>Training and game day</h2>
        <div className="new-players-training__activities">
          {weeklyActivities.map(({ title, description }) => (
            <section key={title} className="grid content-start gap-5 lg:gap-8">
              <div className="new-players-training__placeholder" aria-hidden="true" />
              <div className="grid gap-2">
                <h3 className="text-ds-club-intro font-bold">{title}</h3>
                <p className="text-body">{description}</p>
              </div>
            </section>
          ))}
        </div>
        <ButtonLink className="text-center max-sm:w-full" href={sitePages.teams.path} size="lg" variant="outline">
          More about games and training
        </ButtonLink>
      </section>
      <ClubSignup
        className="new-players-landing__signup"
        heading={<>Run wild! <span><mark className="club-signup__highlight">Sign up</mark> today</span></>}
        description="Get in on the action and become a Wildcat! Discover the excitement of basketball, make new friends, develop your game and be part of a club that brings out the best in every player."
        actionLabel="Sign up to the Wildcats today!"
      />
    </div>
  )
}
