import { XIcon } from '@phosphor-icons/react'
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import { createPortal } from 'react-dom'
import './mobile-youtube.css'

export function useTouchPlayback() {
  const [touch, setTouch] = useState(() => window.matchMedia('(pointer: coarse)').matches)
  useEffect(() => {
    const pointer = window.matchMedia('(pointer: coarse)')
    const update = () => setTouch(pointer.matches)
    pointer.addEventListener('change', update)
    return () => pointer.removeEventListener('change', update)
  }, [])
  return touch
}

type Player = {
  playVideo(): void
  stopVideo(): void
  mute(): void
  destroy(): void
}

type YouTubeApi = {
  Player: new (frame: HTMLIFrameElement, options: {
    events: {
      onReady(event: { target: Player }): void
      onAutoplayBlocked(): void
    }
  }) => Player
}

declare global {
  interface Window {
    YT?: YouTubeApi
    onYouTubeIframeAPIReady?: () => void
  }
}

let api: Promise<YouTubeApi> | undefined

function loadYouTube() {
  return api ??= new Promise<YouTubeApi>((resolve, reject) => {
    if (window.YT?.Player) return resolve(window.YT)
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!)
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.onerror = reject
    document.head.append(script)
  })
}

export type MobilePlayback = { play: (trigger: HTMLButtonElement) => void }

export function MobileYouTube({ videoId, ref }: { videoId: string; ref: Ref<MobilePlayback> }) {
  const stage = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const player = useRef<Player | null>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const retried = useRef(false)

  function close() {
    const container = stage.current
    if (!container || container.hidden) return
    container.hidden = true
    if (player.current) player.current.stopVideo()
    else if (frame.current) frame.current.src = frame.current.src
    if (container.contains(document.fullscreenElement)) void document.exitFullscreen()
    trigger.current?.focus({ preventScroll: true })
  }

  useImperativeHandle(ref, () => ({
    play(button) {
      const container = stage.current!
      trigger.current = button
      retried.current = false
      container.hidden = false
      // Issue the command during the tap, before requesting fullscreen consumes activation.
      player.current?.playVideo()
      if (document.fullscreenEnabled) {
        container.requestFullscreen({ navigationUI: 'hide' }).catch(() => {
          // The player already fills the viewport if native fullscreen is denied.
        })
      }
      container.querySelector('button')?.focus({ preventScroll: true })
    },
  }), [])

  useEffect(() => {
    const container = stage.current!
    let disposed = false
    let instance: Player | undefined
    loadYouTube().then(yt => {
      if (disposed) return
      instance = new yt.Player(frame.current!, {
        events: {
          onReady({ target }) {
            player.current = target
            // A tap can arrive before the iframe finishes loading.
            if (!container.hidden) target.playVideo()
          },
          onAutoplayBlocked() {
            if (container.hidden || retried.current) return
            retried.current = true
            player.current?.mute()
            player.current?.playVideo()
          },
        },
      })
    }).catch(() => {
      // The embed's own play control still works without the API script.
    })

    function fullscreenChanged() {
      if (!document.fullscreenElement) close()
    }
    function keyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('fullscreenchange', fullscreenChanged)
    document.addEventListener('keydown', keyDown)
    return () => {
      disposed = true
      document.removeEventListener('fullscreenchange', fullscreenChanged)
      document.removeEventListener('keydown', keyDown)
      instance?.destroy()
    }
  }, [])

  // Request native video playback on iPhones that can't fullscreen the container.
  const inline = document.fullscreenEnabled ? 1 : 0
  return createPortal(
    <div ref={stage} hidden className="mobile-youtube fixed inset-0 z-[100] bg-black text-white">
      <button type="button" aria-label="Close video" onClick={close}
        className="absolute z-10 grid size-12 place-items-center rounded-full bg-black/65">
        <XIcon size={26} />
      </button>
      <iframe ref={frame} title="Wildcats video" className="size-full"
        src={`https://www.youtube-nocookie.com/embed/${videoId}?enablejsapi=1&origin=${encodeURIComponent(location.origin)}&playsinline=${inline}`}
        referrerPolicy="strict-origin-when-cross-origin"
        allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
    </div>,
    document.body,
  )
}
