import { CaretDownIcon, CheckIcon } from '@phosphor-icons/react'
import type { ComponentPropsWithRef, ReactNode, SyntheticEvent } from 'react'
import { FieldFeedback, FieldLabel, RequiredMark, useField, useNativeValidation, type FieldFeedbackProps } from './form-field'
import { Icon } from './icon'

export { CustomSelect, type CustomSelectProps } from './custom-select'
export { DateOfBirthPicker, type DateOfBirthPickerProps } from './date-of-birth-picker'
export type { FieldFeedbackProps } from './form-field'

type LabelledField = FieldFeedbackProps & { label: ReactNode }
type NativeElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
type NativeProps<Element extends NativeElement> = FieldFeedbackProps & {
  id?: string
  onBlur?: (event: React.FocusEvent<Element>) => void
  onChange?: (event: React.ChangeEvent<Element>) => void
  onInvalid?: (event: SyntheticEvent<Element>) => void
}

function useNativeField<Element extends NativeElement>({ onBlur, onChange, onInvalid, ...props }: NativeProps<Element>, patternError?: string) {
  const validation = useNativeValidation(patternError)
  const { control, feedback } = useField({ ...props, error: props.error || validation.message })

  return {
    feedback,
    control: {
      ...control,
      onBlur(event: React.FocusEvent<Element>) {
        validation.reveal(event.currentTarget)
        onBlur?.(event)
      },
      onChange(event: React.ChangeEvent<Element>) {
        validation.update(event.currentTarget)
        onChange?.(event)
      },
      onInvalid(event: SyntheticEvent<Element>) {
        validation.revealInvalid(event.currentTarget)
        onInvalid?.(event)
      },
    },
  }
}

function Field({ label, required, control, feedback, children }: ReturnType<typeof useField> & { label: ReactNode; required?: boolean; children: ReactNode }) {
  return (
    <div className="ds-field">
      {label != null && <FieldLabel htmlFor={control.id} required={required}>{label}</FieldLabel>}
      {children}
      <FieldFeedback {...feedback} />
    </div>
  )
}

type InputProps = Omit<ComponentPropsWithRef<'input'>, 'children' | 'dangerouslySetInnerHTML' | 'size'> & LabelledField
export type TextInputProps = Omit<InputProps, 'type'> & { type?: 'text' | 'email' | 'password' | 'search' | 'url' }

function InputField({ label, description, error, required, className = '', patternError, ...props }: InputProps & { patternError?: string }) {
  const field = useNativeField<HTMLInputElement>({ ...props, description, error }, patternError)

  return (
    <Field label={label} required={required} {...field}>
      <input {...props} {...field.control} required={required} className={`ds-field__control text-body ${className}`} />
    </Field>
  )
}

export function TextInput({ type = 'text', ...props }: TextInputProps) {
  return <InputField {...props} type={type} />
}

const australianPhonePattern = String.raw`(?:0[23478]|\(0[2378]\)|\+61[ \-]?[23478])(?:[ \-]?[0-9]){8}`

export type PhoneInputProps = Omit<InputProps, 'type'> & { patternError?: string }

export function PhoneInput({ autoComplete = 'tel', inputMode = 'tel', pattern = australianPhonePattern, patternError, ...props }: PhoneInputProps) {
  return (
    <InputField
      {...props}
      type="tel"
      inputMode={inputMode}
      autoComplete={autoComplete}
      pattern={pattern}
      patternError={patternError ?? (pattern === australianPhonePattern ? 'Enter an Australian mobile or landline number, including the area code.' : 'Enter a phone number in the requested format.')}
    />
  )
}

export type DateInputProps = Omit<InputProps, 'type' | 'placeholder' | 'pattern'>

export function DateInput(props: DateInputProps) {
  return <InputField {...props} type="date" />
}

export type DateOfBirthInputProps = Omit<DateInputProps, 'label'> & { label?: ReactNode }

export function DateOfBirthInput({ label = 'Date of birth', autoComplete = 'bday', max, ...props }: DateOfBirthInputProps) {
  const now = new Date()
  const localToday = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(part => String(part).padStart(2, '0')).join('-')
  return <DateInput {...props} label={label} autoComplete={autoComplete} max={max && max < localToday ? max : localToday} />
}

export type TextAreaProps = Omit<ComponentPropsWithRef<'textarea'>, 'children' | 'dangerouslySetInnerHTML'> & LabelledField

