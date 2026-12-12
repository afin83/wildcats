import { useId, useState, type ReactNode } from 'react'
import { ButtonLink, TextButtonLink } from '../packages/design-system/button'
import { Modal } from '../packages/design-system/modal'
import contentDivider from './assets/new-players/content-divider.svg'
import { PlayerInfo } from './player-info'
import { newPlayerPages, sitePages } from './site-pages'
import './new-to-basketball.css'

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

function GuideQuestion({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-4 gap-y-2">
      <span className="text-ds-lead font-bold text-interaction-primary" aria-hidden="true">Q.</span>
      <h3 className="text-ds-lead font-bold">{title}</h3>
      <span className="text-ds-lead font-bold text-interaction-primary" aria-hidden="true">A.</span>
      <p className="new-players-guide__answer text-body">{children}</p>
    </section>
  )
}

export function NewPlayersGuide() {
  const calculatorId = useId()
  const [calculatorOpen, setCalculatorOpen] = useState(false)

  return (
    <>
      <section className="grid justify-items-start gap-6" aria-labelledby="joining-guide-title">
        <h2 id="joining-guide-title" className="font-club-display text-ds-barlow-h3 font-bold uppercase">Brand new or seasoned player?</h2>
        <p className="text-body sm:text-lead">
          Anyone can play basketball, whatever your height, ability or experience. If you’d like to give it a go, sign up and we’ll help you find the right team for you.
        </p>
        <ButtonLink href={sitePages.signUp.path} size="lg">Sign up today</ButtonLink>
      </section>
      <img className="justify-self-center" src={contentDivider} width="56" height="8" alt="" />
      <section className="grid gap-14" aria-labelledby="getting-started-title">
        <h2 id="getting-started-title" className="font-club-display text-ds-club-section font-bold uppercase">Getting Started</h2>
        <GuideQuestion title="Where do I start?">
          The first step is to complete our <a href={sitePages.signUp.path}>Sign up form</a>, this gives us the information we need to get everything underway. Once you’ve filled that out we’ll guide you through the next steps.
        </GuideQuestion>
        <GuideQuestion title="What do you need to play?">
          You don’t need much to play basketball. To start you need a basketball (make sure to get the <button type="button" aria-haspopup="dialog" aria-controls={calculatorId} onClick={() => setCalculatorOpen(true)}>right size ball</button>) and a comfy pair of sneakers or basketball shoes. If you’re trying out this is all you need, once you make a team you’ll need to get a club uniform and training jersey.
        </GuideQuestion>
        <GuideQuestion title="How much time and money?">
          Allow about two hours a week, with an hour for training and about an hour for game day. Training times are set at the start of the season. Games run for 40 minutes but can take up to an hour, and are on the same day each week. Our <a href={sitePages.costs.path}>costs guide</a> explains what to budget for.
        </GuideQuestion>
        <GuideQuestion title="How do I join a team?">
          Once you complete the <a href={sitePages.signUp.path}>Sign up form</a>, depending where we are in the season, we’ll either see if there are spots on existing teams that’ll get you playing straight away (we’ll ask you to attend a training session first) or we’ll register you for tryouts.
        </GuideQuestion>
        <GuideQuestion title="How do tryouts work?">
          Before every season we hold tryouts for each age group, they run for an hour where we get players to run some drills and quick games. Our team of coaches are watching to see how everyone plays, evaluating skill level and team fits. We then take this away and put together our teams for the upcoming season.
        </GuideQuestion>
      </section>
      <img className="justify-self-center" src={contentDivider} width="56" height="8" alt="" />
      <section className="grid gap-14" aria-labelledby="on-a-team-title">
        <h2 id="on-a-team-title" className="font-club-display text-ds-club-section font-bold uppercase">I’m on a team, now what?</h2>
        <GuideQuestion title="Registration and fees">
          We found you a spot on an existing team or you made a team from tryouts. We’ll send you an email with all the instructions, you’ll need to register with Basketball Queensland
        </GuideQuestion>
      </section>
      <Modal id={calculatorId} className="player-info-dialog" open={calculatorOpen} onClose={() => setCalculatorOpen(false)} title="Age group calculator">
        <div className="grid gap-5">
          <p>Find your child’s age group, ball size and usual game day for this season and next. The calculator uses their age on 31 December of the competition year.</p>
          <PlayerInfo />
        </div>
      </Modal>
    </>
  )
}

