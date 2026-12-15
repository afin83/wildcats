import { useId, useState, type ReactNode } from 'react'
import { ButtonLink } from '../packages/design-system/button'
import { Icon, InfoIcon } from '../packages/design-system/icon'
import { Modal } from '../packages/design-system/modal'
import contentDivider from './assets/new-players/content-divider.svg'
import { PlayerInfo } from './player-info'
import { calculatorPage } from './age-group-guides'
import { newPlayerPages, sitePages } from './site-pages'
import { teamGroups } from './team-groups'
import { trialRegistration } from './trial-registration'

const ageGroupsByGameDay = new Map<string, string[]>()
for (const { age, gameDay } of teamGroups) {
  const groups = ageGroupsByGameDay.get(gameDay) ?? []
  groups.push(`Under ${age}s`)
  ageGroupsByGameDay.set(gameDay, groups)
}
const formatAgeGroups = new Intl.ListFormat('en-AU')
const gameDayItems = Array.from(ageGroupsByGameDay, ([day, groups]) => `${formatAgeGroups.format(groups)} usually play on ${day}.`)

export function GuideQuestion({ title, children, answerItems, followUp }: { title: string; children?: ReactNode; answerItems?: readonly string[]; followUp?: ReactNode }) {
  return (
    <section className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-4 gap-y-2">
      <span className="text-ds-lead font-bold text-interaction-primary" aria-hidden="true">Q.</span>
      <h3 className="text-ds-lead font-bold">{title}</h3>
      <span className="text-ds-lead font-bold text-interaction-primary" aria-hidden="true">A.</span>
      {children && <p className="text-body">{children}</p>}
      {answerItems && (
        <ul className="col-start-2 list-disc space-y-1 ps-5 text-body" role="list">
          {answerItems.map(item => <li key={item}>{item}</li>)}
        </ul>
      )}
      {followUp && <p className="col-start-2 text-body">{followUp}</p>}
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
        <ButtonLink href={sitePages.signUp.path} size="lg" className="w-full sm:w-auto">Sign up today</ButtonLink>
      </section>
      <img className="justify-self-center" src={contentDivider} width="56" height="8" alt="" />
      <section className="grid gap-14" aria-labelledby="getting-started-title">
        <h2 id="getting-started-title" className="font-club-display text-ds-club-section font-bold uppercase">Getting Started</h2>
        <GuideQuestion title="Where do I start?"
          followUp="We’ll be in touch about available team spots or upcoming tryouts. While places are subject to availability, we’ll do our best to get you playing.">
          Ready to become a Wildcat? Fill out our <a href={sitePages.signUp.path}>Sign up form</a> and we’ll guide you through the next steps.
        </GuideQuestion>
        <GuideQuestion title="What do you need to play?">
          You don’t need much to play basketball. All you need to get started is a basketball and a comfy pair of sneakers or basketball shoes. If you’re choosing a ball, check the{' '}
          <a
            href={calculatorPage.path}
            aria-haspopup="dialog"
            aria-controls={calculatorId}
            onClick={event => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
              event.preventDefault()
              setCalculatorOpen(true)
            }}
          >recommended size for your age group</a>. If you already have one, that’ll do just fine. Once you make a team, you’ll need a club uniform and training jersey.
        </GuideQuestion>
        <GuideQuestion title="How much time and money?">
          Allow about two hours a week, with an hour for training and about an hour for game day. Training times are set at the start of the season. Games run for 40 minutes but can take up to an hour, and are on the same day each week. Our <a href={sitePages.costs.path}>costs guide</a> explains what to budget for.
        </GuideQuestion>
        <GuideQuestion title="How do I join a team?">
          Once you complete the <a href={sitePages.signUp.path}>Sign up form</a>, depending where we are in the season, we’ll either see if there are spots on existing teams that’ll get you playing straight away (we’ll ask you to attend a training session first) or we’ll register you for tryouts.
        </GuideQuestion>
        <GuideQuestion title="How do tryouts work?">
          Before every season we hold tryouts for each age group, they run for an hour where we get players to run some drills and quick games. Our team of coaches are watching to see how everyone plays, evaluating skill level and team fits. We then take this away and put together our teams for the upcoming season. Visit the <a href={newPlayerPages.tryOuts.path}>Tryouts page</a> for more information.
        </GuideQuestion>
        <GuideQuestion title="How do I stay up to date when the season is underway?">
          Use <a href={newPlayerPages.basketballConnect.path}>Basketball Connect</a> to check game times, courts, results and the ladder. For team chats, training updates and messages from your coach, join your team’s Facebook group. Check <a href={sitePages.teams.path}>your team’s page</a> for the group link or ask your coach or team manager.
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

function TryoutsInfo({ children }: { children: ReactNode }) {
  return (
    <div role="note" className="flex w-full items-start gap-3 rounded-xl border border-interaction-primary/20 bg-interaction-primary/5 p-4">
      <Icon icon={InfoIcon} size={24} className="shrink-0 text-interaction-primary" />
      <p className="text-body">{children}</p>
    </div>
  )
}

export function TryoutsPage() {
  return (
    <>
      <section className="grid justify-items-start gap-6" aria-labelledby="next-tryouts-heading">
        <h2 id="next-tryouts-heading" className="font-club-display text-ds-club-section font-bold uppercase">Upcoming tryouts</h2>
        <p className="text-body">We expect tryouts for the winter 2027 season to take place around the Easter school holidays. Dates, times and venues are still to be confirmed. You can register your interest now so we can contact you once the details are ready.</p>
        <TryoutsInfo>We’ll do our best to find the right team for your child. We can’t guarantee a spot because places depend on player numbers.</TryoutsInfo>
        <ButtonLink href={sitePages.signUp.path} size="lg" className="w-full sm:w-auto">Register your interest</ButtonLink>
      </section>
      <img className="justify-self-center" src={contentDivider} width="56" height="8" alt="" />
      <section className="grid gap-6" aria-labelledby="tryouts-heading">
        <h2 id="tryouts-heading" className="font-club-display text-ds-barlow-h3 font-bold uppercase">What to expect at tryouts</h2>
        <p className="text-body sm:text-lead">Tryouts help our coaches find a team where each player can build confidence and develop their game. New and experienced players are welcome.</p>
        <div className="grid gap-2">
          <h3 className="text-ds-lead font-bold">Before you arrive</h3>
          <p className="text-body">Register with the Wildcats for a tryout session once we post the confirmed dates and times. We’ll email you instructions for registering with Basketball Queensland.</p>
          <TryoutsInfo>
            <strong>New players:</strong> To participate in tryouts, you’ll need to pay {trialRegistration.fee} for {trialRegistration.coverDays} days of insurance cover. If you’ve played with the Wildcats before, you won’t need to pay this fee.
          </TryoutsInfo>
        </div>
        <div className="grid gap-2">
          <h3 className="text-ds-lead font-bold">What to bring</h3>
          <p className="text-body">Bring a basketball (try to bring the <a href={calculatorPage.path}>right size ball</a> for your child’s age group, but it’s okay if you can’t), a water bottle and comfortable shoes you can play in.</p>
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
    <>
      <section className="grid justify-items-start gap-6" aria-labelledby="training-and-games-heading">
        <h2 id="training-and-games-heading" className="font-club-display text-ds-barlow-h3 font-bold uppercase">Training and game day</h2>
        <p className="text-body sm:text-lead">Most weeks, Wildcats juniors have one training session and one game. Here’s how to find your team’s schedule, what to pack and what to expect on court.</p>
        <ButtonLink href={sitePages.teams.path} size="lg" className="w-full sm:w-auto">Find your team</ButtonLink>
      </section>
      <img className="justify-self-center" src={contentDivider} width="56" height="8" alt="" />
      <section className="grid gap-14" aria-labelledby="training-questions-heading">
        <h2 id="training-questions-heading" className="font-club-display text-ds-club-section font-bold uppercase">Training</h2>
        <GuideQuestion title="When and where does my team train?">
          Training runs on weekday afternoons. Sessions start between 4pm and 6:30pm and run for an hour. Most teams train at PCYC Redlands on Degen Road, with some sessions at Capalaba State College. See <a href={sitePages.locations.path}>where we train and play</a> for venue details. We share training times and locations when we announce teams. You can also <a href={sitePages.teams.path}>view the current teams</a>.
        </GuideQuestion>
        <GuideQuestion title="Do parents need to attend training?">
          It’s up to you and your child. For U10s to U14s, it’s common for parents to stay and watch. From U16s onwards, many families drop their child off and come back at the end. Some players head straight to training on their own after school, using school buses that stop a short walk from the PCYC. You’re welcome to stay and watch at any age.
        </GuideQuestion>
        <GuideQuestion title="What should I bring to training?">
          For training, you’ll need a water bottle, a basketball and shoes you can run and play in. You can find the recommended ball size using the <a href={calculatorPage.path}>age group calculator</a>. Wear your Wildcats training jersey if you’d like, or come in comfy clothes you can move in. It’s common to see players training in their school sports uniform.
        </GuideQuestion>
      </section>
      <img className="justify-self-center" src={contentDivider} width="56" height="8" alt="" />
      <section className="grid gap-14" aria-labelledby="game-questions-heading">
        <h2 id="game-questions-heading" className="font-club-display text-ds-club-section font-bold uppercase">Games</h2>
        <GuideQuestion title="When are games played?" answerItems={gameDayItems}
          followUp={<>Use the <a href={calculatorPage.path}>age group calculator</a> to find your child’s age group and usual game day.</>} />
        <GuideQuestion title="How do I find my game time and court?">
          Check your team’s fixture in <a href={newPlayerPages.basketballConnect.path}>BasketballConnect</a> for the game time, venue and court. Check your team messages for any updates. Try to arrive 15 minutes before the game starts so you have time to warm up.
        </GuideQuestion>
        <GuideQuestion title="What if I can’t make training or a game?">
          Can’t make it? No worries. Just let us know in your team’s Facebook group as soon as you can. A heads-up is especially helpful on game day, so we have time to find a fill-in if needed and your team can still play.
        </GuideQuestion>
        <GuideQuestion title="What should I wear on game day?">
          Wear your <a href={sitePages.uniforms.path}>Wildcats playing uniform</a> and basketball shoes, and bring a water bottle.
        </GuideQuestion>
        <GuideQuestion title="How long should we allow for a game?">
          Games run for 40 minutes. Allow about an hour at the venue for the warm-up, the game and a quick team chat afterwards.
        </GuideQuestion>
        <GuideQuestion title="Will I be asked to help with scoring?">
          Parents and carers are encouraged to take a turn at the scorebench. You can run the scoreboard or enter scores in the <a href={newPlayerPages.basketballConnect.path}>Basketball Connect app</a>. Ask your team manager if you’d like to help or aren’t sure where to start. Local basketball relies on volunteers, and taking a turn helps keep games running week after week.
        </GuideQuestion>
      </section>
    </>
  )
}
