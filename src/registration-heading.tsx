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
        <p className="text-ds-action uppercase">{eyebrow}</p>
        <h1 ref={headingRef} tabIndex={headingRef ? -1 : undefined} className="text-section sm:text-ds-club-form-title">{title}</h1>
      </div>
    </header>
  )
}