export function TryoutsPage() {
  return (
    <>
      <section className="grid justify-items-start gap-6" aria-labelledby="next-tryouts-heading">
        <h2 id="next-tryouts-heading" className="font-club-display text-ds-club-section font-bold uppercase">Upcoming tryouts</h2>
        <p className="text-body">We expect tryouts for the winter 2027 season to take place around the Easter school holidays. Dates, times and venues are still to be confirmed. You can register your interest now so we can contact you once the details are ready.</p>
        <ButtonLink href={sitePages.signUp.path} size="lg">Register your interest</ButtonLink>
      </section>
      <img className="justify-self-center" src={contentDivider} width="56" height="8" alt="" />
      <section className="grid gap-6" aria-labelledby="tryouts-heading">
        <h2 id="tryouts-heading" className="font-club-display text-ds-barlow-h3 font-bold uppercase">What to expect at tryouts</h2>
        <p className="text-body sm:text-lead">Tryouts help our coaches find a team where each player can build confidence and develop their game. New and experienced players are welcome.</p>
        <div className="grid gap-2">
          <h3 className="text-ds-lead font-bold">Before you arrive</h3>
          <p className="text-body">Register with the Wildcats for a tryout session once we post the confirmed dates and times. You’ll also need to register with Basketball Queensland and pay the required fees for player insurance before you can try out. We’ll email you all the details after you register for a session.</p>
        </div>
        <div className="grid gap-2">
          <h3 className="text-ds-lead font-bold">What to bring</h3>
          <p className="text-body">Bring a basketball (try to bring the <a href={newPlayerPages.ageGroups.path} className="text-interaction-link underline underline-offset-2 hover:text-interaction-link-hover">right size ball</a> for your child’s age group, but it’s okay if you can’t), a water bottle and comfortable shoes you can play in.</p>
          <p className="text-body">Wear comfortable sports clothes you can move freely in. If you already play for the Wildcats, wear your club uniform.</p>
        </div>
        <div className="grid gap-2">
          <h3 className="text-ds-lead font-bold">On the court</h3>
          <p className="text-body">Allow about an hour for drills and short games. Give each activity a go and play with your teammates. The coaches use the session to see how players handle the ball, work together and respond to instructions.</p>
        </div>
        <div className="grid gap-2">
          <h3 className="text-ds-lead font-bold">After tryouts</h3>
          <p className="text-body">Coaches use what they’ve seen to put teams together for the season. If we can offer you a place, we’ll get in touch with the next steps for joining your team.</p>
        </div>
      </section>
      <img className="justify-self-center" src={contentDivider} width="56" height="8" alt="" />
      <section className="grid gap-14" aria-labelledby="tryouts-questions-heading">
        <h2 id="tryouts-questions-heading" className="font-club-display text-ds-club-section font-bold uppercase">Can’t get to tryouts?</h2>
        <GuideQuestion title="What if I can’t make tryouts?">
          That’s okay. Please still <a href={sitePages.signUp.path}>register your interest</a> and let us know in the Additional information field that you can’t attend. If you’ve played before, tell us where you played and at what level, such as school, social basketball or your previous club and division. If you’re new to basketball, just let us know you’re starting out. That helps us look for a team that suits you.
        </GuideQuestion>
        <GuideQuestion title="What if I missed tryouts?">
          You can still get in touch. If you’ve already registered, <a href={sitePages.contact.path}>contact us</a> so we can follow up. If you haven’t, <a href={sitePages.signUp.path}>register your interest</a> and mention that you missed tryouts. We’ll check which teams have room and do our best to find you a spot.
        </GuideQuestion>
      </section>
    </>
  )
}

export function TrainingAndGamesPage() {
  return (
    <section className="grid justify-items-start gap-6" aria-labelledby="training-and-games-heading">
      <h2 id="training-and-games-heading" className="font-club-display text-ds-barlow-h3 font-bold uppercase">Training and game day</h2>
      {weeklyActivities.map(({ title, description }) => (
        <section key={title} className="grid gap-2">
          <h3 className="text-ds-club-intro font-bold">{title}</h3>
          <p className="text-body">{description}</p>
        </section>
      ))}
      <TextButtonLink href={sitePages.locations.path}>Where we train and play</TextButtonLink>
      <TextButtonLink href={sitePages.teams.path}>Find your team’s training and game details</TextButtonLink>
    </section>
  )
}
