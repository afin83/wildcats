import type { ComponentPropsWithRef } from 'react'
import { Icon, type IconProps } from './icon'
import './button.css'

export type ButtonVariant = 'filled' | 'outline' | 'tonal' | 'text'
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg'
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

const sizeClasses: Record<ButtonSize, string> = {
  xs: '[--ds-button-padding-inline:1rem] [--ds-button-padding-block:--spacing(3)] text-ds-caption',
  sm: '[--ds-button-padding-inline:1.25rem] [--ds-button-padding-block:--spacing(3)] text-ds-small',
  md: '[--ds-button-padding-inline:1.5rem] [--ds-button-padding-block:var(--ds-control-padding-block-md)] text-ds-body',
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

export function ButtonSummary(props: ButtonSummaryProps) {
  return <summary {...getButtonAttributes(props)} />
}
