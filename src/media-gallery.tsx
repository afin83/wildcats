import { ArrowLeftIcon, ArrowRightIcon, PlayIcon, XIcon } from '@phosphor-icons/react'
import { useRef, useState } from 'react'
import './media-gallery.css'

type MediaItem = {
  src: string
  alt: string
  video?: { src: string; captions: string }
}

export function MediaGallery({ items, label }: { items: readonly MediaItem[]; label: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState<number | null>(null)
  const current = index === null ? undefined : items[index]

  function step(delta: number) {
    setIndex(previous => previous === null ? null : (previous + delta + items.length) % items.length)
  }

  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-4">
      {items.map(({ src, alt, video }, i) => (
        <button key={src} type="button" aria-haspopup="dialog"
          aria-label={video ? `Play video of ${label}` : `Enlarge photo of ${alt}`}
          className={`relative grid place-items-center overflow-hidden ${i === 0 ? 'col-span-full aspect-video' : 'aspect-[214/146]'} ${video ? 'cursor-pointer' : 'cursor-zoom-in'}`}
          onClick={() => {
            setIndex(i)
            dialog.current?.showModal()
          }}>
          <img className="absolute size-full object-cover" loading="lazy" src={src} alt={alt} />
          {video && <span className="relative rounded-full bg-interaction-primary p-4 text-white"><PlayIcon size={28} weight="fill" /></span>}
        </button>
      ))}
      <dialog ref={dialog} className="media-gallery" aria-label={label}
        onClose={() => setIndex(null)}
        onClick={event => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
        onKeyDown={event => {
          if (event.target instanceof HTMLVideoElement) return
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault()
            step(event.key === 'ArrowLeft' ? -1 : 1)
          }
        }}>
        <button type="button" className="media-gallery__close" aria-label="Close gallery" onClick={() => dialog.current?.close()}>
          <XIcon size={26} />
        </button>
        {current && (
          <>
            <span className="sr-only" aria-live="polite">{Number(index) + 1} of {items.length}. {current.video ? label : current.alt}</span>
            {current.video ? (
              <video key={current.video.src} controls playsInline autoPlay poster={current.src} src={current.video.src} aria-label={label}>
                <track kind="captions" src={current.video.captions} srcLang="en" label="English" default />
              </video>
            ) : <img src={current.src} alt={current.alt} />}
          </>
        )}
        {items.length > 1 && (
          <>
            <button type="button" className="media-gallery__prev" aria-label="Previous item" onClick={() => step(-1)}>
              <ArrowLeftIcon size={26} />
            </button>
            <button type="button" className="media-gallery__next" aria-label="Next item" onClick={() => step(1)}>
              <ArrowRightIcon size={26} />
            </button>
          </>
        )}
      </dialog>
    </div>
  )
}
