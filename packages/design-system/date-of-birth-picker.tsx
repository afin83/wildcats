import { CalendarBlankIcon } from '@phosphor-icons/react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Button } from './button'
import { FieldFeedback, FieldLabel, useField, useNativeValidation, type FieldFeedbackProps } from './form-field'
import { Icon } from './icon'
import { Modal } from './modal'
import './date-of-birth-picker.css'

const steps = ['day', 'month', 'year'] as const
type Step = typeof steps[number]
type DateParts = Record<Step, string>

const placeholders = { day: 'DD', month: 'MM', year: 'YYYY' }
const instructions = { day: 'Select day', month: 'Select month', year: 'Type year' }
const pad = (part: number) => String(part).padStart(2, '0')
const days = Array.from({ length: 31 }, (_, index) => pad(index + 1))
const monthFormatter = new Intl.DateTimeFormat('en-AU', { month: 'long', timeZone: 'UTC' })
const months = Array.from({ length: 12 }, (_, index) => monthFormatter.format(Date.UTC(2000, index, 1)))
const dateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Australia/Brisbane', year: 'numeric', month: '2-digit', day: '2-digit',
})

function dateParts(value: string): DateParts {
  const [year = '', month = '', day = ''] = value.split('-')
  return { day, month, year }
}

function daysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

function birthDateBounds(today: string) {
  const [year, month, day] = today.split('-').map(Number)
  const latestDay = Math.min(day, daysInMonth(year - 5, month))
  const oldestDay = Math.min(day, daysInMonth(year - 22, month))
  // The oldest eligible birthday is the day after the cutoff for turning 22.
  return {
    min: new Date(Date.UTC(year - 22, month - 1, oldestDay + 1)).toISOString().slice(0, 10),
    max: `${year - 5}-${pad(month)}-${pad(latestDay)}`,
  }
}

function dateError(date: DateParts, min: string, max: string) {
  if (Number(date.day) > daysInMonth(Number(date.year), Number(date.month))) return 'Enter a valid date of birth.'
  const value = `${date.year}-${date.month}-${date.day}`
  if (value < min || value > max) return 'Player must be 5 to 21 years old.'
  return ''
}

export type DateOfBirthPickerProps = FieldFeedbackProps & {
  id?: string
  name?: string
  label?: string
  today?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onSelectionComplete?: () => void
  required?: boolean
}

