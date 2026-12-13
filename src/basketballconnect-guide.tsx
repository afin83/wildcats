import { useLayoutEffect } from 'react'
import { ButtonLink } from '../packages/design-system/button'
import { EnvelopeSimpleIcon } from '../packages/design-system/icon'
import { RegistrationHeading } from './registration-heading'
import { sitePages } from './site-pages'
import { sections, registrationScreen, type GuideStep } from './registration-steps'
import './basketballconnect-guide.css'

function RegistrationStep({ step, number }: { step: GuideStep; number: number }) {
  return (
    <li className="registration-guide__step">
      <span aria-hidden="true" className="registration-guide__number text-ds-small font-bold">{number}</span>
      <div className="min-w-0">
        <h3 className="text-ds-lead font-bold"><span className="sr-only">Step {number}. </span>{step.title}</h3>
        <div className="registration-guide__instruction mt-1 text-body">{step.instruction}</div>
      </div>
      <img
        className="registration-guide__screenshot h-auto w-full rounded-xl border border-border-subtle"
        src={registrationScreen(number)}
        alt={step.screenshot.alt}
        width={860}
        height={step.screenshot.height}
        loading="lazy"
        decoding="async"
      />
    </li>
  )
}

export default function BasketballConnectGuide() {
  useLayoutEffect(() => {
    // The guide loads after the browser first attempts to resolve the fragment.
    const sectionId = window.location.hash.slice(1)
    if (sections.some(({ id }) => id === sectionId)) {
      document.getElementById(sectionId)?.scrollIntoView()
    }
  }, [])

  return (
    <div className="registration-guide">
      <div className="registration-guide__heading text-center">
        <RegistrationHeading eyebrow="BasketballConnect" title="Register for a competition" />
      </div>
      <div className="grid gap-10 md:gap-12">
        {sections.map(({ id, title, firstStep, steps }) => (
          <section key={id} id={id} aria-labelledby={`${id}-title`} className="registration-guide__section">
            <h2 id={`${id}-title`} className="mb-3 text-ds-club-intro font-bold">{title}</h2>
            <ol start={firstStep} className="registration-guide__steps" role="list">
              {steps.map((step, index) => <RegistrationStep key={step.title} step={step} number={firstStep + index} />)}
            </ol>
          </section>
        ))}

        <section aria-labelledby="registration-guide-help" className="grid justify-items-center gap-3 rounded-2xl bg-surface-brand px-5 py-8 text-center text-interaction-on-primary sm:p-10">
          <h2 id="registration-guide-help" className="font-club-display text-ds-club-callout font-bold uppercase sm:text-ds-club-section">Need help registering?</h2>
          <p className="max-w-md text-body">We can help you find the right competition or division and answer your registration questions.</p>
          <ButtonLink href={sitePages.contact.path} appearance="inverse" startIcon={EnvelopeSimpleIcon} className="mt-2 w-full sm:w-auto">Contact the Wildcats</ButtonLink>
        </section>
      </div>
    </div>
  )
}
