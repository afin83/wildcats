export type StrokeLayer = {
  role: 'construction' | 'graphite' | 'accent'
  strokes: readonly [delay: number, duration: number, width: number, opacity: number, path: string][]
}

export type DrawingVariation = 'one-line' | 'court-first' | 'outline-first' | 'fast-break'

export type StrokeTiming = readonly [delay: number, duration: number, reverse?: 1]

export type DrawingAnimation = {
  timing: readonly (readonly StrokeTiming[])[]
  pens?: readonly { path: string; delay: number; duration: number }[]
}

export type Sketch = {
  width: number
  height: number
  layers: readonly StrokeLayer[]
  animations?: Record<DrawingVariation, DrawingAnimation>
}