export function DateOfBirthPicker({ name, label = 'Date of birth', today = dateFormatter.format(), value, defaultValue = '', onValueChange, onSelectionComplete, required, ...props }: DateOfBirthPickerProps) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue)
  const selected = value ?? uncontrolledValue
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<Step>('day')
  const [draft, setDraft] = useState(() => dateParts(selected))
  const trigger = useRef<HTMLButtonElement>(null)
  const proxy = useRef<HTMLInputElement>(null)
  const yearInput = useRef<HTMLInputElement>(null)
  const activeSegment = useRef<HTMLButtonElement>(null)
  const options = useRef<HTMLDivElement>(null)
  const selectionCommitted = useRef(false)
  const validation = useNativeValidation()
  const { control, feedback } = useField({ ...props, error: props.error || validation.message })
  const { min, max } = birthDateBounds(today)
  const labelId = `${control.id}-label`
  const valueId = `${control.id}-value`
  const dialogId = `${control.id}-dialog`
  const instructionId = `${control.id}-instruction`
  const draftErrorId = `${control.id}-draft-error`
  const complete = Boolean(draft.day && draft.month && draft.year.length === 4)
  const error = complete ? dateError(draft, min, max) : ''
  const canCommit = complete && !error
  const saved = dateParts(selected)

  useEffect(() => {
    const form = proxy.current?.form
    if (!form) return
    const reset = () => {
      if (value === undefined) setUncontrolledValue(defaultValue)
      setOpen(false)
    }
    form.addEventListener('reset', reset)
    return () => form.removeEventListener('reset', reset)
  }, [defaultValue, value])

  useLayoutEffect(() => {
    const viewport = window.visualViewport
    const dialog = options.current?.closest('dialog')
    if (!open || !viewport || !dialog) return

    const resize = () => {
      dialog.style.setProperty('--ds-dob-viewport-height', `${viewport.height}px`)
      dialog.style.setProperty('--ds-dob-viewport-top', `${viewport.offsetTop}px`)
      // Leave the sheet behind the keyboard and keep its controls above it.
      const coveredHeight = viewport.scale === 1
        ? Math.max(0, dialog.getBoundingClientRect().bottom - viewport.offsetTop - viewport.height)
        : 0
      dialog.style.setProperty('--ds-dob-keyboard-inset', `${coveredHeight}px`)
    }
    resize()
    viewport.addEventListener('resize', resize)
    viewport.addEventListener('scroll', resize)
    window.addEventListener('resize', resize)
    return () => {
      viewport.removeEventListener('resize', resize)
      viewport.removeEventListener('scroll', resize)
      window.removeEventListener('resize', resize)
    }
  }, [open])

  function showStep(next: Step, nextDraft = draft) {
    // Commit the new step before focusing so the input is available during the tap.
    flushSync(() => {
      setDraft(nextDraft)
      setStep(next)
    })
    if (next === 'year') {
      yearInput.current?.focus({ preventScroll: true })
      yearInput.current?.select()
    } else {
      activeSegment.current?.focus({ preventScroll: true })
    }
    options.current?.scrollTo(0, 0)
  }

  function save() {
    if (!canCommit) return
    const next = `${draft.year}-${draft.month}-${draft.day}`
    selectionCommitted.current = true
    setUncontrolledValue(next)
    onValueChange?.(next)
    setOpen(false)
  }

  return (
    <div className="ds-field">
      <FieldLabel id={labelId} htmlFor={control.id} required={required}>{label}</FieldLabel>
      <button {...control} ref={trigger} type="button" className="ds-field__control ds-field__select-trigger text-body"
        aria-haspopup="dialog" aria-expanded={open} aria-controls={dialogId} aria-labelledby={`${labelId} ${valueId}`} onClick={() => {
          setDraft(dateParts(selected))
          setStep('day')
          setOpen(true)
        }}>
        <span id={valueId}>{selected ? `${saved.day} / ${saved.month} / ${saved.year}` : 'DD / MM / YYYY'}</span>
        <Icon icon={CalendarBlankIcon} size={20} />
      </button>
      <input ref={proxy} type="date" className="sr-only" tabIndex={-1} aria-hidden="true" name={name}
        value={selected} min={min} max={max} required={required} autoComplete="off"
        onChange={() => {}} onInvalid={event => {
          event.preventDefault()
          const input = event.currentTarget
          validation.revealInvalid(input)
          const firstInvalid = input.form && Array.from(input.form.elements).find(element => element.matches('input:invalid, select:invalid, textarea:invalid'))
          if (!firstInvalid || firstInvalid === input) trigger.current?.focus()
        }} />
      <FieldFeedback {...feedback} />

      <Modal id={dialogId} className="ds-dob" title="Date of birth" open={open} onClose={() => setOpen(false)}
        onAfterClose={() => {
          if (!selectionCommitted.current) return
          selectionCommitted.current = false
          onSelectionComplete?.()
        }}
        initialFocusRef={activeSegment} actions={canCommit ? <Button onClick={save}>Done</Button> : undefined}>
        <div className="ds-dob__parts" role="group" aria-label="Date of birth parts">
          {steps.map(part => (
            <button key={part} ref={step === part ? activeSegment : undefined} type="button" className="ds-dob__part text-body"
              aria-label={`${part}: ${draft[part] || placeholders[part]}`} aria-current={step === part ? 'step' : undefined}
              onClick={() => showStep(part)}>{draft[part] || placeholders[part]}</button>
          ))}
        </div>
        <div className="ds-dob__instruction text-small" id={instructionId} aria-live="polite">{instructions[step]}</div>
        <div className="ds-dob__options" ref={options}>
          {step === 'year' ? (
            <input ref={yearInput} type="text" inputMode="numeric" autoComplete="off" className="ds-field__control text-body text-center"
              aria-labelledby={instructionId} aria-describedby={error ? draftErrorId : undefined} aria-invalid={Boolean(error)}
              value={draft.year} onChange={event => setDraft({ ...draft, year: event.currentTarget.value.replace(/\D/g, '').slice(0, 4) })}
              onKeyDown={event => {
                if (event.key === 'Enter') { event.preventDefault(); save() }
              }} />
          ) : (
            <div className="ds-dob__choices" data-step={step} role="group" aria-labelledby={instructionId}>
              {step === 'day' ? days.map(day => (
                <button key={day} type="button" className="ds-dob__choice text-ds-body" aria-pressed={draft.day === day}
                  disabled={Boolean(draft.month) && Number(day) > daysInMonth(2000, Number(draft.month))}
                  onClick={() => showStep('month', { ...draft, day })}>{Number(day)}</button>
              )) : months.map((name, index) => {
                const month = pad(index + 1)
                return <button key={month} type="button" className="ds-dob__choice text-ds-body" aria-pressed={draft.month === month}
                  disabled={Number(draft.day) > daysInMonth(2000, index + 1)}
                  onClick={() => showStep('year', { ...draft, month })}>{name}</button>
              })}
            </div>
          )}
        </div>
        <div className="ds-dob__error text-caption" id={draftErrorId} aria-live="polite">{error}</div>
      </Modal>
    </div>
  )
}
