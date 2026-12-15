import { ImageIcon, MapPinIcon } from '@phosphor-icons/react'
import { ArrowUpRightIcon, Icon } from '../packages/design-system/icon'
import pcycPhoto from './assets/locations/pcyc-redlands.jpg'
import './locations.css'

type Venue = {
  name: string
  description: string
  address: string
  pin: string
  photo?: { src: string; alt: string }
}

const venues: Venue[] = [
  {
    name: 'PCYC Redlands',
    description: 'This is our main venue. We hold tryouts, most training sessions and some games here.',
    address: 'Corner of Mount Cotton Road and Degen Road, Capalaba QLD 4157',
    pin: '-27.5484099,153.1943271',
    photo: { src: pcycPhoto, alt: 'Front entrance to PCYC Redlands viewed from the car park' },
  },
  {
    name: 'Paul Bancroft Centre (PBC)',
    description: 'We use this court at Cleveland District State High School for games only.',
    address: '76 Waterloo Street, Cleveland QLD 4163',
    pin: 'Paul Bancroft Centre, Cleveland QLD 4163',
  },
  {
    name: 'Capalaba State College Sports Centre',
    description: 'We use this venue for training only. Enter between the junior and senior campuses.',
    address: 'School Road, Capalaba QLD 4157',
    pin: '-27.535365,153.193303',
  },
  {
    name: 'Redlands College',
    description: 'We occasionally play games here. Use the car park off Anson Road.',
    address: 'Anson Road, Wellington Point QLD 4160',
    pin: '-27.4928333,153.2349444',
  },
]

function nativeMapLink(query: string) {
  if (/Android/i.test(navigator.userAgent)) return `geo:0,0?q=${query}`
  if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    return `https://maps.apple.com/?q=${query}`
  }
}

function VenueMap({ name, pin }: Venue) {
  const query = encodeURIComponent(pin)
  const nativeLink = nativeMapLink(query)
  return (
    <>
      <div className="venue-map">
        <iframe
          title={`Map of ${name}`}
          src={`https://www.google.com/maps?q=${query}&z=17&output=embed`}
          loading="lazy"
          allowFullScreen
          className="block size-full"
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 text-ds-small font-bold text-interaction-primary">
        {nativeLink && (
          <a className="inline-flex min-h-12 items-center gap-2 hover:underline" href={nativeLink} aria-label={`Open ${name} in Maps`}>
            <Icon icon={MapPinIcon} size={20} />Open in Maps
          </a>
        )}
        <a className="inline-flex min-h-12 items-center gap-1 hover:underline" href={`https://www.google.com/maps/search/?api=1&query=${query}`}
          aria-label={`View ${name} in Google Maps`} target="_blank" rel="noopener noreferrer">
          {nativeLink ? 'Google Maps' : 'View in Google Maps'}<Icon icon={ArrowUpRightIcon} size={18} />
        </a>
      </div>
    </>
  )
}

export function Locations() {
  return (
    <div className="grid grid-cols-1 gap-10 sm:gap-14">
      {venues.map(venue => (
        <section key={venue.name} aria-label={venue.name}>
          <h3 className="text-ds-lead font-bold">{venue.name}</h3>
          <p className="mt-2 text-body">{venue.description}</p>
          <p className="my-6 text-body"><strong>Address:</strong> {venue.address}</p>
          {venue.photo ? (
            <img className="aspect-2/1 w-full object-cover" src={venue.photo.src} alt={venue.photo.alt} loading="lazy" />
          ) : (
            <div className="grid aspect-2/1 place-content-center justify-items-center gap-2 bg-surface-raised text-small" aria-hidden="true">
              <Icon icon={ImageIcon} size={32} className="text-interaction-primary" />
              Venue photo coming soon
            </div>
          )}
          <VenueMap {...venue} />
        </section>
      ))}
    </div>
  )
}
