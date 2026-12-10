import { useLayoutEffect, type ReactNode } from 'react'
import { ButtonLink } from '../packages/design-system/button'
import { EnvelopeSimpleIcon } from '../packages/design-system/icon'
import { RegistrationHeading } from './registration-heading'
import { sitePages } from './site-pages'
import './basketballconnect-guide.css'

const screenshots = import.meta.glob<string>('./assets/basketballconnect-registration/step-*.jpg', { eager: true, import: 'default' })

type GuideStep = {
  title: string
  instruction: ReactNode
  screenshot: { alt: string; height: number }
}

const sections: { id: string; title: string; firstStep: number; steps: GuideStep[] }[] = [
  {
    id: 'participant', title: 'Set up the participant', firstStep: 1,
    steps: [
      {
        title: 'Open the More menu',
        instruction: <>Open the BasketballConnect app and tap <strong>More</strong> (the three dots at the bottom right).</>,
        screenshot: { alt: 'Home screen with More outlined in the bottom tab bar.', height: 1741 },
      },
      {
        title: 'Start registration',
        instruction: <>In the More menu, tap <strong>Register</strong>.</>,
        screenshot: { alt: 'More menu with the Register row outlined.', height: 1746 },
      },
      {
        title: 'Select or add a participant',
        instruction: <>Choose the participant’s existing profile if they have one. For a first-time registration without a profile, tap <strong>+ New Participant Registration</strong>.</>,
        screenshot: { alt: 'Participant selector with an existing profile above the outlined New Participant Registration button.', height: 1730 },
      },
      {
        title: 'Choose who you’re registering',
        instruction: <>Select yourself, a family member or someone outside your family. Your choice determines whether BasketballConnect links the participant to your account.</>,
        screenshot: { alt: 'Three registration options for yourself, a family member or someone outside your family.', height: 1584 },
      },
      {
        title: 'Enter the participant’s details',
        instruction: <>Fill in the required fields for the person who’ll take part, including their name and date of birth.</>,
        screenshot: { alt: 'Participant form with fields for gender, name, birth date and contact mobile.', height: 1747 },
      },
      {
        title: 'Finish the participant form',
        instruction: <>Scroll down and complete the remaining required fields, then tap <strong>Next</strong>.</>,
        screenshot: { alt: 'Address and parent or guardian fields with Next outlined at the bottom right.', height: 1742 },
      },
    ],
  },
  {
    id: 'competition', title: 'Choose a competition', firstStep: 7,
    steps: [
      {
        title: 'Find your competition',
        instruction: <>Search by postcode, or tap the arrow under <strong>Organisation Name</strong> to browse clubs and associations.</>,
        screenshot: { alt: 'Find a Competition screen with a postcode field and the organisation dropdown arrow outlined.', height: 1733 },
      },
      {
        title: 'Select the club or association',
        instruction: <>Choose the organisation running your competition. For a Wildcats registration, look for <strong>Capalaba Wildcats Basketball Club</strong> in the list.</>,
        screenshot: { alt: 'Organisation dropdown showing Capalaba Wildcats Basketball Club among other clubs and associations.', height: 1746 },
      },
      {
        title: 'Select the competition',
        instruction: <>Tap the competition you’re joining in the list of registrations currently open for that organisation.</>,
        screenshot: { alt: 'Example list of open competitions with dates for each registration window.', height: 1743 },
      },
      {
        title: 'Choose a Basketball Queensland membership',
        instruction: <>Select the <strong>BQ Membership</strong> that fits your role, such as Player U10, Player, Coach or Official.</>,
        screenshot: { alt: 'Membership Details screen with the checkbox for the example Player U10 membership outlined.', height: 1742 },
      },
      {
        title: 'Choose your division',
        instruction: (
          <>
            <p>Select your division from the dropdown. BasketballConnect shows options based on the participant’s date of birth and gender.</p>
            <p>Some clubs or associations let you select more than one division. Divisions with limited places disappear when they’re full.</p>
          </>
        ),
        screenshot: { alt: 'Registration Divisions dropdown outlined with U11 Boys shown as an example.', height: 1743 },
      },
      {
        title: 'Add your competition and membership',
        instruction: <>Scroll past the competition information and tap <strong>Add Competition and Membership</strong>.</>,
        screenshot: { alt: 'Add Competition and Membership button outlined below the competition information.', height: 1738 },
      },
      {
        title: 'Complete the competition questions',
        instruction: <>Answer the required questions, then tap <strong>Add Competition and Membership</strong> again.</>,
        screenshot: { alt: 'Competition questions followed by the outlined Add Competition and Membership button.', height: 1753 },
      },
    ],
  },
  {
    id: 'payment', title: 'Review and pay', firstStep: 14,
    steps: [
      {
        title: 'Choose how to pay',
        instruction: <>Check the order summary. If the organisation offers instalments, choose between paying upfront and paying by instalments.</>,
        screenshot: { alt: 'Order summary with the upfront and instalment payment options outlined.', height: 1738 },
      },
      {
        title: 'Review instalments and apply any discount',
        instruction: <>If you choose instalments, check the payment dates and amounts. Use <strong>Add Discount Code</strong> or <strong>Add Government Voucher</strong> if applicable.</>,
        screenshot: { alt: 'Instalment dates with the Add Discount Code and Add Government Voucher links outlined below.', height: 1738 },
      },
      {
        title: 'Check your contact details',
        instruction: <>Scroll to <strong>Your Details</strong> and confirm or enter your contact information.</>,
        screenshot: { alt: 'Checkout fields for your name, phone, email and address.', height: 1740 },
      },
      {
        title: 'Read and accept the terms',
        instruction: <>Read and agree to the terms for Basketball Queensland and your club or association, then tap <strong>Continue</strong>.</>,
        screenshot: { alt: 'Terms and Conditions section with the agreement checkbox and Continue button outlined.', height: 1744 },
      },
      {
        title: 'Submit your payment',
        instruction: (
          <>
            <p>Select a payment method, enter the required details and tap <strong>Submit</strong>.</p>
            <p>Basketball Queensland’s guide says direct debits can take up to seven business days to clear and players can take the court in the meantime.</p>
          </>
        ),
        screenshot: { alt: 'Secure Payment Options with direct debit, card and the Submit button outlined.', height: 1749 },
      },
      {
        title: 'Check your order',
        instruction: <>Review your order details, including any shop items you purchased. You can view the invoice in the app.</>,
        screenshot: { alt: 'Example order summary showing the registration, fees and total payment due.', height: 1745 },
      },
    ],
  },
]

function RegistrationStep({ step, number }: { step: GuideStep; number: number }) {
  const imagePath = `./assets/basketballconnect-registration/step-${String(number).padStart(2, '0')}.jpg`

  return (
    <li className="registration-guide__step">
      <span aria-hidden="true" className="registration-guide__number text-ds-small font-bold">{number}</span>
      <div className="min-w-0">
        <h3 className="text-ds-lead font-bold"><span className="sr-only">Step {number}. </span>{step.title}</h3>
        <div className="registration-guide__instruction mt-1 text-body">{step.instruction}</div>
      </div>
      <img
        className="registration-guide__screenshot h-auto w-full rounded-xl border border-border-subtle"
        src={screenshots[imagePath]}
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
