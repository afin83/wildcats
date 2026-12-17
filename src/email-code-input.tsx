import { useRef, useState, type RefObject } from 'react'

const length = 6

export function EmailCodeInput({ firstInput, busy, onCodeChange }: {
  firstInput: RefObject<HTMLInputElement | null>
  busy: boolean
  onCodeChange: (code: string) => void
}) {
  const [digits, setDigits] = useState(() => Array<string>(length).fill(''))
  const group = useRef<HTMLFieldSetElement>(null)

  function focus(index: number) {
    const field = group.current?.elements.item(index) as HTMLInputElement | null
    field?.focus()
    field?.select()
  }

  function insert(index: number, text: string) {
    if (busy) return
    const value = text.replace(/\D/g, '').slice(0, length)
    if (text && !value) return
    // A complete pasted or autofilled code replaces all digits from any box.
    const start = value.length === length ? 0 : index
    const next = [...digits]
    if (!value) next[start] = ''
    for (let i = 0; i < value.length && start + i < length; i++) next[start + i] = value[i]
    setDigits(next)
    if (value) focus(Math.min(start + value.length, length - 1))
    if (next.some((digit, i) => digit !== digits[i])) onCodeChange(next.join(''))
  }

  return (
    <fieldset ref={group} className="ds-field">
      <legend className="sr-only">Email code</legend>
      <div className="mx-auto grid max-w-94 grid-cols-[repeat(3,minmax(0,1fr))_0_repeat(3,minmax(0,1fr))] gap-2 sm:gap-3">
        {digits.map((digit, index) => (
          <input key={index} ref={index === 0 ? firstInput : undefined}
            className="ds-field__control h-14 rounded-xl px-0 text-center text-ds-h5 font-semibold tabular-nums nth-4:col-start-5 sm:h-15"
            aria-label={`Digit ${index + 1} of ${length}`} name="code" value={digit}
            inputMode="numeric" pattern="[0-9]" required readOnly={busy}
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            onFocus={event => event.currentTarget.select()}
            onClick={event => event.currentTarget.select()}
            onPaste={event => {
              event.preventDefault()
              insert(index, event.clipboardData.getData('text'))
            }}
            onChange={event => insert(index, event.currentTarget.value)}
            onKeyDown={event => {
              if (event.key === 'Backspace' && !digit && index > 0) {
                event.preventDefault()
                insert(index - 1, '')
                focus(index - 1)
              } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                event.preventDefault()
                focus(index + (event.key === 'ArrowLeft' ? -1 : 1))
              }
            }} />
        ))}
      </div>
    </fieldset>
  )
}
