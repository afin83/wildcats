import type { MouseEvent } from 'react'
import { EnvelopeSimpleIcon, FacebookLogoIcon, Icon, InstagramLogoIcon } from '../packages/design-system/icon'
import { Logo } from '../packages/design-system/logo'
import emailIcon from './assets/home/footer-email.svg'
import facebookIcon from './assets/home/footer-facebook.svg'
import instagramIcon from './assets/home/footer-instagram.svg'
import { sitePages } from './site-pages'
import './footer.css'

type FooterProps = {
  contactHref?: string
  privacyHref?: string
  termsHref?: string
  homeLayout?: boolean
}

function openExternalLink(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

  event.preventDefault()
  window.open(event.currentTarget.href, '_blank', 'noopener,noreferrer')
}

export function Footer({ contactHref = sitePages.contact.path, privacyHref = '#', termsHref = '#', homeLayout = false }: FooterProps) {
  return (
    <footer className="club-footer" data-home-layout={homeLayout || undefined} data-theme="light">
      <div className="club-footer__layout">
        <div className="club-footer__main">
          <div className="club-footer__art">
            <Logo variant="training" style={{ maxWidth: 'none' }} />
          </div>
          <div className="club-footer__details">
            <nav aria-label="Contact and social media" className="club-footer__actions">
              <a className="club-footer__action text-ds-small" href={contactHref}>
                {homeLayout ? <img src={emailIcon} width="32" height="32" alt="" /> : <Icon icon={EnvelopeSimpleIcon} size={26} />}
                Contact
              </a>
              <a className="club-footer__action club-footer__action--icon" href="https://www.facebook.com/capalabawildcats/" target="_blank" rel="noopener noreferrer" onClick={openExternalLink} aria-label="Capalaba Wildcats on Facebook">
                {homeLayout ? <img src={facebookIcon} width="32" height="32" alt="" /> : <Icon icon={FacebookLogoIcon} size={26} weight="fill" />}
              </a>
              <a className="club-footer__action club-footer__action--icon" href="https://www.instagram.com/capalabawildcats/" target="_blank" rel="noopener noreferrer" onClick={openExternalLink} aria-label="Capalaba Wildcats on Instagram">
                {homeLayout ? <img src={instagramIcon} width="32" height="32" alt="" /> : <Icon icon={InstagramLogoIcon} size={26} />}
              </a>
            </nav>
            <div className="club-footer__legal">
              <nav aria-label="Legal" className="club-footer__policies text-ds-small lg:text-ds-caption">
                <a href={privacyHref}>Privacy Policy</a>
                <a href={termsHref}>Terms of service</a>
              </nav>
              <p className="text-ds-caption text-muted">© {new Date().getFullYear()} Capalaba Wildcats</p>
            </div>
          </div>
        </div>
        <div className="club-footer__affiliations">
          <div className="club-footer__partners">
            <p className="club-footer__partners-label text-ds-caption">Proudly part of</p>
            <a href="https://www.redcityroar.com.au/" target="_blank" rel="noopener noreferrer" onClick={openExternalLink}>
              <Logo variant="red-city" alt="RedCity Roar" />
            </a>
            <div className="club-footer__associations">
              <a href="https://www.queensland.basketball/" target="_blank" rel="noopener noreferrer" onClick={openExternalLink}>
                <Logo variant="basketball-queensland" />
              </a>
              <a href="https://www.australia.basketball/" target="_blank" rel="noopener noreferrer" onClick={openExternalLink}>
                <Logo variant="basketball-australia" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
