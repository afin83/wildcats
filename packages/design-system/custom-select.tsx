import { CaretDownIcon, CheckIcon } from '@phosphor-icons/react'
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { FieldFeedback, FieldLabel, useField, useNativeValidation, type FieldFeedbackProps } from './form-field'
import { Icon } from './icon'
import { Modal } from './modal'

type SelectOption = { value: string; label: string; disabled?: boolean }

export type CustomSelectProps = FieldFeedbackProps & {
  id?: string
  name?: string
  form?: string
  label: string
  options: readonly SelectOption[]
  placeholder?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  required?: boolean
  disabled?: boolean
}

const mobileQuery = '(width < 40rem)'

function positionMenu(trigger: HTMLButtonElement, menu: HTMLDivElement) {
  const rect = trigger.getBoundingClientRect()
  const gutter = 8
  const availableBelow = window.innerHeight - rect.bottom - 2 * gutter
  const availableAbove = rect.top - 2 * gutter
  const above = availableBelow < Math.min(menu.scrollHeight, 320) && availableAbove > availableBelow

  Object.assign(menu.style, {
    left: `${rect.left}px`,
    width: `${rect.width}px`,
    top: above ? 'auto' : `${rect.bottom + gutter}px`,
    bottom: above ? `${window.innerHeight - rect.top + gutter}px` : 'auto',
  })
  menu.style.setProperty('--ds-select-available-space', `${Math.max(0, above ? availableAbove : availableBelow)}px`)
}

