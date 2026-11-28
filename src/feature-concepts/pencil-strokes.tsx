import type { CSSProperties } from 'react'
import type { StrokeLayer, StrokeTiming } from './sketch'

const hiddenStrokeOffset = 1.002
export function PencilStrokes({ layer, timing }: {
  layer: StrokeLayer
  timing?: readonly StrokeTiming[]
}) {
  return (
    <g className={`concept-pencil concept-pencil--${layer.role}`} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      {layer.strokes.map(([originalDelay, originalDuration, width, opacity, path], index) => {
        const [delay, duration, reverse] = timing?.[index] ?? [originalDelay, originalDuration]
        const hiddenOffset = reverse ? -hiddenStrokeOffset : hiddenStrokeOffset
        return (
          <path
            key={index}
            className="concept-stroke"
            d={path}
            pathLength={1}
            strokeWidth={width}
            strokeOpacity={opacity}
            style={{
              '--mark-delay': `${delay}ms`,
              '--mark-duration': `${duration}ms`,
              '--mark-start': hiddenOffset,
            } as CSSProperties}
          />
        )
      })}
    </g>
  )
}
