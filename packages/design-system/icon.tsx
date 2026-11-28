import type { Icon as PhosphorIcon, IconProps as PhosphorIconProps } from '@phosphor-icons/react'

export {
  BasketballIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CaretUpIcon,
  CaretDownIcon,
  CaretUpDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ArrowLineDownIcon,
  ArrowLineUpIcon,
  ArrowUpRightIcon,
  PlusIcon,
  MinusIcon,
  ListIcon,
  CurrencyCircleDollarIcon,
  TShirtIcon,
  EnvelopeSimpleIcon,
  DribbbleLogoIcon,
  FacebookLogoIcon,
  InstagramLogoIcon,
  NewspaperIcon,
  InfoIcon,
  QuestionIcon,
  WarningCircleIcon,
  CheckCircleIcon,
  CheckIcon,
  UserCirclePlusIcon,
  HeartIcon,
  HandHeartIcon,
  XIcon,
  XCircleIcon,
} from '@phosphor-icons/react'

export type IconProps = Omit<PhosphorIconProps, 'alt' | 'aria-hidden' | 'aria-label' | 'aria-labelledby' | 'role'> & {
  icon: PhosphorIcon
  label?: string
}

export function Icon({ icon: Glyph, label, size = '1em', weight = 'regular', color = 'currentColor', ...props }: IconProps) {
  return (
    <Glyph
      {...props}
      size={size}
      weight={weight}
      color={color}
      focusable="false"
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
    />
  )
}