export function CustomSelect({ name, form, label, options, placeholder = 'Select an option', value, defaultValue = '', onValueChange, required, disabled, ...props }: CustomSelectProps) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue)
  const [mobile, setMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia(mobileQuery).matches)
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const proxyRef = useRef<HTMLSelectElement>(null)
  const search = useRef({ text: '', time: 0 })
  const validation = useNativeValidation()
  const { control, feedback } = useField({ ...props, error: props.error || validation.message })
  const selected = options.find(option => option.value === (value ?? uncontrolledValue))
  const labelId = `${control.id}-label`
  const valueId = `${control.id}-value`
  const listId = `${control.id}-options`
  const drawerId = `${control.id}-drawer`

  useEffect(() => {
    const media = window.matchMedia(mobileQuery)
    const update = (event: MediaQueryListEvent) => {
      setOpen(false)
      setMobile(event.matches)
    }
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const owner = proxyRef.current?.form
    if (!owner || value !== undefined) return
    const reset = () => setUncontrolledValue(defaultValue)
    owner.addEventListener('reset', reset)
    return () => owner.removeEventListener('reset', reset)
  }, [defaultValue, form, value])

  useLayoutEffect(() => {
    const menu = menuRef.current
    const trigger = triggerRef.current
    if (!menu || !trigger || !open) return

    const reposition = () => positionMenu(trigger, menu)
    reposition()
    const observer = new ResizeObserver(reposition)
    observer.observe(trigger)
    window.addEventListener('resize', reposition)
    document.addEventListener('scroll', reposition, true)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', reposition)
      document.removeEventListener('scroll', reposition, true)
    }
  }, [open, mobile, options.length])

  useLayoutEffect(() => {
    if (!open || mobile || activeIndex < 0) return
    menuRef.current?.children[activeIndex]?.scrollIntoView({ block: 'nearest' })
  }, [open, mobile, activeIndex])

  useLayoutEffect(() => {
    if (!disabled) return
    menuRef.current?.hidePopover()
    setOpen(false)
  }, [disabled])

  function select(nextValue: string) {
    if (nextValue !== selected?.value) {
      setUncontrolledValue(nextValue)
      onValueChange?.(nextValue)
    }
    menuRef.current?.hidePopover()
    setOpen(false)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const menu = menuRef.current
    if (!menu) return
    const isOpen = menu.matches(':popover-open')
    const enabled = options.flatMap((option, index) => option.disabled ? [] : [index])
    const position = enabled.indexOf(activeIndex)
    let nextIndex: number | undefined

    switch (event.key) {
      case 'Escape':
        if (isOpen) {
          event.preventDefault()
          event.stopPropagation()
          menu.hidePopover()
        }
        return
      case 'Enter':
      case ' ':
      case 'Tab':
        if (isOpen) {
          if (event.key !== 'Tab') event.preventDefault()
          if (position >= 0) select(options[activeIndex].value)
          else menu.hidePopover()
        }
        return
      case 'ArrowDown':
        nextIndex = enabled[Math.min(position + 1, enabled.length - 1)]
        break
      case 'ArrowUp':
        nextIndex = enabled[position < 0 ? enabled.length - 1 : Math.max(0, position - 1)]
        break
      case 'Home':
        nextIndex = enabled[0]
        break
      case 'End':
        nextIndex = enabled.at(-1)
        break
      default: {
        if (event.key.length !== 1 || event.altKey || event.ctrlKey || event.metaKey) return
        const key = event.key.toLocaleLowerCase()
        const recentText = event.timeStamp - search.current.time < 700 ? search.current.text : ''
        const prefix = recentText === key ? key : recentText + key
        search.current = { text: prefix, time: event.timeStamp }
        const start = prefix.length === 1 ? position + 1 : Math.max(0, position)
        const candidates = [...enabled.slice(start), ...enabled.slice(0, start)]
        nextIndex = candidates.find(index => options[index].label.toLocaleLowerCase().startsWith(prefix))
        if (nextIndex === undefined) return
      }
    }

    event.preventDefault()
    setActiveIndex(nextIndex ?? -1)
    if (!isOpen) {
      menu.showPopover()
      positionMenu(event.currentTarget, menu)
      setOpen(true)
    }
  }

  function optionContent(option: SelectOption) {
    return <>{option.label}{option === selected && <Icon icon={CheckIcon} weight="bold" size={20} />}</>
  }

  return (
    <div className="ds-field">
      <FieldLabel id={labelId} htmlFor={control.id} required={required}>{label}</FieldLabel>
      <button
        {...control}
        ref={triggerRef}
        type="button"
        className="ds-field__control ds-field__select-trigger text-body"
        data-placeholder={!selected ? '' : undefined}
        disabled={disabled}
        role={mobile ? undefined : 'combobox'}
        aria-haspopup={mobile ? 'dialog' : 'listbox'}
        aria-expanded={open}
        aria-controls={mobile ? drawerId : listId}
        aria-required={mobile ? undefined : required}
        aria-labelledby={mobile ? `${labelId} ${valueId}` : labelId}
        aria-activedescendant={!mobile && open && options[activeIndex] ? `${listId}-${activeIndex}` : undefined}
        popoverTarget={mobile ? undefined : listId}
        onClick={() => {
          search.current = { text: '', time: 0 }
          if (mobile) setOpen(true)
          else if (!open) setActiveIndex(selected && !selected.disabled ? options.indexOf(selected) : -1)
        }}
        onBlur={event => {
          if (mobile && open) return
          if (event.relatedTarget && !menuRef.current?.contains(event.relatedTarget)) menuRef.current?.hidePopover()
          if (proxyRef.current) validation.reveal(proxyRef.current)
        }}
        onKeyDown={handleKeyDown}
      >
        <span id={valueId}>{selected?.label ?? placeholder}</span>
        <Icon icon={CaretDownIcon} size={20} />
      </button>
      <select
        ref={proxyRef}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        name={name}
        form={form}
        value={selected?.value ?? ''}
        required={required}
        disabled={disabled}
        onChange={event => select(event.currentTarget.value)}
        onInvalid={event => {
          event.preventDefault()
          const proxy = event.currentTarget
          validation.revealInvalid(proxy)
          const firstInvalid = proxy.form && Array.from(proxy.form.elements).find(element => element.matches('input:invalid, select:invalid, textarea:invalid'))
          if (!firstInvalid || firstInvalid === proxy) triggerRef.current?.focus()
        }}
      >
        <option value="">{placeholder}</option>
        {options.map(option => <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>)}
      </select>
      {mobile ? (
        <Modal id={drawerId} open={open} onClose={() => setOpen(false)} title={label}>
          <ul className="ds-select__drawer-options">
            {options.map(option => (
              <li key={option.value}>
                <button
                  type="button"
                  className="ds-select__option text-body"
                  aria-current={option === selected ? 'true' : undefined}
                  disabled={option.disabled}
                  onClick={() => select(option.value)}
                >
                  {optionContent(option)}
                </button>
              </li>
            ))}
          </ul>
        </Modal>
      ) : (
        <div
          id={listId}
          ref={menuRef}
          className="ds-select__popover"
          role="listbox"
          aria-labelledby={labelId}
          popover="auto"
          onToggle={event => setOpen(event.currentTarget.matches(':popover-open'))}
          onMouseDown={event => { if (event.target !== event.currentTarget) event.preventDefault() }}
        >
          {options.map((option, index) => (
            <div
              key={option.value}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={option === selected}
              aria-disabled={option.disabled || undefined}
              data-active={index === activeIndex ? '' : undefined}
              className="ds-select__option text-body"
              onClick={() => { if (!option.disabled) select(option.value) }}
            >
              {optionContent(option)}
            </div>
          ))}
        </div>
      )}
      <FieldFeedback {...feedback} />
    </div>
  )
}
