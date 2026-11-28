import type { ComponentPropsWithRef } from 'react'
import mainLogo from './assets/logos/Logo-main.svg?url'
import mainWordmark from './assets/logos/Logo-main-textOnly.svg?url'
import trainingLogo from './assets/logos/Logo-training-mian.svg?url'
import trainingWordmark from './assets/logos/Logo-training-main-textOnly.svg?url'
import basketballAustralia from './assets/logos/bb-aus.svg?url'
import basketballQueensland from './assets/logos/bb-qld.svg?url'
import redCity from './assets/logos/RedCity.svg?url'

const logos = {
  main: { src: mainLogo, width: 567, height: 371, alt: 'Wildcats' },
  'main-wordmark': { src: mainWordmark, width: 621, height: 239, alt: 'Wildcats' },
  training: { src: trainingLogo, width: 557, height: 392, alt: 'Wildcats Training' },
  'training-wordmark': { src: trainingWordmark, width: 557, height: 234, alt: 'Wildcats Training' },
  'basketball-australia': { src: basketballAustralia, width: 109, height: 38, alt: 'Basketball Australia' },
  'basketball-queensland': { src: basketballQueensland, width: 110, height: 36, alt: 'Basketball Queensland' },
  'red-city': { src: redCity, width: 282, height: 30, alt: 'RedCity' },
}

export type LogoVariant = keyof typeof logos

export type LogoProps = Omit<ComponentPropsWithRef<'img'>, 'src' | 'srcSet' | 'sizes' | 'children' | 'dangerouslySetInnerHTML'> & {
  variant?: LogoVariant
}

export function Logo({ variant = 'main', alt, width, height, style, ...props }: LogoProps) {
  const logo = logos[variant]

  return (
    <img
      {...props}
      src={logo.src}
      alt={alt ?? logo.alt}
      width={width ?? logo.width}
      height={height ?? logo.height}
      style={{
        maxWidth: '100%',
        height: height === undefined ? 'auto' : undefined,
        aspectRatio: height === undefined ? `${logo.width} / ${logo.height}` : undefined,
        ...style,
      }}
    />
  )
}
