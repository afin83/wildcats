import type { ComponentPropsWithRef } from 'react'
import textButtonArrow from './assets/icons/text-button-arrow.svg'
import { ArrowLeftIcon, Icon, type IconProps } from './icon'
import './button.css'

export type ButtonVariant = 'filled' | 'outline' | 'tonal' | 'text'
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'action'
export type ButtonAppearance = 'default' | 'inverse'
export type ButtonTone = 'primary' | 'neutral'

type ButtonOptions = {
  variant?: ButtonVariant
  size?: ButtonSize
  appearance?: ButtonAppearance
  tone?: ButtonTone
  startIcon?: IconProps['icon']
  endIcon?: IconProps['icon']
}

export type ButtonProps = Omit<ComponentPropsWithRef<'button'>, 'dangerouslySetInnerHTML'> & ButtonOptions
export type ButtonLinkProps = Omit<ComponentPropsWithRef<'a'>, 'dangerouslySetInnerHTML'> & ButtonOptions & { href: string }
export type ButtonSummaryProps = Omit<ComponentPropsWithRef<'summary'>, 'dangerouslySetInnerHTML'> & ButtonOptions
export type TextButtonProps = Omit<ButtonProps, 'variant' | 'startIcon' | 'endIcon'>
export type TextButtonLinkProps = Omit<ButtonLinkProps, 'variant' | 'startIcon' | 'endIcon'>

const mediumPadding = '[--ds-button-padding-inline:1.5rem] [--ds-button-padding-block:var(--ds-control-padding-block-md)]'

const sizeClasses: Record<ButtonSize, string> = {
  xs: '[--ds-button-padding-inline:1rem] [--ds-button-padding-block:--spacing(3)] text-ds-caption',
  sm: '[--ds-button-padding-inline:1.25rem] [--ds-button-padding-block:--spacing(3)] text-ds-small',
  md: mediumPadding + ' text-ds-body',
  action: mediumPadding + ' ds-button--action text-ds-action',
  lg: '[--ds-button-padding-inline:2rem] [--ds-button-padding-block:--spacing(3.5)] text-ds-body',
}

export type IconButtonProps = Omit<ButtonProps, 'children' | 'startIcon' | 'endIcon' | 'aria-label'> & {
  icon: IconProps['icon']
  iconWeight?: IconProps['weight']
  label: string
  shape?: 'default' | 'circle'
}

export function IconButton({ icon, iconWeight = 'bold', label, shape = 'default', ...props }: IconButtonProps) {
  return (
    <Button {...props} aria-label={label} data-icon-button-shape={shape}>
      <Icon icon={icon} weight={iconWeight} className="ds-button-icon" />
    </Button>
  )
}

function getButtonAttributes<T extends ButtonOptions & { className?: string; children?: ButtonProps['children'] }>({
  variant = 'filled',
  size = 'md',
  appearance = 'default',
  tone = 'primary',
  className,
  startIcon,
  endIcon,
  children,
  ...props
}: T) {
  return {
    ...props,
    className: ['ds-button', sizeClasses[size], className].filter(Boolean).join(' '),
    'data-variant': variant,
    'data-appearance': appearance,
    'data-tone': tone,
    'data-start-icon': startIcon ? '' : undefined,
    'data-end-icon': endIcon ? '' : undefined,
    children: (
      <>
        {startIcon && <Icon icon={startIcon} weight="bold" className="ds-button-icon" />}
        {children}
        {endIcon && <Icon icon={endIcon} weight="bold" className="ds-button-icon" />}
      </>
    ),
  }
}

export function Button({ type = 'button', ...props }: ButtonProps) {
  return <button {...getButtonAttributes(props)} type={type} />
}

export function ButtonLink(props: ButtonLinkProps) {
  return <a {...getButtonAttributes(props)} />
}

const backOptions = { variant: 'text', size: 'sm', tone: 'neutral', startIcon: ArrowLeftIcon } as const

export function BackLink({ className = '', ...props }: Pick<ButtonLinkProps, 'href' | 'children' | 'className'>) {
  return <ButtonLink {...props} {...backOptions} className={'-ms-4.5 ' + className} />
}

export function BackButton(props: Pick<ButtonProps, 'onClick' | 'disabled' | 'children' | 'className'>) {
  return <Button {...props} {...backOptions} />
}

function TextButtonArrow() {
  return <span aria-hidden="true" className="ds-text-button-arrow" style={{ maskImage: `url("${textButtonArrow}")` }} />
}

export function TextButton({ children, ...props }: TextButtonProps) {
  return <Button {...props} variant="text" data-text-button="">{children}<TextButtonArrow /></Button>
}

export function TextButtonLink({ children, ...props }: TextButtonLinkProps) {
  return <ButtonLink {...props} variant="text" data-text-button="">{children}<TextButtonArrow /></ButtonLink>
}

export function ButtonSummary(props: ButtonSummaryProps) {
  return <summary {...getButtonAttributes(props)} />
}