export function TextArea({ label, description, error, required, className = '', rows = 4, ...props }: TextAreaProps) {
  const field = useNativeField<HTMLTextAreaElement>({ ...props, description, error })

  return (
    <Field label={label} required={required} {...field}>
      <textarea {...props} {...field.control} required={required} rows={rows} className={`ds-field__control ds-field__textarea text-body ${className}`} />
    </Field>
  )
}

export type NativeSelectProps = Omit<ComponentPropsWithRef<'select'>, 'size' | 'multiple' | 'dangerouslySetInnerHTML'> & LabelledField

export function NativeSelect({ label, description, error, required, children, className = '', ...props }: NativeSelectProps) {
  const field = useNativeField<HTMLSelectElement>({ ...props, description, error })

  return (
    <Field label={label} required={required} {...field}>
      <div className="ds-field__select">
        <select {...props} {...field.control} required={required} className={`ds-field__control ds-field__select-control text-body ${className}`}>
          {children}
        </select>
        <Icon icon={CaretDownIcon} size={20} className="ds-field__select-icon" />
      </div>
    </Field>
  )
}

type ChoiceControlProps = Omit<InputProps, 'type' | 'placeholder' | 'description' | 'error'> & {
  kind: 'checkbox' | 'radio' | 'switch'
  variant?: 'plain' | 'boxed'
  showRequired?: boolean
}

function ChoiceControl({ label, kind, variant = 'plain', required, showRequired = required, className = '', ...props }: ChoiceControlProps) {
  return (
    <label className="ds-choice text-body" data-kind={kind} data-variant={variant}>
      <input {...props} required={required} type={kind === 'radio' ? 'radio' : 'checkbox'} role={kind === 'switch' ? 'switch' : undefined} className={`ds-choice__input ${className}`} />
      <span className="ds-choice__indicator" aria-hidden="true">
        {kind === 'checkbox' && <Icon icon={CheckIcon} weight="bold" size={16} />}
      </span>
      <span>{label}{showRequired && <RequiredMark />}</span>
    </label>
  )
}

export type CheckboxProps = Omit<ChoiceControlProps, 'kind' | 'showRequired'> & FieldFeedbackProps
export type RadioProps = CheckboxProps & { name: string; value: string }
export type SwitchProps = Omit<CheckboxProps, 'variant'>

function ChoiceField({ description, error, kind, ...props }: CheckboxProps & { kind: ChoiceControlProps['kind'] }) {
  const field = useNativeField<HTMLInputElement>({ ...props, description, error })

  return (
    <div className="ds-field">
      <ChoiceControl {...props} {...field.control} kind={kind} />
      <FieldFeedback {...field.feedback} />
    </div>
  )
}

export function Checkbox(props: CheckboxProps) {
  return <ChoiceField {...props} kind="checkbox" />
}

export function Radio(props: RadioProps) {
  return <ChoiceField {...props} kind="radio" />
}

export function Switch(props: SwitchProps) {
  return <ChoiceField {...props} kind="switch" />
}

type RadioOption = { value: string; label: ReactNode; disabled?: boolean }

export type RadioGroupProps = LabelledField & {
  id?: string
  name: string
  options: readonly RadioOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  required?: boolean
  disabled?: boolean
  variant?: 'plain' | 'boxed'
}

export function RadioGroup({ label, name, options, value, defaultValue, onValueChange, required, disabled, variant, ...props }: RadioGroupProps) {
  const validation = useNativeValidation()
  const { control, feedback } = useField({ ...props, error: props.error || validation.message })

  return (
    <fieldset
      {...control}
      className="ds-field ds-radio-group"
      disabled={disabled}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget) && event.target instanceof HTMLInputElement) {
          validation.reveal(event.target)
        }
      }}
      onInvalid={event => {
        if (event.target instanceof HTMLInputElement) validation.revealInvalid(event.target)
      }}
    >
      <legend className="ds-field__label text-ds-small font-semibold">{label}{required && <RequiredMark />}</legend>
      <div className="ds-radio-group__options">
        {options.map(option => (
          <ChoiceControl
            key={option.value}
            kind="radio"
            variant={variant}
            name={name}
            value={option.value}
            label={option.label}
            disabled={option.disabled}
            required={required}
            showRequired={false}
            checked={value === undefined ? undefined : value === option.value}
            defaultChecked={value === undefined ? defaultValue === option.value : undefined}
            aria-invalid={control['aria-invalid']}
            aria-describedby={control['aria-describedby']}
            onChange={event => {
              validation.update(event.currentTarget)
              onValueChange?.(option.value)
            }}
          />
        ))}
      </div>
      <FieldFeedback {...feedback} />
    </fieldset>
  )
}
