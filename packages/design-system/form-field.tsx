import { WarningCircleIcon } from '@phosphor-icons/react'
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from './icon'
import './form-controls.css'

export type FieldFeedbackProps = {
  description?: ReactNode
  error?: string
  'aria-describedby'?: string
  'aria-invalid'?: React.AriaAttributes['aria-invalid']
}

export function useField({ id, description, error, 'aria-describedby': describedBy, 'aria-invalid': invalid }: FieldFeedbackProps & { id?: string }) {
  const generatedId = useId()
  const controlId = id ?? generatedId
  const descriptionId = description != null ? `${controlId}-description` : undefined
  const errorId = `${controlId}-error`

  return {
    control: {
      id: controlId,
      'aria-describedby': [error && errorId, descriptionId, describedBy].filter(Boolean).join(' ') || undefined,
      'aria-invalid': error ? true : invalid,
    },
    feedback: { description, descriptionId, error, errorId },
  }
}

export function RequiredMark() {
  return <span className="ds-field__required" aria-hidden="true"> *</span>
}

export function FieldLabel({ id, htmlFor, children, required }: { id?: string; htmlFor: string; children: ReactNode; required?: boolean }) {
  return (
    <label id={id} htmlFor={htmlFor} className="ds-field__label text-ds-small font-semibold">
      {children}{required && <RequiredMark />}
    </label>
  )
}

export function FieldFeedback({ description, descriptionId, error, errorId }: ReturnType<typeof useField>['feedback']) {
  return (
    <>
      <div id={errorId} className="ds-field__error text-caption" aria-live="polite">
        {error && <><Icon icon={WarningCircleIcon} weight="fill" size={16} />{error}</>}
      </div>
      {descriptionId && <div id={descriptionId} className="ds-field__description text-caption">{description}</div>}
    </>
  )
}

type Validatable = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

export function useNativeValidation(patternError?: string) {
  const [target, setTarget] = useState<Validatable | null>(null)
  const [message, setMessage] = useState('')
  const showRequired = useRef(false)

  function readMessage(control: Validatable) {
    const { valueMissing, valid, patternMismatch } = control.validity
    if (!control.willValidate || !valueMissing) showRequired.current = false
    if (!control.willValidate || valid || (valueMissing && !showRequired.current)) return ''
    return (patternMismatch && patternError) || control.validationMessage
  }

  useLayoutEffect(() => {
    if (!target) return
    const nextMessage = readMessage(target)
    if (message !== nextMessage) setMessage(nextMessage)
  })

  useEffect(() => {
    const form = target?.form
    if (!form) return
    const reset = () => {
      showRequired.current = false
      setTarget(null)
      setMessage('')
    }
    form.addEventListener('reset', reset)
    return () => form.removeEventListener('reset', reset)
  }, [target])

  function reveal(control: Validatable) {
    setTarget(control)
    setMessage(readMessage(control))
  }

  return {
    message,
    reveal,
    revealInvalid(control: Validatable) {
      showRequired.current = control.validity.valueMissing
      reveal(control)
    },
    update(control: Validatable) {
      if (target) reveal(control)
    },
  }
}
