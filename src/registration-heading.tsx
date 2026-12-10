import type { ReactNode, Ref } from 'react'
import './registration-heading.css'

export function RegistrationHeading({ eyebrow, title, headingRef, children }: {
  eyebrow: string
  title: string
  headingRef?: Ref<HTMLHeadingElement>
  children?: ReactNode
}) {
  return (
    <header className="registration-heading">
      {children}
      <div className="registration-heading-text">
        <p className="text-ds-club-action uppercase">{eyebrow}</p>
        <h1 ref={headingRef} tabIndex={headingRef ? -1 : undefined} className="font-club-display text-ds-club-section sm:text-ds-club-form-title font-bold uppercase">{title}</h1>
      </div>
    </header>
  )
}
