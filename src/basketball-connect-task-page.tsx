import { AppSteps, type AppStep } from './app-steps'
import { ButtonLink } from '../packages/design-system/button'
import { ArrowLeftIcon } from '../packages/design-system/icon'
import { basketballConnectTasks } from './basketball-connect-page'
import { SectionPageLinks } from './new-players-layout'
import { sections, registrationScreen } from './registration-steps'
import { newPlayerPages } from './site-pages'
import { uniformOrderSteps } from './uniform-order-steps'

type Task = typeof basketballConnectTasks[number]
type StepGroup = { id: string; title: string; firstStep: number; steps: AppStep[] }
type Guide = { intro: string } & ({ steps: AppStep[] } | { groups: StepGroup[] })

const registrationGroups = sections.flatMap(({ id, firstStep, steps }) => {
  const screens = steps.map(({ title, screenshot }, index) => ({
    instruction: title,
    screen: registrationScreen(firstStep + index),
    width: 860,
    ...screenshot,
  }))
  if (id === 'participant') {
    return [
      { id: 'getting-started', title: 'Getting started', firstStep, steps: screens.slice(0, 3) },
      { id, title: 'Setting up players', firstStep: firstStep + 3, steps: screens.slice(3) },
    ]
  }
  const title = id === 'payment' ? 'Processing payment' : 'Choosing a competition'
  return [{ id, title, firstStep, steps: screens }]
})

const guides: Record<Task['slug'], Guide> = {
  'getting-started': {
    intro: 'Set up Basketball Connect and add your team to your watchlist so you can find your fixtures quickly.',
    steps: [
      { instruction: 'Download Basketball Connect from the App Store or Google Play.' },
      { instruction: 'Open Basketball Connect.' },
      { instruction: 'Open Draws.' },
      { instruction: 'Tap Add Team.' },
      { instruction: 'Find your Wildcats team and add it to your watchlist.' },
      { instruction: 'Turn on notifications for game changes.' },
    ],
  },
  'paying-fees-and-registrations': {
    intro: 'Register a player, choose the right competition and pay your fees in Basketball Connect.',
    groups: registrationGroups,
  },
  'game-times': {
    intro: 'Check when and where your team plays, follow the score and see the final result.',
    steps: [
      { instruction: 'Open Draws in Basketball Connect.' },
      { instruction: 'Find your team in your watchlist.' },
      { instruction: 'Find the fixture for the game you want to check.' },
      { instruction: 'Check the date, time, venue and court before you leave.' },
      { instruction: 'Follow the live score during the game.' },
      { instruction: 'Check the final result after the game.' },
    ],
  },
  'order-uniforms': {
    intro: 'Find the Capalaba Wildcats shop in Basketball Connect and add the uniform items you need to your cart.',
    steps: uniformOrderSteps,
  },
}

export default function BasketballConnectTaskPage({ task }: { task: Task }) {
  const index = basketballConnectTasks.indexOf(task)
  const guide = guides[task.slug]
  const parent = newPlayerPages.basketballConnect

  return (
    <div className="@container">
      <article className="basketball-connect-task">
        <ButtonLink className="-ms-4.5" href={parent.path} variant="text" size="sm" tone="neutral" startIcon={ArrowLeftIcon}>
          {parent.label}
        </ButtonLink>
        <p className="mt-4 text-body text-interaction-primary uppercase">{parent.title}</p>
        <h1 id="guide-title" className="font-club-display text-ds-club-section font-bold uppercase sm:text-ds-club-section-wide">{task.title}</h1>
        <p className="mt-6 mb-10 text-body sm:text-lead lg:mb-16">{guide.intro}</p>
        <div className="mb-10 space-y-12 lg:mb-24 lg:space-y-20">
          {'groups' in guide ? guide.groups.map(({ id, title, firstStep, steps }) => (
            <section key={id} aria-labelledby={id}>
              <h2 id={id} className="mb-8 border-b border-border-subtle pb-4 text-ds-lead font-bold lg:mb-6">{title}</h2>
              <AppSteps steps={steps} firstStep={firstStep} labelledBy={id} guide />
            </section>
          )) : (
            <AppSteps steps={guide.steps} labelledBy="guide-title" guide />
          )}
        </div>
        <SectionPageLinks previous={basketballConnectTasks[index - 1]} next={basketballConnectTasks[index + 1]} />
      </article>
    </div>
  )
}
