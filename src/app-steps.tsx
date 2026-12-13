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
  return (
    <ol start={firstStep} className={`app-steps text-small${guide ? ' app-steps--guide' : ''}`} tabIndex={0} aria-labelledby={labelledBy} role="list">
      {steps.map(({ instruction, screen, alt, width = 590, height = 1278 }, index) => (
        <li key={index} className="grid min-w-0 grid-rows-[1fr_auto] gap-4">
          <p className="flex min-h-12 gap-2"><span>{firstStep + index}.</span>{instruction}</p>
          {screen ? (
            <img src={screen} alt={alt ?? ''} width={width} height={height} className="h-auto w-full" loading="lazy" draggable={false} />
          ) : (
            <div className="aspect-[313/472] bg-surface-raised" aria-hidden="true" />
          )}
        </li>
      ))}
    </ol>
  )
}
