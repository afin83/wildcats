import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { CheckCircleIcon, Icon, InfoIcon, WarningCircleIcon, XCircleIcon } from './icon'

const variants = {
  info: {
    icon: InfoIcon, label: 'Information',
    panel: 'border-feedback-info/20 bg-feedback-info/5', colour: 'text-feedback-info',
  },
  success: {
    icon: CheckCircleIcon, label: 'Success',
    panel: 'border-feedback-success/20 bg-feedback-success/5', colour: 'text-feedback-success',
  },
  warning: {
    icon: WarningCircleIcon, label: 'Warning',
    panel: 'border-feedback-warning/20 bg-feedback-warning/5', colour: 'text-feedback-warning',
  },
  error: {
    icon: XCircleIcon, label: 'Error',
    panel: 'border-feedback-error/20 bg-feedback-error/5', colour: 'text-feedback-error',
  },
}

export type AlertVariant = keyof typeof variants
export type AlertProps = ComponentPropsWithoutRef<'div'> & {
  variant?: AlertVariant
  heading?: ReactNode
  showIcon?: boolean
}

// The caller chooses live-region behaviour independently of visual severity.
export function Alert({ variant = 'info', heading, showIcon = true, children, className = '', ...props }: AlertProps) {
  const { icon, label, panel, colour } = variants[variant]
  return (
    <div {...props} className={`flex w-full items-start gap-3 rounded-xl border p-4 text-body text-ink ${panel} ${className}`}>
      {showIcon && <Icon icon={icon} label={label} size={24} className={`mt-0.5 shrink-0 ${colour}`} />}
      <div className="min-w-0 flex-1 space-y-1 wrap-anywhere">
        {heading && <p className="text-ds-body font-bold">{heading}</p>}
        {children}
      </div>
    </div>
  )
}
