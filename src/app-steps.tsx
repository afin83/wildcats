import { useRef } from 'react'
import './app-steps.css'

export type AppStep = {
  instruction: string
  screen?: string
  alt?: string
  width?: number
  height?: number
}

export function AppSteps({ steps, labelledBy, guide = false, firstStep = 1 }: {
  steps: readonly AppStep[]
  labelledBy: string
  guide?: boolean
  firstStep?: number
}) {
  const captions = useRef<HTMLDivElement>(null)
  const instructions = steps.map(({ instruction }, index) => (
    <p key={index} className="flex gap-2"><span>{firstStep + index}.</span>{instruction}</p>
  ))

  const list = (
    <ol
      start={firstStep}
      className={`app-steps text-small${guide ? ' app-steps--guide' : ''}`}
      tabIndex={0}
      aria-labelledby={labelledBy}
      role="list"
      onScroll={event => {
        if (captions.current) captions.current.scrollLeft = event.currentTarget.scrollLeft
      }}
    >
      {steps.map(({ screen, alt, width = 590, height = 1278 }, index) => (
        <li key={index}>
          {instructions[index]}
          {screen ? (
            <img src={screen} alt={alt ?? ''} width={width} height={height} className="h-auto w-full" loading="lazy" draggable={false} />
          ) : (
            <div className="aspect-[313/472] bg-surface-raised" aria-hidden="true" />
          )}
        </li>
      ))}
    </ol>
  )

  if (!guide) return list

  // Keep the sticky layer outside the horizontal scroller. The list retains
  // the accessible captions and reserves their shared height below the layer.
  return (
    <div className="app-guide">
      {list}
      <div className="app-guide__sticky" aria-hidden="true">
        <div ref={captions} className="app-guide__captions text-small">
          {instructions}
        </div>
      </div>
    </div>
  )
}
