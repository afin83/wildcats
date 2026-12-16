import { ArrowLeftIcon, ArrowRightIcon, PlayIcon, XIcon } from '@phosphor-icons/react'
import { useLayoutEffect, useRef, useState } from 'react'
import './media-gallery.css'

type MediaItem = {
  src: string
  alt: string
  youtubeId?: string
  video?: { src: string; captions: string }
}

export function MediaGallery({ items, label }: { items: readonly MediaItem[]; label: string }) {
  const [index, setIndex] = useState<number | null>(null)

  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-4">
      {items.map(({ src, alt, video }, i) => (
        <button key={src} type="button" aria-haspopup="dialog"
          aria-label={video ? `Play video of ${label}` : `Enlarge photo of ${alt}`}
          className={`relative grid place-items-center overflow-hidden ${i === 0 ? 'col-span-full aspect-video' : 'aspect-[214/146]'} ${video ? 'cursor-pointer' : 'cursor-zoom-in'}`}
          onClick={() => setIndex(i)}>
          <img className="absolute size-full object-cover" loading="lazy" src={src} alt={alt} />
          {video && <span className="relative rounded-full bg-interaction-primary p-4 text-white"><PlayIcon size={28} weight="fill" /></span>}
        </button>
      ))}
      {index !== null && <MediaDialog items={items} label={label} index={index} onChange={setIndex} />}
    </div>
  )
}

export function MediaDialog({ items, label, index, onChange }: {
  items: readonly MediaItem[]
  label: string
  index: number
  onChange: (index: number | null) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const player = useRef<HTMLDivElement>(null)
  const current = items[index]
  const [touchPlayback] = useState(() => Boolean(current.youtubeId) &&
    window.matchMedia('(pointer: coarse)').matches)
  // iPhone Safari can fullscreen the video itself even when it can't fullscreen the stage.
  const nativeVideoFullscreen = touchPlayback && !document.fullscreenEnabled

  useLayoutEffect(() => {
    const modal = dialog.current
    if (!modal) return
    const stage = player.current
    const opening = !modal.open
    if (opening) modal.showModal()
    if (!stage || !touchPlayback) return

    // Only dismiss after this player has actually entered fullscreen.
    let entered = stage.contains(document.fullscreenElement)
    const syncFullscreen = () => {
      if (stage.contains(document.fullscreenElement)) entered = true
      else if (entered && !document.fullscreenElement) modal.close()
    }

    document.addEventListener('fullscreenchange', syncFullscreen)
    if (opening && document.fullscreenEnabled && !document.fullscreenElement) {
      // Keep the request in the thumbnail tap. If blocked, the dialog still works.
      stage.requestFullscreen({ navigationUI: 'hide' }).catch(() => {})
    }
    return () => document.removeEventListener('fullscreenchange', syncFullscreen)
  }, [touchPlayback])

  function step(delta: number) {
    onChange((index + delta + items.length) % items.length)
  }

  return (
    <dialog ref={dialog} className="media-gallery" aria-label={label}
      onClose={() => onChange(null)}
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
      <div className="media-gallery__stage" data-fullscreen={touchPlayback || undefined} ref={player}>
        <button type="button" className="media-gallery__close" aria-label="Close gallery" onClick={() => dialog.current?.close()}>
          <XIcon size={26} />
        </button>
        <span className="sr-only" aria-live="polite">{index + 1} of {items.length}. {current.video ? label : current.alt}</span>
        {current.youtubeId ? (
          <iframe key={index} title={current.alt}
            src={`https://www.youtube-nocookie.com/embed/${current.youtubeId}?autoplay=1&playsinline=${nativeVideoFullscreen ? 0 : 1}${touchPlayback ? '&mute=1' : ''}`}
            referrerPolicy="strict-origin-when-cross-origin"
            allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        ) : current.video ? (
          <video key={current.video.src} controls playsInline autoPlay poster={current.src} src={current.video.src} aria-label={label}>
            <track kind="captions" src={current.video.captions} srcLang="en" label="English" default />
          </video>
        ) : <img src={current.src} alt={current.alt} />}
      </div>
      {items.length > 1 && !touchPlayback && (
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
  )
}
