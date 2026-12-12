import { CourtBasketballIcon, MapPinIcon, UsersFourIcon } from '@phosphor-icons/react'
import { HandHeartIcon, InfoIcon } from '../packages/design-system/icon'
import { sitePages } from './site-pages'

export const aboutSectionPages = [
  { ...sitePages.about, heading: 'About us', contentTitle: sitePages.about.title, icon: InfoIcon },
  { ...sitePages.coaches, heading: 'Coaches', contentTitle: 'Meet our coaches', icon: CourtBasketballIcon },
  { ...sitePages.committee, heading: 'committee', contentTitle: sitePages.committee.title, icon: UsersFourIcon },
  { ...sitePages.support, heading: 'Support us', contentTitle: 'Get involved', icon: HandHeartIcon },
  { ...sitePages.locations, heading: 'Locations', contentTitle: sitePages.locations.title, icon: MapPinIcon },
]
